extends "res://scenes/menu/tabs/TabBase.gd"

const TOP_W := 106.0
const TOP_H := 74.0
const RES_W := 84.0
const RES_H := 44.0

var row := 0
var col := 0
var picked: Variant = null


func grid() -> Dictionary:
	var st: Dictionary = Game.state
	var active: Array = (st.get("party", []) as Array).duplicate() if not st.is_empty() else []
	var roster: Array = st.get("roster", []) if not st.is_empty() else []
	var reserve := []
	for id in roster:
		if not active.has(id):
			reserve.append(str(id))
	var top := []
	for i in Party.MAX_ACTIVE:
		top.append(str(active[i]) if i < active.size() else "")
	return {"top": top, "reserve": reserve}


func id_at(g: Dictionary, r: int, c: int) -> String:
	if r == 0:
		return str(g["top"][c]) if c < g["top"].size() else ""
	return str(g["reserve"][c]) if c < g["reserve"].size() else ""


func build() -> void:
	var g := grid()
	if row == 1 and g["reserve"].is_empty():
		row = 0
	add(K.lbl(I18n.t("party_active"), UiKit.GOLD, Vector2(0, 0), 200))
	add(K.lbl("%d/%d" % [(g["top"] as Array).filter(func(x): return x != "").size(), Party.MAX_ACTIVE], UiKit.TEXT_DIM, Vector2(W - 60, 0), 60, HORIZONTAL_ALIGNMENT_RIGHT))
	for i in Party.MAX_ACTIVE:
		var r := Rect2(i * (TOP_W + 8), 18, TOP_W, TOP_H)
		_card(id_at(g, 0, i), r, 0, i, true)
	add(K.lbl(I18n.t("party_reserve"), UiKit.GOLD, Vector2(0, 98), 200))
	if g["reserve"].is_empty():
		add(K.box(Rect2(0, 116, W, RES_H), K.SUB_BG, K.SUB_BORDER))
		add(K.lbl(I18n.t("party_empty_reserve"), UiKit.TEXT_DISABLED, Vector2(0, 130), W, HORIZONTAL_ALIGNMENT_CENTER))
	for i in g["reserve"].size():
		var r := Rect2(i * (RES_W + 7), 116, RES_W, RES_H)
		_card(id_at(g, 1, i), r, 1, i, false)
	var cur := id_at(g, row, col)
	var y := H - 36
	add(K.rect(Rect2(0, y - 2, W, 1), K.SUB_BORDER))
	if picked != null:
		add(K.lbl(I18n.t("party_picked"), UiKit.GOLD, Vector2(0, y + 8), W))
	elif cur != "":
		var m := Party.member(cur)
		var ttl := K.char_title(cur)
		add(K.lbl("%s · %s" % [Db.char_name(cur), K.class_name_of(m)], UiKit.TEXT, Vector2(0, y), W))
		add(K.lbl(ttl if ttl != "" else I18n.t("party_hint"), UiKit.TEXT_DIM, Vector2(0, y + 16), W))
	else:
		add(K.lbl(I18n.t("party_hint"), UiKit.TEXT_DIM, Vector2(0, y + 8), W))


