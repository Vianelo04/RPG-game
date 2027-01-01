class_name PaintedFx
extends RefCounted

const FX := "res://assets/terr/fx/%s.gdshader"
const NOISE := "res://assets/terr/fx/ruido.png"
const SWAY := {
	"trigo": {"amp": 0.085, "vel": 1.9, "onda": 0.018},
	"planta": {"amp": 0.05, "vel": 1.6, "onda": 0.03},
	"copa": {"amp": 0.014, "vel": 0.9, "onda": 0.01},
	"junco": {"amp": 0.07, "vel": 1.2, "onda": 0.02},
	"cogu": {"amp": 0.03, "vel": 1.1, "onda": 0.05, "respira": 0.022},
	"cogulento": {"amp": 0.008, "vel": 0.8, "onda": 0.03, "respira": 0.012},
	"cristal": {"amp": 0.0, "vel": 1.0, "pulsa": 0.35},
	"brasa": {"amp": 0.0, "vel": 1.0, "pulsa": 0.3},
	"boia": {"amp": 0.0, "vel": 1.5, "boia": 2.6, "onda": 0.02},
	"pano": {"amp": 0.02, "vel": 1.7, "onda": 0.04},
}

static var _mats: Dictionary = {}


static func sway(kind: String) -> ShaderMaterial:
	if not _mats.has(kind):
		var m := _mat("balanco")
		var s: Dictionary = SWAY.get(kind, {})
		for k in s:
			m.set_shader_parameter(k, s[k])
		_mats[kind] = m
	return _mats[kind]


static func _mat(shader: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load(FX % shader)
	return m


static func _quad(size: Vector2, m: ShaderMaterial) -> ColorRect:
	var r := ColorRect.new()
	r.size = size
	r.material = m
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r


static func _tiles(list: Array, size: Vector2, m: ShaderMaterial) -> Node2D:
	var root := Node2D.new()
	var c := 1024.0
	for q in list:
		var a := Vector2(float(q[0]), float(q[1])) * c
		var b := (a + Vector2(c, c)).min(size)
		var g := Polygon2D.new()
		g.polygon = PackedVector2Array([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)])
		g.material = m
		root.add_child(g)
	return root


static func _col(c: Variant) -> Color:
	return Color(str(c))


static func liquid(size: Vector2, mask: Texture2D, d: Dictionary, mirror: Texture2D = null) -> Node:
	var lava := str(d.get("modo", "agua")) == "lava"
	var m := _mat("lava" if lava else "liquido")
	m.set_shader_parameter("mascara", mask)
	m.set_shader_parameter("ruido", load(NOISE))
	m.set_shader_parameter("area", size)
	m.set_shader_parameter("vel", float(d.get("vel", 1.0)))
	if not lava:
		var cs: Array = d.get("cores", [])
		for i in cs.size():
			m.set_shader_parameter("c%d" % i, _col(cs[i]))
		for k in ["brilho", "raso", "malha"]:
			if d.has(k):
				m.set_shader_parameter(k, float(d[k]))
		if mirror != null:
			m.set_shader_parameter("espelho", mirror)
			m.set_shader_parameter("reflexo", float(d.get("reflexo", 0.6)))
	return _tiles(d.get("blocos", []), size, m)


static func glow(size: Vector2, mask: Texture2D, d: Dictionary) -> Node:
	var g: Array = d["clarao"]
	var m := _mat("clarao")
	m.set_shader_parameter("mascara", mask)
	m.set_shader_parameter("ruido", load(NOISE))
	m.set_shader_parameter("area", size)
	m.set_shader_parameter("cor", _col(g[0]))
	m.set_shader_parameter("forca", float(g[1]))
	return _tiles(d.get("margens", []), size, m)


static func fall(f: Array) -> Node:
	var hot := (f as Array).size() > 6 and bool(f[6])
	var m := _mat("quedalava" if hot else "queda")
	var size := Vector2(float(f[2]), float(f[3]))
	m.set_shader_parameter("ruido", load(NOISE))
	m.set_shader_parameter("area", size)
	m.set_shader_parameter("semente", float(f[0]))
	m.set_shader_parameter("vel", float(f[5]))
	for i in 4:
		m.set_shader_parameter("c%d" % (i + 1), _col((f[4] as Array)[i]))
	var q := _quad(size, m)
	q.position = Vector2(float(f[0]), float(f[1]))
	return q


