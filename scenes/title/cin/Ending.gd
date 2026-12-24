extends RefCounted

const K := preload("res://scenes/title/cin/CinKit.gd")
const PARTY := ["lyra", "brann", "sef", "mira", "kael", "tova"]
const CROWD := ["edda", "oswin", "tito", "ivone", "dario", "pino", "durval", "zeferina", "ilsa", "bento", "marisa", "gaspar", "rosa", "bartolomeu", "guarda", "aldea", "aldeao", "marinheiro", "estudante", "varrick", "hakon"]
const CAST := ["aren", "lyra", "brann", "sef", "mira", "kael", "tova", "edda", "oswin", "varrick", "pino", "caelum"]
const FLAG_COLS := [Color("#ffd98a"), Color("#5fe3a1"), Color("#a67cff"), Color("#ff7a8a"), Color("#8ad8ff")]

var p: CinematicPlayer
var sky: ColorRect
var paint: Array = []
var fx: Array = []
var houses: Array = []
var v: Dictionary = {}
var credits: Control
var credits_h := 0.0


func shots(player: CinematicPlayer) -> Array:
	p = player
	return [
		{"dur": 7.0, "build": _b1, "update": _u1, "text": "end_1", "text_at": 1.4, "fade_in": 1.2},
		{"dur": 8.5, "build": _b2, "update": _u2, "text": "end_2", "text_at": 0.8},
		{"dur": 7.0, "build": _b3, "update": _u3, "text": "end_cheer", "text_at": 1.0},
		{"dur": 6.0, "build": _b4, "update": _u4, "fade_in": 0.8, "fade_out": 0.8},
		{"dur": 26.0, "build": _b5, "update": _u5, "fade_in": 1.0, "fade_out": 1.6},
	]


func skip_index() -> int:
	return 4


func on_skip(_pl: CinematicPlayer) -> void:
	pass


func on_finish(_pl: CinematicPlayer) -> void:
	Game.set_flag("ending_seen", true)


func _reset() -> void:
	paint.clear()
	fx.clear()
	sky = null
	credits = null
	v = {}
	p.bars_visible = 1.0


func _redraw() -> void:
	for n in paint:
		if is_instance_valid(n):
			n.queue_redraw()


func _step_fx(dt: float) -> void:
	for f in fx:
		if is_instance_valid(f):
			f.step(dt)


func _confetti(stage: Node2D, count: int, rng_seed: int) -> void:
	for i in 2:
		var a := K.Ash.new()
		a.vel = Vector2(4, 26)
		a.sway = 18.0
		a.color = FLAG_COLS[(i * 2) % FLAG_COLS.size()]
		a.color2 = FLAG_COLS[(i * 2 + 1) % FLAG_COLS.size()]
		stage.add_child(a)
		a.setup(Rect2(-20, -40, 680, 420), count, rng_seed + i)
		fx.append(a)


func _fireworks(stage: Node2D, area: Rect2, rate: float) -> K.Fireworks:
	var f := K.Fireworks.new()
	f.area = area
	f.rate = rate
	stage.add_child(f)
	fx.append(f)
	return f


func _sky(stage: Node2D, rect: Rect2, band: float) -> void:
	sky = K.sky(stage, rect)
	K.setp(sky, "band", band)
	K.setp(sky, "bands", 18.0)
	K.setp(sky, "aurora", 1.25)
	K.setp(sky, "gold", 0.45)
	K.setp(sky, "amp", 1.2)


func _mountains(ci: CanvasItem, base: float, col: Color, cap: Color, off: float) -> void:
	var f := func(x: float) -> float:
		return base - 34.0 * absf(sin(x * 0.011 + off)) - 16.0 * absf(sin(x * 0.027 + off * 2.0)) - 6.0 * sin(x * 0.09)
	var pts := K.hill_points(-40, 680, 420.0, f, 2)
	ci.draw_colored_polygon(pts, col)
	for i in range(1, pts.size() - 2):
		if pts[i].y < base - 36.0:
			ci.draw_line(pts[i], pts[i + 1], cap, 1.0)


