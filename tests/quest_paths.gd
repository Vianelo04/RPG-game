extends Node

const MAIN := ["mq01_cinzas_vila", "mq02_trilha", "mq03_bosque", "mq04_porto", "mq05_cavernas", "mq06_asas", "mq13_costa", "mq14_vale", "mq15_ermo", "mq07_picos", "mq08_fortaleza", "mq09_carta", "mq10_ruinas", "mq11_verdade", "mq12_aurora", "pg01_depois_aurora"]
const KNOWN := ["say", "text", "expr", "side", "narrate", "choice", "label", "goto", "if", "then", "else", "end", "script", "title_card", "crowd", "fame", "flag", "value", "give", "silent", "take", "gold", "xp", "join", "leave", "quest", "questNotify", "journal", "unlockFastTravel", "sfx", "music", "shake", "face", "npcHide", "npcShow", "heal", "wait", "emote", "fade", "move", "warp", "tutorial", "shop", "save", "battle", "win", "lose", "cinematic", "name_entry", "guideHint", "towns", "who", "difficulty", "respec", "guest", "unguest", "storyLocks", "bondTalk", "bondFinish", "postgame", "legend", "id", "i", "rule"]
const DIRS := [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]

var problems: Array = []
var notes: Array = []
var w: Node
var reach_cache: Dictionary = {}
var snaps: Array = []


func bad(msg: String) -> void:
	problems.append(msg)
	print("QUESTPATH FAIL | ", msg)


func note(msg: String) -> void:
	notes.append(msg)
	print("QUESTPATH INFO | ", msg)


func run(tree: SceneTree) -> void:
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Lucas")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.state["quests"] = {"_": {"status": "done", "progress": [], "step": 0}}
	var ps: PackedScene = load(Game.WORLD_SCENE)
	w = ps.instantiate()
	w.setup({"map": "casa_aren", "no_banner": true})
	add_child(w)
	await tree.process_frame
	Quests.store().erase("_")
	check_references()
	check_geometry()
	simulate_main()
	simulate_side()
	print("QUESTPATH problems=%d" % problems.size())
	for p in problems:
		print("  - ", p)
	await tree.create_timer(0.2, true, false, true).timeout
	tree.quit(0 if problems.is_empty() else 1)


func each_cmd(cmds: Variant, cb: Callable, path: String) -> void:
	if cmds is String:
		return
	if cmds is Dictionary:
		cmds = [cmds]
	if not cmds is Array:
		return
	for c in cmds:
		if c is Array:
			each_cmd(c, cb, path)
			continue
		if not c is Dictionary:
			continue
		cb.call(c, path)
		for br in ["then", "else", "win", "lose"]:
			if c.get(br) is Array:
				each_cmd(c[br], cb, path)
		if c.get("choice") is Array:
			for o in c["choice"]:
				if o is Dictionary:
					each_cmd(o.get("then", []), cb, path)
					each_cmd(o.get("script", []), cb, path)


