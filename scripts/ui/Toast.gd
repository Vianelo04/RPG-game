class_name Toast
extends PanelContainer

const DURATION := 2.6
const MAX_VISIBLE := 4

var life := DURATION
var label: Label
var tag := ""
var count := 1


static func push(text: String, color: Color = UiKit.TEXT, icon_name: String = "") -> Toast:
	if text == "" or Game.toast_box == null:
		return null
	var t := Toast.new()
	t.build(text, color, icon_name)
	Game.toast_box.add_child(t)
	while Game.toast_box.get_child_count() > MAX_VISIBLE:
		var old := Game.toast_box.get_child(0)
		Game.toast_box.remove_child(old)
		old.queue_free()
	return t


static func find_tag(t: String) -> Toast:
	if Game.toast_box == null:
		return null
	for c in Game.toast_box.get_children():
		if c is Toast and (c as Toast).tag == t and (c as Toast).life > 0.6 and not c.is_queued_for_deletion():
			return c
	return null


func retext(text: String) -> void:
	if label:
		label.text = text
	life = maxf(life, DURATION - 0.2)
	reset_size()


func build(text: String, color: Color, icon_name: String) -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var s := UiKit.panel_style(0.92, color.darkened(0.25))
	s.set_content_margin_all(4)
	s.content_margin_left = 8
	s.content_margin_right = 8
	add_theme_stylebox_override("panel", s)
	var h := UiKit.hbox(6)
	if icon_name != "":
		h.add_child(UiKit.icon_rect(icon_name, 16))
	var l := UiKit.label(text, UiKit.FONT_SIZE, color)
	label = l
	h.add_child(l)
	add_child(h)
	size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	modulate.a = 0.0


func _process(delta: float) -> void:
	var real := delta / maxf(Engine.time_scale, 0.001)
	life -= real
	if life > DURATION - 0.2:
		modulate.a = clampf((DURATION - life) / 0.2, 0.0, 1.0)
	elif life < 0.4:
		modulate.a = clampf(life / 0.4, 0.0, 1.0)
	else:
		modulate.a = 1.0
	if life <= 0.0:
		queue_free()
