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


func K_member(i: int) -> String:
	var ids: Array = Game.state.get("party", [])
	return str(ids[i]) if i < ids.size() else "aren"


func test_badge(menu: Node) -> void:
	var old := Settings.speed
	Settings.speed = 3
	Settings._update_speed()
	await frames(3)
	var badge: Label = Settings._badge
	check(badge != null and badge.visible, "speed badge visible")
	if badge != null:
		var br := Rect2(badge.position, badge.size)
		check(not br.intersects(menu.STRIP), "badge off header strip")
		check(not br.intersects(Rect2(menu.CONTENT.position, Vector2(menu.CONTENT.size.x, 32))), "badge off content header")
		var last_entry: float = menu.COL.position.y + 12 + (menu.TABS.size() - 1) * menu.ENTRY_STEP + menu.ENTRY_H
		check(br.position.y >= last_entry, "badge below menu entries")
	await shot("speed_badge")
	Settings.speed = old
	Settings._update_speed()
	await frames(2)


func test_group(menu: Node) -> void:
	check(menu.tab_id() == "group", "tab group")
	await press("confirm")
	await close_tutorials()
	await wait(0.15)
	check(menu.focus == "content", "group content")
	check(Tutorial.seen("menu_group"), "tutorial seen menu_group")
	await shot("group")
	var g: Node = menu.current()
	await press("move_right")
	await press("confirm")
	await close_tutorials()
	await wait(0.15)
	check(g.in_sheet() and g.page == 1, "sheet opened on status page")
	check(g.sheet_member() == K_member(1), "sheet member is the chosen one")
	check(Tutorial.seen("menu_sheet_status"), "tutorial sheet status")
	await shot("sheet_status")
	var pages := {2: "menu_sheet_equip", 3: "menu_sheet_skills", 4: "menu_sheet_bond"}
	for pg in [2, 3, 4]:
		await press("page_right")
		await close_tutorials()
		await wait(0.12)
		check(menu.tab_id() == "group", "page keys stay in sheet")
		check(g.page == pg, "sheet page %d" % pg)
		check(Tutorial.seen(str(pages[pg])), "tutorial " + str(pages[pg]))
		check(g.sheet_member() == K_member(1), "member kept on page %d" % pg)
		await shot("sheet_page_%d" % pg)
	await press("move_right")
	await wait(0.1)
	check(g.sheet_member() == K_member(2), "member switched on bond page")
	await press("page_right")
	await wait(0.1)
	check(g.page == 1, "pages wrap to status")
	check(g.sheet_member() == K_member(2), "member synced across pages")
	await press("page_left")
	await press("page_left")
	await wait(0.1)
	check(g.page == 3, "page left to skills")
	await press("page_right")
	await press("page_right")
	await press("confirm")
	await press("move_down")
	await press("move_down")
	await press("move_down")
	await press("move_right")
	await wait(0.1)
	await shot("sheet_status_alloc")
	for k in 3:
		if not g.in_sheet():
			break
		await press("cancel")
	await wait(0.1)
	check(not g.in_sheet(), "sheet closed back to roster")
	check(menu.focus == "content", "still in group content")
	var before := str(Party.layout(Game.state["party"]))
	var r: Node = g.roster()
	for k in 4:
		if r.row == 2:
			break
		await press("move_down")
	check(r.row == 2, "formation button reachable")
	await press("confirm")
	await close_tutorials()
	check(r.swap, "formation mode on")
	await press("confirm")
	await press("move_right")
	await press("confirm")
	await wait(0.1)
	await shot("group_formation")
	check(str(Party.layout(Game.state["party"])) != before, "formation swapped")
	await press("cancel")
	check(not r.swap, "formation mode off")
	await press("cancel")
	await wait(0.1)
	check(menu.focus == "tabs", "back to tabs from group")


