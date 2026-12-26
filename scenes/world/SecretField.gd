class_name SecretField
extends RefCounted

const FLAT := ["plate", "slab", "shadow", "glimmer", "music", "scrape", "dig"]
const TILED := ["count", "shelf"]
const NOTES := ["C5", "E5", "G5", "B5", "D6"]
const STEPS := [Vector2i.ZERO, Vector2i(0, -1), Vector2i(0, 1), Vector2i(-1, 0), Vector2i(1, 0)]

var world: Node
var props: Array = []
var floor_layer: Node2D
var puzzles: Dictionary = {}
var state: Dictionary = {}
var busy := false


func build(w: Node) -> void:
	world = w
	props.clear()
	state.clear()
	busy = false
	puzzles = w.def.get("puzzles", {}) if w.def.get("puzzles") is Dictionary else {}
	if floor_layer != null and is_instance_valid(floor_layer):
		floor_layer.get_parent().remove_child(floor_layer)
		floor_layer.queue_free()
	floor_layer = Node2D.new()
	floor_layer.name = "SecretFloor"
	w.add_child(floor_layer)
	w.move_child(floor_layer, w.entities.get_index())
	for d in w.def.get("props", []):
		var p := SecretProp.new()
		p.setup(self, d)
		(floor_layer if FLAT.has(p.kind) else w.entities).add_child(p)
		props.append(p)
	for gid in puzzles:
		_init_puzzle(str(gid))
	for b in props:
		if b.kind == "block" and b.def.has("keep"):
			var at = Game.get_flag(str(b.def["keep"]))
			if at is Array and at.size() == 2:
				b.jump(Vector2i(int(at[0]), int(at[1])))
	refresh()
	var n := Secrets.pending_in(w.map_id)
	if n > 0 and Secrets.has_compass():
		Toast.push(I18n.t("sec_compass", {"n": n}), Color("#ffe9a0"), "star")


func solved(gid: String) -> bool:
	return Game.has_flag(Secrets.puzzle_flag(gid))


func group(gid: String, kind: String = "") -> Array:
	return props.filter(func(p): return p.gid == gid and (kind == "" or p.kind == kind))


func _init_puzzle(gid: String) -> void:
	var pz: Dictionary = puzzles[gid]
	var done := solved(gid)
	match str(pz.get("type", "")):
		"lights":
			var start: Array = pz.get("start", [])
			var ls := group(gid, "lantern")
			for i in ls.size():
				ls[i].lit = done or start.has(i)
		"blocks":
			if done:
				var plates := group(gid, "plate")
				var bs := group(gid, "block")
				for i in mini(plates.size(), bs.size()):
					bs[i].jump(plates[i].cell)
		"path":
			for s in group(gid, "slab"):
				s.lit = done
		"order", "echo":
			state[gid] = {"seq": [], "round": 0, "armed": false}


func refresh() -> void:
	for p in props:
		if is_instance_valid(p):
			p.active = ScriptRunner.eval_cond(p.def.get("cond"))
			if p.kind == "dig" and Secrets.found(str(p.def.get("secret", ""))):
				p.active = false
			p.visible = p.active and not TILED.has(p.kind)


func at(c: Vector2i, solid_only: bool = false) -> SecretProp:
	for p in props:
		if is_instance_valid(p) and p.active and p.cell == c and not (solid_only and FLAT.has(p.kind)):
			return p
	return null


func blocks(c: Vector2i) -> bool:
	return at(c, true) != null


func push(c: Vector2i, dir: String) -> bool:
	var b := at(c, true)
	if b == null or b.kind != "block" or busy or (b.gid != "" and solved(b.gid)):
		return false
	if b.def.has("dirs") and not (b.def["dirs"] as Array).has(dir):
		return false
	var to: Vector2i = c + WorldActor.DIRS[dir]
	if not world.passable(to) or world.tile_at(to) == "path" or not world.warp_at(to).is_empty():
		return false
	b.slide_to(to)
	Sfx.play("hit")
	if b.def.has("keep"):
		Game.set_flag(str(b.def["keep"]), [to.x, to.y])
		_uncover(c)
	if b.gid != "":
		var open := 0
		for p in group(b.gid, "plate"):
			var over := at(p.cell, true)
			p.lit = over != null and over.kind == "block"
			if not p.lit:
				open += 1
		if open == 0:
			solve(b.gid)
	return true


