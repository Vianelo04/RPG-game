extends Node

const SHOTS := "/home/user/spec/godot_shots"
const LANGS := ["pt", "en", "it", "es", "ja"]

var tree: SceneTree
var errors := 0
var passes := 0


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/towns_%s.png" % [SHOTS, name])


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func check(cond: bool, msg: String) -> void:
	if not cond:
		errors += 1
		printerr("TOWNS FAIL: ", msg)
	else:
		passes += 1


func press(action: String, hold: float = 0.08) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = true
	Input.parse_input_event(ev)
	await wait(hold)
	var up := InputEventAction.new()
	up.action = action
	up.pressed = false
	Input.parse_input_event(up)
	await wait(0.05)


func world() -> Node:
	return tree.current_scene


func drive(w: Node, picks: Array = [], guard_max: int = 200) -> void:
	var guard := 0
	var pi := 0
	await wait(0.3)
	while w.runner.running and guard < guard_max:
		guard += 1
		var d = w.runner.dialog
		var top = Game.top_overlay()
		if top != null and top != d:
			Game.pop_overlay(top)
			await wait(0.3)
			continue
		if d == null or not is_instance_valid(d) or d.mode == "":
			await wait(0.15)
			continue
		if d.mode == "choice":
			var n := int(picks[pi]) if pi < picks.size() else 0
			pi += 1
			for k in n:
				await press("move_down")
		await press("confirm")
		await wait(0.2)
	await wait(0.4)


func set_done(q: String) -> void:
	var all := Quests.store()
	var prog := []
	for _s in Db.quest(q).get("steps", []):
		prog.append(1)
	all[q] = {"status": "done", "progress": prog, "step": prog.size()}


func walk_until(w: Node, dir: String, cond: Callable, timeout: float = 4.0) -> bool:
	var t := 0.0
	Input.action_press("move_" + dir)
	while t < timeout and not cond.call():
		await wait(0.05)
		t += 0.05
	Input.action_release("move_" + dir)
	await wait(0.7)
	return cond.call()


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.set_flag("tutorial_battle_done", true)
	Game.set_flag("oswin_talked", true)
	Game.set_flag("edda_bencao", true)
	Game.set_flag("enter_porto_lumen", true)
	for id in ["sete_pontes", "campos_dourados", "brejo_lanternas", "copa_alta", "vale_florada", "serra_fuligem", "gruta_micelia", "valdouro", "vespera"]:
		Game.set_flag("enter_" + id, true)
	Game.set_flag("griffin_obtained", true)
	Game.set_flag("mira_joined", true)
	set_done("mq01_cinzas_vila")
	Quests.start("mq02_trilha")
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down"})
	await wait(1.4)
	var w := world()
	check(w != null and w.has_method("apply_period"), "world loaded")
	test_data()
	await test_doors(w)
	await test_schedules(w)
	await test_steps(w)
	test_lines()
	await test_ash(w)
	await test_smith(w)
	await test_notebook(w)
	await test_sleep_and_save(w)
	await test_shots(w)
	print("TOWNS passes=%d failures=%d" % [passes, errors])
	tree.quit(0 if errors == 0 else 1)


func test_data() -> void:
	for key in ["towns_periods", "towns_ash", "towns_smith"]:
		check(Db.tutorials.has(key), "tutorial " + key)
	for id in ["nilo", "anselmo", "lia"]:
		check(Db.characters.has(id), "character " + id)
		check(Art.portrait(id, "neutral") != null, "portrait " + id)
	for code in LANGS:
		var d = Db.read_json("res://data/lang/%s/towns.json" % code)
		check(d is Dictionary and d.size() > 200, "lang pack " + code)
	for mid in Db.maps:
		var m: Dictionary = Db.maps[mid]
		for n in m.get("npcs", []):
			var lf = n.get("lines_by_flag")
			if lf is Array:
				for e in lf:
					check(Db.scripts.has(str(e.get("script", ""))), "line script %s" % e.get("script", ""))
			var lp = n.get("lines_by_period")
			if lp is Dictionary:
				for p in lp:
					check(Db.scripts.has(str(lp[p])), "period script %s" % lp[p])
			if n.get("char") != null:
				check(Art.portrait(str(n["char"]), "neutral") != null, "npc face " + str(n["char"]))


