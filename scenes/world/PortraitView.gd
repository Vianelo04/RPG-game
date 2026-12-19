class_name PortraitView
extends Control

var char_id := ""
var expr := "neutral"
var tex: Texture2D
var hd := false
var accent := UiKit.GOLD
var frame_size := 116.0
var dim := false
var t := 0.0
var fx_t := 0.0
var shake := 0.0
var hop := 0.0
var jump := 0.0
var flash := 0.0
var bubble := ""
var bubble_t := 0.0
var drops: Array = []
var sparks: Array = []
var drop_timer := 0.0
var bounce := false
var bounce_phase := 0.0
var offset := Vector2.ZERO


func _init(size_px: float = 116.0) -> void:
	frame_size = size_px
	custom_minimum_size = Vector2(size_px, size_px)
	size = Vector2(size_px, size_px)
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func set_character(id: String, e: String = "neutral") -> void:
	var same := id == char_id
	char_id = id
	accent = Db.char_color(id) if id != "" else UiKit.GOLD
	hd = id != "" and Art.has_hd_portrait(id)
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR if hd else CanvasItem.TEXTURE_FILTER_NEAREST
	set_expr(e, not same)


func set_expr(e: String, force: bool = false) -> void:
	var changed := e != expr or force
	expr = e
	tex = Art.portrait(char_id, e) if char_id != "" else null
	if changed:
		_start_fx()
	queue_redraw()


func _start_fx() -> void:
	fx_t = 0.0
	shake = 0.0
	hop = 0.0
	jump = 0.0
	flash = 0.0
	bubble = ""
	bubble_t = 0.0
	drops.clear()
	match expr:
		"happy":
			hop = 0.6
			bubble = "♪"
			_burst(5, Color("#ffe9a0"))
		"sad":
			bubble = "..."
		"angry":
			shake = 0.5
			bubble = "anger"
		"surprised":
			jump = 0.35
			bubble = "!"
			drops.append({"p": Vector2(frame_size * 0.82, frame_size * 0.22), "v": Vector2(6, 18), "life": 0.0, "max": 0.9, "c": Color("#9ad4ff"), "sweat": true})
		"determined":
			_burst(9, UiKit.GOLD)
		"smirk":
			hop = 0.3
		"hurt":
			shake = 0.45
			flash = 0.45
			bubble = "sweat"
	if bubble != "":
		bubble_t = 1.6


func _burst(n: int, c: Color) -> void:
	for i in n:
		var a := randf() * TAU
		sparks.append({"p": Vector2(frame_size * 0.5, frame_size * 0.45), "v": Vector2(cos(a), sin(a)) * randf_range(30.0, 60.0), "life": 0.0, "max": randf_range(0.5, 0.9), "c": c})


func _process(delta: float) -> void:
	t += delta
	fx_t += delta
	shake = maxf(0.0, shake - delta)
	hop = maxf(0.0, hop - delta)
	jump = maxf(0.0, jump - delta)
	flash = maxf(0.0, flash - delta)
	bubble_t = maxf(0.0, bubble_t - delta)
	if expr == "sad" and not dim:
		drop_timer -= delta
		if drop_timer <= 0.0:
			drop_timer = 0.45
			var side := -1.0 if randf() < 0.5 else 1.0
			drops.append({"p": Vector2(frame_size * (0.5 + side * 0.1), frame_size * 0.5), "v": Vector2(0, 16), "life": 0.0, "max": 0.8, "c": Color("#8cc8ff"), "sweat": false})
	for arr in [drops, sparks]:
		for i in range(arr.size() - 1, -1, -1):
			var p: Dictionary = arr[i]
			p["life"] += delta
			p["p"] += p["v"] * delta
			if arr == drops:
				p["v"].y += 30.0 * delta
			else:
				p["v"] *= 0.92
			if p["life"] >= p["max"]:
				arr.remove_at(i)
	queue_redraw()


