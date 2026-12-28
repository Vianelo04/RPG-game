class_name StatusFx
extends Node2D

const LIGHT := Color("#d8ff8a")
const MID := Color("#7ed63a")
const DARK := Color("#2f7a2a")
const INK := Color("#16351c")
const BUBBLES := [
	["0110", "1001", "1001", "0110"],
	["001100", "010010", "100001", "100001", "010010", "001100"],
	["00111100", "01000010", "10000001", "10000001", "10000001", "10000001", "01000010", "00111100"],
]
const FLAMES := [
	["0001000", "0011000", "0011100", "0122100", "0123210", "1233210", "1233321", "0123210"],
	["0000100", "0001000", "0011100", "0012210", "0123210", "0123321", "1233321", "0123210"],
	["0010000", "0011000", "0111000", "0122100", "0123100", "1233210", "1233321", "0123210"],
]
const FLAME_COLS := [Color("#a82a1a"), Color("#ff7a24"), Color("#ffe27a")]
const STAR := ["0001000", "0011100", "1111111", "0111110", "0111110", "1100011"]
const BALL := ["00011111000", "00122222100", "01233222210", "12334322221", "12343222221", "12333222221", "12222222221", "12222222221", "01222222210", "00122222100", "00011111000"]
const BALL_COLS := [Color("#0c1020"), Color("#58678c"), Color("#94a4c8"), Color("#eef4ff")]
const DROP := ["0000100000", "0001210000", "0001210000", "0012221000", "0012321000", "0123222100", "0133222100", "0123222100", "0012221000", "0001110000"]
const DROP_COLS := [Color("#3a0610"), Color("#d8242e"), Color("#ff9a90")]
const STATES := ["poison", "burn", "bleed", "stun", "atk", "mag", "def", "res", "spd", "crit"]
const STATS := ["atk", "mag", "def", "res", "spd", "crit"]
const STAT_COLS := {
	"atk": Color("#ff6a5a"), "mag": Color("#c07aff"), "def": Color("#b8c4dc"),
	"res": Color("#6ae0e8"), "spd": Color("#6a9cff"), "crit": Color("#ffd86a"),
}
const BODY := {
	"poison": [Color(0.03, 0.11, 0.08), Color(0.36, 0.72, 0.2), Color(0.93, 1.0, 0.68), 0.2, 0.34],
	"burn": [Color(0.16, 0.03, 0.04), Color(0.9, 0.34, 0.1), Color(1.0, 0.92, 0.55), 0.12, 0.48],
	"bleed": [Color(0.13, 0.02, 0.05), Color(0.72, 0.12, 0.16), Color(1.0, 0.76, 0.7), 0.08, 0.26],
	"stun": [Color(0.1, 0.1, 0.16), Color(0.56, 0.55, 0.52), Color(1.0, 0.98, 0.85), 0.42, 0.12],
	"atk": [Color(0.12, 0.06, 0.08), Color(0.55, 0.36, 0.36), Color(0.95, 0.84, 0.82), 0.2, 0.2],
	"mag": [Color(0.09, 0.04, 0.16), Color(0.5, 0.3, 0.72), Color(0.92, 0.82, 1.0), 0.16, 0.32],
	"res": [Color(0.03, 0.09, 0.14), Color(0.24, 0.58, 0.64), Color(0.84, 1.0, 1.0), 0.1, 0.28],
	"spd": [Color(0.04, 0.06, 0.16), Color(0.3, 0.44, 0.76), Color(0.8, 0.9, 1.0), 0.28, 0.2],
}
const ICON_CYCLE := 2.4
const BODY_CYCLE := 1.8

var unit: BattleUnit
var k: Dictionary = {}
var surge := 0.0
var t := 0.0
var bubbles: Array = []
var drips: Array = []
var pops: Array = []
var motes: Array = []
var _next: Dictionary = {}
var _body := ""
var _body_k := 0.0
var _body_t := 0.0
var _icon := ""
var _icon_t := 0.0
var _icon_i := 0
var _ground := 0.0


static func dot_color(flavor: String) -> Color:
	match flavor:
		"burn":
			return Color("#ffb04a")
		"bleed":
			return Color("#ff6a6a")
	return Color("#c8ff6a")


