extends "res://tests/touch.gd"


func run(t: SceneTree) -> void:
	tree = t
	pausa = 1.6 if OS.get_cmdline_user_args().has("--fotos") else 0.0
	Touch.enable()
	for i in Save.SLOTS:
		Save.remove(i)
	var original := FileAccess.get_file_as_string(Save.TEST_SAVE)
	var f := FileAccess.open(Save.path_for(3), FileAccess.WRITE)
	f.store_string(original)
	f.close()
	Save.drop_test_copies()
	check(not Save.has_any(), "copia intocada da 0.3 sai de Continuar")
	check(Save.load_test(), "atalho carrega")
	Game.state["gold"] = 4321
	Save.save(3)
	Game.new_game("Meu")
	Save.save(1)
	var antes: Array = [FileAccess.get_file_as_string(Save.path_for(1)), FileAccess.get_file_as_string(Save.path_for(3))]
	Save.drop_test_copies()
	check(antes == [FileAccess.get_file_as_string(Save.path_for(1)), FileAccess.get_file_as_string(Save.path_for(3))], "saves do jogador continuam iguais")
	Game.goto("res://scenes/title/Title.tscn", {}, 0.1)
	await sleep(2.5)
	await tap(Vector2(320, 180))
	await sleep(1.6)
	await foto("menu")
	var s: Node = tree.current_scene
	check(s.ITEMS[3] == "meio", "atalho separado no menu")
	await tap(s._rows[3].get_global_rect().get_center())
	var w: Node = null
	for i in 60:
		await sleep(0.1)
		w = tree.current_scene
		if w != null and w.has_method("can_control") and w.can_control():
			break
	check(w != null and w.has_method("can_control") and w.map_id == "valdouro", "atalho abre em Valdouro")
	check(antes == [FileAccess.get_file_as_string(Save.path_for(1)), FileAccess.get_file_as_string(Save.path_for(3))], "atalho nao mexe nos saves")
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
