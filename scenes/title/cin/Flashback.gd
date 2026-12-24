extends RefCounted

const K := preload("res://scenes/title/cin/CinKit.gd")

var p: CinematicPlayer
var sky: ColorRect
var paint: Array = []
var light: ColorRect
var ash: Array = []
var houses: Array = []
var lit := 0.35
var v: Dictionary = {}


func shots(player: CinematicPlayer) -> Array:
	p = player
	return [
		{"dur": 7.0, "build": _b1, "update": _u1, "text": "cin_fb_1", "text_at": 1.2, "fade_in": 1.4},
		{"dur": 6.0, "build": _b2, "update": _u2, "text": "cin_fb_2", "text_at": 0.5, "fade_in": 0.0},
		{"dur": 8.0, "build": _b3, "update": _u3, "say": {"char": "lyra", "expr": "determined", "key": "cin_fb_3", "at": 1.3, "cps": 22.0, "top": true}},
		{"dur": 7.0, "build": _b4, "update": _u4, "text": "cin_fb_4", "text_at": 0.6},
		{"dur": 6.0, "build": _b5, "update": _u5, "text": "cin_fb_5", "text_at": 0.9},
		{"dur": 8.0, "build": _b6, "update": _u6, "text": "cin_fb_6", "text_at": 4.8, "text_end": 7.7},
		{"dur": 6.0, "build": _b7, "update": _u7, "text": "cin_fb_7", "text_at": 0.9},
		{"dur": 8.0, "build": _b8, "update": _u8, "text": "cin_fb_8", "text_at": 0.8, "text_end": 6.4, "fade_out": 0.0},
		{"dur": 3.4, "build": _b9, "update": _u9, "fade_in": 0.0, "fade_out": 0.0},
	]


func skip_index() -> int:
	return 8


func on_skip(_pl: CinematicPlayer) -> void:
	Music.stop(0.6)


func on_finish(_pl: CinematicPlayer) -> void:
	pass


func _reset() -> void:
	paint.clear()
	ash.clear()
	sky = null
	light = null
	v = {}


func _redraw() -> void:
	for n in paint:
		if is_instance_valid(n):
			n.queue_redraw()


func _step_ash(dt: float) -> void:
	for a in ash:
		if is_instance_valid(a):
			a.step(dt)


func _mountains(ci: CanvasItem, base: float, col: Color, cap: Color, seed_off: float) -> void:
	var f := func(x: float) -> float:
		return base - 34.0 * absf(sin(x * 0.011 + seed_off)) - 16.0 * absf(sin(x * 0.027 + seed_off * 2.0)) - 6.0 * sin(x * 0.09)
	var pts := K.hill_points(-40, 680, 420.0, f, 2)
	ci.draw_colored_polygon(pts, col)
	for i in range(1, pts.size() - 2):
		var a := pts[i]
		var b := pts[i + 1]
		if a.y < base - 36.0:
			ci.draw_line(a, b, cap, 1.0)


func _hills(ci: CanvasItem, base: float, amp: float, freq: float, col: Color, off: float) -> PackedVector2Array:
	var f := func(x: float) -> float:
		return base - amp * (0.5 + 0.5 * sin(x * freq + off)) - amp * 0.3 * sin(x * freq * 2.7 + off * 1.7)
	var pts := K.hill_points(-40, 680, 420.0, f, 2)
	ci.draw_colored_polygon(pts, col)
	return pts


func _village_scene(stage: Node2D, top: float) -> void:
	sky = K.sky(stage, Rect2(-20, top, 680, 360.0 - top + 4.0))
	K.setp(sky, "band", 0.2)
	K.setp(sky, "bands", 18.0)
	houses = K.make_houses(3, -12, 660, 354, 36, 62)
	var pal := K.night_pal()
	paint.append(K.painter(stage, func(ci: CanvasItem) -> void:
		var drain := float(v.get("drain", 0.0))
		var mcol := Color("#1a2150").lerp(Color("#2c2c38"), drain)
		var cap := Color("#5a6aa8").lerp(Color("#7a7a88"), drain)
		_mountains(ci, 292.0, mcol, cap, 0.7)
		var hpts := _hills(ci, 322.0, 16.0, 0.02, Color("#121838").lerp(Color("#22222b"), drain), 1.3)
		for i in 26:
			var x := -20.0 + float(i) * 27.0 + 9.0 * sin(float(i) * 3.1)
			var hy := 322.0 - 16.0 * (0.5 + 0.5 * sin(x * 0.02 + 1.3)) - 4.8 * sin(x * 0.054 + 2.2) + 2.0
			K.pine(ci, x, hy, 18.0 + 8.0 * absf(sin(float(i) * 1.7)), Color("#0b1030").lerp(Color("#1c1c24"), drain), Color("#1d2858").lerp(Color("#33333d"), drain))
		var t := float(v.get("t", 0.0))
		for hs in houses:
			K.draw_house(ci, hs, pal, lit, t)
		ci.draw_rect(Rect2(-40, 352, 720, 40), Color("#070a18"))
	))


func _b1(stage: Node2D) -> void:
	_reset()
	lit = 0.3
	Music.play("sad")
	_village_scene(stage, -160.0)
	p.cam(1.0, Vector2(320, 20))


func _u1(t: float, _dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t + 3.0)
	K.setp(sky, "aurora", 1.05)
	var e := K.ease_io(K.seg(t, 0.2, 6.6))
	p.cam(1.0, Vector2(320, lerpf(20.0, 204.0, e)))
	_redraw()


func _b2(stage: Node2D) -> void:
	_reset()
	lit = 0.3
	_village_scene(stage, -160.0)
	p.cam(1.0, Vector2(320, 204))


