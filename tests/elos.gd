extends Node

var tree: SceneTree
var errors := 0
var shots := ""
var frames := false
var n := 0


func check(ok: bool, msg: String) -> void:
	if not ok:
		errors += 1
	print(("ok   " if ok else "ERRO ") + msg)


func pass_frames(k: int) -> void:
	for i in k:
		await tree.process_frame
		if frames and i % 2 == 0:
			RenderingServer.render_loop_enabled = true
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_png("%s/%05d.png" % [shots, n])
			n += 1
			RenderingServer.render_loop_enabled = false


func tap(action: String) -> void:
	await tree.process_frame
	Input.action_press(action)
	await pass_frames(3)
	Input.action_release(action)
	await pass_frames(3)


func andar(w: Node, d: String, k: int) -> void:
	var goal: Vector2i = w.hero.cell + WorldActor.DIRS[d] * k
	Input.action_press("move_" + d)
	var g := 0
	while w.hero.cell != goal and g < 60 + k * 20:
		g += 1
		await pass_frames(1)
	Input.action_release("move_" + d)
	while w.hero.moving:
		await pass_frames(1)
	check(w.hero.cell == goal, "andou %s %d" % [d, k])


func falar(w: Node) -> void:
	await tap("confirm")
	await pass_frames(20)
	var g := 0
	while w.runner.running and g < 40:
		g += 1
		await pass_frames(30)
		await tap("confirm")
	await pass_frames(30)


func trocar(w: Node, id: String) -> void:
	var g := 0
	while Story.lead() != id and g < 5:
		g += 1
		await tap("swap_lead")
		await pass_frames(8)
	check(w.hero.char_id == id, "quem anda agora é " + id)


func run(t: SceneTree) -> void:
	tree = t
	shots = OS.get_environment("OUT")
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	for f in ["intro_started", "middle_open"]:
		Game.set_flag(f, true)
	for pid in ["brann", "sef", "mira"]:
		Party.recruit(pid)
	Game.goto(Game.WORLD_SCENE, {"map": "gruta_elos", "x": 15, "y": 39, "dir": "up", "no_banner": true})
	await pass_frames(100)
	var w: Node = tree.current_scene
	frames = shots != ""
	check(w.followers.is_empty(), "so um personagem no mapa")
	await andar(w, "up", 4)
	check(not w.passable(Vector2i(15, 34)), "espinhos fecham")
	await falar(w)
	check(w.passable(Vector2i(15, 34)), "aren cortou os espinhos")
	await andar(w, "up", 8)
	await falar(w)
	check(not w.passable(Vector2i(15, 26)), "aren nao empurra a pedra")
	await trocar(w, "brann")
	await falar(w)
	check(w.passable(Vector2i(15, 26)), "brann empurrou a pedra")
	await andar(w, "up", 9)
	check(not w.passable(Vector2i(15, 17)), "brann nao passa na fresta")
	await falar(w)
	await trocar(w, "sef")
	await andar(w, "up", 1)
	await tap("swap_lead")
	check(Story.lead() == "sef", "nao troca dentro da fresta")
	await andar(w, "up", 7)
	await trocar(w, "mira")
	await falar(w)
	check(w.passable(Vector2i(15, 9)), "mira abriu o selo")
	await andar(w, "up", 5)
	await falar(w)
	check(Game.has_flag(w._chest_key({"x": 15, "y": 4, "id": "elos_fim"})), "bau final aberto")
	frames = false
	await trocar(w, "aren")
	Game.state["lead"] = "brann"
	Party.set_active(["aren", "sef"])
	await pass_frames(3)
	check(w.hero.char_id == "aren", "volta ao heroi se quem andava sai do grupo")
	Party.recruit("tova")
	Party.recruit("kael")
	Party.set_active(["aren", "tova", "kael"])
	w.load_map("gruta_elos", 8, 30, "left")
	await pass_frames(10)
	await trocar(w, "tova")
	await falar(w)
	check(w.passable(Vector2i(7, 30)), "tova quebrou a rocha")
	w.load_map("gruta_elos", 20, 22, "right")
	await pass_frames(10)
	await trocar(w, "kael")
	await falar(w)
	check(w.passable(Vector2i(21, 22)), "kael baixou a ponte")
	print("elos: %d erros" % errors)
	tree.quit(1 if errors > 0 else 0)