func town_maps() -> Array:
	var out := []
	for mid in Db.maps:
		var m: Dictionary = Db.maps[mid]
		if str(m.get("type", "")) == "town" and str(m.get("tileset", "")) != "interior":
			out.append(mid)
	return out


func test_doors(w: Node) -> void:
	var towns := town_maps()
	check(towns.has("vila_aurora") and towns.has("porto_lumen"), "town list")
	for mid in Db.maps:
		var rows: Array = Db.maps[mid].get("rows", [])
		var legend: Dictionary = Db.maps[mid].get("legend", {}) if Db.maps[mid].get("legend") is Dictionary else {}
		var seen := {}
		for y in rows.size():
			for x in str(rows[y]).length():
				var ch: String = str(rows[y])[x]
				var nm := str(legend.get(ch, Art.tile_for_char(ch)))
				if nm != "house" and nm != "door" or seen.has(Vector2i(x, y)):
					continue
				var comp := []
				var q := [Vector2i(x, y)]
				seen[Vector2i(x, y)] = true
				while not q.is_empty():
					var c: Vector2i = q.pop_back()
					comp.append(c)
					for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
						var n: Vector2i = c + d
						if n.y < 0 or n.y >= rows.size() or n.x < 0 or n.x >= str(rows[n.y]).length() or seen.has(n):
							continue
						var nn := str(legend.get(str(rows[n.y])[n.x], Art.tile_for_char(str(rows[n.y])[n.x])))
						if nn == "house" or nn == "door":
							seen[n] = true
							q.append(n)
				var doors := comp.filter(func(c): return str(rows[c.y])[c.x] == "D" or str(legend.get(str(rows[c.y])[c.x], "")) == "door")
				check(not doors.is_empty(), "building at %s %s has a door" % [mid, comp[0]])
				for dc in doors:
					var has_warp := false
					for wp in Db.maps[mid].get("warps", []):
						if int(wp.get("x", -1)) == dc.x and int(wp.get("y", -1)) == dc.y:
							has_warp = true
					check(has_warp, "door %s %s has a warp" % [mid, dc])
	for mid in towns:
		for wp in Db.maps[mid].get("warps", []):
			var to := str(wp.get("to", ""))
			if not WorldInfo.is_interior(to) or Db.map(to).get("secret", false):
				continue
			w.load_map(mid, int(wp["x"]), int(wp["y"]) + 1, "up")
			await wait(0.4)
			var ok: bool = await walk_until(w, "up", func(): return w.map_id == to)
			check(ok, "enter %s -> %s" % [mid, to])
			if not ok:
				continue
			check(w.hero.cell == Vector2i(int(wp.get("tx", -1)), int(wp.get("ty", -1))), "landing in %s" % to)
			var back := {}
			for bw in Db.maps[to].get("warps", []):
				if str(bw.get("to", "")) == mid:
					back = bw
			check(not back.is_empty(), "%s has a way back to %s" % [to, mid])
			if back.is_empty():
				continue
			w.load_map(to, int(back["x"]), int(back["y"]) - 1, "down")
			await wait(0.4)
			var ok2: bool = await walk_until(w, "down", func(): return w.map_id == mid)
			check(ok2, "leave %s -> %s" % [to, mid])
			check(w.hero.cell == Vector2i(int(back.get("tx", -1)), int(back.get("ty", -1))), "back at %s door" % mid)


func npc(w: Node, id: String) -> WorldActor:
	for n in w.npcs:
		if n.id == id:
			return n
	return null