func _u2(t: float, _dt: float) -> void:
	v["t"] = t + 7.0
	K.setp(sky, "t", t + 10.0)
	var flicks := [1.1, 2.2, 3.2]
	var levels := [1.05, 0.72, 0.45, 0.2]
	var desats := [0.0, 0.35, 0.7, 0.95]
	var stage_i := 0
	var off := false
	for i in flicks.size():
		var f: float = flicks[i]
		if t >= f:
			stage_i = i + 1
		if t >= f and t < f + 0.1:
			off = true
		if t >= f + 0.16 and t < f + 0.22:
			off = true
		if p.cue(f):
			p.shake(2.0, 0.18)
			Sfx.play("debuff", 0.55 - float(i) * 0.08)
	var a: float = levels[stage_i]
	K.setp(sky, "aurora", 0.0 if off else a)
	K.setp(sky, "desat", desats[stage_i])
	K.setp(sky, "ashen", K.seg(t, 1.0, 6.0) * 0.35)
	K.setp(sky, "stars", 1.0 - K.seg(t, 2.0, 5.0) * 0.7)
	v["drain"] = K.seg(t, 1.2, 6.0) * 0.5
	lit = lerpf(0.3, 1.0, K.seg(t, 1.4, 5.6))
	_redraw()


func _room_floor(ci: CanvasItem, w: int, wall_h: int, total_h: int) -> void:
	var wall := Art.tile_small("interior", "wall")
	var floor_t := Art.tile_small("interior", "floor")
	var y := 0
	while y < wall_h:
		var x := 0
		while x < w:
			ci.draw_texture(wall, Vector2(x, y), Color(0.78, 0.74, 0.8))
			x += 16
		y += 16
	ci.draw_rect(Rect2(0, wall_h - 3, w, 3), Color("#2a1a10"))
	y = wall_h
	while y < total_h:
		var x := 0
		while x < w:
			ci.draw_texture(floor_t, Vector2(x, y))
			x += 16
		y += 16
	ci.draw_rect(Rect2(0, wall_h, w, 1), Color("#1a100a"))


func _b3(stage: Node2D) -> void:
	_reset()
	var room := K.node(stage, Vector2.ZERO, 2.0)
	v["flash"] = 0.0
	paint.append(K.painter(room, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		_room_floor(ci, 320, 144, 192)
		ci.draw_rect(Rect2(0, 10, 320, 7), Color("#3a2418"))
		ci.draw_rect(Rect2(0, 17, 320, 1), Color("#1a0e08"))
		ci.draw_rect(Rect2(88, 17, 6, 127), Color("#4a2e1a"))
		ci.draw_rect(Rect2(93, 17, 1, 127), Color("#2a1a10"))
		var fl := float(v.get("flash", 0.0))
		ci.draw_rect(Rect2(102, 38, 36, 44), Color("#2a1a10"))
		var pane := Color("#141c44").lerp(Color("#d8d8e8"), fl)
		ci.draw_rect(Rect2(105, 41, 14, 18), pane)
		ci.draw_rect(Rect2(121, 41, 14, 18), pane)
		ci.draw_rect(Rect2(105, 61, 14, 18), pane.darkened(0.1))
		ci.draw_rect(Rect2(121, 61, 14, 18), pane.darkened(0.1))
		if fl < 0.2:
			ci.draw_rect(Rect2(109, 45, 1, 1), Color("#cfd8ff"))
			ci.draw_rect(Rect2(129, 50, 1, 1), Color("#a8b4e8"))
			ci.draw_rect(Rect2(124, 66, 1, 1), Color("#8a96c8"))
		ci.draw_rect(Rect2(100, 82, 40, 3), Color("#5a3a22"))
		ci.draw_rect(Rect2(14, 64, 70, 80), Color("#3c3c48"))
		for row in 10:
			var yy := 66 + row * 8
			ci.draw_rect(Rect2(14, yy + 7, 70, 1), Color("#26262f"))
			var sx := 14 + (row % 2) * 6
			while sx < 84:
				ci.draw_rect(Rect2(sx, yy, 1, 7), Color("#26262f"))
				ci.draw_rect(Rect2(sx + 1, yy, 10, 1), Color("#52525e"))
				sx += 12
		ci.draw_rect(Rect2(10, 92, 78, 6), Color("#5a3a22"))
		ci.draw_rect(Rect2(10, 97, 78, 1), Color("#2a1a10"))
		ci.draw_rect(Rect2(28, 104, 42, 40), Color("#0c0606"))
		ci.draw_rect(Rect2(31, 136, 36, 5), Color("#3a2416"))
		for i in 6:
			var fx := 33.0 + float(i) * 6.0
			var fh := 12.0 + 7.0 * absf(sin(t * 7.0 + float(i) * 1.9)) + 3.0 * sin(t * 13.0 + float(i))
			ci.draw_colored_polygon(PackedVector2Array([Vector2(fx - 4, 138), Vector2(round(fx + sin(t * 9.0 + i) * 2.0), round(138 - fh)), Vector2(fx + 4, 138)]), Color("#ff6a2a"))
			ci.draw_colored_polygon(PackedVector2Array([Vector2(fx - 2, 138), Vector2(round(fx + sin(t * 11.0 + i) * 1.5), round(138 - fh * 0.6)), Vector2(fx + 2, 138)]), Color("#ffd070"))
		var shelf := Art.tile_small("interior", "bookshelf")
		ci.draw_texture(shelf, Vector2(146, 96))
		ci.draw_texture(shelf, Vector2(162, 96))
		ci.draw_texture(shelf, Vector2(146, 112))
		ci.draw_texture(shelf, Vector2(162, 112))
		ci.draw_texture(shelf, Vector2(146, 128))
		ci.draw_texture(shelf, Vector2(162, 128))
		ci.draw_texture(Art.tile_small("interior", "barrel"), Vector2(124, 128))
		var nook := PackedVector2Array([Vector2(196, 144), Vector2(316, 44), Vector2(320, 44), Vector2(320, 144)])
		ci.draw_colored_polygon(nook, Color("#1e140e"))
		for i in 6:
			ci.draw_rect(Rect2(204 + i * 20, 44, 1, 100), Color("#150e09"))
		for i in 11:
			var sx := 196 + i * 12
			var sy := 144 - (i + 1) * 10
			ci.draw_rect(Rect2(sx, sy, 13, 10), Color("#4a2e1a"))
			ci.draw_rect(Rect2(sx, sy, 13, 2), Color("#7a5030"))
			ci.draw_rect(Rect2(sx, sy + 9, 13, 1), Color("#2a1a10"))
		ci.draw_line(Vector2(196, 145), Vector2(320, 41), Color("#2a1a10"), 2.0)
		var kid := Art.walk_frame_small("aren", "down")
		K.sprite(ci, kid, Vector2(231, 129), 0.875, 17, Color(0.78, 0.78, 0.9))
		ci.draw_rect(Rect2(212, 114, 54, 6), Color("#1a0e08"))
		ci.draw_rect(Rect2(213, 115, 52, 4), Color("#6a4428"))
		ci.draw_rect(Rect2(213, 115, 52, 1), Color("#8a5a34"))
		ci.draw_rect(Rect2(216, 119, 4, 25), Color("#4a2e1a"))
		ci.draw_rect(Rect2(258, 119, 4, 25), Color("#4a2e1a"))
		ci.draw_rect(Rect2(216, 119, 1, 25), Color("#2a1a10"))
		ci.draw_rect(Rect2(258, 119, 1, 25), Color("#2a1a10"))
		ci.draw_rect(Rect2(226, 108, 6, 7), Color("#c8c0b0"))
		ci.draw_rect(Rect2(227, 106, 4, 2), Color("#ffd070"))
	))
	light = K.light(room, Rect2(0, 0, 320, 180))
	K.setp(light, "ambient", Color("#06040e"))
	K.setp(light, "darkness", 0.74)
	K.setp(light, "lc0", Color("#ff9a4a"))
	K.setp(light, "lc1", Color("#7affc0"))
	K.setp(light, "lc2", Color("#d8d8f0"))
	paint.append(K.painter(room, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		var push := 3.0 * sin(PI * K.seg(t, 0.9, 2.4))
		var lean := 1.0 if t > 2.6 and t < 6.8 else 0.0
		var lx := 196.0 + push + lean
		var ly := 124.0
		K.sprite(ci, Art.walk_frame_small("lyra", "right"), Vector2(round(lx), ly), 1.0, 20, Color(0.82, 0.8, 0.9))
		var pulse := 0.6 + 0.4 * sin(t * 3.2)
		var neck := Vector2(round(lx) + 10.0, ly + 13.0)
		K.glow(ci, neck, 7.0 + 2.0 * pulse, Color(0.5, 1.0, 0.75, 0.55 * pulse + 0.2))
		ci.draw_rect(Rect2(neck.x, neck.y, 1, 2), Color("#bfffe0"))
		var cx := 47.0
		K.glow(ci, Vector2(cx, 128), 10.0 + 2.0 * sin(t * 8.0), Color(1.0, 0.65, 0.3, 0.35))
	))
	p.cam(1.0, Vector2(320, 180))


