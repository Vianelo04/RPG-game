extends Node

const SHOTS := "/home/user/spec/judge_shots"
const MENU := "res://scenes/menu/Menu.tscn"
const SHOP := "res://scenes/menu/Shop.tscn"

var tree: SceneTree
var n := 0


func shot(tag: String) -> void:
	n += 1
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/j%02d_%s.png" % [SHOTS, n, tag])


func wait(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func press(action: String) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = true
	Input.parse_input_event(ev)
	await wait(0.08)
	var up := InputEventAction.new()
	up.action = action
	up.pressed = false
	Input.parse_input_event(up)
	await wait(0.06)


func close_tuts() -> void:
	var g := 0
	while Tutorial.is_open() and g < 20:
		g += 1
		Tutorial.close_now()
		await wait(0.2)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Quests.start("mq01_cinzas_vila")
	for id in ["brann", "sef", "mira", "kael", "tova"]:
		Party.recruit(id, 12)
	Party.set_active(["aren", "brann", "sef", "mira"])
	for id in ["pocao_menor", "eter_menor", "espada_ferro", "tonico"]:
		if Db.items.has(id):
			Inventory.add(id, 2)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down"})
	await wait(1.5)
	var w := tree.current_scene
	# maps not covered by others
	for m in [["ferraria", 6, 6], ["taverna", 6, 6], ["loja_porto", 5, 5], ["porto_lumen", 12, 12], ["santuario_veu", 10, 10], ["bosque_sussurrante", 10, 20]]:
		w.load_map(m[0], m[1], m[2], "down")
		await wait(4.0)
		# skip area text if any
		var g := 0
		while w.runner.running and g < 40:
			g += 1
			await press("confirm")
			await wait(0.2)
		await wait(0.5)
		await shot("map_" + m[0])
	w.load_map("vila_aurora", 25, 11, "left")
	await wait(3.5)
	# dialogs in several languages with NPCs without HD portraits
	for lang in ["it", "es", "ja"]:
		I18n.set_lang(lang)
		w.run_script([
			{"say": "ivone", "expr": "happy", "text": "Buongiorno! Hai visto il fabbro? Le sue spade sono le migliori di tutta Valdoria, davvero!"},
			{"say": "dario", "expr": "sad", "text": "La cenere ha bruciato tutto il mio raccolto... che farò adesso?"},
			{"say": "guarda", "text": "Alto là."},
			{"say": "sef", "expr": "happy", "text": "Andiamo, {hero}!"},
			{"say": "mira", "text": "Va bene."},
		])
		await wait(1.6)
		await shot(lang + "_dlg_ivone")
		await press("confirm")
		await wait(1.6)
		await shot(lang + "_dlg_dario")
		await press("confirm")
		await wait(1.4)
		await shot(lang + "_dlg_guarda")
		await press("confirm")
		await wait(1.4)
		await shot(lang + "_dlg_sef")
		var g2 := 0
		while w.runner.running and g2 < 20:
			g2 += 1
			await press("confirm")
			await wait(0.3)
		# HUD with objective in this lang
		await wait(0.8)
		await shot(lang + "_hud")
		# menu tabs
		var menu: Node = Game.push_overlay(MENU)
		await wait(0.5)
		await close_tuts()
		await shot(lang + "_menu_items")
		for id in ["equip", "skills", "status", "quests", "party", "journal", "map", "settings", "save"]:
			await press("page_right")
			await close_tuts()
			await wait(0.2)
			if id in ["skills", "status", "quests", "settings"] or lang != "ja":
				await shot(lang + "_menu_" + id)
		Game.pop_overlay(menu)
		await wait(0.4)
		var shop = Game.push_overlay(SHOP, {"shop": "botica_zeferina"})
		await wait(0.6)
		await close_tuts()
		await shot(lang + "_shop")
		if shop and is_instance_valid(shop):
			Game.pop_overlay(shop)
		await wait(0.3)
		var wm = w.open_world_map()
		await wait(0.6)
		await shot(lang + "_worldmap")
		Game.pop_overlay(wm)
		await wait(0.3)
	I18n.set_lang("pt")
	# boss battles across backgrounds
	var fights := [
		[["golem_cristal"], "cave"], [["capitao_varrick", "besteiro_rubro"], "castle"], [["fera_branca"], "snow"],
		[["chefe_contrabando", "contrabandista"], "town"], [["lyra_corrompida"], "ruins"], [["caelum"], "void"],
		[["devorador_auroras"], "void"], [["rainha_cogumelo", "cogumelo_sussurro"], "forest"], [["grifo_negro"], "desert"],
	]
	for f in fights:
		var ok := true
		for e in f[0]:
			if not Db.enemies.has(e):
				ok = false
		if not ok:
			print("skip ", f)
			continue
		Game.start_battle({"enemies": f[0], "boss": true, "bg": f[1]})
		await wait(1.3)
		await shot("boss_%s_%s_banner" % [f[0][0], f[1]])
		await wait(3.5)
		await close_tuts()
		var g3 := 0
		while tree.current_scene and tree.current_scene.has_method("skip") and g3 < 0:
			g3 += 1
		await wait(1.0)
		await shot("boss_%s_%s" % [f[0][0], f[1]])
		Game.end_battle("flee")
		await wait(1.5)
		var g4 := 0
		while w.runner.running and g4 < 30:
			g4 += 1
			await press("confirm")
			await wait(0.2)
	print("JUDGE VISUAL DONE")
	tree.quit(0)
