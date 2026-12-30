extends "res://scenes/menu/tabs/PartyTab.gd"

const BTN_W := 104.0

const CELL_W := 112.0
const CELL_H := 44.0
const RES_ROWS := 5

var swap := false
var request := ""


func build() -> void:
	if swap:
		_build_formation()
		return
	var g := grid()
	if row == 1 and g["reserve"].is_empty():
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
	if cur != "":
		var m := Party.member(cur)
		var ttl := K.char_title(cur)
		add(K.lbl("%s · %s" % [Db.char_name(cur), K.class_name_of(m)], UiKit.TEXT, Vector2(0, y), tw))
		add(K.lbl(ttl if ttl != "" else I18n.t("menu_group_hint"), UiKit.TEXT_DIM, Vector2(0, y + 16), tw))
	else:
		add(K.lbl(I18n.t("menu_group_hint"), UiKit.TEXT_DIM, Vector2(0, y + 8), tw))
	var rsel := focused and row == 2 and col == 0
	var rr := Rect2(W - BTN_W * 2 - 8, y + 2, BTN_W, 28)
	add(K.box(rr, UiKit.SELECT if rsel else K.SUB_BG, UiKit.GOLD if rsel else K.SUB_BORDER, 0))
	var ric := K.icon("star", 16)
	ric.position = rr.position + Vector2(6, 6)
	ric.size = Vector2(16, 16)
	add(ric)
	add(K.lbl(I18n.t("relic_button"), UiKit.GOLD if rsel else UiKit.TEXT, rr.position + Vector2(26, 6), BTN_W - 30))
	var bsel := focused and row == 2 and col == 1
	var br := Rect2(W - BTN_W, y + 2, BTN_W, 28)
	add(K.box(br, UiKit.SELECT if bsel else K.SUB_BG, UiKit.GOLD if bsel else K.SUB_BORDER, 0))
	var ic := K.icon("swap", 16)
	ic.position = br.position + Vector2(6, 6)
	ic.size = Vector2(16, 16)
	add(ic)
	add(K.lbl(I18n.t("menu_formation"), UiKit.GOLD if bsel else UiKit.TEXT, br.position + Vector2(26, 6), BTN_W - 30))


func cursor_member() -> String:
	if swap:
		return spot_id(col, row)
	if row >= 2:
		return ""
	return id_at(grid(), row, col)


func reserve_ids() -> Array:
	return grid()["reserve"]


func spot_id(c: int, r: int) -> String:
	if c < 2:
		return Party.at_cell(Party.ROWS[c], r)
	var res := reserve_ids()
	var i := (c - 2) * RES_ROWS + r
	return str(res[i]) if i < res.size() else ""


func _build_formation() -> void:
	var gx := 24.0
	add(K.lbl(I18n.t("row_front"), Color("#ff9a6a"), Vector2(gx, 0), CELL_W, HORIZONTAL_ALIGNMENT_CENTER))
	add(K.lbl(I18n.t("row_back"), Color("#8ac0ff"), Vector2(gx + CELL_W + 6, 0), CELL_W, HORIZONTAL_ALIGNMENT_CENTER))
	add(K.lbl("%d/%d" % [(Game.state["party"] as Array).size(), Party.MAX_ACTIVE], UiKit.TEXT_DIM, Vector2(W - 60, 0), 60, HORIZONTAL_ALIGNMENT_RIGHT))
	for r in Party.LANES:
		var y := 18.0 + r * (CELL_H + 4)
		add(K.lbl("◀", UiKit.TEXT_DIM, Vector2(2, y + CELL_H * 0.5 - 8), 18))
		for c in 2:
			_spot(Rect2(gx + c * (CELL_W + 6), y, CELL_W, CELL_H), c, r)
	var rx := gx + CELL_W * 2 + 20
	add(K.lbl(I18n.t("party_reserve"), UiKit.GOLD, Vector2(rx, 0), 120))
	var n := reserve_ids().size() + 1
	var rw := (W - rx - 4) * 0.5
	for i in mini(n, RES_ROWS * 2):
		_spot(Rect2(rx + int(i / float(RES_ROWS)) * (rw + 4), 18 + (i % RES_ROWS) * 29, rw, 26), 2 + int(i / float(RES_ROWS)), i % RES_ROWS)
	add(K.rect(Rect2(0, H - 36, W, 1), K.SUB_BORDER))
	add(K.para(I18n.t("formation_place") if picked != null else I18n.t("formation_pick"), Vector2(0, H - 33), W, UiKit.GOLD, 2))


