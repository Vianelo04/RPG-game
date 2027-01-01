extends "res://scenes/menu/tabs/TabBase.gd"

const CATS := [
	{"id": "cura", "key": "icat_cura", "icon": "potion"},
	{"id": "batalha", "key": "icat_batalha", "icon": "bomb"},
	{"id": "exploracao", "key": "icat_exploracao", "icon": "feather"},
	{"id": "bonus", "key": "icat_bonus", "icon": "star"},
	{"id": "equipamento", "key": "icat_equipamento", "icon": "sword"},
	{"id": "chave", "key": "icat_chave", "icon": "key"},
]
const SUBS := [
	{"id": "", "key": "menu_filter_all", "icon": "equip"},
	{"id": "weapon", "key": "slot_weapon", "icon": "sword"},
	{"id": "armor", "key": "slot_armor", "icon": "armor"},
	{"id": "clothes", "key": "slot_clothes", "icon": "robe"},
	{"id": "griffin", "key": "slot_griffin", "icon": "griffin"},
	{"id": "accessory", "key": "slot_accessory", "icon": "ring"},
]
const EQUIP_KINDS := ["weapon", "armor", "clothes", "griffin", "accessory"]
const LIST_W := 216.0
const ROW_SORT := -1
const ROW_SUB := -2

var cat := 0
var sub := 0
var index := 0
var mode := "list"
var target := 0


func cat_id() -> String:
	return str(CATS[cat]["id"])


func is_equip() -> bool:
	return cat_id() == "equipamento"


func set_category(id: String) -> void:
	for i in CATS.size():
		if str(CATS[i]["id"]) == id:
			cat = i
	index = 0
	sub = 0


func visible_rows() -> int:
	return 8 if is_equip() else 9


func entries() -> Array:
	var sid := str(SUBS[sub]["id"]) if is_equip() else ""
	return Inventory.sorted(Inventory.by_category(cat_id(), sid))


func targets() -> Array:
	return Party.active()


func sort_label() -> String:
	return "⇅ %s" % I18n.t("sort_" + Inventory.sort_mode())


