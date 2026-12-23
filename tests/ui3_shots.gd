extends Node

const SHOTS := "/home/user/spec/godot_shots"
const MENU := "res://scenes/menu/Menu.tscn"
const SHOP := "res://scenes/menu/Shop.tscn"

var tree: SceneTree
var lang := "pt"
var errors := 0
var battle: Node


func shot(tag: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	if Game.toast_box:
		for c in Game.toast_box.get_children():
			c.visible = false
	await frames(3)
	DirAccess.make_dir_recursive_absolute(SHOTS)
	var suffix := "" if lang == "pt" else "_" + lang
	get_viewport().get_texture().get_image().save_png("%s/ui3_%s%s.png" % [SHOTS, tag, suffix])


func wait(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func frames(k: int = 2) -> void:
	for i in k:
		await tree.process_frame


func press(action: String) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = true
	Input.parse_input_event(ev)
	await frames(2)
	var up := InputEventAction.new()
	up.action = action
	up.pressed = false
	Input.parse_input_event(up)
	await frames(1)


func close_tutorials() -> void:
	await frames(2)
	var guard := 0
	while Tutorial.is_open() and guard < 20:
		guard += 1
		await wait(0.2)
		Tutorial.close_now()
		await frames(4)


func check(cond: bool, msg: String) -> void:
	if not cond:
		errors += 1
		printerr("UI3 FAIL: ", msg)


func setup_party() -> void:
	Game.new_game("Aren")
	I18n.set_lang(lang)
	Settings.lang = lang
	Settings.speed = 1
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 6)
	Party.recruit("brann", 5)
	Party.recruit("mira", 5)
	Party.recruit("sef", 5)
	Party.recruit("kael", 5)
	Party.set_active(["aren", "brann", "mira"])
	for s in ["aren_promessa", "aren_lampejo", "aren_lamina_rubra", "aren_coragem", "aren_onda_brasas"]:
		Party.member("aren")["skills"][s] = 1
	Party.member("aren")["equipped"] = ["aren_lamina_rubra", "aren_corte_firme", "aren_faisca", "aren_lampejo", "aren_onda_brasas", "aren_promessa"]
	Party.member("brann")["skills"]["brann_rugido"] = 1
	Party.member("mira")["skills"]["mira_cura"] = 1
	for m in Party.active():
		Stats.heal_full(m)
	for id in ["pocao_menor", "pocao", "eter_menor", "tonico", "bomba_fogo", "pena_fenix", "estandarte_guerra", "moeda_sorte", "elixir", "espada_aco", "arco_vento", "couraca_couro", "anel_rubi", "cajado_safira", "fragmento_aurora", "mapa_valdoria"]:
		if Db.items.has(id):
			Inventory.add(id, 3)
	Game.add_gold(1200)
	Game.add_fame(22)
	var started := 0
	for q in Db.quests.keys():
		if started >= 4:
			break
		if Quests.start(str(q)):
			started += 1
	Game.state["journal"] = Db.journal.keys().slice(0, 3)
	Game.state["map"] = "vila_aurora"
	Game.state["x"] = 12
	Game.state["y"] = 10
	Game.state["playtime"] = 5400.0
	for k in Db.tutorials.keys() if Db.tutorials is Dictionary else []:
		Game.state["tutorials_seen"][str(k)] = true


func run(t: SceneTree) -> void:
	tree = t
	lang = OS.get_environment("UI3_LANG") if OS.get_environment("UI3_LANG") != "" else "pt"
	var part := OS.get_environment("UI3_PART")
	await frames(2)
	setup_party()
	if part != "menu":
		await battle_part()
	if part != "battle":
		await menu_part()
	print("UI3 DONE errors=", errors)
	tree.quit(0 if errors == 0 else 1)


func battle_part() -> void:
	Game.start_battle({"enemies": ["lobinho_cinza", "limo_orvalho", "morcego_vaga"], "bg": "forest", "on_win": func(_d): pass})
	var wait_n := 0
	while wait_n < 60 and (tree.current_scene == null or not tree.current_scene.has_signal("menu_opened")):
		wait_n += 1
		await wait(0.1)
	battle = tree.current_scene
	check(battle != null and battle.has_signal("menu_opened"), "battle scene")
	if battle == null:
		return
	var guard := 0
	while battle.hud.state != "command" and guard < 200:
		guard += 1
		await close_tutorials()
		await wait(0.1)
	var hud = battle.hud
	await wait(0.4)
	await shot("battle_command")
	hud.choose_command("skills")
	await close_tutorials()
	await wait(0.2)
	var idx := 0
	for i in hud.list_rows.size():
		if hud.list_rows[i]["info"]["id"] == "aren_lamina_rubra":
			idx = i
	hud.list_index = idx
	hud._draw_list()
	await wait(0.5)
	await shot("battle_skills")
	hud._input_list(false, false, false, true)
	await wait(0.1)
	hud.choose_command("items")
	await close_tutorials()
	await wait(0.2)
	for i in hud.list_rows.size():
		if hud.list_rows[i]["id"] == "bomba_fogo":
			hud.list_index = i
	hud._draw_list()
	await wait(0.5)
	await shot("battle_items")
	hud._input_list(false, false, false, true)
	await wait(0.1)
	hud.choose_command("swap")
	await close_tutorials()
	await wait(0.4)
	await shot("battle_swap")
	hud._input_list(false, false, false, true)
	await wait(0.1)
	for u in battle.allies:
		u["fulgor"] = Combat.FULGOR_MAX
	hud._draw_cmd()
	hud.refresh_all()
	await wait(0.3)
	await shot("battle_fulgor")
	hud.choose_command("fulgor")
	await close_tutorials()
	await wait(0.4)
	await shot("battle_fulgor_list")
	hud._input_list(false, false, false, true)
	await wait(0.1)
	hud.choose_command("attack")
	await wait(0.3)
	await shot("battle_target")
	hud._confirm_target()
	await wait(0.2)
	guard = 0
	while hud.state != "confirm" and guard < 80:
		guard += 1
		if hud.state == "command":
			hud.choose_command("guard")
		await close_tutorials()
		await wait(0.15)
	await wait(0.3)
	await shot("battle_confirm")
	hud.confirm_round(true)
	await wait(1.2)
	await shot("battle_resolve")
	Game.state["members"]["aren"]["hp"] = Stats.get_stats(Party.member("aren"))["hp"]


func menu_part() -> void:
	var bg := ColorRect.new()
	bg.color = Color("#2b3a2f")
	UiKit.full_rect(bg)
	tree.root.add_child(bg)
	if tree.current_scene and tree.current_scene.has_signal("menu_opened"):
		tree.current_scene.queue_free()
	Game.current_scene_path = "res://scenes/world/World.tscn"
	await frames(4)
	var menu: Node = Game.push_overlay(MENU)
	await wait(0.4)
	await close_tutorials()
	await wait(0.3)
	await shot("menu_esc")
	await press("confirm")
	await close_tutorials()
	await wait(0.3)
	await shot("menu_group")
	await press("confirm")
	await close_tutorials()
	await wait(0.3)
	await shot("menu_sheet")
	for k in 3:
		await press("page_right")
		await close_tutorials()
		await wait(0.2)
		await shot("menu_sheet_p%d" % (k + 2))
	await wait(0.2)
	check(is_instance_valid(menu), "menu alive")
	menu.back_to_tabs()
	menu._select_tab(1)
	await press("confirm")
	await close_tutorials()
	await wait(0.4)
	await shot("menu_items")
	await press("move_down")
	await press("move_down")
	await wait(0.3)
	await shot("menu_items_2")
	menu.back_to_tabs()
	menu._select_tab(2)
	await press("confirm")
	await close_tutorials()
	await wait(0.4)
	await shot("menu_missions")
	menu.back_to_tabs()
	menu._select_tab(3)
	await wait(0.3)
	await shot("menu_map")
	menu._select_tab(4)
	await press("confirm")
	await close_tutorials()
	await wait(0.3)
	await shot("menu_save")
	menu.back_to_tabs()
	menu._select_tab(5)
	await press("confirm")
	await close_tutorials()
	await wait(0.3)
	await shot("menu_options")
	menu.back_to_tabs()
	menu.close()
	await wait(0.4)
	var shop: Node = Game.push_overlay(SHOP, {"shop": "ferraria_oswin"})
	await wait(0.4)
	await close_tutorials()
	await wait(0.3)
	await press("move_down")
	await wait(0.3)
	await shot("shop")
	await press("move_right")
	await close_tutorials()
	await wait(0.3)
	await shot("shop_sell")
	check(shop != null, "shop")