func _uncover(c: Vector2i) -> void:
	world._parse_rows()
	var s := Sprite2D.new()
	s.texture = Art.tile(world.artset, world.tile_at(c), 0)
	s.centered = false
	s.scale = Vector2.ONE * world.ak
	s.position = Vector2(c * world.TS)
	floor_layer.add_child(s)


func slide_dir() -> String:
	if not world.def.get("slide", false) or world.tile_at(world.hero.cell) != "ice":
		return ""
	var d: String = world.hero.dir
	return d if world.passable(world.hero.cell + WorldActor.DIRS[d]) else ""


func arrive(c: Vector2i) -> bool:
	for gid in puzzles:
		if str(puzzles[gid].get("type", "")) != "path" or solved(gid):
			continue
		var slabs := group(gid, "slab")
		var here: SecretProp = null
		var left := 0
		for s in slabs:
			if s.cell == c:
				here = s
			if not s.lit:
				left += 1
		if here == null:
			for s in slabs:
				s.lit = false
			continue
		if here.lit:
			Sfx.play("error")
			Toast.push(I18n.t("sec_slab_reset"), UiKit.BAD)
			restart(puzzles[gid].get("entry", [c.x, c.y]))
			return true
		here.lit = true
		_note((slabs.size() - left) % NOTES.size())
		if left == 1:
			solve(gid)
	return false


func restart(cell: Array) -> void:
	var keep: bool = world.params.get("no_banner", false)
	world.params["no_banner"] = true
	await world.warp_to(world.map_id, int(cell[0]), int(cell[1]), "up", true)
	world.params["no_banner"] = keep


func interact(f: Vector2i) -> bool:
	var p := at(f, true)
	if p == null:
		p = at(f)
	if p == null:
		var under := at(world.hero.cell)
		if under == null or under.kind != "dig":
			return false
		p = under
	match p.kind:
		"note":
			_read(p)
		"count":
			_count(p)
		"dig":
			_dig(p)
		"cache":
			_open(p)
		"altar":
			world.run_script(Secrets.altar_script())
		"rune", "shelf":
			_touch(p)
		"singer":
			_sing(p.gid)
		"crystal":
			_strike(p)
		"lantern":
			_toggle(p)
		"block":
			if p.gid == "" or solved(p.gid):
				return false
			_ask_reset(p.gid)
		_:
			return false
	return true


func _read(p: SecretProp) -> void:
	Sfx.play("cursor")
	var cmds: Array = [{"narrate": p.def.get("text", "")}]
	var j := str(p.def.get("journal", ""))
	if j != "" and not (Game.state.get("journal", []) as Array).has(j):
		cmds.append({"journal": j})
	world.run_script(cmds)


func _count(p: SecretProp) -> void:
	var sid := str(p.def["secret"])
	if Secrets.found(sid):
		world.run_script([{"narrate": p.def["done"]}])
		return
	var key := "sec_n_" + sid
	var cost := int(p.def.get("cost", 0))
	var n := int(Stats.num(Game.get_flag(key, 0), 0.0)) + 1
	var pay: Array = [{"flag": key, "value": n}, {"gold": -cost}, {"sfx": "coin"}]
	if n >= int(p.def.get("times", 7)):
		pay.append_array(Secrets.reward_script(sid))
	else:
		var lines: Array = p.def["lines"]
		pay.append({"narrate": lines[mini(n - 1, lines.size() - 1)]})
	if Game.gold() < cost:
		pay = [{"narrate": I18n.t("sec_no_coin")}]
	world.run_script([
		{"narrate": p.def["text"]},
		{"choice": [{"text": I18n.t("sec_toss"), "then": pay}, {"text": I18n.t("ui_back"), "then": []}]},
	])


func _dig(p: SecretProp) -> void:
	world.shake(0.25, 2.0)
	burst(p.cell, 20)
	Sfx.play("open")
	world.run_script(Secrets.reward_script(str(p.def["secret"])))


func _open(p: SecretProp) -> void:
	var sid := str(p.def["secret"])
	if Secrets.found(sid):
		world.run_script([{"text": I18n.t("world_chest_empty")}])
		return
	if p.gid != "" and not solved(p.gid):
		Sfx.play("error")
		world.run_script([{"narrate": I18n.t("sec_sealed")}])
		return
	var win := Secrets.reward_script(sid)
	if p.def.get("battle") is Dictionary:
		world.run_script([{"narrate": p.def["alarm"]}, {"battle": p.def["battle"], "win": win}])
		return
	burst(p.cell, 20)
	world.run_script(win)