func build() -> void:
	var dots := []
	for c in CATS:
		dots.append(not Game.state.is_empty() and Inventory.new_count(str(c["id"])) > 0)
	K.pills(self, Vector2(0, 0), CATS, cat, focused and mode == "list" and index >= 0, dots)
	var sl := sort_label()
	var sw := K.text_width(sl) + 16
	var ssel := focused and mode == "list" and index == ROW_SORT
	add(K.box(Rect2(W - sw, 0, sw, 18), UiKit.SELECT if ssel else K.SUB_BG, UiKit.GOLD if ssel else K.SUB_BORDER, 0))
	add(K.lbl(sl, UiKit.GOLD if ssel else UiKit.TEXT_DIM, Vector2(W - sw, 1), sw, HORIZONTAL_ALIGNMENT_CENTER))
	var list := entries()
	if index >= 0:
		index = clampi(index, 0, maxi(0, list.size() - 1))
	add(K.box(Rect2(0, 24, LIST_W, H - 24)))
	var top := 28.0
	if is_equip():
		var rsel := focused and mode == "list" and index == ROW_SUB
		add(K.row_bg(Rect2(2, 27, LIST_W - 4, 20), rsel, true))
		K.pills(self, Vector2(6, 28), SUBS, sub, rsel or (focused and mode == "list"), [], false)
		add(K.rect(Rect2(6, 48, LIST_W - 12, 1), K.SUB_BORDER))
		top = 50.0
	var vis := visible_rows()
	if list.is_empty():
		add(K.lbl(I18n.t("menu_no_items"), UiKit.TEXT_DISABLED, Vector2(0, 100), LIST_W, HORIZONTAL_ALIGNMENT_CENTER))
	var start := K.window_start(maxi(0, index), list.size(), vis)
	for r in mini(vis, list.size() - start):
		var i := start + r
		var e: Dictionary = list[i]
		var id := str(e["id"])
		var y := top + r * K.ROW
		var sel := i == index
		add(K.row_bg(Rect2(2, y, LIST_W - 4, K.ROW), sel, focused and mode == "list"))
		var ic := K.icon(str(e["item"].get("icon", "potion")))
		ic.position = Vector2(10, y + 1)
		ic.size = Vector2(16, 16)
		add(ic)
		var col := UiKit.tier_color(str(e["item"].get("tier", "common")))
		var nw := LIST_W - 70
		if Inventory.is_new(id):
			add(K.box(Rect2(2, y + 6, 6, 6), UiKit.GOOD, Color("#1f4a2a"), 0))
		add(K.lbl(Db.item_name(id), col, Vector2(30, y + 1), nw - 2))
		add(K.lbl("x%d" % int(e["count"]), UiKit.TEXT_DIM, Vector2(LIST_W - 44, y + 1), 36, HORIZONTAL_ALIGNMENT_RIGHT))
	K.scroll_marks(self, LIST_W - 14, top - 4, H - 16, start, vis, list.size())
	var dx := LIST_W + 8
	var dw := W - dx
	add(K.box(Rect2(dx, 24, dw, H - 24)))
	if index < 0:
		_build_toolbar_help(dx, dw)
		return
	if list.is_empty():
		return
	var cur: Dictionary = list[index]
	var it: Dictionary = cur["item"]
	if focused and mode == "list":
		Inventory.mark_seen(str(cur["id"]))
	if mode == "target":
		_build_target(dx, dw, cur)
		return
	var tier := str(it.get("tier", "common"))
	var fr := DsKit.illus_frame(Illus.item(str(cur["id"])), UiKit.tier_color(tier).darkened(0.3), 64)
	fr.position = Vector2(dx + 6, 29)
	add(fr)
	var rx := dx + 78
	var rw := dw - 84
	var nm := K.para(Db.item_name(str(cur["id"])), Vector2(rx, 28), rw, UiKit.tier_color(tier), 2)
	add(nm)
	var kind := str(it.get("kind", ""))
	var kind_txt := I18n.t("slot_" + kind) if EQUIP_KINDS.has(kind) else I18n.t("icat_" + Inventory.category_of(it))
	var ry := 28.0 + nm.size.y
	add(K.lbl(Db.tier_name(tier), UiKit.TEXT_DIM, Vector2(rx, ry), rw))
	ry += K.LINE
	add(K.lbl(kind_txt, UiKit.TEXT_DIM, Vector2(rx, ry), rw))
	ry += K.LINE
	var effs: Array = K.item_effect_lines(it)
	var ei := 0
	while ei < effs.size() and ry + K.LINE <= 98.0:
		add(K.lbl(str(effs[ei]), UiKit.GOOD, Vector2(rx, ry), rw))
		ry += K.LINE
		ei += 1
	var y := 102.0
	var rest := effs.size() - ei
	var room := int((H - 22 - y) / K.LINE) - rest
	var desc := K.para(I18n.tr_obj(it.get("desc", "")), Vector2(dx + 8, y), dw - 16, UiKit.TEXT, maxi(1, mini(4, room)))
	add(desc)
	y += desc.size.y + 2
	for k in range(ei, effs.size()):
		if y + K.LINE > H - 20:
			break
		add(K.lbl(str(effs[k]), UiKit.GOOD, Vector2(dx + 8, y), dw - 16))
		y += K.LINE
	var foot := H - 20
	if kind == "consumable":
		var use := str(it.get("use", "battle"))
		var ok := use == "field" or use == "both"
		add(K.lbl(I18n.t("use_" + use) if I18n.has("use_" + use) else use, UiKit.TEXT_DIM if ok else UiKit.TEXT_DISABLED, Vector2(dx + 8, foot), dw - 16))
	elif EQUIP_KINDS.has(kind):
		add(K.lbl(I18n.t("item_equip_where"), UiKit.TEXT_DIM, Vector2(dx + 8, foot), dw - 16))


