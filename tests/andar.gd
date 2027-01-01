extends Node

const ANDANTES := ["aren", "brann", "mira", "sef", "kael", "tova", "lyra", "aldea", "aldeao", "marinheiro", "tito", "caco", "jonas"]

var tree: SceneTree
var errors := 0


func check(ok: bool, msg: String) -> void:
	if not ok:
		errors += 1
	print(("ok   " if ok else "ERRO ") + msg)


func hold(action: String, on: bool) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = on
	Input.parse_input_event(ev)


func faixa(w: Node, d: Vector2i, n: int) -> Vector2i:
	for y in w.h:
		for x in w.w:
			var ok := true
			for i in n:
				var c := Vector2i(x, y) + d * i
				if not w.in_bounds(c) or not w.passable(c) or not w.warp_at(c).is_empty() or not w.block_trigger_at(c).is_empty():
					ok = false
					break
				for tg in w.def.get("triggers", []):
					if w._in_trigger(tg, c):
						ok = false
			if ok and y > 6 and x > 10 and x < w.w - 12:
				return Vector2i(x, y)
	return Vector2i(-1, -1)


func medir(w: Node, dir: String, correr: bool) -> void:
	var c := faixa(w, WorldActor.DIRS[dir], 9)
	check(c.x >= 0, "faixa livre para " + dir)
	if c.x < 0:
		return
	w.hero.place(c, dir)
	w.rebuild_followers(true)
	w.update_camera(true)
	await tree.process_frame
	if correr:
		hold("cancel", true)
	hold("move_" + dir, true)
	var passos: Array[float] = []
	var telas: Array[float] = []
	var quadros := {}
	var eixo := Vector2(WorldActor.DIRS[dir])
	var antes: Vector2 = w.hero.position
	var cam_antes: Vector2 = w.cam.get_screen_center_position()
	var alvo := 40 if correr else 70
	for i in alvo:
		var p: Vector2 = w.hero.position
		var cam: Vector2 = w.cam.get_screen_center_position()
		if i > 12:
			passos.append((p - antes).dot(eixo))
			telas.append(minf(absf((cam - cam_antes).dot(eixo)), absf((p - antes - cam + cam_antes).dot(eixo))))
			quadros[w.hero.frame_tex()] = true
		antes = p
		cam_antes = cam
		await tree.process_frame
	hold("move_" + dir, false)
	hold("cancel", false)
	for i in 30:
		await tree.process_frame
	var nome := "%s %s" % ["correr" if correr else "andar", dir]
	while not passos.is_empty() and passos[0] == 0.0:
		passos.pop_front()
	telas.sort()
	var tremor: float = telas[-2]
	print("%s: passo %.2f a %.2f, balanço na tela %.2f, quadros %d" % [nome, passos.min(), passos.max(), tremor, quadros.size()])
	check(passos.max() - passos.min() <= 1.01, nome + " sem tranco entre os tiles")
	check(tremor <= 0.51, nome + " sem tremer na tela")
	check(quadros.size() >= 7, nome + " usa os oito quadros")


func run(t: SceneTree) -> void:
	tree = t
	for id in ANDANTES:
		for d in Art.DIRS:
			var sf := Art.walk(id)
			var n := {}
			for i in sf.get_frame_count("walk_" + d):
				n[hash(sf.get_frame_texture("walk_" + d, i).get_image().get_data())] = true
			if n.size() < (3 if d == "left" or d == "right" else 8):
				check(false, "%s %s tem so %d quadros" % [id, d, n.size()])
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.set_flag("middle_open", true)
	for pid in ["brann", "mira", "sef"]:
		Party.recruit(pid)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	await tree.create_timer(1.4, true, false, true).timeout
	var w: Node = tree.current_scene
	while not w.can_control():
		await tree.process_frame
	check(not get_viewport().snap_2d_transforms_to_pixel, "mapa sem arredondar posições")
	for x in [["right", false], ["left", false], ["up", false], ["down", false], ["right", true]]:
		await medir(w, x[0], x[1])
	print("andar: %d erros" % errors)
	tree.quit(1 if errors > 0 else 0)
