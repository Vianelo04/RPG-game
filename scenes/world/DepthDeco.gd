class_name DepthDeco
extends RefCounted

const BUILD := ["roof", "house", "door", "window"]
const EAVE := 18
const FOUND := 52
const SHADE := Color(0.05, 0.03, 0.1)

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
	var sw := 18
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
					col = _tile_px(ts, "house_plain", 30 + i, ly2).darkened(0.5)
				elif sy >= (yr + 1) * P:
					col = _tile_px(ts, "house_plain", 44 + i, ly2).darkened(0.46)
				else:
					col = _tile_px(ts, "roof_b", 44 + i, sy - yr * P).darkened(0.46)
				if i >= sw - 3:
					col = _tile_px(ts, "house_er", 59 + (i - (sw - 3)), 30).darkened(0.25 + 0.12 * float(i - sw + 3))
				if y - face_top < 7:
					col = col.lerp(SHADE, 0.45 * (1.0 - float(y - face_top) / 7.0))
				if y == face_bot - 1:
					col = col.darkened(0.35)
				_put(img, x, y, col)
			_put(img, x, face_top, Color(SHADE, 0.5))
		var rw := sw + ov
		for x in range(R - 6, R):
			for y in range(T, eave - 2):
				var sy0 := y - T
				var nm0 := _roof_row(sy0 / P, yr - r.position.y)
				_put(img, x, y, _tile_px(ts, nm0, (x - R + 30) % P, sy0 % P))
		for i in rw:
			var x := R + i
			var rise := mini(i, sw) / 2
			var top := T - rise
			var bot := eave + 1 - rise
			for y in range(top, bot):
				var sy := y + rise - T
				var nm2 := _roof_row(sy / P, yr - r.position.y)
				var col := _tile_px(ts, nm2, (24 + i) % P, sy % P)
				col = col.darkened(0.26 + 0.012 * float(i))
				if i >= rw - 2:
					col = _tile_px(ts, "roof_rb", 62, 4).darkened(0.35)
				_put(img, x, y, col)
			_put(img, x, top, _tile_px(ts, "roof_t", 10, 2).darkened(0.1))
			_put(img, x, top + 1, _tile_px(ts, "roof_t", 10, 4).darkened(0.2))
			_put(img, x, bot - 1, _tile_px(ts, "roof_b", 30, EAVE - 2).darkened(0.35))
			_put(img, x, bot - 2, _tile_px(ts, "roof_b", 30, EAVE - 1).darkened(0.2))
			_put(img, x, bot, Color(SHADE, 0.45))
			_put(img, x, bot + 1, Color(SHADE, 0.25))
		var ridge := _tile_px(ts, "roof_t", 3, 2)
		for y in range(T, eave - 1):
			_put(img, R - 2, y, ridge.lightened(0.05))
			_put(img, R - 1, y, ridge.darkened(0.05))
			_put(img, R, y, ridge.darkened(0.45))
			if (y - T) % 8 == 7:
				_put(img, R - 2, y, ridge.darkened(0.3))
				_put(img, R - 1, y, ridge.darkened(0.35))
	if left_free:
		for i in ov + 6:
			var x := L - ov + i
			for y in range(T, eave + 1):
				var col := src.get_pixel(clampi(i, 0, R - L - 1), y - T)
				if i == 0:
					col = col.darkened(0.3)
				_put(img, x, y, col)
			if i < ov:
				_put(img, x, eave + 1, Color(SHADE, 0.45))
				_put(img, x, eave + 2, Color(SHADE, 0.22))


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