static func burst(parent: Node, pos: Vector2, flavor: String, amount: int) -> void:
	match flavor:
		"burn":
			BattleFx.burst(parent, pos, "fire", amount)
		"bleed":
			BattleFx.spawn_particles(parent, pos, {"amount": amount, "colors": [Color("#ff8a80"), Color("#d8242e"), Color("#5a0a16")], "vmin": 30, "vmax": 90, "dir": Vector2(0, -1), "spread": 80.0, "gravity": Vector2(0, 260), "life": 0.6, "box": Vector2(8, 10), "smin": 1, "smax": 2})
		_:
			BattleFx.burst(parent, pos, "poison", amount)


static func draw_drop(ci: CanvasItem, o: Vector2) -> void:
	for y in DROP.size():
		for x in 10:
			var c := int(DROP[y][x])
			if c > 0:
				ci.draw_rect(Rect2(o + Vector2(x, y), Vector2.ONE), DROP_COLS[c - 1])


func _init() -> void:
	for s in STATES:
		k[s] = 0.0


func active() -> Array:
	var out := []
	if unit.dead_done or not unit.u.get("alive", false):
		return out
	out.append_array(Combat.dot_flavors(unit.u))
	if int(unit.u.get("stun", 0)) > 0:
		out.append("stun")
	for s in STATS:
		if Combat.stage_of(unit.u, s) < 0:
			out.append(s)
	return out


func pulse(flavors: Array) -> void:
	surge = 1.0
	for f in flavors:
		k[f] = maxf(k.get(f, 0.0), 0.6)
		_body = str(f)
		_body_t = 0.0
		for i in 9:
			match str(f):
				"poison":
					_add_bubble(randf_range(0.2, 0.9))
				"burn":
					_add_ember(randf_range(0.1, 0.8))
				"bleed":
					_add_drip("bleed")


func clear() -> void:
	for s in STATES:
		k[s] = 0.0
	surge = 0.0
	_body_k = 0.0
	_icon = ""
	bubbles.clear()
	drips.clear()
	pops.clear()
	motes.clear()


func sway() -> float:
	return sin(t * 2.1) * 0.03 * maxf(k["poison"], k["bleed"] * 0.6) + sin(t * 3.0) * 0.07 * k["stun"]


func idle_speed() -> float:
	return lerpf(1.0, 0.4, k["spd"]) * lerpf(1.0, 0.2, k["stun"])


func _every(id: String, delta: float, lo: float, hi: float) -> bool:
	_next[id] = float(_next.get(id, 0.0)) - delta
	if _next[id] > 0.0:
		return false
	_next[id] = randf_range(lo, hi)
	return true


func step(delta: float) -> void:
	t += delta
	_ground = -unit.spr.position.y
	var on := active()
	for s in STATES:
		k[s] = move_toward(k[s], 1.0 if on.has(s) else 0.0, delta * 2.2)
	surge = move_toward(surge, 0.0, delta * 1.4)
	_spawn(on, delta)
	_advance(delta)
	_step_body(on, delta)
	_step_icon(on, delta)
	position = Vector2(unit.cx(), unit.spr.position.y)
	queue_redraw()


func _spawn(on: Array, delta: float) -> void:
	for s in on:
		match s:
			"poison":
				if _every("bubble", delta, 0.14, 0.3):
					_add_bubble(randf_range(0.0, 0.55))
				if _every("drip", delta, 0.45, 0.85):
					_add_drip("poison")
			"burn":
				if _every("ember", delta, 0.06, 0.14):
					_add_ember(randf_range(0.0, 0.7))
			"bleed":
				if _every("blood", delta, 0.16, 0.38):
					_add_drip("bleed")
			"mag":
				if _every("mag", delta, 0.09, 0.18):
					var side := 1.0 if randf() < 0.5 else -1.0
					_add_mote(Vector2(side * randf_range(0.1, 0.4) * unit.width(), -unit.height() * randf_range(0.4, 0.95)), Vector2(side * randf_range(8.0, 20.0), randf_range(8.0, 26.0)), 0.9, STAT_COLS["mag"], 2)
			"atk", "spd", "crit":
				if _every(s, delta, 0.16, 0.32):
					_add_mote(Vector2(randf_range(-0.55, 0.55) * unit.width(), -unit.height() * randf_range(0.6, 1.0)), Vector2(0, randf_range(30.0, 48.0)), 0.8, STAT_COLS[s], 0)