func check_references() -> void:
	var tuts := Tutorial.IDS + ["battle"]
	for sid in Db.scripts:
		each_cmd(Db.scripts[sid], func(c: Dictionary, p: String) -> void: _check_cmd(c, p, tuts), sid)
	for mid in Db.maps:
		var m: Dictionary = Db.maps[mid]
		for n in m.get("npcs", []):
			var s = n.get("script")
			if s is String and s != "" and not Db.scripts.has(s):
				bad("%s npc %s script '%s' missing" % [mid, n.get("id"), s])
			elif s is Array or s is Dictionary:
				each_cmd(s, func(c: Dictionary, p: String) -> void: _check_cmd(c, p, tuts), "%s/%s" % [mid, n.get("id")])
			var ch := str(n.get("char", n.get("id", "")))
			if Db.character(ch).is_empty():
				bad("%s npc %s char '%s' missing" % [mid, n.get("id"), ch])
			if n.get("shop") != null and not Db.shops.has(str(n["shop"])):
				bad("%s npc %s shop '%s' missing" % [mid, n.get("id"), n["shop"]])
		for tg in m.get("triggers", []):
			var s2 = tg.get("script")
			if s2 is String and s2 != "" and not Db.scripts.has(s2):
				bad("%s trigger script '%s' missing" % [mid, s2])
		if m.get("onEnter") is String and not Db.scripts.has(str(m["onEnter"])):
			bad("%s onEnter '%s' missing" % [mid, m["onEnter"]])
		for wp in m.get("warps", []):
			if not Db.maps.has(str(wp.get("to", ""))):
				bad("%s warp to unknown map '%s'" % [mid, wp.get("to")])
		var enc = m.get("encounters")
		if enc is Dictionary and not Db.encounters.has(str(enc.get("region", ""))):
			bad("%s encounter region '%s' missing" % [mid, enc.get("region")])
	for reg in Db.encounters:
		for g in Db.encounters[reg]:
			for e in g.get("enemies", []):
				if not Db.enemies.has(str(e)):
					bad("encounter %s enemy '%s' missing" % [reg, e])
	for qid in Db.quests:
		var q: Dictionary = Db.quests[qid]
		if q.get("next") is String and not Db.quests.has(str(q["next"])):
			bad("quest %s next '%s' missing" % [qid, q["next"]])
		for st in q.get("steps", []):
			var mk = st.get("marker")
			if mk != null and (not mk is Dictionary or not Db.maps.has(str(mk.get("map", "")))):
				bad("quest %s step marker map '%s' missing" % [qid, mk.get("map") if mk is Dictionary else mk])
			var tg = st.get("target")
			var t := str(tg[0] if tg is Array else tg)
			match str(st.get("type", "")):
				"kill", "boss":
					if not Db.enemies.has(t):
						bad("quest %s step enemy '%s' missing" % [qid, t])
				"reach":
					if not Db.maps.has(t):
						bad("quest %s step map '%s' missing" % [qid, t])
				"collect":
					if not Db.items.has(t):
						bad("quest %s step item '%s' missing" % [qid, t])
				"talk":
					if WorldInfo.npc_map(t) == "":
						bad("quest %s talk target '%s' has no npc on any map" % [qid, t])
	for sid in Db.shops:
		for it in Db.shops[sid].get("items", []):
			var iid := str(it.get("id", it) if it is Dictionary else it)
			if not Db.items.has(iid):
				bad("shop %s item '%s' missing" % [sid, iid])


func _check_cmd(c: Dictionary, path: String, tuts: Array) -> void:
	for k in c:
		if not KNOWN.has(k):
			bad("%s: unknown command key '%s'" % [path, k])
	if c.has("say"):
		var who := str(c["say"]) if c["say"] != null else ""
		if who != "" and who != "hero" and who != "player" and Db.character(who).is_empty():
			bad("%s: say char '%s' missing" % [path, who])
	if c.get("battle") is Dictionary:
		for e in c["battle"].get("enemies", []):
			if not Db.enemies.has(str(e)):
				bad("%s: battle enemy '%s' missing" % [path, e])
	if c.get("give") is Dictionary and not Db.items.has(str(c["give"].get("item", ""))):
		bad("%s: give item '%s' missing" % [path, c["give"].get("item")])
	if c.get("take") is Dictionary and not Db.items.has(str(c["take"].get("item", ""))):
		bad("%s: take item '%s' missing" % [path, c["take"].get("item")])
	if c.has("join") and Db.character(str(c["join"])).is_empty():
		bad("%s: join char '%s' missing" % [path, c["join"]])
	if c.has("quest") and not c.has("if") and not Db.quests.has(str(c["quest"])):
		bad("%s: quest '%s' missing" % [path, c["quest"]])
	if c.has("journal") and not Db.journal.has(str(c["journal"])):
		bad("%s: journal '%s' missing" % [path, c["journal"]])
	if c.has("shop") and not Db.shops.has(str(c["shop"])):
		bad("%s: shop '%s' missing" % [path, c["shop"]])
	if c.get("warp") is Dictionary and not Db.maps.has(str(c["warp"].get("map", ""))):
		bad("%s: warp map '%s' missing" % [path, c["warp"].get("map")])
	if c.has("cinematic") and not CinematicPlayer.has_sequence(str(c["cinematic"])):
		bad("%s: cinematic '%s' missing" % [path, c["cinematic"]])
	if c.has("tutorial") and Tutorial.content(str(c["tutorial"])).is_empty():
		bad("%s: tutorial '%s' has no text" % [path, c["tutorial"]])
	if c.has("script") and c.size() == 1 and c["script"] is String and not Db.scripts.has(str(c["script"])):
		bad("%s: sub script '%s' missing" % [path, c["script"]])
	if c.has("goto"):
		pass
	if c.has("crowd") and c["crowd"] is Dictionary:
		for ch in c["crowd"].get("chars", []):
			if Db.character(str(ch)).is_empty():
				bad("%s: crowd char '%s' missing" % [path, ch])


