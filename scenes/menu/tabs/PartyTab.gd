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
			add(K.lbl("★", UiKit.GOLD, r.position + Vector2(6, 56)))
		add(K.lbl(I18n.t("row_" + Party.row_of(id)), row_color(id), r.position + Vector2(57, 22), r.size.x - 57))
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
		add(K.lbl(I18n.t("row_" + Party.row_of(id)), row_color(id), r.position + Vector2(35, 20), r.size.x - 35))
		add(K.lbl(str(cc + 1), UiKit.GOLD, r.position + Vector2(r.size.x - 20, -16), 18, HORIZONTAL_ALIGNMENT_RIGHT))


func row_color(id: String) -> Color:
	return Color("#ff9a6a") if Party.row_of(id) == "front" else Color("#8ac0ff")


func highlight_member() -> String:
	if not focused:
		return ""
	var g := grid()
	return id_at(g, row, col)


func leave() -> void:
	picked = null
	super.leave()
