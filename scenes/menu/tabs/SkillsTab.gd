extends "res://scenes/menu/tabs/TabBase.gd"

const LEFT_W := 224.0
const VISIBLE := 9
const ELEMENT_COLORS := {"none": Color("#e8c06a"), "fire": Color("#ff7a3a"), "ice": Color("#7cd8ff"), "thunder": Color("#ffe14a"), "holy": Color("#fff0b8"), "dark": Color("#b48cff"), "wind": Color("#8be3a6")}

var mi := 0
var index := 0


func member_id() -> String:
	var ids := K.member_ids()
	if ids.is_empty():
		return ""
	mi = clampi(mi, 0, ids.size() - 1)
	return str(ids[mi])


func nodes(m: Dictionary) -> Array:
	var raw: Array = Stats.tree(m).filter(func(n): return n is Dictionary and Db.skills.has(str(n.get("skill", ""))))
	var order := {}
	for i in raw.size():
		order[str(raw[i]["skill"])] = i
	var depth := {}
	for n in raw:
		depth[str(n["skill"])] = _depth(n, raw, 0)
	var out := raw.duplicate(true)
	out.sort_custom(func(a, b):
		var la := int(Stats.num((a.get("req", {}) as Dictionary).get("level"), 1.0))
		var lb := int(Stats.num((b.get("req", {}) as Dictionary).get("level"), 1.0))
		if la != lb:
			return la < lb
		return int(order[str(a["skill"])]) < int(order[str(b["skill"])]))
	for n in out:
		n["_depth"] = depth[str(n["skill"])]
	return out


func _depth(n: Dictionary, raw: Array, guard: int) -> int:
	if guard > 8:
		return 0
	var req = n.get("req", {})
	var need = req.get("skills", []) if req is Dictionary else []
	var d := 0
	for sid in need:
		for o in raw:
			if str(o["skill"]) == str(sid):
				d = maxi(d, 1 + _depth(o, raw, guard + 1))
	return d


func info(m: Dictionary, n: Dictionary) -> Dictionary:
	var sid := str(n["skill"])
	var sk: Dictionary = Db.skills.get(sid, {})
	var owned := int(Stats.num((m.get("skills", {}) as Dictionary).get(sid), 0.0))
	var mx := int(Stats.num(sk.get("maxLevel"), 5.0))
	var r := Stats.can_learn(m, sid)
	var req: Dictionary = n.get("req", {}) if n.get("req") is Dictionary else {}
	var lv_ok := int(Stats.num(m.get("level"), 1.0)) >= int(Stats.num(req.get("level"), 1.0))
	var pre_ok := true
	for s in req.get("skills", []):
		if int(Stats.num((m.get("skills", {}) as Dictionary).get(s), 0.0)) <= 0:
			pre_ok = false
	return {"id": sid, "sk": sk, "owned": owned, "max": mx, "ok": bool(r["ok"]), "reason": str(r.get("reason", "")), "cost": maxi(1, int(Stats.num(n.get("cost"), 1.0))), "locked": not (lv_ok and pre_ok), "lv_ok": lv_ok, "req": req}


