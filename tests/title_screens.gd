extends Node

const SHOTS := "/home/user/spec/godot_shots"


func shot(tag: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	DirAccess.make_dir_recursive_absolute(SHOTS)
	get_viewport().get_texture().get_image().save_png("%s/title_screens_%s.png" % [SHOTS, tag])


func wait(tree: SceneTree, s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func key(tree: SceneTree, code: Key, unicode: int = 0) -> void:
	var e := InputEventKey.new()
	e.keycode = code
	e.physical_keycode = code
	e.unicode = unicode
	e.pressed = true
	Input.parse_input_event(e)
	await tree.process_frame
	var r := e.duplicate()
	r.pressed = false
	Input.parse_input_event(r)
	await tree.process_frame


func run(tree: SceneTree) -> void:
	await tree.process_frame
	I18n.set_lang("pt")
	Game.goto(Game.TITLE_SCENE, {}, 0.0)
	await wait(tree, 2.6)
	await shot("1_intro")
	await key(tree, KEY_ENTER)
	await wait(tree, 0.6)
	await shot("2_menu")
	var title := tree.current_scene
	print("TITLE_STATE ", title.autotest_state())
	var guard := 0
	while title.autotest_state()["item"] != "settings" and guard < 10:
		guard += 1
		await key(tree, KEY_DOWN)
	await wait(tree, 0.3)
	await key(tree, KEY_ENTER)
	await wait(tree, 0.5)
	await shot("3_settings")
	print("SETTINGS_OPEN ", Game.has_overlay())
	await key(tree, KEY_ESCAPE)
	await wait(tree, 0.4)
	await key(tree, KEY_E)
	await wait(tree, 0.3)
	await shot("4_lang_en")
	print("HAS_SAVE ", Save.has_any())
	await key(tree, KEY_Q)
	await wait(tree, 0.2)
	print("TITLE_STATE ", title.autotest_state())
	while title.autotest_state()["item"] != "new":
		await key(tree, KEY_UP)
	await key(tree, KEY_ENTER)
	await wait(tree, 1.2)
	var ne := tree.current_scene
	print("SCENE ", ne.scene_file_path)
	await shot("5_name_default")
	for ch in "Lucas":
		await key(tree, KEY_A, ch.unicode_at(0))
	await wait(tree, 0.2)
	await key(tree, KEY_DOWN)
	await key(tree, KEY_LEFT)
	await key(tree, KEY_UP)
	await wait(tree, 0.2)
	await shot("6_name_typed")
	await key(tree, KEY_DOWN)
	await key(tree, KEY_RIGHT)
	await wait(tree, 0.1)
	print("NAME ", ne.current_name())
	ne.autotest_confirm()
	await wait(tree, 1.6)
	print("HERO ", Game.state.get("hero_name", ""), " SCENE ", tree.current_scene.scene_file_path, " OVERLAYS ", Game.overlays().size())
	await shot("7_after_confirm")
	await wait(tree, 3.0)
	await shot("8_flashback")
	print("TITLE_SCREENS_DONE")
	tree.quit(0)
