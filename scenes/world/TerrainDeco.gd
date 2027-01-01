class_name TerrainDeco
extends RefCounted

static var P := 32
static var V := 2
const RANK := {"grass": 4, "snow": 4, "sand": 2, "path": 1, "floor": 0, "ice": 0}
const LIQUID := ["water", "lava", "void"]
const SIDES := [Vector2i(0, -1), Vector2i(0, 1), Vector2i(-1, 0), Vector2i(1, 0)]
const CORNERS := [Vector2i(-1, -1), Vector2i(1, -1), Vector2i(-1, 1), Vector2i(1, 1)]

static var _px_cache: Dictionary = {}


static func tile_image(tileset: String, nm: String) -> Image:
	var key := tileset + "|" + nm
	if _px_cache.has(key):
		return _px_cache[key]
	var at := Art.tile(tileset, nm, 0)
	var out: Image = null
	if at is AtlasTexture:
		var src: Image = at.atlas.get_image()
		if src != null:
			if src.is_compressed():
				src.decompress()
			src.convert(Image.FORMAT_RGBA8)
			out = src.get_region(Rect2i(at.region))
	_px_cache[key] = out
	return out


static func terrain(w: Node, c: Vector2i) -> String:
	if not w.in_bounds(c):
		return ""
	var nm: String = w.tiles[c.y][c.x]
	if RANK.has(nm):
		return nm
	if LIQUID.has(nm):
		return ""
	if w._objects().has(nm) or w._is_tall(nm) or nm == "chest" or nm == "chest_open":
		return str(w.under_ground(c))
	return ""


static func grid(w: Node) -> Array:
	var out := []
	for yy in int(w.h):
		var row := []
		for xx in int(w.w):
			row.append(terrain(w, Vector2i(xx, yy)))
		out.append(row)
	return out


static func _tt(tg: Array, c: Vector2i) -> String:
	if c.y < 0 or c.y >= tg.size():
		return ""
	var row: Array = tg[c.y]
	if c.x < 0 or c.x >= row.size():
		return ""
	return row[c.x]


static func h01(x: int, y: int, s: int) -> float:
	var n := (x * 374761393 + y * 668265263 + s * 2147483647) & 0x7fffffff
	n = ((n ^ (n >> 13)) * 1274126177) & 0x7fffffff
	return float(n % 10007) / 10007.0


static func decorate(w: Node, img: Image) -> void:
	if str(w.tileset) == "interior":
		return
	var ts := str(w.artset)
	var seed := hash(str(w.map_id)) & 0xffff
	var tg := grid(w)
	for yy in int(w.h):
		for xx in int(w.w):
			var c := Vector2i(xx, yy)
			var me := _tt(tg, c)
			if me == "":
				continue
			var r := int(RANK.get(me, 0))
			for k in 4:
				var d: Vector2i = SIDES[k]
				var nb := _tt(tg, c + d)
				if nb != "" and int(RANK.get(nb, 0)) > r:
					_fringe(img, tile_image(ts, nb), c, k, seed)
			for d2 in CORNERS:
				var nb2 := _tt(tg, c + d2)
				if nb2 == "" or int(RANK.get(nb2, 0)) <= r:
					continue
				var a := _tt(tg, c + Vector2i(d2.x, 0))
				var b := _tt(tg, c + Vector2i(0, d2.y))
				if int(RANK.get(a, 0)) <= r and int(RANK.get(b, 0)) <= r:
					_corner(img, tile_image(ts, nb2), c, d2)
			if P >= 64:
				for d3 in CORNERS:
					var oa := _tt(tg, c + Vector2i(d3.x, 0))
					var ob := _tt(tg, c + Vector2i(0, d3.y))
					if oa != "" and ob != "" and int(RANK.get(oa, 0)) > r and int(RANK.get(ob, 0)) > r:
						_outer(img, tile_image(ts, oa), c, d3, seed)
				_pebbles(w, tg, img, c, me, r, seed)
			if str(w.tiles[yy][xx]) == me:
				_detail(img, ts, me, c, seed)


