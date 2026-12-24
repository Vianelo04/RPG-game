class_name DepthDeco
extends RefCounted

const BUILD := ["roof", "house", "door", "window"]
const EAVE := 18
const FOUND := 52
const SHADE := Color(0.05, 0.03, 0.1)
const ROOF_STYLE := "gable"

static var _stamp_cache: Dictionary = {}


static func _in(w: Node, c: Vector2i, names: Array) -> bool:
	return w.in_bounds(c) and names.has(str(w.tiles[c.y][c.x]))


static func _is_building(w: Node, c: Vector2i) -> bool:
	if not _in(w, c, BUILD):
		return false
	if str(w.tiles[c.y][c.x]) == "door":
		return _in(w, c + Vector2i(0, -1), ["roof"])
	return true


static func buildings(w: Node) -> Array:
	var out := []
	var seen := {}
	for yy in int(w.h):
		for xx in int(w.w):
			var c := Vector2i(xx, yy)
			if seen.has(c) or not _is_building(w, c):
				continue
			var stack := [c]
			seen[c] = true
			var x0 := xx
			var x1 := xx
			var y0 := yy
			var y1 := yy
			while not stack.is_empty():
				var q: Vector2i = stack.pop_back()
				x0 = mini(x0, q.x)
				x1 = maxi(x1, q.x)
				y0 = mini(y0, q.y)
				y1 = maxi(y1, q.y)
				for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					var n: Vector2i = q + d
					if not seen.has(n) and _is_building(w, n):
						seen[n] = true
						stack.append(n)
			if y1 > y0 and _in(w, Vector2i(x0, y1), ["house", "door", "window"]):
				out.append(Rect2i(x0, y0, x1 - x0 + 1, y1 - y0 + 1))
	return out


static func is_building_cell(w: Node, c: Vector2i) -> bool:
	return _is_building(w, c)


static func _shadow(img: Image, x: int, y: int, a: float) -> void:
	if x < 0 or y < 0 or x >= img.get_width() or y >= img.get_height() or a <= 0.0:
		return
	var cur := img.get_pixel(x, y)
	var k := clampf(a, 0.0, 1.0)
	img.set_pixel(x, y, Color(lerpf(cur.r, SHADE.r, k), lerpf(cur.g, SHADE.g, k), lerpf(cur.b, SHADE.b, k), cur.a))


static func _put(img: Image, x: int, y: int, c: Color) -> void:
	if x < 0 or y < 0 or x >= img.get_width() or y >= img.get_height():
		return
	if c.a < 1.0:
		var cur := img.get_pixel(x, y)
		c = Color(lerpf(cur.r, c.r, c.a), lerpf(cur.g, c.g, c.a), lerpf(cur.b, c.b, c.a), 1.0)
	img.set_pixel(x, y, c)


static func _tile_px(ts: String, nm: String, x: int, y: int) -> Color:
	var t: Image = TerrainDeco.tile_image(ts, nm)
	if t == null:
		return Color(0.5, 0.45, 0.4)
	return t.get_pixel(clampi(x, 0, t.get_width() - 1), clampi(y, 0, t.get_height() - 1))


static func _roof_row(i: int, last: int) -> String:
	if i <= 0:
		return "roof_t"
	return "roof_b" if i >= last else "roof_m"


static func draw_buildings(w: Node, img: Image) -> void:
	var P: int = int(w.px)
	if P < 64:
		return
	var ts := str(w.artset)
	for r in buildings(w):
		_building(w, img, r, P, ts)


