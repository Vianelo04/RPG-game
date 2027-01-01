extends "res://tests/touch.gd"


func run(t: SceneTree) -> void:
	tree = t
	pausa = 1.6 if OS.get_cmdline_user_args().has("--fotos") else 0.0
	Touch.enable()
	for i in Save.SLOTS:
		Save.remove(i)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.TEST_MARK))
	Game.new_game("Meu")
	Save.save(3)
	check(Save.install_test_save() == 2, "save vai para a primeira vaga livre")
	check(str(Save.list()[2]["hero_name"]) == "Meu", "save do jogador continua igual")
	check(Save.latest() == 3, "Continuar segue no save do jogador")
	check(Save.install_test_save() == -1, "save so entra uma vez")
	Save.remove(3)
	Save.remove(2)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.TEST_MARK))
	Save.install_test_save()
	Game.goto("res://scenes/title/Title.tscn", {}, 0.1)
	await sleep(2.5)
	await tap(Vector2(320, 180))
	await sleep(1.6)
	await foto("menu")
	var s: Node = tree.current_scene
	await tap(s._rows[1].get_global_rect().get_center())
	var w: Node = null
	for i in 60:
		await sleep(0.1)
		w = tree.current_scene
		if w != null and w.has_method("can_control") and w.can_control():
			break
	check(w != null and w.has_method("can_control") and w.map_id == "valdouro", "Continuar abre em Valdouro")
	await sleep(1.5)
	await foto("valdouro")
	check(WorldInfo.ft_unlocked(), "viagem rapida liberada")
	for m in ["vespera", "veios_prisma", "sete_pontes", "copa_alta", "valdouro"]:
		check(WorldInfo.ft_points().has(m), "viagem rapida para " + m)
	check(Quests.status("mq07_picos") == "active", "historia segue no capitulo certo")
	for i in 8:
		if Tutorial.is_open() or not w.can_control():
			await press("z")
			await sleep(0.6)
	check(w.can_control(), "controle livre em Valdouro")
	for m in ["vespera", "gruta_micelia", "veios_prisma", "sete_pontes", "copa_alta"]:
		var ws: Dictionary = Db.maps[m]["waystone"]
		await w.warp_to(m, int(ws["x"]), int(ws["y"]) + 1, "down", true, true)
		await sleep(1.0)
		check(w.map_id == m and w.passable(w.hero.cell), "chega em " + m)
		for i in 4:
			if Tutorial.is_open() or not w.can_control():
				await press("z")
				await sleep(0.5)
		await foto(m)
	var quem: String = Story.lead()
	for i in 6:
		if Tutorial.is_open() or not w.can_control():
			await press("z")
	await press("e")
	check(Story.lead() != quem, "botao E troca de personagem")
	print("TOUCH DONE errors=%d" % errors)
	tree.quit(1 if errors > 0 else 0)
