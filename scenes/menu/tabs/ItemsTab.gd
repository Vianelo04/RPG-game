extends "res://scenes/menu/tabs/TabBase.gd"

const EQUIP_KINDS := ["weapon", "armor", "clothes", "griffin", "accessory"]
const VISIBLE := 9
const LIST_W := 216.0

var cat := 0
var index := 0
var mode := "list"
var target := 0


func cats() -> Array:
	return [
		{"label": I18n.t("menu_filter_all"), "fn": func(_it, _id): return true},
		{"label": I18n.t("kind_consumable"), "fn": func(it, _id): return it.get("kind") == "consumable"},
		{"label": I18n.t("menu_equip"), "fn": func(it, _id): return EQUIP_KINDS.has(str(it.get("kind", "")))},
		{"label": I18n.t("kind_key"), "fn": func(it, _id): return it.get("kind") == "key"},
	]


func entries() -> Array:
	return Inventory.list(cats()[cat]["fn"])


func targets() -> Array:
	return Party.active()


func build() -> void:
	var cs := cats()
	var x := 0.0
	for i in cs.size():
		var w := K.text_width(str(cs[i]["label"])) + 16
		var sel := i == cat
		add(K.box(Rect2(x, 0, w, 20), UiKit.SELECT if sel else K.SUB_BG, UiKit.GOLD if sel else K.SUB_BORDER, 0))
		add(K.lbl(str(cs[i]["label"]), UiKit.GOLD if sel else UiKit.TEXT_DIM, Vector2(x, 2), w, HORIZONTAL_ALIGNMENT_CENTER))
		x += w + 4
	var list := entries()
	index = clampi(index, 0, maxi(0, list.size() - 1))
	add(K.box(Rect2(0, 24, LIST_W, H - 24)))
	if list.is_empty():
		add(K.lbl(I18n.t("menu_no_items"), UiKit.TEXT_DISABLED, Vector2(0, 90), LIST_W, HORIZONTAL_ALIGNMENT_CENTER))
	var start := K.window_start(index, list.size(), VISIBLE)
	for r in mini(VISIBLE, list.size() - start):
		var i := start + r
		var e: Dictionary = list[i]
		var y := 28 + r * K.ROW
		var sel := i == index
		add(K.row_bg(Rect2(2, y, LIST_W - 4, K.ROW), sel, focused and mode == "list"))
		var ic := K.icon(str(e["item"].get("icon", "potion")))
		ic.position = Vector2(8, y + 1)
		ic.size = Vector2(16, 16)
		add(ic)
		var col := UiKit.tier_color(str(e["item"].get("tier", "common")))
		add(K.lbl(Db.item_name(str(e["id"])), col, Vector2(28, y + 1), LIST_W - 70))
		add(K.lbl("x%d" % int(e["count"]), UiKit.TEXT_DIM, Vector2(LIST_W - 44, y + 1), 36, HORIZONTAL_ALIGNMENT_RIGHT))
	K.scroll_marks(self, LIST_W - 14, 24, H - 16, start, VISIBLE, list.size())
	var dx := LIST_W + 8
	var dw := W - dx
	add(K.box(Rect2(dx, 24, dw, H - 24)))
	if list.is_empty():
		return
	var cur: Dictionary = list[index]
	var it: Dictionary = cur["item"]
	if mode == "target":
		_build_target(dx, dw, cur)
		return
	var big := K.icon(str(it.get("icon", "potion")), 32)
	big.position = Vector2(dx + 8, 32)
	big.size = Vector2(32, 32)
	add(big)
	add(K.lbl(Db.item_name(str(cur["id"])), UiKit.tier_color(str(it.get("tier", "common"))), Vector2(dx + 48, 32), dw - 56))
	var kind := str(it.get("kind", ""))
	var sub := "%s · %s" % [Db.tier_name(str(it.get("tier", "common"))), I18n.t("kind_" + kind) if I18n.has("kind_" + kind) else kind]
	add(K.lbl(sub, UiKit.TEXT_DIM, Vector2(dx + 48, 48), dw - 56))
	var y := 70.0
	var desc := K.para(I18n.tr_obj(it.get("desc", "")), Vector2(dx + 8, y), dw - 16, UiKit.TEXT, 3)
	add(desc)
	y += desc.size.y + 4
	for line in K.item_effect_lines(it):
		add(K.lbl(str(line), UiKit.GOOD, Vector2(dx + 8, y), dw - 16))
		y += K.LINE
	var foot := H - 20
	if kind == "consumable":
		var use := str(it.get("use", "battle"))
		var ok := use == "field" or use == "both"
		add(K.lbl(I18n.t("use_" + use) if I18n.has("use_" + use) else use, UiKit.TEXT_DIM if ok else UiKit.TEXT_DISABLED, Vector2(dx + 8, foot), dw - 16))
	elif EQUIP_KINDS.has(kind):
		add(K.lbl(I18n.t("slot_" + kind), UiKit.TEXT_DIM, Vector2(dx + 8, foot), dw - 16))