static func _fringe(img: Image, src: Image, c: Vector2i, side: int, seed: int) -> void:
	if src == null:
		return
	var o := c * P
	for i in P:
		var gx := c.x * P + i if side < 2 else c.y * P + i
		var kk := maxi(1, P / 32)
		var gf := float(gx) / float(kk)
		var wave := sin(gf * 0.45 + float(seed % 17)) * 0.9 + sin(gf * 0.17 + float(side)) * 1.1
		var depth := int(roundf((3.0 + h01(int(gf) >> 2, side, seed) * 2.0 + wave) * kk))
		depth = clampi(depth, 2 * kk, 6 * kk)
		for j in depth + 1:
			var p: Vector2i
			match side:
				0:
					p = Vector2i(i, j)
				1:
					p = Vector2i(i, P - 1 - j)
				2:
					p = Vector2i(j, i)
				_:
					p = Vector2i(P - 1 - j, i)
			if j < depth:
				img.set_pixelv(o + p, src.get_pixelv(p))
			else:
				var cur := img.get_pixelv(o + p)
				img.set_pixelv(o + p, cur.darkened(0.34 if side == 0 else 0.2))
				if P >= 64 and side != 1:
					var p2: Vector2i = p + (Vector2i(0, 1) if side == 0 else (Vector2i(1, 0) if side == 2 else Vector2i(-1, 0)))
					img.set_pixelv(o + p2, img.get_pixelv(o + p2).darkened(0.16))


static func _outer(img: Image, src: Image, c: Vector2i, d: Vector2i, seed: int) -> void:
	if src == null:
		return
	var o := c * P
	var cx := 0 if d.x < 0 else P - 1
	var cy := 0 if d.y < 0 else P - 1
	var rr := 28.0 + h01(c.x, c.y, seed + d.x * 3 + d.y * 7) * 8.0
	var n := int(rr) + 2
	for j in n:
		for i in n:
			var dx := rr - float(i) - 0.5
			var dy := rr - float(j) - 0.5
			if dx < 0.0 or dy < 0.0:
				continue
			var dist := sqrt(dx * dx + dy * dy)
			var p := Vector2i(cx - i * d.x, cy - j * d.y)
			if dist > rr + 0.6:
				img.set_pixelv(o + p, src.get_pixelv(p))
			elif dist > rr - 1.2:
				var cur := img.get_pixelv(o + p)
				if not cur.is_equal_approx(src.get_pixelv(p)):
					img.set_pixelv(o + p, cur.darkened(0.3 if d.y < 0 else 0.16))


static func _pebbles(w: Node, tg: Array, img: Image, c: Vector2i, me: String, r: int, seed: int) -> void:
	if me != "path" and me != "sand" and me != "snow":
		return
	for k in 4:
		var d: Vector2i = SIDES[k]
		var nb := _tt(tg, c + d)
		if nb == "" or int(RANK.get(nb, 0)) <= r:
			continue
		for q in 3:
			var hv := h01(c.x * 7 + q, c.y * 5 + k, seed + 77)
			if hv > 0.55:
				continue
			var along := 8 + int(h01(c.x + q, c.y + k, seed + 78) * float(P - 16))
			var inset := 7 + int(h01(c.x + k, c.y + q, seed + 79) * 5.0)
			var p: Vector2i
			match k:
				0:
					p = Vector2i(along, inset)
				1:
					p = Vector2i(along, P - 1 - inset)
				2:
					p = Vector2i(inset, along)
				_:
					p = Vector2i(P - 1 - inset, along)
			var at := c * P + p
			var base := img.get_pixelv(at)
			if hv < 0.25:
				var lt := base.lightened(0.32)
				var dk := base.darkened(0.4)
				img.set_pixelv(at, lt)
				img.set_pixelv(at + Vector2i(1, 0), lt.darkened(0.08))
				img.set_pixelv(at + Vector2i(0, 1), base.darkened(0.12))
				img.set_pixelv(at + Vector2i(1, 1), base.darkened(0.12))
				img.set_pixelv(at + Vector2i(0, 2), dk)
				img.set_pixelv(at + Vector2i(1, 2), dk)
				img.set_pixelv(at + Vector2i(2, 2), dk.lerp(base, 0.4))
			else:
				var g := tile_image(str(w.artset), nb)
				if g == null:
					continue
				var gc := g.get_pixel(32, 32)
				var gd := gc.darkened(0.25)
				var gl := gc.lightened(0.15)
				img.set_pixelv(at + Vector2i(0, -2), gl)
				img.set_pixelv(at + Vector2i(-1, -1), gc)
				img.set_pixelv(at + Vector2i(1, -1), gc)
				img.set_pixelv(at + Vector2i(0, -1), gc)
				img.set_pixelv(at + Vector2i(-2, 0), gd)
				img.set_pixelv(at + Vector2i(0, 0), gd)
				img.set_pixelv(at + Vector2i(2, 0), gd)
				img.set_pixelv(at + Vector2i(-1, 1), base.darkened(0.3))
				img.set_pixelv(at + Vector2i(1, 1), base.darkened(0.3))