static func _building(w: Node, img: Image, r: Rect2i, P: int, ts: String) -> void:
	var L := r.position.x * P
	var R := (r.position.x + r.size.x) * P
	var T := r.position.y * P
	var B := (r.position.y + r.size.y) * P
	var ybot := r.position.y + r.size.y - 1
	var yr := ybot - 1
	while yr > r.position.y and not _in(w, Vector2i(r.position.x, yr), ["roof"]):
		yr -= 1
	var eave := yr * P + EAVE if yr > r.position.y else (yr + 1) * P - 1
	var found := ybot * P + FOUND
	var ov := 6
	var sw := 26 if ROOF_STYLE == "gable" else 18
	var right_free := true
	var left_free := true
	for yy in range(r.position.y, r.position.y + r.size.y):
		if _is_building(w, Vector2i(r.position.x + r.size.x, yy)):
			right_free = false
		if _is_building(w, Vector2i(r.position.x - 1, yy)):
			left_free = false
	var src := img.get_region(Rect2i(L, T, R - L, B - T))
	var gx1 := R + (sw if right_free else 0) + ov + 26
	var lx := L - 4
	var ly := T - 4
	var sh := Image.create(gx1 - lx + 4, B + 20 - ly, false, Image.FORMAT_RGBA8)
	for j in 11:
		sh.fill_rect(Rect2i(L - lx, eave + 1 + j - ly, R - L, 1), Color(SHADE, 0.42 * pow(1.0 - float(j) / 11.0, 1.4)))
	sh.fill_rect(Rect2i(L - lx, B - 1 - ly, R - L, 1), Color(SHADE, 0.35))
	sh.fill_rect(Rect2i(L - lx, B - 2 - ly, R - L, 1), Color(SHADE, 0.18))
	if right_free:
		var sx0 := R + sw
		for x in range(R, gx1):
			var i := x - R
			var rise := mini(i, sw) / 2
			var top := T + 26 - rise
			var bot := B - rise
			if x >= sx0:
				bot = B - sw / 2
			var fade := clampf(float(gx1 - x) / 24.0, 0.0, 1.0)
			for y in range(top, top + 14):
				sh.set_pixel(x - lx, y - ly, Color(SHADE, 0.42 * fade * float(y - top) / 14.0))
			sh.fill_rect(Rect2i(x - lx, top + 14 - ly, 1, bot + 4 - top - 14), Color(SHADE, 0.42 * fade))
	var gx0 := L + 6
	for x in range(gx0, gx1):
		var fade_l := clampf(float(x - L - 6) / 26.0, 0.0, 1.0)
		var fade_r := clampf(float(gx1 - x) / 22.0, 0.0, 1.0)
		var depth := 12 + int(round(sin(float(x) * 0.07) * 1.5))
		for j in depth:
			var a := 0.5 * pow(1.0 - float(j) / float(depth), 1.6) * fade_l * fade_r
			var cur := sh.get_pixel(x - lx, B + j - ly)
			if a > cur.a:
				sh.set_pixel(x - lx, B + j - ly, Color(SHADE, a))
	img.blend_rect(sh, Rect2i(Vector2i.ZERO, sh.get_size()), Vector2i(lx, ly))
	for x in range(L, R):
		_put(img, x, found + 1, Color(1, 1, 1, 0.12))
	if right_free:
		for i in sw:
			var x := R + i
			var rise := i / 2
			var face_top := eave - rise
			var face_bot := B - rise
			for y in range(face_top, face_bot):
				var sy := y + rise
				var col: Color
				var ly2 := posmod(sy, P)
				if sy >= (yr + 1) * P and ly2 >= FOUND:
					col = _tile_px(ts, "house_plain", 30 + i * 18 / sw, ly2).darkened(0.5)
				elif sy >= (yr + 1) * P:
					col = _tile_px(ts, "house_plain", 44 + i * 18 / sw, ly2).darkened(0.46)
				else:
					col = _tile_px(ts, "roof_b", 44 + i * 18 / sw, sy - yr * P).darkened(0.46)
				if i >= sw - 3:
					col = _tile_px(ts, "house_er", 59 + (i - (sw - 3)), 30).darkened(0.25 + 0.12 * float(i - sw + 3))
				var gd := 3 if ROOF_STYLE == "gable" else 7
				if y - face_top < gd:
					col = col.lerp(SHADE, (0.3 if gd == 3 else 0.45) * (1.0 - float(y - face_top) / float(gd)))
				if y == face_bot - 1:
					col = col.darkened(0.35)
				_put(img, x, y, col)
			_put(img, x, face_top, Color(SHADE, 0.5))
	var x0 := L - ov if left_free else L
	var xf := R + ov if right_free else R
	var x1 := R + sw + ov if right_free else R
	if ROOF_STYLE == "gable":
		_roof_gable(w, img, r, ts, P, x0, xf, x1, T, eave, R, sw)
	else:
		_roof(w, img, r, ts, P, x0, xf, x1, T, eave, sw / 2 if right_free else 0)
	for x in range(x0, L):
		_shadow(img, x, eave + 1, 0.45)
		_shadow(img, x, eave + 2, 0.22)
		_shadow(img, x, eave + 3, 0.1)


static func _roof_pal(ts: String) -> Array:
	var key := "roofpal|" + ts
	if _stamp_cache.has(key):
		return _stamp_cache[key]
	var t: Image = TerrainDeco.tile_image(ts, "roof_m")
	var uniq := {}
	if t != null:
		for y in t.get_height():
			for x in t.get_width():
				var c := t.get_pixel(x, y)
				if c.a > 0.9:
					uniq[c.to_html(false)] = c
	var cols: Array = uniq.values()
	cols.sort_custom(func(a: Color, b: Color) -> bool: return a.get_luminance() < b.get_luminance())
	if cols.size() < 5:
		cols = [Color("#55282a"), Color("#713630"), Color("#8c4638"), Color("#a65c45"), Color("#c07a5c")]
	var pal: Array = cols.slice(cols.size() - 5)
	var wood := [_tile_px(ts, "roof_b", 1, EAVE), _tile_px(ts, "roof_b", 1, EAVE - 1), _tile_px(ts, "roof_b", 1, EAVE - 2)]
	var out := [pal, wood]
	_stamp_cache[key] = out
	return out


static func _tone(pal: Array, t: float) -> Color:
	var q := clampf(round(t * 2.0) / 2.0, -1.0, 5.0)
	if q < 0.0:
		return (pal[0] as Color).lerp(SHADE, -q * 0.45)
	if q > 4.0:
		return (pal[4] as Color).lerp(Color(1, 0.96, 0.86), (q - 4.0) * 0.22)
	var i := int(floor(q))
	if i >= 4:
		return pal[4]
	return (pal[i] as Color).lerp(pal[i + 1], q - float(i))


static func _hn(a: int, b: int, c: int) -> float:
	return float(absi(hash(Vector3i(a, b, c))) % 1000) / 1000.0


