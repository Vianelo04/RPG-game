extends Node

const SHOTS := "/home/user/spec/godot_shots"

var tree: SceneTree
var errors := 0


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func press(action: String) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = true
	Input.parse_input_event(ev)
	await wait(0.08)
	var up := InputEventAction.new()
	up.action = action
	up.pressed = false
	Input.parse_input_event(up)
	await wait(0.1)


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/world_tut_%s.png" % [SHOTS, name])


func check(cond: bool, msg: String) -> void:
	if not cond:
		errors += 1
		printerr("WORLD TUT FAIL: ", msg)
	else:
		print("ok: ", msg)


func close_tut() -> void:
	var guard := 0
	while Tutorial.is_open() and guard < 10:
		guard += 1
		await press("confirm")
		await wait(0.3)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Lucas")
	Tutorial.enabled = true
	Game.set_flag("intro_started", true)
	Quests.start("mq01_cinzas_vila")
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down"})
	await wait(2.0)
	var w = tree.current_scene
	check(Tutorial.is_open() and Tutorial.seen("move"), "move tutorial on first control")
	await shot("01_move")
	await close_tut()
	Input.action_press("move_right")
	Input.action_press("cancel")
	await wait(0.6)
	Input.action_release("move_right")
	Input.action_release("cancel")
	await wait(0.3)
	check(Tutorial.seen("run"), "run tutorial on first run")
	await close_tut()
	await wait(0.4)
	w.run_script([{"say": "hero", "expr": "determined", "text": "Meu nome é {hero}."}])
	await wait(1.6)
	await shot("02_hero_name")
	await press("confirm")
	await wait(0.8)
	check(not w.runner.running, "hero line finished")
	print("WORLD TUT DONE errors=", errors)
	tree.quit(0 if errors == 0 else 1)