func _u3(t: float, _dt: float) -> void:
	v["t"] = t
	var fl := 0.0
	for f in [2.8, 2.98, 5.6]:
		if t >= f and t < f + 0.09:
			fl = 1.0
		if p.cue(f):
			p.shake(1.0, 0.1)
	v["flash"] = fl
	var fk := 0.92 + 0.08 * sin(t * 11.0) * sin(t * 5.3)
	K.setp(light, "l0", Vector4(47, 126, 150.0 * fk, 0.95))
	var push := 3.0 * sin(PI * K.seg(t, 0.9, 2.4))
	var pulse := 0.6 + 0.4 * sin(t * 3.2)
	K.setp(light, "l1", Vector4(206.0 + push, 137, 34.0, 0.55 * pulse + 0.25))
	K.setp(light, "l2", Vector4(120, 60, 220.0, fl * 0.9))
	var e := K.ease_io(K.seg(t, 0.0, 8.0))
	p.cam(lerpf(1.0, 1.15, e), Vector2(lerpf(320.0, 410.0, e), lerpf(180.0, 214.0, e)))
	_redraw()


func _b4(stage: Node2D) -> void:
	_reset()
	var room := K.node(stage, Vector2(0, -12), 3.0)
	v["open"] = 0.0
	paint.append(K.painter(room, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		var op := float(v.get("open", 0.0))
		_room_floor(ci, 214, 100, 136)
		ci.draw_rect(Rect2(0, 6, 214, 5), Color("#3a2418"))
		ci.draw_rect(Rect2(40, 11, 4, 89), Color("#4a2e1a"))
		ci.draw_rect(Rect2(170, 11, 4, 89), Color("#4a2e1a"))
		var ox := 96
		var oy := 56
		var ow := 22
		var oh := 44
		var n := 11
		for i in n:
			var f := float(i) / float(n - 1)
			ci.draw_rect(Rect2(ox, oy + int(f * oh * 0.7), ow, int(ceil(oh * 0.7 / n)) + 1), Color("#8f86b4").lerp(Color("#d6cfe4"), f))
		ci.draw_rect(Rect2(ox, oy + 30, ow, 14), Color("#5e5a70"))
		ci.draw_rect(Rect2(ox + 2, oy + 27, 5, 3), Color("#3f3c4e"))
		ci.draw_rect(Rect2(ox + 12, oy + 26, 7, 4), Color("#3f3c4e"))
		ci.draw_rect(Rect2(ox + 9, oy + 30, 2, 14), Color("#7a7690"))
		for i in 3:
			var sx := ox + 4 + i * 6 + int(t * 3.0) % 3
			ci.draw_rect(Rect2(sx, oy + 6 + i * 7, 1, 1), Color("#ffffff"))
		var w := int(round(float(ow) * (1.0 - op * 0.86)))
		if w > 0:
			ci.draw_rect(Rect2(ox, oy, w, oh), Color("#5a3a22"))
			var px := ox + 4
			while px < ox + w:
				ci.draw_rect(Rect2(px, oy, 1, oh), Color("#3e2616"))
				px += 5
			ci.draw_rect(Rect2(ox + w - 1, oy, 1, oh), Color("#8a5a34") if op > 0.05 else Color("#3e2616"))
			if w > 6:
				ci.draw_rect(Rect2(ox + w - 4, oy + 24, 2, 2), Color("#d8b25a"))
		ci.draw_rect(Rect2(ox - 4, oy - 4, ow + 8, 4), Color("#2e1c10"))
		ci.draw_rect(Rect2(ox - 4, oy, 4, oh), Color("#3a2414"))
		ci.draw_rect(Rect2(ox + ow, oy, 4, oh), Color("#3a2414"))
		if op > 0.0:
			var spill := PackedVector2Array([Vector2(ox, 100), Vector2(ox + ow, 100), Vector2(ox + ow + 46.0 * op, 136), Vector2(ox - 34.0 * op, 136)])
			ci.draw_colored_polygon(spill, Color(0.85, 0.8, 0.95, 0.28 * op))
		ci.draw_texture(Art.tile_small("interior", "crate"), Vector2(60, 84))
		ci.draw_texture(Art.tile_small("interior", "barrel"), Vector2(140, 84))
	))
	var a1 := K.Ash.new()
	a1.vel = Vector2(-9, 11)
	a1.sway = 6.0
	a1.spawn = Rect2(97, 57, 20, 30)
	a1.color = Color("#e2dcef")
	a1.color2 = Color("#9d97b0")
	a1.density = 0.0
	room.add_child(a1)
	a1.setup(Rect2(0, 40, 214, 100), 70, 5)
	var a2 := K.Ash.new()
	a2.vel = Vector2(12, 10)
	a2.sway = 6.0
	a2.spawn = Rect2(97, 57, 20, 30)
	a2.color = Color("#e2dcef")
	a2.color2 = Color("#9d97b0")
	a2.density = 0.0
	room.add_child(a2)
	a2.setup(Rect2(0, 40, 214, 100), 70, 9)
	ash = [a1, a2]
	light = K.light(room, Rect2(0, 0, 214, 136))
	K.setp(light, "ambient", Color("#05040c"))
	K.setp(light, "darkness", 0.8)
	K.setp(light, "lc0", Color("#d8d0f0"))
	K.setp(light, "lc1", Color("#b8b0d8"))
	K.setp(light, "lc2", Color("#ff9a4a"))
	K.setp(light, "tint", 0.12)
	paint.append(K.painter(room, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		var op := float(v.get("open", 0.0))
		var dir := "up"
		var frame := -1
		var y := 76.0
		var s := 1.0
		var alpha := 1.0
		if t >= 2.2 and t < 2.85:
			dir = "down"
		elif t >= 2.85:
			var wt := K.seg(t, 2.95, 4.6)
			frame = int(t * 8.0) % 4
			y = lerpf(76.0, 58.0, wt)
			s = lerpf(1.0, 0.72, wt)
			alpha = 1.0 - K.seg(t, 4.1, 4.6)
		if alpha <= 0.0:
			return
		var tex := Art.walk_frame_small("lyra", dir, frame)
		var sw := 16.0 * s
		var pos := Vector2(round(107.0 - sw / 2.0), round(y + 24.0 - 24.0 * s))
		if op > 0.05:
			var rim := Color(0.9, 0.86, 1.0, op * alpha)
			K.sprite(ci, tex, pos + Vector2(-1, 0), s, -1, rim)
			K.sprite(ci, tex, pos + Vector2(1, 0), s, -1, rim)
			K.sprite(ci, tex, pos + Vector2(0, -1), s, -1, rim)
		var dark := Color(0.09, 0.07, 0.15, alpha)
		var base := Color(0.55, 0.52, 0.62, alpha)
		var mod := base.lerp(dark, clampf(op * 1.4, 0.0, 1.0))
		if dir == "down":
			mod = mod.lerp(Color(0.5, 0.48, 0.6, alpha), 0.45)
		K.sprite(ci, tex, pos, s, -1, mod)
		if t < 2.9:
			var pulse := 0.6 + 0.4 * sin(t * 3.0)
			var nk := pos + Vector2(8, 13) if dir == "down" else pos + Vector2(8, 12)
			if dir == "down":
				K.glow(ci, nk, 4.0 + pulse * 2.0, Color(0.5, 1.0, 0.75, 0.6))
	))
	p.cam(1.0, Vector2(320, 180))


