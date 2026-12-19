extends Node

const SHOTS := "/home/user/spec/godot_shots"

var tree: SceneTree
var errors := 0


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/world_%s.png" % [SHOTS, name])


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func press(action: String, hold: float = 0.08) -> void:
	Input.action_press(action)
	await wait(hold)
	Input.action_release(action)
	await wait(0.05)


func world() -> Node:
	return tree.current_scene


func check(cond: bool, msg: String) -> void:
	if not cond:
		errors += 1
		printerr("WORLD TEST FAIL: ", msg)
	else:
		print("ok: ", msg)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Quests.start("mq01_cinzas_vila")
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down"})
	await wait(1.4)
	var w := world()
	check(w != null and w.has_method("load_map"), "world loaded")
	check(w.map_id == "vila_aurora", "map is vila_aurora")
	await shot("01_vila")
	Input.action_press("move_right")
	await wait(0.7)
	Input.action_release("move_right")
	await wait(0.4)
	check(w.hero.cell.x > 10, "hero walked right")
	Input.action_press("move_down")
	Input.action_press("cancel")
	await wait(0.35)
	await shot("02_run")
	Input.action_release("move_down")
	Input.action_release("cancel")
	await wait(0.4)
	w.load_map("casa_aren", 13, 10, "down")
	await wait(0.6)
	await shot("03_casa")
	w.interact()
	await wait(1.6)
	check(w.runner.running, "dialog running with edda")
	await shot("04_dialog_edda")
	var guard := 0
	while w.runner.running and guard < 40:
		guard += 1
		var d = w.runner.dialog
		if d != null and is_instance_valid(d) and d.mode == "choice":
			await press("move_down")
		await press("confirm")
		await wait(0.25)
	await wait(0.4)
	check(not w.runner.running, "dialog finished")
	w.run_script([
		{"say": "aren", "expr": "determined", "text": "Eu vou encontrar a Lyra. Custe o que custar."},
		{"say": "brann", "expr": "angry", "text": "Hmpf. Garoto teimoso."},
		{"say": "sef", "expr": "sad", "text": "..."},
		{"say": "tito", "expr": "happy", "text": "Você é o maior herói do mundo, {hero}!"},
		{"text": "Uma voz ecoa pela casa."},
		{"choice": [{"text": "Sim", "then": []}, {"text": "Não", "then": []}]},
	])
	await wait(1.4)
	await shot("05_dialog_hero")
	await press("confirm")
	await wait(1.4)
	await shot("06_dialog_brann")
	await press("confirm")
	await wait(1.0)
	await press("confirm")
	await wait(1.4)
	await shot("07_dialog_pixel")
	await press("confirm")
	await wait(1.0)
	await press("confirm")
	await wait(0.6)
	await shot("08_choice")
	await press("confirm")
	await wait(0.5)
	w.load_map("vila_aurora", 25, 11, "up")
	await wait(0.5)
	Game.state["fastTravel"]["unlocked"] = true
	Game.state["fastTravel"]["points"] = ["vila_aurora", "porto_lumen", "picos_gelidos"]
	Game.state["visited"]["trilha_vagalumes"] = true
	Game.state["visited"]["porto_lumen"] = true
	w.refresh_state()
	await wait(0.3)
	await shot("09_minimap")
	var wm = w.open_world_map()
	await wait(0.6)
	check(wm != null, "world map opened")
	await shot("10_worldmap")
	Game.pop_overlay(wm)
	await wait(0.3)
	var ft = Game.push_overlay(w.FAST_TRAVEL_SCENE)
	await wait(0.6)
	await shot("11_fasttravel")
	await press("move_down")
	await press("confirm")
	await wait(2.0)
	check(w.map_id == "porto_lumen", "fast travel to porto_lumen")
	await shot("12_porto")
	w.load_map("trilha_vagalumes", 10, 12, "right")
	await wait(0.5)
	await shot("13_trilha")
	w.start_encounter(["limo_orvalho"])
	await wait(0.75)
	await shot("14_encounter_fx")
	await wait(2.5)
	check(Game.current_scene_path == Game.WORLD_SCENE, "returned to world after battle")
	await wait(0.5)
	await shot("15_after_battle")
	w.load_map("bosque_sussurrante", -1, -1, "up")
	await wait(0.6)
	await shot("16_bosque")
	w.load_map("cavernas_cristal", -1, -1, "up")
	await wait(0.6)
	await shot("17_cave")
	w.load_map("picos_gelidos", -1, -1, "up")
	await wait(0.6)
	await shot("18_snow")
	w.load_map("fortaleza_rubra", -1, -1, "up")
	await wait(0.6)
	await shot("19_castle")
	w.load_map("ruinas_celestes", -1, -1, "up")
	await wait(0.6)
	await shot("20_ruins")
	Game.state["quests"] = {}
	w.run_script("intro")
	await wait(2.5)
	await shot("21_intro_a")
	for i in 6:
		await press("confirm")
		await wait(0.9)
	await shot("22_intro_b")
	guard = 0
	while w.runner.running and guard < 80:
		guard += 1
		var d2 = w.runner.dialog
		if d2 != null and is_instance_valid(d2) and d2.mode == "choice":
			await press("move_down")
		await press("confirm")
		await wait(0.3)
	check(not w.runner.running, "intro finished")
	check(Quests.status("mq01_cinzas_vila") != "", "intro started mq01")
	await wait(0.6)
	await shot("23_after_intro")
	w.run_script([{"crowd": {"chars": ["tito", "dario", "ivone", "edda", "brann", "sef", "mira", "kael"], "expr": "happy"}}, {"say": "edda", "expr": "happy", "text": "Viva o {hero}! Herói da Aurora!"}])
	await wait(1.6)
	await shot("24_crowd")
	await press("confirm")
	await wait(0.6)
	w.run_script([{"title_card": {"text": "Epílogo — A Festa da Aurora"}}])
	await wait(1.4)
	await shot("25_title_card")
	await wait(3.0)
	print("WORLD TEST DONE errors=", errors)
	tree.quit(0 if errors == 0 else 1)
