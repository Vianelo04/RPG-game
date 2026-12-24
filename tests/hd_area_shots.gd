extends Node

const SHOTS := "/home/user/spec/godot_shots"

var tree: SceneTree
var only := ""


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/hd_%s.png" % [SHOTS, name])


func clear_runner(w: Node) -> void:
	var guard := 0
	while w.runner.running and guard < 200:
		guard += 1
		var top = Game.top_overlay()
		if top != null and top.has_method("skip"):
			top.skip()
		var d = w.runner.dialog
		if d != null and is_instance_valid(d) and d.has_method("close"):
			pass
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


func visit(w: Node, id: String, x: int, y: int, dir: String, name: String, period: String = "dia") -> void:
	if only != "" and not name.begins_with(only):
		return
	Towns.st()["period"] = period
	w.params["no_banner"] = true
	w.load_map(id, x, y, dir)
	w.pending_enter = false
	await wait(0.3)
	await clear_runner(w)
	if x >= 0 and y >= 0:
		w.hero.place(Vector2i(x, y), dir)
	else:
		w.hero.place(w.hero.cell, dir)
	w.rebuild_followers(false)
	for f in w.followers:
		f.place(f.cell, dir)
	w.update_camera(true)
	w.hud.visible = false
	await wait(0.6)
	if name.begins_with("obj_"):
		var hp: Vector2 = w.hero.position
		for k in 14:
			w.fx.spawn("sparkle", hp + Vector2(randf_range(-30, 30), randf_range(-40, 0)))
		w.fx.spawn("coin", hp + Vector2(12, -20))
		w.fx.spawn("leaf", hp + Vector2(-12, -20))
		await wait(0.2)
	await shot(name)


func run(t: SceneTree) -> void:
	tree = t
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	for pid in ["brann", "sef"]:
		Party.recruit(pid)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	await wait(1.4)
	var w: Node = tree.current_scene
	await visit(w, "porto_lumen", 20, 18, "down", "porto")
	await visit(w, "trilha_vagalumes", 10, 12, "right", "rota")
	await visit(w, "bosque_sussurrante", -1, -1, "up", "bosque")
	await visit(w, "cavernas_cristal", 24, 12, "down", "caverna")
	await visit(w, "picos_gelidos", -1, -1, "up", "neve")
	await visit(w, "costa_leste", 21, 16, "down", "costa")
	await visit(w, "gruta_farol", -1, -1, "up", "gruta")
	await visit(w, "vale_fundo", -1, -1, "down", "vale")
	await visit(w, "pedreira_funda", -1, -1, "up", "pedreira")
	await visit(w, "ermo_ambar", -1, -1, "down", "ermo")
	await visit(w, "torre_ventos", -1, -1, "up", "torre_ventos")
	await visit(w, "fortaleza_rubra", -1, -1, "up", "fortaleza")
	await visit(w, "ruinas_celestes", -1, -1, "up", "ruinas")
	await visit(w, "santuario_veu", -1, -1, "up", "santuario")
	await visit(w, "norte_claro", -1, -1, "down", "norte")
	await visit(w, "jardim_boreal", -1, -1, "down", "jardim")
	await visit(w, "poco_cinza", -1, -1, "up", "poco")
	await visit(w, "torre_aurora", -1, -1, "up", "torre_aurora")
	await visit(w, "torre_corredor", -1, -1, "up", "corredor")
	await visit(w, "abismo_auroras_1", -1, -1, "up", "abismo")
	await visit(w, "vale_fundo", 21, 6, "down", "obj_vale_pedra")
	await visit(w, "vale_fundo", 39, 20, "right", "obj_vale_selo")
	await visit(w, "ermo_ambar", 30, 22, "down", "obj_ermo_rachada")
	await visit(w, "costa_leste", 31, 20, "right", "obj_costa_alvo")
	Quests.start("sq_grifo_negro")
	Quests.start("sq_fera_branca")
	await visit(w, "picos_gelidos", 13, 20, "up", "obj_neve_rastros")
	await visit(w, "picos_gelidos", 33, 4, "right", "obj_neve_ninho")
	await visit(w, "picos_gelidos", 5, 16, "left", "obj_neve_toca")
	await visit(w, "casa_aren", 11, 5, "down", "int_casa")
	await visit(w, "ferraria", 12, 6, "down", "int_ferraria")
	await visit(w, "taverna", 9, 5, "down", "int_taverna")
	await visit(w, "academia_lumen", 14, 5, "down", "int_academia")
	await visit(w, "loja_porto", 14, 5, "down", "int_loja")
	await visit(w, "forja_durval", 11, 5, "down", "int_forja")
	await visit(w, "casa_nara", 14, 5, "down", "int_nara")
	tree.quit(0)