func build() -> void:
	var id := member_id()
	if id == "":
		return
	var m := Party.member(id)
	var pts := int(m.get("skillPoints", 0))
	member_header(id, "%s %d" % [I18n.t("skill_points"), pts], UiKit.XP if pts > 0 else UiKit.TEXT_DIM)
	var list := nodes(m)
	index = clampi(index, 0, maxi(0, list.size() - 1))
	add(K.box(Rect2(0, 24, LEFT_W, H - 24)))
	var start := K.window_start(index, list.size(), VISIBLE)
	var shown := mini(VISIBLE, list.size() - start)
	if shown > 1:
		add(K.rect(Rect2(11, 28 + 9, 1, (shown - 1) * K.ROW), UiKit.GOLD_DIM))
	for r in shown:
		var i := start + r
		var n: Dictionary = list[i]
		var inf := info(m, n)
		var y := 28 + r * K.ROW
		add(K.row_bg(Rect2(2, y, LEFT_W - 4, K.ROW), i == index, focused))
		var mark := "◆"
		var mcol := UiKit.GOLD
		if inf["owned"] <= 0:
			mark = "◇"
			mcol = UiKit.GOOD if inf["ok"] else UiKit.TEXT_DISABLED
		add(K.lbl(mark, mcol, Vector2(4, y + 1)))
		var indent := mini(int(n["_depth"]), 3) * 8
		if indent > 0:
			add(K.lbl("└", UiKit.GOLD_DIM, Vector2(14 + indent - 8, y + 1)))
		var name_col := UiKit.TEXT if inf["owned"] > 0 else (UiKit.TEXT_DIM if not inf["locked"] else UiKit.TEXT_DISABLED)
		if i == index and focused:
			name_col = UiKit.GOLD
		add(K.lbl(Db.skill_name(str(inf["id"])), name_col, Vector2(22 + indent, y + 1), LEFT_W - 70 - indent))
		var right := ""
		var rcol := UiKit.TEXT_DIM
		if inf["owned"] > 0:
			right = "%d/%d" % [inf["owned"], inf["max"]]
			rcol = UiKit.GOLD if inf["owned"] >= inf["max"] else UiKit.TEXT_DIM
		elif not inf["lv_ok"]:
			right = "%s%d" % [I18n.t("ui_lv_short"), int(Stats.num(inf["req"].get("level"), 1.0))]
			rcol = UiKit.TEXT_DISABLED
		else:
			right = "%dpt" % inf["cost"]
			rcol = UiKit.GOOD if inf["ok"] else UiKit.TEXT_DISABLED
		add(K.lbl(right, rcol, Vector2(LEFT_W - 50, y + 1), 42, HORIZONTAL_ALIGNMENT_RIGHT))
	K.scroll_marks(self, LEFT_W - 14, 24, H - 14, start, VISIBLE, list.size())
	if not list.is_empty():
		_build_detail(m, info(m, list[index]))


