extends "res://scenes/menu/tabs/TabBase.gd"

const LEFT_W := 248.0
const PICK_VISIBLE := 4

var mi := 0
var slot := 0
var pick := 0
var level := "slots"


func member_id() -> String:
	var ids := K.member_ids()
	if ids.is_empty():
		return ""
	mi = clampi(mi, 0, ids.size() - 1)
	return str(ids[mi])


func candidates(m: Dictionary, sl: String) -> Array:
	var out := []
	var eq: Dictionary = m.get("equip", {})
	if eq.get(sl) != null and str(eq.get(sl)) != "":
		out.append({"unequip": true})
	for e in Inventory.list(func(it, _id): return Stats.slot_of(it) == sl):
		var r := Stats.can_equip(m, str(e["id"]))
		out.append({"id": str(e["id"]), "item": e["item"], "count": int(e["count"]), "ok": bool(r["ok"]), "reason": str(r.get("reason", ""))})
	return out


func build() -> void:
	var id := member_id()
	if id == "":
		return
	var m := Party.member(id)
	member_header(id)
	var eq: Dictionary = m.get("equip", {})
	add(K.box(Rect2(0, 24, LEFT_W, 104)))
	for i in Stats.SLOTS.size():
		var sl: String = Stats.SLOTS[i]
		var y := 28 + i * 19
		add(K.row_bg(Rect2(2, y, LEFT_W - 4, 18), i == slot, focused and level == "slots"))
		var held := str(eq.get(sl)) if eq.get(sl) != null else ""
		var ic := K.icon(Db.item_icon(held) if held != "" else K.SLOT_ICONS.get(sl, "equip"))
		ic.position = Vector2(8, y + 1)
		ic.size = Vector2(16, 16)
		add(ic)
		var iid = eq.get(sl)
		var inm := Db.item_name(str(iid)) if iid != null and str(iid) != "" else ""
		var wide := inm != "" and K.text_width(inm) > LEFT_W - 108
		if not wide:
			add(K.lbl(I18n.t("slot_" + sl), UiKit.TEXT_DIM, Vector2(28, y + 1), 72))
		if inm != "":
			var ix := 28.0 if wide else 104.0
			add(K.lbl(inm, UiKit.tier_color(str(Db.items.get(str(iid), {}).get("tier", "common"))), Vector2(ix, y + 1), LEFT_W - ix - 4))
		else:
			add(K.lbl("—", UiKit.TEXT_DISABLED, Vector2(104, y + 1), LEFT_W - 108))
	var sl_id: String = Stats.SLOTS[slot]
	var cands := candidates(m, sl_id)
	pick = clampi(pick, 0, maxi(0, cands.size() - 1))
	add(K.box(Rect2(0, 132, LEFT_W, H - 132)))
	if cands.is_empty():
		add(K.lbl(I18n.t("equip_no_items"), UiKit.TEXT_DISABLED, Vector2(0, 156), LEFT_W, HORIZONTAL_ALIGNMENT_CENTER))
	var start := K.window_start(pick, cands.size(), 3)
	for r in mini(3, cands.size() - start):
		var i := start + r
		var c: Dictionary = cands[i]
		var y := 136 + r * K.ROW
		add(K.row_bg(Rect2(2, y, LEFT_W - 4, K.ROW), level == "pick" and i == pick, true))
		if c.get("unequip"):
			add(K.lbl("✕ " + I18n.t("equip_unequip"), UiKit.TEXT_DIM, Vector2(8, y + 1), LEFT_W - 16))
			continue
		var ic := K.icon(Db.item_icon(str(c["id"])))
		ic.position = Vector2(8, y + 1)
		ic.size = Vector2(16, 16)
		ic.modulate = Color.WHITE if c["ok"] else Color(1, 1, 1, 0.4)
		add(ic)
		var col := UiKit.tier_color(str(c["item"].get("tier", "common"))) if c["ok"] else UiKit.TEXT_DISABLED
		add(K.lbl(Db.item_name(str(c["id"])), col, Vector2(28, y + 1), LEFT_W - 70))
		add(K.lbl("x%d" % int(c["count"]), UiKit.TEXT_DIM, Vector2(LEFT_W - 44, y + 1), 36, HORIZONTAL_ALIGNMENT_RIGHT))
	K.scroll_marks(self, LEFT_W - 14, 128, H - 14, start, 3, cands.size())
	_build_stats(m, sl_id, cands)