var geo: Dictionary = {}


func geo_sig(map_id: String) -> String:
	var m: Dictionary = Db.maps.get(map_id, {})
	var sig := map_id
	for pt in m.get("patches", []):
		sig += "1" if ScriptRunner.eval_cond(pt.get("cond")) else "0"
	for o in Story.field_objects(m):
		sig += "d" if Story.field_done(map_id, o) else ("c" if ScriptRunner.eval_cond(o.get("cond")) else "n")
	return sig


func geom(map_id: String) -> Dictionary:
	var sig := geo_sig(map_id)
	if geo.has(sig):
		return geo[sig]
	w.load_map(map_id, -1, -1, "down", true)
	var chests := {}
	for ch in w.chests:
		chests[Vector2i(int(ch["x"]), int(ch["y"]))] = true
	var tiles := {}
	for y in w.h:
		for x in w.w:
			var tl: String = w.tile_at(Vector2i(x, y))
			if tl == "counter" or tl == "table" or tl == "stall":
				tiles[Vector2i(x, y)] = true
	var g := {"w": w.w, "h": w.h, "solid": w.solid.duplicate(true), "chests": chests, "waystone": w.waystone, "counters": tiles}
	geo[sig] = g
	return g


func solid_at(g: Dictionary, c: Vector2i) -> bool:
	if c.x < 0 or c.y < 0 or c.x >= int(g["w"]) or c.y >= int(g["h"]):
		return true
	return bool(g["solid"][c.y][c.x])


func in_rect(tg: Dictionary, c: Vector2i) -> bool:
	var tx := int(tg.get("x", 0))
	var ty := int(tg.get("y", 0))
	return c.x >= tx and c.y >= ty and c.x < tx + int(tg.get("w", 1)) and c.y < ty + int(tg.get("h", 1))


func npc_blocks(map_id: String, c: Vector2i, all_npcs: bool) -> bool:
	for n in Db.maps[map_id].get("npcs", []):
		if n.get("wander", false):
			continue
		if Vector2i(int(n.get("x", 0)), int(n.get("y", 0))) != c:
			continue
		if all_npcs:
			if n.get("cond") == null:
				return true
			continue
		var hid = Game.get_flag("npcHidden_" + str(n.get("id")))
		if ScriptRunner.eval_cond(n.get("cond")) and not (hid is bool and hid):
			return true
	return false


func block_at(map_id: String, c: Vector2i) -> bool:
	var tl: Array = Db.maps[map_id].get("triggers", [])
	for i in tl.size():
		var tg: Dictionary = tl[i]
		if not tg.get("block", false) or not in_rect(tg, c):
			continue
		if tg.get("once", false) and Game.has_flag("trig_%s_%s" % [map_id, str(tg.get("id", i))]):
			continue
		if ScriptRunner.eval_cond(tg.get("cond")):
			return true
	return false


func is_warp(map_id: String, c: Vector2i) -> bool:
	for wp in Db.maps[map_id].get("warps", []):
		if int(wp.get("x", -9)) == c.x and int(wp.get("y", -9)) == c.y:
			return true
	return false


func reach_from(map_id: String, starts: Array, blocks: bool) -> Dictionary:
	var g := geom(map_id)
	var seen := {}
	var q: Array = []
	for s in starts:
		if not solid_at(g, s):
			seen[s] = true
			q.append(s)
	while not q.is_empty():
		var c: Vector2i = q.pop_front()
		if is_warp(map_id, c) and not starts.has(c):
			continue
		for d in DIRS:
			var nc: Vector2i = c + d
			if seen.has(nc) or solid_at(g, nc):
				continue
			if g["chests"].has(nc) or nc == g["waystone"] or npc_blocks(map_id, nc, not blocks):
				continue
			if blocks and block_at(map_id, nc):
				continue
			seen[nc] = true
			q.append(nc)
	return seen


func _arrivals(map_id: String) -> Array:
	var out: Array = []
	var sp: Dictionary = Db.map(map_id).get("spawn", {})
	out.append(Vector2i(int(sp.get("x", 1)), int(sp.get("y", 1))))
	for mid in Db.maps:
		for wp in Db.maps[mid].get("warps", []):
			if str(wp.get("to", "")) == map_id and int(wp.get("tx", -1)) >= 0:
				out.append(Vector2i(int(wp["tx"]), int(wp["ty"])))
	return out


