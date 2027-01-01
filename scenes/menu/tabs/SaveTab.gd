extends "res://scenes/menu/tabs/TabBase.gd"

const CARD_H := 52.0

var index := 0
var slots: Array = []


func refresh() -> void:
	slots = Save.list()
	super.refresh()


func build() -> void:
	for i in slots.size():
		var e: Dictionary = slots[i]
		var r := Rect2(0, i * (CARD_H + 4), W, CARD_H)
		var sel := focused and i == index
		add(K.box(r, UiKit.SELECT if sel else K.SUB_BG, UiKit.GOLD if sel else K.SUB_BORDER, 0))
		var ic := K.icon("save")
		ic.position = r.position + Vector2(8, 6)
		ic.size = Vector2(16, 16)
		add(ic)
		add(K.lbl(I18n.t("save_slot", {"n": int(e["slot"])}), UiKit.GOLD if sel else UiKit.TEXT, r.position + Vector2(28, 6), 96))
		if not e["exists"]:
			add(K.lbl(I18n.t("save_empty"), UiKit.TEXT_DISABLED, r.position + Vector2(0, 18), W, HORIZONTAL_ALIGNMENT_CENTER))
			continue
		add(K.lbl("%s  %s %d" % [str(e["hero_name"]), I18n.t("ui_lv_short"), int(e["level"])], UiKit.TEXT, r.position + Vector2(128, 6), 160))
		add(K.lbl(str(e["place"]), UiKit.TEXT_DIM, r.position + Vector2(128, 26), 160))
		add(K.lbl("⌛ " + Save.format_playtime(float(e["playtime"])), UiKit.TEXT_DIM, r.position + Vector2(8, 26), 112))
		add(K.lbl(Save.format_time(int(e["time"])), UiKit.TEXT_DISABLED, r.position + Vector2(W - 152, 26), 144, HORIZONTAL_ALIGNMENT_RIGHT))
		var party: Array = e.get("party", []) if e.get("party") is Array else []
		for j in mini(4, party.size()):
			var f := K.face(str(party[j]), 18, UiKit.GOLD_DIM)
			f.position = r.position + Vector2(W - 92 + j * 22, 4)
			add(f)
	var ty := slots.size() * (CARD_H + 4) + 4
	var tsel := focused and index == slots.size()
	add(K.row_bg(Rect2(0, ty, W, 20), tsel, true))
	add(K.lbl("⏏ " + I18n.t("menu_to_title"), UiKit.GOLD if tsel else UiKit.TEXT_DIM, Vector2(8, ty + 2), W - 16))


func handle(ev: InputEvent) -> bool:
	var n := slots.size() + 1
	if K.pressed(ev, "move_up", true):
		index = posmod(index - 1, n)
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		index = posmod(index + 1, n)
		Sfx.play("cursor")
	elif K.pressed(ev, "confirm"):
		Sfx.play("confirm")
		if index == slots.size():
			ask(I18n.t("menu_to_title_confirm"), func(c: int):
				if c == 0:
					menu.closing = true
					Game.to_title())
			return true
		var e: Dictionary = slots[index]
		if e["exists"]:
			ask(I18n.t("save_overwrite"), func(c: int):
				if c == 0:
					_do_save(int(e["slot"])))
		else:
			_do_save(int(e["slot"]))
	else:
		return false
	refresh()
	return true


func _do_save(slot: int) -> void:
	if Save.save(slot):
		Sfx.play("confirm")
		toast(I18n.t("save_done", {"n": slot}))
	else:
		Sfx.play("error")
		toast(I18n.t("save_failed"), false)
	refresh()


func hints() -> Array:
	return [["↑↓", I18n.t("hint_select")], ["Z", I18n.t("menu_save")], ["X", I18n.t("ui_back")]]
