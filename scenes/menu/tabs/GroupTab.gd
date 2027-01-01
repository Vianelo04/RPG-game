extends "res://scenes/menu/tabs/PagedTab.gd"

const PAGES := [
	{"id": "roster", "key": "menu_group", "icon": "party", "script": "res://scenes/menu/tabs/RosterTab.gd", "tut": ""},
	{"id": "status", "key": "sheet_status", "icon": "status", "script": "res://scenes/menu/tabs/StatusTab.gd", "tut": "menu_sheet_status"},
	{"id": "equip", "key": "sheet_equip", "icon": "equip", "script": "res://scenes/menu/tabs/EquipTab.gd", "tut": "menu_sheet_equip"},
	{"id": "skills", "key": "sheet_skills", "icon": "skills", "script": "res://scenes/menu/tabs/SkillsTab.gd", "tut": "menu_sheet_skills"},
	{"id": "bond", "key": "sheet_bond_page", "icon": "heart", "script": "res://scenes/menu/tabs/BondTab.gd", "tut": "menu_sheet_bond"},
	{"id": "relics", "key": "relic_title", "icon": "star", "script": "res://scenes/menu/tabs/RelicTab.gd", "tut": "prog_relics"},
]
const SHEET_PAGES := 4
const RELIC_PAGE := 5


func page_defs() -> Array:
	return PAGES


func in_sheet() -> bool:
	return page > 0 and page <= SHEET_PAGES


func in_relics() -> bool:
	return page == RELIC_PAGE


func open_relics() -> void:
	_ensure_pages()
	var r := roster()
	if r.focused:
		r.leave()
	page = RELIC_PAGE
	pages[RELIC_PAGE].focused = true
	refresh()
	Tutorial.trigger("prog_relics")


func handles_pages() -> bool:
	return focused and in_sheet()


func roster() -> Control:
	_ensure_pages()
	return pages[0]


func sheet_member() -> String:
	if not in_sheet():
		return ""
	return str(current_page().member_id())


func open_sheet(id: String, pg: int = 1) -> void:
	_ensure_pages()
	var ids := K.member_ids()
	var idx := maxi(0, ids.find(id))
	for i in range(1, pages.size()):
		pages[i].mi = idx
	var r := roster()
	if r.focused:
		r.leave()
	page = clampi(pg, 1, pages.size() - 1)
	refresh()
	Tutorial.trigger(str(PAGES[page]["tut"]))


func close_sheet() -> void:
	var id := sheet_member()
	var p := current_page()
	if p.focused:
		p.leave()
	page = 0
	if id != "":
		roster().select_member(id)
	refresh()


func set_page(i: int) -> void:
	var id := sheet_member()
	var old := current_page()
	if old.focused:
		old.leave()
	var n := SHEET_PAGES
	page = 1 + posmod(i - 1, n)
	var idx := maxi(0, K.member_ids().find(id))
	current_page().mi = idx
	refresh()
	Tutorial.trigger(str(PAGES[page]["tut"]))


func _sync_member() -> void:
	var mi: int = current_page().mi
	for i in range(1, SHEET_PAGES + 1):
		pages[i].mi = mi


func handle(ev: InputEvent) -> bool:
	_ensure_pages()
	if in_relics():
		var rp := current_page()
		if rp.handle(ev):
			return true
		if K.pressed(ev, "cancel"):
			Sfx.play("cancel")
			rp.leave()
			page = 0
			refresh()
			return true
		return false
	if not in_sheet():
		var r := roster()
		var ok: bool = r.handle(ev)
		if ok and str(r.request) == "@relics":
			r.request = ""
			open_relics()
		elif ok and str(r.request) != "":
			var id := str(r.request)
			r.request = ""
			open_sheet(id)
		return ok
	if K.pressed(ev, "page_left", true) or K.pressed(ev, "page_right", true):
		set_page(page + (-1 if K.pressed(ev, "page_left", true) else 1))
		Sfx.play("cursor")
		return true
	var p := current_page()
	if p.handle(ev):
		_sync_member()
		return true
	if K.pressed(ev, "cancel"):
		Sfx.play("cancel")
		close_sheet()
		return true
	return false