func check_geometry() -> void:
	Game.state["flags"] = {}
	for mid in Db.maps:
		var arr := _arrivals(mid)
		var g := geom(mid)
		var seen := reach_from(mid, arr, false)
		var pseen := _patched_seen(mid, arr)
		for a in arr:
			if solid_at(g, a) and not pseen.has(a):
				bad("%s arrival cell %s is solid/out of bounds" % [mid, str(a)])
		for k in pseen:
			seen[k] = true
		_cur_counters = g["counters"]
		var m: Dictionary = Db.maps[mid]
		for wp in m.get("warps", []):
			var c := Vector2i(int(wp.get("x", -1)), int(wp.get("y", -1)))
			if not seen.has(c) and not (wp.has("cond") and _patched_seen(mid, arr).has(c)):
				bad("%s warp at %s -> %s unreachable" % [mid, str(c), wp.get("to")])
		for n in m.get("npcs", []):
			var c2 := Vector2i(int(n.get("x", 0)), int(n.get("y", 0)))
			if not _adj_reachable(seen, c2):
				bad("%s npc %s at %s unreachable" % [mid, n.get("id"), str(c2)])
		for tg in m.get("triggers", []):
			var ok := false
			for yy in int(tg.get("h", 1)):
				for xx in int(tg.get("w", 1)):
					var tc := Vector2i(int(tg.get("x", 0)) + xx, int(tg.get("y", 0)) + yy)
					if (seen.has(tc) and not tg.get("block", false)) or (tg.get("block", false) and _adj_reachable(seen, tc)):
						ok = true
			if not ok:
				bad("%s trigger %s at %d,%d unreachable" % [mid, tg.get("script"), int(tg.get("x", 0)), int(tg.get("y", 0))])
		for ch in m.get("chests", []):
			var cc := Vector2i(int(ch.get("x", 0)), int(ch.get("y", 0)))
			if not _adj_reachable(seen, cc):
				bad("%s chest at %s unreachable" % [mid, str(cc)])
			if ch.get("item") != null and not Db.items.has(str(ch["item"])):
				bad("%s chest item '%s' missing" % [mid, ch["item"]])
		for sg in m.get("signs", []):
			var sc := Vector2i(int(sg.get("x", 0)), int(sg.get("y", 0)))
			if not _adj_reachable(seen, sc):
				bad("%s sign at %s unreachable" % [mid, str(sc)])
			if sg.get("script") is String and not Db.scripts.has(str(sg["script"])):
				bad("%s sign script '%s' missing" % [mid, sg["script"]])


var _cur_counters: Dictionary = {}


func _patched_seen(mid: String, arr: Array) -> Dictionary:
	var keep: Dictionary = Game.state["flags"]
	Game.state["flags"] = {}
	for pt in Db.maps[mid].get("patches", []):
		var cd = pt.get("cond")
		if cd is Dictionary and cd.has("flag"):
			Game.state["flags"][str(cd["flag"])] = true
	for o in Story.field_objects(Db.maps[mid]):
		Game.state["flags"][Story.field_flag(mid, o)] = true
	var seen := reach_from(mid, arr, false)
	Game.state["flags"] = keep
	return seen


func _adj_reachable(seen: Dictionary, c: Vector2i) -> bool:
	for d in DIRS:
		if seen.has(c + d):
			return true
		if _cur_counters.has(c + d) and seen.has(c + d * 2):
			return true
	return false


func main_pos() -> Array:
	for qid in MAIN:
		var st := Quests.status(qid)
		if st == "active":
			var s: Dictionary = Quests.store()[qid]
			return [qid, int(s.get("step", 0))]
		if st == "":
			return [qid, -1]
	return ["", -1]


func progress_key() -> String:
	var p := main_pos()
	var s: Dictionary = Quests.store().get(p[0], {})
	return "%s:%d:%s" % [p[0], p[1], str(s.get("progress", []))]


