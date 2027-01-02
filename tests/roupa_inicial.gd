extends "res://tests/touch.gd"


func quadro(nome: String) -> void:
	var out := OS.get_environment("OUT")
	if out == "" or DisplayServer.get_name() == "headless":
		return
	for i in 3:
		await RenderingServer.frame_post_draw
	tree.root.get_texture().get_image().save_png(out + "/" + nome + ".png")


func run(t: SceneTree) -> void:
	tree = t
	Game.new_game("Aren")
	check(str(Game.state["members"]["aren"]["equip"]["weapon"]) == "espada_treino", "comeca com a espada de madeira")
	check(Art.skin("aren") == "aren_vila", "comeca com a roupa de aldeao")
	check(Art.skin("brann") == "brann", "os outros nao mudam")
	for d in Settings.defaults():
		if d == "pad_size":
			check(Settings.defaults()[d] == 3, "direcional grande por padrao")
	Game.goto(Game.WORLD_SCENE, {}, 0.05)
	await sleep(3.0)
	await quadro("casa")
	var w: Node = tree.current_scene
	check(w.hero.frames == Art.walk("aren_vila"), "mapa com a roupa de aldeao")
	for id in ["espada_treino", "espada_ferro", "vigilia_1"]:
		Game.state["members"]["aren"]["equip"]["weapon"] = id
		var u := {"side": "ally", "member_id": "aren", "id": "aren", "member": Game.state["members"]["aren"], "hp": 10, "stats": {"hp": 10}}
		var v := BattleUnit.new()
		tree.root.add_child(v)
		v.setup(u)
		check(v.walk_id == "aren_vila" and v.weapon.get("id", "") == id, "luta com roupa de aldeao e " + id)
		v.queue_free()
	Game.state["quests"]["mq01_cinzas_vila"] = {"status": "active", "step": 0}
	check(not Story.change_outfit(), "roupa fica ate o fim do tutorial")
	Game.state["quests"]["mq01_cinzas_vila"]["status"] = "done"
	check(Story.change_outfit() and Art.skin("aren") == "aren", "roupa azul depois do tutorial")
	check(not Story.change_outfit(), "troca so uma vez")
	Game.state.erase("outfit")
	check(Art.skin("aren") == "aren", "saves antigos seguem com a roupa azul")
	Touch.enable()
	var antes := [Settings.pad_size, Settings.button_size]
	var raio := 0.0
	for n in [1, 2, 3, 4]:
		Settings.set_value("pad_size", n, false)
		Settings.set_value("button_size", n, false)
		await sleep(0.2)
		check(Touch.pad_radius > raio, "direcional tamanho %d" % n)
		raio = Touch.pad_radius
		var bs: Dictionary = Touch.buttons
		for a in bs:
			check(bs[a]["pos"].distance_to(Touch.pad_center) >= bs[a]["r"] + Touch.pad_radius, "%s fora do direcional %d" % [a, n])
			for b in bs:
				if a < b:
					check(bs[a]["pos"].distance_to(bs[b]["pos"]) >= bs[a]["r"] + bs[b]["r"], "%s e %s separados %d" % [a, b, n])
	Settings.set_value("pad_size", antes[0], false)
	Settings.set_value("button_size", antes[1], false)
	print("ROUPA DONE errors=%d" % errors)
	tree.quit(1 if errors > 0 else 0)