func test_schedules(w: Node) -> void:
	Towns.set_period("dia")
	w.load_map("vila_aurora", 10, 12, "down")
	await wait(0.4)
	var dia_col: Color = w.canvas_mod.color
	check(npc(w, "ivone") != null and not npc(w, "ivone").cloaked, "ivone at stall by day")
	check(npc(w, "nilo") != null and not npc(w, "nilo").cloaked, "nilo at the well")
	check(npc(w, "edda_memorial").cloaked, "edda not at memorial by day")
	Towns.set_period("entardecer")
	await wait(0.2)
	var ald := npc(w, "aldea_vila")
	check(ald.cell == Vector2i(19, 11), "aldea moves to the well at dusk")
	check(str(Towns.npc_script(ald.def)) == "tw_pl_aldea_entardecer", "dusk-only line")
	Towns.set_period("noite")
	await wait(0.2)
	check(npc(w, "ivone").cloaked, "ivone gone from the stall at night")
	check(not npc(w, "edda_memorial").cloaked, "edda at the memorial at night")
	var night_col: Color = w.canvas_mod.color
	check(night_col.v < dia_col.v - 0.1, "night tint is darker")
	check(w.hero_light != null, "hero light at night")
	w.load_map("mercearia_ivone", 10, 10, "up")
	await wait(0.4)
	check(not npc(w, "ivone_loja").cloaked, "ivone inside at night")
	check(not npc(w, "tito_quarto").cloaked and npc(w, "tito_quarto").cell == Vector2i(20, 4), "tito in his room at night")
	Towns.set_period("dia")
	await wait(0.2)
	check(npc(w, "ivone_loja").cloaked, "ivone not inside by day")
	check(not w.sign_at(Vector2i(5, 5)).is_empty() and w.sign_at(Vector2i(5, 5)).get("script") == "tw_honesty", "honesty box by day")
	w.load_map("porto_lumen", 1, 16, "right")
	await wait(0.4)
	check(not npc(w, "durval").cloaked, "durval at market by day")
	Towns.set_period("noite")
	await wait(0.2)
	check(npc(w, "durval").cloaked and npc(w, "marisa").cloaked, "durval and marisa leave the market at night")
	w.load_map("forja_durval", 13, 10, "up")
	await wait(0.3)
	check(not npc(w, "durval_forja").cloaked, "durval in forge at night")
	w.load_map("casa_marisa", 13, 9, "up")
	await wait(0.3)
	check(not npc(w, "marisa_casa").cloaked, "marisa home at night")
	w.load_map("taverna", 14, 11, "up")
	await wait(0.3)
	check(not npc(w, "marinheiro_cantor").cloaked and not npc(w, "gaspar_noite").cloaked, "night regulars at the tavern")
	Towns.set_period("dia")
	await wait(0.2)
	check(npc(w, "marinheiro_cantor").cloaked, "singer gone by day")


func test_steps(w: Node) -> void:
	w.load_map("vila_aurora", 10, 12, "down")
	await wait(0.3)
	check(Towns.periods_active(), "periods active after leaving chapter one")
	var s := Towns.st()
	s["steps"] = int(Towns.cfg().get("stepsPerPeriod", 160)) - 1
	Towns.on_step(w)
	check(Towns.period() == "entardecer", "steps advance the period")
	w.load_map("mercearia_ivone", 10, 10, "up")
	s["steps"] = 0
	Towns.on_step(w)
	check(int(s["steps"]) == 0, "time frozen indoors")
	Towns.set_period("dia")


