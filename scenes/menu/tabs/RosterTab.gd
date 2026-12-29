extends "res://scenes/menu/tabs/PartyTab.gd"

const BTN_W := 104.0

var swap := false
var request := ""


func build() -> void:
	var g := grid()
	if row == 1 and g["reserve"].is_empty():
		row = 0
	if swap and row == 2:
		row = 0
	add(K.lbl(I18n.t("party_active"), UiKit.GOLD, Vector2(0, 0), 200))
	add(K.lbl("%d/%d" % [(g["top"] as Array).filter(func(x): return x != "").size(), Party.MAX_ACTIVE], UiKit.TEXT_DIM, Vector2(W - 60, 0), 60, HORIZONTAL_ALIGNMENT_RIGHT))
	for i in Party.MAX_ACTIVE:
		_card(id_at(g, 0, i), Rect2(i * (TOP_W + 8), 18, TOP_W, TOP_H), 0, i, true)
	add(K.lbl(I18n.t("party_reserve"), UiKit.GOLD, Vector2(0, 98), 200))
	if g["reserve"].is_empty():
		add(K.box(Rect2(0, 116, W, RES_H), K.SUB_BG, K.SUB_BORDER))
		add(K.lbl(I18n.t("party_empty_reserve"), UiKit.TEXT_DISABLED, Vector2(0, 130), W, HORIZONTAL_ALIGNMENT_CENTER))
	for i in g["reserve"].size():
		_card(id_at(g, 1, i), Rect2(i * (RES_W + 7), 116, RES_W, RES_H), 1, i, false)
	var y := H - 34
	add(K.rect(Rect2(0, y - 2, W, 1), K.SUB_BORDER))
	var tw := W - BTN_W * 2 - 16
	var cur := id_at(g, row, col) if row < 2 else ""
	if swap and picked != null:
		add(K.lbl(I18n.t("formation_swap"), UiKit.GOLD, Vector2(0, y), tw))
		add(K.lbl(I18n.t("formation_row"), UiKit.GOLD, Vector2(0, y + 16), tw))
	elif swap:
		add(K.lbl(I18n.t("menu_formation_hint"), UiKit.GOLD, Vector2(0, y + 8), tw))
	elif cur != "":
		var m := Party.member(cur)
		var ttl := K.char_title(cur)
		add(K.lbl("%s · %s" % [Db.char_name(cur), K.class_name_of(m)], UiKit.TEXT, Vector2(0, y), tw))
		add(K.lbl(ttl if ttl != "" else I18n.t("menu_group_hint"), UiKit.TEXT_DIM, Vector2(0, y + 16), tw))
	else:
		add(K.lbl(I18n.t("menu_group_hint"), UiKit.TEXT_DIM, Vector2(0, y + 8), tw))
	var rsel := focused and row == 2 and col == 0 and not swap
	var rr := Rect2(W - BTN_W * 2 - 8, y + 2, BTN_W, 28)
	add(K.box(rr, UiKit.SELECT if rsel else K.SUB_BG, UiKit.GOLD if rsel else K.SUB_BORDER, 0))
	var ric := K.icon("star", 16)
	ric.position = rr.position + Vector2(6, 6)
	ric.size = Vector2(16, 16)
	add(ric)
	add(K.lbl(I18n.t("relic_button"), UiKit.GOLD if rsel else UiKit.TEXT, rr.position + Vector2(26, 6), BTN_W - 30))
	var bsel := focused and row == 2 and col == 1
	var br := Rect2(W - BTN_W, y + 2, BTN_W, 28)
	add(K.box(br, UiKit.SELECT if bsel or swap else K.SUB_BG, UiKit.GOLD if bsel or swap else K.SUB_BORDER, 0))
	var ic := K.icon("swap", 16)
	ic.position = br.position + Vector2(6, 6)
	ic.size = Vector2(16, 16)
	add(ic)
	add(K.lbl(I18n.t("menu_formation"), UiKit.GOLD if bsel or swap else UiKit.TEXT, br.position + Vector2(26, 6), BTN_W - 30))


func cursor_member() -> String:
	if row >= 2:
		return ""
	return id_at(grid(), row, col)


func _rows(g: Dictionary) -> Array:
	var rs := [0]
	if not g["reserve"].is_empty():
		rs.append(1)
	if not swap:
		rs.append(2)
	return rs


func handle(ev: InputEvent) -> bool:
	request = ""
	var g := grid()
	if swap:
		if K.pressed(ev, "cancel") and picked == null:
			swap = false
			Sfx.play("cancel")
			refresh()
			return true
		return super.handle(ev)
	var rs := _rows(g)
	var ri := maxi(0, rs.find(row))
	if K.pressed(ev, "move_up", true):
		row = rs[posmod(ri - 1, rs.size())]
		col = 1 if row == 2 else clampi(col, 0, maxi(0, _len(g, row) - 1))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		row = rs[posmod(ri + 1, rs.size())]
		col = 1 if row == 2 else clampi(col, 0, maxi(0, _len(g, row) - 1))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_left", true):
		col = posmod(col - 1, _len(g, row))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_right", true):
		col = posmod(col + 1, _len(g, row))
		Sfx.play("cursor")
	elif K.pressed(ev, "confirm"):
		if row == 2 and col == 0:
			Sfx.play("confirm")
			request = "@relics"
		elif row == 2:
			swap = true
			row = 0
			col = 0
			picked = null
			Sfx.play("confirm")
			Tutorial.trigger("menu_party")
		else:
			var id := id_at(g, row, col)
			if id == "":
				Sfx.play("error")
				return true
			Sfx.play("confirm")
			request = id
	else:
		return false
	refresh()
	return true


func _len(g: Dictionary, r: int) -> int:
	if r == 0:
		return Party.MAX_ACTIVE
	if r == 1:
		return maxi(1, g["reserve"].size())
	return 2


func select_member(id: String) -> void:
	var g := grid()
	var i: int = g["top"].find(id)
	if i >= 0:
		row = 0
		col = i
		return
	i = g["reserve"].find(id)
	if i >= 0:
		row = 1
		col = i


func leave() -> void:
	swap = false
	super.leave()


func hints() -> Array:
	if swap:
		if picked != null:
			return [["←→↑↓", I18n.t("hint_select")], ["Z", I18n.t("party_swap")], ["X", I18n.t("ui_cancel")]]
		return [["←→↑↓", I18n.t("hint_select")], ["Z", I18n.t("party_swap")], ["X", I18n.t("ui_back")]]
	return [["←→↑↓", I18n.t("hint_select")], ["Z", I18n.t("menu_open_sheet")], ["X", I18n.t("ui_back")]]


func highlight_member() -> String:
	if not focused:
		return ""
	return cursor_member()
