extends Node

const SHOTS := "/home/user/spec/godot_shots"
const LANGS := ["pt", "en", "it", "es", "ja"]
const DIRS := {"up": Vector2i(0, -1), "down": Vector2i(0, 1), "left": Vector2i(-1, 0), "right": Vector2i(1, 0)}
const CRATES := [[5, 4, "down"], [5, 5, "right"], [6, 5, "down"], [6, 6, "down"], [6, 7, "down"], [10, 6, "up"], [10, 5, "up"], [10, 4, "right"], [10, 8, "up"], [10, 7, "up"], [10, 6, "up"], [10, 5, "left"], [11, 4, "right"]]

var tree: SceneTree
var errors := 0
var w: Node


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func check(cond: bool, msg: String) -> void:
	if not cond:
		errors += 1
		printerr("SECRETS FAIL: ", msg)
	else:
		print("ok: ", msg)


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/secrets_%s.png" % [SHOTS, name])


func send(action: String, down: bool) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = down
	Input.parse_input_event(ev)


func press(action: String) -> void:
	send(action, true)
	await wait(0.06)
	send(action, false)
	await wait(0.05)


func settle(pick: int = 0) -> void:
	await wait(0.15)
	var guard := 0
	while (w.runner.running or w.busy or not w.can_control() or w.hero.moving) and guard < 400:
		guard += 1
		var d = w.runner.dialog
		if d != null and is_instance_valid(d) and d.mode != "":
			if d.mode == "choice":
				for i in pick:
					await press("move_down")
			await press("confirm")
		await wait(0.06)
	check(guard < 400, "world settles after interaction")


func go(id: String, c: Vector2i, dir: String) -> void:
	w.warp_to(id, c.x, c.y, dir, true, false)
	await wait(0.4)
	await settle()


func stand(c: Vector2i, dir: String) -> void:
	w.hero.place(c, dir)
	w.cooldown = 0.0
	w.update_camera(true)
	await wait(0.05)


func step(dir: String) -> void:
	var from: Vector2i = w.hero.cell
	w.hero.dir = dir
	w.cooldown = 0.0
	send("move_" + dir, true)
	var guard := 0
	while w.hero.cell == from and w.can_control() and guard < 60:
		guard += 1
		await tree.process_frame
	send("move_" + dir, false)
	guard = 0
	while (w.hero.moving or w.busy) and guard < 600:
		guard += 1
		await tree.process_frame


func act(c: Vector2i, pick: int = 0) -> void:
	for d in DIRS:
		var from: Vector2i = c - DIRS[d]
		if w.passable(from):
			await stand(from, d)
			w.interact()
			await settle(pick)
			return
	check(false, "cell %s can be reached to interact on %s" % [c, w.map_id])


func prop(kind: String, idx: int = -1) -> SecretProp:
	for p in w.secrets.props:
		if p.kind == kind and (idx < 0 or p.idx == idx):
			return p
	return null


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	check_data()
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.add_gold(500)
	for m in Db.maps:
		Game.set_flag("enter_" + str(m), true)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 36, "y": 10, "dir": "up", "no_banner": true})
	await wait(1.4)
	w = tree.current_scene
	if part() in ["", "vila"]:
		check_reach()
	await play()
	print("SECRETS DONE errors=", errors)
	tree.quit(0 if errors == 0 else 1)


func texts_ok(v: Variant, path: String) -> void:
	if v is Dictionary:
		if v.has("pt"):
			for l in LANGS:
				if str(v.get(l, "")) == "":
					check(false, "text %s missing %s" % [path, l])
			return
		for k in v:
			texts_ok(v[k], path + "/" + str(k))
	elif v is Array:
		for i in v.size():
			texts_ok(v[i], "%s/%d" % [path, i])


