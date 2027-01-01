class_name PaintedMap
extends RefCounted

const CHUNK := 512.0
const DIR := "res://assets/terr/%s_%s.png"

const PLUMES := {
	"smoke": [9, 4.2, 8.0, -3.0, 12.0, 1.0, 1.5, Color(0.72, 0.7, 0.74, 0.42)],
	"soot": [12, 4.6, 9.0, -4.0, 15.0, 1.5, 3.0, Color(0.3, 0.26, 0.3, 0.55)],
	"steam": [10, 3.4, 16.0, -2.0, 9.0, 1.6, 26.0, Color(1.0, 1.0, 1.0, 0.2)],
	"spark": [12, 1.5, 30.0, 26.0, 30.0, 0.22, 5.0, Color(1.0, 0.72, 0.3, 1.0)],
	"brilho": [5, 2.6, 30.0, -3.0, 8.0, 0.16, 16.0, Color(0.85, 1.0, 1.0, 0.95)],
	"esporo": [7, 5.0, 60.0, -1.2, 7.0, 0.16, 22.0, Color(0.75, 1.0, 0.9, 0.8)],
	"cinza": [8, 5.5, 50.0, 3.0, 7.0, 0.2, 26.0, Color(0.75, 0.73, 0.78, 0.7)],
	"brasa": [12, 3.0, 24.0, -8.0, 22.0, 0.2, 18.0, Color(1.0, 0.62, 0.2, 1.0)],
	"fall": [16, 0.9, 40.0, 60.0, 20.0, 0.35, 16.0, Color(0.9, 1.0, 1.0, 0.7)],
}

static var _puff: Texture2D
static var _info: Dictionary = {}


static func info(id: String) -> Dictionary:
	if not _info.has(id):
		var v = Db.read_json("res://data/terr/%s.json" % id)
		_info[id] = v if v is Dictionary else {}
	return _info[id]


static func active(def: Dictionary) -> bool:
	return bool(def.get("painted", false))


static func build(w: Node) -> void:
	var id := str(w.map_id)
	var d := info(id)
	var k := float(WorldInfo.TS) / 64.0
	var floor_tex: Texture2D = load(DIR % [id, "chao"])
	w.ground_sprite.texture = null
	w.ground_sprite.scale = Vector2(k, k)
	w.shade_sprite.texture = null
	w.shore_sprite.texture = null
	w.bank_sprite.texture = null
	w.anim_cells.clear()
	w.anim_layer.queue_redraw()
	var size := Vector2(w.w, w.h) * 64.0
	var ag: Dictionary = d.get("agua", {})
	var upper := []
	for v in d.get("veus", []):
		if (v as Array).size() <= 3:
			upper.append(v)
	if d.get("fundo", false):
		w.ground_sprite.add_child(PaintedFx.canopy(size, load(DIR % [id, "fundo"])))
		for v in d.get("veus", []):
			if (v as Array).size() > 3:
				w.ground_sprite.add_child(PaintedFx.veil(size, v))
		for c in d.get("bichos", []):
			if str(c[0]) == "passaro":
				w.ground_sprite.add_child(_critter(c, k, 1.0 / k))
	if d.get("water", false):
		var mask: Texture2D = load(DIR % [id, "agua"])
		w.ground_sprite.add_child(PaintedFx.liquid(size, mask, ag, load(DIR % [id, "reflexo"]) if ag.has("reflexo") else null))
	for cy in int(ceilf(size.y / CHUNK)):
		for cx in int(ceilf(size.x / CHUNK)):
			var g := Sprite2D.new()
			g.texture = floor_tex
			g.centered = false
			g.region_enabled = true
			var at := Vector2(cx, cy) * CHUNK
			g.region_rect = Rect2(at, (size - at).min(Vector2(CHUNK, CHUNK)))
			g.position = at
			w.ground_sprite.add_child(g)
	if d.get("water", false):
		if ag.has("clarao"):
			w.ground_sprite.add_child(PaintedFx.glow(size, load(DIR % [id, "agua"]), ag))
	for f in d.get("quedas", []):
		w.ground_sprite.add_child(PaintedFx.fall(f))
	var atlas: Texture2D = load(DIR % [id, "pecas"])
	var regs: Array = d.get("regions", [])
	var texs := []
	for r in regs:
		var at := AtlasTexture.new()
		at.atlas = atlas
		at.region = Rect2(r[0], r[1], r[2], r[3])
		texs.append(at)
	for p in d.get("props", []):
		var sp := Sprite2D.new()
		sp.texture = texs[int(p[0])]
		sp.centered = false
		sp.scale = Vector2(k, k)
		sp.position = Vector2(float(p[1]), float(p[3])) * k
		sp.offset = Vector2(0.0, float(p[2]) - float(p[3]))
		if (p as Array).size() > 4 and str(p[4]) != "":
			sp.material = PaintedFx.sway(str(p[4]))
		w.entities.add_child(sp)
	for q in d.get("spins", []):
		var s2 := Spinner.new()
		s2.texture = texs[int(q[0])]
		s2.scale = Vector2(k, k)
		s2.position = Vector2(float(q[1]), float(q[3])) * k
		s2.offset = Vector2(0.0, 0.0)
		s2.lift = float(q[2]) - float(q[3])
		s2.speed = float(q[4])
		w.entities.add_child(s2)
	for b in d.get("barcos", []):
		var bt := PaintedFx.Boat.new()
		bt.tex = texs[int(b[0])]
		for q in b[1]:
			bt.pts.append(Vector2(float(q[0]), float(q[1])) * k)
		bt.speed = float(b[3])
		if str(b[2]) != "":
			bt.rider = _rider(str(b[2]))
		if bool(b[4]):
			bt.lamp = PointLight2D.new()
			bt.lamp.texture = w.light_texture()
			bt.lamp.color = Color(1.0, 0.76, 0.42)
			bt.lamp.texture_scale = 2.4
			bt.add_child(bt.lamp)
		w.entities.add_child(bt)
	for c in d.get("bichos", []):
		if str(c[0]).begins_with("peixe"):
			w.ground_sprite.add_child(_critter(c, k, 1.0 / k))
		elif not (d.get("fundo", false) and str(c[0]) == "passaro"):
			var cr := _critter(c, k, 1.0)
			cr.z_index = 40
			w.entities.add_child(cr)
	for f in d.get("fogos", []):
		w.entities.add_child(PaintedFx.fire(f, k))
	for f in d.get("fontes", []):
		var ft := PaintedFx.Fountain.new()
		ft.position = Vector2(float(f[0]) * k, float(f[1]) * k + 0.5)
		for q in f[2]:
			ft.pools.append([(float(q[0]) - float(f[1])) * k, float(q[1]) * k, float(q[2]) * k])
		ft.top = (float(f[3]) - float(f[1])) * k
		for q in f[4]:
			ft.cols.append(Color(str(q)))
		ft.flag = str(f[5])
		w.entities.add_child(ft)
	for v in upper:
		var ve := PaintedFx.veil(size, v)
		ve.scale = Vector2(k, k)
		ve.z_index = 45
		w.entities.add_child(ve)
	for e in d.get("fx", []):
		w.entities.add_child(_plume(str(e[2]), Vector2(float(e[0]), float(e[1])) * k, float(e[3]) * k))
	for l in d.get("lights", []):
		w.light_points.append([Vector2(float(l[0]), float(l[1])) * k, str(l[2])])


