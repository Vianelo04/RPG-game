extends Node

var tree: SceneTree
var errors := 0
var pausa := 0.0


func check(ok: bool, msg: String) -> void:
	if not ok:
		errors += 1
	print(("ok   " if ok else "ERRO ") + msg)


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func finger(p: Vector2, on: bool, i: int = 0) -> void:
	var ev := InputEventScreenTouch.new()
	ev.index = i
	ev.pressed = on
	ev.position = tree.root.get_final_transform() * p
	Input.parse_input_event(ev)


func tap(p: Vector2, i: int = 0) -> void:
	finger(p, true, i)
	await sleep(0.08)
	finger(p, false, i)
	await sleep(0.25)


func press(id: String) -> void:
	await tap(Touch.buttons[id]["pos"], 1)


func foto(tag: String) -> void:
	if pausa > 0.0:
		print("FOTO " + tag)
		await sleep(pausa)


func run(t: SceneTree) -> void:
	tree = t
	for a in OS.get_cmdline_user_args():
		if a == "--fotos":
			pausa = 1.6
	Touch.enable()
	await tree.process_frame
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.set_flag("middle_open", true)
	for pid in ["brann", "mira"]:
		Party.recruit(pid)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	var w: Node = null
	for i in 100:
		await sleep(0.1)
		w = tree.current_scene
		if w != null and w.has_method("can_control"):
			break
	await sleep(1.0)
	for i in 12:
		if w.can_control():
			break
		await press("z")
		await sleep(0.3)
	check(w.can_control(), "controle livre no mapa")
	await foto("mapa")
	var c := Vector2i(-1, -1)
	for y in range(8, w.h - 4):
		for x in range(8, w.w - 10):
			var ok := true
			for k in 6:
				var q := Vector2i(x + k, y)
				ok = ok and w.passable(q) and w.warp_at(q).is_empty() and w.block_trigger_at(q).is_empty()
			if ok and c.x < 0:
				c = Vector2i(x, y)
	w.hero.place(c, "right")
	w.update_camera(true)
	var pad: Vector2 = Touch.pad_center
	finger(pad + Vector2(Touch.pad_radius * 0.7, 0), true)
	await sleep(0.7)
	check(w.hero.cell.x > c.x, "direcional anda para a direita")
	var ex := InputEventScreenDrag.new()
	ex.index = 0
	ex.position = tree.root.get_final_transform() * (pad + Vector2(-Touch.pad_radius * 0.7, 0))
	Input.parse_input_event(ex)
	await sleep(0.4)
	check(Input.is_action_pressed("move_left") and not Input.is_action_pressed("move_right"), "arrastar o dedo muda a direção")
	finger(pad, false)
	await sleep(0.4)
	check(not Input.is_action_pressed("move_left"), "soltar para o personagem")
	await press("c")
	await sleep(0.5)
	check(Game.has_overlay(), "botão C abre o menu")
	for i in 4:
		if Tutorial.is_open():
			await press("z")
			await sleep(0.3)
	await foto("menu")
	var mn: Node = Game.top_overlay()
	await tap(Vector2(mn.COL.position.x + 40, mn.COL.position.y + 20 + mn.ENTRY_STEP))
	check(mn.tab == 1, "toque troca a página do menu")
	for i in 4:
		if Game.has_overlay():
			await press("x")
			await sleep(0.4)
	check(not Game.has_overlay(), "botão X fecha o menu")
	var v: int = Settings.speed
	await press("tab")
	check(Settings.speed == v % 4 + 1, "botão 1x muda a velocidade")
	Settings.set_value("speed", 1, false)
	Game.start_battle({"enemies": ["lobo_cinzento", "lobo_cinzento"], "can_flee": false})
	var b: Node = null
	for i in 200:
		await sleep(0.1)
		if Tutorial.is_open():
			await press("z")
		var cs := tree.current_scene
		if cs != null and cs.has_signal("menu_opened") and cs.started and cs.hud.state == "command" and not Tutorial.is_open():
			b = cs
			break
	check(b != null, "batalha abriu")
	if b != null:
		await sleep(0.5)
		var hud = b.hud
		await foto("batalha")
		await tap(Vector2(hud.CMD_X + 20, hud.HUD_Y + 20 + hud.CHIP.y + 2))
		check(hud.state == "skills", "toque abre as técnicas")
		await foto("tecnicas")
		await tap(Vector2(hud.CMD_X + 20, hud.HUD_Y + 20))
		check(hud.state == "target", "toque em Atacar pede o alvo")
		var other: int = 1 - int(hud.target_index)
		var u: BattleUnit = b.view(hud.target_list[other])
		await tap(u.center() + b.stage.position)
		check(hud.state == "target" and hud.target_index == other, "toque no inimigo escolhe o alvo")
		await foto("alvo")
		await tap(u.center() + b.stage.position)
		await sleep(0.3)
		check(hud.state != "target", "segundo toque confirma o golpe")
	Settings.set_value("speed", 1)
	print("TOUCH DONE errors=%d" % errors)
	tree.quit(1 if errors > 0 else 0)
