extends "res://scenes/menu/tabs/TabBase.gd"

const PAGE_W := 196.0
const LEFT_X := 14.0
const RIGHT_X := 238.0

var index := -1


func entries() -> Array:
	var out := []
	if Game.state.is_empty():
		return out
	for id in Game.state.get("journal", []):
		if Db.journal.has(str(id)):
			out.append(str(id))
	return out


func build() -> void:
	var list := entries()
	if index < 0 or index >= list.size():
		index = maxi(0, list.size() - 1)
	add(K.rect(Rect2(2, 3, W - 2, H - 3), Color(0, 0, 0, 0.35)))
	add(K.box(Rect2(0, 0, W - 2, H - 3), K.PAPER, K.INK_SOFT, 0))
	add(K.rect(Rect2(W / 2 - 4, 1, 6, H - 5), K.PAPER_DARK))
	add(K.rect(Rect2(W / 2 - 1, 1, 1, H - 5), K.INK_SOFT))
	add(K.lbl(I18n.t("journal_title"), K.INK_SOFT, Vector2(LEFT_X, 4), PAGE_W, HORIZONTAL_ALIGNMENT_CENTER))
	add(K.rect(Rect2(LEFT_X + 40, 22, PAGE_W - 80, 1), K.INK_SOFT))
	if list.is_empty():
		add(K.para(I18n.t("journal_empty"), Vector2(LEFT_X, 80), PAGE_W, K.INK_SOFT))
		return
	var e: Dictionary = Db.journal[list[index]]
	add(K.lbl(I18n.t("journal_entry", {"n": K.roman(index + 1)}), K.INK_RED, Vector2(LEFT_X, 28), PAGE_W))
	var title_lines := K.wrap_text(I18n.tr_obj(e.get("title", "")), PAGE_W)
	var y := 44.0
	for i in mini(2, title_lines.size()):
		add(K.lbl(title_lines[i], K.INK, Vector2(LEFT_X, y), PAGE_W))
		y += K.LINE
	y += 6
	var lines := K.wrap_text(I18n.tr_obj(e.get("text", "")), PAGE_W)
	var li := 0
	var bottom := H - 24
	while li < lines.size() and y + K.LINE <= bottom + 4:
		add(K.lbl(lines[li], K.INK, Vector2(LEFT_X, y), PAGE_W + 4))
		y += K.LINE
		li += 1
	y = 8.0
	while li < lines.size() and y + K.LINE <= bottom + 4:
		add(K.lbl(lines[li], K.INK, Vector2(RIGHT_X, y), PAGE_W + 4))
		y += K.LINE
		li += 1
	var page := I18n.t("journal_page", {"n": index + 1, "max": list.size()})
	add(K.lbl(page, K.INK_SOFT, Vector2(RIGHT_X, H - 22), PAGE_W, HORIZONTAL_ALIGNMENT_CENTER))
	if index > 0:
		add(K.lbl("◀", K.INK_RED, Vector2(LEFT_X - 8, H - 22)))
	if index < list.size() - 1:
		add(K.lbl("▶", K.INK_RED, Vector2(RIGHT_X + PAGE_W - 4, H - 22)))


func handle(ev: InputEvent) -> bool:
	var list := entries()
	if list.is_empty():
		return false
	var prev := index
	if K.pressed(ev, "move_left", true) or K.pressed(ev, "move_up", true):
		index = maxi(0, index - 1)
	elif K.pressed(ev, "move_right", true) or K.pressed(ev, "move_down", true):
		index = mini(list.size() - 1, index + 1)
	else:
		return false
	if index != prev:
		Sfx.play("text")
		refresh()
	return true


func hints() -> Array:
	return [["←→", I18n.t("hint_page")], ["X", I18n.t("ui_back")]]
