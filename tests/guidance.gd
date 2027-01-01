extends Node

const SHOTS := "/home/user/spec/godot_shots"
const PLACE_TYPES := ["reach", "talk", "boss", "kill", "flag", "collect"]

var tree: SceneTree
var errors := 0


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/guidance_%s.png" % [SHOTS, name])


func check(cond: bool, msg: String) -> void:
	if not cond:
		errors += 1
		printerr("GUIDANCE FAIL: ", msg)
	else:
		print("ok: ", msg)


func set_step(id: String, step: int) -> void:
	Quests.start(id)
	var s: Dictionary = Quests.store()[id]
	s["status"] = "active"
	s["step"] = step


func press_confirm() -> void:
	var ev := InputEventAction.new()
	ev.action = "confirm"
	ev.pressed = true
	Input.parse_input_event(ev)
	await wait(0.08)
	var up := InputEventAction.new()
	up.action = "confirm"
	up.pressed = false
	Input.parse_input_event(up)
	await wait(0.05)


func close_tuts() -> void:
	var guard := 0
	while Tutorial.is_open() and guard < 12:
		guard += 1
		var ev := InputEventAction.new()
		ev.action = "confirm"
		ev.pressed = true
		Input.parse_input_event(ev)
		await wait(0.1)
		var up := InputEventAction.new()
		up.action = "confirm"
		up.pressed = false
		Input.parse_input_event(up)
		await wait(0.3)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Lucas")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	check_data()
	check_tracking()
	await check_world()
	print("GUIDANCE DONE errors=", errors)
	tree.quit(0 if errors == 0 else 1)


func check_data() -> void:
	var missing := []
	for qid in Db.quests:
		var steps: Array = Db.quests[qid].get("steps", [])
		for i in steps.size():
			var st: Dictionary = steps[i]
			if not PLACE_TYPES.has(str(st.get("type", ""))):
				continue
			var mk = st.get("marker")
			if not mk is Dictionary or not Db.maps.has(str(mk.get("map", ""))):
				missing.append("%s#%d" % [qid, i])
				continue
			var sz := WorldInfo.map_size(str(mk["map"]))
			var r := Rect2i(int(mk["x"]), int(mk["y"]), int(mk["w"]), int(mk["h"]))
			if r.position.x < 0 or r.position.y < 0 or r.end.x > sz.x or r.end.y > sz.y or r.size.x < 2 or r.size.y < 2:
				missing.append("%s#%d bounds" % [qid, i])
			for code in ["pt", "en", "it", "es", "ja"]:
				if str((st.get("text", {}) as Dictionary).get(code, "")) == "":
					missing.append("%s#%d text %s" % [qid, i, code])
	check(missing.is_empty(), "every place step has a region marker and 5 texts %s" % [missing])
	var gm: Dictionary = Db.quests["sq_grifo_negro"]["steps"][1].get("marker", {})
	check(str(gm.get("map", "")) == "picos_gelidos" and Rect2i(int(gm["x"]), int(gm["y"]), int(gm["w"]), int(gm["h"])).has_point(Vector2i(36, 2)), "griffin step marker covers the nest")
	var fm: Dictionary = Db.quests["sq_fera_branca"]["steps"][1].get("marker", {})
	check(str(fm.get("map", "")) == "picos_gelidos", "white beast step marker on picos_gelidos")
	check(Db.items.has("sardinha") and str(Db.item("sardinha").get("category", "")) in ["exploration", "exploracao"], "sardine item with exploration category")
	var sold := false
	for sid in Db.shops:
		if (Db.shops[sid].get("items", []) as Array).has("sardinha"):
			sold = true
	check(sold, "sardine sold in a shop")
	check(Db.scripts.has("npc_bartolomeu_guia") and Db.scripts.has("guide_bartolomeu_hint"), "bartolomeu guidance scripts merged")
	for id in ["minimap", "worldmap", "quest_track"]:
		var c := Tutorial.content(id)
		check(not c.is_empty() and str(c.get("text", "")) != "", "tutorial content %s" % id)
	for code in ["pt", "en", "it", "es", "ja"]:
		I18n.set_lang(code)
		check(I18n.has("guide_dest") and I18n.has("guide_tracking") and I18n.has("guide_hint") and I18n.has("quest_track"), "guidance strings %s" % code)
	I18n.set_lang("pt")


