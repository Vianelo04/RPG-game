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
	accent = UiKit.GOLD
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
	match {"joy": "happy", "anger": "angry", "pain": "hurt"}.get(expr, expr):
		"fear":
			shake = 0.25
			bubble = "!"
			drops.append({"p": Vector2(frame_size * 0.8, frame_size * 0.2), "v": Vector2(5, 16), "life": 0.0, "max": 1.0, "c": Color("#9ad4ff"), "sweat": true})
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
		draw_texture_rect(Art.portrait_bg(), inner, false, Color(0.55, 0.55, 0.6) if dim else Color.WHITE)
		var hz := inner.position.y + inner.size.y * 0.78
		draw_rect(Rect2(inner.position.x, hz, inner.size.x, inner.end.y - hz), Color(0.05, 0.03, 0.1, 0.35))
		draw_rect(Rect2(inner.position.x + 4, inner.position.y + 4, inner.size.x - 8, inner.size.y - 8), Color(UiKit.GOLD.r, UiKit.GOLD.g, UiKit.GOLD.b, 0.18), false, 1.0)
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
			var avail := floorf(fs - 4.0)
			var tw := float(tex.get_width())
			var th := float(tex.get_height())
			var k := maxf(1.0, floorf(avail / tw))
			var vis := minf(th, floorf(avail / k))
			var vw := minf(tw, floorf(avail / k))
			var src := Rect2((tw - vw) * 0.5, th - vis, vw, vis)
			var dsz := Vector2(vw, vis) * k
			var dpos := (inner.position + Vector2((inner.size.x - dsz.x) * 0.5, inner.size.y - dsz.y)).floor()
			draw_texture_rect_region(tex, Rect2(dpos, dsz), src, tint)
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
		if bubble == "anger":
			_draw_vein(o + Vector2(fs - 16, 16 + bob), pop)
		else:
			PixelGlyph.draw_bubble(self, bubble, o + Vector2(fs - 10, 22 + bob), 2.0, pop)


func _draw_vein(c: Vector2, pop: float) -> void:
	var s := roundf(2.0 * pop)
	if s <= 0.0:
		return
	var red := Color("#ff3b4a")
	var dark := Color("#7a0a1a")
	var arms := [Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]
	for a: Vector2 in arms:
		var base := c + a * s * 1.5
		for k in 2:
			var col := dark if k == 0 else red
			var off := Vector2(1, 1) if k == 0 else Vector2.ZERO
			draw_rect(Rect2((base + off + Vector2(a.x * s, 0)).round(), Vector2(s * 2, s)), col)
			draw_rect(Rect2((base + off + Vector2(0, a.y * s)).round(), Vector2(s, s * 2)), col)
