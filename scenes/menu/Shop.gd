extends Control

signal closed

const K := preload("res://scenes/menu/MenuKit.gd")
const MAX_STACK := 99
const EQUIP_KINDS := ["weapon", "armor", "clothes", "griffin", "accessory"]
const HEAD := Rect2(8, 8, 624, 32)
const KEEP := Rect2(8, 48, 152, 272)
const LIST := Rect2(168, 48, 232, 272)
const DETAIL := Rect2(408, 48, 224, 272)
const BOTTOM := Rect2(8, 328, 624, 24)
const VISIBLE := 14

var shop_id := ""
var shop: Dictionary = {}
var tab := 0
var index := [0, 0]
var qty: Dictionary = {}
var bubble := ""
var bubble_color := UiKit.TEXT
var closing := false
var _layer: Control


func setup(params: Dictionary) -> void:
	for k in ["shop", "id", "shop_id", "shopId"]:
		if params.has(k):
			shop_id = str(params[k])
			break


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_STOP
	theme = UiKit.make_theme()
	shop = Db.shops.get(shop_id, {})
	add_child(DsKit.backdrop())
	_layer = Control.new()
	_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(_layer)
	add_child(_layer)
	bubble = I18n.tr_obj(shop.get("greeting", "")) if shop.has("greeting") else I18n.t("shop_welcome")
	I18n.language_changed.connect(_on_lang)
	Game.gold_changed.connect(_on_gold)
	refresh()
	modulate.a = 0.0
	var tw := create_tween()
	tw.set_ignore_time_scale(true)
	tw.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
	tw.tween_property(self, "modulate:a", 1.0, 0.12)
	Sfx.play("open")
	Tutorial.trigger("shop")


func _exit_tree() -> void:
	K.clear_cache()
	if I18n.language_changed.is_connected(_on_lang):
		I18n.language_changed.disconnect(_on_lang)
	if Game.gold_changed.is_connected(_on_gold):
		Game.gold_changed.disconnect(_on_gold)


func _on_lang() -> void:
	if is_inside_tree():
		bubble = I18n.tr_obj(shop.get("greeting", "")) if shop.has("greeting") else I18n.t("shop_welcome")
		bubble_color = UiKit.TEXT
		refresh()


func _on_gold(_g: int) -> void:
	if is_inside_tree() and not closing:
		refresh()


func keeper() -> String:
	return str(shop.get("keeper", ""))


func buy_price(it: Dictionary) -> int:
	var rate := Stats.num(shop.get("buyRate"), 1.0)
	return maxi(1, int(round(Stats.num(it.get("price"), 0.0) * rate)))


func sell_price(it: Dictionary) -> int:
	if it.is_empty() or it.get("kind") == "key" or Stats.num(it.get("price"), 0.0) <= 0.0:
		return 0
	if not shop.has("sellRate") and it.has("sell"):
		return int(it["sell"])
	return maxi(1, int(floor(Stats.num(it.get("price"), 0.0) * Stats.num(shop.get("sellRate"), 0.5))))


func buy_list() -> Array:
	var out := []
	for id in shop.get("items", []) + Sides.shop_extra(shop_id):
		var it: Dictionary = Db.items.get(str(id), {})
		if it.is_empty():
			continue
		if buy_left(str(id)) == 0:
			continue
		out.append({"id": str(id), "item": it, "price": buy_price(it), "count": Inventory.count(str(id))})
	return out


func buy_left(id: String) -> int:
	var lim := int(Db.items.get(id, {}).get("buyLimit", -1))
	if lim < 0:
		return -1
	var bought: Dictionary = Game.state.get("shopBought", {})
	return maxi(0, lim - int(bought.get(id, 0)))


func sell_list() -> Array:
	var out := []
	for e in Inventory.list(func(it, _id): return not bool(it.get("legend", false))):
		out.append({"id": str(e["id"]), "item": e["item"], "price": sell_price(e["item"]), "count": int(e["count"])})
	return out


func current_list() -> Array:
	return buy_list() if tab == 0 else sell_list()


func _add(n: Node) -> Node:
	_layer.add_child(n)
	return n


func refresh() -> void:
	UiKit.clear(_layer)
	var list := current_list()
	index[tab] = clampi(index[tab], 0, maxi(0, list.size() - 1))
	_build_head()
	_build_keeper()
	_build_list(list)
	_build_detail(list)
	_build_bottom()
	if not qty.is_empty():
		_build_qty()