static func _courses(len: int, n: int, pw: float) -> Array:
	var out := [0]
	for k in range(1, n):
		out.append(int(round(float(len) * pow(float(k) / float(n), pw))))
	out.append(len)
	return out


static func _course_of(bounds: Array, v: int) -> int:
	for k in range(bounds.size() - 1):
		if v < int(bounds[k + 1]):
			return k
	return bounds.size() - 2


static func _roof(w: Node, img: Image, r: Rect2i, ts: String, P: int, x0: int, xf: int, x1: int, T: int, E: int, dy: int) -> void:
	var pw: Array = _roof_pal(ts)
	var pal: Array = pw[0]
	var wood: Array = pw[1]
	var H := E - T + 1
	var bh := clampi(int(round(float(H) * 0.15)), 7, 20)
	var rg := T + bh
	var cap := 8
	var yF := rg + cap - 1
	var fas := 5
	var yB := E - fas - 1
	var hf := yB - yF + 1
	var hw := mini(int(round(float(E - rg) * 0.62)), (xf - x0) / 2 - 16)
	hw = maxi(hw, 12)
	var axl := x0 + hw
	var axr := xf - hw
	var seed := r.position.x * 131 + r.position.y * 17
	var nfr := maxi(3, int(round(float(hf) / 8.5)))
	var fb := _courses(hf, nfr, 1.22)
	var nbk := maxi(2, bh / 3)
	var bb := _courses(bh, nbk, 0.85)
	var cols := {}
	for x in range(x0, x1 + 1):
		var ybot := E
		if x > xf and x1 > xf:
			ybot = E - int(round(float(x - xf) * float(dy) / float(x1 - xf)))
		for y in range(T, ybot + 1):
			var c: Color
			var lxl: float
			var rxl: float
			if y >= rg:
				lxl = float(axl) - float(y - rg) * float(axl - x0) / float(E - rg)
				rxl = float(axr) + float(y - rg) * float(xf - axr) / float(E - rg)
			else:
				lxl = float(axl) - float(rg - y) * float(axl - x0) / float(rg - T)
				rxl = float(axr) + float(rg - y) * float(x1 - axr) / float(rg - T)
			var dl := float(x) - lxl
			var dr := float(x) - rxl
			if dl < -2.5:
				c = _hip_px(pal, x, y, x0, axl, T, E, true, seed)
			elif dr > 2.5:
				c = _side_px(pal, x, y, xf, x1, E, dy, seed)
			elif dl < 2.5:
				c = _tone(pal, 4.5 if dl < -1.0 else 3.9 if dl < 0.0 else 2.6 if dl < 1.0 else 1.0)
				if y < rg and dl >= 1.0:
					c = _tone(pal, 2.4)
			elif dr > -2.5:
				c = _tone(pal, 4.0 if dr < -1.0 else 3.2 if dr < 0.0 else 1.5 if dr < 1.0 else 0.2)
			elif y < rg - 1:
				var ky := _course_of(bb, y - T)
				var ly := y - T - int(bb[ky])
				var hh := int(bb[ky + 1]) - int(bb[ky])
				var sx := posmod(x + ky * 4, 9)
				var tb := 3.7 + 0.2 * float(ky) / float(maxi(1, nbk - 1))
				if ly == hh - 1:
					tb -= 1.2
				elif ly == 0:
					tb += 0.5
				if sx == 0 and ly < hh - 1:
					tb -= 0.9
				c = _tone(pal, tb)
			elif y < yF:
				c = _ridge_px(pal, x, y - (rg - 1), axl, axr)
			elif y <= yB:
				c = _front_px(pal, x, y - yF, fb, nfr, seed)
			elif y == yB + 1:
				c = _tone(pal, 4.0)
			else:
				var fy := y - (yB + 2)
				if fy <= 0:
					c = (wood[2] as Color).lightened(0.08)
				elif fy >= fas - 2:
					c = (wood[0] as Color).darkened(0.25)
				else:
					c = wood[1]
				if posmod(x - x0, 22) == 0 and fy > 0:
					c = (wood[0] as Color).darkened(0.3)
			if x > xf and y >= ybot - 3:
				var fy2 := y - (ybot - 3)
				c = (wood[1] as Color).darkened(0.3) if fy2 < 3 else (wood[0] as Color).darkened(0.45)
				if fy2 == 0:
					c = (wood[2] as Color).darkened(0.15)
			if x == x0 or x == x0 + 1:
				c = _tone(pal, 4.3 if x == x0 + 1 else 2.2) if y < E - fas else c
			if x == x1 or x == x1 - 1:
				c = _tone(pal, 0.2 if x == x1 - 1 else -0.6)
			if y == T:
				c = _tone(pal, -0.4)
			elif y == T + 1 and x > x0 + 1 and x < x1 - 1:
				c = _tone(pal, 4.0)
			if y == ybot or x == x0:
				c = c.lerp(SHADE, 0.55)
			cols[Vector2i(x, y)] = c
	_chimney(w, r, ts, P, rg, yF, yB, cols)
	for k in cols:
		_put(img, k.x, k.y, cols[k])