func test_lines() -> void:
	var stages := {"s1": ["alfa_defeated"], "s2": ["alfa_defeated", "tova_freed"], "s3": ["alfa_defeated", "tova_freed", "lyra_freed"], "s4": ["alfa_defeated", "tova_freed", "lyra_freed", "aurora_rekindled"]}
	var town_npcs := []
	for mid in Db.maps:
		for n in Db.maps[mid].get("npcs", []):
			if n.get("lines_by_flag") is Array:
				town_npcs.append(n)
	check(town_npcs.size() >= 20, "town npcs with chapter lines: %d" % town_npcs.size())
	for q in Db.quests:
		if str(Db.quest(q).get("kind", "")) == "side":
			set_done(q)
			Game.set_flag(q + "_agradecido", true)
	for stg in ["s1", "s2", "s3", "s4"]:
		for f in ["alfa_defeated", "tova_freed", "lyra_freed", "aurora_rekindled"]:
			Game.set_flag(f, (stages[stg] as Array).has(f))
		check(Towns.stage() == stg, "stage " + stg)
		for n in town_npcs:
			var got := str(Towns.npc_script(n))
			var want := "tw_l_%s_%s" % [str(n["id"]).replace("_loja", "").replace("_quarto", "").replace("_academia", ""), stg]
			if n.get("lines_by_period") is Dictionary and (n["lines_by_period"] as Dictionary).has(Towns.period()):
				continue
			check(got.ends_with("_" + stg) and Db.scripts.has(got), "%s line at %s (%s, want like %s)" % [n["id"], stg, got, want])
			var cmds: Array = Db.scripts.get(got, [])
			var key := str(cmds[0].get("text", "")) if not cmds.is_empty() else ""
			for code in LANGS:
				check(I18n.strings.get(code, {}).has(key), "%s has %s" % [code, key])
	var porto_ok := 0
	for n in Db.maps["porto_lumen"]["npcs"]:
		if n.get("lines_by_flag") is Array:
			porto_ok += 1
	check(porto_ok >= 8, "porto lumen reacts to chapters")
	Game.set_flag("aurora_rekindled", false)
	Game.set_flag("lyra_freed", false)
	Game.set_flag("tova_freed", false)
	Game.set_flag("alfa_defeated", true)
	Quests.store().erase("sq_heroi_tito")
	var tito: Dictionary = {}
	for n in Db.maps["vila_aurora"]["npcs"]:
		if n["id"] == "tito":
			tito = n
	check(str(Towns.npc_script(tito)) == "npc_tito", "quest offer keeps base script")


func test_ash(w: Node) -> void:
	w.load_map("vila_aurora", 21, 12, "up")
	await wait(0.4)
	var before := Towns.ash()
	var ids := []
	for id in Db.enemies:
		if not bool(Db.enemies[id].get("boss", false)) and ids.size() < 3:
			ids.append(id)
	Towns.on_battle_won({"enemies": ids})
	check(Towns.ash() == before + ids.size(), "ash from battle")
	Game.state["towns"]["ash"] = 25
	w.run_script([{"towns": "ash_deliver"}])
	await drive(w)
	check(Game.has_flag("ash_m1") and not Game.has_flag("ash_m2"), "milestone 1")
	check(w.tile_at(Vector2i(36, 12)) == "lamp", "milestone 1 visible outside")
	w.load_map("casa_vazia", 13, 10, "up")
	await wait(0.3)
	check(w.tile_at(Vector2i(9, 6)) != "rock", "party house cleaned")
	check(w.sign_at(Vector2i(7, 3)).get("script") == "tw_sleep", "bed heals after rebuild")
	await shot("01_party_house")
	w.load_map("vila_aurora", 21, 12, "up")
	await wait(0.3)
	Game.state["towns"]["ash"] = 300
	w.run_script([{"towns": "ash_deliver"}])
	await drive(w, [], 400)
	for i in range(1, 6):
		check(Game.has_flag("ash_m%d" % i), "milestone %d" % i)
	await wait(0.6)
	check(npc(w, "lia") != null and not npc(w, "lia").cloaked, "new stall vendor")
	check(w.tile_at(Vector2i(23, 10)) == "stall", "stall visible")
	check(not w.warp_at(Vector2i(41, 22)).is_empty(), "shortcut warp")
	check(w.tile_at(Vector2i(41, 22)) == "path", "shortcut visible")
	check(w.tile_at(Vector2i(19, 12)) == "statue", "aurora statue")
	check(Inventory.count("coracao_cinzas") >= 1, "rare relic")
	await shot("02_vila_rebuilt")
	w.load_map("casa_vazia", 13, 10, "up")
	await wait(0.3)
	check(w.sign_at(Vector2i(20, 3)).get("script") == "tw_storage", "storage chest")
	Inventory.add("pocao_menor", 1)
	var pots := Inventory.count("pocao_menor")
	Towns.st()["storage"]["pocao_menor"] = 2
	w.run_script([{"towns": "storage"}])
	await drive(w, [1, 0, 2])
	check(Inventory.count("pocao_menor") == pots + 2, "storage take out")