func _touch(p: SecretProp) -> void:
	if solved(p.gid):
		world.run_script([{"narrate": I18n.t("sec_quiet")}])
		return
	var st: Dictionary = state[p.gid]
	var seq: Array = st["seq"]
	if seq.has(p.idx):
		return
	seq.append(p.idx)
	p.lit = true
	_note(p.idx)
	burst(p.cell, 6)
	if p.def.has("name"):
		Toast.push(I18n.tr_obj(p.def["name"]), Color("#8ff0e0"))
	var order: Array = puzzles[p.gid]["order"]
	if seq.size() < order.size():
		return
	busy = true
	world.busy = true
	await world.get_tree().create_timer(0.5, false).timeout
	world.busy = false
	busy = false
	if seq == order:
		solve(p.gid)
		return
	Sfx.play("error")
	st["seq"] = []
	for q in group(p.gid):
		q.lit = false
	var fail = puzzles[p.gid].get("fail")
	world.run_script(fail if fail is Array else [{"narrate": I18n.t("sec_wrong")}])


func _sing(gid: String) -> void:
	if solved(gid):
		world.run_script([{"narrate": I18n.t("sec_quiet")}])
		return
	var st: Dictionary = state[gid]
	st["seq"] = []
	st["armed"] = true
	busy = true
	world.busy = true
	await world.get_tree().create_timer(0.4, false).timeout
	for i in puzzles[gid]["rounds"][int(st["round"])]:
		_flash(gid, int(i))
		await world.get_tree().create_timer(0.55, false).timeout
	world.busy = false
	busy = false


func _flash(gid: String, i: int) -> void:
	_note(i)
	for c in group(gid, "crystal"):
		if c.idx == i:
			c.glow = 1.0
			burst(c.cell, 4)


func _strike(p: SecretProp) -> void:
	_flash(p.gid, p.idx)
	if solved(p.gid):
		return
	var st: Dictionary = state[p.gid]
	if not st["armed"]:
		Toast.push(I18n.t("sec_listen_first"), UiKit.TEXT_DIM)
		return
	var goal: Array = puzzles[p.gid]["rounds"][int(st["round"])]
	var seq: Array = st["seq"]
	seq.append(p.idx)
	if goal[seq.size() - 1] != p.idx:
		st["round"] = 0
		st["seq"] = []
		st["armed"] = false
		Sfx.play("error")
		world.run_script([{"narrate": I18n.t("sec_wrong")}])
		return
	if seq.size() < goal.size():
		return
	st["round"] = int(st["round"]) + 1
	if int(st["round"]) >= (puzzles[p.gid]["rounds"] as Array).size():
		solve(p.gid)
		return
	Toast.push(I18n.t("sec_echo_next"), UiKit.GOOD)
	_sing(p.gid)


func _toggle(p: SecretProp) -> void:
	if solved(p.gid):
		return
	var step := int(puzzles[p.gid].get("spacing", 2))
	var dark := 0
	for q in group(p.gid, "lantern"):
		for s in STEPS:
			if q.cell == p.cell + s * step:
				q.lit = not q.lit
		if not q.lit:
			dark += 1
	_note(p.idx % NOTES.size())
	burst(p.cell, 5)
	if dark == 0:
		solve(p.gid)


func _ask_reset(gid: String) -> void:
	await world.run_script([
		{"flag": "_sec_reset", "value": false},
		{"narrate": I18n.t("sec_reset_ask")},
		{"choice": [{"text": I18n.t("ui_yes"), "then": [{"flag": "_sec_reset"}]}, {"text": I18n.t("ui_no"), "then": []}]},
	])
	if Game.has_flag("_sec_reset"):
		Game.set_flag("_sec_reset", false)
		restart(puzzles[gid]["entry"])


func solve(gid: String) -> void:
	Game.set_flag(Secrets.puzzle_flag(gid), true)
	world.shake(0.4, 2.0)
	for p in group(gid):
		if p.kind != "cache":
			p.lit = true
		burst(p.cell, 8)
	var sid := str(puzzles[gid].get("secret", ""))
	if sid != "":
		world.run_script(Secrets.reward_script(sid))
		return
	Sfx.play("levelup")
	world.run_script([{"narrate": I18n.t("sec_unsealed")}])


func burst(c: Vector2i, n: int) -> void:
	var ts: int = world.TS
	for i in n:
		world.fx.spawn("sparkle", Vector2(c * ts) + Vector2(ts, ts) * 0.5)


func _note(i: int) -> void:
	Sfx.play("note_" + str(NOTES[posmod(i, NOTES.size())]))
