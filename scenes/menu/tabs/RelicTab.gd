extends "res://scenes/menu/tabs/TabBase.gd"

const LEFT_W := 196.0

var mi := 0
var slot := 0
var mode := "slots"
var pick := 0


func member_id() -> String:
	return ""


func slot_label(i: int) -> String:
	return I18n.t("relic_slot_main") if i == 0 else I18n.t("relic_slot_support")


func choices() -> Array:
	var out := [""]
	out.append_array(Progression.owned_relics())
	return out


func build() -> void:
	add(K.box(Rect2(0, 0, W, 20), K.SUB_BG, K.SUB_BORDER, 0))
	add(K.lbl(I18n.t("relic_title"), UiKit.GOLD, Vector2(8, 2), 200))
	var n := Progression.owned_relics().size()
	add(K.lbl(I18n.t("relic_owned", {"n": n}), UiKit.TEXT_DIM, Vector2(W - 168, 2), 160, HORIZONTAL_ALIGNMENT_RIGHT))
	add(K.box(Rect2(0, 24, LEFT_W, H - 24)))
	for i in 3:
		var y := 30 + i * 42
		var sel := i == slot
		add(K.box(Rect2(6, y, LEFT_W - 12, 36), UiKit.SELECT if sel and mode == "slots" and focused else K.SUB_BG, UiKit.GOLD if sel else K.SUB_BORDER, 0))
		add(K.lbl("%s · %d%%" % [slot_label(i), 100 if i == 0 else 50], UiKit.GOLD_DIM if i == 0 else UiKit.TEXT_DIM, Vector2(12, y + 2), LEFT_W - 24))
		var rid := Progression.slot_relic(i)
		if rid != "" and Inventory.count(rid) > 0:
			var ic := K.icon(K.item_icon(rid), 16)
			ic.position = Vector2(12, y + 18)
			ic.size = Vector2(16, 16)
			add(ic)
			add(K.lbl(Db.item_name(rid), Db.tier_color(str(Db.item(rid).get("tier", "common"))), Vector2(32, y + 18), LEFT_W - 44))
		else:
			add(K.lbl(I18n.t("relic_empty"), UiKit.TEXT_DISABLED, Vector2(32, y + 18), LEFT_W - 44))
	add(K.para(I18n.t("relic_hint"), Vector2(8, 158), LEFT_W - 16, UiKit.TEXT_DISABLED, 2))
	var dx := LEFT_W + 8
	var dw := W - dx
	add(K.box(Rect2(dx, 24, dw, H - 24)))
	if mode == "pick":
		var list := choices()
		pick = clampi(pick, 0, list.size() - 1)
		var start := K.window_start(pick, list.size(), 5)
		for r in mini(5, list.size() - start):
			var i := start + r
			var id := str(list[i])
			var y := 28 + r * K.ROW
			add(K.row_bg(Rect2(dx + 2, y, dw - 4, K.ROW), i == pick, focused))
			if id == "":
				add(K.lbl(I18n.t("relic_remove"), UiKit.TEXT_DIM, Vector2(dx + 8, y + 1), dw - 16))
				continue
			var where := -1
			for s in 3:
				if Progression.slot_relic(s) == id:
					where = s
			add(K.lbl(Db.item_name(id), Db.tier_color(str(Db.item(id).get("tier", "common"))), Vector2(dx + 8, y + 1), dw - 70))
			if where >= 0:
				add(K.lbl(I18n.t("relic_in_use"), UiKit.GOLD_DIM, Vector2(dx + dw - 64, y + 1), 56, HORIZONTAL_ALIGNMENT_RIGHT))
		K.scroll_marks(self, dx + dw - 12, 24, 28 + 5 * K.ROW, start, 5, list.size())
		var cur := str(list[pick])
		_detail(dx, dw, cur, 1.0 if slot == 0 else 0.5, 28 + 5 * K.ROW + 4)
	else:
		_detail(dx, dw, Progression.slot_relic(slot), 1.0 if slot == 0 else 0.5, 28)


func _detail(dx: float, dw: float, rid: String, scale: float, top: float) -> void:
	var y := top
	if rid == "" or not Progression.is_relic(rid):
		add(K.para(I18n.t("relic_none_desc"), Vector2(dx + 8, y), dw - 16, UiKit.TEXT_DISABLED, 4))
		return
	add(K.lbl(Db.item_name(rid), UiKit.GOLD, Vector2(dx + 8, y), dw - 16))
	y += K.LINE
	for l in Progression.relic_effect_lines(rid, scale):
		add(K.lbl("+ " + str(l), UiKit.GOOD, Vector2(dx + 8, y), dw - 16))
		y += K.LINE
	var lines := maxi(1, int((H - 4 - y) / K.LINE))
	add(K.para(I18n.tr_obj(Db.item(rid).get("desc", "")), Vector2(dx + 8, y + 2), dw - 16, UiKit.TEXT_DIM, lines))


func handle(ev: InputEvent) -> bool:
	if mode == "slots":
		if K.pressed(ev, "move_up", true):
			slot = posmod(slot - 1, 3)
			Sfx.play("cursor")
		elif K.pressed(ev, "move_down", true):
			slot = posmod(slot + 1, 3)
			Sfx.play("cursor")
		elif K.pressed(ev, "confirm"):
			if Progression.owned_relics().is_empty():
				Sfx.play("error")
				toast(I18n.t("relic_none_owned"), false)
				return true
			Sfx.play("confirm")
			mode = "pick"
			pick = maxi(0, choices().find(Progression.slot_relic(slot)))
		else:
			return false
		refresh()
		return true
	var list := choices()
	if K.pressed(ev, "move_up", true):
		pick = posmod(pick - 1, list.size())
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		pick = posmod(pick + 1, list.size())
		Sfx.play("cursor")
	elif K.pressed(ev, "confirm"):
		var id := str(list[clampi(pick, 0, list.size() - 1)])
		if Progression.set_relic(slot, id):
			Sfx.play("buff" if id != "" else "cancel")
			if id != "":
				toast(I18n.t("relic_equipped", {"item": Db.item_name(id)}))
			Game.party_changed.emit()
		mode = "slots"
	elif K.pressed(ev, "cancel"):
		Sfx.play("cancel")
		mode = "slots"
	else:
		return false
	refresh()
	return true


func leave() -> void:
	mode = "slots"
	super.leave()


func hints() -> Array:
	if mode == "pick":
		return [["↑↓", I18n.t("hint_select")], ["Z", I18n.t("relic_put")], ["X", I18n.t("ui_cancel")]]
	return [["↑↓", I18n.t("hint_select")], ["Z", I18n.t("relic_change")], ["X", I18n.t("ui_back")]]
