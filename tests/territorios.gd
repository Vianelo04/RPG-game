extends Node

var tree: SceneTree
var out := "/tmp/terr"


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	var spots := []
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--spots="):
			spots = Array(a.substr(8).split(";", false))
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.set_flag("middle_open", true)
	for pid in ["brann", "mira", "sef"]:
		Party.recruit(pid)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	await wait(1.4)
	var w: Node = tree.current_scene
	DirAccess.make_dir_recursive_absolute(out)
	for s in spots:
		var p: PackedStringArray = s.split(",")
		Towns.st()["period"] = p[5] if p.size() > 5 else "dia"
		w.load_map(p[0], int(p[1]), int(p[2]), p[3])
		w.pending_enter = false
		w.update_camera(true)
		w.hud.visible = false
		await wait(0.5)
		if DisplayServer.get_name() != "headless":
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_png("%s/%s.png" % [out, p[4]])
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--passeio="):
			var q := a.substr(10).split(",")
			await passeio(w, q[0], int(q[1]), int(q[2]), q[3], q[4] if q.size() > 4 else "dia")
	print("fps ", Engine.get_frames_per_second())
	tree.quit(0)


func passeio(w: Node, id: String, x: int, y: int, route: String, period: String = "dia") -> void:
	Towns.st()["period"] = period
	w.load_map(id, x, y, "up")
	w.pending_enter = false
	w.hud.visible = false
	w.update_camera(true)
	await wait(0.6)
	for step in route.split(" ", false):
		var d := str({"U": "move_up", "D": "move_down", "L": "move_left", "R": "move_right"}[step[0]])
		var goal: Vector2i = w.hero.cell + w.DIRS[d.substr(5)] * int(step.substr(1))
		Input.action_press(d)
		var g := 0
		while g < 900 and w.hero.cell != goal:
			g += 1
			await tree.process_frame
		Input.action_release(d)
		if g >= 900:
			print("PARADO em ", w.hero.cell, " indo para ", goal)
			return
		while w.hero.moving:
			await tree.process_frame
	print("PASSEIO ok ", w.hero.cell)
	await wait(1.0)
