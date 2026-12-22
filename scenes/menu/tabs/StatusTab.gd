extends "res://scenes/menu/tabs/TabBase.gd"

const LEFT_W := 168.0
const ROWS := ["hp", "mp", "sp", "atk", "mag", "def", "res", "spd", "crit"]

var mi := 0
var row := 0
var mode := "view"
var pending: Dictionary = {}


func member_id() -> String:
	var ids := K.member_ids()
	if ids.is_empty():
		return ""
	mi = clampi(mi, 0, ids.size() - 1)
	return str(ids[mi])


func pending_total() -> int:
	var t := 0
	for k in pending:
		t += int(pending[k])
	return t


func preview(m: Dictionary) -> Dictionary:
	var copy := m.duplicate(true)
	var alloc: Dictionary = copy.get("alloc", {}) if copy.get("alloc") is Dictionary else {}
	for k in pending:
		alloc[k] = int(Stats.num(alloc.get(k), 0.0)) + int(pending[k])
	copy["alloc"] = alloc
	return Stats.get_stats(copy)


func build() -> void:
	var id := member_id()
	if id == "":
		return
	var m := Party.member(id)
	var s := Stats.get_stats(m)
	add(K.box(Rect2(0, 0, LEFT_W, H)))
	var col := Db.char_color(id)
	var f := K.face(id, 96, col)
	f.position = Vector2((LEFT_W - 98) / 2.0, 6)
	add(f)
	var arrow_col := UiKit.GOLD if focused and mode == "view" else UiKit.TEXT_DISABLED
	add(K.lbl("◀", arrow_col, Vector2(6, 46)))
	add(K.lbl("▶", arrow_col, Vector2(LEFT_W - 18, 46)))
	add(K.lbl(Db.char_name(id), UiKit.GOLD, Vector2(4, 103), LEFT_W - 8, HORIZONTAL_ALIGNMENT_CENTER))
	var ttl := K.char_title(id)
	if id == str(Game.state.get("hero", "aren")) and Game.has_flag("heroi_da_aurora"):
		ttl = I18n.t("title_heroi_aurora")
	add(K.lbl(ttl, UiKit.TEXT_DIM, Vector2(4, 118), LEFT_W - 8, HORIZONTAL_ALIGNMENT_CENTER))
	add(K.lbl("%s %d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))], UiKit.TEXT, Vector2(4, 134), LEFT_W - 8, HORIZONTAL_ALIGNMENT_CENTER))
	var temp := Progression.temperament(id)
	if not temp.is_empty():
		var tt := "%s  %s▲ %s▼" % [I18n.tr_obj(temp.get("name", "")), K.stat_abbr(str(temp.get("up", ""))), K.stat_abbr(str(temp.get("down", "")))]
		add(K.lbl(tt, UiKit.GOLD_DIM, Vector2(4, 149), LEFT_W - 8, HORIZONTAL_ALIGNMENT_CENTER))
	else:
		add(K.lbl(K.class_name_of(m), UiKit.GOLD_DIM, Vector2(4, 149), LEFT_W - 8, HORIZONTAL_ALIGNMENT_CENTER))
	var lv := int(m.get("level", 1))
	var need := Stats.xp_to_next(lv)
	add(K.lbl(I18n.t("menu_xp"), UiKit.XP, Vector2(10, 166)))
	add(K.lbl("%d/%d" % [int(m.get("xp", 0)), need], UiKit.TEXT_DIM, Vector2(40, 166), LEFT_W - 50, HORIZONTAL_ALIGNMENT_RIGHT))
	var xb := UiKit.bar("xp", float(m.get("xp", 0)), float(need), int(LEFT_W - 20), 5)
	xb.position = Vector2(10, 184)
	add(xb)
	var dx := LEFT_W + 8
	var dw := W - dx
	add(K.box(Rect2(dx, 0, dw, H)))
	var pts := int(m.get("statPoints", 0)) - pending_total()
	add(K.lbl(I18n.t("stat_points"), UiKit.TEXT_DIM, Vector2(dx + 8, 3), dw - 60))
	add(K.lbl(str(pts), UiKit.XP if pts > 0 else UiKit.TEXT_DISABLED, Vector2(dx + dw - 48, 3), 40, HORIZONTAL_ALIGNMENT_RIGHT))
	add(K.rect(Rect2(dx + 6, 20, dw - 12, 1), K.SUB_BORDER))
	var pv := preview(m)
	var cap := Progression.stat_cap(m)
	for i in ROWS.size():
		var k: String = ROWS[i]
		var y := 22 + i * 15
		var sel := focused and i == row
		add(K.row_bg(Rect2(dx + 2, y, dw - 4, 15), sel, mode == "alloc" or focused))
		var ab := K.stat_abbr(k)
		var nm := K.stat_name(k)
		if I18n.lang == "ja" or nm.begins_with(ab) or ab == nm:
			add(K.lbl(nm, UiKit.stat_color(k), Vector2(dx + 8, y - 1), 142))
		else:
			add(K.lbl(ab, UiKit.stat_color(k), Vector2(dx + 8, y - 1), 36))
			add(K.lbl(nm, UiKit.TEXT if sel else UiKit.TEXT_DIM, Vector2(dx + 46, y - 1), 104))
		var cur_txt := K.fmt_stat(k, s[k])
		if k in ["hp", "mp", "sp"]:
			cur_txt = "%d/%s" % [int(m.get(k, 0)), K.fmt_stat(k, s[k])]
		add(K.lbl(cur_txt, UiKit.TEXT, Vector2(dx + 150, y - 1), 72, HORIZONTAL_ALIGNMENT_RIGHT))
		if not temp.is_empty() and (str(temp.get("up", "")) == k or str(temp.get("down", "")) == k):
			var up_t := str(temp.get("up", "")) == k
			add(K.lbl("▲" if up_t else "▼", UiKit.GOOD if up_t else UiKit.BAD, Vector2(dx + 140, y - 1), 10))
		var p := int(pending.get(k, 0))
		var used := Progression.alloc_of(m, k) + p
		if p > 0:
			add(K.lbl("→ " + K.fmt_stat(k, pv[k]), UiKit.GOOD, Vector2(dx + 226, y - 1), dw - 260))
		elif mode == "alloc" and i == row:
			add(K.lbl("+%s" % K.fmt_stat(k, Stats.PER_POINT[k] * Progression.temperament_mult(id, k)), UiKit.TEXT_DISABLED, Vector2(dx + 226, y - 1), dw - 260))
		if mode == "alloc":
			add(K.lbl("%d/%d" % [used, cap], UiKit.BAD if used >= cap else UiKit.TEXT_DISABLED, Vector2(dx + dw - 36, y - 1), 32, HORIZONTAL_ALIGNMENT_RIGHT))
	var foot := H - 36
	add(K.rect(Rect2(dx + 6, foot - 2, dw - 12, 1), K.SUB_BORDER))
	if mode == "alloc":
		var lk2 := "stat_%s_long" % str(ROWS[row])
		add(K.lbl(I18n.t(lk2) if I18n.has(lk2) else "", UiKit.TEXT_DIM, Vector2(dx + 8, foot + 1), dw - 16))
		add(K.lbl("%s +%d  ·  %s" % [I18n.t("hint_apply"), pending_total(), I18n.t("prog_cap_info", {"n": cap})], UiKit.GOOD if pending_total() > 0 else UiKit.TEXT_DISABLED, Vector2(dx + 8, foot + 17), dw - 16))
	elif focused:
		var lk := "stat_%s_long" % str(ROWS[row])
		add(K.para(I18n.t(lk) if I18n.has(lk) else "", Vector2(dx + 8, foot + 2), dw - 16, UiKit.TEXT_DIM, 2))
	else:
		var rg := "%s %s  %s %s  %s %s" % [K.stat_abbr("hp"), K.fmt_stat("hpRegen", s["hpRegen"]), K.stat_abbr("mp"), K.fmt_stat("mpRegen", s["mpRegen"]), K.stat_abbr("sp"), K.fmt_stat("spRegen", s["spRegen"])]
		add(K.lbl(rg, UiKit.TEXT_DIM, Vector2(dx + 8, foot + 2), dw - 16))


func handle(ev: InputEvent) -> bool:
	var ids := K.member_ids()
	var id := member_id()
	if id == "":
		return false
	var m := Party.member(id)
	if mode == "view":
		if K.pressed(ev, "move_left", true):
			mi = posmod(mi - 1, ids.size())
			Sfx.play("cursor")
		elif K.pressed(ev, "move_right", true):
			mi = posmod(mi + 1, ids.size())
			Sfx.play("cursor")
		elif K.pressed(ev, "move_up", true):
			row = posmod(row - 1, ROWS.size())
			Sfx.play("cursor")
		elif K.pressed(ev, "move_down", true):
			row = posmod(row + 1, ROWS.size())
			Sfx.play("cursor")
		elif K.pressed(ev, "confirm"):
			if int(m.get("statPoints", 0)) <= 0:
				Sfx.play("error")
				toast(I18n.t("alloc_none"), false)
			else:
				Sfx.play("confirm")
				mode = "alloc"
				pending = {}
				Tutorial.trigger("prog_attributes")
		else:
			return false
		refresh()
		return true
	var avail := int(m.get("statPoints", 0)) - pending_total()
	var k: String = ROWS[row]
	if K.pressed(ev, "move_up", true):
		row = posmod(row - 1, ROWS.size())
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		row = posmod(row + 1, ROWS.size())
		Sfx.play("cursor")
	elif K.pressed(ev, "move_right", true):
		if avail > 0 and Progression.can_alloc(m, k, int(pending.get(k, 0)) + 1):
			pending[k] = int(pending.get(k, 0)) + 1
			Sfx.play("cursor")
		elif avail > 0:
			Sfx.play("error")
			toast(I18n.t("prog_cap_reached", {"n": Progression.stat_cap(m)}), false)
		else:
			Sfx.play("error")
	elif K.pressed(ev, "move_left", true):
		if int(pending.get(k, 0)) > 0:
			pending[k] = int(pending[k]) - 1
			Sfx.play("cursor")
		else:
			Sfx.play("error")
	elif K.pressed(ev, "confirm"):
		if pending_total() <= 0:
			Sfx.play("error")
			toast(I18n.t("alloc_none"), false)
		else:
			for key in pending:
				var n := int(pending[key])
				if n > 0:
					Stats.allocate(m, str(key), n)
			pending = {}
			mode = "view"
			Sfx.play("levelup")
			toast(I18n.t("alloc_done"))
			Game.party_changed.emit()
	elif K.pressed(ev, "cancel"):
		Sfx.play("cancel")
		pending = {}
		mode = "view"
	else:
		return false
	refresh()
	return true


func highlight_member() -> String:
	return member_id()


func leave() -> void:
	mode = "view"
	pending = {}
	super.leave()


func hints() -> Array:
	if mode == "alloc":
		return [["↑↓", I18n.t("hint_select")], ["←→", I18n.t("hint_adjust")], ["Z", I18n.t("hint_apply")], ["X", I18n.t("ui_cancel")]]
	return [["←→", I18n.t("hint_member")], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("hint_allocate")], ["X", I18n.t("ui_back")]]