func _build_head() -> void:
	_add(DsKit.window_at(HEAD))
	var ic := K.icon("coin")
	ic.position = HEAD.position + Vector2(10, 8)
	ic.size = Vector2(16, 16)
	_add(ic)
	_add(K.lbl(I18n.tr_obj(shop.get("name", I18n.t("shop_title"))), UiKit.GOLD, HEAD.position + Vector2(32, 8), 340))
	var labels := [I18n.t("shop_buy"), I18n.t("shop_sell")]
	var x := HEAD.end.x - 8
	for i in range(labels.size() - 1, -1, -1):
		var w := K.text_width(str(labels[i])) + 24
		x -= w
		var sel := i == tab
		_add(K.box(Rect2(x, HEAD.position.y + 6, w, 20), UiKit.SELECT if sel else K.SUB_BG, UiKit.GOLD if sel else K.SUB_BORDER, 0))
		_add(K.lbl(str(labels[i]), UiKit.GOLD if sel else UiKit.TEXT_DIM, Vector2(x, HEAD.position.y + 8), w, HORIZONTAL_ALIGNMENT_CENTER))
		x -= 6


func _build_keeper() -> void:
	_add(DsKit.window_at(KEEP))
	var kid := keeper()
	var f := K.face(kid, 96, Db.char_color(kid) if kid != "" else UiKit.GOLD)
	f.position = KEEP.position + Vector2((KEEP.size.x - 98) / 2.0, 10)
	_add(f)
	_add(K.lbl(Db.char_name(kid) if kid != "" else I18n.t("shop_title"), UiKit.GOLD, KEEP.position + Vector2(4, 112), KEEP.size.x - 8, HORIZONTAL_ALIGNMENT_CENTER))
	var ttl := K.char_title(kid)
	var by := 152.0
	if ttl != "":
		var tl := K.wrap_text(ttl, KEEP.size.x - 8)
		for i in mini(2, tl.size()):
			_add(K.lbl(tl[i], UiKit.TEXT_DIM, KEEP.position + Vector2(4, 128 + i * 15), KEEP.size.x - 8, HORIZONTAL_ALIGNMENT_CENTER))
		if tl.size() > 1:
			by = 168.0
	var br := Rect2(KEEP.position.x + 8, KEEP.position.y + by, KEEP.size.x - 16, KEEP.size.y - by - 8)
	_add(K.box(br, Color("#f1e6c8"), UiKit.GOLD_DIM, 0))
	_add(K.rect(Rect2(br.position.x + br.size.x / 2 - 4, br.position.y - 4, 8, 4), Color("#f1e6c8")))
	_add(K.rect(Rect2(br.position.x + br.size.x / 2 - 2, br.position.y - 6, 4, 2), Color("#f1e6c8")))
	var col := K.INK if bubble_color == UiKit.TEXT else bubble_color.darkened(0.45)
	_add(K.para(bubble, br.position + Vector2(6, 4), br.size.x - 12, col, int((br.size.y - 8) / K.LINE)))


func _build_list(list: Array) -> void:
	_add(DsKit.window_at(LIST))
	var x := LIST.position.x + 8
	var w := LIST.size.x - 16
	if list.is_empty():
		_add(K.lbl(I18n.t("shop_nothing_to_sell") if tab == 1 else I18n.t("shop_out_of_stock"), UiKit.TEXT_DISABLED, Vector2(x, LIST.position.y + 120), w, HORIZONTAL_ALIGNMENT_CENTER))
		return
	var start := K.window_start(index[tab], list.size(), VISIBLE)
	for r in mini(VISIBLE, list.size() - start):
		var i := start + r
		var e: Dictionary = list[i]
		var y := LIST.position.y + 8 + r * K.ROW
		var sel: bool = i == index[tab]
		_add(K.row_bg(Rect2(x - 4, y, w + 8, K.ROW), sel, true))
		var it: Dictionary = e["item"]
		var ic := K.icon(str(it.get("icon", "potion")))
		ic.position = Vector2(x, y + 1)
		ic.size = Vector2(16, 16)
		_add(ic)
		var disabled := false
		if tab == 0:
			disabled = int(e["price"]) > Game.gold()
		else:
			disabled = int(e["price"]) <= 0
		var warn := tab == 0 and EQUIP_KINDS.has(str(it.get("kind", ""))) and not _anyone_can(str(e["id"]))
		var col := UiKit.tier_color(str(it.get("tier", "common")))
		if disabled:
			col = UiKit.TEXT_DISABLED
		var pr := str(e["price"]) if int(e["price"]) > 0 else "—"
		var pw := K.text_width(pr)
		_add(K.lbl(Db.item_name(str(e["id"])), col, Vector2(x + 20, y + 1), w - 30 - pw - (12 if warn else 0)))
		if warn:
			_add(K.lbl("!", UiKit.BAD, Vector2(x + w - pw - 16, y + 1)))
		_add(K.lbl(pr, UiKit.GOLD if not disabled else UiKit.TEXT_DISABLED, Vector2(x + w - pw, y + 1)))
	K.scroll_marks(_layer, LIST.end.x - 18, LIST.position.y + 2, LIST.end.y - 18, start, VISIBLE, list.size())