func _draw() -> void:
	var o := offset
	if shake > 0.0:
		o += Vector2(randf_range(-2.0, 2.0), randf_range(-1.0, 1.0)) * (shake / 0.5)
	if hop > 0.0:
		o.y -= absf(sin(hop * 14.0)) * 3.0
	if jump > 0.0:
		o.y -= sin((0.35 - jump) / 0.35 * PI) * 6.0
	if bounce:
		o.y -= absf(sin(t * 6.0 + bounce_phase)) * 5.0
	o = o.round()
	var fs := frame_size
	draw_rect(Rect2(o + Vector2(-1, -1), Vector2(fs + 2, fs + 2)), UiKit.OUTLINE)
	draw_rect(Rect2(o, Vector2(fs, fs)), accent.darkened(0.35) if not dim else accent.darkened(0.7))
	draw_rect(Rect2(o + Vector2(1, 1), Vector2(fs - 2, fs - 2)), UiKit.NAVY_DARK)
	var inner := Rect2(o + Vector2(2, 2), Vector2(fs - 4, fs - 4))
	if not hd:
		for i in 6:
			var c := accent.darkened(0.82 - i * 0.04)
			c.a = 1.0
			draw_rect(Rect2(inner.position.x, inner.position.y + inner.size.y * i / 6.0, inner.size.x, inner.size.y / 6.0 + 1), c)
	var tint := Color.WHITE
	match expr:
		"sad":
			tint = Color(0.84, 0.9, 1.0)
		"angry":
			tint = Color(1.0, 0.84, 0.82)
	if flash > 0.0:
		tint = tint.lerp(Color(1.0, 0.45, 0.45), flash / 0.45)
	if dim:
		tint = tint * Color(0.45, 0.45, 0.55)
	if tex != null:
		if hd:
			draw_texture_rect(tex, inner, false, tint)
		else:
			var avail := fs - 4.0
			var ps := floorf(avail / 96.0) * 96.0 if avail >= 96.0 else (48.0 if avail >= 48.0 else avail)
			var r := Rect2(o + Vector2((fs - ps) * 0.5, (fs - ps) * 0.5), Vector2(ps, ps))
			draw_texture_rect(tex, r, false, tint)
	if expr == "determined" and not dim:
		var a := 0.35 + 0.35 * sin(fx_t * 6.0)
		draw_rect(Rect2(o + Vector2(1, 1), Vector2(fs - 2, fs - 2)), Color(UiKit.GOLD.r, UiKit.GOLD.g, UiKit.GOLD.b, a), false, 1.0)
	draw_rect(Rect2(o, Vector2(fs, fs)), accent if not dim else accent.darkened(0.5), false, 1.0)
	for c in [Vector2(0, 0), Vector2(fs - 3, 0), Vector2(0, fs - 3), Vector2(fs - 3, fs - 3)]:
		draw_rect(Rect2(o + c, Vector2(3, 3)), accent.lightened(0.3) if not dim else accent.darkened(0.4))
	for p in drops:
		var al := 1.0 - float(p["life"]) / float(p["max"])
		var col: Color = p["c"]
		col.a = al
		var pp: Vector2 = (o + p["p"]).round()
		draw_rect(Rect2(pp, Vector2(2, 3)), col)
		draw_rect(Rect2(pp + Vector2(0, -1), Vector2(1, 1)), col)
	for p in sparks:
		var al2 := 1.0 - float(p["life"]) / float(p["max"])
		var col2: Color = p["c"]
		col2.a = al2
		var sp: Vector2 = (o + p["p"]).round()
		draw_rect(Rect2(sp, Vector2(2, 2)), col2)
		draw_rect(Rect2(sp + Vector2(-1, 0.5), Vector2(4, 1)), Color(col2.r, col2.g, col2.b, al2 * 0.5))
	if bubble != "" and bubble_t > 0.0 and not dim:
		var pop := clampf((1.6 - bubble_t) / 0.12, 0.0, 1.0)
		var bob := roundf(sin(fx_t * 5.0) * 1.0)
		PixelGlyph.draw_bubble(self, bubble, o + Vector2(fs - 10, 22 + bob), 2.0, pop)