func _build_target(dx: float, dw: float, cur: Dictionary) -> void:
	add(K.lbl(I18n.t("menu_use_on"), UiKit.GOLD, Vector2(dx + 8, 30), dw - 16))
	add(K.lbl("%s  x%d" % [Db.item_name(str(cur["id"])), int(cur["count"])], UiKit.tier_color(str(cur["item"].get("tier", "common"))), Vector2(dx + 8, 46), dw - 16))
	var ts := targets()
	target = clampi(target, 0, maxi(0, ts.size() - 1))
	var all_t: bool = cur["item"].get("target") == "party" or cur["item"].get("target") == "allAllies"
	for i in ts.size():
		var m: Dictionary = ts[i]
		var s := Stats.get_stats(m)
		var y := 68 + i * 32
		add(K.row_bg(Rect2(dx + 4, y, dw - 8, 30), all_t or i == target, true))
		var f := K.face(str(m["id"]), 24)
		f.position = Vector2(dx + 10, y + 2)
		add(f)
		add(K.lbl(Db.char_name(str(m["id"])), UiKit.TEXT, Vector2(dx + 42, y - 1), 80))
		add(K.lbl("%d/%d" % [int(m.get("hp", 0)), int(s["hp"])], UiKit.HP, Vector2(dx + 124, y - 1), dw - 132, HORIZONTAL_ALIGNMENT_RIGHT))
		var b := UiKit.bar("hp", float(m.get("hp", 0)), float(s["hp"]), int(dw - 52), 4)
		b.position = Vector2(dx + 42, y + 16)
		add(b)
		var b2 := UiKit.bar("mp", float(m.get("mp", 0)), float(s["mp"]), int(dw - 52), 4)
		b2.position = Vector2(dx + 42, y + 22)
		add(b2)


func handle(ev: InputEvent) -> bool:
	var list := entries()
	if mode == "target":
		var ts := targets()
		if K.pressed(ev, "move_up", true) or K.pressed(ev, "move_left", true):
			target = posmod(target - 1, maxi(1, ts.size()))
			Sfx.play("cursor")
		elif K.pressed(ev, "move_down", true) or K.pressed(ev, "move_right", true):
			target = posmod(target + 1, maxi(1, ts.size()))
			Sfx.play("cursor")
		elif K.pressed(ev, "confirm"):
			_use(list)
		elif K.pressed(ev, "cancel"):
			Sfx.play("cancel")
			mode = "list"
		else:
			return false
		refresh()
		return true
	if K.pressed(ev, "move_left", true):
		cat = posmod(cat - 1, cats().size())
		index = 0
		Sfx.play("cursor")
	elif K.pressed(ev, "move_right", true):
		cat = posmod(cat + 1, cats().size())
		index = 0
		Sfx.play("cursor")
	elif K.pressed(ev, "move_up", true):
		if list.size() > 0:
			index = posmod(index - 1, list.size())
			Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		if list.size() > 0:
			index = posmod(index + 1, list.size())
			Sfx.play("cursor")
	elif K.pressed(ev, "confirm"):
		if list.is_empty():
			Sfx.play("error")
			return true
		var it: Dictionary = list[index]["item"]
		var field_ok: bool = it.get("kind") == "consumable" and (it.get("use") == "field" or it.get("use") == "both") and it.get("target") != "enemy" and it.get("target") != "allEnemies"
		if not field_ok:
			Sfx.play("error")
			toast(I18n.t("menu_cannot_use_here"), false)
			return true
		Sfx.play("confirm")
		var eff = it.get("effect", {})
		if eff is Dictionary and (eff.get("fastTravel") or eff.has("repel")):
			_use(list)
		else:
			mode = "target"
			target = 0
	else:
		return false
	refresh()
	return true


func _use(list: Array) -> void:
	if list.is_empty():
		mode = "list"
		return
	var e: Dictionary = list[clampi(index, 0, list.size() - 1)]
	var ts := targets()
	var ids := []
	if not ts.is_empty():
		ids = [str(ts[clampi(target, 0, ts.size() - 1)]["id"])]
	var r := Inventory.use_field(str(e["id"]), ids)
	if r.get("ok"):
		var eff = e["item"].get("effect", {})
		Sfx.play("heal" if eff is Dictionary and (eff.has("heal") or eff.has("healPct") or eff.has("revive")) else "confirm")
		toast(str(r.get("msg", I18n.t("menu_item_used", {"item": Db.item_name(str(e["id"]))}))), true)
		if str(r.get("action", "")) == "fastTravel":
			menu.close()
			return
	else:
		Sfx.play("error")
		toast(str(r.get("msg", I18n.t("menu_no_effect"))), false)
	if Inventory.count(str(e["id"])) <= 0:
		mode = "list"


func highlight_member() -> String:
	if mode == "target":
		var ts := targets()
		if not ts.is_empty():
			return str(ts[clampi(target, 0, ts.size() - 1)]["id"])
	return ""


func leave() -> void:
	mode = "list"
	super.leave()


func hints() -> Array:
	if mode == "target":
		return [["↑↓", I18n.t("hint_select")], ["Z", I18n.t("menu_use")], ["X", I18n.t("ui_back")]]
	return [["←→", I18n.t("hint_category")], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("menu_use")], ["X", I18n.t("ui_back")]]