func test_smith(w: Node) -> void:
	var hero := Party.member("aren")
	var wid := str(hero["equip"].get("weapon", ""))
	check(wid != "" and Db.items.has(Towns.upgrade_id(wid, 1)), "upgrade variants registered")
	var atk0 := int(Stats.get_stats(hero).get("atk", 0))
	Game.add_gold(5000)
	Inventory.add("minerio_bruto", 5)
	Inventory.add("aco_lumen", 3)
	Inventory.add("nucleo_estelar", 1)
	check(Towns.apply_upgrade("aren", "weapon"), "upgrade +1")
	check(str(hero["equip"]["weapon"]) == Towns.upgrade_id(wid, 1), "weapon is +1")
	check(int(Stats.get_stats(hero).get("atk", 0)) > atk0, "attack raised")
	Towns.set_period("noite")
	w.load_map("forja_durval", 10, 6, "up")
	await wait(0.4)
	var g0 := Game.gold()
	w.run_script([{"towns": "smith"}])
	await drive(w, [0, 0, 0])
	check(str(hero["equip"]["weapon"]) == Towns.upgrade_id(wid, 2), "weapon is +2 via dialog")
	check(Game.gold() < g0, "gold spent")
	check(Towns.apply_upgrade("aren", "weapon"), "upgrade +3")
	check(Towns.upgrade_cost(str(hero["equip"]["weapon"])).is_empty(), "max +3")
	check(Db.item_name(str(hero["equip"]["weapon"])).ends_with("+3"), "name shows +3")
	Towns.set_period("dia")


func test_notebook(w: Node) -> void:
	w.load_map("mercearia_ivone", 22, 4, "up")
	await wait(0.3)
	var n := Towns.notebook_pages().size()
	check(n >= 1, "notebook has pages after chapter one")
	w.interact()
	await drive(w)
	check(Inventory.count("caderno_heroi") == 1, "notebook collected")
	set_done("mq02_trilha")
	check(Towns.notebook_pages().size() == n + 1, "notebook fills with main quests")
	w.refresh_state()
	check(int(Towns.st()["pages_known"]) == n + 1, "new page noticed")


func test_sleep_and_save(w: Node) -> void:
	w.load_map("taverna", 14, 11, "up")
	await wait(0.3)
	for m in Party.all_members():
		m["hp"] = 1
	w.run_script([{"towns": "sleep"}])
	await drive(w, [2])
	check(Towns.period() == "noite", "sleep chooses the period")
	check(int(Party.member("aren")["hp"]) > 1, "sleep heals")
	var path := "user://towns_test.json"
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(JSON.stringify(Game.state))
	f.close()
	var back = Db.read_json(path)
	check(back is Dictionary and str(back.get("towns", {}).get("period", "")) == "noite", "period saved")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func test_shots(w: Node) -> void:
	Towns.set_period("noite")
	w.load_map("vila_aurora", 20, 13, "up")
	await wait(0.8)
	await shot("03_vila_night")
	Towns.set_period("entardecer")
	w.load_map("porto_lumen", 22, 9, "up")
	await wait(0.8)
	await shot("04_porto_dusk")
	Towns.set_period("dia")
	for mid in ["mercearia_ivone", "academia_lumen", "forja_durval", "casa_marisa"]:
		var sp: Dictionary = Db.maps[mid].get("spawn", {})
		w.load_map(mid, int(sp.get("x", 10)), int(sp.get("y", 10)) - 2, "up")
		await wait(0.6)
		await shot("05_" + mid)
	Towns.set_period("noite")
	w.load_map("mercearia_ivone", 20, 5, "up")
	await wait(0.6)
	await shot("06_tito_room_night")
	w.load_map("vila_aurora", 21, 12, "up")
	await wait(0.4)
	w.run_script([{"say": "nilo", "expr": "happy", "text": "tw_nilo_intro1"}])
	await wait(1.4)
	await shot("07_nilo_face")
	await drive(w)
	Towns.set_period("dia")