func _u4(t: float, dt: float) -> void:
	v["t"] = t
	var op := K.ease_io(K.seg(t, 0.8, 1.5))
	if t > 4.6:
		op = 0.9 + 0.1 * sin((t - 4.6) * 2.4)
	v["open"] = op
	if p.cue(0.8):
		Sfx.play("open", 0.8)
	if p.cue(1.0):
		Sfx.play("debuff", 0.5)
	for a in ash:
		a.density = K.seg(t, 1.0, 2.0)
	_step_ash(dt)
	K.setp(light, "l0", Vector4(107, 74, 72.0 * op + 1.0, 0.95 * op))
	K.setp(light, "l1", Vector4(107, 116, 60.0 * op + 1.0, 0.7 * op))
	K.setp(light, "l2", Vector4(0, 120, 60.0, 0.25))
	p.cam(1.0, Vector2(320, 180))
	_redraw()


func _b5(stage: Node2D) -> void:
	_reset()
	var room := K.node(stage, Vector2.ZERO, 4.0)
	paint.append(K.painter(room, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		_room_floor(ci, 160, 78, 96)
		ci.draw_rect(Rect2(0, 0, 160, 78), Color(0.02, 0.01, 0.05, 0.45))
		var sw := 0.7 + 0.3 * sin(t * 2.4)
		var dw := int(round(9.0 * sw))
		ci.draw_rect(Rect2(20, 30, 12, 34), Color("#2a1a10"))
		ci.draw_rect(Rect2(21, 31, dw, 33), Color("#cfc6e0"))
		ci.draw_rect(Rect2(21, 52, dw, 12), Color("#8a849e"))
		ci.draw_rect(Rect2(0, 0, 160, 20), Color("#3a2416"))
		for i in 6:
			ci.draw_rect(Rect2(i * 28 + 6, 0, 1, 20), Color("#2a180c"))
		ci.draw_rect(Rect2(0, 18, 160, 2), Color("#5a3a22"))
		ci.draw_rect(Rect2(0, 20, 160, 1), Color("#1a0e08"))
		ci.draw_rect(Rect2(6, 20, 7, 62), Color("#4a2e1a"))
		ci.draw_rect(Rect2(6, 20, 2, 62), Color("#2a1a10"))
		ci.draw_rect(Rect2(147, 20, 7, 62), Color("#4a2e1a"))
		ci.draw_rect(Rect2(147, 20, 2, 62), Color("#2a1a10"))
	))
	var kidp := K.painter(stage, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		var hd := Art.portrait("aren", "neutral")
		if hd == null:
			return
		var tremble := 0.0
		if t < 3.2:
			tremble = 2.0 if int(t * 12.0) % 2 == 0 else 0.0
		var jolt := -6.0 * (1.0 - K.seg(t, 3.2, 3.5)) if t >= 3.2 else 0.0
		var r := Rect2(212 + tremble, 92 + jolt, 216, 216)
		ci.draw_rect(r.grow(2), Color(0.05, 0.03, 0.08, 0.9))
		var tint := Color(0.5, 0.52, 0.7) if t < 3.2 else Color(0.66, 0.66, 0.84)
		ci.draw_texture_rect(hd, r, false, tint)
		ci.draw_rect(r, Color(0.08, 0.06, 0.2, 0.25))
		ci.draw_rect(Rect2(r.position, Vector2(r.size.x, 34)), Color(0.02, 0.02, 0.08, 0.35))
		for k in 2:
			var tear := fmod(t * 0.7 + k * 0.45, 1.0)
			var tx := r.position.x + (88.0 if k == 0 else 134.0)
			var ty := r.position.y + 104.0 + tear * 40.0
			ci.draw_rect(Rect2(roundf(tx), roundf(ty), 3, 6), Color(0.75, 0.9, 1.0, 0.9 * (1.0 - tear)))
	)
	kidp.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	paint.append(kidp)
	var a := K.Ash.new()
	a.vel = Vector2(12, 5)
	a.sway = 4.0
	a.spawn = Rect2(18, 30, 10, 30)
	a.color = Color("#dcd6ea")
	a.color2 = Color("#8f8aa3")
	a.settle_y = 78.0
	a.settle_max = 120
	room.add_child(a)
	a.setup(Rect2(0, 20, 160, 70), 26, 3)
	ash = [a]
	light = K.light(room, Rect2(0, 0, 160, 96))
	K.setp(light, "ambient", Color("#05040c"))
	K.setp(light, "darkness", 0.66)
	K.setp(light, "lc0", Color("#c8c0e8"))
	K.setp(light, "tint", 0.1)
	K.setp(light, "steps", 4.0)
	p.cam(1.0, Vector2(320, 190))