func _advance(delta: float) -> void:
	for b in bubbles:
		b["age"] += delta
		b["y"] -= float(b["v"]) * delta
		if b["age"] >= b["life"]:
			_add_pop(_bubble_x(b), b["y"], 2.0 + float(b["s"]), LIGHT, 1.0)
	bubbles = bubbles.filter(func(b): return b["age"] < b["life"])
	for d in drips:
		d["hold"] -= delta
		if d["hold"] <= 0.0:
			d["v"] += 260.0 * delta
			d["y"] += float(d["v"]) * delta
			if d["y"] >= _ground:
				_add_pop(d["x"], _ground - 1.0, 2.0, d["cols"][2], 0.4)
	drips = drips.filter(func(d): return d["y"] < _ground)
	for p in pops:
		p["age"] += delta
	pops = pops.filter(func(p): return p["age"] < 0.22)
	for m in motes:
		m["age"] += delta
		m["p"] += m["v"] * delta
	motes = motes.filter(func(m): return m["age"] < m["life"])


func _step_body(on: Array, delta: float) -> void:
	var list := on.filter(func(s): return BODY.has(s))
	_body_t += delta
	var want := _body
	if not list.has(_body):
		want = str(list[0]) if not list.is_empty() else ""
	elif list.size() > 1 and _body_t > BODY_CYCLE:
		want = str(list[(list.find(_body) + 1) % list.size()])
	if want != _body:
		_body_k = move_toward(_body_k, 0.0, delta * 5.0)
		if _body_k <= 0.0:
			_body = want
			_body_t = 0.0
	elif _body != "":
		_body_k = move_toward(_body_k, 1.0, delta * 3.0)
	var m := unit.mat
	if BODY.has(_body):
		var b: Array = BODY[_body]
		m.set_shader_parameter("sick_dark", b[0])
		m.set_shader_parameter("sick_mid", b[1])
		m.set_shader_parameter("sick_light", b[2])
		m.set_shader_parameter("sick_base", b[3])
		m.set_shader_parameter("sick_wave", b[4])
	m.set_shader_parameter("sick", _body_k)
	m.set_shader_parameter("sick_surge", surge)
	m.set_shader_parameter("sick_t", t)
	m.set_shader_parameter("crack", k["def"])
	m.set_shader_parameter("crack_top", -unit.height() * 0.64 / unit.px_scale)


func _step_icon(on: Array, delta: float) -> void:
	var list := on.filter(func(s): return STATS.has(s))
	if _icon != "":
		_icon_t += delta
		if _icon_t >= ICON_CYCLE or not list.has(_icon):
			_icon = ""
	if _icon == "" and not list.is_empty():
		_icon_i += 1
		_icon = str(list[_icon_i % list.size()])
		_icon_t = 0.0


func _add_bubble(from: float) -> void:
	bubbles.append({"x": randf_range(-0.46, 0.46) * unit.width(), "y": -unit.height() * from - 4.0, "v": randf_range(16.0, 34.0), "s": randi() % 3, "ph": randf() * TAU, "age": 0.0, "life": randf_range(0.8, 1.7)})


func _add_drip(kind: String) -> void:
	var cols := [INK, MID, LIGHT] if kind == "poison" else [Color("#4a0812"), Color("#d8242e"), Color("#ff9a90")]
	drips.append({"x": randf_range(-0.28, 0.28) * unit.width(), "y": -unit.height() * randf_range(0.3, 0.6), "v": 0.0, "hold": 0.3 if kind == "poison" else 0.16, "cols": cols})


func _add_ember(from: float) -> void:
	_add_mote(Vector2(randf_range(-0.4, 0.4) * unit.width(), -unit.height() * from), Vector2(randf_range(-8.0, 8.0), randf_range(-58.0, -28.0)), randf_range(0.6, 1.1), Color("#ffb04a"), 1)


