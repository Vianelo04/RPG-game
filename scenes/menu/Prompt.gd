extends Control

const K := preload("res://scenes/menu/MenuKit.gd")

var text := ""
var options: Array = []
var index := 0
var cancel_index := -1
var callback: Callable


func open(msg: String, opts: Array, cb: Callable, default_index: int = 0, cancel_idx: int = -1) -> void:
	text = msg
	options = opts
	callback = cb
	index = default_index
	cancel_index = cancel_idx if cancel_idx >= 0 else opts.size() - 1
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_STOP
	_build()


func _build() -> void:
	UiKit.clear(self)
	add_child(UiKit.dim(0.45))
	var w := 352.0
	var lines := K.wrap_text(text, w - 32)
	var h := 16.0 + lines.size() * K.LINE + 12.0 + 20.0 + 16.0
	var x := floorf((640.0 - w) / 2.0 / 8.0) * 8.0
	var y := floorf((360.0 - h) / 2.0 / 8.0) * 8.0
	var p := DsKit.window_at(Rect2(x, y, w, h))
	add_child(p)
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(c)
	for i in lines.size():
		var l := K.lbl(lines[i], UiKit.TEXT, Vector2(8, 4 + i * K.LINE), w - 32, HORIZONTAL_ALIGNMENT_CENTER)
		c.add_child(l)
	var oy := 4.0 + lines.size() * K.LINE + 12.0
	var ow := 96.0
	var total := options.size() * ow + (options.size() - 1) * 16.0
	var ox := (w - 16.0 - total) / 2.0
	for i in options.size():
		var r := Rect2(ox + i * (ow + 16.0), oy, ow, 20)
		var sel := i == index
		c.add_child(K.box(r, UiKit.SELECT if sel else UiKit.NAVY_DARK, UiKit.GOLD if sel else K.SUB_BORDER, 0))
		c.add_child(K.lbl(str(options[i]), UiKit.GOLD if sel else UiKit.TEXT_DIM, r.position + Vector2(0, 2), ow, HORIZONTAL_ALIGNMENT_CENTER))


func handle(ev: InputEvent) -> bool:
	if K.pressed(ev, "move_left", true) or K.pressed(ev, "move_up", true):
		index = posmod(index - 1, options.size())
		Sfx.play("cursor")
		_build()
	elif K.pressed(ev, "move_right", true) or K.pressed(ev, "move_down", true):
		index = posmod(index + 1, options.size())
		Sfx.play("cursor")
		_build()
	elif K.pressed(ev, "confirm"):
		_finish(index)
	elif K.pressed(ev, "cancel") or K.pressed(ev, "menu"):
		Sfx.play("cancel")
		_finish(cancel_index)
	return true


func _finish(i: int) -> void:
	if i != cancel_index:
		Sfx.play("confirm")
	var cb := callback
	queue_free()
	if cb.is_valid():
		cb.call(i)