static func fire(f: Array, k: float) -> Node2D:
	var m := _mat("fogo")
	var size := Vector2(float(f[2]), float(f[3]))
	m.set_shader_parameter("ruido", load(NOISE))
	m.set_shader_parameter("area", size)
	m.set_shader_parameter("tipo", int(f[5]))
	m.set_shader_parameter("semente", fmod(float(f[0]) * 0.37, 9.0))
	var n := Node2D.new()
	n.position = Vector2(float(f[0]), float(f[4])) * k
	n.scale = Vector2(k, k)
	var q := _quad(size, m)
	q.position = Vector2(0.0, float(f[1]) - float(f[4]))
	n.add_child(q)
	return n


static func veil(size: Vector2, v: Array) -> Node:
	var m := _mat("raio" if str(v[0]) == "raios" else "veu")
	m.set_shader_parameter("ruido", load(NOISE))
	m.set_shader_parameter("area", size)
	m.set_shader_parameter("tipo", ["nevoa", "nuvens", "raios"].find(str(v[0])))
	m.set_shader_parameter("cor", _col(v[1]))
	m.set_shader_parameter("forca", float(v[2]))
	return _quad(size, m)


static func canopy(size: Vector2, tex: Texture2D) -> Node2D:
	var m := _mat("folhas")
	m.set_shader_parameter("ruido", load(NOISE))
	m.set_shader_parameter("folhas", tex)
	var b := Below.new()
	b.mid = size * 0.25
	var g := Polygon2D.new()
	var e := 260.0
	g.polygon = PackedVector2Array([Vector2(-e, -e), Vector2(size.x + e, -e), size + Vector2(e, e), Vector2(-e, size.y + e)])
	g.material = m
	b.add_child(g)
	return b


class Below extends Node2D:
	var mid := Vector2.ZERO

	func _process(_d: float) -> void:
		var cam := get_viewport().get_camera_2d()
		if cam != null:
			position = ((cam.get_screen_center_position() - mid) * 0.24).round()