func _spot(r: Rect2, c: int, i: int) -> void:
	var sel := focused and col == c and row == i
	var held: bool = picked != null and picked[0] == c and picked[1] == i
	add(K.box(r, UiKit.SELECT if sel else (Color("#2a2a1a") if held else K.SUB_BG), UiKit.GOLD if sel else (UiKit.XP if held else K.SUB_BORDER)))
	var id := spot_id(c, i)
	if id == "":
		add(K.lbl("+", UiKit.TEXT_DISABLED, r.position + Vector2(0, r.size.y * 0.5 - 8), r.size.x, HORIZONTAL_ALIGNMENT_CENTER))
		return
	var tone := UiKit.GOLD if sel else (UiKit.XP if Party.is_guest(id) else UiKit.TEXT)
	if c >= 2:
		var f := K.face(id, 16, Db.char_color(id))
		f.position = r.position + Vector2(3, 3)
		add(f)
		add(K.lbl(Db.char_name(id), tone, r.position + Vector2(25, 5), r.size.x - 27))
		return
	var f2 := K.face(id, 32, Db.char_color(id))
	f2.position = r.position + Vector2(4, 4)
	add(f2)
	var m := Party.member(id)
	var s := Stats.get_stats(m)
	add(K.lbl(Db.char_name(id), tone, r.position + Vector2(44, 3), r.size.x - 46))
	add(K.lbl("%s%d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))], UiKit.TEXT_DIM, r.position + Vector2(44, 18), r.size.x - 46))
	var b := UiKit.bar("hp", float(m.get("hp", 0)), float(s["hp"]), int(r.size.x - 50), 4)
	b.position = r.position + Vector2(44, 36)
	add(b)


func _handle_formation(ev: InputEvent) -> bool:
	var n := reserve_ids().size() + 1
	var cols := 3 if n <= RES_ROWS else 4
	if K.pressed(ev, "cancel"):
		if picked == null:
			swap = false
			row = 2
			col = 1
		picked = null
		Sfx.play("cancel")
	elif K.pressed(ev, "confirm"):
		if picked == null:
			if spot_id(col, row) == "":
				Sfx.play("error")
				return true
			picked = [col, row]
			Sfx.play("confirm")
		else:
			var from: Array = picked
			picked = null
			Sfx.play("confirm" if _place(from, [col, row]) else "error")
	elif K.pressed(ev, "move_up", true):
		row = posmod(row - 1, _depth(n))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		row = posmod(row + 1, _depth(n))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_left", true):
		col = posmod(col - 1, cols)
		Sfx.play("cursor")
	elif K.pressed(ev, "move_right", true):
		col = posmod(col + 1, cols)
		Sfx.play("cursor")
	else:
		return false
	if swap:
		row = clampi(row, 0, _depth(reserve_ids().size() + 1) - 1)
	refresh()
	return true


func _depth(n: int) -> int:
	if col < 2:
		return Party.LANES
	return clampi(n - (col - 2) * RES_ROWS, 1, RES_ROWS)


func _place(a: Array, b: Array) -> bool:
	if a == b:
		return true
	var ia := spot_id(a[0], a[1])
	var ib := spot_id(b[0], b[1])
	if a[0] >= 2 and b[0] >= 2:
		return ib != "" and Party.swap_order(ia, ib)
	if a[0] < 2 and b[0] < 2:
		Party.place(ia, Party.ROWS[b[0]], b[1])
		Party.sort_by_cells()
		return true
	var field: Array = a if a[0] < 2 else b
	var out := ia if a[0] < 2 else ib
	var enter := ib if a[0] < 2 else ia
	if Party.is_guest(out):
		toast(I18n.t("guest_no_remove", {"name": Db.char_name(out)}), false)
		return false
	if enter == "":
		if Game.state["party"].size() <= 1:
			toast(I18n.t("party_min"), false)
			return false
		Party.place(out, Party.ROWS[field[0]], field[1])
		return Party.set_active((Game.state["party"] as Array).filter(func(x): return x != out))
	if out == "" and Game.state["party"].size() >= Party.MAX_ACTIVE:
		toast(I18n.t("formation_full"), false)
		return false
	if not Party.enter_at(enter, Party.ROWS[field[0]], field[1]):
		return false
	Party.sort_by_cells()
	return true


func _rows(g: Dictionary) -> Array:
	var rs := [0]
	if not g["reserve"].is_empty():
		rs.append(1)
	rs.append(2)
	return rs


func handle(ev: InputEvent) -> bool:
	request = ""
	if swap:
		return _handle_formation(ev)
	var g := grid()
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