func map_graph(start: String) -> Dictionary:
	var out := {start: true}
	var q: Array = [start]
	var entry := {start: _arrivals(start)}
	while not q.is_empty():
		var mid: String = q.pop_front()
		var seen := reach_from(mid, entry[mid], true)
		for wp in Db.maps[mid].get("warps", []):
			var c := Vector2i(int(wp.get("x", -1)), int(wp.get("y", -1)))
			if not ScriptRunner.eval_cond(wp.get("cond")) or not seen.has(c):
				continue
			var to := str(wp.get("to", ""))
			if out.has(to):
				continue
			out[to] = true
			entry[to] = [Vector2i(int(wp.get("tx", -1)), int(wp.get("ty", -1)))]
			q.append(to)
		for sg in Db.maps[mid].get("signs", []):
			if sg.get("script") == null or not _adj_reachable(seen, Vector2i(int(sg.get("x", 0)), int(sg.get("y", 0)))):
				continue
			each_cmd(ScriptRunner.resolve(sg["script"]), func(c: Dictionary, _p: String) -> void:
				if not c.get("warp") is Dictionary or out.has(str(c["warp"].get("map", ""))):
					return
				var dest := str(c["warp"]["map"])
				out[dest] = true
				entry[dest] = [Vector2i(int(c["warp"].get("x", -1)), int(c["warp"].get("y", -1)))]
				q.append(dest), mid)
	reach_cache = entry
	return out


func exec_sym(cmds: Variant, depth: int = 0) -> void:
	if depth > 12:
		return
	var list := ScriptRunner.resolve(cmds)
	var i := 0
	while i < list.size():
		var c = list[i]
		i += 1
		if not c is Dictionary:
			continue
		if c.has("end"):
			return
		if c.has("if"):
			exec_sym(c.get("then", []) if ScriptRunner.eval_cond(c["if"]) else c.get("else", []), depth + 1)
			continue
		if c.has("choice"):
			var best: Variant = null
			for o in c["choice"]:
				if o is Dictionary and ScriptRunner.eval_cond(o.get("cond")):
					if best == null:
						best = o
					if JSON.stringify(o).find("\"quest\"") >= 0 or JSON.stringify(o).find("\"flag\"") >= 0:
						best = o
						break
			if best != null:
				exec_sym(best.get("then", best.get("script", [])), depth + 1)
			continue
		if c.has("script") and c.size() == 1:
			exec_sym(c["script"], depth + 1)
			continue
		if c.has("flag"):
			Game.set_flag(str(c["flag"]), c.get("value", true))
			Quests.notify({"type": "flag", "flag": str(c["flag"])})
		elif c.has("give"):
			Inventory.add(str(c["give"].get("item", "")), int(c["give"].get("count", 1)))
			Quests.notify({"type": "collect", "item": str(c["give"].get("item", ""))})
		elif c.has("take"):
			Inventory.remove(str(c["take"].get("item", "")), int(c["take"].get("count", 1)))
		elif c.has("quest"):
			Quests.start(str(c["quest"]))
		elif c.has("questNotify"):
			Quests.notify(c["questNotify"])
		elif c.has("join"):
			Party.recruit(str(c["join"]))
		elif c.has("leave"):
			Party.leave(str(c["leave"]))
		elif c.has("guest"):
			Party.add_guest(str(c["guest"]))
		elif c.has("unguest"):
			Party.remove_guest(str(c["unguest"]))
		elif c.has("storyLocks"):
			Story.lock_story_flags()
		elif c.has("bondFinish"):
			Story.finish_bond(Db.bonds.get(str(c["bondFinish"]), {}))
		elif c.has("bondTalk"):
			for bd in Story.available_bonds():
				Story.finish_bond(bd)
				exec_sym(bd.get("script", []), depth + 1)
		elif c.has("npcHide"):
			Game.set_flag("npcHidden_" + str(c["npcHide"]), true)
		elif c.has("npcShow"):
			Game.set_flag("npcHidden_" + str(c["npcShow"]), false)
		elif c.has("gold") and not c.has("if"):
			Game.add_gold(int(c["gold"]))
		elif c.has("fame"):
			Game.add_fame(int(c["fame"]))
		elif c.has("unlockFastTravel"):
			if not Game.state.get("fastTravel") is Dictionary:
				Game.state["fastTravel"] = {"unlocked": false, "points": []}
			Game.state["fastTravel"]["unlocked"] = true
		elif c.has("postgame"):
			Postgame.sim_cmd(c)
		elif c.has("legend"):
			_sim_legend(str(c["legend"]))
		elif c.has("warp"):
			Game.state["map"] = str(c["warp"].get("map", Game.state.get("map")))
			Quests.notify({"type": "reach", "map": Game.state["map"]})
		elif c.get("battle") is Dictionary:
			var boss := bool(c["battle"].get("boss", false))
			var foes: Array = (c["battle"].get("enemies", []) as Array).duplicate()
			if bool(c["battle"].get("finale", false)):
				Legend.awaken()
				foes.append(Finale.NEXT)
			for e in foes:
				Quests.notify({"type": "kill", "enemy": str(e)})
				if boss or bool(Db.enemies.get(str(e), {}).get("boss", false)):
					Quests.notify({"type": "boss", "enemy": str(e)})
			if c.get("win") is Array:
				exec_sym(c["win"], depth + 1)
		Quests.recheck()