func _bunting(ci: CanvasItem, x0: float, x1: float, y: float, sag: float, t: float, ph: float) -> void:
	var n := int((x1 - x0) / 10.0)
	var prev := Vector2(x0, y)
	for i in range(1, n + 1):
		var f := float(i) / float(n)
		var q := Vector2(lerpf(x0, x1, f), y + sag * 4.0 * f * (1.0 - f) + sin(t * 2.0 + f * 9.0 + ph) * 0.8)
		ci.draw_line(prev.round(), q.round(), Color("#2a2030"), 1.0)
		if i < n:
			var c: Color = FLAG_COLS[(i + int(ph)) % FLAG_COLS.size()]
			var m := q.round()
			ci.draw_colored_polygon(PackedVector2Array([m + Vector2(-3, 0), m + Vector2(3, 0), m + Vector2(0, 6)]), c)
			ci.draw_rect(Rect2(m.x - 3, m.y, 6, 1), c.darkened(0.3))
		prev = q


func _b1(stage: Node2D) -> void:
	_reset()
	Music.play("title")
	_sky(stage, Rect2(-20, -180, 680, 560), 0.22)
	houses = K.make_houses(9, -12, 660, 354, 36, 62)
	var pal := K.fest_pal()
	paint.append(K.painter(stage, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		_mountains(ci, 292.0, Color("#232a5a"), Color("#8a9ad8"), 0.7)
		var f := func(x: float) -> float:
			return 322.0 - 16.0 * (0.5 + 0.5 * sin(x * 0.02 + 1.3)) - 4.8 * sin(x * 0.054 + 2.2)
		ci.draw_colored_polygon(K.hill_points(-40, 680, 420.0, f, 2), Color("#18204a"))
		for i in 26:
			var x := -20.0 + float(i) * 27.0 + 9.0 * sin(float(i) * 3.1)
			K.pine(ci, x, float(f.call(x)) + 2.0, 18.0 + 8.0 * absf(sin(float(i) * 1.7)), Color("#101640"), Color("#2a3a78"))
		for hs in houses:
			K.draw_house(ci, hs, pal, 1.0, t)
		for i in 4:
			_bunting(ci, float(i) * 170.0 - 20.0, float(i) * 170.0 + 150.0, 318.0, 10.0, t, float(i))
		ci.draw_rect(Rect2(-40, 352, 720, 40), Color("#0c0a1c"))
	))
	_fireworks(stage, Rect2(40, 40, 560, 140), 0.55)
	p.cam(1.0, Vector2(320, 20))


func _u1(t: float, dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t + 2.0)
	var e := K.ease_io(K.seg(t, 0.2, 6.4))
	p.cam(1.0, Vector2(320, lerpf(20.0, 204.0, e)))
	if p.cue(1.0) or p.cue(3.2) or p.cue(5.0):
		Sfx.play("magic", 0.5)
	_step_fx(dt)
	_redraw()


