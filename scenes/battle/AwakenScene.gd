class_name AwakenScene
extends Control

signal finished

const DIR := "res://assets/cg/vigilia/"
const FLAT_SHADER := "res://scenes/battle/flat_tint.gdshader"
const W := 640.0
const H := 360.0
const BAR_TOP := 30.0
const BAR_BOT := 46.0
const HOLD_SKIP := 0.8
const GEM := Vector2(120, 264)
const KNEEL := Vector2(160, 2)
const KNEEL_GEM := Vector2(290, 222)
const SHOTS := [["queda", 5.0], ["caidos", 5.6], ["mao", 4.8], ["pulso", 5.0], ["quebra", 1.1], ["coluna", 3.2], ["asas", 4.4], ["olhos", 1.3], ["ergue", 3.0], ["corte", 1.5]]
const CUES := {
	"queda": [[0.1, "defeat", 0.7]],
	"caidos": [[0.4, "heal", 0.7], [1.6, "heal", 0.9], [2.8, "heal", 1.05], [4.0, "heal", 1.2]],
	"mao": [[0.3, "heal", 1.3], [1.6, "magic", 0.8], [3.2, "magic", 1.0]],
	"pulso": [[0.5, "hit", 0.45], [0.8, "hit", 0.4], [1.9, "hit", 0.5], [2.2, "hit", 0.45], [3.0, "magic", 0.6], [3.5, "hit", 0.6], [3.75, "hit", 0.6], [4.3, "magic", 0.9]],
	"quebra": [[0.0, "crit", 0.7], [0.45, "crit", 0.5]],
	"coluna": [[0.05, "encounter", 0.5], [0.3, "magic", 0.5]],
	"asas": [[0.4, "buff", 0.8], [0.95, "buff", 1.2], [1.05, "levelup", 1.0], [2.5, "heal", 1.2]],
	"olhos": [[0.0, "magic", 1.4]],
	"ergue": [[0.2, "victory", 1.0]],
	"corte": [[0.1, "buff", 1.6], [0.32, "crit", 1.3]],
}
const LYING := [Vector2(392, 238), Vector2(196, 262), Vector2(24, 232), Vector2(300, 292)]
const TEAL := Color("#7df5e6")
const STAND := Vector2(424, 286)
const GOLD := Color("#ffd86a")
const PALE := Color("#fff6d8")

var form := 6
var friends: Array = []
var lines := {}
var _i := -1
var _t := 0.0
var _all := 0.0
var _cue := 0
var _over := false
var _hold := 0.0
var _hint := 0.0
var _sky: ColorRect
var _layers := {}
var _flash: ColorRect
var _bars: Control
var _name: Label
var _text: Label
var _vow: Label
var _title: Label
var _sub: Label
var _epithet: Label
var _skip: Label
var _tex := {}
var _tiles: Array = []
var _cracks: Array = []
var _motes: Array = []
var _ash: CinKit.Ash
var _shown := 0


static func play(parent: Node, data: Dictionary) -> void:
	var c := AwakenScene.new()
	c.form = clampi(int(data.get("form", 6)), 1, 7)
	c.friends = (data.get("friends", []) as Array).slice(0, 4)
	c.lines = data
	parent.add_child(c)
	await c.finished
	c.queue_free()