func _anyone_can(item_id: String) -> bool:
	for m in Party.all_members():
		if Stats.can_equip(m, item_id)["ok"]:
			return true
	return false


func _build_detail(list: Array) -> void:
	_add(DsKit.window_at(DETAIL))
	if list.is_empty():
		return
	var e: Dictionary = list[index[tab]]
	var it: Dictionary = e["item"]
	var x := DETAIL.position.x + 8
	var w := DETAIL.size.x - 16
	var y := DETAIL.position.y + 8
	var tier := str(it.get("tier", "common"))
	var fr := DsKit.illus_frame(Illus.item(str(e["id"])), UiKit.tier_color(tier).darkened(0.3), 64)
	fr.position = Vector2(x, y + 2)
	_add(fr)
	var rx := x + 76
	var rw := w - 76
	var nm := K.para(Db.item_name(str(e["id"])), Vector2(rx, y), rw, UiKit.tier_color(tier), 2)
	_add(nm)
	var ry := y + nm.size.y
	var kind := str(it.get("kind", ""))
	_add(K.lbl(Db.tier_name(tier), UiKit.TEXT_DIM, Vector2(rx, ry), rw))
	ry += K.LINE
	_add(K.lbl(I18n.t("kind_" + kind) if I18n.has("kind_" + kind) else kind, UiKit.TEXT_DIM, Vector2(rx, ry), rw))
	ry += K.LINE
	var owned := I18n.t("shop_owned", {"n": Inventory.count(str(e["id"]))})
	_add(K.lbl(owned, Color("#c8d8ff"), Vector2(rx, ry), rw))
	y += 76
	var d := K.para(I18n.tr_obj(it.get("desc", "")), Vector2(x, y), w, UiKit.TEXT, 3)
	_add(d)
	y += d.size.y + 2
	for line in K.item_effect_lines(it):
		_add(K.lbl(str(line), UiKit.GOOD, Vector2(x, y), w))
		y += K.LINE
	y += 4
	if not EQUIP_KINDS.has(kind):
		return
	_add(K.rect(Rect2(x - 2, y, w + 4, 1), K.SUB_BORDER))
	y += 3
	_add(K.lbl(I18n.t("shop_equipped_cmp"), UiKit.GOLD_DIM, Vector2(x, y), w))
	y += K.LINE + 2
	var members := Party.active()
	var any := false
	var rh := mini(26, int((DETAIL.end.y - 8 - y) / maxf(1.0, float(members.size()))))
	for m in members:
		if y + rh > DETAIL.end.y - 4:
			break
		var id := str(m["id"])
		var f := K.face(id, 20, UiKit.GOLD_DIM)
		f.position = Vector2(x, y)
		_add(f)
		var chk := Stats.can_equip(m, str(e["id"]))
		if not chk["ok"]:
			_add(K.lbl(str(chk["reason"]), UiKit.BAD, Vector2(x + 26, y + 3), w - 26))
		else:
			any = true
			var slot := Stats.slot_of(it)
			var cur := Stats.get_stats(m)
			var nxt := K.preview_equip(m, slot, str(e["id"]))
			var diffs := []
			for k in K.STAT_ORDER:
				var dv := float(nxt[k]) - float(cur[k])
				if absf(dv) > 0.001:
					diffs.append([k, dv])
			diffs.sort_custom(func(a, b): return absf(a[1]) > absf(b[1]))
			var px := x + 26
			if (m.get("equip", {}) as Dictionary).get(slot) == str(e["id"]):
				_add(K.lbl(I18n.t("equip_equipped"), UiKit.TEXT_DIM, Vector2(px, y + 3), w - 26))
			elif diffs.is_empty():
				_add(K.lbl("=", UiKit.TEXT_DIM, Vector2(px, y + 3)))
			else:
				for di in mini(3, diffs.size()):
					var tx := "%s%s" % [K.stat_abbr(diffs[di][0]), K.fmt_diff(diffs[di][0], diffs[di][1])]
					var tw := K.text_width(tx)
					if px + tw > x + w:
						break
					_add(K.lbl(tx, K.diff_color(diffs[di][1]), Vector2(px, y + 3)))
					px += tw + 6
		y += rh
	if not any and members.size() > 0 and y + K.LINE <= DETAIL.end.y - 4:
		_add(K.lbl(I18n.t("shop_req_warning"), UiKit.BAD, Vector2(x, y), w))