func _b2(stage: Node2D) -> void:
	_reset()
	_sky(stage, Rect2(-20, -40, 680, 260), 0.3)
	houses = K.make_houses(21, -30, 680, 196, 44, 70)
	var pal := K.fest_pal()
	var crowd := []
	var rng := RandomNumberGenerator.new()
	rng.seed = 808
	for row in 3:
		var n := 13 - row
		for i in n:
			var id: String = CROWD[(i * 3 + row * 5) % CROWD.size()]
			crowd.append({"id": id, "x": 30.0 + float(i) * (580.0 / float(n - 1)) + rng.randf_range(-8, 8), "y": 262.0 + float(row) * 18.0, "ph": rng.randf() * TAU, "sp": rng.randf_range(5.0, 8.0)})
	v["crowd"] = crowd
	var tex_cache := {}
	for c in crowd:
		if not tex_cache.has(c["id"]):
			tex_cache[c["id"]] = Art.walk_frame_small(c["id"], "up")
	for id in PARTY + ["aren"]:
		tex_cache[id] = Art.walk_frame_small(id, "down")
	tex_cache["aren_v"] = Art.walk_frame_small("aren", "down", 1)
	paint.append(K.painter(stage, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		_mountains(ci, 160.0, Color("#232a5a"), Color("#8a9ad8"), 2.1)
		for hs in houses:
			K.draw_house(ci, hs, pal, 1.0, t)
		ci.draw_rect(Rect2(-40, 196, 720, 200), Color("#4a3f52"))
		for yy in range(198, 380, 8):
			var off := 0 if (yy / 8) % 2 == 0 else 8
			for xx in range(-40 + off, 680, 16):
				ci.draw_rect(Rect2(xx, yy, 15, 7), Color("#564a5e"))
				ci.draw_rect(Rect2(xx, yy + 7, 16, 1), Color("#3a3142"))
		for i in 3:
			_bunting(ci, -30.0 + float(i) * 240.0, 210.0 + float(i) * 240.0, 150.0, 26.0, t, float(i) + 1.0)
		var sx := 220.0
		ci.draw_rect(Rect2(sx, 238, 200, 26), Color("#6a3a2a"))
		ci.draw_rect(Rect2(sx, 238, 200, 3), Color("#a8683a"))
		ci.draw_rect(Rect2(sx, 263, 200, 2), Color("#2a1a18"))
		for i in 10:
			ci.draw_rect(Rect2(sx + 4 + i * 20, 244, 1, 18), Color("#4a281e"))
		ci.draw_rect(Rect2(sx - 6, 230, 2, 10), Color("#2a1a18"))
		ci.draw_rect(Rect2(sx + 204, 230, 2, 10), Color("#2a1a18"))
		var glow_a := 0.25 + 0.1 * sin(t * 3.0)
		K.glow(ci, Vector2(320, 214), 46.0, Color(1.0, 0.85, 0.5, glow_a))
		for i in PARTY.size():
			var side := -1.0 if i % 2 == 0 else 1.0
			var k := float(i / 2 + 1)
			var px := 320.0 + side * k * 26.0 - 16.0
			var jump := maxf(0.0, sin(t * 6.0 + float(i))) * 4.0
			K.sprite(ci, tex_cache[PARTY[i]], Vector2(px, 194.0 - round(jump)), 2.0)
		var hj := maxf(0.0, sin(t * 3.0)) * 3.0 if t > 4.0 else 0.0
		K.sprite(ci, tex_cache["aren_v" if t > 4.0 and fmod(t, 1.0) < 0.5 else "aren"], Vector2(304, 190.0 - round(hj)), 2.0)
		for c in v.get("crowd", []):
			var j := maxf(0.0, sin(t * float(c["sp"]) + float(c["ph"]))) * 5.0
			var arm := sin(t * float(c["sp"]) + float(c["ph"])) > 0.3
			var cp := Vector2(float(c["x"]), float(c["y"]) - round(j))
			K.sprite(ci, tex_cache[c["id"]], cp, 2.0, -1, Color(0.82, 0.78, 0.9))
			if arm:
				ci.draw_rect(Rect2(cp.x + 2, cp.y + 6, 3, 8), Color("#f6cfa8"))
				ci.draw_rect(Rect2(cp.x + 27, cp.y + 6, 3, 8), Color("#f6cfa8"))
	))
	_fireworks(stage, Rect2(40, 10, 560, 90), 0.45)
	_confetti(stage, 60, 3)
	p.cam(1.0, Vector2(320, 196))


func _u2(t: float, dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t + 9.0)
	var e := K.ease_io(K.seg(t, 0.0, 8.5))
	p.cam(lerpf(1.0, 1.2, e), Vector2(320, lerpf(196.0, 222.0, e)))
	if p.cue(4.0):
		Sfx.play("victory")
	_step_fx(dt)
	_redraw()