func _build_toolbar_help(dx: float, dw: float) -> void:
	if index == ROW_SORT:
		add(K.lbl(I18n.t("sort_label"), UiKit.GOLD, Vector2(dx + 8, 30), dw - 16))
		for i in Inventory.SORTS.size():
			var m := str(Inventory.SORTS[i])
			var on := m == Inventory.sort_mode()
			add(K.row_bg(Rect2(dx + 4, 50 + i * K.ROW, dw - 8, K.ROW), on, true))
			add(K.lbl(I18n.t("sort_" + m), UiKit.GOLD if on else UiKit.TEXT, Vector2(dx + 12, 51 + i * K.ROW), dw - 24))
		add(K.para(I18n.t("sort_help"), Vector2(dx + 8, 130), dw - 16, UiKit.TEXT_DIM, 4))
	else:
		add(K.lbl(I18n.t("icat_equipamento"), UiKit.GOLD, Vector2(dx + 8, 30), dw - 16))
		for i in SUBS.size():
			var on := i == sub
			var n := Inventory.by_category("equipamento", str(SUBS[i]["id"])).size()
			add(K.row_bg(Rect2(dx + 4, 50 + i * K.ROW, dw - 8, K.ROW), on, true))
			var ic := K.icon(str(SUBS[i]["icon"]))
			ic.position = Vector2(dx + 10, 51 + i * K.ROW)
			ic.size = Vector2(16, 16)
			add(ic)
			add(K.lbl(I18n.t(str(SUBS[i]["key"])), UiKit.GOLD if on else UiKit.TEXT, Vector2(dx + 30, 51 + i * K.ROW), dw - 80))
			add(K.lbl(str(n), UiKit.TEXT_DIM, Vector2(dx + dw - 48, 51 + i * K.ROW), 40, HORIZONTAL_ALIGNMENT_RIGHT))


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
	var rows := []
	rows.append(ROW_SORT)
	if is_equip():
		rows.append(ROW_SUB)
	for i in list.size():
		rows.append(i)
	var pos := maxi(0, rows.find(index))
	if K.pressed(ev, "move_up", true):
		index = rows[posmod(pos - 1, rows.size())]
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		index = rows[posmod(pos + 1, rows.size())]
		Sfx.play("cursor")
	elif index == ROW_SORT and (K.pressed(ev, "move_left", true) or K.pressed(ev, "move_right", true) or K.pressed(ev, "confirm")):
		var d := -1 if K.pressed(ev, "move_left", true) else 1
		var si := Inventory.SORTS.find(Inventory.sort_mode())
		Inventory.set_sort_mode(str(Inventory.SORTS[posmod(si + d, Inventory.SORTS.size())]))
		Sfx.play("cursor")
	elif index == ROW_SUB and (K.pressed(ev, "move_left", true) or K.pressed(ev, "move_right", true) or K.pressed(ev, "confirm")):
		var d2 := -1 if K.pressed(ev, "move_left", true) else 1
		sub = posmod(sub + d2, SUBS.size())
		Sfx.play("cursor")
	elif K.pressed(ev, "move_left", true):
		cat = posmod(cat - 1, CATS.size())
		index = 0
		sub = 0
		Sfx.play("cursor")
	elif K.pressed(ev, "move_right", true):
		cat = posmod(cat + 1, CATS.size())
		index = 0
		sub = 0
		Sfx.play("cursor")
	elif K.pressed(ev, "confirm"):
		if list.is_empty() or index < 0:
			Sfx.play("error")
			return true
		var it: Dictionary = list[index]["item"]
		var field_ok: bool = it.get("kind") == "consumable" and (it.get("use") == "field" or it.get("use") == "both") and it.get("target") != "enemy" and it.get("target") != "allEnemies"
		if not field_ok:
			Sfx.play("error")
			toast(I18n.t("relic_use_hint") if str(it.get("kind", "")) == "relic" else I18n.t("menu_cannot_use_here"), false)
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
	if index < 0:
		mode = "list"
		return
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
	if index == ROW_SORT:
		return [["←→", I18n.t("sort_label")], ["↑↓", I18n.t("hint_select")], ["X", I18n.t("ui_back")]]
	if index == ROW_SUB:
		return [["←→", I18n.t("hint_category")], ["↑↓", I18n.t("hint_select")], ["X", I18n.t("ui_back")]]
	return [["←→", I18n.t("hint_category")], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("menu_use")], ["X", I18n.t("ui_back")]]