func _build_bottom() -> void:
	_add(DsKit.window_at(BOTTOM, DsKit.DEEP))
	var g := K.icon("gold")
	g.position = BOTTOM.position + Vector2(8, 4)
	g.size = Vector2(16, 16)
	_add(g)
	_add(K.lbl(str(Game.gold()), UiKit.GOLD, BOTTOM.position + Vector2(28, 4), 80))
	var pairs := [["←→", "%s/%s" % [I18n.t("shop_buy"), I18n.t("shop_sell")]], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("shop_buy") if tab == 0 else I18n.t("shop_sell")], ["X", I18n.t("shop_leave")]]
	if not qty.is_empty():
		pairs = [["←→", "±1"], ["↑↓", "±10"], ["Z", I18n.t("ui_confirm")], ["X", I18n.t("ui_cancel")]]
	var h := K.hint_row(pairs)
	h.position = BOTTOM.position + Vector2(128, 4)
	_add(h)


func _build_qty() -> void:
	_add(UiKit.dim(0.45))
	var e: Dictionary = qty["e"]
	var n := int(qty["n"])
	var price := int(e["price"])
	var total := n * price
	var r := Rect2(176, 112, 288, 136)
	_add(DsKit.window_at(r))
	var x := r.position.x + 12
	var w := r.size.x - 24
	_add(K.lbl(I18n.t("shop_buy") if tab == 0 else I18n.t("shop_sell"), UiKit.TEXT_DIM, Vector2(x, r.position.y + 8), w))
	var ic := K.icon(str(e["item"].get("icon", "potion")))
	ic.position = Vector2(x, r.position.y + 26)
	ic.size = Vector2(16, 16)
	_add(ic)
	_add(K.lbl(Db.item_name(str(e["id"])), UiKit.tier_color(str(e["item"].get("tier", "common"))), Vector2(x + 20, r.position.y + 26), w - 20))
	_add(K.lbl(I18n.t("shop_qty"), UiKit.TEXT_DIM, Vector2(x, r.position.y + 50), 120))
	_add(K.lbl("◀", UiKit.GOLD, Vector2(x + w - 88, r.position.y + 50)))
	_add(K.lbl(str(n), UiKit.TEXT, Vector2(x + w - 72, r.position.y + 50), 56, HORIZONTAL_ALIGNMENT_CENTER))
	_add(K.lbl("▶", UiKit.GOLD, Vector2(x + w - 12, r.position.y + 50)))
	_add(K.lbl(I18n.t("shop_total", {"n": total}), UiKit.GOLD, Vector2(x, r.position.y + 74), w))
	var after := Game.gold() - total if tab == 0 else Game.gold() + total
	_add(K.lbl(I18n.t("shop_after", {"n": after}), UiKit.TEXT_DIM, Vector2(x, r.position.y + 92), w))
	_add(K.lbl("%d %s" % [price, I18n.t("shop_each")], UiKit.TEXT_DISABLED, Vector2(x, r.position.y + 110), w, HORIZONTAL_ALIGNMENT_RIGHT))


func say(text: String, color: Color = UiKit.TEXT) -> void:
	bubble = text
	bubble_color = color


func _input(ev: InputEvent) -> void:
	if closing or not is_inside_tree():
		return
	if get_parent() == Game.overlay_layer and Game.top_overlay() != self:
		return
	if not (ev is InputEventKey or ev is InputEventJoypadButton or ev is InputEventJoypadMotion or ev is InputEventAction) or not ev.is_pressed():
		return
	if K.pressed(ev, "speed") or K.pressed(ev, "fast"):
		return
	get_viewport().set_input_as_handled()
	handle_input(ev)


