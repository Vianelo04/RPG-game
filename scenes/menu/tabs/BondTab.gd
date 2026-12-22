extends "res://scenes/menu/tabs/TabBase.gd"

const COL_W := 220.0

var mi := 0
var sel := 0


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
		var m := Party.member(member_id())
		var ok := Progression.passive_unlocked(m, p) if not m.is_empty() else true
		var req := ""
		var u = p.get("unlock")
		if u is Dictionary and not ok:
			if u.has("level"):
				req = "%s%d" % [I18n.t("ui_lv_short"), int(u["level"])]
			else:
				req = I18n.t("prog_passive_story")
		return {"name": I18n.tr_obj(p.get("name", "")), "desc": I18n.tr_obj(p.get("desc", p.get("text", ""))), "level": p.get("level", null), "unlocked": ok, "req": req, "role": bool(p.get("role", false))}
	if p is Dictionary or p is String:
		return {"name": I18n.tr_obj(p), "desc": "", "level": null}
	return {"name": str(p), "desc": "", "level": null}


func bond(id: String) -> Dictionary:
	var ch: Dictionary = Db.characters.get(id, {})
	var raw = ch.get("bond")
	var defs := Story.bond_defs(id)
	var out := {"has": raw != null or not defs.is_empty(), "level": 0 if not defs.is_empty() else -1, "max": defs.size() if not defs.is_empty() else 5, "text": ""}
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
	sel = clampi(sel, 0, maxi(0, ps.size() - 1))
	for i in ps.size():
		var p: Dictionary = ps[i]
		var unl: bool = p.get("unlocked", true)
		add(K.row_bg(Rect2(2, y, COL_W - 4, K.ROW), i == sel, focused))
		var mk := "★ " if p.get("role", false) else ("◆ " if unl else "◇ ")
		add(K.lbl(mk + str(p["name"]), (UiKit.GOLD if p.get("role", false) else UiKit.TEXT) if unl else UiKit.TEXT_DISABLED, Vector2(x, y + 1), COL_W - 56))
		if str(p.get("req", "")) != "":
			add(K.lbl(str(p["req"]), UiKit.TEXT_DISABLED, Vector2(COL_W - 52, y + 1), 44, HORIZONTAL_ALIGNMENT_RIGHT))
		y += K.ROW
	if not ps.is_empty():
		add(K.rect(Rect2(6, y + 2, COL_W - 12, 1), K.SUB_BORDER))
		y += 5
		var cur: Dictionary = ps[sel]
		var lines := maxi(1, int((H - 4 - y) / K.LINE))
		add(K.para(str(cur["desc"]), Vector2(x, y), COL_W - 16, UiKit.TEXT if cur.get("unlocked", true) else UiKit.TEXT_DIM, lines))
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
	if Party.is_guest(id):
		var gp := K.para(I18n.t("guest_bond_note"), Vector2(dx + 8, by), dw - 16, UiKit.XP, 2)
		add(gp)
		by += gp.size.y + 2
	for be in Story.bond_entries(id):
		var mark := "♥ " if be["state"] == "done" else ("✦ " if be["state"] == "ready" else "· ")
		var col: Color = UiKit.TEXT if be["state"] == "done" else (UiKit.GOLD if be["state"] == "ready" else UiKit.TEXT_DISABLED)
		var txt: String = str(be["title"]) if be["state"] != "locked" else I18n.t("bond_locked_title")
		add(K.lbl("%s%d. %s" % [mark, int(be["index"]), txt], col, Vector2(dx + 8, by), dw - 16))
		by += K.LINE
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
		sel = 0
	elif K.pressed(ev, "move_right", true):
		mi = posmod(mi + 1, ids.size())
		sel = 0
	elif K.pressed(ev, "move_up", true):
		sel = posmod(sel - 1, maxi(1, passives(member_id()).size()))
	elif K.pressed(ev, "move_down", true):
		sel = posmod(sel + 1, maxi(1, passives(member_id()).size()))
	else:
		return false
	Sfx.play("cursor")
	refresh()
	return true


func highlight_member() -> String:
	return member_id()


func hints() -> Array:
	return [["←→", I18n.t("hint_member")], ["↑↓", I18n.t("hint_select")], ["X", I18n.t("ui_back")]]
