extends "res://tests/touch.gd"


func run(t: SceneTree) -> void:
	tree = t
	pausa = 1.6 if OS.get_cmdline_user_args().has("--fotos") else 0.0
	Touch.enable()
	Game.goto("res://scenes/title/Title.tscn", {}, 0.1)
	await sleep(2.5)
	await foto("titulo")
	var s: Node = tree.current_scene
	for i in 6:
		if s.mode == "intro":
			await tap(Vector2(320, 180))
			await sleep(0.6)
	check(s.mode == "menu", "toque abre o menu do título")
	await sleep(0.6)
	await foto("titulo_menu")
	var row: Control = s._rows[0] if "_rows" in s else null
	await tap(row.get_global_rect().get_center())
	await sleep(1.6)
	s = tree.current_scene
	check(s.has_method("autotest_type"), "toque em Novo jogo abre o nome")
	await tap(s._cells[0][2].get_global_rect().get_center())
	await tap(s._cells[0][4].get_global_rect().get_center())
	await foto("nome")
	await tap(s._act_boxes[s.ACTIONS.find("ok")].get_center())
	await sleep(3.0)
	check(tree.current_scene != s, "toque em OK começa o jogo")
	await foto("abertura")
	print("TOUCH DONE errors=%d" % errors)
	tree.quit(1 if errors > 0 else 0)