func check_data() -> void:
	texts_ok(Secrets.cfg(), "secrets")
	var ids := {}
	var used := JSON.stringify(Secrets.cfg()["inject"]) + FileAccess.get_file_as_string("res://data/maps/secrets.json")
	for s in Secrets.list():
		ids[s["id"]] = true
		check(Db.maps.has(str(s["map"])), "secret %s has a map" % s["id"])
		check(used.find("\"%s\"" % s["id"]) >= 0, "secret %s is placed" % s["id"])
		for it in s["reward"]["items"]:
			check(Db.items.has(str(it[0])), "reward %s exists" % it[0])
	for g in Secrets.cfg()["goals"]:
		for it in g["reward"]["items"]:
			check(Db.items.has(str(it[0])), "goal reward %s exists" % it[0])
	check(ids.size() == 12, "twelve unique secrets")
	for l in LANGS:
		I18n.set_lang(l)
		check(I18n.has("sec_found") and I18n.has("sec_reset_ask"), "strings %s" % l)
	I18n.set_lang("pt")


func flood(starts: Array) -> Dictionary:
	var seen := {}
	var q: Array = starts.duplicate()
	for s in q:
		seen[s] = true
	while not q.is_empty():
		var c: Vector2i = q.pop_front()
		for d in DIRS.values():
			var n: Vector2i = c + d
			if not seen.has(n) and w.in_bounds(n) and not w.solid[n.y][n.x] and not w.secrets.blocks(n) and w.chest_at(n).is_empty() and n != w.waystone:
				seen[n] = true
				q.append(n)
	return seen


func check_reach() -> void:
	for id in Db.maps:
		var m: Dictionary = Db.maps[id]
		if (m.get("props", []) as Array).is_empty():
			continue
		for f in m.get("field", []):
			Game.set_flag(Story.field_flag(id, f), true)
		w.load_map(id)
		var keep = w.secrets.at(Vector2i(10, 23), true) if id == "porto_lumen" else null
		if keep != null:
			keep.active = false
		var sp: Dictionary = m["spawn"]
		var seen := flood([Vector2i(int(sp["x"]), int(sp["y"]))])
		var bad := []
		for p in w.secrets.props:
			var c: Vector2i = p.cell
			if SecretField.FLAT.has(p.kind):
				if w.solid[c.y][c.x] or not seen.has(c):
					bad.append([p.kind, c])
				continue
			var near := false
			for d in DIRS.values():
				near = near or seen.has(c + d)
			if not near and not ["block", "cache"].has(p.kind):
				bad.append([p.kind, c])
			if p.kind != "shelf" and p.kind != "count" and w.solid[c.y][c.x]:
				bad.append(["buried", p.kind, c])
		for wp in m.get("warps", []):
			var to := str(wp["to"])
			if not Db.map(to).get("secret", false) and not m.get("secret", false):
				continue
			if not seen.has(Vector2i(int(wp["x"]), int(wp["y"]))):
				bad.append(["warp", wp["x"], wp["y"]])
		check(bad.is_empty(), "%s secrets reachable from spawn %s" % [id, bad])
		for f in m.get("field", []):
			Game.set_flag(Story.field_flag(id, f), false)


func ice_path(start: Vector2i, goal: Vector2i) -> Array:
	var q := [[start, []]]
	var seen := {start: true}
	while not q.is_empty():
		var e: Array = q.pop_front()
		if e[0] == goal:
			return e[1]
		for dn in DIRS:
			var c: Vector2i = e[0]
			while w.passable(c + DIRS[dn]):
				c += DIRS[dn]
				if w.tile_at(c) != "ice":
					break
			if not seen.has(c) and w.warp_at(c).is_empty():
				seen[c] = true
				q.append([c, (e[1] as Array) + [dn]])
	return []


func star_path(cells: Dictionary, at: Vector2i, path: Array) -> Array:
	if path.size() == cells.size():
		return path
	for dn in DIRS:
		var n: Vector2i = at + DIRS[dn]
		if cells.has(n) and not cells[n]:
			cells[n] = true
			var r := star_path(cells, n, path + [dn])
			if not r.is_empty():
				return r
			cells[n] = false
	return []


func part() -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--part="):
			return a.substr(7)
	return ""


func play() -> void:
	var only := part()
	for k in ["vila", "costa", "vale", "norte", "ceu"]:
		if only == "" or only == k:
			await call("play_" + k)