class Fountain extends Node2D:
	var pools: Array = []
	var top := 0.0
	var cols: Array = []
	var flag := ""
	var t := 0.0
	var alive := 1.0

	func _ready() -> void:
		if flag != "" and not Game.has_flag(flag):
			alive = 0.0

	func _process(delta: float) -> void:
		var on := flag == "" or Game.has_flag(flag)
		alive = move_toward(alive, 1.0 if on else 0.0, delta * 0.4)
		t += delta * (0.35 + 0.65 * alive)
		queue_redraw()

	func _tone(i: int) -> Color:
		var c: Color = cols[i]
		var g := c.get_luminance()
		return Color(g * 0.42, g * 0.42, g * 0.5).lerp(c, alive)

	func _ell(cy: float, rx: float, ry: float, w: float) -> PackedVector2Array:
		var a0 := -PI * 0.5 + asin(minf(0.9, w / rx))
		var out := PackedVector2Array()
		for i in 33:
			var a := a0 + (TAU - (a0 + PI * 0.5) * 2.0) * float(i) / 32.0
			out.append(Vector2(cos(a) * rx, cy + sin(a) * ry))
		out.append(Vector2(-w, cy + minf(3.0, ry * 0.3)))
		out.append(Vector2(w, cy + minf(3.0, ry * 0.3)))
		return out

	func _draw() -> void:
		var n := pools.size()
		for i in n:
			var p: Array = pools[i]
			var cy: float = p[0]
			var rx: float = p[1]
			var ry: float = p[2]
			var w := 7.0 if i == 0 else (5.0 if i == 1 else 3.0)
			draw_colored_polygon(_ell(cy, rx, ry, w), _tone(0))
			draw_colored_polygon(_ell(cy + ry * 0.12, rx * 0.84, ry * 0.8, w), _tone(1))
			for q in (5 if i == 0 else 2):
				var f := fposmod(t * 0.34 + float(q) / (5.0 if i == 0 else 2.0), 1.0)
				var r := 0.3 + f * 0.66
				var c := _tone(3)
				c.a = (1.0 - f) * 0.75
				draw_arc_ell(Vector2(0, cy), rx * r, ry * r, 0.1, PI - 0.1, c)
				draw_arc_ell(Vector2(0, cy), rx * r, ry * r, PI + 0.1, PI + 1.0, c)
				draw_arc_ell(Vector2(0, cy), rx * r, ry * r, TAU - 1.0, TAU - 0.1, c)
			if i == 0:
				for q in 9:
					var a := float(q) * 2.4
					var tw := sin(t * 3.0 + a * 3.0)
					if tw > 0.35 and alive > 0.5:
						var at := Vector2(cos(a) * rx * 0.78, cy + absf(sin(a)) * ry * 0.72)
						draw_rect(Rect2(at - Vector2(1.5, 0), Vector2(3, 1)), Color(1, 1, 1, tw))
						draw_rect(Rect2(at - Vector2(0, 1.5), Vector2(1, 3)), Color(1, 1, 1, tw))
		for i in range(1, n):
			var a: Array = pools[i]
			var b: Array = pools[i - 1]
			var m := 15 if i == 1 else 9
			for q in m:
				if alive < 0.5 and q % 5 != 2:
					continue
				var an := -0.22 + (PI + 0.44) * float(q) / float(m - 1)
				var s := Vector2(cos(an) * float(a[1]) * 1.1, float(a[0]) + sin(an) * float(a[2]) * 1.1)
				var e := Vector2(cos(an) * (float(a[1]) * 1.1 + 9.0), float(b[0]) + sin(an) * float(b[2]) * 0.62)
				_stream(s, e, 2.0, float(q) * 0.37, 2.0 if alive > 0.5 else 1.0)
				if alive > 0.2:
					var sp := fposmod(t * 2.0 + float(q) * 0.31, 1.0)
					var c := _tone(3)
					c.a = (1.0 - sp) * alive
					draw_arc_ell(e, 2.0 + sp * 5.0, 1.0 + sp * 2.0, 0.0, TAU, c)
		if alive > 0.1:
			var l: Array = pools[n - 1]
			for q in 8:
				var an2 := TAU * float(q) / 8.0 + 0.2
				_stream(Vector2(0, top), Vector2(cos(an2) * float(l[1]) * 0.86, float(l[0]) + sin(an2) * float(l[2]) * 0.7), -15.0 * alive, float(q) * 0.23, 1.4)

	func draw_arc_ell(o: Vector2, rx: float, ry: float, a0: float, a1: float, c: Color) -> void:
		var pts := PackedVector2Array()
		for i in 13:
			var a := a0 + (a1 - a0) * float(i) / 12.0
			pts.append(o + Vector2(cos(a) * rx, sin(a) * ry))
		draw_polyline(pts, c, 1.0)

	func _stream(s: Vector2, e: Vector2, lift: float, ph: float, wd: float) -> void:
		var last := s
		for i in range(1, 10):
			var u := float(i) / 9.0
			var p := Vector2(lerpf(s.x, e.x, sqrt(u) if lift > 0.0 else u), lerpf(s.y, e.y, u * u))
			if lift < 0.0:
				p = s.lerp(e, u) + Vector2(0, lift * 4.0 * u * (1.0 - u))
			var f := fposmod(u * 1.6 - t * 1.9 + ph, 1.0)
			var c := _tone(3) if f < 0.3 else (_tone(2) if f < 0.72 else _tone(1))
			c.a = 0.95 if f < 0.72 else 0.6
			draw_line(last, p, c, wd)
			last = p


class Waystone extends Node2D:
	var gem: Texture2D
	var who: Node2D
	var t := 0.0
	var near := 0.0

	func _process(delta: float) -> void:
		t += delta
		var close := who != null and is_instance_valid(who) and who.global_position.distance_to(global_position) < 96.0
		near = move_toward(near, 1.0 if close else 0.0, delta * 2.0)
		queue_redraw()

	func _draw() -> void:
		var c := Color(0.5, 1.0, 0.95)
		for r in 2:
			var rx := 20.0 - float(r) * 7.0
			for i in 12:
				var a := TAU * float(i) / 12.0 + t * (0.5 if r == 0 else -0.8)
				var b := a + (0.3 if i % 3 else 0.14)
				var g := 0.35 + 0.35 * sin(t * 2.4 + float(i)) + near * 0.3
				draw_line(Vector2(cos(a) * rx, sin(a) * rx * 0.42 - 7.0), Vector2(cos(b) * rx, sin(b) * rx * 0.42 - 7.0), Color(c, clampf(g, 0.12, 1.0)), 1.0)
		for i in 7:
			var f := fposmod(t * (0.3 + 0.05 * float(i % 3)) + float(i) * 0.37, 1.0)
			var x := cos(float(i) * 2.1 + t * 0.4) * 15.0
			draw_rect(Rect2(x, -8.0 - f * (34.0 + near * 14.0), 1, 4.0 * (1.0 - f) + 1.0), Color(0.8, 1.0, 1.0, (1.0 - f) * (0.5 + near * 0.5)))
		var y := -31.0 + sin(t * 1.7) * 2.5
		var gl := 0.16 + 0.07 * sin(t * 2.5) + near * 0.12
		for k in 4:
			draw_circle(Vector2(0, y), 9.0 + float(k) * 4.0, Color(c, gl * 0.45))
		var sz := gem.get_size() * 0.5
		var sq := 0.86 + 0.14 * absf(cos(t * 0.9))
		draw_texture_rect(gem, Rect2(-sz.x * 0.5 * sq, y - sz.y * 0.5, sz.x * sq, sz.y), false, Color(1.0 + near * 0.2, 1.0 + near * 0.2, 1.0 + near * 0.2))
		for k in 3:
			var a3 := t * 1.3 + float(k) * TAU / 3.0
			draw_rect(Rect2(Vector2(cos(a3) * 13.0, y + sin(a3) * 4.5) - Vector2(1, 1), Vector2(2, 2)), Color(0.85, 1, 1, 0.9 if sin(a3) > -0.2 else 0.35))