func _sim_legend(what: String) -> void:
	match what:
		"grant":
			Legend.grant()
		"awaken":
			Legend.awaken()
		"forge":
			if Legend.form_ready(Legend.next_form()):
				var cost := Legend.form_cost(Legend.next_form())
				Game.add_gold(int(cost["gold"]))
				for k in cost["mats"]:
					Inventory.add(str(k), int(cost["mats"][k]))
				Legend.evolve_sword()


func entries(maps: Dictionary) -> Array:
	var out: Array = []
	for mid in maps:
		var m: Dictionary = Db.maps[mid]
		if m.get("onEnter") != null and ScriptRunner.eval_cond(m.get("onEnterCond")) and not Game.has_flag("enter_" + mid):
			out.append({"map": mid, "kind": "enter", "script": m["onEnter"], "key": "enter_" + mid})
		var seen := reach_from(mid, reach_cache.get(mid, _arrivals(mid)), true)
		_cur_counters = geom(mid)["counters"]
		for n in m.get("npcs", []):
			var hid = Game.get_flag("npcHidden_" + str(n.get("id")))
			if not ScriptRunner.eval_cond(n.get("cond")) or (hid is bool and hid):
				continue
			var c := Vector2i(int(n.get("x", 0)), int(n.get("y", 0)))
			if not _adj_reachable(seen, c):
				continue
			out.append({"map": mid, "kind": "npc", "id": str(n.get("id")), "char": str(n.get("char", n.get("id"))), "script": n.get("script", "")})
		for sg in m.get("signs", []):
			if sg.get("script") != null and _adj_reachable(seen, Vector2i(int(sg.get("x", 0)), int(sg.get("y", 0)))):
				out.append({"map": mid, "kind": "sign", "script": sg["script"], "key": ""})
		for ch in m.get("chests", []):
			var ck := "chest_%s_%d_%d" % [mid, int(ch.get("x", 0)), int(ch.get("y", 0))]
			if not Game.has_flag(ck) and ch.get("item") != null and _adj_reachable(seen, Vector2i(int(ch.get("x", 0)), int(ch.get("y", 0)))):
				out.append({"map": mid, "kind": "chest", "script": [{"give": {"item": str(ch["item"]), "count": int(ch.get("count", 1))}}], "key": ck})
		for al in (m.get("luz", {}) as Dictionary).get("alvos", []):
			var af := str(al.get("grupo", al.get("flag", "")))
			if af == "" or Game.has_flag(af) or not _adj_reachable(seen, Vector2i(int(al["x"]), int(al["y"]))):
				continue
			out.append({"map": mid, "kind": "luz", "id": str(al["id"]), "script": [{"flag": af}] + ScriptRunner.resolve(al.get("ao_acender", [])) + ScriptRunner.resolve(al.get("abrir", [])), "key": ""})
		for rd in m.get("ronda", []):
			if rd.has("cena") and ScriptRunner.eval_cond(rd.get("cond")) and _adj_reachable(seen, Vector2i(int(rd["x"]), int(rd["y"]))):
				out.append({"map": mid, "kind": "ronda", "id": str(rd["id"]), "script": rd["cena"], "key": ""})
		for fo in Story.field_objects(m):
			if str(fo.get("kind", "")) == "gap" or Story.field_done(mid, fo) or not ScriptRunner.eval_cond(fo.get("cond")) or not (Story.in_party(Story.ability_member(str(fo.get("kind", "")))) or (Game.has_flag("aurora_rekindled") and (Game.state.get("roster", []) as Array).has(Story.ability_member(str(fo.get("kind", "")))))):
				continue
			var fc := Vector2i(int(fo.get("x", 0)), int(fo.get("y", 0)))
			var fr = fo.get("from")
			var near := seen.has(Vector2i(int(fr[0]), int(fr[1]))) if fr is Array and fr.size() >= 2 else _adj_reachable(seen, fc)
			if near:
				var fw := Story.ability_member(str(fo.get("kind", "")))
				if not Story.in_party(fw):
					var pa: Array = Game.state["party"]
					pa[pa.size() - 1] = fw
				Game.state["lead"] = fw
				out.append({"map": mid, "kind": "field", "id": str(fo.get("id", "")), "script": Story.field_script(mid, fo), "key": ""})
		var tl: Array = m.get("triggers", [])
		for i in tl.size():
			var tg: Dictionary = tl[i]
			var key := "trig_%s_%s" % [mid, str(tg.get("id", i))]
			if tg.get("once", false) and Game.has_flag(key):
				continue
			if not ScriptRunner.eval_cond(tg.get("cond")):
				continue
			var ok := false
			for yy in int(tg.get("h", 1)):
				for xx in int(tg.get("w", 1)):
					var tc := Vector2i(int(tg.get("x", 0)) + xx, int(tg.get("y", 0)) + yy)
					if tg.get("block", false):
						if _adj_reachable(seen, tc):
							ok = true
					elif seen.has(tc):
						ok = true
			if ok:
				out.append({"map": mid, "kind": "trigger", "script": tg.get("script", ""), "key": key if tg.get("once", false) else ""})
	return out