func _card(id: String, r: Rect2, rr: int, cc: int, big: bool) -> void:
	var sel := focused and row == rr and col == cc
	var is_picked: bool = picked != null and picked[0] == rr and picked[1] == cc
	var border := UiKit.GOLD if sel else (UiKit.XP if is_picked else K.SUB_BORDER)
	var bg := UiKit.SELECT if sel else (Color("#2a2a1a") if is_picked else K.SUB_BG)
	add(K.box(r, bg, border))
	if id == "":
		add(K.lbl("+", UiKit.TEXT_DISABLED, r.position + Vector2(0, r.size.y / 2 - 8), r.size.x, HORIZONTAL_ALIGNMENT_CENTER))
		return
	var m := Party.member(id)
	if big:
		var f := K.face(id, 48, Db.char_color(id))
		f.position = r.position + Vector2(5, 5)
		add(f)
		add(K.lbl("%s%d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))], UiKit.TEXT_DIM, r.position + Vector2(58, 4), r.size.x - 60))
		if cc == 0:
			add(K.lbl("★", UiKit.GOLD, r.position + Vector2(r.size.x - 16, 4)))
		add(K.lbl(I18n.t("row_" + Party.row_of(id)), row_color(id), r.position + Vector2(58, 22), r.size.x - 60))
		var s := Stats.get_stats(m)
		var b := UiKit.bar("hp", float(m.get("hp", 0)), float(s["hp"]), int(r.size.x - 64), 4)
		b.position = r.position + Vector2(58, 42)
		add(b)
		var b2 := UiKit.bar("mp", float(m.get("mp", 0)), float(s["mp"]), int(r.size.x - 64), 4)
		b2.position = r.position + Vector2(58, 48)
		add(b2)
		add(K.lbl(Db.char_name(id), UiKit.GOLD if sel else (UiKit.XP if Party.is_guest(id) else UiKit.TEXT), r.position + Vector2(4, 56), r.size.x - 8, HORIZONTAL_ALIGNMENT_CENTER))
	else:
		var f2 := K.face(id, 28, Db.char_color(id))
		f2.position = r.position + Vector2(4, 7)
		add(f2)
		add(K.lbl(Db.char_name(id), UiKit.GOLD if sel else UiKit.TEXT, r.position + Vector2(36, 4), r.size.x - 38))
		add(K.lbl(I18n.t("row_" + Party.row_of(id)), row_color(id), r.position + Vector2(36, 20), r.size.x - 38))
		add(K.lbl(str(cc + 1), UiKit.GOLD, r.position + Vector2(r.size.x - 20, -7), 18, HORIZONTAL_ALIGNMENT_RIGHT))


func row_color(id: String) -> Color:
	return Color("#ff9a6a") if Party.row_of(id) == "front" else Color("#8ac0ff")


func handle(ev: InputEvent) -> bool:
	var g := grid()
	var row_len := func(r: int) -> int: return Party.MAX_ACTIVE if r == 0 else maxi(1, g["reserve"].size())
	if K.pressed(ev, "move_up", true) or K.pressed(ev, "move_down", true):
		if not g["reserve"].is_empty():
			row = 1 - row
			col = clampi(col, 0, row_len.call(row) - 1)
			Sfx.play("cursor")
	elif K.pressed(ev, "move_left", true):
		col = posmod(col - 1, row_len.call(row))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_right", true):
		col = posmod(col + 1, row_len.call(row))
		Sfx.play("cursor")
	elif K.pressed(ev, "cancel"):
		if picked == null:
			return false
		picked = null
		Sfx.play("cancel")
	elif K.pressed(ev, "confirm"):
		if picked == null:
			if id_at(g, row, col) == "" and row == 1:
				Sfx.play("error")
				return true
			picked = [row, col]
			Sfx.play("confirm")
		else:
			_swap(g, picked, [row, col])
			picked = null
	else:
		return false
	refresh()
	return true


func _swap(g: Dictionary, a: Array, b: Array) -> void:
	if a[0] == b[0] and a[1] == b[1]:
		var same := id_at(g, a[0], a[1])
		if same == "":
			Sfx.play("cancel")
			return
		Party.toggle_row(same)
		Sfx.play("confirm")
		return
	var top: Array = (g["top"] as Array).duplicate()
	var res: Array = (g["reserve"] as Array).duplicate()
	var get_at := func(p: Array) -> String: return str(top[p[1]]) if p[0] == 0 else (str(res[p[1]]) if p[1] < res.size() else "")
	var va: String = get_at.call(a)
	var vb: String = get_at.call(b)
	if a[0] != b[0] and ((a[0] == 0 and Party.is_guest(va)) or (b[0] == 0 and Party.is_guest(vb))):
		Sfx.play("error")
		toast(I18n.t("guest_no_remove", {"name": Db.char_name(va if Party.is_guest(va) else vb)}), false)
		return
	if va == "" and vb == "":
		Sfx.play("error")
		return
	if a[0] == 0 and b[0] == 0:
		top[a[1]] = vb
		top[b[1]] = va
	elif a[0] == 1 and b[0] == 1:
		Sfx.play("confirm" if Party.swap_order(va, vb) else "cancel")
		return
	else:
		var tp: Array = a if a[0] == 0 else b
		var rp: Array = b if a[0] == 0 else a
		var incoming: String = get_at.call(rp)
		top[tp[1]] = incoming
	var ids := top.filter(func(x): return str(x) != "")
	if ids.is_empty():
		Sfx.play("error")
		toast(I18n.t("party_min"), false)
		return
	if Party.set_active(ids):
		if a[0] != b[0] and va != "" and vb != "":
			Party.swap_order(va, vb)
		Sfx.play("confirm")
	var ng := grid()
	if row == 1 and col >= ng["reserve"].size():
		col = maxi(0, ng["reserve"].size() - 1)
	if ng["reserve"].is_empty():
		row = 0


func highlight_member() -> String:
	if not focused:
		return ""
	var g := grid()
	return id_at(g, row, col)


func leave() -> void:
	picked = null
	super.leave()


func hints() -> Array:
	if picked != null:
		return [["←→↑↓", I18n.t("hint_select")], ["Z", I18n.t("party_swap")], ["X", I18n.t("ui_cancel")]]
	return [["←→↑↓", I18n.t("hint_select")], ["Z", I18n.t("party_swap")], ["X", I18n.t("ui_back")]]
