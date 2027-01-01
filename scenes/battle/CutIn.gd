class_name CutIn
extends Control

const BAND_Y := 96.0
const BAND_H := 132.0
const BATTLER := "battler:"

var _lines: Array = []
var _t := 0.0
var _accent := Color("#ffd86a")
var _band: Control
var _clip: Control


static func play(parent: Node, ids: Array, title: String, name_text: String, accent: Color = Color("#ffd86a"), expr: String = "anger") -> void:
	var c := CutIn.new()
	parent.add_child(c)
	await c._run(ids, title, name_text, accent, expr)


func _run(ids: Array, title: String, name_text: String, accent: Color, expr: String) -> void:
	_accent = accent
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	z_index = 50
	var dim := ColorRect.new()
	dim.color = Color(0.0, 0.0, 0.03, 0.0)
	dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(dim)
	add_child(dim)
	_band = Control.new()
	_band.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_band.position = Vector2(680, BAND_Y)
	_band.size = Vector2(640, BAND_H)
	add_child(_band)
	var back := _Band.new()
	back.accent = accent
	back.size = _band.size
	_band.add_child(back)
	_clip = Control.new()
	_clip.clip_contents = true
	_clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_clip.position = Vector2(0, 3)
	_clip.size = Vector2(640, BAND_H - 6)
	_band.add_child(_clip)
	for i in 16:
		var r := ColorRect.new()
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		r.color = Color(1, 1, 1, randf_range(0.08, 0.22)) if i % 3 else Color(accent.r, accent.g, accent.b, 0.25)
		r.size = Vector2(randf_range(30, 140), 1 + (i % 2))
		r.position = Vector2(randf_range(0, 640), randf_range(4, BAND_H - 10))
		_clip.add_child(r)
		_lines.append([r, randf_range(500, 900)])
	var faces: Array = []
	var n := maxi(1, ids.size())
	for i in ids.size():
		var id := str(ids[i])
		var beast := id.begins_with(BATTLER)
		var tex := BattleHud.face(id.trim_prefix(BATTLER), true, 128) if beast else Art.portrait(id, expr)
		var hd := beast or Art.has_hd_portrait(id)
		var holder := Control.new()
		holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var tr := TextureRect.new()
		tr.texture = tex
		tr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR if hd else CanvasItem.TEXTURE_FILTER_NEAREST
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_SCALE
		var sz := 200.0 if hd else 192.0
		if n > 1:
			sz = 168.0 if hd else 192.0
		tr.size = Vector2(sz, sz)
		tr.position = Vector2(0, -sz * 0.16)
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		holder.add_child(tr)
		var spacing := 150.0 if n <= 2 else 118.0
		var tx := 8.0 + i * spacing
		holder.position = Vector2(-260 - i * 60, 0)
		holder.set_meta("tx", tx)
		_clip.add_child(holder)
		faces.append(holder)
	var name_box := VBoxContainer.new()
	name_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	name_box.alignment = BoxContainer.ALIGNMENT_CENTER
	name_box.add_theme_constant_override("separation", 0)
	var tl := UiKit.label(title, UiKit.FONT_SIZE, accent, true)
	tl.add_theme_constant_override("outline_size", 4)
	tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	name_box.add_child(tl)
	var nl := UiKit.label(name_text, UiKit.FONT_SIZE_BIG, Color.WHITE, true)
	nl.add_theme_constant_override("outline_size", 6)
	nl.add_theme_color_override("font_outline_color", Color(0.04, 0.02, 0.1))
	nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	name_box.add_child(nl)
	name_box.size = Vector2(420, BAND_H - 20)
	name_box.position = Vector2(860, 10)
	_band.add_child(name_box)
	var flash := ColorRect.new()
	flash.color = Color(1, 1, 1, 0.0)
	flash.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(flash)
	add_child(flash)
	set_process(true)
	_band.scale = Vector2(1.0, 0.2)
	_band.pivot_offset = Vector2(320, BAND_H * 0.5)
	var tw := create_tween()
	tw.tween_property(dim, "color:a", 0.55, 0.12)
	tw.parallel().tween_property(_band, "position:x", 0.0, 0.2).set_trans(Tween.TRANS_QUART).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(_band, "scale:y", 1.0, 0.2).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(flash, "color:a", 0.7, 0.04)
	tw.tween_property(flash, "color:a", 0.0, 0.05)
	tw.tween_property(flash, "color:a", 0.45, 0.04)
	tw.tween_property(flash, "color:a", 0.0, 0.14)
	for i in faces.size():
		var h: Control = faces[i]
		var tx := float(h.get_meta("tx"))
		h.pivot_offset = Vector2(100, 60)
		h.scale = Vector2(1.18, 1.18)
		h.modulate.a = 0.0
		var t2 := create_tween()
		t2.tween_interval(0.06 + i * 0.08)
		t2.tween_property(h, "position:x", tx, 0.26).set_trans(Tween.TRANS_QUART).set_ease(Tween.EASE_OUT)
		t2.parallel().tween_property(h, "modulate:a", 1.0, 0.12)
		t2.parallel().tween_property(h, "scale", Vector2(1.04, 1.04), 0.26).set_trans(Tween.TRANS_QUART).set_ease(Tween.EASE_OUT)
		t2.tween_property(h, "position:x", tx + 40.0, 0.95).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
		t2.parallel().tween_property(h, "scale", Vector2.ONE, 0.95).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	var t3 := create_tween()
	name_box.modulate.a = 0.0
	t3.tween_interval(0.12)
	t3.tween_property(name_box, "position:x", 200.0, 0.24).set_trans(Tween.TRANS_QUART).set_ease(Tween.EASE_OUT)
	t3.parallel().tween_property(name_box, "modulate:a", 1.0, 0.14)
	t3.tween_property(name_box, "position:x", 176.0, 0.9).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	Sfx.play("magic")
	await get_tree().create_timer(1.15, true, false, true).timeout
	var out := create_tween()
	out.tween_property(_band, "position:x", -700.0, 0.2).set_trans(Tween.TRANS_QUART).set_ease(Tween.EASE_IN)
	out.parallel().tween_property(_band, "scale:y", 0.3, 0.2).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	out.parallel().tween_property(dim, "color:a", 0.0, 0.22)
	await out.finished
	queue_free()


func _process(delta: float) -> void:
	_t += delta
	for e in _lines:
		var r: ColorRect = e[0]
		r.position.x -= float(e[1]) * delta
		if r.position.x + r.size.x < 0:
			r.position.x = 640 + randf_range(0, 120)


class _Band extends Control:
	var accent := Color("#ffd86a")

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _draw() -> void:
		var w := size.x
		var h := size.y
		draw_rect(Rect2(0, 0, w, h), Color("#0b0d22"))
		for i in 6:
			var y := float(i) * h / 6.0
			draw_rect(Rect2(0, y, w, h / 6.0), Color(0.12 + i * 0.012, 0.1, 0.24 - i * 0.015, 0.55))
		draw_rect(Rect2(0, 0, w, 3), accent)
		draw_rect(Rect2(0, h - 3, w, 3), accent)
		draw_rect(Rect2(0, 4, w, 1), Color(accent.r, accent.g, accent.b, 0.4))
		draw_rect(Rect2(0, h - 5, w, 1), Color(accent.r, accent.g, accent.b, 0.4))
		var pts := PackedVector2Array([Vector2(w * 0.38, h), Vector2(w * 0.46, 0), Vector2(w, 0), Vector2(w, h)])
		draw_colored_polygon(pts, Color(accent.r * 0.3, accent.g * 0.22, accent.b * 0.12, 0.55))
