extends "res://scenes/menu/tabs/TabBase.gd"

const LEFT_W := 208.0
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
	var owned := Progression.skill_level(m, sid)
	var mx := int(Stats.num(sk.get("maxLevel"), 5.0))
	var r := Stats.can_learn(m, sid)
	var req: Dictionary = n.get("req", {}) if n.get("req") is Dictionary else {}
	var lv_ok := int(Stats.num(m.get("level"), 1.0)) >= int(Stats.num(req.get("level"), 1.0))
	var pre_ok := true
	for s in req.get("skills", []):
		if Progression.skill_level(m, str(s)) <= 0:
			pre_ok = false
	return {
		"id": sid, "sk": sk, "owned": owned, "max": mx, "ok": bool(r["ok"]), "reason": str(r.get("reason", "")),
		"cost": Progression.next_cost(m, sid), "locked": not (lv_ok and pre_ok), "lv_ok": lv_ok, "req": req,
		"equipped": Progression.is_equipped(m, sid), "ultimate": Progression.is_ultimate(sid), "pending": Progression.pending_branch(m, sid),
	}


func build() -> void:
	var id := member_id()
	if id == "":
		return
	var m := Party.member(id)
	var ap := Progression.ap_of(m)
	var eq_n := Progression.equipped(m).size()
	member_header(id, "%s %d  ·  %s %d/%d" % [I18n.t("prog_ap"), ap, I18n.t("prog_equipped_short"), eq_n, Progression.MAX_EQUIP], UiKit.XP if Progression.can_afford_any(m) else UiKit.TEXT_DIM)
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
		var mcol := UiKit.TEXT_DIM
		if inf["owned"] <= 0:
			mark = "◇"
			mcol = UiKit.GOOD if inf["ok"] else UiKit.TEXT_DISABLED
		elif inf["ultimate"]:
			mark = "★"
			mcol = UiKit.GOLD
		elif inf["equipped"]:
			mark = "●"
			mcol = UiKit.GOLD
		add(K.lbl(mark, mcol, Vector2(4, y + 1)))
		var indent := mini(int(n["_depth"]), 3) * 8
		if indent > 0:
			add(K.lbl("└", UiKit.GOLD_DIM, Vector2(14 + indent - 8, y + 1)))
		var name_col := UiKit.TEXT if inf["owned"] > 0 else (UiKit.TEXT_DIM if not inf["locked"] else UiKit.TEXT_DISABLED)
		if i == index and focused:
			name_col = UiKit.GOLD
		add(K.lbl(Db.skill_name(str(inf["id"])), name_col, Vector2(22 + indent, y + 1), LEFT_W - 78 - indent))
		var right := ""
		var rcol := UiKit.TEXT_DIM
		if inf["owned"] > 0:
			right = "%s%d/%d" % ["! " if inf["pending"] > 0 else "", inf["owned"], inf["max"]]
			rcol = UiKit.XP if inf["pending"] > 0 else (UiKit.GOLD if inf["owned"] >= inf["max"] else UiKit.TEXT_DIM)
		elif not inf["lv_ok"]:
			right = "%s%d" % [I18n.t("ui_lv_short"), int(Stats.num(inf["req"].get("level"), 1.0))]
			rcol = UiKit.TEXT_DISABLED
		else:
			right = "%d %s" % [inf["cost"], I18n.t("prog_ap")]
			rcol = UiKit.GOOD if inf["ok"] else UiKit.TEXT_DISABLED
		add(K.lbl(right, rcol, Vector2(LEFT_W - 58, y + 1), 50, HORIZONTAL_ALIGNMENT_RIGHT))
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
	var sid := str(inf["id"])
	var eff := Stats.effective_skill(m, sid)
	var typ := str(eff.get("type", sk.get("type", "physical")))
	var el := str(eff.get("element", sk.get("element", "none")))
	var base: Color = DsKit.ELEMENT_COLORS.get(el, DsKit.WINDOW).darkened(0.3) if el != "none" else DsKit.TYPE_COLORS.get(typ, DsKit.WINDOW)
	if inf["ultimate"]:
		base = DsKit.GOLDEN
	var fr := DsKit.illus_frame(Illus.skill(sid), base, 48, true)
	fr.position = Vector2(dx + 5, 27)
	add(fr)
	var rx := dx + 60
	var rw := dw - 66
	var lvl_txt := "%s %d/%d" % [I18n.t("ui_lv_short"), inf["owned"], inf["max"]]
	var lw := K.text_width(lvl_txt)
	add(K.lbl(Db.skill_name(sid), UiKit.GOLD, Vector2(rx, 26), rw - lw - 6))
	add(K.lbl(lvl_txt, UiKit.TEXT_DIM, Vector2(rx + rw - lw, 26), lw, HORIZONTAL_ALIGNMENT_RIGHT))
	var tl := I18n.t("skill_type_" + typ) if I18n.has("skill_type_" + typ) else typ
	if inf["ultimate"]:
		tl = I18n.t("b2_ultimate")
	var tw := K.text_width(tl)
	add(K.lbl(tl, UiKit.GOLD if inf["ultimate"] else DsKit.TYPE_COLORS.get(typ, UiKit.TEXT).lerp(Color.WHITE, 0.4), Vector2(rx, 42)))
	var eic := K.icon(DsKit.element_icon(el))
	eic.position = Vector2(rx + tw + 8, 42)
	eic.size = Vector2(16, 16)
	add(eic)
	add(K.lbl(I18n.t("element_" + el) if I18n.has("element_" + el) else el, ELEMENT_COLORS.get(el, UiKit.TEXT), Vector2(rx + tw + 26, 42), rw - tw - 26))
	var tg := str(eff.get("target", sk.get("target", "enemy")))
	var shp := str(sk.get("shape", ""))
	if shp != "" and tg == "enemy":
		tg = shp
	var cost: Dictionary = eff.get("cost", {}) if eff.get("cost") is Dictionary else {}
	var cost_txt := I18n.t("skill_cost_free")
	if inf["ultimate"]:
		cost_txt = I18n.t("b2_cmd_fulgor")
	elif int(cost.get("mp", 0)) > 0:
		cost_txt = I18n.t("skill_cost_mp", {"n": int(cost["mp"])})
	elif int(cost.get("sp", 0)) > 0:
		cost_txt = I18n.t("skill_cost_sp", {"n": int(cost["sp"])})
	var ccol := UiKit.MP if int(cost.get("mp", 0)) > 0 else (UiKit.SP if int(cost.get("sp", 0)) > 0 else UiKit.TEXT_DIM)
	add(K.lbl(cost_txt, ccol, Vector2(rx, 58), 80))
	var pv := float(eff.get("power", sk.get("power", 0.0)))
	var pw := "%s %s" % [I18n.t("skill_power"), str(snappedf(pv, 0.01)) if pv > 0.0 else "—"]
	add(K.lbl(pw, UiKit.TEXT, Vector2(rx + 80, 58), rw - 80, HORIZONTAL_ALIGNMENT_RIGHT))
	var tgt := I18n.t("target_" + tg) if I18n.has("target_" + tg) else tg
	var d := K.para(tgt + " · " + I18n.tr_obj(sk.get("desc", "")), Vector2(x, 81), iw, UiKit.TEXT, 2)
	add(d)
	add(K.rect(Rect2(dx + 6, 114, dw - 12, 1), Color(0.6, 0.7, 1.0, 0.35)))
	var y := 117.0
	for bl in Progression.BRANCH_LEVELS:
		var opts := Progression.branch_options(sid, int(bl))
		if opts.is_empty():
			continue
		var ci := Progression.chosen_index(m, sid, int(bl))
		var reached: bool = int(inf["owned"]) >= int(bl)
		add(K.lbl("%s%d" % [I18n.t("ui_lv_short"), int(bl)], UiKit.GOLD_DIM if reached else UiKit.TEXT_DISABLED, Vector2(x, y), 30))
		var bx := x + 32
		var bw := (iw - 32 - 6) / 2.0
		for o in opts:
			var oi := int(o["index"])
			var col := UiKit.TEXT_DISABLED
			var pre := "◇ "
			if ci == oi:
				col = UiKit.GOLD
				pre = "◆ "
			elif ci < 0 and reached:
				col = UiKit.XP
			elif ci < 0:
				col = UiKit.TEXT_DIM
			add(K.lbl(pre + Progression.branch_name(o), col, Vector2(bx + oi * (bw + 6), y), bw))
		y += K.LINE
		var dtxt := ""
		if ci >= 0:
			dtxt = Progression.branch_desc(opts[ci])
		else:
			var parts := []
			for o in opts:
				parts.append(Progression.branch_desc(o))
			dtxt = " / ".join(parts)
		add(K.lbl(dtxt, UiKit.TEXT_DIM if ci < 0 else UiKit.TEXT, Vector2(x + 32, y), iw - 32))
		y += K.LINE
	var foot := H - 18
	var fx := ""
	var fcol := UiKit.TEXT_DIM
	if inf["pending"] > 0:
		fx = "Z: %s" % I18n.t("prog_branch_choose")
		fcol = UiKit.XP
	elif inf["owned"] > 0:
		var parts2 := []
		if not inf["ultimate"]:
			parts2.append(I18n.t("prog_unequip") if inf["equipped"] else I18n.t("prog_equip"))
		if inf["owned"] < inf["max"]:
			parts2.append("%s %d %s" % [I18n.t("skill_upgrade"), inf["cost"], I18n.t("prog_ap")])
		fx = "Z: " + " · ".join(parts2) if not parts2.is_empty() else I18n.t("skill_maxed")
		fcol = UiKit.GOOD if inf["ok"] or not inf["ultimate"] else UiKit.GOLD
	elif inf["ok"]:
		fx = "Z: %s (%d %s)" % [I18n.t("skill_learn"), inf["cost"], I18n.t("prog_ap")]
		fcol = UiKit.GOOD
	else:
		fx = str(inf["reason"])
		fcol = UiKit.BAD
	add(K.lbl(fx, fcol, Vector2(x, foot), iw, HORIZONTAL_ALIGNMENT_RIGHT))


