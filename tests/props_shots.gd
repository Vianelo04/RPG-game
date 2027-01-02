extends Node

var shots := "/tmp/crshots"
var tree: SceneTree
var only := ""
var tag := ""


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(shots)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%s%s.png" % [shots, tag, name])


func clear_runner(w: Node) -> void:
	var guard := 0
	while w.runner.running and guard < 200:
		guard += 1
		var top = Game.top_overlay()
		if top != null and top.has_method("skip"):
			top.skip()
		var ev := InputEventAction.new()
		ev.action = "confirm"
		ev.pressed = true
		Input.parse_input_event(ev)
		await wait(0.06)
		var up := InputEventAction.new()
		up.action = "confirm"
		up.pressed = false
		Input.parse_input_event(up)
		await wait(0.12)


func visit(w: Node, id: String, x: int, y: int, dir: String, name: String, period: String = "dia", frames: int = 0) -> void:
	if only != "" and not name.begins_with(only):
		return
	Towns.st()["period"] = period
	w.params["no_banner"] = true
	w.load_map(id, x, y, dir)
	w.pending_enter = false
	await wait(0.3)
	await clear_runner(w)
	w.hero.place(Vector2i(x, y), dir)
	w.rebuild_followers(false)
	for f in w.followers:
		f.place(f.cell, dir)
	w.update_camera(true)
	w.hud.visible = false
	await wait(0.8)
	await shot(name)
	for i in frames:
		await wait(0.1)
		await shot("%s_f%02d" % [name, i])


func run(t: SceneTree) -> void:
	tree = t
	var gif := false
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
		if a.begins_with("--out="):
			shots = a.substr(6)
		if a.begins_with("--tag="):
			tag = a.substr(6)
		if a == "--gif":
			gif = true
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	await wait(1.4)
	var w: Node = tree.current_scene
	await visit(w, "cavernas_cristal", 25, 5, "down", "caverna", "dia", 36 if gif else 0)
	await visit(w, "cavernas_cristal", 9, 11, "down", "caverna_b")
	await visit(w, "torre_aurora", 14, 10, "down", "aurora")
	await visit(w, "poco_cinza", 18, 2, "down", "poco")
	await visit(w, "gruta_farol", 25, 14, "down", "gruta")
	await visit(w, "santuario_veu", 24, 3, "down", "santuario")
	await visit(w, "ruinas_celestes", 23, 4, "down", "ruinas")
	await visit(w, "ruinas_celestes", 24, 17, "down", "ruinas_b")
	await visit(w, "fortaleza_rubra", 24, 28, "down", "fortaleza")
	await visit(w, "torre_ventos", 19, 3, "down", "torre_ventos")
	await visit(w, "ermo_ambar", 20, 14, "down", "ermo")
	tree.quit(0)
