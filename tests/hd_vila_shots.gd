extends Node

const SHOTS := "/home/user/spec/godot_shots"

var tree: SceneTree
var extras: Array = []


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/hd_vila_%s.png" % [SHOTS, name])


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


func group(w: Node, at: Vector2i, cast: Array) -> void:
	for e in extras:
		if is_instance_valid(e):
			e.queue_free()
	extras.clear()
	w.hero.place(at, "down")
	var spots := [Vector2i(-1, 0), Vector2i(1, 0), Vector2i(-2, 1), Vector2i(0, 1), Vector2i(2, 1)]
	var dirs := ["right", "left", "right", "up", "left"]
	for i in w.followers.size():
		var f: WorldActor = w.followers[i]
		f.place(at + spots[i], dirs[i])
		f.lane = 0.0
		f.lane_side = 0.0
	var k: int = w.followers.size()
	for cid in cast:
		if k >= spots.size():
			break
		var a := WorldActor.new()
		a.setup("extra_" + str(cid), str(cid), at + spots[k], dirs[k])
		w.entities.add_child(a)
		extras.append(a)
		k += 1


func visit(w: Node, x: int, y: int, name: String, period: String, cast: Array, cam_off: Vector2 = Vector2.ZERO) -> void:
	Towns.st()["period"] = period
	w.params["no_banner"] = true
	w.load_map("vila_aurora", x, y, "down")
	w.pending_enter = false
	await wait(0.3)
	await clear_runner(w)
	extras.clear()
	await group(w, Vector2i(x, y), cast)
	w.update_camera(true)
	w.cam.position += cam_off
	w.cam.reset_smoothing()
	await wait(0.8)
	await shot(name)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	for pid in ["brann", "sef", "mira"]:
		Party.recruit(pid)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	await wait(1.4)
	var w: Node = tree.current_scene
	w.hud.visible = false
	await visit(w, 7, 6, "dia", "dia", ["kael", "tova"], Vector2(0, -20))
	await visit(w, 27, 6, "dia2", "dia", ["kael", "tova"], Vector2(0, -10))
	await visit(w, 7, 6, "noite", "noite", ["kael", "tova"], Vector2(0, -20))
	await visit(w, 15, 15, "praca", "entardecer", ["kael", "tova"], Vector2(0, 30))
	tree.quit(0)