func test_items(menu: Node) -> void:
	check(menu.tab_id() == "items", "tab items")
	Inventory.add("bomba_fogo", 1)
	Inventory.add("tenda", 1)
	Inventory.add("moeda_sorte", 1)
	Inventory.add("chave_fortaleza", 1)
	check(Inventory.is_new("bomba_fogo"), "fresh item is new")
	await press("confirm")
	await close_tutorials()
	await wait(0.15)
	check(Tutorial.seen("menu_items"), "tutorial seen menu_items")
	var it: Node = menu.current()
	check(it.cat_id() == "cura", "first item tab is cura")
	for e in it.entries():
		check(Inventory.category_of(e["item"]) == "cura", "cura tab only cura: " + str(e["id"]))
	await shot("items")
	var expect := {"batalha": "bomba_fogo", "exploracao": "tenda", "bonus": "moeda_sorte", "equipamento": "espada_ferro", "chave": "chave_fortaleza"}
	for c in ["batalha", "exploracao", "bonus", "equipamento", "chave"]:
		await press("move_right")
		await wait(0.05)
		check(it.cat_id() == c, "item tab " + c)
		var found := false
		for e in it.entries():
			if str(e["id"]) == str(expect[c]):
				found = true
		check(found, "%s in tab %s" % [expect[c], c])
		if c == "batalha":
			await shot("items_new_mark")
			check(not Inventory.is_new("bomba_fogo"), "highlighted item marked seen")
	await press("move_left")
	check(it.cat_id() == "equipamento", "back to equipment tab")
	await press("move_up")
	check(it.index == it.ROW_SUB, "equipment sub-filter row")
	await press("move_right")
	await wait(0.05)
	check(it.sub == 1, "sub-filter weapon")
	for e in it.entries():
		check(str(e["item"].get("kind")) == "weapon", "weapon filter " + str(e["id"]))
	await shot("items_equip_weapon")
	await press("move_up")
	check(it.index == it.ROW_SORT, "sort row")
	for mode in ["type", "rarity", "name", "recent"]:
		await press("move_right")
		await wait(0.05)
		check(Inventory.sort_mode() == mode, "sort mode " + mode)
		if mode == "rarity":
			await shot("items_sort_rarity")
	var all := Inventory.list()
	var by_name := Inventory.sorted(all, "name")
	for i in range(1, by_name.size()):
		check(Db.item_name(str(by_name[i - 1]["id"])).to_lower() <= Db.item_name(str(by_name[i]["id"])).to_lower(), "name sort order")
	var by_rar := Inventory.sorted(all, "rarity")
	for i in range(1, by_rar.size()):
		check(Db.tier_rank(str(by_rar[i - 1]["item"].get("tier", "common"))) >= Db.tier_rank(str(by_rar[i]["item"].get("tier", "common"))), "rarity sort order")
	var by_recent := Inventory.sorted(all, "recent")
	check(str(by_recent[0]["id"]) == "chave_fortaleza", "recent sort puts last added first")
	var by_type := Inventory.sorted(all, "type")
	for i in range(1, by_type.size()):
		check(Inventory.CATEGORIES.find(Inventory.category_of(by_type[i - 1]["item"])) <= Inventory.CATEGORIES.find(Inventory.category_of(by_type[i]["item"])), "type sort order")
	for id in Db.items:
		check(Inventory.CATEGORIES.has(str(Db.items[id].get("category", ""))), "item has category " + str(id))
	var bi := Inventory.battle_items()
	check(not bi.is_empty(), "battle items not empty")
	for e in bi:
		check(Inventory.BATTLE_CATEGORIES.has(Inventory.category_of(e["item"])), "battle item category " + str(e["id"]))
	Inventory.mark_used("bomba_fogo")
	check(str(Inventory.battle_items()[0]["id"]) == "bomba_fogo", "last used battle item first")
	Inventory.mark_used("tonico")
	check(str(Inventory.battle_items()[0]["id"]) == "tonico", "last used battle item first 2")
	await press("move_down")
	await press("move_down")
	for k in 4:
		await press("move_left")
	check(it.cat_id() == "cura", "back to cura")
	await press("confirm")
	await wait(0.1)
	check(it.mode == "target", "target mode")
	await shot("items_target")
	await press("confirm")
	await wait(0.1)
	await press("cancel")
	await press("cancel")
	await wait(0.1)
	check(menu.focus == "tabs", "back to tabs from items")