func _u5(t: float, dt: float) -> void:
	v["t"] = t
	if p.cue(3.2):
		Sfx.play("cursor", 0.6)
	_step_ash(dt)
	var sw := 0.7 + 0.3 * sin(t * 2.4)
	K.setp(light, "l0", Vector4(26, 48, 150.0, 0.45 + 0.25 * sw))
	K.setp(light, "l1", Vector4(80, 50, 46.0, 0.3))
	var e := K.ease_io(K.seg(t, 0.0, 6.0))
	var z := lerpf(1.0, 1.1, e)
	p.cam(z, Vector2(320, lerpf(190.0, 180.0, e)))
	p.stage.position += Vector2(round(sin(t * 1.7)), round(sin(t * 2.3 + 1.0)))
	_redraw()


func _hill_y(x: float) -> float:
	var d := (x - 400.0) / 230.0
	return minf(150.0 + d * d * 170.0 + 3.0 * sin(x * 0.08), 360.0)


func _path_points() -> PackedVector2Array:
	return PackedVector2Array([Vector2(292, 352), Vector2(318, 318), Vector2(362, 290), Vector2(338, 262), Vector2(380, 236), Vector2(362, 212), Vector2(392, 188), Vector2(386, 168), Vector2(400, 152)])


func _along(pts: PackedVector2Array, f: float) -> Vector2:
	var total := 0.0
	for i in range(1, pts.size()):
		total += pts[i - 1].distance_to(pts[i])
	var want := total * clampf(f, 0.0, 1.0)
	for i in range(1, pts.size()):
		var d := pts[i - 1].distance_to(pts[i])
		if want <= d:
			return pts[i - 1].lerp(pts[i], want / maxf(d, 0.001))
		want -= d
	return pts[pts.size() - 1]