func _build_stats(m: Dictionary, sl: String, cands: Array) -> void:
	var dx := LEFT_W + 8
	var dw := W - dx
	add(K.box(Rect2(dx, 24, dw, H - 24)))
	var cur := Stats.get_stats(m)
	var nxt := cur
	var reason := ""
	var title := I18n.t("equip_stats")
	if level == "pick" and not cands.is_empty():
		var c: Dictionary = cands[pick]
		if c.get("unequip"):
			nxt = K.preview_equip(m, sl, null)
			title = I18n.t("equip_unequip")
		else:
			nxt = K.preview_equip(m, sl, c["id"])
			title = Db.item_name(str(c["id"]))
			if not c["ok"]:
				reason = str(c["reason"])
	if reason != "":
		add(K.rect(Rect2(dx + 2, 26, dw - 4, 16), Color(0.35, 0.08, 0.1, 0.9)))
		add(K.lbl(reason, UiKit.BAD, Vector2(dx + 8, 26), dw - 16))
	else:
		add(K.lbl(title, UiKit.GOLD, Vector2(dx + 8, 26), dw - 16))
	for i in K.STAT_ORDER.size():
		var k: String = K.STAT_ORDER[i]
		var y := 44 + i * 16
		add(K.lbl(K.stat_abbr(k), UiKit.stat_color(k), Vector2(dx + 8, y), 40))
		add(K.lbl(K.fmt_stat(k, cur[k]), UiKit.TEXT, Vector2(dx + 48, y), 44, HORIZONTAL_ALIGNMENT_RIGHT))
		var d := float(nxt[k]) - float(cur[k])
		if level == "pick":
			add(K.lbl("→", UiKit.TEXT_DIM, Vector2(dx + 100, y)))
			add(K.lbl(K.fmt_stat(k, nxt[k]), K.diff_color(d) if reason == "" else UiKit.TEXT_DISABLED, Vector2(dx + 112, y), 44, HORIZONTAL_ALIGNMENT_RIGHT))
			if absf(d) > 0.001:
				add(K.lbl(K.fmt_diff(k, d), K.diff_color(d), Vector2(dx + 160, y), dw - 168, HORIZONTAL_ALIGNMENT_RIGHT))


func handle(ev: InputEvent) -> bool:
	var ids := K.member_ids()
	var id := member_id()
	if id == "":
		return false
	var m := Party.member(id)
	if level == "slots":
		if K.pressed(ev, "move_left", true):
			mi = posmod(mi - 1, ids.size())
			Sfx.play("cursor")
		elif K.pressed(ev, "move_right", true):
			mi = posmod(mi + 1, ids.size())
			Sfx.play("cursor")
		elif K.pressed(ev, "move_up", true):
			slot = posmod(slot - 1, Stats.SLOTS.size())
			pick = 0
			Sfx.play("cursor")
		elif K.pressed(ev, "move_down", true):
			slot = posmod(slot + 1, Stats.SLOTS.size())
			pick = 0
			Sfx.play("cursor")
		elif K.pressed(ev, "confirm"):
			if Party.is_guest(id):
				Sfx.play("error")
				toast(I18n.t("guest_no_equip", {"name": Db.char_name(id)}), false)
			elif candidates(m, Stats.SLOTS[slot]).is_empty():
				Sfx.play("error")
				toast(I18n.t("equip_no_items"), false)
			else:
				Sfx.play("confirm")
				level = "pick"
				pick = 0
		else:
			return false
		refresh()
		return true
	var cands := candidates(m, Stats.SLOTS[slot])
	if K.pressed(ev, "move_up", true):
		pick = posmod(pick - 1, maxi(1, cands.size()))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		pick = posmod(pick + 1, maxi(1, cands.size()))
		Sfx.play("cursor")
	elif K.pressed(ev, "cancel"):
		Sfx.play("cancel")
		level = "slots"
	elif K.pressed(ev, "confirm"):
		if cands.is_empty():
			level = "slots"
		else:
			var c: Dictionary = cands[pick]
			if c.get("unequip"):
				var r := Inventory.unequip(id, Stats.SLOTS[slot])
				if r.get("ok"):
					Sfx.play("confirm")
					toast(I18n.t("equip_removed", {"name": Db.char_name(id), "item": Db.item_name(str(r.get("item", "")))}))
				level = "slots"
			elif not c["ok"]:
				Sfx.play("error")
				toast(str(c["reason"]), false)
			else:
				var r2 := Inventory.equip(id, str(c["id"]))
				if r2.get("ok"):
					Sfx.play("confirm")
					toast(I18n.t("equip_done", {"name": Db.char_name(id), "item": Db.item_name(str(c["id"]))}))
					level = "slots"
				else:
					Sfx.play("error")
					toast(str(r2.get("reason", I18n.t("equip_cannot"))), false)
	else:
		return false
	refresh()
	return true


func highlight_member() -> String:
	return member_id()


func leave() -> void:
	level = "slots"
	super.leave()


func hints() -> Array:
	if level == "pick":
		return [["↑↓", I18n.t("hint_select")], ["Z", I18n.t("hint_equip")], ["X", I18n.t("ui_back")]]
	return [["←→", I18n.t("hint_member")], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("hint_change")], ["X", I18n.t("ui_back")]]