func _add_mote(p: Vector2, v: Vector2, life: float, col: Color, kind: int) -> void:
	motes.append({"p": p, "v": v, "life": life, "age": 0.0, "col": col, "kind": kind, "ph": randf() * TAU})


func _add_pop(x: float, y: float, r: float, col: Color, flat: float) -> void:
	pops.append({"x": x, "y": y, "r": r, "col": col, "flat": flat, "age": 0.0})


func _bubble_x(b: Dictionary) -> float:
	return float(b["x"]) + sin(t * 4.0 + float(b["ph"])) * 2.5


func _alpha(s: String) -> float:
	return clampf(float(k[s]) * 1.6, 0.0, 1.0)


func draw_ground(ci: CanvasItem, w: float, a: float) -> void:
	var beat := 0.8 + 0.2 * sin(t * 2.4)
	for e in [["bleed", Color("#2a0510"), Color("#7a1020"), Color("#c0202c")], ["poison", INK, DARK, MID]]:
		var pk: float = k[e[0]] * beat * a
		if pk > 0.0:
			ci.draw_circle(Vector2.ZERO, w * 1.12, Color(e[1], 0.45 * pk), true, -1.0, false)
			ci.draw_circle(Vector2.ZERO, w, Color(e[2], 0.6 * pk), true, -1.0, false)
			ci.draw_circle(Vector2(-w * 0.2, -w * 0.15), w * 0.55, Color(e[3], 0.45 * pk), true, -1.0, false)
	var bk: float = k["burn"] * a * (0.8 + 0.2 * sin(t * 17.0) * sin(t * 7.0))
	if bk > 0.0:
		ci.draw_circle(Vector2.ZERO, w * 1.3, Color(1.0, 0.4, 0.1, 0.22 * bk), true, -1.0, false)
		ci.draw_circle(Vector2.ZERO, w * 0.85, Color(1.0, 0.6, 0.2, 0.3 * bk), true, -1.0, false)
	var sk: float = k["spd"] * a
	if sk > 0.0:
		for i in 2:
			var f := fmod(t * 0.45 + 0.5 * i, 1.0)
			ci.draw_arc(Vector2.ZERO, w * lerpf(1.5, 0.6, f), 0.0, TAU, 28, Color(STAT_COLS["spd"], 0.75 * sin(f * PI) * sk), 2.0, false)


func _rows(at: Vector2, rows: Array, cols: Array, a: float, flip: bool = false) -> void:
	var w := str(rows[0]).length()
	var o := (at - Vector2(w, rows.size()) * 0.5).round()
	for y in rows.size():
		var row := str(rows[y])
		for x in w:
			var c := int(row[w - 1 - x if flip else x])
			if c > 0:
				draw_rect(Rect2(o + Vector2(x, y), Vector2.ONE), Color(cols[c - 1], a))


func _draw_bubble(at: Vector2, rows: Array, a: float) -> void:
	var n := rows.size()
	var o := (at - Vector2(n, n) * 0.5).round()
	draw_rect(Rect2(o + Vector2(1, 1), Vector2(n - 2, n - 2)), Color(MID, 0.45 * a))
	for y in n:
		for x in n:
			if str(rows[y])[x] == "1":
				draw_rect(Rect2(o + Vector2(x, y), Vector2.ONE), Color(INK if y >= n / 2 else DARK, a))
	draw_rect(Rect2(o + Vector2(1, 1), Vector2(maxi(1, n / 4), maxi(1, n / 4))), Color(LIGHT, a))