func _b3(stage: Node2D) -> void:
	_reset()
	_sky(stage, Rect2(-20, -20, 680, 400), 0.18)
	var ids: Array = ["edda", "brann", "sef", "lyra", "aren", "mira", "kael", "tova", "oswin"]
	var texs := {}
	for id in ids:
		texs[id] = Art.portrait(id, "happy")
	var pn := K.painter(stage, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		ci.draw_rect(Rect2(-20, 250, 680, 140), Color(0.05, 0.04, 0.12, 0.6))
		var n := ids.size()
		var order := [0, 8, 1, 7, 2, 6, 3, 5, 4]
		for oi in order:
			var i: int = oi
			var id: String = ids[i]
			var center := float(n - 1) / 2.0
			var d := absf(float(i) - center)
			var sz := 132.0 if id == "aren" else 96.0 - d * 6.0
			var x := 320.0 + (float(i) - center) * 66.0 - sz / 2.0
			var appear := K.seg(t, 0.2 + d * 0.18, 0.6 + d * 0.18)
			var bounce := maxf(0.0, sin(t * 5.0 + float(i) * 0.9)) * (6.0 if t > 1.5 else 0.0)
			var y := 300.0 - sz - bounce + (1.0 - K.ease_io(appear)) * 60.0
			var r := Rect2(round(x), round(y), sz, sz)
			var col := Color.WHITE if id == "aren" else Color(0.92, 0.92, 0.98)
			col.a = appear
			ci.draw_rect(r.grow(2), Color(0.02, 0.02, 0.06, appear))
			ci.draw_rect(r.grow(1), Color(UiKit.GOLD, appear) if id == "aren" else Color(UiKit.GOLD_DIM, appear))
			if texs[id]:
				ci.draw_texture_rect(texs[id], r, false, col)
		var star := K.seg(t, 1.6, 2.2)
		if star > 0.0:
			for k in 10:
				var ang := t * 0.8 + float(k) * TAU / 10.0
				var sp := Vector2(320, 228) + Vector2(cos(ang) * 86.0, sin(ang) * 30.0 - 70.0)
				var tw := 0.5 + 0.5 * sin(t * 6.0 + float(k))
				ci.draw_rect(Rect2(round(sp.x), round(sp.y), 2, 2), Color(1, 0.9, 0.6, star * tw))
	)
	pn.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	paint.append(pn)
	_confetti(stage, 50, 9)
	p.cam(1.0, Vector2(320, 180))


func _u3(t: float, dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t + 20.0)
	if p.cue(1.6):
		Sfx.play("levelup")
	_step_fx(dt)
	_redraw()


func _b4(stage: Node2D) -> void:
	_reset()
	_sky(stage, Rect2(-20, -20, 680, 400), 0.12)
	K.setp(sky, "aurora", 0.7)
	paint.append(K.painter(stage, func(ci: CanvasItem) -> void:
		var t := float(v.get("t", 0.0))
		var a := minf(K.seg(t, 0.8, 1.6), 1.0 - K.seg(t, 4.6, 5.2))
		var w := 240.0 * K.ease_io(K.seg(t, 1.0, 2.0))
		ci.draw_rect(Rect2(round(320 - w / 2.0), 146, round(w), 1), Color(UiKit.GOLD, a))
		ci.draw_rect(Rect2(round(320 - w / 2.0), 254, round(w), 1), Color(UiKit.GOLD, a))
		for k in 14:
			var ph := fmod(t * 0.4 + float(k) * 0.37, 1.0)
			var sp := Vector2(200.0 + float(k) * 18.0 + sin(float(k) * 2.3) * 8.0, 230.0 - ph * 100.0)
			ci.draw_rect(Rect2(round(sp.x), round(sp.y), 1, 1), Color(1, 0.86, 0.5, a * (1.0 - ph)))
	))
	p.cam(1.0, Vector2(320, 180))