class Boat extends Node2D:
	var tex: Texture2D
	var rider: Texture2D
	var side: Texture2D
	var pts: PackedVector2Array = []
	var speed := 10.0
	var lit := false
	var t := randf() * 9.0
	var at := 0
	var way := 1
	var rest := 0.0
	var flip := false
	var wake: Array = []
	var lamp: PointLight2D

	func _ready() -> void:
		position = pts[0]
		if pts.size() > 1:
			at = 1
			flip = pts[1].x < pts[0].x

	func _process(delta: float) -> void:
		t += delta
		var run := pts.size() > 1 and rest <= 0.0
		if run:
			var g := pts[at]
			var d := g - position
			var s := speed * delta * (0.72 + 0.5 * maxf(0.0, sin(t * 2.4)))
			if absf(d.x) > 2.0:
				flip = d.x < 0.0
			if d.length() <= s:
				position = g
				at += way
				if at >= pts.size() or at < 0:
					way = -way
					at += way * 2
					rest = 2.5
			else:
				position += d.normalized() * s
				if int(t * 5.0) != int((t - delta) * 5.0):
					wake.append([position, 0.0])
		else:
			rest -= delta
		for w in wake:
			w[1] += delta
		while not wake.is_empty() and wake[0][1] > 2.6:
			wake.pop_front()
		if lamp:
			lamp.position = Vector2(-28.0 if flip else 28.0, -18.0)
			lamp.energy = 0.8 + 0.12 * sin(t * 7.0)
		queue_redraw()

	func _onda(o: Vector2, r: float, c: Color) -> void:
		var q := PackedVector2Array()
		for i in 11:
			var a := 0.2 + (PI - 0.4) * float(i) / 10.0
			q.append(o + Vector2(cos(a) * r, sin(a) * r * 0.24))
		draw_polyline(q, c, 1.0)

	func _draw() -> void:
		for w in wake:
			var a: float = w[1] / 2.6
			var c: Vector2 = (w[0] as Vector2) - position + Vector2(0, 2)
			_onda(c, 7.0 + a * 17.0, Color(0.85, 1.0, 1.0, 0.5 * (1.0 - a)))
		var up := roundf(sin(t * 1.7) * 1.2)
		var tilt := sin(t * 1.3) * 0.022
		var sc := Vector2(-1, 1) if flip else Vector2(1, 1)
		_onda(Vector2(0, 2), 36.0 + sin(t * 1.7) * 2.0, Color(0.85, 1.0, 1.0, 0.5))
		if rider != null:
			draw_set_transform(Vector2(0, up), tilt, sc)
			var rs := rider.get_size()
			draw_texture_rect_region(rider, Rect2(-rs.x * 0.25 - 4.0, -7.0 - rs.y * 0.375, rs.x * 0.5, rs.y * 0.375), Rect2(0, 0, rs.x, rs.y * 0.75))
			var k := sin(t * 2.4)
			var a0 := Vector2(5, -18)
			var a1 := Vector2(5 + k * 13.0, 5.0 - maxf(0.0, k) * 4.0)
			draw_line(a0 + (a0 - a1) * 0.3, a1, Color("#3a2820"), 2.5)
			draw_line(a0 + (a0 - a1) * 0.3, a1, Color("#a87c52"), 1.2)
			draw_line(a1, a1 + (a1 - a0).normalized() * 6.0, Color("#c89a68"), 3.0)
		draw_set_transform(Vector2(0, up), tilt, sc)
		draw_texture_rect(tex, Rect2(-tex.get_width() * 0.25, -tex.get_height() * 0.25 - 8.0, tex.get_width() * 0.5, tex.get_height() * 0.5), false)