func _build_detail(m: Dictionary, inf: Dictionary) -> void:
	var dx := LEFT_W + 8
	var dw := W - dx
	var x := dx + 8
	var iw := dw - 16
	add(K.box(Rect2(dx, 24, dw, H - 24)))
	var sk: Dictionary = inf["sk"]
	var eff := Stats.effective_skill(m, str(inf["id"]))
	add(K.lbl(Db.skill_name(str(inf["id"])), UiKit.GOLD, Vector2(x, 26), iw - 48))
	var lvl_txt := "%d/%d" % [inf["owned"], inf["max"]]
	add(K.lbl(lvl_txt, UiKit.TEXT_DIM, Vector2(x + iw - 48, 26), 48, HORIZONTAL_ALIGNMENT_RIGHT))
	var typ := str(sk.get("type", "physical"))
	var el := str(sk.get("element", "none"))
	var tl := I18n.t("skill_type_" + typ) if I18n.has("skill_type_" + typ) else typ
	var tw := K.text_width(tl)
	add(K.lbl(tl, UiKit.TEXT_DIM, Vector2(x, 42)))
	add(K.lbl(I18n.t("element_" + el) if I18n.has("element_" + el) else el, ELEMENT_COLORS.get(el, UiKit.TEXT), Vector2(x + tw + 12, 42), iw - tw - 12))
	var cost: Dictionary = sk.get("cost", {}) if sk.get("cost") is Dictionary else {}
	var cost_txt := I18n.t("skill_cost_free")
	if int(cost.get("mp", 0)) > 0:
		cost_txt = I18n.t("skill_cost_mp", {"n": int(cost["mp"])})
	elif int(cost.get("sp", 0)) > 0:
		cost_txt = I18n.t("skill_cost_sp", {"n": int(cost["sp"])})
	var ccol := UiKit.MP if int(cost.get("mp", 0)) > 0 else (UiKit.SP if int(cost.get("sp", 0)) > 0 else UiKit.TEXT_DIM)
	add(K.lbl(cost_txt, ccol, Vector2(x, 58), 88))
	var pv := float(eff.get("power", sk.get("power", 0.0)))
	var pw := "%s %s" % [I18n.t("skill_power"), str(snappedf(pv, 0.01)) if pv > 0.0 else "—"]
	add(K.lbl(pw, UiKit.TEXT, Vector2(x + 88, 58), iw - 88, HORIZONTAL_ALIGNMENT_RIGHT))
	var tg := str(sk.get("target", "enemy"))
	add(K.lbl(I18n.t("target_" + tg) if I18n.has("target_" + tg) else tg, UiKit.TEXT_DIM, Vector2(x, 74), iw))
	var d := K.para(I18n.tr_obj(sk.get("desc", "")), Vector2(x, 92), iw, UiKit.TEXT, 3)
	add(d)
	var y := 144.0
	var req: Dictionary = inf["req"]
	var parts := []
	var lv := int(Stats.num(req.get("level"), 1.0))
	if lv > 1:
		add(K.lbl("%s %s%d" % ["✓" if inf["lv_ok"] else "✕", I18n.t("ui_lv_short"), lv], UiKit.GOOD if inf["lv_ok"] else UiKit.BAD, Vector2(x, y), 56))
	var px := x + (60 if lv > 1 else 0)
	for s in req.get("skills", []):
		var have := int(Stats.num((m.get("skills", {}) as Dictionary).get(s), 0.0)) > 0
		parts.append([("✓ " if have else "✕ ") + Db.skill_name(str(s)), have])
	for p in parts:
		var tx := str(p[0])
		var w := minf(K.text_width(tx), x + iw - px)
		if w < 40:
			y += K.LINE
			px = x
			w = minf(K.text_width(tx), iw)
		add(K.lbl(tx, UiKit.GOOD if p[1] else UiKit.BAD, Vector2(px, y), w))
		px += w + 8
	var foot := H - 20
	if inf["owned"] >= inf["max"]:
		add(K.lbl(I18n.t("skill_maxed"), UiKit.GOLD, Vector2(x, foot), iw, HORIZONTAL_ALIGNMENT_RIGHT))
	elif inf["ok"]:
		var act := I18n.t("skill_upgrade") if inf["owned"] > 0 else I18n.t("skill_learn")
		add(K.lbl("Z: %s (%dpt)" % [act, inf["cost"]], UiKit.GOOD, Vector2(x, foot), iw, HORIZONTAL_ALIGNMENT_RIGHT))
	else:
		add(K.lbl(str(inf["reason"]), UiKit.BAD, Vector2(x, foot), iw, HORIZONTAL_ALIGNMENT_RIGHT))


func handle(ev: InputEvent) -> bool:
	var ids := K.member_ids()
	var id := member_id()
	if id == "":
		return false
	var m := Party.member(id)
	var list := nodes(m)
	if K.pressed(ev, "move_left", true):
		mi = posmod(mi - 1, ids.size())
		index = 0
		Sfx.play("cursor")
	elif K.pressed(ev, "move_right", true):
		mi = posmod(mi + 1, ids.size())
		index = 0
		Sfx.play("cursor")
	elif K.pressed(ev, "move_up", true):
		index = posmod(index - 1, maxi(1, list.size()))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		index = posmod(index + 1, maxi(1, list.size()))
		Sfx.play("cursor")
	elif K.pressed(ev, "confirm"):
		if list.is_empty():
			return true
		var inf := info(m, list[index])
		if not inf["ok"]:
			Sfx.play("error")
			toast(str(inf["reason"]), false)
			return true
		Sfx.play("confirm")
		var sid := str(inf["id"])
		ask(I18n.t("skill_learn_confirm", {"n": inf["cost"], "skill": Db.skill_name(sid)}), func(choice: int):
			if choice != 0:
				return
			var r := Stats.learn(m, sid)
			if r.get("ok"):
				Sfx.play("levelup")
				if int(r.get("level", 1)) > 1:
					toast(I18n.t("skill_upgraded", {"skill": Db.skill_name(sid), "level": r["level"]}))
				else:
					toast(I18n.t("skill_learned", {"skill": Db.skill_name(sid)}))
				Game.party_changed.emit()
			refresh())
	else:
		return false
	refresh()
	return true


func highlight_member() -> String:
	return member_id()


func hints() -> Array:
	return [["←→", I18n.t("hint_member")], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("skill_learn")], ["X", I18n.t("ui_back")]]