func play_vila() -> void:
	await go("vila_aurora", Vector2i(36, 10), "up")
	await shot("01_altar")
	for i in 7:
		await act(Vector2i(20, 10))
	check(Secrets.found("poco") and Inventory.count("minerio_bruto") >= 2, "seven coins wake the well")
	check(Inventory.count(Secrets.ECHO) == 1, "secret grants a star echo")

	await go("trilha_vagalumes", Vector2i(27, 17), "up")
	await shot("02_garrafa")
	await act(Vector2i(27, 16))
	check((Game.state["journal"] as Array).has("j_sec_garrafa"), "bottle note goes to the journal")
	await go("trilha_vagalumes", Vector2i(5, 21), "up")
	await shot("03_tesouro")
	await act(Vector2i(5, 20))
	check(Secrets.found("cogumelos"), "buried treasure dug up")

	await go("bosque_sussurrante", Vector2i(22, 10), "up")
	for i in [1, 0, 2, 3]:
		await act(prop("rune", i).cell)
	check(not Secrets.found("vigias") and not prop("rune", 1).lit, "wrong order resets the watchers")
	for i in [0, 1, 2, 3]:
		await act(prop("rune", i).cell)
		if i == 2:
			await stand(Vector2i(21, 8), "right")
			await shot("04_vigias")
	check(Secrets.found("vigias"), "right order wakes the watchers")

	await go("vila_aurora", Vector2i(36, 9), "up")
	await act(Vector2i(36, 8))
	check(Secrets.has_compass(), "altar gives the compass at three echoes")


func play_costa() -> void:
	await go("porto_lumen", Vector2i(9, 23), "right")
	await shot("05_caixote")
	check(w.tile_at(Vector2i(10, 23)) != "stairs", "stairs stay hidden under the crate")
	w.secrets.push(Vector2i(10, 23), "right")
	await wait(0.6)
	check(w.tile_at(Vector2i(10, 23)) == "stairs", "pushing the crate reveals the stairs")
	await shot("05_escada")
	await step("right")
	await wait(1.0)
	await settle()
	check(w.map_id == "segredo_porao", "crate hides the cellar stairs")
	await shot("06_porao")
	for mv in CRATES:
		var spot: Vector2i = Vector2i(mv[0], mv[1]) - DIRS[mv[2]]
		check(flood([w.hero.cell]).has(spot), "crate side %s is reachable" % spot)
		await stand(spot, mv[2])
		await step(mv[2])
	await settle()
	check(w.secrets.solved("porao"), "three crates on three marks")
	await act(prop("cache").cell)
	check(Secrets.found("porao"), "cellar chest opened")
	await stand(Vector2i(8, 13), "down")
	await step("down")
	await wait(1.0)
	await settle()
	check(w.map_id == "porto_lumen" and w.hero.cell == Vector2i(9, 23) and w.secrets.at(Vector2i(11, 23), true) != null, "cellar exit returns beside the moved crate")

	await go("costa_leste", Vector2i(23, 18), "down")
	await shot("07_praia")
	await act(Vector2i(23, 19))
	check(Secrets.found("passos"), "fifteen paces")

	await go("cavernas_cristal", Vector2i(5, 19), "left")
	await shot("08_parede")
	await step("left")
	await step("left")
	await wait(1.0)
	await settle()
	check(w.map_id == "segredo_eco", "singing wall lets the hero through")
	await act(prop("crystal", 0).cell)
	check(not Secrets.found("cristais"), "crystals need the song first")
	await act(prop("singer").cell)
	var rounds: Array = w.secrets.puzzles["coro"]["rounds"]
	for r in rounds:
		for i in r:
			await act(prop("crystal", int(i)).cell)
	await shot("09_coro")
	check(Secrets.found("cristais"), "crystal choir repeated")