static func _corner(img: Image, src: Image, c: Vector2i, d: Vector2i) -> void:
	if src == null:
		return
	var o := c * P
	var cx := 0 if d.x < 0 else P - 1
	var cy := 0 if d.y < 0 else P - 1
	var r0 := 3.6 * V * maxf(1.0, P / 32.0)
	var r1 := r0 + 1.0
	for j in int(r1) + 1:
		for i in int(r1) + 1:
			var dist := sqrt(float(i * i + j * j))
			var p := Vector2i(cx - i * d.x, cy - j * d.y)
			if dist < r0:
				img.set_pixelv(o + p, src.get_pixelv(p))
			elif dist < r1 and d.y < 0:
				img.set_pixelv(o + p, img.get_pixelv(o + p).darkened(0.22))


static func _detail(img: Image, ts: String, me: String, c: Vector2i, seed: int) -> void:
	var r := h01(c.x, c.y, seed + 31)
	var o := c * P + Vector2i(2 + int(h01(c.x, c.y, seed + 5) * float(P - 12)), 4 + int(h01(c.x, c.y, seed + 6) * float(P - 12)))
	var base := img.get_pixelv(c * P + Vector2i(P / 2, P / 2))
	match me:
		"grass", "snow":
			if r < 0.2:
				var dk := base.darkened(0.22)
				var lt := base.lightened(0.18)
				for q in [Vector2i(0, 0), Vector2i(0, 1), Vector2i(2, -1), Vector2i(2, 0), Vector2i(2, 1), Vector2i(4, 0), Vector2i(4, 1)]:
					img.set_pixelv(o + q, dk)
				img.set_pixelv(o + Vector2i(2, -2), lt)
				img.set_pixelv(o + Vector2i(1, 2), dk.darkened(0.15))
				img.set_pixelv(o + Vector2i(3, 2), dk.darkened(0.15))
			elif r < 0.27 and me == "grass":
				var fc: Color = [Color("#fff4f0"), Color("#ffd86a"), Color("#c8a8ff"), Color("#ff9aa8")][int(h01(c.x, c.y, seed + 9) * 4.0) % 4]
				img.set_pixelv(o, fc)
				img.set_pixelv(o + Vector2i(1, 0), fc.darkened(0.2))
				img.set_pixelv(o + Vector2i(0, 1), base.darkened(0.25))
			elif r < 0.34:
				var lt2 := base.lightened(0.12)
				for q2 in 4:
					img.set_pixelv(o + Vector2i(q2, 0), lt2)
		"path", "sand":
			if r < 0.24:
				var dk2 := base.darkened(0.3)
				var lt3 := base.lightened(0.25)
				img.set_pixelv(o, lt3)
				img.set_pixelv(o + Vector2i(1, 0), lt3)
				img.set_pixelv(o + Vector2i(0, 1), dk2)
				img.set_pixelv(o + Vector2i(1, 1), dk2)
				if r < 0.1:
					img.set_pixelv(o + Vector2i(5, 3), lt3)
					img.set_pixelv(o + Vector2i(5, 4), dk2)
			elif r < 0.32 and me == "sand":
				img.set_pixelv(o, Color("#fff4e4"))
				img.set_pixelv(o + Vector2i(1, 0), Color("#e8a8a0"))