static func _body_px(pal: Array, wood: Array, x: int, y: int, x0: int, T: int, rg: int, yF: int, yB: int, fas: int, bb: Array, nbk: int, fb: Array, nfr: int, axl: int, axr: int, seed: int) -> Color:
	var c: Color
	if y < rg - 1:
		var ky := _course_of(bb, y - T)
		var ly := y - T - int(bb[ky])
		var hh := int(bb[ky + 1]) - int(bb[ky])
		var sx := posmod(x + ky * 4, 9)
		var tb := 3.5 + 0.3 * float(ky) / float(maxi(1, nbk - 1))
		if ly == hh - 1:
			tb -= 1.2
		elif ly == 0:
			tb += 0.5
		if sx == 0 and ly < hh - 1:
			tb -= 0.9
		c = _tone(pal, tb)
	elif y < yF:
		c = _ridge_px(pal, x, y - (rg - 1), axl, axr)
	elif y <= yB:
		c = _front_px(pal, x, y - yF, fb, nfr, seed)
	elif y == yB + 1:
		c = _tone(pal, 4.0)
	else:
		var fy := y - (yB + 2)
		if fy <= 0:
			c = (wood[2] as Color).lightened(0.08)
		elif fy >= fas - 2:
			c = (wood[0] as Color).darkened(0.25)
		else:
			c = wood[1]
		if posmod(x - x0, 22) == 0 and fy > 0:
			c = (wood[0] as Color).darkened(0.3)
	return c


static func _gable_wall(ts: String, P: int, x: int, y: int, R: int, sw: int) -> Color:
	var i := clampi(x - R, 0, sw - 1)
	var sy := y + i / 2
	return _tile_px(ts, "house_plain", 44 + i * 18 / sw, 10 + posmod(sy, 36)).darkened(0.46)


static func _roof_gable(w: Node, img: Image, r: Rect2i, ts: String, P: int, x0: int, xf: int, x1: int, T: int, E: int, R: int, sw: int) -> void:
	var pw: Array = _roof_pal(ts)
	var pal: Array = pw[0]
	var wood: Array = pw[1]
	var H := E - T + 1
	var bh := 0
	var rg := T + bh
	var cap := 8
	var yF := rg + cap - 1
	var fas := 5
	var yB := E - fas - 1
	var hf := yB - yF + 1
	var seed := r.position.x * 131 + r.position.y * 17
	var nfr := maxi(3, int(round(float(hf) / 8.5)))
	var fb := _courses(hf, nfr, 1.22)
	var nbk := maxi(2, bh / 3)
	var bb := _courses(bh, nbk, 0.85)
	var rf := x1 > xf
	var ax := R + sw / 2 + (xf - R) if rf else xf
	var yE := E - sw / 2 - 1
	var bw := 4
	var lw: Color = (wood[2] as Color).lightened(0.12)
	var mw: Color = wood[1]
	var dw: Color = (wood[0] as Color).darkened(0.2)
	var ol: Color = (wood[0] as Color).darkened(0.55)
	var cols := {}
	for y in range(T, E + 1):
		var xr := float(xf)
		if rf:
			if y >= rg:
				xr = float(xf) + float(E - y) * float(ax - xf) / float(E - rg)
			else:
				xr = float(ax) - float(rg - y) * 0.34
		var xe := int(round(xr))
		for x in range(x0, xe + 1):
			var c := _body_px(pal, wood, x, y, x0, T, rg, yF, yB, fas, bb, nbk, fb, nfr, x0 + 12, xe - 12, seed)
			var d := xe - x
			if d == 0:
				c = ol
			elif d <= 3 and (y < yB + 2 or not rf):
				c = [dw, mw, (wood[1] as Color).darkened(0.12)][d - 1] if rf else [dw, mw, mw][d - 1]
				if y < rg and rf:
					c = [mw, lw, lw][d - 1]
			elif d == 4 and y < yB + 2:
				c = _tone(pal, 3.6)
			elif d == 5 and y < yB + 2:
				c = _tone(pal, -0.3)
			var lx := x - x0
			if lx == 0:
				c = ol
			elif lx <= 3 and y < E - 1:
				c = mw if lx == 3 else lw
			elif lx == 4 and y < yB + 2:
				c = _tone(pal, 4.6)
			elif lx == 5 and y < yB + 2:
				c = _tone(pal, 0.8)
			if y == T:
				c = ol if lx == 0 or d == 0 else _tone(pal, -0.4)
			elif y == T + 1 and lx > 3 and d > 3:
				c = _tone(pal, 4.0)
			if y == E:
				c = c.lerp(SHADE, 0.55)
			cols[Vector2i(x, y)] = c
		if not rf or y < rg:
			continue
		var t := float(y - rg) / float(maxi(1, yE - rg))
		var xb := int(round(float(ax) + t * float(x1 - ax)))
		if y > yE + 2:
			xb = -1
		for x in range(xe + 1, x1 + 1):
			var base := E - (x - R) / 2
			var c2 := Color(0, 0, 0, 0)
			var db := xb - x
			if xb >= 0 and db >= 0 and db <= bw + 1:
				if db == 0:
					c2 = ol
				elif db == 1:
					c2 = _tone(pal, 0.6)
				elif db == 2:
					c2 = _tone(pal, 1.8)
				elif db <= bw:
					c2 = dw if db == bw else mw.darkened(0.18)
				else:
					c2 = ol.lerp(dw, 0.4)
				if y >= yE:
					c2 = ol if y == yE + 2 or db == 0 or db == bw + 1 else dw
			elif (xb < 0 or x < xb) and y < base and x < R + sw:
				c2 = _gable_wall(ts, P, x, y, R, sw)
				var kp := R + sw / 2
				var tw := _tile_px(ts, "house_er", 59, 30).darkened(0.3)
				var vx := x - (kp + 2)
				var vy := y - (base - 15 - maxi(0, (E - rg - 60) / 3))
				if vx >= 0 and vx < 5 and vy >= 0 and vy < 7 and E - rg > 40:
					c2 = tw
					if vx > 0 and vx < 4 and vy > 0 and vy < 6:
						c2 = SHADE.lerp(tw, 0.25) if posmod(vy, 2) == 1 else tw.darkened(0.35)
				if y >= base - 2:
					c2 = tw if y == base - 2 else tw.darkened(0.25)
				var sh := 0.0
				if x - xe <= 2:
					sh = maxf(sh, 0.4 * (1.0 - float(x - xe - 1) / 2.0))
				if xb >= 0 and db - (bw + 1) <= 3:
					sh = maxf(sh, 0.45 * (1.0 - float(db - bw - 2) / 3.0))
				c2 = c2.lerp(SHADE, sh)
			if c2.a > 0.0:
				cols[Vector2i(x, y)] = c2
	_chimney(w, r, ts, P, rg, yF, yB, cols)
	for k in cols:
		_put(img, k.x, k.y, cols[k])