func play_vale() -> void:
	await go("vale_fundo", Vector2i(19, 24), "up")
	await shot("10_lanternas")
	for i in [0, 1, 5, 6, 7]:
		await act(prop("lantern", i).cell)
	check(Secrets.found("lanternas"), "nine lanterns lit")

	await go("pedreira_funda", Vector2i(33, 10), "right")
	await shot("11_veio")
	await step("right")
	await step("right")
	check(w.hero.cell == Vector2i(35, 10), "hidden vein passage is walkable")
	w.interact()
	var guard := 0
	while not Game.in_battle() and guard < 80:
		guard += 1
		if w.runner.dialog != null and is_instance_valid(w.runner.dialog):
			await press("confirm")
		await wait(0.1)
	check(Game.in_battle() and not Secrets.found("veio"), "vein chest is guarded")
	while Game.transitioning:
		await wait(0.1)
	await wait(0.5)
	Game.end_battle("win", {})
	await wait(1.5)
	await settle()
	check(Secrets.found("veio"), "guardians beaten, vein reward granted")

	await go("ermo_ambar", Vector2i(32, 11), "up")
	Towns.set_period("dia")
	w.refresh_state()
	check(not prop("dig").active, "shadow spot sleeps during the day")
	Towns.set_period("entardecer")
	w.refresh_state()
	await stand(Vector2i(33, 10), "up")
	await wait(0.6)
	await shot("12_sombra")
	await act(Vector2i(34, 9))
	check(Secrets.found("sombra"), "dusk shadow shows the spot")


func play_norte() -> void:
	await go("picos_gelidos", Vector2i(44, 4), "up")
	await step("up")
	await wait(1.0)
	await settle()
	check(w.map_id == "segredo_gelo", "cave mouth leads to the lake")
	var ip := ice_path(w.hero.cell, Vector2i(10, 2))
	check(ip.size() >= 8, "ice lake needs %d slides" % ip.size())
	await stand(Vector2i(8, 9), "up")
	await shot("13_gelo")
	await stand(Vector2i(8, 14), "up")
	for dn in ip:
		await step(dn)
	check(w.hero.cell == Vector2i(10, 2), "slides reach the far shore")
	await act(prop("cache").cell)
	check(Secrets.found("gelo"), "frost cuirass found")

	await go("fortaleza_rubra", Vector2i(43, 11), "up")
	await shot("14_estante")
	for i in [2, 0, 1]:
		await act(prop("shelf", i).cell)
	check(Secrets.found("estante"), "three books in order")


func play_ceu() -> void:
	await go("ruinas_celestes", Vector2i(14, 18), "down")
	await shot("15_ponte")
	for i in 5:
		if w.map_id == "ruinas_celestes":
			await step("down")
	await wait(1.0)
	await settle()
	check(w.map_id == "segredo_ceu", "invisible bridge crossed")
	var cells := {}
	for p in w.secrets.props:
		if p.kind == "slab":
			cells[p.cell] = false
	for i in 4:
		await step("up")
	await step("down")
	await wait(0.8)
	await settle()
	check(w.hero.cell == Vector2i(6, 12) and not prop("slab").lit, "stepping twice restarts the sky")
	await step("up")
	var sp := star_path(cells, Vector2i(6, 11), [])
	check(sp.size() == 34, "star path exists")
	for i in sp.size():
		await step(sp[i])
		if i == 20:
			await shot("16_estrelas")
	await settle()
	check(w.secrets.solved("ceu"), "every star lit once")
	await act(prop("cache").cell)
	check(Secrets.found("ceu"), "sky coffer opened")

	Game.set_flag("sec_porto_caixote", [11, 23])
	for e in Secrets.list():
		Game.set_flag(Secrets.flag_of(str(e["id"])), true)
	await go("vila_aurora", Vector2i(36, 9), "up")
	await act(Vector2i(36, 8))
	check(Inventory.count("reliquia_coroa_estelar") == 1 and Secrets.next_goal() == 0, "altar pays every goal")
	await stand(Vector2i(36, 10), "up")
	await wait(0.4)
	await shot("17_altar_completo")
	var saved := Save.normalize_state(JSON.parse_string(JSON.stringify(Game.state)))
	Game.state = saved
	await go("porto_lumen", Vector2i(9, 22), "down")
	check(Secrets.found_count() == 12 and w.secrets.at(Vector2i(11, 23), true) != null, "secrets survive the save")
