class_name CinKit
extends RefCounted

const SKY_SHADER := "res://scenes/title/cin/sky.gdshader"
const LIGHT_SHADER := "res://scenes/title/cin/light.gdshader"

const PAL := {
	"o": "24142a", "h": "f2c14e", "H": "fff1a8", "d": "b9822a", "s": "f6cfa8", "S": "d89a7a",
	"w": "ffffff", "b": "3a78e8", "B": "1b2f6e", "l": "7a4a3a", "m": "8a3a40", "c": "e9e3d3",
	"C": "b5ab98", "r": "f09a8a", "t": "9fd8ff", "g": "5fe3a1", "G": "2f9a68", "y": "ffd98a",
	"Y": "b8893a", "k": "0d0a14", "e": "ff7a3a", "E": "ffd070", "a": "6b6b78",
}

const ART := {
	"kid_shut": [
		"...........o..o...o.o.........",
		".........oohoohoooHohoo.......",
		"........ohhhHhhhhHHhhhho......",
		".......ohhHHhhhhhhhhhhhhoo....",
		"......ohhhhhhhhhhhHhhhhhhho...",
		".....ohhhhdhhhhhhhhhhhdhhhho..",
		".....ohhhdhhhhhdhhhhhhhdhhhho.",
		"...oooohdhhhhhdhhhhdhhhhdoooo.",
		"..osssodhhhhhdhhhhhhdhhhosssso",
		".ossssohsdhhsssdhssdhhhdosssSo",
		".osSsSoossssssssssssssssoSsSso",
		".osSsSosoossssssssssooososSsSo",
		".osSsSosllssssssssssslloosSsSo",
		".osSsSosssllsssssssllssoosSsSo",
		".ossssosrrssssssssssssrrosssso",
		"..ossSossssssssSSsssssssoSsso.",
		"...ooooSsssssssssssssssoSooo..",
		"......oSssssmmmmmmmsssSo......",
		".......oSssssssssssssSo.......",
		"........oSSssssssssSSo........",
		".........ooSSSSSSSSoo.........",
		".........occcoooooocco........",
		".......ooccccccccccccccoo.....",
		".....occcccCccccccccccCcccoo..",
		"....occcccCccccccccccccCcccco.",
		"...occcccCcccccccccccccccCccco",
		"...occcccCccccccccccccccccCcco",
	],
	"kid_open": [
		"...........o..o...o.o.........",
		".........oohoohoooHohoo.......",
		"........ohhhHhhhhHHhhhho......",
		".......ohhHHhhhhhhhhhhhhoo....",
		"......ohhhhhhhhhhhHhhhhhhho...",
		".....ohhhhdhhhhhhhhhhhdhhhho..",
		".....ohhhdhhhhhdhhhhhhhdhhhho.",
		"...oooohdhhhhhdhhhhdhhhhdoooo.",
		"..osssodhhhhhdhhhhhhdhhhosssso",
		".ossssohsdhhsssdhssdhhhdosssSo",
		".osSsSoosllsssssssssllssoSsSso",
		".osSsSosowwwossssssowwwoosSsSo",
		".osSsSosowbBossssssobBwoosSsSo",
		".osSsSosowbbossssssobbwoosSsSo",
		".ossssostoooossssssooootosssso",
		"..ossSosstsssssSSssssstsoSsso.",
		"...ooooSsssssssssssssssoSooo..",
		"......oSsssssssmmssssssSo.....",
		".......oSssssssmmssssssSo.....",
		"........oSSssssssssssSSo......",
		".........ooSSSSSSSSSSoo.......",
		".........occcoooooocco........",
		".......ooccccccccccccccoo.....",
		".....occcccCccccccccccCcccoo..",
		"....occcccCccccccccccccCcccco.",
		"...occcccCcccccccccccccccCccco",
		"...occcccCccccccccccccccccCcco",
	],
	"monk": [
		".....kk.......",
		"....kkkk......",
		"...kkkkkk.....",
		"...kkkkkk...k.",
		"..kkkkkkkk..k.",
		"..kkkkkkkk.kkk",
		"..kkkkkkkkkkk.",
		".kkkkkkkkkkkk.",
		".kkkkkkkkk..k.",
		".kkkkkkkkk..k.",
		".kkkkkkkkk..k.",
		".kkkkkkkkk..k.",
		".kkkkkkkkk..k.",
		"kkkkkkkkkk..k.",
		"kkkkkkkkkkk.k.",
		"kkkkkkkkkkk.k.",
		"kkkkkkkkkkk.k.",
		"kkkkk.kkkkk.k.",
	],
	"pendant_half": [
		".......yyy.......",
		"......y...y......",
		"......y...y......",
		".......yyy.......",
		".......oYo.......",
		".....ooYYYoo.....",
		"....oYYyyyYo.....",
		"...oYyGggggo.....",
		"..oYyGgHHgo......",
		"..oYGgHHggo......",
		".oYyGgHgggoo.....",
		".oYyGgggggggo....",
		".oYyGggggggo.....",
		".oYyGGgggggo.....",
		"..oYyGGgggo......",
		"..oYyyGGggo......",
		"...oYyyGGgo......",
		"....ooYyGo.......",
		"......oYo........",
		".......o.........",
	],
}