static func _hip_px(pal: Array, x: int, y: int, xe: int, ax: int, T: int, E: int, lit: bool, seed: int) -> Color:
	var dist := absi(x - xe)
	var span := maxi(1, absi(ax - xe))
	var n := maxi(2, int(round(float(span) / 7.0)))
	var cb := _courses(span, n, 0.9)
	var k := _course_of(cb, dist)
	var lx := dist - int(cb[k])
	var cw := int(cb[k + 1]) - int(cb[k])
	var ry := posmod(y + k * 5 + seed, 10)
	var base := 3.1 if lit else 1.1
	base += (0.25 if lit else -0.2) * (1.0 - float(dist) / float(span))
	var t := base
	if lx == cw - 1:
		t -= 1.5
	elif lx == 0:
		t += 0.6 if lit else 0.4
	elif lx == cw - 2:
		t -= 0.4
	if ry == 0 and lx < cw - 1:
		t -= 1.1
	elif ry == 1 and lx < cw - 1:
		t += 0.4
	if _hn(k, (y + k * 5 + seed) / 10, seed) < 0.12:
		t -= 0.4
	return _tone(pal, t)


static func _side_px(pal: Array, x: int, y: int, xf: int, x1: int, E: int, dy: int, seed: int) -> Color:
	var slope := float(dy) / float(maxi(1, x1 - xf)) if dy > 0 else 0.0
	var eb := float(E) - float(x - xf) * slope
	var v := int(floor(eb - float(y)))
	var ch := 7
	var k := v / ch
	var ly := ch - 1 - posmod(v, ch)
	var sw := 9
	var xx := x + (k % 2) * 4 + seed
	var lx := posmod(xx, sw)
	var t := 1.25 - 0.25 * minf(1.0, float(x1 - x) / 40.0)
	if _hn(floori(float(xx) / float(sw)), k, seed + 7) < 0.14:
		t -= 0.4
	if ly == 0:
		t -= 0.9
	elif ly == ch - 1:
		t += 0.7
	if lx == 0 and ly < ch - 1:
		t -= 0.9
	elif lx == 1 and ly > 0 and ly < ch - 1:
		t += 0.4
	return _tone(pal, t)


static func _ridge_px(pal: Array, x: int, ly: int, axl: int, axr: int) -> Color:
	var seg := posmod(x - axl, 12)
	var rows := [-0.6, 4.6, 4.2, 3.6, 2.9, 2.0, 1.0, -0.4]
	var t: float = rows[clampi(ly, 0, rows.size() - 1)]
	if ly >= 1 and ly <= 6:
		if seg == 0:
			t = 0.6
		elif seg == 1:
			t += 0.4
		elif seg == 11:
			t -= 0.8
	if x <= axl + 1 or x >= axr - 1:
		if ly == 1 or ly == 6:
			t -= 0.6
	return _tone(pal, t)


static func _front_px(pal: Array, x: int, v: int, fb: Array, n: int, seed: int) -> Color:
	var k := _course_of(fb, v)
	var ly := v - int(fb[k])
	var h := int(fb[k + 1]) - int(fb[k])
	var sw := 8 + int(round(3.0 * float(k) / float(maxi(1, n - 1))))
	var off := (sw / 2) if k % 2 == 1 else 0
	var xx := x + off + seed
	var id := floori(float(xx) / float(sw))
	var lx := posmod(xx, sw)
	var u := float(k) / float(maxi(1, n - 1))
	var t := 3.3 - 1.8 * u
	if v < 2:
		t -= 1.6 - 0.6 * float(v)
	elif v < 4:
		t -= 0.5
	var rnd := _hn(id, k, seed)
	if rnd < 0.14:
		t -= 0.5
	elif rnd > 0.9:
		t += 0.4
	if ly == 0:
		t -= 1.3
	elif ly == 1:
		t -= 0.5
	elif ly == h - 1:
		t += 0.9
	elif ly == h - 2:
		t += 0.3
	if lx == 0 and ly < h - 1:
		t -= 1.4
	elif lx == 1 and ly > 0 and ly < h - 1:
		t += 0.6
	elif lx == sw - 1 and ly > 1:
		t -= 0.5
	if ly == h - 1 and (lx == 0 or lx == sw - 1):
		t -= 1.0
	return _tone(pal, t)