func _b6(stage: Node2D) -> void:
	_reset()
	sky = K.sky(stage, Rect2(-20, -330, 680, 694))
	K.setp(sky, "band", 0.4)
	K.setp(sky, "focus_x", 0.618)
	K.setp(sky, "desat", 0.25)
	K.setp(sky, "bands", 22.0)
	K.setp(sky, "amp", 0.6)
	K.setp(sky, "stars", 0.35)
	houses = K.make_houses(11, -20, 660, 378, 40, 66)
	var pal := K.night_pal()
	pal["wall"] = Color("#1c1e34")
	pal["wall2"] = Color("#20203a")
	pal["roof"] = Color("#24203a")
	pal["roof2"] = Color("#1e2038")
	pal.erase("smoke")
	v["after"] = 0.0
	paint.append(K.painter(stage, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		var after := float(v.get("after", 0.0))
		var hc := Color("#151a36").lerp(Color("#26262e"), after)
		_mountains(ci, 210.0, Color("#10142c").lerp(Color("#30303a"), after), Color("#2a3260").lerp(Color("#55555f"), after), 2.1)
		var pts := K.hill_points(-40, 680, 420.0, _hill_y, 2)
		ci.draw_colored_polygon(pts, hc)
		for i in range(1, pts.size() - 2):
			if pts[i].x < 400:
				ci.draw_rect(Rect2(pts[i].x, pts[i].y, 2, 1), Color("#2c3668").lerp(Color("#3a3a46"), after))
		var path := _path_points()
		for i in range(1, path.size()):
			ci.draw_line(path[i - 1], path[i], Color("#2a3058").lerp(Color("#3c3c48"), after), 3.0)
			ci.draw_line(path[i - 1], path[i], Color("#3a4278").lerp(Color("#4a4a56"), after), 1.0)
		for i in 14:
			var x := 200.0 + float(i) * 33.0 + 11.0 * sin(float(i) * 2.3)
			if absf(x - 400.0) < 40.0:
				continue
			K.pine(ci, x, _hill_y(x) + 6.0, 12.0 + 6.0 * absf(sin(float(i))), Color("#0b0f26").lerp(Color("#1f1f27"), after), Color("#1d2650").lerp(Color("#34343e"), after))
		var orb := float(v.get("orb", 0.0))
		if orb > 0.0:
			var c := Vector2(400, 140)
			K.dither_disc(ci, c, orb * 3.2, Color(0.45, 1.0, 0.7, 0.35))
			K.dither_disc(ci, c, orb * 1.9, Color(0.7, 1.0, 0.85, 0.6))
			ci.draw_circle(c, maxf(1.0, orb * 0.8), Color(1, 1, 0.92))
			var lr := orb * 5.0
			ci.draw_line(c - Vector2(lr, 0), c + Vector2(lr, 0), Color(0.8, 1.0, 0.9, 0.5), 1.0)
			ci.draw_line(c - Vector2(0, lr * 0.6), c + Vector2(0, lr * 0.6), Color(0.8, 1.0, 0.9, 0.4), 1.0)
		var lf := float(v.get("lyra", -1.0))
		if lf >= 0.0 and lf < 1.0:
			var lp := _along(path, lf)
			var tex := Art.walk_frame_small("lyra", "up", int(t * 10.0) % 4)
			K.sprite(ci, tex, (lp - Vector2(8, 24)).round(), 1.0, -1, Color(0.62, 0.66, 0.8))
			ci.draw_rect(Rect2(round(lp.x), round(lp.y) - 12, 1, 1), Color("#bfffe0"))
		for hs in houses:
			K.draw_house(ci, hs, pal, 0.5 * (1.0 - after), t)
	))
	var a := K.Ash.new()
	a.vel = Vector2(5, 20)
	a.sway = 9.0
	a.density = 0.0
	stage.add_child(a)
	a.setup(Rect2(-20, -330, 680, 700), 520, 21)
	ash = [a]
	p.cam(1.0, Vector2(330, 200))


func _u6(t: float, dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t + 20.0)
	var out_t := 4.25
	var col := K.seg(t, 0.4, 3.7)
	K.setp(sky, "narrow", lerpf(0.35, 1.0, col))
	K.setp(sky, "band", lerpf(0.36, 0.46, col))
	K.setp(sky, "amp", lerpf(0.6, 0.05, col))
	var orb := 0.0
	if t < out_t:
		orb = lerpf(4.0, 6.0, K.seg(t, 0.0, 2.6)) * (1.0 - K.seg(t, 3.5, out_t) * 0.85) + 0.6 * sin(t * 9.0)
	v["orb"] = maxf(orb, 0.0)
	v["lyra"] = K.seg(t, 0.2, 4.0) * 0.97 if t < 4.0 else -1.0
	if t < out_t:
		K.setp(sky, "aurora", lerpf(0.95, 0.5, col))
	else:
		K.setp(sky, "aurora", 0.0)
	if p.cue(3.5):
		Sfx.play("debuff", 0.4)
	if p.cue(out_t):
		Music.stop(0.05)
		p.shake(2.0, 0.2)
	if p.cue(out_t + 1.5):
		Music.play("sad")
	var fl := 1.0 if t >= out_t and t < out_t + 0.07 else 0.0
	p.cover_color = Color.WHITE if fl > 0.0 else Color.BLACK
	p.cover_extra = fl
	var after := K.seg(t, out_t, out_t + 1.4)
	v["after"] = after
	K.setp(sky, "ashen", after * 0.9)
	K.setp(sky, "stars", 0.35 * (1.0 - after))
	for a in ash:
		a.density = K.seg(t, out_t + 0.1, out_t + 2.0)
	_step_ash(dt)
	var cy := lerpf(200.0, 150.0, K.ease_io(K.seg(t, 0.0, out_t)))
	cy = lerpf(cy, -40.0, K.ease_io(K.seg(t, out_t + 0.4, 7.8)))
	p.cam(1.0, Vector2(340, cy))
	_redraw()