static func shore(w: Node) -> Image:
	var any := false
	for row in w.tiles:
		if (row as Array).has("water") or (row as Array).has("lava"):
			any = true
			break
	if not any:
		return null
	var img := Image.create(maxi(1, int(w.w) * P), maxi(1, int(w.h) * P), false, Image.FORMAT_RGBA8)
	var seed := hash(str(w.map_id)) & 0xffff
	for yy in int(w.h):
		for xx in int(w.w):
			var nm: String = w.tiles[yy][xx]
			if nm != "water" and nm != "lava":
				continue
			var c := Vector2i(xx, yy)
			var foam := Color(0.92, 0.97, 1.0, 0.75) if nm == "water" else Color(1.0, 0.85, 0.4, 0.8)
			var bank := Color(0.02, 0.04, 0.12, 0.42) if nm == "water" else Color(0.2, 0.02, 0.0, 0.5)
			for k in 4:
				var d: Vector2i = SIDES[k]
				var c2 := c + d
				if not w.in_bounds(c2):
					continue
				var nb: String = w.tiles[c2.y][c2.x]
				if nb == nm or nb == "bridge" or nb == "boat":
					continue
				for i in P:
					var gx := xx * P + i if k < 2 else yy * P + i
					var wob := int(roundf((sin(float(gx) / maxf(1.0, P / 32.0) * 0.35 + float(k) + float(seed % 7)) * 1.5 + 1.5) * maxf(1.0, P / 32.0))) if V >= 2 else int(h01(gx >> 2, k, seed) * 2.0)
					var rows: Array = []
					var base := 0
					if V >= 2:
						base = (9 if k == 0 else 6) * maxi(1, P / 32)
					if k == 0 and V < 2:
						for q in 2 * V:
							rows.append([q, bank])
					if P >= 64:
						rows.append([base + wob + 4, Color(foam.r, foam.g, foam.b, 0.28)])
					else:
						rows.append([base + wob, foam])
						rows.append([base + wob + 1, Color(foam.r, foam.g, foam.b, 0.5)])
						rows.append([base + wob + 3, Color(foam.r, foam.g, foam.b, 0.3)])
					for rr in rows:
						var j: int = rr[0]
						var p: Vector2i
						match k:
							0:
								p = Vector2i(i, j)
							1:
								p = Vector2i(i, P - 1 - j)
							2:
								p = Vector2i(j, i)
							_:
								p = Vector2i(P - 1 - j, i)
						img.set_pixelv(c * P + p, rr[1])
	return img


static func shade(w: Node) -> Image:
	if str(w.tileset) == "interior":
		return null
	var n := FastNoiseLite.new()
	n.seed = hash(str(w.map_id))
	n.frequency = 0.11
	var img := Image.create(maxi(1, int(w.w)), maxi(1, int(w.h)), false, Image.FORMAT_RGBA8)
	for yy in int(w.h):
		for xx in int(w.w):
			if terrain(w, Vector2i(xx, yy)) == "":
				img.set_pixel(xx, yy, Color(0, 0, 0, 0))
				continue
			var v := n.get_noise_2d(xx, yy)
			if v < 0.0:
				img.set_pixel(xx, yy, Color(0.05, 0.08, 0.2, clampf(-v * 0.22, 0.0, 0.12)))
			else:
				img.set_pixel(xx, yy, Color(1.0, 0.95, 0.7, clampf(v * 0.14, 0.0, 0.08)))
	return img


static func _land_kind(w: Node, c: Vector2i) -> String:
	if not w.in_bounds(c):
		return ""
	var nm: String = w.tiles[c.y][c.x]
	if LIQUID.has(nm) or nm == "bridge" or nm == "boat":
		return ""
	var t := terrain(w, c)
	if t != "":
		return t
	return str(w.under_ground(c))


