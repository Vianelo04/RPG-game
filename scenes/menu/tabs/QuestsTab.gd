extends "res://scenes/menu/tabs/TabBase.gd"

const LEFT_W := 184.0
const VISIBLE := 9

var kind := 0
var index := 0


func kinds() -> Array:
	return ["main", "side"]


func entries() -> Array:
	var list: Array = Quests.all(kinds()[kind])
	list.sort_custom(func(a, b):
		var da := 1 if a["status"] == "done" else 0
		var db := 1 if b["status"] == "done" else 0
		if da != db:
			return da < db
		return int(a["chapter"]) < int(b["chapter"]))
	return list


func build() -> void:
	var labels := [I18n.t("quest_main"), I18n.t("quest_side")]
	var x := 0.0
	for i in labels.size():
		var n := 0
		for e in Quests.all(kinds()[i]):
			if e["status"] == "active":
				n += 1
		var txt := "%s %d" % [labels[i], n]
		var w := K.text_width(txt) + 16
		var sel := i == kind
		add(K.box(Rect2(x, 0, w, 20), UiKit.SELECT if sel else K.SUB_BG, UiKit.GOLD if sel else K.SUB_BORDER, 0))
		add(K.lbl(txt, UiKit.GOLD if sel else UiKit.TEXT_DIM, Vector2(x, 2), w, HORIZONTAL_ALIGNMENT_CENTER))
		x += w + 4
	var list := entries()
	index = clampi(index, 0, maxi(0, list.size() - 1))
	add(K.box(Rect2(0, 24, LEFT_W, H - 24)))
	if list.is_empty():
		add(K.lbl(I18n.t("quest_none"), UiKit.TEXT_DISABLED, Vector2(0, 90), LEFT_W, HORIZONTAL_ALIGNMENT_CENTER))
	var start := K.window_start(index, list.size(), VISIBLE)
	for r in mini(VISIBLE, list.size() - start):
		var i := start + r
		var e: Dictionary = list[i]
		var y := 28 + r * K.ROW
		add(K.row_bg(Rect2(2, y, LEFT_W - 4, K.ROW), i == index, focused))
		var done: bool = e["status"] == "done"
		add(K.lbl("✓" if done else ("▶" if str(e["id"]) == Quests.tracked() else "▸"), UiKit.GOOD if done else UiKit.GOLD, Vector2(6, y + 1)))
		var col := UiKit.TEXT_DISABLED if done else (UiKit.GOLD if i == index and focused else UiKit.TEXT)
		var ttl := str(e["title"])
		if str(e.get("sq_type", "")) == "historia":
			ttl = "♥ " + ttl
		add(K.lbl(ttl, col, Vector2(20, y + 1), LEFT_W - 26))
	K.scroll_marks(self, LEFT_W - 14, 24, H - 14, start, VISIBLE, list.size())
	var dx := LEFT_W + 8
	var dw := W - dx
	add(K.box(Rect2(dx, 24, dw, H - 24)))
	if list.is_empty():
		return
	_detail(list[index], dx + 8, dw - 16)