func _crest_y(x: float) -> float:
	var d := (x - 380.0) / 150.0
	return 214.0 + d * d * 46.0


func _b7(stage: Node2D) -> void:
	_reset()
	sky = K.sky(stage, Rect2(-40, -40, 720, 440))
	K.setp(sky, "ashen", 1.0)
	K.setp(sky, "aurora", 0.0)
	K.setp(sky, "stars", 0.0)
	K.setp(sky, "bands", 16.0)
	K.setp(sky, "ash_top", Color("#1f1f27"))
	K.setp(sky, "ash_bot", Color("#6b6b78"))
	paint.append(K.painter(stage, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		_hills(ci, 262.0, 20.0, 0.013, Color("#55555f"), 0.4)
		_hills(ci, 286.0, 18.0, 0.021, Color("#45454f"), 2.0)
		for i in 7:
			var hx := 70.0 + float(i) * 22.0
			var hy := 300.0 + 2.0 * sin(float(i) * 2.0)
			ci.draw_rect(Rect2(hx, hy - 6, 10, 6), Color("#30303a"))
			ci.draw_colored_polygon(PackedVector2Array([Vector2(hx - 2, hy - 6), Vector2(hx + 5, hy - 11), Vector2(hx + 12, hy - 6)]), Color("#2a2a33"))
			if i % 3 != 1:
				ci.draw_rect(Rect2(hx + 4, hy - 4, 1, 1), Color("#a8986a"))
		ci.draw_rect(Rect2(-40, 306, 720, 60), Color("#3a3a44"))
		var mx := float(v.get("mx", 372.0))
		var flip := bool(v.get("flip", false))
		var sink := float(v.get("sink", 0.0))
		var my := _crest_y(mx + 7.0) - 18.0 + sink
		K.sprite(ci, K.art("monk"), Vector2(round(mx), round(my)), 1.0, -1, Color.WHITE, flip)
		var em := float(v.get("ember", 0.0))
		if em > 0.0:
			var hand := Vector2(round(mx) + (2.0 if flip else 11.0), round(my) + 8.0)
			K.dither_disc(ci, hand, 2.0 + em * 4.0, Color(1.0, 0.45, 0.15, 0.55 * em))
			ci.draw_rect(Rect2(hand.x, hand.y, 1, 1), Color(1.0, 0.85, 0.5, em))
		var pts := K.hill_points(-40, 680, 420.0, _crest_y, 1)
		ci.draw_colored_polygon(pts, Color("#24242c"))
		for i in range(1, pts.size() - 2, 3):
			ci.draw_rect(Rect2(pts[i].x, pts[i].y, 1, 1), Color("#4a4a55"))
		for i in 6:
			var gx := 250.0 + float(i) * 52.0
			ci.draw_rect(Rect2(gx, round(_crest_y(gx)) - 2, 1, 2), Color("#24242c"))
			ci.draw_rect(Rect2(gx + 2, round(_crest_y(gx + 2.0)) - 3, 1, 3), Color("#24242c"))
	))
	var a := K.Ash.new()
	a.vel = Vector2(10, 18)
	a.sway = 8.0
	stage.add_child(a)
	a.setup(Rect2(-40, -40, 720, 440), 240, 33)
	ash = [a]
	p.cam(1.0, Vector2(320, 196))


func _u7(t: float, dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t)
	v["ember"] = sin(PI * K.seg(t, 1.6, 2.6))
	if p.cue(1.7):
		Sfx.play("magic", 0.45)
	v["flip"] = t >= 3.2
	var wt := K.seg(t, 3.4, 6.0)
	v["mx"] = 372.0 + wt * 26.0
	v["sink"] = maxf(0.0, wt * 26.0 - 4.0) * 0.75
	_step_ash(dt)
	p.cam(1.0, Vector2(lerpf(320.0, 338.0, K.seg(t, 0.0, 6.0)), 196.0))
	_redraw()