static func bank(w: Node) -> Image:
	if WorldInfo.TS < 32:
		return null
	var any := false
	var voids := false
	for row in w.tiles:
		if (row as Array).has("water") or (row as Array).has("lava"):
			any = true
		if (row as Array).has("void"):
			voids = true
	if not any and not (voids and P >= 64):
		return null
	var ts := str(w.artset)
	var img := Image.create(maxi(1, int(w.w) * P), maxi(1, int(w.h) * P), false, Image.FORMAT_RGBA8)
	var seed := hash(str(w.map_id)) & 0xffff
	if voids and P >= 64:
		_void_ledges(w, img, ts, seed)
	if not any:
		return img
	for yy in int(w.h):
		for xx in int(w.w):
			var nm: String = w.tiles[yy][xx]
			if nm != "water" and nm != "lava":
				continue
			var c := Vector2i(xx, yy)
			var o := c * P
			for k in 4:
				var lk := _land_kind(w, c + SIDES[k])
				if lk == "":
					continue
				var src := tile_image(ts, lk)
				if src == null:
					continue
				var kb := maxi(1, P / 32)
				var face := 7 if (k == 0 and kb >= 2) else (3 if (k >= 2 and kb >= 2) else 0)
				for i in P:
					var gx := xx * P + i if k < 2 else yy * P + i
					var gf := float(gx) / float(kb)
					var wave := sin(gf * 0.4 + float(seed % 13)) * 1.0 + sin(gf * 0.15 + float(k)) * 1.2
					var depth := clampi(int(roundf((3.0 + wave + h01(int(gf) >> 2, k + 3, seed) * 2.0) * kb)), kb, 7 * kb)
					if k == 0:
						depth += 2 * kb
					for j in depth + face + (3 if kb >= 2 else 2):
						var p: Vector2i
						match k:
							0:
								p = Vector2i(i, j)
							1:
								p = Vector2i(i, P - 1 - j)
							2:
								p = Vector2i(j, i)
							_:
								p = Vector2i(P - 1 - j, i)
						if j < depth:
							var col := src.get_pixelv(p)
							if kb < 2 and j >= depth - 2 and k == 0:
								col = col.darkened(0.35)
							elif kb >= 2 and j == depth - 1:
								col = col.darkened(0.32)
							elif kb >= 2 and j == depth - 2 and k == 0:
								col = col.lightened(0.08)
							img.set_pixelv(o + p, col)
						elif j < depth + face:
							var r := j - depth
							var ec := Color("#8a6f52") if r == 0 else (Color("#6f5741") if r < 3 else Color("#58442f"))
							if k >= 2:
								ec = Color("#6f5741") if r == 0 else (Color("#58442f") if r == 1 else Color("#3e2f22"))
							if gx % 9 == 0 and r > 0:
								ec = ec.darkened(0.18)
							elif gx % 13 == 4 and r > 1:
								ec = ec.lightened(0.1)
							img.set_pixelv(o + p, ec)
						elif img.get_pixelv(o + p).a < 0.5:
							var q := j - depth - face
							if q == 0:
								img.set_pixelv(o + p, Color(0.03, 0.04, 0.1, 0.5 if kb >= 2 else 0.45))
							elif kb >= 2 and q == 1:
								img.set_pixelv(o + p, Color(0.86, 0.93, 0.9, 0.78))
							elif kb >= 2:
								img.set_pixelv(o + p, Color(0.7, 0.85, 0.88, 0.3))
							else:
								img.set_pixelv(o + p, Color(0.02, 0.03, 0.12, 0.2))
			for d2 in CORNERS:
				var lk2 := _land_kind(w, c + d2)
				if lk2 == "" or _land_kind(w, c + Vector2i(d2.x, 0)) != "" or _land_kind(w, c + Vector2i(0, d2.y)) != "":
					continue
				var src2 := tile_image(ts, lk2)
				if src2 == null:
					continue
				var cx := 0 if d2.x < 0 else P - 1
				var cy := 0 if d2.y < 0 else P - 1
				var kc := float(maxi(1, P / 32))
				for j2 in int(7 * kc):
					for i2 in int(7 * kc):
						var dist := sqrt(float(i2 * i2 + j2 * j2)) / kc
						var p2 := Vector2i(cx - i2 * d2.x, cy - j2 * d2.y)
						if dist < 4.5:
							img.set_pixelv(o + p2, src2.get_pixelv(p2))
						elif dist < 5.6 and img.get_pixelv(o + p2).a < 0.5:
							img.set_pixelv(o + p2, Color(0.02, 0.03, 0.12, 0.4))
	if P >= 64:
		_bank_outer(w, img, ts, seed)
		_water_depth(w, img)
	return img