static func _chimney(w: Node, r: Rect2i, ts: String, P: int, rg: int, yF: int, yB: int, cols: Dictionary) -> void:
	if r.size.x < 3:
		return
	var cc := Vector2i(r.position.x + 1, r.position.y)
	if w.has_method("_cell_hash") and int(w._cell_hash(cc, 3)) % 3 == 0:
		return
	var t: Image = TerrainDeco.tile_image(ts, "roof_chimney")
	if t == null:
		return
	var cx := cc.x * P + 38
	var top := rg - 6
	var body := mini(yF + 30, yB - 12) - top
	for yy in range(4, body + 9):
		for xx in range(0, 14):
			var k := Vector2i(cx + xx + 8, top + yy + 5)
			if cols.has(k) and k.y <= yB:
				var a := 0.5 if yy < body + 4 else 0.5 * float(body + 9 - yy) / 5.0
				cols[k] = (cols[k] as Color).lerp(SHADE, a)
	for yy in range(4, body):
		var band := (yy - 4) / 6
		for xx in range(0, 14):
			var k2 := Vector2i(cx + xx, top + yy)
			var bx := posmod(xx + (band % 2) * 4, 8)
			var c: Color = t.get_pixel(38 + 1 + posmod(xx, 12), 2 + posmod(yy - 4, 30))
			if xx == 0 or xx == 13:
				c = Color(0.13, 0.08, 0.1)
			elif xx >= 10:
				c = c.darkened(0.28)
			elif xx <= 2:
				c = c.lightened(0.08)
			if yy == body - 1:
				c = c.darkened(0.45)
			if bx == 7 or posmod(yy - 4, 6) == 5:
				c = c.darkened(0.2)
			cols[k2] = c
	for yy in range(0, 5):
		for xx in range(-2, 16):
			var k3 := Vector2i(cx + xx, top + yy)
			var c3: Color = t.get_pixel(38 + clampi(xx, -2, 15), clampi(yy, 0, 3))
			if yy == 4:
				c3 = Color(0.12, 0.07, 0.1)
			if xx == -2 or xx == 15:
				c3 = Color(0.13, 0.08, 0.1)
			cols[k3] = c3
	for xx in range(-1, 15):
		var kb := Vector2i(cx + xx, top + body)
		if cols.has(kb):
			cols[kb] = (cols[kb] as Color).lerp(SHADE, 0.6)


const CONTACT := {
	"tree": [44.0, 13.0, 10, -5, 0.3],
	"lamp": [15.0, 5.0, 7, -5, 0.34],
	"pillar": [34.0, 10.0, 8, -6, 0.32],
	"statue": [34.0, 10.0, 8, -6, 0.32],
	"waystone": [32.0, 10.0, 8, -7, 0.32],
	"well": [42.0, 12.0, 8, -6, 0.3],
	"crystal": [28.0, 9.0, 6, -7, 0.26],
	"rock": [28.0, 8.0, 6, -9, 0.3],
	"crackrock": [28.0, 8.0, 6, -9, 0.3],
	"sign": [18.0, 5.0, 8, -8, 0.3],
	"gravestone": [22.0, 6.0, 7, -8, 0.32],
	"barrel": [20.0, 6.0, 6, -8, 0.32],
	"crate": [26.0, 7.0, 6, -7, 0.32],
	"stall": [34.0, 8.0, 6, -6, 0.32],
	"chest": [24.0, 6.0, 6, -9, 0.32],
	"chest_open": [24.0, 6.0, 6, -9, 0.32],
	"anvil": [24.0, 6.0, 6, -9, 0.3],
	"target": [20.0, 6.0, 6, -8, 0.3],
	"log": [30.0, 7.0, 4, -10, 0.28],
	"bush": [30.0, 8.0, 6, -8, 0.28],
	"mushroom": [16.0, 5.0, 4, -12, 0.22],
	"counter": [34.0, 7.0, 6, -5, 0.3],
	"table": [38.0, 9.0, 6, -6, 0.3],
	"bed": [36.0, 9.0, 6, -6, 0.3],
	"bookshelf": [36.0, 7.0, 6, -4, 0.34],
	"hearth": [36.0, 8.0, 6, -4, 0.3],
	"forge": [36.0, 8.0, 6, -4, 0.3],
	"lockgate": [34.0, 6.0, 4, -5, 0.3],
	"bars": [34.0, 6.0, 4, -5, 0.3],
	"campfire": [24.0, 7.0, 4, -12, 0.25],
	"seal": [26.0, 8.0, 4, -10, 0.2],
	"fence": [32.0, 5.0, 6, -9, 0.26],
}