static var _tex_cache: Dictionary = {}
static var _sky_shader: Shader
static var _light_shader: Shader


static func art(name: String) -> Texture2D:
	if _tex_cache.has(name):
		return _tex_cache[name]
	var rows: Array = ART.get(name, [])
	if rows.is_empty():
		return null
	var w := 0
	for r in rows:
		w = maxi(w, str(r).length())
	var img := Image.create(w, rows.size(), false, Image.FORMAT_RGBA8)
	img.fill(Color(0, 0, 0, 0))
	for y in rows.size():
		var r: String = rows[y]
		for x in r.length():
			var ch := r[x]
			if PAL.has(ch):
				img.set_pixel(x, y, Color(PAL[ch]))
	var tex := ImageTexture.create_from_image(img)
	_tex_cache[name] = tex
	return tex


static func release() -> void:
	_tex_cache.clear()
	_sky_shader = null
	_light_shader = null


static func sky(parent: Node, rect: Rect2) -> ColorRect:
	if _sky_shader == null:
		_sky_shader = load(SKY_SHADER)
	var c := ColorRect.new()
	c.position = rect.position
	c.size = rect.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = _sky_shader
	m.set_shader_parameter("size", rect.size)
	c.material = m
	parent.add_child(c)
	return c


static func light(parent: Node, rect: Rect2) -> ColorRect:
	if _light_shader == null:
		_light_shader = load(LIGHT_SHADER)
	var c := ColorRect.new()
	c.position = rect.position
	c.size = rect.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = _light_shader
	m.set_shader_parameter("size", rect.size)
	c.material = m
	parent.add_child(c)
	return c


static func setp(c: CanvasItem, key: String, v: Variant) -> void:
	var m := c.material as ShaderMaterial
	if m:
		m.set_shader_parameter(key, v)


static func painter(parent: Node, fn: Callable) -> Painter:
	var p := Painter.new()
	p.fn = fn
	parent.add_child(p)
	return p


static func node(parent: Node, pos: Vector2 = Vector2.ZERO, s: float = 1.0) -> Node2D:
	var n := Node2D.new()
	n.position = pos
	n.scale = Vector2(s, s)
	parent.add_child(n)
	return n


