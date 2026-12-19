class_name EncounterFx
extends Control

var active := false
var t := 0.0
var dur := 1.0
var boss := false


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	visible = false


func play(is_boss: bool) -> void:
	boss = is_boss
	dur = 1.25 if boss else 0.95
	t = 0.0
	active = true
	visible = true
	while t < dur and is_inside_tree():
		await get_tree().process_frame
	t = dur


func reset() -> void:
	active = false
	visible = false
	t = 0.0
	queue_redraw()


func _process(delta: float) -> void:
	if not active:
		return
	t += delta
	queue_redraw()


func _draw() -> void:
	if not active:
		return
	var flash_end := 0.36
	var tint := Color(1, 0.25, 0.2) if boss else Color(1, 1, 1)
	if t < flash_end:
		var k := int(t / 0.06)
		if k % 2 == 0:
			draw_rect(Rect2(0, 0, 640, 360), Color(tint.r, tint.g, tint.b, 0.75))
		else:
			draw_rect(Rect2(0, 0, 640, 360), Color(0, 0, 0, 0.35))
		return
	var p := clampf((t - flash_end) / maxf(0.01, dur - flash_end - 0.08), 0.0, 1.0)
	var bars := 12
	var bh := 360.0 / bars
	for i in bars:
		var delay := float(i % 4) * 0.06 + (0.03 if i % 2 == 0 else 0.0)
		var q := clampf((p - delay) / (1.0 - 0.24), 0.0, 1.0)
		q = q * q * (3.0 - 2.0 * q)
		var wd := roundf(640.0 * q)
		var y := roundf(i * bh)
		if i % 2 == 0:
			draw_rect(Rect2(0, y, wd, ceilf(bh)), Color(0, 0, 0))
			if wd > 0.0 and wd < 640.0:
				draw_rect(Rect2(wd - 4, y, 4, ceilf(bh)), tint)
		else:
			draw_rect(Rect2(640.0 - wd, y, wd, ceilf(bh)), Color(0, 0, 0))
			if wd > 0.0 and wd < 640.0:
				draw_rect(Rect2(640.0 - wd, y, 4, ceilf(bh)), tint)
	if boss:
		var a := 0.5 + 0.5 * sin(t * 30.0)
		draw_rect(Rect2(0, 0, 640, 360), Color(0.8, 0.05, 0.05, 0.12 * a))