static func _ellipse(rx: float, ry: float, a: float) -> Image:
	var key := "%d|%d|%d" % [int(rx), int(ry), int(a * 100.0)]
	if _stamp_cache.has(key):
		return _stamp_cache[key]
	var wd := int(rx) * 2 + 2
	var ht := int(ry) * 2 + 2
	var im := Image.create(wd, ht, false, Image.FORMAT_RGBA8)
	for y in ht:
		for x in wd:
			var nx := (float(x) + 0.5 - float(wd) / 2.0) / rx
			var ny := (float(y) + 0.5 - float(ht) / 2.0) / ry
			var d := nx * nx + ny * ny
			if d < 1.0:
				im.set_pixel(x, y, Color(SHADE, a * pow(1.0 - d, 1.3)))
	_stamp_cache[key] = im
	return im


static func _stamp(img: Image, st: Image, cx: int, cy: int) -> void:
	img.blend_rect(st, Rect2i(Vector2i.ZERO, st.get_size()), Vector2i(cx - st.get_width() / 2, cy - st.get_height() / 2))


static func _band(n: int, a: float, vertical: bool, P: int) -> Image:
	var key := "band|%d|%d|%s|%d" % [n, int(a * 100.0), str(vertical), P]
	if _stamp_cache.has(key):
		return _stamp_cache[key]
	var im := Image.create(P if not vertical else n, n if not vertical else P, false, Image.FORMAT_RGBA8)
	for j in n:
		var al := a * pow(1.0 - float(j) / float(n), 1.25)
		if vertical:
			im.fill_rect(Rect2i(j, 0, 1, P), Color(SHADE, al))
		else:
			im.fill_rect(Rect2i(0, j, P, 1), Color(SHADE, al))
	_stamp_cache[key] = im
	return im


static func _flip_band(n: int, a: float, vertical: bool, P: int) -> Image:
	var key := "fband|%d|%d|%s|%d" % [n, int(a * 100.0), str(vertical), P]
	if _stamp_cache.has(key):
		return _stamp_cache[key]
	var im: Image = _band(n, a, vertical, P).duplicate()
	if vertical:
		im.flip_x()
	else:
		im.flip_y()
	_stamp_cache[key] = im
	return im


static func _walkable_floor(w: Node, c: Vector2i) -> bool:
	if not w.in_bounds(c):
		return false
	var nm := str(w.tiles[c.y][c.x])
	if nm == "wall" or nm == "void" or nm == "water" or nm == "lava" or nm == "cliff" or BUILD.has(nm):
		return false
	return true


static func contact(w: Node, img: Image) -> void:
	var P: int = int(w.px)
	if P < 64:
		return
	var walls: bool = ["interior", "ruins", "castle", "cave", "desert", "void"].has(str(w.tileset))
	var interior := str(w.tileset) == "interior"
	for yy in int(w.h):
		for xx in int(w.w):
			var c := Vector2i(xx, yy)
			var nm := str(w.tiles[yy][xx])
			if CONTACT.has(nm):
				var e: Array = CONTACT[nm]
				var st := _ellipse(float(e[0]), float(e[1]), float(e[4]))
				_stamp(img, st, xx * P + P / 2 + int(e[2]), yy * P + P + int(e[3]))
			if not _walkable_floor(w, c) and not CONTACT.has(nm):
				continue
			var up := c + Vector2i(0, -1)
			if w.in_bounds(up):
				var un := str(w.tiles[up.y][up.x])
				if (un == "wall" and walls) or un == "cliff":
					var n := 28 if interior else 26
					img.blend_rect(_band(n, 0.62, false, P), Rect2i(0, 0, P, n), c * P)
				elif un == "tree" and up.y == 0:
					img.blend_rect(_band(30, 0.42, false, P), Rect2i(0, 0, P, 30), c * P)
			for k in 2:
				var sd := Vector2i(-1 if k == 0 else 1, 0)
				var nb := c + sd
				if not w.in_bounds(nb):
					continue
				var sn := str(w.tiles[nb.y][nb.x])
				if k == 0 and (sn == "bridge" or sn == "boat") and nm != "bridge":
					img.blend_rect(_band(10, 0.34, true, P), Rect2i(0, 0, 10, P), c * P)
				if (sn == "wall" and walls) or sn == "cliff":
					var m := 16 if k == 0 else 12
					var al := 0.42 if k == 0 else 0.32
					if k == 0:
						img.blend_rect(_band(m, al, true, P), Rect2i(0, 0, m, P), c * P)
					else:
						img.blend_rect(_flip_band(m, al, true, P), Rect2i(0, 0, m, P), c * P + Vector2i(P - m, 0))


const ROCKY := ["cave", "grotto", "quarry", "desert", "void", "abyss"]


static func rock_edges(w: Node, img: Image) -> void:
	var P: int = int(w.px)
	if P < 64 or not ROCKY.has(str(w.artset)) and not ROCKY.has(str(w.tileset)):
		return
	if not ["ruins", "castle", "cave", "desert", "void"].has(str(w.tileset)):
		return
	var seed := hash(str(w.map_id)) & 0xffff
	for yy in int(w.h):
		for xx in int(w.w):
			var c := Vector2i(xx, yy)
			if not w._wall(c) or w.wall_role(c) != "face":
				continue
			if _walkable_floor(w, c + Vector2i(0, 1)):
				_base_rocks(img, c, P, seed)
			var t := c
			if w.is_upper_wall(c + Vector2i(0, -1)):
				t = c + Vector2i(0, -1)
			if w._wall(t + Vector2i(0, -1)) and t.y > 0:
				_cap_lip(img, t, P, seed)
	for yy in int(w.h):
		for xx in int(w.w):
			var f := Vector2i(xx, yy)
			if not _walkable_floor(w, f):
				continue
			for k in [1, 2, 3]:
				var d: Vector2i = TerrainDeco.SIDES[k]
				var n: Vector2i = f + d
				if not w.in_bounds(n) or not w._wall(n):
					continue
				if k == 1 and w.wall_role(n) == "face":
					continue
				_bulge(img, f, k, P, seed)