func test_missions(menu: Node) -> void:
	check(menu.tab_id() == "missions", "tab missions")
	await press("confirm")
	await close_tutorials()
	await wait(0.15)
	check(Tutorial.seen("menu_missions"), "tutorial seen menu_missions")
	var ms: Node = menu.current()
	check(ms.page == 0, "missions page quests")
	await shot("missions")
	await press("move_down")
	await press("page_right")
	await close_tutorials()
	await wait(0.15)
	check(menu.tab_id() == "missions" and ms.page == 1, "journal page inside missions")
	check(Tutorial.seen("menu_journal"), "tutorial seen menu_journal")
	await shot("journal")
	await press("move_right")
	await press("page_left")
	await wait(0.1)
	check(ms.page == 0, "back to quests page")
	await press("cancel")
	await wait(0.1)
	check(menu.focus == "tabs", "back to tabs from missions")


func test_save_meta() -> void:
	Inventory.add("pocao_maior", 1)
	check(Inventory.is_new("pocao_maior"), "pocao_maior new")
	Inventory.mark_seen("pocao")
	Save.save(2)
	Inventory.mark_seen("pocao_maior")
	check(Save.load(2), "load slot 2")
	check(Inventory.is_new("pocao_maior"), "new mark persisted")
	Inventory.mark_seen("pocao_maior")
	var d := Save._read(2)
	var st: Dictionary = d["state"]
	st.erase("itemMeta")
	var f := FileAccess.open(Save.path_for(2), FileAccess.WRITE)
	f.store_string(JSON.stringify(d))
	f.close()
	check(Save.load(2), "old save loads")
	check(not Inventory.is_new("pocao_maior"), "old save items not new")
	check(Inventory.sort_mode() == "recent", "old save default sort")
	Save.remove(2)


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
	var ids := []
	for e in menu.TABS:
		ids.append(str(e["id"]))
	check(ids == ["group", "items", "missions", "map", "save", "settings"], "six menu entries " + str(ids))
	await shot("tabs_group_preview")
	await test_badge(menu)
	await test_group(menu)
	await press("move_down")
	await test_items(menu)
	await press("move_down")
	await test_missions(menu)
	await press("move_down")
	check(menu.tab_id() == "map", "tab map")
	await press("confirm")
	await close_tutorials()
	await wait(0.15)
	check(Tutorial.seen("menu_map"), "tutorial seen menu_map")
	await shot("map")
	await press("confirm")
	await close_tutorials()
	await wait(0.4)
	check(Game.top_overlay() != menu, "world map opened")
	await shot("map_world")
	await press("cancel")
	await wait(0.3)
	check(Game.top_overlay() == menu, "world map closed")
	await press("page_right")
	await close_tutorials()
	await wait(0.15)
	check(menu.tab_id() == "save", "tab save")
	check(Tutorial.seen("menu_save"), "tutorial seen menu_save")
	await shot("save")
	await press("confirm")
	await wait(0.2)
	check(Save.exists(1), "saved slot 1")
	await press("confirm")
	await wait(0.1)
	await shot("save_overwrite")
	await press("confirm")
	await wait(0.2)
	await test_save_meta()
	await press("page_right")
	await close_tutorials()
	await wait(0.15)
	check(menu.tab_id() == "settings", "tab settings")
	check(Tutorial.seen("menu_settings"), "tutorial seen menu_settings")
	await shot("settings")
	for k in 5:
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
	await press("cancel")
	await wait(0.1)
	await shot("tabs_focus")
	for code in ["ja", "en"]:
		Settings.set_value("lang", code)
		await wait(0.2)
		for i in menu.TABS.size():
			var id := str(menu.TABS[i]["id"])
			menu._select_tab(i)
			menu._enter_content()
			await close_tutorials()
			await wait(0.12)
			await shot("%s_%s" % [code, id])
			if id == "group":
				var g: Node = menu.current()
				g.open_sheet(str(K_member(0)))
				for pg in [1, 2, 3, 4]:
					g.set_page(pg)
					menu.refresh_chrome()
					await close_tutorials()
					await wait(0.1)
					await shot("%s_sheet_%d" % [code, pg])
				g.close_sheet()
			elif id == "items":
				var it: Node = menu.current()
				it.set_category("equipamento")
				it.refresh()
				await wait(0.1)
				await shot("%s_items_equip" % code)
			elif id == "missions":
				var ms: Node = menu.current()
				ms.set_page(1)
				menu.refresh_chrome()
				await close_tutorials()
				await wait(0.1)
				await shot("%s_journal" % code)
				ms.set_page(0)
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