class Critters extends Node2D:
	const PAL := {
		"borboleta": ["#f8f0ff", "#ffc24a", "#f48ab0", "#8ac8ff"],
		"libelula": ["#7af0d8", "#9ad0ff", "#c8ff9a", "#7af0d8"],
		"passaro": ["#2a4a48", "#f4f0e0", "#2a4a48", "#d86a4a"],
		"peixe": ["#ff8a3a", "#ffffff", "#ffb84a", "#f46a4a"],
		"peixeluz": ["#9affe8", "#8ad0ff", "#ffb0f0", "#9affe8"],
		"corvo": ["#16141c", "#1e1a26", "#16141c", "#1e1a26"],
	}
	var kind := "borboleta"
	var homes: Array = []
	var t := 0.0

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()

	func _draw() -> void:
		var pal: Array = PAL.get(kind, PAL["borboleta"])
		for i in homes.size():
			var o: Vector2 = homes[i]
			var s := float(i) * 1.7
			var c := Color(str(pal[i % pal.size()]))
			match kind:
				"passaro", "corvo":
					var r := 150.0 + float(i % 4) * 40.0
					var a := t * (0.16 + 0.02 * float(i % 3)) + s
					var p := o + Vector2(cos(a) * r, sin(a) * r * 0.45)
					var fl := sin(t * 9.0 + s) * (1.0 if fmod(t + s, 5.0) < 3.0 else 0.15)
					draw_circle(p + Vector2(10, 52), 3.0, Color(0, 0, 0, 0.16))
					draw_polyline(PackedVector2Array([p + Vector2(-7, -4.0 * fl), p + Vector2(-3, -1), p, p + Vector2(3, -1), p + Vector2(7, -4.0 * fl)]), c, 2.0)
				"peixe", "peixeluz":
					var a2 := t * (0.3 + 0.07 * float(i % 3)) * (1.0 if i % 2 == 0 else -1.0) + s
					var p2 := o + Vector2(cos(a2) * 26.0, sin(a2 * 1.3) * 11.0)
					var d := Vector2(-sin(a2) * 26.0, cos(a2 * 1.3) * 14.0) * (1.0 if i % 2 == 0 else -1.0)
					d = d.normalized()
					var n := Vector2(-d.y, d.x)
					var w := sin(t * 7.0 + s) * 1.6
					var b := Color(c, 0.72)
					draw_colored_polygon(PackedVector2Array([p2 + d * 5.0, p2 + n * 2.2, p2 - d * 4.0, p2 - n * 2.2]), b)
					draw_colored_polygon(PackedVector2Array([p2 - d * 3.0, p2 - d * 7.0 + n * (2.4 + w), p2 - d * 7.0 - n * (2.4 - w)]), b)
				_:
					var p3 := o + Vector2(sin(t * 0.7 + s) * 34.0 + sin(t * 1.9 + s) * 8.0, cos(t * 0.5 + s * 2.0) * 20.0 - 14.0 + sin(t * 3.1 + s) * 4.0)
					var f := absf(sin(t * 11.0 + s))
					if kind == "libelula":
						draw_line(p3 + Vector2(-5, 0), p3 + Vector2(3, 0), c, 1.2)
						draw_line(p3 + Vector2(1, -4.0 * f - 1.0), p3 + Vector2(1, 4.0 * f + 1.0), Color(0.9, 1, 1, 0.6), 1.2)
						draw_line(p3 + Vector2(-1, -4.0 * f), p3 + Vector2(-1, 4.0 * f), Color(0.9, 1, 1, 0.5), 1.0)
					else:
						var e := 0.8 + 3.0 * f
						draw_rect(Rect2(p3 + Vector2(-e, -2), Vector2(e, 3)), c)
						draw_rect(Rect2(p3 + Vector2(0.6, -2), Vector2(e, 3)), c)
						draw_rect(Rect2(p3 + Vector2(0, -2), Vector2(0.8, 4)), Color("#2a2028"))