static func _base_rocks(img: Image, c: Vector2i, P: int, seed: int) -> void:
	var ox := c.x * P
	var fy := (c.y + 1) * P
	var hs := []
	for x in P:
		var gx := ox + x
		var v := sin(float(gx) * 0.21 + float(seed % 11)) * 2.2 + sin(float(gx) * 0.07 + 1.3) * 2.6 + TerrainDeco.h01(gx >> 3, c.y, seed + 13) * 3.0
		hs.append(clampi(int(round(v)), 0, 7))
	for x in P:
		var hb: int = hs[x]
		var gx := ox + x
		for j in hb:
			var src := img.get_pixel(gx, fy - 10 + (j % 8))
			var col := src.darkened(0.08 + 0.05 * float(j))
			if j == 0 and hb > 1:
				col = src.lightened(0.04)
			img.set_pixel(gx, fy + j, col)
		var edge := img.get_pixel(gx, fy + hb)
		img.set_pixel(gx, fy + hb, edge.lerp(SHADE, 0.55))
		var e2 := img.get_pixel(gx, fy + hb + 1)
		img.set_pixel(gx, fy + hb + 1, e2.lerp(SHADE, 0.3))
		var e3 := img.get_pixel(gx, fy + hb + 2)
		img.set_pixel(gx, fy + hb + 2, e3.lerp(SHADE, 0.14))
		if x > 0 and int(hs[x - 1]) != hb:
			var top := mini(int(hs[x - 1]), hb)
			var bot := maxi(int(hs[x - 1]), hb)
			for j2 in range(top, bot):
				var px2 := gx if hb > int(hs[x - 1]) else gx - 1
				img.set_pixel(px2, fy + j2, img.get_pixel(px2, fy + j2).lerp(SHADE, 0.4))


static func _cap_lip(img: Image, t: Vector2i, P: int, seed: int) -> void:
	var ox := t.x * P
	var ty := t.y * P
	for x in P:
		var gx := ox + x
		var v := sin(float(gx) * 0.17 + float(seed % 7)) * 1.6 + sin(float(gx) * 0.05 + 2.1) * 1.8 + TerrainDeco.h01(gx >> 2, t.y, seed + 21) * 2.5
		var lh := clampi(int(round(v + 1.5)), 0, 6)
		var cap := img.get_pixel(gx, ty - 6)
		var rim := img.get_pixel(gx, ty - 2)
		for j in lh:
			img.set_pixel(gx, ty + j, cap)
		img.set_pixel(gx, ty + lh, rim.lightened(0.12))
		if lh > 0:
			img.set_pixel(gx, ty + lh - 1, rim)
		img.set_pixel(gx, ty + lh + 1, img.get_pixel(gx, ty + lh + 1).lerp(SHADE, 0.5))
		img.set_pixel(gx, ty + lh + 2, img.get_pixel(gx, ty + lh + 2).lerp(SHADE, 0.25))


static func _bulge(img: Image, f: Vector2i, k: int, P: int, seed: int) -> void:
	var o := f * P
	for i in P:
		var g := (f.x * P + i) if k == 1 else (f.y * P + i)
		var v := sin(float(g) * 0.19 + float(seed % 13) + float(k)) * 1.7 + sin(float(g) * 0.06 + float(k) * 2.0) * 1.9 + TerrainDeco.h01(g >> 3, k, seed + 41) * 2.4
		var dep := clampi(int(round(v + 1.0)), 0, 6)
		var wq := []
		for m in 9:
			match k:
				1:
					wq.append(o + Vector2i(i, P + m))
				2:
					wq.append(o + Vector2i(-1 - m, i))
				_:
					wq.append(o + Vector2i(P + m, i))
		var orig := []
		for m in 9:
			orig.append(img.get_pixelv(wq[m]))
		if dep > 0:
			for m in 4:
				img.set_pixelv(wq[m], orig[mini(m + 4, 8)])
		for j in dep + 3:
			var p: Vector2i
			match k:
				1:
					p = Vector2i(i, P - 1 - j)
				2:
					p = Vector2i(j, i)
				_:
					p = Vector2i(P - 1 - j, i)
			var at := o + p
			if j < dep:
				var m2 := dep - 1 - j
				var col: Color = orig[mini(m2, 8)] if m2 < 3 else orig[mini(m2 + 3, 8)]
				if j == dep - 1 and k == 1:
					col = col.lightened(0.12)
				img.set_pixelv(at, col)
			elif j == dep:
				var a0 := 0.55 if k != 1 else 0.35
				img.set_pixelv(at, img.get_pixelv(at).lerp(SHADE, a0))
			else:
				var a := 0.3 if j == dep + 1 else 0.14
				if k == 1:
					a *= 0.6
				img.set_pixelv(at, img.get_pixelv(at).lerp(SHADE, a))
