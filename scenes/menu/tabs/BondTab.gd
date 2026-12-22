extends "res://scenes/menu/tabs/TabBase.gd"

const COL_W := 220.0

var mi := 0


func member_id() -> String:
	var ids := K.member_ids()
	if ids.is_empty():
		return ""
	mi = clampi(mi, 0, ids.size() - 1)
	return str(ids[mi])


func passives(id: String) -> Array:
	var ch: Dictionary = Db.characters.get(id, {})
	var raw = ch.get("passives")
	var out := []
	if raw is Array:
		for p in raw:
			out.append(_passive(p))
	elif raw is Dictionary:
		for k in raw:
			var p = raw[k]
			var e := _passive(p)
			if str(e["name"]) == "":
				e["name"] = str(k)
			out.append(e)
	return out.filter(func(e): return str(e["name"]) != "" or str(e["desc"]) != "")


func _passive(p: Variant) -> Dictionary:
	if p is Dictionary and (p.has("name") or p.has("desc")):
		var lv = p.get("level", p.get("unlock", null))
		return {"name": I18n.tr_obj(p.get("name", "")), "desc": I18n.tr_obj(p.get("desc", p.get("text", ""))), "level": lv}
	if p is Dictionary or p is String:
		return {"name": I18n.tr_obj(p), "desc": "", "level": null}
	return {"name": str(p), "desc": "", "level": null}


func bond(id: String) -> Dictionary:
	var ch: Dictionary = Db.characters.get(id, {})
	var raw = ch.get("bond")
	var out := {"has": raw != null, "level": -1, "max": 5, "text": ""}
	if raw is Dictionary:
		out["level"] = int(Stats.num(raw.get("level"), -1.0))
		out["max"] = maxi(1, int(Stats.num(raw.get("max"), 5.0)))
		out["text"] = I18n.tr_obj(raw.get("desc", raw.get("text", raw.get("name", ""))))
	elif raw is int or raw is float:
		out["level"] = int(raw)
	elif raw != null:
		out["text"] = I18n.tr_obj(raw)
	if not Game.state.is_empty() and Game.state.get("bonds") is Dictionary and Game.state["bonds"].has(id):
		out["has"] = true
		out["level"] = int(Stats.num(Game.state["bonds"][id], 0.0))
	return out


func build() -> void:
	var id := member_id()
	if id == "":
		return
	member_header(id)
	add(K.box(Rect2(0, 24, COL_W, H - 24)))
	var x := 8.0
	add(K.lbl(I18n.t("sheet_passives"), UiKit.GOLD, Vector2(x, 28), COL_W - 16))
	add(K.rect(Rect2(6, 45, COL_W - 12, 1), K.SUB_BORDER))
	var ps := passives(id)
	var y := 48.0
	if ps.is_empty():
		add(K.para(I18n.t("sheet_passives_none"), Vector2(x, y), COL_W - 16, UiKit.TEXT_DISABLED, 4))
	for p in ps:
		if y > H - 20:
			break
		add(K.lbl("◆ " + str(p["name"]), UiKit.TEXT, Vector2(x, y), COL_W - 16))
		y += K.LINE
		if str(p["desc"]) != "":
			var lines := clampi(int((H - 4 - y) / K.LINE), 1, 2)
			var d := K.para(str(p["desc"]), Vector2(x + 12, y), COL_W - 28, UiKit.TEXT_DIM, lines)
			add(d)
			y += d.size.y
		y += 3
	var dx := COL_W + 8
	var dw := W - dx
	add(K.box(Rect2(dx, 24, dw, H - 24)))
	add(K.lbl(I18n.t("sheet_bond"), UiKit.GOLD, Vector2(dx + 8, 28), dw - 16))
	add(K.rect(Rect2(dx + 6, 45, dw - 12, 1), K.SUB_BORDER))
	var b := bond(id)
	var by := 48.0
	if id == str(Game.state.get("hero", "aren")):
		var hp := K.para(I18n.t("sheet_bond_hero"), Vector2(dx + 8, by), dw - 16, UiKit.TEXT_DIM, 3)
		add(hp)
		by += hp.size.y + 2
	elif int(b["level"]) >= 0:
		var hearts := ""
		for i in int(b["max"]):
			hearts += "♥" if i < int(b["level"]) else "♡"
		add(K.lbl(hearts, Db.char_color(id), Vector2(dx + 8, by), dw - 16))
		by += K.LINE + 2
		if str(b["text"]) != "":
			var t := K.para(str(b["text"]), Vector2(dx + 8, by), dw - 16, UiKit.TEXT_DIM, 3)
			add(t)
			by += t.size.y + 2
	elif str(b["text"]) != "":
		var t2 := K.para(str(b["text"]), Vector2(dx + 8, by), dw - 16, UiKit.TEXT_DIM, 3)
		add(t2)
		by += t2.size.y + 2
	else:
		var np := K.para(I18n.t("sheet_bond_none"), Vector2(dx + 8, by), dw - 16, UiKit.TEXT_DISABLED, 3)
		add(np)
		by += np.size.y + 2
	add(K.rect(Rect2(dx + 6, by + 2, dw - 12, 1), K.SUB_BORDER))
	by += 6
	var bio := I18n.tr_obj(Db.characters.get(id, {}).get("bio", ""))
	var lines2 := maxi(1, int((H - 4 - by) / K.LINE))
	add(K.para(bio, Vector2(dx + 8, by), dw - 16, UiKit.TEXT, lines2))


func handle(ev: InputEvent) -> bool:
	var ids := K.member_ids()
	if ids.is_empty():
		return false
	if K.pressed(ev, "move_left", true):
		mi = posmod(mi - 1, ids.size())
	elif K.pressed(ev, "move_right", true):
		mi = posmod(mi + 1, ids.size())
	else:
		return false
	Sfx.play("cursor")
	refresh()
	return true


func highlight_member() -> String:
	return member_id()


func hints() -> Array:
	return [["←→", I18n.t("hint_member")], ["X", I18n.t("ui_back")]]