static func _critter(c: Array, k: float, sc: float) -> Node2D:
	var cr := PaintedFx.Critters.new()
	cr.kind = str(c[0])
	for q in c[1]:
		cr.homes.append(Vector2(float(q[0]), float(q[1])) * k)
	cr.scale = Vector2(sc, sc)
	return cr


static func _rider(id: String) -> Texture2D:
	var fr: SpriteFrames = Art.walk(id)
	for a in ["idle_right", "right", "walk_right"]:
		if fr != null and fr.has_animation(a):
			return fr.get_frame_texture(a, 0)
	return null


static func _dot() -> Texture2D:
	if _puff == null:
		var img := Image.create(12, 12, false, Image.FORMAT_RGBA8)
		for y in 12:
			for x in 12:
				var r := Vector2(x - 5.5, y - 5.5).length()
				if r < 5.8:
					img.set_pixel(x, y, Color(1, 1, 1, 1.0 if r < 4.2 else 0.55))
		_puff = ImageTexture.create_from_image(img)
	return _puff


static func _plume(kind: String, at: Vector2, base: float) -> Node2D:
	var f: Array = PLUMES.get(kind, PLUMES["smoke"])
	var n := Node2D.new()
	n.position = Vector2(at.x, base)
	var c := CPUParticles2D.new()
	c.position = Vector2(0.0, at.y - base)
	c.texture = _dot()
	c.amount = int(f[0])
	c.lifetime = float(f[1])
	c.preprocess = float(f[1])
	c.direction = Vector2(0.25, -1.0)
	c.spread = float(f[2])
	c.gravity = Vector2(3.0, float(f[3]))
	c.initial_velocity_min = float(f[4]) * 0.6
	c.initial_velocity_max = float(f[4])
	c.scale_amount_min = float(f[5]) * 0.6
	c.scale_amount_max = float(f[5])
	c.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	c.emission_rect_extents = Vector2(float(f[6]), 2.0)
	var g := Gradient.new()
	var col: Color = f[7]
	g.set_color(0, col)
	g.set_color(1, Color(col, 0.0))
	c.color_ramp = g
	var sz := Curve.new()
	sz.add_point(Vector2(0.0, 0.5 if float(f[3]) <= 0.0 else 1.0))
	sz.add_point(Vector2(1.0, 1.0 if float(f[3]) <= 0.0 else 0.5))
	c.scale_amount_curve = sz
	n.add_child(c)
	return n


class Spinner extends Sprite2D:
	var speed := 0.6
	var lift := 0.0

	func _ready() -> void:
		set_process(true)

	func _process(delta: float) -> void:
		rotation = fposmod(rotation + speed * delta, TAU)
		offset = Vector2(0.0, lift).rotated(-rotation)