func _detail(e: Dictionary, x: float, w: float) -> void:
	var done: bool = e["status"] == "done"
	var tp := K.para(str(e["title"]), Vector2(x, 26), w - (104 if done else 0), UiKit.GOLD, 2)
	add(tp)
	var y := 26.0 + tp.size.y
	add(K.stars(int(e["difficulty"]), Vector2(x, y)))
	if int(e["chapter"]) > 0:
		add(K.lbl(I18n.t("quest_chapter", {"n": int(e["chapter"])}), UiKit.TEXT_DIM, Vector2(x + 88, y), w - 88, HORIZONTAL_ALIGNMENT_RIGHT))
	y += K.LINE
	var sqt := str(e.get("sq_type", ""))
	var giver := Db.char_name(str(e["giver"])) if e["giver"] != null and str(e["giver"]) != "" else ""
	if sqt != "":
		var tag := I18n.t("sd_tag_" + sqt)
		var comp := Sides.companion(str(e["id"]))
		if comp != "":
			tag += "  " + I18n.t("sd_with", {"name": Db.char_name(comp)})
		add(K.lbl(tag, UiKit.GOLD if sqt == "historia" else UiKit.TEXT_DIM, Vector2(x, y), w))
		if giver != "":
			var gw := K.text_width("» " + giver)
			if K.text_width(tag) + gw + 12 <= w:
				add(K.lbl("» " + giver, UiKit.TEXT_DIM, Vector2(x + w - gw, y), gw, HORIZONTAL_ALIGNMENT_RIGHT))
				giver = ""
		y += K.LINE
	if giver != "":
		add(K.lbl("» " + giver, UiKit.TEXT_DIM, Vector2(x, y), w))
		y += K.LINE
	var r: Dictionary = e["rewards"]
	var parts: Array = Sides.reward_lines(e["def"])
	if int(r.get("gold", 0)) > 0:
		parts.append(I18n.t("quest_reward_gold", {"n": r["gold"]}))
	if int(r.get("xp", 0)) > 0:
		parts.append(I18n.t("quest_reward_xp", {"n": r["xp"]}))
	for iid in r.get("items", {}):
		parts.append(I18n.t("quest_reward_item", {"item": Db.item_name(str(iid)), "n": r["items"][iid]}))
	var rtxt := " · ".join(parts)
	var rlines := mini(3, K.wrap_text(rtxt, w - 20).size())
	var ry := H - 4 - rlines * K.LINE
	var dl := 1 if done and Sides.changes_text(str(e["id"])) != "" else clampi(int((ry - 10 - y - 2 * K.LINE) / K.LINE), 1, 3)
	var d := K.para(str(e["desc"]), Vector2(x, y + 2), w, UiKit.TEXT, dl)
	add(d)
	y += d.size.y + 6
	var chg := Sides.changes_text(str(e["id"])) if done else ""
	if chg != "":
		var cp := K.para("✦ " + chg, Vector2(x, y), w, UiKit.GOOD, clampi(int((ry - 4 - y) / K.LINE), 1, 4))
		add(cp)
		y += cp.size.y + 2
	var steps: Array = e["def"].get("steps", []) if e["def"].get("steps") is Array else []
	var si := int(e["step_index"])
	var first := maxi(0, mini(si, steps.size()) - 1)
	var last := mini(steps.size(), first + 3)
	if done:
		first = maxi(0, steps.size() - 2)
		last = steps.size()
	var room := ry - 4
	for i in range(first, last):
		if y + K.LINE > room:
			break
		var st: Dictionary = steps[i]
		var txt := I18n.tr_obj(st.get("text", ""))
		if i < si or done:
			add(K.lbl("✓ " + txt, UiKit.TEXT_DISABLED, Vector2(x, y), w))
			y += K.LINE
		elif i == si:
			var need := maxi(1, int(Stats.num(st.get("count"), 1.0)))
			var prog := "%d/%d" % [int(e["progress"]), need]
			var pw := K.text_width(prog) if need > 1 else 0.0
			var maxl := clampi(int((room - y) / K.LINE), 1, 2)
			var sp := K.para("▸ " + txt, Vector2(x, y), w - pw - 6, UiKit.TEXT, maxl)
			add(sp)
			if need > 1:
				add(K.lbl(prog, UiKit.GOLD, Vector2(x + w - pw, y)))
			y += sp.size.y
		else:
			add(K.lbl("· ???", UiKit.TEXT_DISABLED, Vector2(x, y), w))
			y += K.LINE
	add(K.rect(Rect2(x - 4, ry - 3, w + 8, 1), K.SUB_BORDER))
	var ic := K.icon("chest")
	ic.position = Vector2(x, ry)
	ic.size = Vector2(16, 16)
	add(ic)
	add(K.para(rtxt, Vector2(x + 20, ry), w - 20, UiKit.GOLD if not done else UiKit.TEXT_DISABLED, 3))
	if done:
		var stamp := K.lbl(I18n.t("quest_stamp_done"), UiKit.GOOD, Vector2(x + w - 100, 26), 100, HORIZONTAL_ALIGNMENT_RIGHT)
		add(stamp)


func handle(ev: InputEvent) -> bool:
	var list := entries()
	if K.pressed(ev, "move_left", true) or K.pressed(ev, "move_right", true):
		kind = 1 - kind
		index = 0
		Sfx.play("cursor")
	elif K.pressed(ev, "move_up", true):
		index = posmod(index - 1, maxi(1, list.size()))
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		index = posmod(index + 1, maxi(1, list.size()))
		Sfx.play("cursor")
	elif K.pressed(ev, "confirm") and not list.is_empty() and Quests.track(str(list[index]["id"])):
		Sfx.play("confirm")
	else:
		return false
	refresh()
	return true


func hints() -> Array:
	return [["←→", I18n.t("hint_category")], ["↑↓", I18n.t("hint_select")], ["Z", I18n.t("quest_track")], ["X", I18n.t("ui_back")]]