static func _bank_outer(w: Node, img: Image, ts: String, seed: int) -> void:
	for yy in int(w.h):
		for xx in int(w.w):
			var nm: String = w.tiles[yy][xx]
			if nm != "water" and nm != "lava":
				continue
			var c := Vector2i(xx, yy)
			for d in CORNERS:
				var la := _land_kind(w, c + Vector2i(d.x, 0))
				var lb := _land_kind(w, c + Vector2i(0, d.y))
				if la == "" or lb == "":
					continue
				var src := tile_image(ts, lb)
				if src == null:
					continue
				var o := c * P
				var cx := 0 if d.x < 0 else P - 1
				var cy := 0 if d.y < 0 else P - 1
				var rr := 22.0 + h01(c.x, c.y, seed + 5) * 6.0
				var n := int(rr) + 1
				for j in n:
					for i in n:
						var dx := rr - float(i) - 0.5
						var dy := rr - float(j) - 0.5
						var dist := sqrt(dx * dx + dy * dy)
						var p := Vector2i(cx - i * d.x, cy - j * d.y)
						if dist > rr + 0.5:
							var col := src.get_pixelv(p)
							if dist < rr + 2.0:
								col = col.darkened(0.3)
							img.set_pixelv(o + p, col)
						elif dist > rr - 2.5 and img.get_pixelv(o + p).a < 0.5:
							img.set_pixelv(o + p, Color(0.86, 0.93, 0.9, 0.6) if dist > rr - 1.0 else Color(0.03, 0.04, 0.1, 0.45))


static func _water_depth(w: Node, img: Image) -> void:
	for yy in int(w.h):
		for xx in int(w.w):
			var nm: String = w.tiles[yy][xx]
			if nm != "water":
				continue
			var c := Vector2i(xx, yy)
			var o := c * P
			for k in 4:
				var c2: Vector2i = c + SIDES[k]
				if not w.in_bounds(c2):
					continue
				var nb: String = w.tiles[c2.y][c2.x]
				if nb == "water" or nb == "lava":
					continue
				var is_br := nb == "bridge" or nb == "boat"
				var g := 16 if k == 0 else 10
				var amax := 0.3 if k == 0 else 0.16
				if is_br:
					if k == 1 or k == 3:
						continue
					g = 12
					amax = 0.42
				for j in g:
					var al := amax * pow(1.0 - float(j) / float(g), 1.5)
					for i in P:
						var p: Vector2i
						match k:
							0:
								p = Vector2i(i, j)
							1:
								p = Vector2i(i, P - 1 - j)
							2:
								p = Vector2i(j, i)
							_:
								p = Vector2i(P - 1 - j, i)
						var cur := img.get_pixelv(o + p)
						if cur.a < 0.05:
							img.set_pixelv(o + p, Color(0.01, 0.03, 0.08, al))


static func _void_ledges(w: Node, img: Image, ts: String, seed: int) -> void:
	for yy in int(w.h):
		for xx in int(w.w):
			if str(w.tiles[yy][xx]) != "void":
				continue
			var c := Vector2i(xx, yy)
			var o := c * P
			for k in 4:
				var lk := _land_kind(w, c + SIDES[k])
				if lk == "" or str(w.tiles[(c + SIDES[k]).y][(c + SIDES[k]).x]) == "void":
					continue
				var src := tile_image(ts, lk)
				if src == null:
					continue
				for i in P:
					var gx := xx * P + i if k < 2 else yy * P + i
					var wob := int(round(sin(float(gx) * 0.23 + float(seed % 9)) * 2.0 + h01(gx >> 3, k, seed + 61) * 3.0))
					if k == 0:
						var fh := 20 + wob
						for j in fh + 10:
							var p := Vector2i(i, j)
							if j < fh:
								var base := src.get_pixel(i, (j * 3) % P)
								var t := float(j) / float(fh)
								var col := base.darkened(0.15 + 0.45 * t)
								if j == 0:
									col = base.lightened(0.18)
								elif j == 1:
									col = base.lightened(0.05)
								if (gx + j * 3) % 17 == 0:
									col = col.darkened(0.25)
								img.set_pixelv(o + p, col)
							else:
								var q := float(j - fh) / 10.0
								img.set_pixelv(o + p, Color(0.0, 0.0, 0.02, 0.6 * (1.0 - q)))
					elif k == 1:
						for j in 3:
							img.set_pixelv(o + Vector2i(i, P - 1 - j), Color(0.0, 0.0, 0.02, 0.45 - 0.13 * float(j)))
					else:
						var sw := 4 + clampi(wob, 0, 4)
						for j in sw + 6:
							var p2 := Vector2i(j, i) if k == 2 else Vector2i(P - 1 - j, i)
							if j < sw:
								img.set_pixelv(o + p2, src.get_pixel(p2.x, p2.y).darkened(0.55 + 0.06 * float(j)))
							else:
								img.set_pixelv(o + p2, Color(0.0, 0.0, 0.02, 0.45 * (1.0 - float(j - sw) / 6.0)))