static func ease_io(x: float) -> float:
	var c := clampf(x, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


static func seg(t: float, a: float, b: float) -> float:
	if b <= a:
		return 1.0 if t >= b else 0.0
	return clampf((t - a) / (b - a), 0.0, 1.0)


static func sprite(ci: CanvasItem, tex: Texture2D, pos: Vector2, s: float = 1.0, crop_h: int = -1, mod: Color = Color.WHITE, flip: bool = false) -> void:
	if tex == null:
		return
	var src: Texture2D = tex
	var region := Rect2(Vector2.ZERO, tex.get_size())
	if tex is AtlasTexture:
		src = (tex as AtlasTexture).atlas
		region = (tex as AtlasTexture).region
	if crop_h > 0:
		region.size.y = mini(int(region.size.y), crop_h)
	var sx := -s if flip else s
	var off := Vector2(region.size.x if flip else 0.0, 0.0)
	ci.draw_set_transform(pos + off * s, 0.0, Vector2(sx, s))
	ci.draw_texture_rect_region(src, Rect2(Vector2.ZERO, region.size), region, mod)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


static func dither_disc(ci: CanvasItem, center: Vector2, radius: float, col: Color, levels: int = 3) -> void:
	var r := int(ceil(radius))
	var cx := int(round(center.x))
	var cy := int(round(center.y))
	for y in range(-r, r + 1):
		for x in range(-r, r + 1):
			var d := sqrt(float(x * x + y * y)) / maxf(radius, 0.001)
			if d > 1.0:
				continue
			var lv := 1.0 - d
			var th := float(((x + 64) % 2) * 2 + ((y + 64) % 2)) / 4.0 + 0.125
			if lv * float(levels) - floor(lv * float(levels)) < th and lv < 0.66:
				continue
			ci.draw_rect(Rect2(cx + x, cy + y, 1, 1), Color(col.r, col.g, col.b, col.a * clampf(0.35 + lv, 0.0, 1.0)))


static func glow(ci: CanvasItem, center: Vector2, radius: float, col: Color) -> void:
	var steps := 4
	for i in steps:
		var f := 1.0 - float(i) / float(steps)
		ci.draw_circle(center.round(), maxf(1.0, round(radius * f)), Color(col.r, col.g, col.b, col.a * 0.22))
	ci.draw_circle(center.round(), maxf(1.0, round(radius * 0.22)), Color(1, 1, 1, col.a * 0.9))


static func hill_points(x0: int, x1: int, base_y: float, fn: Callable, step: int = 2) -> PackedVector2Array:
	var raw := PackedVector2Array()
	var x := x0
	while x < x1:
		raw.append(Vector2(x, minf(round(float(fn.call(float(x)))), base_y - 1.0)))
		x += step
	raw.append(Vector2(x1, minf(round(float(fn.call(float(x1)))), base_y - 1.0)))
	var top := PackedVector2Array()
	for q in raw:
		if top.size() >= 2:
			var a := top[top.size() - 2]
			var b := top[top.size() - 1]
			if is_zero_approx((b - a).cross(q - b)):
				top[top.size() - 1] = q
				continue
		top.append(q)
	var pts := PackedVector2Array()
	pts.append(Vector2(x0, base_y))
	pts.append_array(top)
	pts.append(Vector2(x1, base_y))
	return pts


static func pine(ci: CanvasItem, x: float, base: float, h: float, col: Color, edge: Color) -> void:
	var w := h * 0.42
	var tiers := 3
	ci.draw_rect(Rect2(round(x - 1), round(base - h * 0.18), 2, round(h * 0.18)), edge)
	for i in tiers:
		var ty := base - h * 0.15 - float(i) * h * 0.26
		var tw := w * (1.0 - float(i) * 0.22)
		var top := ty - h * 0.42
		var pts := PackedVector2Array([Vector2(round(x - tw), round(ty)), Vector2(round(x), round(top)), Vector2(round(x + tw), round(ty))])
		ci.draw_colored_polygon(pts, col)
		ci.draw_line(Vector2(round(x), round(top)), Vector2(round(x + tw), round(ty)), edge, 1.0)


static func make_houses(rng_seed: int, x0: float, x1: float, base_y: float, min_w: int = 34, max_w: int = 60) -> Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = rng_seed
	var out := []
	var x := x0
	while x < x1:
		var w := rng.randi_range(min_w, max_w)
		var h := rng.randi_range(22, 38)
		var by := base_y + rng.randi_range(-3, 3)
		var wins := []
		var nwin := 1 + int(w > 44)
		for i in nwin:
			wins.append({"x": int(round(w * (float(i + 1) / float(nwin + 1)))) - 3, "y": rng.randi_range(8, maxi(9, h - 16)), "lit": rng.randf() < 0.5, "on": rng.randf()})
		out.append({
			"x": int(x), "w": w, "h": h, "base": int(by), "roof": rng.randi_range(12, 20),
			"chimney": rng.randf() < 0.6, "cx": rng.randi_range(6, maxi(7, w - 12)), "tone": rng.randf(),
			"wins": wins, "door": rng.randf() < 0.55, "dx": rng.randi_range(4, maxi(5, w - 14)),
		})
		x += w + rng.randi_range(-6, 14)
	return out


static func draw_house(ci: CanvasItem, hs: Dictionary, pal: Dictionary, lit_level: float = 1.0, t: float = 0.0) -> void:
	var x := int(hs["x"])
	var w := int(hs["w"])
	var h := int(hs["h"])
	var b := int(hs["base"])
	var rh := int(hs["roof"])
	var top := b - h
	var outline: Color = pal["outline"]
	var wall: Color = (pal["wall"] as Color).lerp(pal["wall2"], float(hs["tone"]))
	var roof: Color = (pal["roof"] as Color).lerp(pal["roof2"], float(hs["tone"]))
	if hs["chimney"]:
		var cx := x + int(hs["cx"])
		ci.draw_rect(Rect2(cx - 1, top - rh + 2, 8, rh + 2), outline)
		ci.draw_rect(Rect2(cx, top - rh + 3, 6, rh), (pal["wall2"] as Color).darkened(0.2))
		if pal.has("smoke"):
			for i in 4:
				var ph := fmod(t * 0.35 + float(i) * 0.25 + float(hs["tone"]), 1.0)
				var sy := top - rh - ph * 26.0
				var sx := cx + 3 + sin(ph * 6.0 + float(i)) * 3.0 + ph * 8.0
				var sr := 1.5 + ph * 3.0
				var sc: Color = pal["smoke"]
				ci.draw_circle(Vector2(round(sx), round(sy)), round(sr), Color(sc.r, sc.g, sc.b, sc.a * (1.0 - ph)))
	ci.draw_rect(Rect2(x - 1, top - 1, w + 2, h + 2), outline)
	ci.draw_rect(Rect2(x, top, w, h), wall)
	var plank: Color = wall.darkened(0.18)
	var px := x + 4
	while px < x + w - 1:
		ci.draw_rect(Rect2(px, top + 1, 1, h - 1), plank)
		px += 5
	var rpts := PackedVector2Array([Vector2(x - 5, top + 1), Vector2(x + w / 2, top - rh), Vector2(x + w + 5, top + 1)])
	var rout := PackedVector2Array([Vector2(x - 7, top + 2), Vector2(x + w / 2, top - rh - 2), Vector2(x + w + 7, top + 2)])
	ci.draw_colored_polygon(rout, outline)
	ci.draw_colored_polygon(rpts, roof)
	var rl: Color = roof.darkened(0.25)
	for i in range(3, rh, 4):
		var f := float(i) / float(rh)
		var half := (w / 2.0 + 5.0) * f
		ci.draw_line(Vector2(round(x + w / 2.0 - half + 1), top - rh + i), Vector2(round(x + w / 2.0 + half - 1), top - rh + i), rl, 1.0)
	ci.draw_line(Vector2(x + w / 2, top - rh), Vector2(x + w + 5, top + 1), roof.lightened(0.18), 1.0)
	if pal.has("snowcap"):
		ci.draw_line(Vector2(x - 5, top + 1), Vector2(x + w / 2, top - rh), pal["snowcap"], 1.0)
	if hs["door"]:
		var dx := x + int(hs["dx"])
		ci.draw_rect(Rect2(dx - 1, b - 13, 10, 13), outline)
		ci.draw_rect(Rect2(dx, b - 12, 8, 12), (pal["roof2"] as Color).darkened(0.35))
	for win in hs["wins"]:
		var wx := x + int(win["x"])
		var wy := top + int(win["y"])
		var on: bool = bool(win["lit"]) and float(win["on"]) <= lit_level
		ci.draw_rect(Rect2(wx - 1, wy - 1, 8, 9), outline)
		if on:
			var wc: Color = pal["win"]
			var flick := 0.9 + 0.1 * sin(t * 7.0 + float(win["on"]) * 30.0)
			ci.draw_rect(Rect2(wx, wy, 6, 7), Color(wc.r * flick, wc.g * flick, wc.b * flick))
			ci.draw_rect(Rect2(wx, wy + 5, 6, 2), (wc as Color).darkened(0.25))
			ci.draw_rect(Rect2(wx + 2, wy, 1, 7), outline)
			ci.draw_rect(Rect2(wx, wy + 3, 6, 1), outline)
			var gc: Color = pal["win"]
			for gy in range(-3, 11):
				for gx in range(-3, 10):
					if (gx >= -1 and gx <= 6 and gy >= -1 and gy <= 7):
						continue
					if (gx + gy) % 2 == 0 and abs(gx - 2.5) + abs(gy - 3.5) < 8.5:
						ci.draw_rect(Rect2(wx + gx, wy + gy, 1, 1), Color(gc.r, gc.g, gc.b, 0.22))
		else:
			ci.draw_rect(Rect2(wx, wy, 6, 7), pal["win_off"])
			ci.draw_rect(Rect2(wx + 2, wy, 1, 7), outline)
			ci.draw_rect(Rect2(wx, wy + 3, 6, 1), outline)


static func night_pal() -> Dictionary:
	return {
		"outline": Color("#06060f"), "wall": Color("#26294a"), "wall2": Color("#2e2a48"), "roof": Color("#3a2440"),
		"roof2": Color("#2a2a50"), "win": Color("#ffd98a"), "win_off": Color("#141832"), "smoke": Color(0.55, 0.6, 0.8, 0.35),
		"snowcap": Color("#4a5684"),
	}


static func ash_pal() -> Dictionary:
	return {
		"outline": Color("#121217"), "wall": Color("#3a3a46"), "wall2": Color("#43434f"), "roof": Color("#2f2f3a"),
		"roof2": Color("#383844"), "win": Color("#cdbb88"), "win_off": Color("#22222b"), "snowcap": Color("#8d8d98"),
	}


static func dawn_pal() -> Dictionary:
	return {
		"outline": Color("#1d2421"), "wall": Color("#4c5a55"), "wall2": Color("#56625a"), "roof": Color("#3e4a48"),
		"roof2": Color("#46504a"), "win": Color("#c9c79a"), "win_off": Color("#2e3836"), "snowcap": Color("#a9b8aa"),
	}


static func fest_pal() -> Dictionary:
	return {
		"outline": Color("#07060f"), "wall": Color("#3a3258"), "wall2": Color("#433a5c"), "roof": Color("#6a2c3c"),
		"roof2": Color("#2f3a6a"), "win": Color("#ffe09a"), "win_off": Color("#ffd070"), "smoke": Color(0.7, 0.7, 0.9, 0.3),
		"snowcap": Color("#7a6aa0"),
	}


class Painter extends Node2D:
	var fn: Callable

	func _draw() -> void:
		if fn.is_valid():
			fn.call(self)


class Ash extends Node2D:
	var area := Rect2(0, 0, 640, 360)
	var spawn := Rect2()
	var vel := Vector2(6, 22)
	var sway := 8.0
	var color := Color("#c9c9d1")
	var color2 := Color("#8d8d98")
	var density := 1.0
	var settle_y := -1.0
	var settle_max := 400
	var square := false
	var _f: Array = []
	var _settled: Array = []
	var _t := 0.0
	var _rng := RandomNumberGenerator.new()

	func setup(r: Rect2, count: int, rng_seed: int = 1) -> Ash:
		area = r
		_rng.seed = rng_seed
		_f.clear()
		for i in count:
			_f.append(_new_flake(true))
		return self

	func _new_flake(anywhere: bool) -> Dictionary:
		var p := Vector2.ZERO
		if spawn.size != Vector2.ZERO:
			p = Vector2(_rng.randf_range(spawn.position.x, spawn.end.x), _rng.randf_range(spawn.position.y, spawn.end.y))
		elif anywhere:
			p = Vector2(_rng.randf_range(area.position.x, area.end.x), _rng.randf_range(area.position.y, area.end.y))
		else:
			p = Vector2(_rng.randf_range(area.position.x - 40, area.end.x), area.position.y - _rng.randf_range(0, 20))
		return {"p": p, "s": 2 if _rng.randf() < 0.3 else 1, "ph": _rng.randf() * TAU, "k": _rng.randf_range(0.6, 1.3), "l": _rng.randf() < 0.6, "r": _rng.randf()}

	func respawn_all_from_spawn() -> void:
		for i in _f.size():
			_f[i] = _new_flake(false)
			_f[i]["p"] += vel * _rng.randf() * 2.0

	func step(dt: float) -> void:
		_t += dt
		for i in _f.size():
			var f: Dictionary = _f[i]
			if float(f["r"]) > density:
				continue
			var k := float(f["k"])
			var p: Vector2 = f["p"]
			p += vel * k * dt
			p.x += sin(_t * 1.4 + float(f["ph"])) * sway * dt
			f["p"] = p
			var floor_y := settle_y + float(f["r"]) * 3.0
			if settle_y > 0.0 and p.y >= floor_y:
				if _settled.size() < settle_max:
					_settled.append({"p": Vector2(round(p.x), round(floor_y)), "s": f["s"], "l": f["l"]})
				_f[i] = _new_flake(false)
			elif not area.grow(40).has_point(p):
				_f[i] = _new_flake(false)
		queue_redraw()

	func _draw() -> void:
		for s in _settled:
			var sp: Vector2 = s["p"]
			draw_rect(Rect2(sp.x, sp.y, int(s["s"]) + 1, 1), color2 if s["l"] else color)
		for f in _f:
			if float(f["r"]) > density:
				continue
			var p: Vector2 = f["p"]
			var sz := int(f["s"])
			var c: Color = color if f["l"] else color2
			draw_rect(Rect2(round(p.x), round(p.y), sz, sz), c)


class Fireworks extends Node2D:
	var bursts: Array = []
	var area := Rect2(40, 20, 560, 160)
	var colors := [Color("#ffd98a"), Color("#5fe3a1"), Color("#a67cff"), Color("#ff7a8a"), Color("#8ad8ff"), Color("#ffffff")]
	var _rng := RandomNumberGenerator.new()
	var _t := 0.0
	var _next := 0.0
	var rate := 0.9

	func _ready() -> void:
		_rng.seed = 77

	func launch(pos: Vector2 = Vector2(-1, -1)) -> void:
		var p := pos
		if p.x < 0:
			p = Vector2(_rng.randf_range(area.position.x, area.end.x), _rng.randf_range(area.position.y, area.end.y))
		var c: Color = colors[_rng.randi() % colors.size()]
		var c2: Color = colors[_rng.randi() % colors.size()]
		bursts.append({"p": p, "t0": _t, "c": c, "c2": c2, "n": _rng.randi_range(18, 30), "v": _rng.randf_range(34.0, 52.0), "rise": 0.7, "sx": p.x + _rng.randf_range(-20, 20)})

	func step(dt: float) -> void:
		_t += dt
		if rate > 0.0 and _t >= _next:
			_next = _t + rate * _rng.randf_range(0.6, 1.4)
			launch()
		var keep := []
		for b in bursts:
			if _t - float(b["t0"]) < 3.2:
				keep.append(b)
		bursts = keep
		queue_redraw()

	func _draw() -> void:
		for b in bursts:
			var age := _t - float(b["t0"])
			var p: Vector2 = b["p"]
			var rise := float(b["rise"])
			if age < rise:
				var f := age / rise
				var sx := float(b["sx"])
				var start := Vector2(sx, p.y + 150.0)
				var cur := start.lerp(p, 1.0 - (1.0 - f) * (1.0 - f))
				draw_rect(Rect2(round(cur.x), round(cur.y), 1, 3), Color(1, 0.9, 0.7))
				draw_rect(Rect2(round(cur.x), round(cur.y) + 4, 1, 2), Color(1, 0.7, 0.4, 0.5))
				continue
			var a := age - rise
			var n := int(b["n"])
			var fade := clampf(1.0 - a / 2.2, 0.0, 1.0)
			if a < 0.12:
				draw_circle(p.round(), 6.0, Color(1, 1, 1, 0.5))
			for i in n:
				var ang := TAU * float(i) / float(n)
				var dir := Vector2(cos(ang), sin(ang))
				var v := float(b["v"])
				var d := v * (1.0 - exp(-a * 2.2)) / 1.2
				var q := p + dir * d + Vector2(0, 9.0 * a * a)
				var col: Color = b["c"] if i % 2 == 0 else b["c2"]
				var tw := 1.0 if (int(a * 14.0 + i) % 3 != 0 or a < 1.0) else 0.3
				draw_rect(Rect2(round(q.x), round(q.y), 1, 1), Color(col.r, col.g, col.b, fade * tw))
				var q2 := p + dir * d * 0.82 + Vector2(0, 9.0 * a * a * 0.8)
				draw_rect(Rect2(round(q2.x), round(q2.y), 1, 1), Color(col.r, col.g, col.b, fade * 0.45))