func check_tracking() -> void:
	Quests.start("mq01_cinzas_vila")
	check(Quests.tracked() == "mq01_cinzas_vila", "default tracked is the main quest")
	set_step("sq_grifo_negro", 1)
	set_step("sq_fera_branca", 1)
	check(Quests.trackable().size() == 3, "three trackable quests")
	check(Quests.track("sq_grifo_negro"), "track side quest")
	check(Quests.tracked() == "sq_grifo_negro", "tracked switched to griffin")
	check(Quests.objective() == I18n.tr_obj(Quests.current_step("sq_grifo_negro").get("text")), "objective follows tracked quest")
	check(str(Quests.step_marker("sq_grifo_negro").get("map", "")) == "picos_gelidos", "tracked marker map")
	check(not Quests.track("sq_inexistente"), "cannot track unknown quest")
	var nid := Quests.cycle(1)
	check(nid != "sq_grifo_negro" and Quests.tracked() == nid, "cycle switches tracked quest")
	Quests.track("sq_grifo_negro")
	var saved: Dictionary = JSON.parse_string(JSON.stringify(Game.state))
	var restored := Save.normalize_state(saved)
	check(str(restored.get("tracked_quest", "")) == "sq_grifo_negro", "tracked quest persisted in save data")
	var old: Dictionary = JSON.parse_string(JSON.stringify(Game.state))
	old.erase("tracked_quest")
	var keep: Dictionary = Game.state
	Game.state = Save.normalize_state(old)
	check(Quests.tracked() == "mq01_cinzas_vila", "old save without tracked quest falls back to main")
	Game.state = keep
	var hint := WorldInfo.hint_text("sq_grifo_negro")
	check(hint.find(Db.map_name("picos_gelidos")) >= 0, "oracle hint names the place: %s" % hint)


func check_world() -> void:
	Quests.track("sq_grifo_negro")
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	await wait(1.6)
	var w = tree.current_scene
	check(w != null and w.has_method("cycle_tracked"), "world loaded")
	check(WorldInfo.objective_dest() == Db.map_name("picos_gelidos"), "objective shows destination map")
	check(w.hud.obj_dest.visible and w.hud.obj_dest.text.find(Db.map_name("picos_gelidos")) >= 0, "hud destination line")
	check(w.hud.minimap.exit_cell.x >= 0, "minimap exit toward destination")
	await shot("01_vila_dest")
	var before := Quests.tracked()
	w.cycle_tracked()
	check(Quests.tracked() != before, "Q cycles tracked quest in world")
	Quests.track("sq_grifo_negro")
	w.refresh_state()
	Inventory.add("sardinha", 2)
	w.run_script("guide_bartolomeu_hint")
	await wait(0.4)
	var said := ""
	var guard := 0
	while w.runner.running and guard < 40:
		guard += 1
		var d = w.runner.dialog
		if d != null and is_instance_valid(d) and d.mode != "":
			if guard < 4:
				await shot("05_oracle_%d" % guard)
			for lbl in d.find_children("*", "Label", true, false):
				said += (lbl as Label).text + " "
			for rl in d.find_children("*", "RichTextLabel", true, false):
				said += (rl as RichTextLabel).text + " "
			await press_confirm()
		await wait(0.3)
	check(Inventory.count("sardinha") == 1, "oracle consumed one sardine")
	check(said.find(Db.map_name("picos_gelidos")) >= 0, "oracle revealed the tracked location")
	Game.set_flag("enter_picos_gelidos", true)
	w.warp_to("picos_gelidos", 33, 9, "up", true, false)
	await wait(1.2)
	w = tree.current_scene
	check(w.map_id == "picos_gelidos", "warped to picos")
	var gr = GuideMarks.find(w, "grifo_negro")
	check(gr != null and gr.visible and gr.active, "black griffin actor visible in its nest")
	check(not w.passable(Vector2i(36, 2)), "griffin blocks its cell")
	var fe = GuideMarks.find(w, "fera_branca")
	check(fe != null and fe.visible, "white beast actor visible at its den")
	check(w.decals != null and (w.decals.list as Array).size() >= 2, "feathers and tracks decals")
	check(w.hud.minimap.region.size != Vector2i.ZERO and w.hud.minimap.region.has_point(Vector2i(36, 2)), "minimap region marker on nest")
	check(WorldInfo.objective_dest() == "", "no destination line when on marker map")
	await shot("02_picos_region")
	w.hero.place(Vector2i(36, 7), "up")
	w.update_camera(true)
	await wait(0.3)
	await shot("02b_nest")
	w.hero.place(Vector2i(10, 18), "left")
	w.update_camera(true)
	await wait(0.3)
	await shot("02c_den")
	var wm = w.open_world_map()
	await wait(0.5)
	check(wm != null and wm.obj_map == "picos_gelidos", "world map follows tracked quest")
	await shot("03_worldmap")
	Game.pop_overlay(wm)
	await wait(0.3)
	await close_tuts()
	w.hero.place(Vector2i(36, 5), "up")
	w.hero.place(Vector2i(36, 3), "up")
	w._sync_hero()
	var started: bool = w.interact()
	check(started and w.runner.running, "interacting with the griffin starts its event")
	await wait(0.6)
	await shot("04_griffin_event")
