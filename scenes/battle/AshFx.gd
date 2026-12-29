class_name AshFx
extends Node2D

const EMBER := [Color("#fff0b0"), Color("#ff9a3a"), Color("#c83a1e")]
const ASH := [Color("#d8d4dc"), Color("#9a94a4"), Color("#5c5668")]
const WISP := [Color("#eafff8"), Color("#7af0d0"), Color("#5a9cf0")]
const WISP_TIME := 1.1

var wind := -1.0
var light := false
var flakes: Array = []
var pile: Dictionary = {}
var pile_a := 1.0
var ground := 0.0
var wisp_at := Vector2.ZERO
var wisp_t := -1.0
var closing := false
var t := 0.0


func shed(at: Vector2, col: Color) -> void:
	if light:
		flakes.append({"p": at, "v": Vector2(randf_range(-7.0, 7.0), randf_range(-46.0, -14.0)), "age": 0.0, "life": randf_range(0.6, 1.3), "hot": false, "col": WISP[randi() % 3], "ph": randf() * TAU, "s": 2 if randf() < 0.4 else 1})
		return
	var hot := randf() < 0.45
	flakes.append({
		"p": at, "v": Vector2(wind * randf_range(6.0, 30.0), randf_range(-34.0, -8.0)), "age": 0.0,
		"life": randf_range(0.7, 1.5), "hot": hot, "col": col.lerp(ASH[randi() % 3], 0.75), "ph": randf() * TAU, "s": 2 if randf() < 0.4 else 1,
	})
	if randf() < 0.3:
		var x := int(round(at.x + randf_range(-3.0, 3.0)))
		pile[x] = int(pile.get(x, 0)) + 1


func finish(at: Vector2) -> void:
	closing = true
	wisp_at = at
	wisp_t = 0.0


func _process(delta: float) -> void:
	t += delta
	for f in flakes:
		f["age"] += delta
		f["v"].x += wind * 46.0 * delta
		f["v"].y -= 10.0 * delta
		f["p"] += (f["v"] + Vector2(0, sin(t * 6.0 + float(f["ph"])) * 14.0)) * delta
	flakes = flakes.filter(func(f): return f["age"] < f["life"])
	if closing:
		wisp_t += delta
		pile_a = clampf(2.4 - wisp_t * 1.8, 0.0, 1.0)
		if wisp_t > WISP_TIME + 0.3 and flakes.is_empty():
			queue_free()
	queue_redraw()


func _draw() -> void:
	_draw_pile()
	for f in flakes:
		var k := float(f["age"]) / float(f["life"])
		var c: Color = f["col"]
		if f["hot"] and k < 0.6:
			c = EMBER[mini(int(k * 5.0), 2)]
		draw_rect(Rect2((f["p"] as Vector2).round(), Vector2(f["s"], f["s"])), Color(c, minf(1.0, 2.2 * (1.0 - k))))
	if not light and wisp_t >= 0.0 and wisp_t < WISP_TIME:
		for i in 9:
			var w := wisp_t - i * 0.035
			if w > 0.0:
				_draw_wisp(w, i)


func _draw_pile() -> void:
	if pile.is_empty():
		return
	var lo := int(pile.keys().min())
	var hi := int(pile.keys().max())
	var mid := (lo + hi) * 0.5
	var half := maxf(6.0, (hi - lo) * 0.42)
	var tall := minf(12.0, 1.0 + half * 0.22)
	for x in range(int(mid - half), int(mid + half) + 1):
		var q := (x - mid) / half
		var h := int(round(tall * pow(maxf(0.0, 1.0 - q * q), 0.8) + 0.6 * sin(x * 1.3) * (1.0 - absf(q))))
		if h <= 0:
			continue
		var grain := absi(x * 7 + 3) % 11
		draw_rect(Rect2(x, ground - h, 1, h), Color(ASH[2].darkened(0.25), pile_a))
		draw_rect(Rect2(x, ground - h, 1, maxi(1, h - 2)), Color(ASH[2], pile_a))
		if h > 2:
			draw_rect(Rect2(x, ground - h, 1, 1 + grain % 2), Color(ASH[1], pile_a))
		if grain == 0 and h > 2:
			draw_rect(Rect2(x, ground - 2, 1, 1), Color(EMBER[1], pile_a * (0.6 + 0.4 * sin(t * 8.0 + x))))


func _draw_wisp(w: float, i: int) -> void:
	var k := w / WISP_TIME
	var p := (wisp_at + Vector2(sin(k * 9.0) * 7.0, -78.0 * k * (0.5 + 0.5 * k))).round()
	var a := minf(1.0, k * 8.0) * clampf((1.0 - k) * 2.2, 0.0, 1.0)
	if i == 0:
		draw_circle(p, 9.0, Color(WISP[1], 0.14 * a))
		draw_circle(p, 6.0, Color(WISP[1], 0.25 * a))
		draw_rect(Rect2(p - Vector2(2, 3), Vector2(4, 6)), Color(WISP[1], a))
		draw_rect(Rect2(p - Vector2(3, 2), Vector2(6, 4)), Color(WISP[1], a))
		draw_rect(Rect2(p - Vector2(1, 2), Vector2(2, 4)), Color(WISP[0], a))
	else:
		var s := 3.0 if i < 3 else (2.0 if i < 6 else 1.0)
		draw_rect(Rect2(p - Vector2(s, s) * 0.5, Vector2(s, s)), Color(WISP[2 if i > 4 else 1], a * (1.0 - i / 10.0)))