func _draw() -> void:
	if k["burn"] > 0.0:
		_draw_flames()
	if k["bleed"] > 0.0:
		_draw_wound()
	if k["res"] > 0.0:
		_draw_barrier()
	for d in drips:
		var a := _alpha("bleed" if d["cols"][0] != INK else "poison")
		var p := Vector2(d["x"], d["y"]).round()
		var long := 3.0 + minf(4.0, float(d["v"]) * 0.03)
		draw_rect(Rect2(p + Vector2(-1, -long), Vector2(3, long + 2)), Color(d["cols"][0], a))
		draw_rect(Rect2(p + Vector2(0, -long), Vector2(1, long + 1)), Color(d["cols"][1], a))
		draw_rect(Rect2(p, Vector2.ONE), Color(d["cols"][2], a))
	for b in bubbles:
		_draw_bubble(Vector2(_bubble_x(b), b["y"]), BUBBLES[int(b["s"])], _alpha("poison") * clampf(float(b["age"]) * 6.0, 0.0, 1.0))
	for m in motes:
		_draw_mote(m)
	for q in pops:
		var f := float(q["age"]) / 0.22
		for i in 6:
			var ang := TAU * float(i) / 6.0
			var dv := Vector2(cos(ang), sin(ang) * float(q["flat"])) * (float(q["r"]) + f * 4.0)
			draw_rect(Rect2((Vector2(q["x"], q["y"]) + dv).round(), Vector2.ONE), Color(q["col"], 1.0 - f))
	if k["spd"] > 0.0:
		_draw_shackle()
	if _icon != "":
		_draw_icon()
	if k["stun"] > 0.0:
		_draw_stars()


func _draw_mote(m: Dictionary) -> void:
	var f := float(m["age"]) / float(m["life"])
	var a := minf(1.0, f * 6.0) * (1.0 - f)
	var p: Vector2 = m["p"]
	var c: Color = m["col"]
	match int(m["kind"]):
		0:
			p = p.round()
			draw_rect(Rect2(p + Vector2(-1, -7), Vector2(3, 9)), Color(0.05, 0.03, 0.1, 0.55 * a))
			draw_rect(Rect2(p + Vector2(0, -6), Vector2(1, 7)), Color(c, a))
			draw_rect(Rect2(p + Vector2(-1, -1), Vector2(3, 1)), Color(c.lightened(0.3), a))
		1:
			p.x += sin(t * 9.0 + float(m["ph"])) * 2.0
			p = p.round()
			c = Color("#fff0a0").lerp(Color("#ff5a1e"), clampf(f * 1.5, 0.0, 1.0))
			draw_rect(Rect2(p, Vector2(2, 2) if f < 0.5 else Vector2.ONE), Color(c, minf(1.0, a * 1.8)))
		2:
			p = p.round()
			draw_rect(Rect2(p + Vector2(-1, 0), Vector2(4, 2)), Color(c, a))
			draw_rect(Rect2(p + Vector2(0, -1), Vector2(2, 4)), Color(c, a))
			draw_rect(Rect2(p, Vector2(1, 1)), Color(1.0, 0.95, 1.0, a))


func _draw_flames() -> void:
	var a := _alpha("burn")
	var spots := [[-0.42, 0.04], [0.4, 0.02], [-0.12, 0.0], [0.2, 0.3], [-0.3, 0.42], [0.06, 0.62]]
	for i in spots.size():
		var fr := int(t * 9.0 + i * 1.7) % FLAMES.size()
		var p := Vector2(float(spots[i][0]) * unit.width(), -unit.height() * float(spots[i][1]) - 3.0)
		_rows(p, FLAMES[fr], FLAME_COLS, a * (0.95 if i < 3 else 0.8), int(t * 5.0 + i) % 2 == 0)


func _draw_wound() -> void:
	var a := _alpha("bleed") * (0.75 + 0.25 * sin(t * 5.0))
	var c := Vector2(0, -unit.height() * 0.45).round()
	for i in 3:
		for j in 9:
			var p := c + Vector2(4 - j + i * 5 - 5, j - 4 + i)
			var thick := 2.0 if j > 1 and j < 7 else 1.0
			draw_rect(Rect2(p, Vector2(thick + 1.0, 1)), Color(0.22, 0.02, 0.06, a))
			draw_rect(Rect2(p, Vector2(thick, 1)), Color(0.95, 0.2, 0.24, a))


