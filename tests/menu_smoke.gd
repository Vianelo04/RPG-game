extends Node

const SHOTS := "/home/user/spec/godot_shots"
const MENU := "res://scenes/menu/Menu.tscn"
const SHOP := "res://scenes/menu/Shop.tscn"

var tree: SceneTree
var n := 0
var errors := 0


func shot(tag: String) -> void:
	n += 1
	if DisplayServer.get_name() == "headless":
		return
	for c in Game.toast_box.get_children():
		c.visible = false
	await frames(2)
	DirAccess.make_dir_recursive_absolute(SHOTS)
	get_viewport().get_texture().get_image().save_png("%s/menu_%02d_%s.png" % [SHOTS, n, tag])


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
		await wait(0.4)
		Tutorial.close_now()
		await frames(4)


func check(cond: bool, msg: String) -> void:
	if not cond:
		errors += 1
		printerr("MENU TEST FAIL: ", msg)


func setup_state() -> void:
	Game.new_game("Aren")
	Party.recruit("brann")
	Party.recruit("sef")
	Party.recruit("mira")
	for id in ["kael"]:
		if Db.characters.has(id):
			Party.recruit(id)
	var aren := Party.member("aren")
	Stats.gain_xp(aren, 400)
	Stats.gain_xp(Party.member("brann"), 150)
	aren["hp"] = int(aren["hp"]) - 40
	Party.member("sef")["mp"] = 3
	for id in ["pocao_menor", "eter_menor", "espada_ferro", "couraca_couro", "anel_cobre", "cajado_carvalho", "lamina_rubra", "adaga_ferro", "tonico"]:
		if Db.items.has(id):
			Inventory.add(id, 2)
	Game.add_gold(800)
	Game.add_fame(14)
	var qs := Db.quests.keys()
	var started := 0
	for q in qs:
		if started >= 5:
			break
		if Quests.start(str(q)):
			started += 1
	Game.state["journal"] = Db.journal.keys().slice(0, 3)
	Game.state["fastTravel"]["points"] = ["vila_aurora", "porto_lumen", "trilha_vagalumes"]
	Game.state["map"] = "vila_aurora"
	Game.state["x"] = 12
	Game.state["y"] = 10
	Game.state["playtime"] = 3725.0
	Game.current_scene_path = "res://scenes/world/World.tscn"


func backup_saves() -> Dictionary:
	var out := {}
	for s in [1, 2, 3]:
		var p := Save.path_for(s)
		if FileAccess.file_exists(p):
			out[s] = FileAccess.get_file_as_string(p)
		Save.remove(s)
	return out


func restore_saves(b: Dictionary) -> void:
	for s in [1, 2, 3]:
		Save.remove(s)
		if b.has(s):
			var f := FileAccess.open(Save.path_for(s), FileAccess.WRITE)
			if f:
				f.store_string(str(b[s]))
				f.close()