func run_entry(e: Dictionary) -> void:
	Game.state["map"] = e["map"]
	Quests.notify({"type": "reach", "map": e["map"]})
	if e["kind"] == "npc":
		Quests.notify({"type": "talk", "npc": e["id"]})
		if e["char"] != e["id"]:
			Quests.notify({"type": "talk", "npc": e["char"]})
	if str(e.get("key", "")) != "":
		Game.set_flag(e["key"], true)
	exec_sym(e["script"])
	Quests.recheck()


func simulate_main() -> void:
	Quests.reset()
	Game.state["quests"] = {}
	Game.state["flags"] = {"intro_started": true}
	Game.state["map"] = "casa_aren"
	exec_sym("intro")
	var guard := 0
	var stuck_at := ""
	var last_q := ""
	while guard < 400:
		guard += 1
		var pos := main_pos()
		if pos[0] == "":
			break
		if pos[0] != last_q:
			last_q = pos[0]
			snaps.append([pos[0], Game.state.duplicate(true)])
		if pos[1] < 0 and (MAIN.find(pos[0]) <= 0 or Db.quests[MAIN[MAIN.find(pos[0]) - 1]].get("next") != null):
			bad("main quest %s never started" % pos[0])
			return
		var step: Dictionary = Db.quests[pos[0]]["steps"][maxi(pos[1], 0)]
		var cur := str(Game.state.get("map", "casa_aren"))
		var maps := map_graph(cur)
		if str(step.get("type")) == "reach":
			var tgt := str(step.get("target"))
			if maps.has(tgt):
				Game.state["map"] = tgt
				Quests.notify({"type": "reach", "map": tgt})
				Quests.recheck()
				note("%s step %d: reach %s ok" % [pos[0], pos[1], tgt])
				continue
		var before := progress_key()
		var advanced := false
		var es := entries(maps)
		for e in es:
			var snap: Dictionary = Game.state.duplicate(true)
			run_entry(e)
			if progress_key() != before:
				note("%s step %d (%s %s): via %s %s on %s" % [pos[0], pos[1], step.get("type"), str(step.get("target")), e["kind"], str(e.get("id", e["script"])), e["map"]])
				advanced = true
				break
			Game.state = snap
		if advanced:
			continue
		var any := false
		for e in es:
			var snap2: Dictionary = Game.state.duplicate(true)
			var fl := JSON.stringify(Game.state.get("flags", {}))
			run_entry(e)
			if JSON.stringify(Game.state.get("flags", {})) != fl:
				any = true
				note("  side progress via %s %s on %s" % [e["kind"], str(e.get("id", e["script"])), e["map"]])
				break
			Game.state = snap2
		if not any:
			bad("STUCK main quest %s step %d (%s %s) from map %s; reachable maps=%s" % [pos[0], pos[1], step.get("type"), str(step.get("target")), cur, str(maps.keys())])
			return
	if Quests.status("mq12_aurora") == "done":
		note("all main quests completable")
	else:
		bad("main chain not finished")