func tex(id: String) -> Texture2D:
	if not _tex.has(id):
		var path := id if id.begins_with("res://") else DIR + id + ".png"
		_tex[id] = load(path) if ResourceLoader.exists(path) else null
	return _tex[id]


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_STOP
	z_index = 80
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	clip_contents = true
	_sky = CinKit.sky(self, Rect2(0, 0, W, H))
	_layer("bg", _draw_bg)
	_ash = CinKit.Ash.new()
	_ash.setup(Rect2(0, 0, W, H), 90, 7)
	_ash.settle_y = -1.0
	add_child(_ash)
	_layer("flat", _draw_flat)
	var m := ShaderMaterial.new()
	m.shader = load(FLAT_SHADER)
	_layers["flat"].material = m
	_layer("back", _draw_back)
	_layers["back"].material = BattleFx.add_material()
	_layer("main", _draw_main)
	_layer("white", _draw_white)
	_layers["white"].material = m
	_layer("front", _draw_front)
	_layers["front"].material = BattleFx.add_material()
	_flash = ColorRect.new()
	_flash.color = Color(1, 1, 1, 0)
	_flash.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(_flash)
	add_child(_flash)
	_bars = Control.new()
	_bars.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_bars)
	for r in [Rect2(0, 0, W, BAR_TOP), Rect2(0, H - BAR_BOT, W, BAR_BOT)]:
		var b := ColorRect.new()
		b.color = Color("#05040a")
		b.position = r.position
		b.size = r.size
		b.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_bars.add_child(b)
	_name = _label(Rect2(40, H - BAR_BOT - 20, 560, 18), UiKit.FONT_SIZE, GOLD, HORIZONTAL_ALIGNMENT_LEFT)
	_text = _label(Rect2(40, H - BAR_BOT + 4, 560, 40), UiKit.FONT_SIZE, UiKit.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_vow = _label(Rect2(364, 110, 236, 130), UiKit.FONT_SIZE, GOLD, HORIZONTAL_ALIGNMENT_LEFT)
	_vow.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_title = _label(Rect2(330, 138, 290, 40), UiKit.FONT_SIZE_BIG, Color.WHITE, HORIZONTAL_ALIGNMENT_CENTER)
	_sub = _label(Rect2(330, 116, 290, 20), UiKit.FONT_SIZE, GOLD, HORIZONTAL_ALIGNMENT_CENTER)
	_epithet = _label(Rect2(330, 178, 290, 20), UiKit.FONT_SIZE, PALE, HORIZONTAL_ALIGNMENT_CENTER)
	_skip = _label(Rect2(W - 212, 7, 200, 18), UiKit.FONT_SIZE, UiKit.TEXT_DIM, HORIZONTAL_ALIGNMENT_RIGHT)
	_skip.text = I18n.t("cin_skip")
	_skip.modulate.a = 0.0
	_prepare()
	_next()


func _layer(id: String, fn: Callable) -> void:
	_layers[id] = CinKit.painter(self, fn)


func _label(r: Rect2, fs: int, col: Color, align: int) -> Label:
	var l := UiKit.label("", fs, col, true)
	l.add_theme_constant_override("outline_size", 6)
	l.position = r.position
	l.size = r.size
	l.custom_minimum_size = r.size
	l.horizontal_alignment = align
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(l)
	return l


func _prepare() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 12
	var src := tex(sword_id())
	var img := src.get_image() if src else null
	if img:
		if img.is_compressed():
			img.decompress()
		for y in range(0, img.get_height(), 12):
			for x in range(0, img.get_width(), 12):
				var n := 0
				for q in [Vector2i(3, 3), Vector2i(9, 3), Vector2i(3, 9), Vector2i(9, 9), Vector2i(6, 6)]:
					if x + q.x < img.get_width() and y + q.y < img.get_height() and img.get_pixel(x + q.x, y + q.y).a > 0.5:
						n += 1
				if n > 0:
					var out := (Vector2(x + 6, y + 6) - Vector2(GEM.x, 190)) * Vector2(3.4, 1.3)
					var cut := [[Vector2(-8, -6), Vector2(6, -7), Vector2(-3, 7)], [Vector2(6, -7), Vector2(8, 5), Vector2(-3, 7)]]
					_tiles.append({"tri": cut[_tiles.size() % 2], "r": Rect2(x, y, 12, 12), "v": out + Vector2(rng.randf_range(-70, 70), rng.randf_range(-90, 60)), "w": rng.randf_range(-9, 9)})
	for k in 3:
		var pts := PackedVector2Array()
		var y := GEM.y - 6.0
		var x := GEM.x + (k - 1) * 3.0
		while y > 118.0 + k * 9.0:
			pts.append(Vector2(round(x), round(y)))
			y -= rng.randf_range(5, 11)
			x = GEM.x + clampf(x - GEM.x + rng.randf_range(-7, 7), -10, 10)
		_cracks.append(pts)
	for i in 70:
		_motes.append({"a": rng.randf() * TAU, "r": rng.randf_range(0.2, 1.0), "p": rng.randf(), "s": rng.randf_range(0.5, 1.3), "f": rng.randf() < 0.35})


func sword_id() -> String:
	return "espada_alvorada" if form >= 7 else "vigilia_%d" % form


func shot_name() -> String:
	return str(SHOTS[_i][0]) if _i >= 0 and _i < SHOTS.size() else ""


func _next() -> void:
	_i += 1
	_t = 0.0
	_cue = 0
	_shown = 0
	if _i >= SHOTS.size():
		_end()
		return
	var s := shot_name()
	_say("", "")
	_vow.text = ""
	_title.text = ""
	_sub.text = ""
	_epithet.text = ""
	_ash.visible = s in ["queda", "caidos", "mao", "coluna"]
	_ash.vel = Vector2(-60, -190) if s == "coluna" else Vector2(6, 22)
	_sky.visible = s in ["coluna", "ergue"]
	if s == "coluna" and _i > 0:
		Music.play("final")


func _say(who: String, text: String) -> void:
	_name.text = who
	_text.text = text
	_text.visible_characters = 0
	_shown = 0


func _end() -> void:
	if _over:
		return
	_over = true
	finished.emit()


func skip() -> void:
	if not _over and _i >= 0 and _i < 5:
		Music.play("final")
	_end()


func _process(delta: float) -> void:
	if _over:
		return
	var real := delta
	if DisplayServer.get_name() != "headless":
		real = delta / maxf(Engine.time_scale, 0.001)
	real = minf(real, 0.1)
	_t += real
	_all += real
	_handle_skip(real)
	if _over:
		return
	var s := shot_name()
	var cues: Array = CUES.get(s, [])
	while _cue < cues.size() and _t >= float(cues[_cue][0]):
		Sfx.play(str(cues[_cue][1]), float(cues[_cue][2]))
		_cue += 1
	_update(s, real)
	for k in _layers:
		_layers[k].queue_redraw()
	if _t >= float(SHOTS[_i][1]):
		_next()


func _handle_skip(real: float) -> void:
	if Input.is_action_pressed("confirm") or Input.is_action_pressed("cancel"):
		_hold += real
		_hint = 1.6
	else:
		_hold = 0.0
		_hint = maxf(0.0, _hint - real)
	_skip.modulate.a = clampf(_hint, 0.0, 1.0)
	if _hold >= HOLD_SKIP:
		skip()


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action("confirm") or event.is_action("cancel") or event.is_action("menu"):
		get_viewport().set_input_as_handled()


func _type(from: float) -> void:
	if _text.text == "":
		return
	var n := int(maxf(0.0, _t - from) * 38.0)
	if n / 3 > _shown / 3 and n < _text.text.length():
		Sfx.blip("low")
	_shown = n
	_text.visible_characters = mini(n, _text.text.length())


func _update(s: String, real: float) -> void:
	var fl := 0.0
	var fc := Color.WHITE
	var bar := 1.0
	var jolt := 0.0
	match s:
		"queda":
			bar = CinKit.ease_io(_t / 0.6)
			fl = 1.0 - CinKit.seg(_t, 0.0, 0.7)
			fc = Color("#05040a")
			if _t > 1.0 and _text.text == "":
				_say(str(lines.get("hero_name", "")), str(lines.get("line1", "")))
			_type(1.0)
		"caidos":
			fl = maxf(1.0 - CinKit.seg(_t, 0.0, 0.5), CinKit.seg(_t, 5.2, 5.6))
			fc = Color("#05040a")
			if _t > 0.7 and _text.text == "":
				_say(str(lines.get("song_name", "")), str(lines.get("song", "")))
			_type(0.7)
		"mao":
			fl = 1.0 - CinKit.seg(_t, 0.0, 0.4)
			fc = Color("#05040a")
			if _t > 0.9 and _text.text == "":
				_say(str(lines.get("hero_name", "")), str(lines.get("line2", "")))
			_type(0.9)
			jolt = 1.5 * CinKit.seg(_t, 3.2, 4.8)
		"pulso":
			fl = 0.5 * (1.0 - CinKit.seg(_t, 0.0, 0.3))
			fc = Color("#05040a")
			if _t > 0.6 and _vow.text == "":
				_vow.text = str(lines.get("vow", ""))
			_vow.visible_characters = int(maxf(0.0, _t - 0.6) * 24.0)
			_vow.modulate = Color(1, 1, 1, 1).lerp(Color(1.4, 1.35, 1.1), _beat(_t))
			jolt = 2.0 * CinKit.seg(_t, 3.6, 5.0)
		"quebra":
			fl = maxf(1.0 - _t / 0.12, CinKit.seg(_t, 0.62, 0.95))
			jolt = 7.0
		"coluna":
			fl = 1.0 - CinKit.seg(_t, 0.0, 0.5)
			jolt = 5.0 * (1.0 - CinKit.seg(_t, 0.4, 2.4))
			var k := CinKit.ease_io(CinKit.seg(_t, 0.4, 2.2))
			_sky_set(1.0 - k, 0.15 + k * 1.1, k)
		"asas":
			fl = 1.0 - CinKit.seg(_t, 0.0, 0.45)
			fc = PALE
			for b in [0.5, 1.05]:
				if _t >= b:
					fl = maxf(fl, 0.28 * (1.0 - CinKit.seg(_t, b, b + 0.18)))
			if _t > 1.5 and _title.text == "":
				var full := str(lines.get("sword_name", "")).split(",", true, 1)
				_title.text = full[0].strip_edges()
				_sub.text = str(lines.get("title", ""))
				_epithet.text = full[1].strip_edges() if full.size() > 1 else ""
			var tk := CinKit.ease_io(CinKit.seg(_t, 1.5, 2.0))
			_title.modulate.a = tk
			_sub.modulate.a = CinKit.seg(_t, 1.9, 2.4)
			_epithet.modulate.a = CinKit.seg(_t, 2.1, 2.6)
			_title.position.x = 330.0 + round(30.0 * (1.0 - tk))
		"olhos":
			fl = 0.8 * (1.0 - CinKit.seg(_t, 0.0, 0.18))
		"ergue":
			fl = 1.0 - CinKit.seg(_t, 0.0, 0.3)
			_sky_set(0.0, 1.25, 1.0)
		"corte":
			fl = CinKit.seg(_t, 0.5, 0.62) * (1.0 - CinKit.seg(_t, 0.7, 1.2))
			bar = 1.0 - CinKit.ease_io(CinKit.seg(_t, 0.7, 1.3))
	if s == "pulso" or s == "quebra":
		pass
	elif s != "asas":
		_ash.step(real)
		_ash.queue_redraw()
	_flash.color = Color(fc.r, fc.g, fc.b, clampf(fl, 0.0, 1.0))
	_bars.get_child(0).position.y = -BAR_TOP * (1.0 - bar)
	_bars.get_child(1).position.y = H - BAR_BOT * bar
	var off := Vector2.ZERO
	if jolt > 0.0 and Settings.screen_shake:
		off = Vector2(randf_range(-jolt, jolt), randf_range(-jolt, jolt)).round()
	for k in _layers:
		_layers[k].position = off


func _sky_set(ashen: float, aurora: float, gold: float) -> void:
	CinKit.setp(_sky, "t", _all * 1.6)
	CinKit.setp(_sky, "ashen", ashen)
	CinKit.setp(_sky, "desat", ashen)
	CinKit.setp(_sky, "aurora", aurora)
	CinKit.setp(_sky, "gold", gold)
	CinKit.setp(_sky, "amp", 1.4)


func _beat(t: float) -> float:
	var out := 0.0
	for b in [0.5, 0.8, 1.9, 2.2, 3.5, 3.75, 4.3]:
		if t >= b:
			out = maxf(out, 1.0 - (t - b) / 0.45)
	return clampf(out, 0.0, 1.0)


func _put(ci: CanvasItem, tx: Texture2D, pos: Vector2, s: Vector2 = Vector2.ONE, anchor: Vector2 = Vector2.ZERO, mod: Color = Color.WHITE) -> void:
	if tx == null:
		return
	ci.draw_set_transform(pos.round(), 0.0, s)
	ci.draw_texture(tx, -anchor, mod)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _halo(ci: CanvasItem, c: Vector2, r: float, col: Color, a: float) -> void:
	for i in 4:
		var f := 1.0 - i * 0.24
		ci.draw_circle(c.round(), maxf(1.0, round(r * f)), Color(col.r, col.g, col.b, a * (0.16 + i * 0.09)))


func _rays(ci: CanvasItem, c: Vector2, n: int, rot: float, col: Color, r0: float = 20.0) -> void:
	for i in n:
		var a := TAU * i / n + rot
		var w := 0.09 + 0.05 * sin(i * 2.4 + rot * 3.0)
		ci.draw_colored_polygon(PackedVector2Array([c + Vector2.from_angle(a) * r0, c + Vector2.from_angle(a - w) * 760.0, c + Vector2.from_angle(a + w) * 760.0]), col)


func _star(ci: CanvasItem, p: Vector2, r: int, col: Color) -> void:
	var q := p.round()
	ci.draw_rect(Rect2(q.x - r, q.y, r * 2 + 1, 1), col)
	ci.draw_rect(Rect2(q.x, q.y - r, 1, r * 2 + 1), col)


func _lie(ci: CanvasItem, i: int, pos: Vector2, mod: Color, by: Vector2 = Vector2.ZERO) -> void:
	var tx := tex("res://assets/battle128/%s/caido.png" % str(friends[i]))
	if tx == null:
		return
	ci.draw_set_transform((pos + by).round(), PI * 0.5, Vector2(2, 2))
	ci.draw_texture(tx, Vector2(-64, -123), mod)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _wisp() -> Vector2:
	var k := CinKit.ease_io(CinKit.seg(_t, 0.4, 5.2))
	return Vector2(lerpf(660.0, 40.0, k), 150.0 + sin(k * 9.0) * 26.0)


func _pan() -> Vector2:
	return Vector2(roundf(-14.0 + _t * 6.0), 0)


func _draw_bg(ci: CanvasItem) -> void:
	var s := shot_name()
	match s:
		"queda", "caidos", "mao":
			var bg := Art.battle_bg_layers("void")
			var lit := 0.42 if s == "queda" else 0.3 if s == "caidos" else 0.42 + 0.14 * CinKit.seg(_t, 0.9, 4.0)
			for j in bg.size():
				var sx := 0.0
				if j > 0 and j < bg.size() - 1:
					sx = fposmod(_all * 6.0 * j, 640.0)
					ci.draw_texture(bg[j], Vector2(sx - 640.0, 0).round(), Color(lit, lit, lit * 1.1))
				ci.draw_texture(bg[j], Vector2(sx, 0).round(), Color(lit, lit, lit * 1.1))
		"pulso", "quebra":
			ci.draw_rect(Rect2(-20, -20, W + 40, H + 40), Color("#0a0716"))
			var k := _beat(_t) if s == "pulso" else 1.0
			for j in 6:
				ci.draw_circle(Vector2(230, 170), 300.0 - j * 44.0, Color(0.35, 0.22, 0.45, 0.05 + 0.05 * k))
		"coluna":
			var g := CinKit.ease_io(CinKit.seg(_t, 0.4, 2.2))
			var far := Color("#23202e").lerp(Color("#5a3a4a"), g)
			var near := Color("#121019").lerp(Color("#2a1a30"), g)
			var pf := PackedVector2Array([Vector2(-20, H)])
			var pn := PackedVector2Array([Vector2(-20, H)])
			for x in range(-20, 664, 8):
				pf.append(Vector2(x, round(250 - 16 * sin(x * 0.013 + 1.0) - 7 * sin(x * 0.047))))
				pn.append(Vector2(x, round(290 + absf(x - 320) * 0.05 - 4 * sin(x * 0.031))))
			pf.append(Vector2(660, H))
			pn.append(Vector2(660, H))
			ci.draw_colored_polygon(pf, far)
			ci.draw_colored_polygon(pn, near)
		"asas":
			for y in range(0, 360, 12):
				var q := y / 360.0
				ci.draw_rect(Rect2(-20, y, W + 40, 12), Color("#1a1440").lerp(Color("#7a4426"), snappedf(q, 0.1)))
		"olhos":
			ci.draw_rect(Rect2(-20, -20, W + 40, H + 40), Color("#1a1030"))
		"corte":
			if _t < 0.62:
				ci.draw_rect(Rect2(-20, -20, W + 40, H + 40), Color("#1c1238"))
				for j in 24:
					var y := fposmod(j * 61.0, 300.0) + 28.0
					var x := 820.0 - fposmod(j * 131.0 + _t * (1500.0 + j * 50.0), 1100.0)
					ci.draw_rect(Rect2(round(x), y, 120 + j * 6, 1 + j % 4), Color(1.0, 0.8, 0.45, 0.3))
		"ergue":
			var p := PackedVector2Array([Vector2(-20, H)])
			for x in range(-20, 664, 8):
				p.append(Vector2(x, round(274 - 3 * sin(x * 0.03))))
			p.append(Vector2(660, H))
			ci.draw_colored_polygon(p, Color("#2c1c3a"))


func _draw_flat(ci: CanvasItem) -> void:
	match shot_name():
		"queda":
			_shade_rim(ci, CinKit.seg(_t, 0.4, 1.6), 0.0)
		"caidos":
			for i in friends.size():
				var near := clampf(1.0 - absf(_wisp().x - LYING[i].x - 84.0) / 150.0, 0.0, 1.0)
				for e in [Vector2(0, -2), Vector2(2, 0)]:
					_lie(ci, i, LYING[i] + _pan(), Color(TEAL, 0.75 * near), e)
		"mao":
			_shade_rim(ci, 1.0 - CinKit.seg(_t, 0.6, 2.2), _t * 7.0)
		"coluna":
			pass
		"ergue":
			for e in [Vector2(3, 0), Vector2(0, -3)]:
				_put(ci, tex("res://assets/battle128/caelum_herald/parado.png"), Vector2(112, 300) + e, Vector2(3, 3), Vector2(60, 123), Color(1.0, 0.8, 0.5, 0.7))


func _draw_back(ci: CanvasItem) -> void:
	var s := shot_name()
	match s:
		"queda":
			pass
		"caidos":
			var w := _wisp()
			_halo(ci, w, 60.0 + 6.0 * sin(_t * 5.0), TEAL, 0.4)
			ci.draw_set_transform(Vector2(w.x, 286), 0.0, Vector2(1.0, 0.24))
			_halo(ci, Vector2.ZERO, 130.0, TEAL, 0.22)
			ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		"mao":
			var g := CinKit.ease_io(CinKit.seg(_t, 0.3, 4.4))
			_halo(ci, KNEEL_GEM, 18.0 + 100.0 * g + 4.0 * sin(_t * 6.0), TEAL.lerp(GOLD, g), 0.2 + 0.45 * g)
			_rays(ci, KNEEL_GEM, 12, _t * 0.2, Color(1.0, 0.85, 0.5, 0.1 * CinKit.seg(_t, 2.6, 4.6)), 14.0)
		"coluna":
			var k := CinKit.ease_io(CinKit.seg(_t, 0.0, 0.5))
			var c := 304.0
			_rays(ci, Vector2(c, 250), 14, _t * 0.25, Color(1.0, 0.82, 0.45, 0.09 * k), 6.0)
			for j in 5:
				var hw := (62.0 - j * 12.0) * k * (1.0 + 0.08 * sin(_t * 17.0 + j))
				ci.draw_rect(Rect2(round(c - hw), -20, round(hw * 2.0), 306), Color(1.0, 0.8 + j * 0.04, 0.42 + j * 0.12, 0.17))
			for r in 3:
				var q := CinKit.seg(_t, 0.2 + r * 0.45, 1.6 + r * 0.45)
				if q > 0.0 and q < 1.0:
					ci.draw_set_transform(Vector2(c, 290), 0.0, Vector2(1.0, 0.22))
					ci.draw_arc(Vector2.ZERO, 20.0 + 420.0 * q, 0, TAU, 48, Color(1.0, 0.9, 0.6, 0.7 * (1.0 - q)), 7.0)
					ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		"asas":
			var c := Vector2(200, 150)
			_rays(ci, c, 14, _t * 0.22, Color(1.0, 0.78, 0.36, 0.13), 10.0)
			_rays(ci, c, 9, -_t * 0.15 + 1.0, Color(1.0, 0.9, 0.6, 0.08), 10.0)
			_halo(ci, c, 150.0 + 6.0 * sin(_t * 4.0), GOLD, 0.42)
			var w := CinKit.ease_io(CinKit.seg(_t, 1.0, 1.9))
			if w > 0.0:
				_put(ci, tex("asas_abertas"), Vector2(200, 246), Vector2(2.6, 2.3) * (0.6 + 0.4 * w), GEM, Color(1.0, 0.8, 0.4, 0.2 * w))
		"olhos":
			for j in 26:
				var y := fposmod(j * 53.0, 300.0) + 30.0
				var x := 760.0 - fposmod(j * 97.0 + _t * (900.0 + j * 40.0), 980.0)
				ci.draw_rect(Rect2(round(x), y, 90 + j * 5, 1 + j % 3), Color(1.0, 0.82, 0.45, 0.35))
		"ergue":
			var tip := STAND - Vector2(0, 124)
			_rays(ci, tip, 16, _t * 0.2, Color(1.0, 0.82, 0.45, 0.1), 12.0)
			_halo(ci, tip - Vector2(0, 40), 104.0 + 5.0 * sin(_t * 6.0), GOLD, 0.5)
		"corte":
			if _t < 0.62:
				_rays(ci, Vector2(320, 200), 18, 0.4, Color(1.0, 0.82, 0.45, 0.12), 60.0)


func _shade_rim(ci: CanvasItem, a: float, back: float) -> void:
	for e in [Vector2(3, 0), Vector2(0, -3)]:
		_put(ci, tex("res://assets/battle128/caelum_herald/parado.png"), Vector2(96 - back, 312) + e, Vector2(3, 3), Vector2(60, 123), Color(0.62, 0.3, 0.72, 0.55 * a))


func _shade(ci: CanvasItem, a: float, back: float) -> void:
	_put(ci, tex("res://assets/battle128/caelum_herald/parado.png"), Vector2(96 - back, 312), Vector2(3, 3), Vector2(60, 123), Color(0.3, 0.2, 0.4, a))


func _wing(t: float) -> String:
	if t >= 1.05:
		return "asas_abertas"
	return "asas_meio" if t >= 0.5 else ""


func _draw_main(ci: CanvasItem) -> void:
	match shot_name():
		"queda":
			_shade(ci, CinKit.seg(_t, 0.4, 1.6), 0.0)
			_put(ci, tex("aren_caido_%d" % form), KNEEL, Vector2(2, 2), Vector2.ZERO, Color(0.74, 0.72, 0.86))
		"caidos":
			for i in friends.size():
				var near := clampf(1.0 - absf(_wisp().x - LYING[i].x - 84.0) / 170.0, 0.0, 1.0)
				_lie(ci, i, LYING[i] + _pan(), Color(0.5, 0.48, 0.64).lerp(Color(0.95, 1.0, 1.0), near))
		"mao":
			_shade(ci, 1.0 - CinKit.seg(_t, 0.6, 2.2), _t * 7.0)
			_put(ci, tex("aren_caido_%d" % form), KNEEL, Vector2(2, 2), Vector2.ZERO, Color(0.74, 0.72, 0.86).lerp(Color(1.0, 0.98, 0.92), CinKit.seg(_t, 0.8, 4.0)))
		"pulso":
			var dim := 0.5 + 0.5 * CinKit.seg(_t, 0.4, 4.0)
			_put(ci, tex(sword_id()), _planted(), Vector2(2, -2), GEM, Color(dim, dim, dim * 1.05))
		"asas":
			var bob := Vector2(200, 246 + round(2.0 * sin(_t * 2.2)))
			var n := _wing(_t)
			if n != "":
				_put(ci, tex(n), bob, Vector2.ONE, GEM)
			_put(ci, tex("espada_alvorada"), bob, Vector2.ONE, GEM)
		"olhos":
			var p := Art.portrait(str(lines.get("hero", "aren")), "determined")
			if p:
				var sz := p.get_size()
				var zoom := 1.0 + 0.05 * _t
				var src := Rect2(sz.x * 0.17, sz.y * 0.3, sz.x * 0.6, sz.x * 0.6 * 150.0 / 640.0)
				ci.draw_rect(Rect2(0, 100, W, 158), GOLD)
				ci.draw_set_transform(Vector2(320, 179), 0.0, Vector2(zoom, 1.0))
				ci.draw_texture_rect_region(p, Rect2(-320 - 20.0 * _t, -75, 680, 150), src)
				ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		"ergue":
			_put(ci, tex("res://assets/battle128/caelum_herald/parado.png"), Vector2(112, 300), Vector2(3, 3), Vector2(60, 123), Color(0.36, 0.24, 0.42))
			_put(ci, tex("aren_asas_vitoria_0"), STAND, Vector2(2, 2), Vector2(94, 143))
			_put(ci, tex("aren_vitoria"), STAND, Vector2(2, 2), Vector2(94, 143))
		"corte":
			var pose := "corte1" if _t < 0.24 else "corte2" if _t < 0.34 else "golpe"
			if _t < 0.62:
				_put(ci, tex("aren_asas_%s_0" % pose), Vector2(320, 330), Vector2(3, 3), Vector2(88, 143))
				_put(ci, tex("aren_" + pose), Vector2(320, 330), Vector2(3, 3), Vector2(88, 143))


func _planted() -> Vector2:
	return Vector2(230, lerpf(176.0, -30.0, CinKit.ease_io(CinKit.seg(_t, 1.2, 4.4))))


func _draw_white(ci: CanvasItem) -> void:
	match shot_name():
		"coluna":
			_put(ci, tex("aren_vitoria"), Vector2(304, 298), Vector2.ONE, Vector2(71, 143), Color("#2a1730"))
		"quebra":
			var base := Vector2(230, -30)
			_put(ci, tex("espada_alvorada"), base, Vector2(2, -2), GEM, Color(1.0, 0.97, 0.85))
		"asas":
			var a := 1.0 - CinKit.seg(_t, 0.15, 0.6)
			var bob := Vector2(200, 246 + round(2.0 * sin(_t * 2.2)))
			_put(ci, tex("espada_alvorada"), bob, Vector2.ONE, GEM, Color(1, 1, 1, a))
			for b in [0.5, 1.05]:
				var q := CinKit.seg(_t, b - 0.14, b + 0.2)
				if q > 0.0 and q < 1.0:
					var grow := lerpf(0.55, 1.12, minf(1.0, q * 1.8))
					_put(ci, tex("asas_meio" if b < 1.0 else "asas_abertas"), bob, Vector2(grow, grow), GEM, Color(1, 1, 1, minf(1.0, (1.0 - q) * 2.2)))


func _draw_front(ci: CanvasItem) -> void:
	match shot_name():
		"caidos":
			var w := _wisp()
			_star(ci, w, 9 + int(3.0 * sin(_t * 8.0)), Color(1, 1, 1, 0.9))
			for m in _motes.slice(0, 34):
				var q := fposmod(_t * 0.6 * float(m["s"]) + float(m["p"]), 1.0)
				var p := w + Vector2(q * 190.0, sin(float(m["a"]) + q * 5.0) * 34.0 * q + 22.0 * q)
				ci.draw_rect(Rect2(p.round(), Vector2(2, 2)), Color(TEAL, (1.0 - q) * 0.9))
		"mao":
			var g := CinKit.seg(_t, 0.0, 1.0)
			_star(ci, KNEEL_GEM, 5 + int(16.0 * CinKit.seg(_t, 0.4, 4.6) + 3.0 * sin(_t * 9.0)), Color(1, 1, 1, 0.9 * g))
			for m in _motes.slice(0, 40):
				var q := fposmod(_t * 0.5 * float(m["s"]) + float(m["p"]), 1.0)
				var p := KNEEL_GEM + Vector2.from_angle(float(m["a"])) * (150.0 * (1.0 - q)) * Vector2(1.3, 0.8)
				ci.draw_rect(Rect2(p.round(), Vector2(2, 2)), Color(TEAL.lerp(GOLD, q), q * CinKit.seg(_t, 0.6, 2.0)))
		"pulso":
			var o := _planted()
			var b := _beat(_t)
			_halo(ci, o, 44.0 + 66.0 * b, Color("#7df5e6"), 0.12 + 0.5 * b)
			_star(ci, o, int(14 + 60 * b), Color(1, 1, 1, 0.35 + 0.6 * b))
			_crack(ci, o, CinKit.seg(_t, 1.9, 4.7), 0.65 + 0.35 * b)
			for m in _motes.slice(0, 40):
				var q := fposmod(_t * 0.5 * float(m["s"]) + float(m["p"]), 1.0)
				var pp := o + Vector2(0, 120) + Vector2.from_angle(float(m["a"])) * (260.0 * (1.0 - q))
				var g := CinKit.seg(_t, 1.0, 3.5)
				ci.draw_rect(Rect2(pp.round(), Vector2(2, 2)), Color(1.0, 0.86, 0.5, q * g))
		"quebra":
			var src := tex(sword_id())
			if src:
				var q := _t * 1.5
				for d in _tiles:
					var r: Rect2 = d["r"]
					var c := r.position + r.size * 0.5
					var p := Vector2(230, -30) + (c - GEM) * Vector2(2, -2) + (d["v"] as Vector2) * Vector2(1, -1) * q * 1.9 + Vector2(0, 170) * q * q
					ci.draw_set_transform(p.round(), float(d["w"]) * q, Vector2(2, -2))
					var tri: Array = d["tri"]
					var uv := PackedVector2Array()
					for v in tri:
						uv.append((c + v) / src.get_size())
					ci.draw_polygon(PackedVector2Array(tri), PackedColorArray([Color(1, 0.95, 0.8, 0.95)]), uv, src)
				ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			_rays(ci, Vector2(230, 150), 12, 0.3 + _t, Color(1.0, 0.92, 0.7, 0.25), 16.0)
		"coluna":
			for m in _motes:
				var q := fposmod(_t * 0.9 * float(m["s"]) + float(m["p"]), 1.0)
				var p := Vector2(304 + sin(float(m["a"]) + q * 5.0) * 66.0 * float(m["r"]), 290 - q * 300.0)
				ci.draw_rect(Rect2(p.round(), Vector2(2, 3)), Color(1.0, 0.9, 0.6, 1.0 - q))
		"asas":
			_feathers(ci, Vector2(200, 190), _t - 1.05)
			var g := CinKit.seg(_t, 2.5, 3.0)
			if g > 0.0 and g < 1.0:
				_star(ci, Vector2(200, lerpf(220, 40, g)), 22, Color(1, 1, 1, 0.95))
				_halo(ci, Vector2(200, lerpf(220, 40, g)), 16, PALE, 0.8)
			for m in _motes.slice(0, 26):
				var q := fposmod(_t * 0.45 * float(m["s"]) + float(m["p"]), 1.0)
				var p := Vector2(200, 170) + Vector2(cos(float(m["a"])) * 150.0 * float(m["r"]), 120.0 - q * 250.0)
				_star(ci, p, int(3.0 * sin(q * PI)), Color(1.0, 0.92, 0.65, sin(q * PI)))
		"ergue":
			_feathers(ci, STAND - Vector2(0, 110), _t + 0.4)
			for m in _motes.slice(0, 30):
				var q := fposmod(_t * 0.5 * float(m["s"]) + float(m["p"]), 1.0)
				var p := Vector2(320.0 + cos(float(m["a"])) * 330.0 * float(m["r"]), 300.0 - q * 260.0)
				ci.draw_rect(Rect2(p.round(), Vector2(2, 2)), Color(1.0, 0.86, 0.5, sin(q * PI)))
		"corte":
			if _t >= 0.34 and _t < 0.62:
				var a := 1.0 - CinKit.seg(_t, 0.44, 0.62)
				for j in 3:
					ci.draw_arc(Vector2(330, 190), 176.0 - j * 9.0, PI * 0.98, PI * 1.72, 40, Color(1.0, 0.82 + j * 0.08, 0.45 + j * 0.25, a), 12.0 - j * 3.0)
			var k := CinKit.seg(_t, 0.42, 0.56)
			if k > 0.0:
				var z := 1.0 - CinKit.seg(_t, 0.75, 1.3)
				var e := Vector2(660, 40).lerp(Vector2(-20, 330), k)
				for j in 3:
					ci.draw_line(Vector2(660, 40), e, Color(1.0, 0.85 + j * 0.06, 0.5 + j * 0.22, z), (26.0 - j * 9.0) * z + 1.0)


func _crack(ci: CanvasItem, o: Vector2, k: float, a: float) -> void:
	if k <= 0.0:
		return
	for pts in _cracks:
		var n := int(ceil(pts.size() * k))
		for j in range(1, n):
			var p0: Vector2 = o + (pts[j - 1] - GEM) * Vector2(2, -2)
			var p1: Vector2 = o + (pts[j] - GEM) * Vector2(2, -2)
			ci.draw_line(p0, p1, Color(1.0, 0.75, 0.3, a * 0.5), 6.0)
			ci.draw_line(p0, p1, Color(1.0, 1.0, 0.9, a), 2.0)


func _feathers(ci: CanvasItem, c: Vector2, t: float) -> void:
	if t <= 0.0:
		return
	for m in _motes:
		if not m["f"]:
			continue
		var s := float(m["s"])
		var out := 1.0 - exp(-t * 2.4)
		var p := c + Vector2.from_angle(float(m["a"])) * Vector2(210, 130) * out * s * float(m["r"]) + Vector2(sin(t * 1.8 + float(m["p"]) * TAU) * 12.0, 16.0 * t * t * s)
		var ang := sin(t * 2.2 + float(m["p"]) * 9.0) * 0.8
		var a := 1.0 - CinKit.seg(t, 2.4, 3.6)
		ci.draw_set_transform(p.round(), ang, Vector2.ONE)
		ci.draw_colored_polygon(PackedVector2Array([Vector2(-9, 0), Vector2(-3, -3), Vector2(7, -2), Vector2(10, 0), Vector2(6, 2), Vector2(-3, 2)]), Color(1.0, 0.86, 0.5, a * 0.9))
		ci.draw_rect(Rect2(-8, 0, 16, 1), Color(1, 1, 1, a * 0.7))
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