func _ask_branch(m: Dictionary, sid: String, bl: int) -> void:
	var opts := Progression.branch_options(sid, bl)
	if opts.size() < 2:
		return
	var msg := I18n.t("prog_branch_prompt", {"skill": Db.skill_name(sid), "lv": bl, "a": "%s: %s" % [Progression.branch_name(opts[0]), Progression.branch_desc(opts[0])], "b": "%s: %s" % [Progression.branch_name(opts[1]), Progression.branch_desc(opts[1])]})
	Tutorial.trigger("prog_branches")
	ask_opts(msg, func(choice: int):
		if choice == 0 or choice == 1:
			if Progression.choose_branch(m, sid, bl, choice):
				Sfx.play("levelup")
				toast(I18n.t("prog_branch_done", {"skill": Db.skill_name(sid), "name": Progression.branch_name(opts[choice])}))
				Game.party_changed.emit()
		refresh(), [Progression.branch_name(opts[0]), Progression.branch_name(opts[1]), I18n.t("ui_cancel")])


func _learn(m: Dictionary, sid: String) -> void:
	var r := Stats.learn(m, sid)
	if not r.get("ok"):
		Sfx.play("error")
		toast(str(r.get("reason", "")), false)
		return
	Sfx.play("levelup")
	Tutorial.trigger("prog_ap")
	if int(r.get("level", 1)) > 1:
		toast(I18n.t("skill_upgraded", {"skill": Db.skill_name(sid), "level": r["level"]}))
	else:
		toast(I18n.t("skill_learned", {"skill": Db.skill_name(sid)}))
	Game.party_changed.emit()
	if int(r.get("branch", 0)) > 0:
		_ask_branch(m, sid, int(r["branch"]))