func leave() -> void:
	if in_sheet() or in_relics():
		var p := current_page()
		if p.focused:
			p.leave()
		page = 0
	super.leave()


func hints() -> Array:
	if in_sheet() or in_relics():
		return current_page().hints()
	return roster().hints()


func highlight_member() -> String:
	return str(current_page().highlight_member())


func draw_header(parent: Control, r: Rect2) -> bool:
	_ensure_pages()
	parent.add_child(K.box(r, UiKit.NAVY, UiKit.GOLD_DIM))
	if in_relics():
		var ric := K.icon("star", 32)
		ric.position = r.position + Vector2(10, 16)
		ric.size = Vector2(32, 32)
		parent.add_child(ric)
		parent.add_child(K.lbl(I18n.t("relic_title"), UiKit.GOLD, r.position + Vector2(50, 10), 240))
		parent.add_child(K.lbl(I18n.t("relic_sub"), UiKit.TEXT_DIM, r.position + Vector2(50, 30), r.size.x - 60))
		return true
	if not in_sheet():
		var ic := K.icon("party", 32)
		ic.position = r.position + Vector2(10, 16)
		ic.size = Vector2(32, 32)
		parent.add_child(ic)
		parent.add_child(K.lbl(I18n.t("menu_group"), UiKit.GOLD, r.position + Vector2(50, 10), 240))
		parent.add_child(K.lbl(I18n.t("menu_group_sub"), UiKit.TEXT_DIM, r.position + Vector2(50, 30), r.size.x - 60))
		var n := K.member_ids().size()
		var ct := I18n.t("menu_group_count", {"n": n})
		parent.add_child(K.lbl(ct, UiKit.TEXT_DIM, Vector2(r.end.x - 8 - K.text_width(ct), r.position.y + 10)))
		return true
	var id := sheet_member()
	var m := Party.member(id)
	var f := K.face(id, 52, Db.char_color(id))
	f.position = r.position + Vector2(6, 5)
	parent.add_child(f)
	var x := r.position.x + 66
	parent.add_child(K.lbl(Db.char_name(id), UiKit.GOLD, Vector2(x, r.position.y + 4), 150))
	var info := "%s %d · %s" % [I18n.t("ui_lv_short"), int(m.get("level", 1)), K.class_name_of(m)]
	parent.add_child(K.lbl(info, UiKit.TEXT_DIM, Vector2(x + 154, r.position.y + 4), r.end.x - x - 162, HORIZONTAL_ALIGNMENT_RIGHT))
	var s := Stats.get_stats(m)
	var rows := [["hp", m.get("hp", 0), s["hp"]], ["mp", m.get("mp", 0), s["mp"]], ["sp", m.get("sp", 0), s["sp"]]]
	var bw := (r.size.x - 66 - 8 - 16) / 3.0
	for j in rows.size():
		var k := str(rows[j][0])
		var bx := x + j * (bw + 8)
		parent.add_child(K.lbl(K.stat_abbr(k), UiKit.stat_color(k), Vector2(bx, r.position.y + 20), 22))
		var b := UiKit.bar(k, float(rows[j][1]), float(rows[j][2]), int(bw - 24), 4)
		b.position = Vector2(bx + 24, r.position.y + 27)
		parent.add_child(b)
	var y := r.position.y + 42
	var defs := PAGES.slice(1, SHEET_PAGES + 1)
	parent.add_child(K.lbl("Q", UiKit.GOLD_DIM if focused else UiKit.TEXT_DISABLED, Vector2(x, y + 1)))
	var end := pill_row(parent, Vector2(x + 14, y), defs, page - 1, focused)
	parent.add_child(K.lbl("E", UiKit.GOLD_DIM if focused else UiKit.TEXT_DISABLED, Vector2(end, y + 1)))
	var pg := "%d/%d" % [page, defs.size()]
	parent.add_child(K.lbl(pg, UiKit.TEXT_DISABLED, Vector2(r.end.x - 8 - K.text_width(pg), y + 1)))
	return true