func _draw_barrier() -> void:
	var flick := 0.35 + 0.65 * absf(sin(t * 2.3) * sin(t * 5.1 + 1.0))
	var r := Vector2(unit.width() * 0.5 + 7.0, unit.height() * 0.5 + 6.0)
	var c := Vector2(0, -unit.height() * 0.5)
	for i in 12:
		if i % 4 == 3:
			continue
		var a0 := TAU * float(i) / 12.0
		var drop := maxf(0.0, sin(t * 1.7 + i * 2.1)) * 3.0
		var o := Vector2(cos(a0 + 0.26), sin(a0 + 0.26)) * drop
		var p0 := (c + o + Vector2(cos(a0), sin(a0)) * r).round()
		var p1 := (c + o + Vector2(cos(a0 + 0.44), sin(a0 + 0.44)) * r).round()
		draw_line(p0, p1, Color(0.03, 0.12, 0.2, 0.6 * _alpha("res") * flick), 3.0)
		draw_line(p0, p1, Color(STAT_COLS["res"], _alpha("res") * flick), 1.0)


func _draw_shackle() -> void:
	var a := _alpha("spd")
	var back := -unit.facing
	var ankle := Vector2(back * unit.width() * 0.16, _ground - 5.0)
	var ball := Vector2(back * (unit.width() * 0.5 + 5.0), _ground - 4.0)
	for i in 5:
		var f := float(i) / 5.0
		var p := (ankle.lerp(ball, f) + Vector2(0, sin(f * PI) * 3.0)).round()
		draw_rect(Rect2(p - Vector2(1, 1), Vector2(5, 4)), Color(BALL_COLS[0], a))
		draw_rect(Rect2(p, Vector2(3, 2)), Color(BALL_COLS[3 if i % 2 == 0 else 2], a))
	_rows(ball, BALL, BALL_COLS, a)


func _draw_icon() -> void:
	var tex := Art.icon(str(BattleFx.STAT_ICONS.get(_icon, "star")))
	if tex == null:
		return
	var a := _alpha(_icon) * clampf(_icon_t * 5.0, 0.0, 1.0)
	var c := Vector2(unit.facing * (unit.width() * 0.5 + 9.0), -unit.height() * 0.62).round()
	if _icon_t < 0.7:
		if _icon_t > 0.4:
			c.x += 1.0 if int(_icon_t * 30.0) % 2 == 0 else -1.0
		draw_texture_rect(tex, Rect2(c - Vector2(8, 8), Vector2(16, 16)), false, Color(1, 1, 1, a))
		if _icon_t > 0.5:
			_draw_split(c, a)
		return
	var f := clampf((_icon_t - 0.7) / 0.8, 0.0, 1.0)
	if f >= 1.0:
		return
	a *= 1.0 - f * f
	for s in [-1.0, 1.0]:
		draw_set_transform((c + Vector2(s * (2.0 + 7.0 * f), -6.0 * f + 30.0 * f * f)).round(), s * f * 0.9, Vector2.ONE)
		draw_texture_rect_region(tex, Rect2(-8.0 if s < 0.0 else 0.0, -8, 8, 16), Rect2(0.0 if s < 0.0 else 8.0, 0, 8, 16), Color(1, 1, 1, a))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	for i in 5:
		var ang := TAU * float(i) / 5.0 + 0.4
		draw_rect(Rect2((c + Vector2(cos(ang), sin(ang)) * (4.0 + 13.0 * f)).round(), Vector2(2, 2)), Color(STAT_COLS[_icon], a))


func _draw_split(c: Vector2, a: float) -> void:
	for i in 8:
		var x := 1.0 if i % 4 < 2 else -1.0
		draw_rect(Rect2(c + Vector2(x - 1.0, -8 + i * 2), Vector2(2, 2)), Color(0.05, 0.03, 0.1, a))


func _draw_stars() -> void:
	var a := _alpha("stun")
	var c := Vector2(0, -unit.height() + 3.0)
	var rx := clampf(unit.width() * 0.4, 14.0, 34.0)
	var list := []
	for i in 3:
		var ang := t * 3.6 + TAU * float(i) / 3.0
		list.append([sin(ang), cos(ang)])
	list.sort_custom(func(x, y): return x[0] < y[0])
	for e in list:
		var p := c + Vector2(float(e[1]) * rx, float(e[0]) * 5.0)
		var near: bool = float(e[0]) > 0.0
		for o in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1)]:
			_rows(p + o, STAR, [Color("#4a2a0a")], a)
		_rows(p, STAR, [Color("#ffe14a") if near else Color("#c89a2a")], a)