func _b8(stage: Node2D) -> void:
	_reset()
	sky = K.sky(stage, Rect2(-40, -40, 720, 280))
	K.setp(sky, "top_col", Color("#4f5c5a"))
	K.setp(sky, "bot_col", Color("#9fb3a0"))
	K.setp(sky, "stars", 0.0)
	K.setp(sky, "aurora", 0.32)
	K.setp(sky, "desat", 0.55)
	K.setp(sky, "band", 0.32)
	K.setp(sky, "amp", 0.5)
	K.setp(sky, "c1", Color("#b8e8c0"))
	K.setp(sky, "c2", Color("#c8c0d8"))
	K.setp(sky, "bands", 12.0)
	houses = K.make_houses(21, -30, 680, 206, 30, 50)
	var pal := K.dawn_pal()
	var rng := RandomNumberGenerator.new()
	rng.seed = 88
	var specks := []
	for i in 700:
		var sx := rng.randf_range(40, 600)
		var sy := rng.randf_range(228, 300)
		if sy > 262 and rng.randf() < 0.65:
			continue
		specks.append(Vector3(round(sx), round(sy), rng.randf()))
	paint.append(K.painter(stage, func(ci: CanvasItem) -> void:
		var tints := [Color(0.35, 0.22, 0.15, 0.28), Color(0.2, 0.24, 0.35, 0.22), Color(0.3, 0.3, 0.2, 0.2), Color(0.05, 0.04, 0.05, 0.4)]
		var hi := 0
		for hs in houses:
			K.draw_house(ci, hs, pal, 0.0, 0.0)
			var hx := float(hs["x"])
			var hw := float(hs["w"])
			var top := float(hs["base"]) - float(hs["h"]) - float(hs["roof"])
			ci.draw_rect(Rect2(hx, top, hw, float(hs["base"]) - top), tints[hi % tints.size()])
			if hi % 4 == 3:
				ci.draw_colored_polygon(PackedVector2Array([Vector2(hx + hw * 0.3, top + 2), Vector2(hx + hw * 0.55, top + 10), Vector2(hx + hw * 0.4, top + 16)]), Color(0.08, 0.07, 0.09))
			hi += 1
		var tsm := float(v.get("t", 0.0))
		for k in 3:
			var sx2 := 120.0 + k * 190.0
			for j in 6:
				var ph := fmod(tsm * 0.25 + j / 6.0 + k * 0.3, 1.0)
				ci.draw_circle(Vector2(roundf(sx2 + ph * 18.0 + sin(ph * 6.0 + k) * 4.0), roundf(170.0 - ph * 120.0)), 4.0 + ph * 10.0, Color(0.32, 0.33, 0.36, 0.35 * (1.0 - ph)))
		ci.draw_rect(Rect2(-40, 206, 720, 30), Color("#56625c"))
		ci.draw_rect(Rect2(-40, 206, 720, 1), Color("#7a8a80"))
		ci.draw_rect(Rect2(-40, 226, 720, 40), Color("#767c74"))
		for i in 9:
			ci.draw_rect(Rect2(40 + i * 64 + (i % 2) * 18, 226, 1, 36), Color("#5c625a"))
		ci.draw_rect(Rect2(-40, 226, 720, 2), Color("#959c92"))
		ci.draw_rect(Rect2(-40, 262, 720, 38), Color("#4f554f"))
		ci.draw_rect(Rect2(-40, 262, 720, 1), Color("#3a3f3a"))
		ci.draw_rect(Rect2(-40, 300, 720, 80), Color("#4a3628"))
		for i in 12:
			ci.draw_rect(Rect2(-40, 300 + i * 6, 720, 1), Color("#3a2a1e"))
		for s in specks:
			var c := Color("#d2d2da") if s.z > 0.4 else Color("#a2a2ac")
			ci.draw_rect(Rect2(s.x, s.y, 2 if s.z > 0.8 else 1, 1), c)
		var t := float(v.get("t", 0.0))
		var pulse := 0.5 + 0.5 * sin(t * 2.2)
		K.dither_disc(ci, Vector2(318, 244), 20.0 + 2.0 * pulse, Color(0.6, 1.0, 0.75, 0.12 + 0.12 * pulse))
		ci.draw_colored_polygon(PackedVector2Array([Vector2(290, 262), Vector2(300, 254), Vector2(318, 250), Vector2(338, 254), Vector2(348, 262)]), Color("#9a9aa2"))
		ci.draw_rect(Rect2(298, 255, 40, 1), Color("#c2c2ca"))
		ci.draw_texture_rect(K.art("pendant_half"), Rect2(302, 216, 34, 40), false)
		var fg := Color("#1c1612")
		ci.draw_rect(Rect2(86, 230, 6, 90), fg)
		ci.draw_line(Vector2(89, 250), Vector2(64, 222), fg, 3.0)
		ci.draw_line(Vector2(89, 262), Vector2(118, 236), fg, 3.0)
		ci.draw_line(Vector2(70, 229), Vector2(60, 230), fg, 2.0)
		ci.draw_line(Vector2(110, 243), Vector2(122, 230), fg, 2.0)
		for k in 7:
			var fx := 430.0 + k * 22.0
			var fh := 26.0 - float((k * 7) % 11)
			ci.draw_rect(Rect2(fx, 318 - fh, 5, fh + 4), fg)
		ci.draw_line(Vector2(430, 304), Vector2(520, 300), fg, 3.0)
		ci.draw_line(Vector2(540, 306), Vector2(570, 312), fg, 3.0)
		ci.draw_rect(Rect2(312, 250, 2, 1), Color("#d2d2da"))
		ci.draw_rect(Rect2(322, 236, 1, 1), Color("#d2d2da"))
		ci.draw_rect(Rect2(-40, -40, 86, 420), Color("#2e2218"))
		ci.draw_rect(Rect2(40, -40, 6, 420), Color("#4a3628"))
		ci.draw_rect(Rect2(594, -40, 86, 420), Color("#2e2218"))
		ci.draw_rect(Rect2(594, -40, 6, 420), Color("#4a3628"))
	))
	var a := K.Ash.new()
	a.vel = Vector2(4, 11)
	a.sway = 6.0
	stage.add_child(a)
	a.setup(Rect2(-40, -40, 720, 440), 110, 55)
	ash = [a]
	p.cam(1.0, Vector2(320, 180))


func _u8(t: float, dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t * 0.5)
	K.setp(sky, "aurora", 0.18 + 0.14 * K.seg(t, 0.0, 5.0) + 0.04 * sin(t * 3.0))
	_step_ash(dt)
	var e := K.ease_io(K.seg(t, 0.3, 7.6))
	p.cam(lerpf(1.0, 1.45, e), Vector2(320, lerpf(180.0, 238.0, e)))
	p.cover_color = Color.WHITE
	p.cover_extra = K.seg(t, 6.6, 7.9)
	_redraw()


func _b9(stage: Node2D) -> void:
	_reset()
	p.cover_color = Color.WHITE
	p.cover_extra = 1.0


func _u9(t: float, _dt: float) -> void:
	p.cover_extra = 1.0
	p.cover_color = Color.WHITE.lerp(Color.BLACK, K.seg(t, 0.0, 0.9))
	var a := minf(K.seg(t, 0.9, 1.5), 1.0 - K.seg(t, 2.7, 3.3))
	p.card(I18n.t("cin_fb_9"), a)