func handle_input(ev: InputEvent) -> void:
	if not qty.is_empty():
		_handle_qty(ev)
		return
	var list := current_list()
	if K.pressed(ev, "cancel") or K.pressed(ev, "menu"):
		close()
		return
	if K.pressed(ev, "move_left", true) or K.pressed(ev, "move_right", true) or K.pressed(ev, "page_left") or K.pressed(ev, "page_right"):
		set_tab(1 - tab)
		return
	if K.pressed(ev, "move_up", true):
		if list.size() > 0:
			index[tab] = posmod(index[tab] - 1, list.size())
			Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		if list.size() > 0:
			index[tab] = posmod(index[tab] + 1, list.size())
			Sfx.play("cursor")
	elif K.pressed(ev, "confirm"):
		_choose(list)
	else:
		return
	refresh()


func set_tab(t: int) -> void:
	tab = t
	Sfx.play("cursor")
	if tab == 1:
		Tutorial.trigger("shop_sell")
		if sell_list().is_empty():
			say(I18n.t("shop_nothing_to_sell"))
	refresh()


func _choose(list: Array) -> void:
	if list.is_empty():
		Sfx.play("error")
		return
	var e: Dictionary = list[index[tab]]
	if tab == 0:
		var have := Inventory.count(str(e["id"]))
		var mx := mini(MAX_STACK - have, Game.gold() / maxi(1, int(e["price"])))
		if buy_left(str(e["id"])) > 0:
			mx = mini(mx, buy_left(str(e["id"])))
		if have >= MAX_STACK:
			Sfx.play("error")
			say(I18n.t("shop_max_owned"), UiKit.BAD)
			return
		if mx <= 0:
			Sfx.play("error")
			say(I18n.t("shop_no_gold"), UiKit.BAD)
			return
		qty = {"e": e, "n": 1, "max": mx}
	else:
		if int(e["price"]) <= 0:
			Sfx.play("error")
			say(I18n.t("shop_cant_sell"), UiKit.BAD)
			return
		qty = {"e": e, "n": 1, "max": maxi(1, int(e["count"]))}
	Sfx.play("confirm")


func _handle_qty(ev: InputEvent) -> void:
	var n := int(qty["n"])
	var mx := int(qty["max"])
	if K.pressed(ev, "move_right", true):
		n = 1 if n >= mx else n + 1
	elif K.pressed(ev, "move_left", true):
		n = mx if n <= 1 else n - 1
	elif K.pressed(ev, "move_up", true):
		n = mini(mx, n + 10)
	elif K.pressed(ev, "move_down", true):
		n = maxi(1, n - 10)
	elif K.pressed(ev, "cancel") or K.pressed(ev, "menu"):
		Sfx.play("cancel")
		qty = {}
		refresh()
		return
	elif K.pressed(ev, "confirm"):
		_commit()
		qty = {}
		refresh()
		return
	else:
		return
	if n != int(qty["n"]):
		Sfx.play("cursor")
	qty["n"] = n
	refresh()


func _commit() -> void:
	var e: Dictionary = qty["e"]
	var n := int(qty["n"])
	var total := n * int(e["price"])
	var id := str(e["id"])
	if tab == 0:
		if not Game.spend_gold(total):
			Sfx.play("error")
			say(I18n.t("shop_no_gold"), UiKit.BAD)
			return
		Inventory.add(id, n)
		if buy_left(id) >= 0:
			if not Game.state.get("shopBought") is Dictionary:
				Game.state["shopBought"] = {}
			Game.state["shopBought"][id] = int(Game.state["shopBought"].get(id, 0)) + n
		Sfx.play("coin")
		say(I18n.t("shop_bought", {"item": Db.item_name(id), "n": n}), UiKit.GOOD)
	else:
		if not Inventory.remove(id, n):
			Sfx.play("error")
			say(I18n.t("shop_cant_sell"), UiKit.BAD)
			return
		Game.add_gold(total)
		Sfx.play("coin")
		say(I18n.t("shop_sold", {"item": Db.item_name(id), "n": n}), UiKit.GOOD)
		var left := sell_list().size()
		index[1] = clampi(index[1], 0, maxi(0, left - 1))


func close() -> void:
	if closing:
		return
	closing = true
	Sfx.play("cancel")
	var tw := create_tween()
	tw.set_ignore_time_scale(true)
	tw.tween_property(self, "modulate:a", 0.0, 0.08)
	await tw.finished
	closed.emit()
	if get_parent() == Game.overlay_layer:
		Game.pop_overlay(self)
	else:
		queue_free()