func _u4(t: float, _dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t + 30.0)
	if p.cue(1.0):
		Sfx.play("buff")
	var a := minf(K.seg(t, 0.9, 1.7), 1.0 - K.seg(t, 4.6, 5.2))
	var sub := I18n.t("end_title_sub")
	if I18n.lang != "ja" and sub.length() > 1:
		sub = sub.substr(0, 1).to_lower() + sub.substr(1)
	p.card(I18n.t("title_heroi_aurora"), a, "%s — %s" % [Game.hero_name(), sub], Color("#ffe6a0"))
	_redraw()


func _cast_row(id: String) -> Control:
	var h := UiKit.hbox(8)
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	var fr := UiKit.portrait_frame(Art.portrait(id), 28, Db.char_color(id))
	(fr.get_node("Portrait") as TextureRect).texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	h.add_child(fr)
	var nm := Game.hero_name() if id == "aren" else Db.char_name(id)
	var l := UiKit.label(nm, UiKit.FONT_SIZE, UiKit.TEXT, true)
	l.custom_minimum_size = Vector2(120, 0)
	h.add_child(l)
	return h


func _center_label(text: String, size: int, col: Color) -> Label:
	var l := UiKit.label(text, size, col, true)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.custom_minimum_size = Vector2(560, 0)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l


func _b5(stage: Node2D) -> void:
	_reset()
	p.bars_visible = 0.0
	_sky(stage, Rect2(-20, -20, 680, 400), 0.2)
	K.setp(sky, "aurora", 0.8)
	var dimr := ColorRect.new()
	dimr.color = Color(0.01, 0.01, 0.04, 0.35)
	dimr.position = Vector2(-20, -20)
	dimr.size = Vector2(680, 400)
	dimr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stage.add_child(dimr)
	var holder := Node2D.new()
	stage.add_child(holder)
	credits = UiKit.vbox(6)
	credits.position = Vector2(40, 370)
	credits.custom_minimum_size = Vector2(560, 0)
	holder.add_child(credits)
	var logo := TextureRect.new()
	logo.texture = Art.logo()
	logo.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	logo.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	logo.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	logo.custom_minimum_size = Vector2(560, 72)
	logo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	credits.add_child(logo)
	credits.add_child(_center_label(I18n.t("title_subtitle"), UiKit.FONT_SIZE, Color("#f3e2b4")))
	credits.add_child(UiKit.spacer(40))
	credits.add_child(_center_label(I18n.t("credits_created"), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	credits.add_child(_center_label("Vianelo04", UiKit.FONT_SIZE_BIG, UiKit.GOLD))
	credits.add_child(UiKit.spacer(40))
	credits.add_child(_center_label(I18n.t("credits_cast"), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	credits.add_child(UiKit.spacer(4))
	for id in CAST:
		credits.add_child(_cast_row(id))
	credits.add_child(UiKit.spacer(48))
	credits.add_child(_center_label(I18n.t("title_name"), UiKit.FONT_SIZE_BIG, Color("#f4f1ea")))
	credits.add_child(_center_label("Vianelo04", UiKit.FONT_SIZE, UiKit.GOLD))
	credits.add_child(UiKit.spacer(60))
	credits.add_child(_center_label(I18n.t("credits_thanks"), UiKit.FONT_SIZE_BIG, Color("#ffe6a0")))
	credits_h = 0.0
	p.cam(1.0, Vector2(320, 180))


func _u5(t: float, _dt: float) -> void:
	v["t"] = t
	K.setp(sky, "t", t + 40.0)
	if credits == null or not is_instance_valid(credits):
		return
	if credits_h <= 0.0:
		credits_h = credits.get_combined_minimum_size().y
	var end_y := 180.0 - credits_h + 16.0
	var f := K.seg(t, 0.4, 21.5)
	credits.position.y = round(lerpf(370.0, end_y, f))
