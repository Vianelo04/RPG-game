extends Control

const K := preload("res://scenes/menu/MenuKit.gd")
const W := 448.0
const H := 200.0

var menu: Node
var tab_id := ""
var focused := false


func setup_tab(m: Node, id: String) -> void:
	menu = m
	tab_id = id
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	size = Vector2(W, H)


func refresh() -> void:
	UiKit.clear(self)
	build()


func build() -> void:
	pass


func enter() -> void:
	focused = true
	refresh()


func leave() -> void:
	focused = false
	refresh()


func handle(_ev: InputEvent) -> bool:
	return false


func hints() -> Array:
	return []


func highlight_member() -> String:
	return ""


func ask(msg: String, cb: Callable) -> void:
	menu.ask(msg, cb)


func toast(msg: String, good: bool = true) -> void:
	Toast.push(msg, UiKit.GOOD if good else UiKit.BAD)


func add(n: Node) -> Node:
	add_child(n)
	return n


func member_header(id: String, extra: String = "", extra_color: Color = UiKit.GOLD) -> void:
	var m := Party.member(id)
	add(K.box(Rect2(0, 0, W, 20), K.SUB_BG, K.SUB_BORDER, 0))
	var arrow_col := UiKit.GOLD if focused else UiKit.TEXT_DISABLED
	add(K.lbl("◀", arrow_col, Vector2(4, 2)))
	add(K.lbl(Db.char_name(id), UiKit.GOLD, Vector2(20, 2), 112))
	if extra != "":
		add(K.lbl("%s %d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))], UiKit.TEXT_DIM, Vector2(136, 2), 64))
		add(K.lbl(extra, extra_color, Vector2(204, 2), W - 226, HORIZONTAL_ALIGNMENT_RIGHT))
	else:
		add(K.lbl("%s %d · %s" % [I18n.t("ui_lv_short"), int(m.get("level", 1)), K.class_name_of(m)], UiKit.TEXT_DIM, Vector2(136, 2), W - 160))
	add(K.lbl("▶", arrow_col, Vector2(W - 18, 2)))