func _toggle(m: Dictionary, sid: String) -> void:
	var r := Progression.toggle_equip(m, sid)
	if not r.get("ok"):
		Sfx.play("error")
		toast(str(r.get("reason", "")), false)
		return
	Sfx.play("confirm")
	Tutorial.trigger("prog_equip")
	toast(I18n.t("prog_equipped_msg" if r.get("equipped") else "prog_unequipped_msg", {"skill": Db.skill_name(sid)}))
	Game.party_changed.emit()


func activate(m: Dictionary, inf: Dictionary) -> void:
	var sid := str(inf["id"])
	if inf["pending"] > 0:
		Sfx.play("confirm")
		_ask_branch(m, sid, int(inf["pending"]))
		return
	if inf["owned"] <= 0:
		if not inf["ok"]:
			Sfx.play("error")
			toast(str(inf["reason"]), false)
			return
		Sfx.play("confirm")
		ask(I18n.t("prog_learn_confirm", {"n": inf["cost"], "skill": Db.skill_name(sid)}), func(choice: int):
			if choice == 0:
				_learn(m, sid)
			refresh())
		return
	var opts := []
	var acts := []
	if not inf["ultimate"]:
		opts.append(I18n.t("prog_unequip") if inf["equipped"] else I18n.t("prog_equip"))
		acts.append("equip")
	if inf["owned"] < inf["max"]:
		opts.append("%s %d" % [I18n.t("skill_upgrade"), inf["cost"]])
		acts.append("upgrade")
	if opts.is_empty():
		Sfx.play("error")
		toast(I18n.t("skill_maxed"), false)
		return
	opts.append(I18n.t("ui_cancel"))
	Sfx.play("confirm")
	ask_opts(I18n.t("prog_skill_menu", {"skill": Db.skill_name(sid), "ap": Progression.ap_of(m)}), func(choice: int):
		if choice >= 0 and choice < acts.size():
			if acts[choice] == "equip":
				_toggle(m, sid)
			elif not inf["ok"]:
				Sfx.play("error")
				toast(str(inf["reason"]), false)
			else:
				_learn(m, sid)
		refresh(), opts)


func ask_opts(msg: String, cb: Callable, opts: Array) -> void:
	menu.ask(msg, cb, opts)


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
		activate(m, info(m, list[index]))
	else:
		return false
	refresh()
	return true


func highlight_member() -> String:
	return member_id()


func hints() -> Array:
	return [["←→", I18n.t("hint_member")], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("prog_hint_skill")], ["X", I18n.t("ui_back")]]