func run(t: SceneTree) -> void:
	tree = t
	await frames(2)
	var saves := backup_saves()
	Settings.lang = "pt"
	Settings.apply()
	setup_state()
	var bg := ColorRect.new()
	bg.color = Color("#2b3a2f")
	UiKit.full_rect(bg)
	t.root.add_child(bg)
	await frames(2)
	var menu: Node = Game.push_overlay(MENU)
	check(menu != null, "menu opened")
	await wait(0.4)
	check(Tutorial.is_open(), "menu tutorial shown")
	await shot("tutorial_menu")
	await close_tutorials()
	await wait(0.2)
	await shot("tabs_items_preview")
	await press("confirm")
	await close_tutorials()
	await wait(0.1)
	await shot("items")
	await press("move_down")
	await press("confirm")
	await wait(0.1)
	await shot("items_target")
	await press("confirm")
	await wait(0.1)
	await press("cancel")
	var tabs := ["equip", "skills", "status", "quests", "party", "journal", "map", "settings", "save"]
	for id in tabs:
		await press("page_right")
		await close_tutorials()
		await wait(0.15)
		check(menu.tab_id() == id, "tab " + id)
		check(Tutorial.seen("menu_" + id), "tutorial seen menu_" + id)
		await shot(id)
		if id == "equip":
			await press("move_right")
			await press("confirm")
			await press("move_down")
			await wait(0.1)
			await shot("equip_pick")
			await press("confirm")
			await wait(0.1)
			await shot("equip_done")
			await press("move_left")
		elif id == "skills":
			await press("move_down")
			await press("move_down")
			await wait(0.1)
			await shot("skills_sel")
			await press("confirm")
			await wait(0.1)
			await shot("skills_prompt")
			await press("confirm")
			await wait(0.1)
		elif id == "status":
			await press("confirm")
			await press("move_down")
			await press("move_down")
			await press("move_down")
			await press("move_right")
			await press("move_right")
			await wait(0.1)
			await shot("status_alloc")
			await press("confirm")
			await wait(0.1)
		elif id == "party":
			await press("confirm")
			await press("move_down")
			await wait(0.1)
			await shot("party_pick")
			await press("confirm")
			await wait(0.1)
			await shot("party_swapped")
		elif id == "map":
			await press("confirm")
			await close_tutorials()
			await wait(0.4)
			check(Game.top_overlay() != menu, "world map opened")
			await shot("map_world")
			await press("cancel")
			await wait(0.3)
			check(Game.top_overlay() == menu, "world map closed")
		elif id == "settings":
			await press("move_down")
			await press("move_down")
			await press("move_down")
			await press("move_down")
			await press("move_down")
			await wait(0.1)
			await shot("settings_volume")
			for k in 4:
				await press("move_down")
			await press("confirm")
			await wait(0.1)
			await shot("settings_controls")
			await press("cancel")
			for k in 9:
				await press("move_up")
		elif id == "save":
			await press("confirm")
			await wait(0.2)
			check(Save.exists(1), "saved slot 1")
			await press("confirm")
			await wait(0.1)
			await shot("save_overwrite")
			await press("confirm")
			await wait(0.2)
	await press("cancel")
	await wait(0.1)
	await shot("tabs_focus")
	for code in ["ja", "en"]:
		Settings.set_value("lang", code)
		await wait(0.2)
		for id in ["items", "equip", "skills", "status", "quests", "party", "journal", "map", "settings", "save"]:
			var idx := 0
			for i in menu.TABS.size():
				if menu.TABS[i]["id"] == id:
					idx = i
			menu._select_tab(idx)
			menu._enter_content()
			await close_tutorials()
			await wait(0.12)
			await shot("%s_%s" % [code, id])
		menu.back_to_tabs()
	Settings.set_value("lang", "pt")
	menu.close()
	await wait(0.4)
	check(not Game.has_overlay(), "menu closed")
	var shop: Node = Game.push_overlay(SHOP, {"shop": "ferraria_oswin"})
	await wait(0.4)
	await shot("shop_tutorial")
	await close_tutorials()
	await wait(0.1)
	await shot("shop_buy")
	var gold_before := Game.gold()
	var have := Inventory.count("adaga_ferro")
	await press("move_down")
	await press("move_down")
	await press("confirm")
	await press("move_right")
	await wait(0.1)
	await shot("shop_qty")
	await press("confirm")
	await wait(0.1)
	check(Game.gold() < gold_before, "bought something")
	check(Inventory.count("adaga_ferro") == have + 2, "bought 2 daggers")
	await shot("shop_bought")
	await press("move_right")
	await close_tutorials()
	await wait(0.1)
	check(Tutorial.seen("shop_sell"), "shop_sell tutorial")
	await shot("shop_sell")
	var g2 := Game.gold()
	await press("confirm")
	await press("confirm")
	await wait(0.1)
	check(Game.gold() > g2, "sold something")
	await shot("shop_sold")
	Settings.set_value("lang", "ja")
	await wait(0.2)
	await shot("shop_ja")
	Settings.set_value("lang", "en")
	await wait(0.2)
	await shot("shop_en")
	await press("move_left")
	await wait(0.1)
	await shot("shop_en_buy")
	Settings.set_value("lang", "pt")
	await press("cancel")
	await wait(0.4)
	check(not Game.has_overlay(), "shop closed")
	var st: Node = Game.push_overlay("res://scenes/menu/SettingsScreen.tscn")
	await wait(0.3)
	await shot("settings_standalone")
	for code in ["en", "ja"]:
		Settings.set_value("lang", code)
		await wait(0.2)
		await shot("settings_standalone_" + code)
	Settings.set_value("lang", "pt")
	await wait(0.1)
	await press("cancel")
	await wait(0.2)
	check(not Game.has_overlay(), "settings closed")
	restore_saves(saves)
	print("MENU TEST DONE errors=", errors)
	t.quit(1 if errors > 0 else 0)
