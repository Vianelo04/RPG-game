class_name StatusFx
extends Node2D

const LIGHT := Color("#d8ff8a")
const MID := Color("#7ed63a")
const DARK := Color("#2f7a2a")
const INK := Color("#16351c")
const BUBBLE_S := ["0110", "1001", "1001", "0110"]
const BUBBLE_M := ["001100", "010010", "100001", "100001", "010010", "001100"]
const BUBBLE_L := ["00111100", "01000010", "10000001", "10000001", "10000001", "10000001", "01000010", "00111100"]

var unit: BattleUnit
var k := 0.0
var surge := 0.0
var t := 0.0
var bubbles: Array = []
var drips: Array = []
var pops: Array = []
var _next_bubble := 0.0
var _next_drip := 0.4


func active() -> bool:
	return unit.u.get("alive", false) and not unit.dead_done and not (unit.u.get("dots", []) as Array).is_empty()


func pulse() -> void:
	surge = 1.0
	k = maxf(k, 0.6)
	for i in 9:
		_add_bubble(randf_range(0.2, 0.9))


func clear() -> void:
	k = 0.0
	surge = 0.0
	bubbles.clear()
	drips.clear()
	pops.clear()


func sway() -> float:
	return sin(t * 2.1) * 0.03 * k


func puddle() -> float:
	return k * (0.8 + 0.2 * sin(t * 2.4))


func step(delta: float) -> void:
	t += delta
	var on := active()
	k = move_toward(k, 1.0 if on else 0.0, delta * 2.2)
	surge = move_toward(surge, 0.0, delta * 1.4)
	if on:
		_next_bubble -= delta
		if _next_bubble <= 0.0:
			_next_bubble = randf_range(0.14, 0.3)
			_add_bubble(randf_range(0.0, 0.55))
		_next_drip -= delta
		if _next_drip <= 0.0:
			_next_drip = randf_range(0.45, 0.85)
			drips.append({"x": randf_range(-0.3, 0.3) * unit.width(), "y": -unit.height() * randf_range(0.3, 0.6), "v": 0.0, "hold": 0.3})
	for b in bubbles:
		b["age"] += delta
		b["y"] -= float(b["v"]) * delta
		if b["age"] >= b["life"]:
			pops.append({"x": _bubble_x(b), "y": b["y"], "s": b["s"], "age": 0.0})
	bubbles = bubbles.filter(func(b): return b["age"] < b["life"])
	for d in drips:
		d["hold"] -= delta
		if d["hold"] <= 0.0:
			d["v"] += 260.0 * delta
			d["y"] += float(d["v"]) * delta
			if d["y"] >= 0.0:
				pops.append({"x": d["x"], "y": -1.0, "s": 0, "age": 0.0})
	drips = drips.filter(func(d): return d["y"] < 0.0)
	for p in pops:
		p["age"] += delta
	pops = pops.filter(func(p): return p["age"] < 0.22)
	position = Vector2(unit.cx(), unit.spr.position.y)
	visible = k > 0.0 or not pops.is_empty()
	unit.mat.set_shader_parameter("sick", k)
	unit.mat.set_shader_parameter("sick_surge", surge)
	unit.mat.set_shader_parameter("sick_t", t)
	queue_redraw()


func _add_bubble(from: float) -> void:
	bubbles.append({"x": randf_range(-0.46, 0.46) * unit.width(), "y": -unit.height() * from - 4.0, "v": randf_range(16.0, 34.0), "s": randi() % 3, "ph": randf() * TAU, "age": 0.0, "life": randf_range(0.8, 1.7)})


func _bubble_x(b: Dictionary) -> float:
	return float(b["x"]) + sin(t * 4.0 + float(b["ph"])) * 2.5


func _pattern(at: Vector2, rows: Array, a: float) -> void:
	var n := rows.size()
	var o := (at - Vector2(n, n) * 0.5).round()
	draw_rect(Rect2(o + Vector2(1, 1), Vector2(n - 2, n - 2)), Color(MID, 0.45 * a))
	for y in n:
		for x in n:
			if str(rows[y])[x] == "1":
				draw_rect(Rect2(o + Vector2(x, y), Vector2.ONE), Color(INK if y >= n / 2 else DARK, a))
	draw_rect(Rect2(o + Vector2(1, 1), Vector2(maxi(1, n / 4), maxi(1, n / 4))), Color(LIGHT, a))


func _draw() -> void:
	var a := clampf(k * 1.6, 0.0, 1.0)
	for d in drips:
		var p := Vector2(d["x"], d["y"]).round()
		var long := 3.0 + minf(4.0, float(d["v"]) * 0.03)
		draw_rect(Rect2(p + Vector2(-1, -long), Vector2(3, long + 2)), Color(INK, a))
		draw_rect(Rect2(p + Vector2(0, -long), Vector2(1, long + 1)), Color(MID, a))
		draw_rect(Rect2(p, Vector2.ONE), Color(LIGHT, a))
	for b in bubbles:
		_pattern(Vector2(_bubble_x(b), b["y"]), [BUBBLE_S, BUBBLE_M, BUBBLE_L][int(b["s"])], a * clampf(float(b["age"]) * 6.0, 0.0, 1.0))
	for q in pops:
		var f := float(q["age"]) / 0.22
		var r := 2.0 + float(q["s"]) + f * 4.0
		for i in 6:
			var ang := TAU * float(i) / 6.0
			var dv := Vector2(cos(ang), sin(ang) * (0.4 if int(q["y"]) == -1 else 1.0)) * r
			draw_rect(Rect2((Vector2(q["x"], q["y"]) + dv).round(), Vector2.ONE), Color(LIGHT, 1.0 - f))
