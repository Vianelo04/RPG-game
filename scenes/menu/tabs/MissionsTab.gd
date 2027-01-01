extends "res://scenes/menu/tabs/PagedTab.gd"

const PAGES := [
	{"id": "quests", "key": "menu_page_quests", "icon": "quests", "script": "res://scenes/menu/tabs/QuestsTab.gd", "tut": ""},
	{"id": "journal", "key": "menu_journal", "icon": "journal", "script": "res://scenes/menu/tabs/JournalTab.gd", "tut": "menu_journal"},
]


func page_defs() -> Array:
	return PAGES


func handles_pages() -> bool:
	return focused


func set_page(i: int) -> void:
	var old := current_page()
	if old.focused:
		old.leave()
	page = posmod(i, PAGES.size())
	refresh()
	Tutorial.trigger(str(PAGES[page]["tut"]))


func handle(ev: InputEvent) -> bool:
	if K.pressed(ev, "page_left", true) or K.pressed(ev, "page_right", true):
		set_page(page + (-1 if K.pressed(ev, "page_left", true) else 1))
		Sfx.play("cursor")
		return true
	var p := current_page()
	if p.handle(ev):
		return true
	return false


func hints() -> Array:
	return current_page().hints()


func active_count() -> int:
	var n := 0
	for k in ["main", "side"]:
		for e in Quests.all(k):
			if e["status"] == "active":
				n += 1
	return n


func draw_header(parent: Control, r: Rect2) -> bool:
	parent.add_child(K.box(r, UiKit.NAVY, UiKit.GOLD_DIM))
	var ic := K.icon("quests", 32)
	ic.position = r.position + Vector2(10, 16)
	ic.size = Vector2(32, 32)
	parent.add_child(ic)
	parent.add_child(K.lbl(I18n.t("menu_quests"), UiKit.GOLD, r.position + Vector2(50, 6), 200))
	var sub := I18n.t("menu_missions_active", {"n": active_count()})
	parent.add_child(K.lbl(sub, UiKit.TEXT_DIM, r.position + Vector2(50, 22), 200))
	var x := r.position.x + 50
	var y := r.position.y + 40
	parent.add_child(K.lbl("Q", UiKit.GOLD_DIM if focused else UiKit.TEXT_DISABLED, Vector2(x, y + 1)))
	var end := pill_row(parent, Vector2(x + 14, y), PAGES, page, focused)
	parent.add_child(K.lbl("E", UiKit.GOLD_DIM if focused else UiKit.TEXT_DISABLED, Vector2(end, y + 1)))
	var jn := 0
	if not Game.state.is_empty():
		jn = (Game.state.get("journal", []) as Array).size()
	var jt := I18n.t("menu_journal_pages", {"n": jn})
	parent.add_child(K.lbl(jt, UiKit.TEXT_DIM, Vector2(r.end.x - 8 - K.text_width(jt), r.position.y + 6)))
	return true