func kill_via_encounter(enemy: String, maps: Dictionary) -> bool:
	for mid in maps:
		for rd in Db.maps[mid].get("ronda", []):
			if (rd.get("enemies", []) as Array).has(enemy):
				return true
		var enc = Db.maps[mid].get("encounters")
		if not enc is Dictionary:
			continue
		for g in Db.encounters.get(str(enc.get("region", "")), []):
			if (g.get("enemies", []) as Array).has(enemy):
				return true
	return false


func try_side(qid: String) -> String:
	var guard := 0
	while guard < 60:
		guard += 1
		var st := Quests.status(qid)
		if st == "done":
			return ""
		var maps := map_graph(str(Game.state.get("map", "vila_aurora")))
		if st == "active":
			var s: Dictionary = Quests.store()[qid]
			var step: Dictionary = Db.quests[qid]["steps"][int(s.get("step", 0))]
			var t := str(step.get("type"))
			var tg := str(step.get("target")[0] if step.get("target") is Array else step.get("target"))
			if t == "reach" and maps.has(tg):
				Game.state["map"] = tg
				Quests.notify({"type": "reach", "map": tg})
				continue
			if t == "kill" and kill_via_encounter(tg, maps):
				for i in int(step.get("count", 1)):
					Quests.notify({"type": "kill", "enemy": tg})
				continue
		var key := JSON.stringify(Quests.store().get(qid, {}))
		var moved := false
		for e in entries(maps):
			var snap: Dictionary = Game.state.duplicate(true)
			run_entry(e)
			if JSON.stringify(Quests.store().get(qid, {})) != key:
				moved = true
				break
			Game.state = snap
		if not moved:
			var giver := str(Db.quests[qid].get("giver", ""))
			for e in entries(maps):
				if e["kind"] != "npc" or (e["id"] != giver and e["char"] != giver):
					continue
				var snap3: Dictionary = Game.state.duplicate(true)
				var fl := JSON.stringify(Game.state.get("flags", {}))
				run_entry(e)
				if JSON.stringify(Game.state.get("flags", {})) != fl:
					moved = true
					break
				Game.state = snap3
		if not moved:
			if Quests.status(qid) == "active":
				var s2: Dictionary = Quests.store()[qid]
				var st2: Dictionary = Db.quests[qid]["steps"][int(s2.get("step", 0))]
				return "step %d (%s %s)" % [int(s2.get("step", 0)), st2.get("type"), str(st2.get("target"))]
			return "not started"
	return "loop"


func simulate_side() -> void:
	var base: Dictionary = Game.state.duplicate(true)
	var side: Array = []
	for qid in Db.quests:
		if str(Db.quests[qid].get("kind", "")) != "main":
			side.append(qid)
	var done := {}
	var why := {}
	for p in 2:
		for qid in side:
			if done.has(qid):
				continue
			var snap: Dictionary = Game.state.duplicate(true)
			var r := try_side(qid)
			if r == "":
				done[qid] = "post-game"
			else:
				why[qid] = r
				Game.state = snap
	for qid in side:
		if done.has(qid):
			continue
		for i in snaps.size():
			Game.state = (snaps[i][1] as Dictionary).duplicate(true)
			if try_side(qid) == "":
				done[qid] = "from " + str(snaps[i][0])
				break
	for qid in side:
		if not done.has(qid):
			bad("side quest %s not completable (post-game: %s)" % [qid, why.get(qid, "?")])
		elif str(done[qid]) != "post-game":
			note("side quest %s completable %s but not post-game (%s)" % [qid, done[qid], why.get(qid, "")])
		else:
			note("side quest %s completable" % qid)
	var last := MAIN.find("mq12_aurora")
	var early := 0
	var total := 0
	for qid in side:
		var ch := int(Db.quests[qid].get("chapter", 0))
		if ch < 1 or ch > 5 or str(qid).begins_with("pg"):
			continue
		total += 1
		var at := ""
		for i in snaps.size():
			if MAIN.find(str(snaps[i][0])) > last:
				break
			Game.state = (snaps[i][1] as Dictionary).duplicate(true)
			if try_side(qid) == "":
				at = str(snaps[i][0])
				break
		if at == "":
			bad("side quest %s (chapter %d) not completable before the ending" % [qid, ch])
		else:
			early += 1
			note("side quest %s completable during the story from %s" % [qid, at])
	note("side quests completable before the ending: %d/%d" % [early, total])
	Game.state = base
