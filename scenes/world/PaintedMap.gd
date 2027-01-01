class_name PaintedMap
extends RefCounted

const DIR := "res://assets/terr/%s_%s.png"

const PLUMES := {
	"smoke": [9, 4.2, 8.0, -3.0, 12.0, 1.0, 1.5, Color(0.72, 0.7, 0.74, 0.42)],
	"soot": [12, 4.6, 9.0, -4.0, 15.0, 1.5, 3.0, Color(0.3, 0.26, 0.3, 0.55)],
	"steam": [10, 3.4, 16.0, -2.0, 9.0, 1.6, 26.0, Color(1.0, 1.0, 1.0, 0.2)],
	"spark": [12, 1.5, 30.0, 26.0, 30.0, 0.22, 5.0, Color(1.0, 0.72, 0.3, 1.0)],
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
	w.ground_sprite.texture = load(DIR % [id, "chao"])
	w.ground_sprite.scale = Vector2(k, k)
	w.shade_sprite.texture = null
	w.shore_sprite.texture = null
	w.bank_sprite.texture = null
	w.anim_cells.clear()
	w.anim_layer.queue_redraw()
	if d.get("water", false):
		var s := WaterSheet.new()
		s.sheet = load(DIR % [id, "agua"])
		s.area = Vector2(w.w, w.h) * 64.0
		w.ground_sprite.add_child(s)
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
	for e in d.get("fx", []):
		w.entities.add_child(_plume(str(e[2]), Vector2(float(e[0]), float(e[1])) * k, float(e[3]) * k))
	for l in d.get("lights", []):
		w.light_points.append([Vector2(float(l[0]), float(l[1])) * k, str(l[2])])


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


class WaterSheet extends Node2D:
	var sheet: Texture2D
	var area := Vector2.ZERO
	var frames: Array = []
	var t := 0.0
	var f := 0

	func _ready() -> void:
		show_behind_parent = true
		texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
		var img := sheet.get_image()
		if img.is_compressed():
			img.decompress()
		var n := img.get_height()
		for i in 4:
			frames.append(ImageTexture.create_from_image(img.get_region(Rect2i(i * n, 0, n, n))))

	func _process(delta: float) -> void:
		t += delta * 4.0
		if int(t) % 4 != f:
			f = int(t) % 4
			queue_redraw()

	func _draw() -> void:
		draw_texture_rect(frames[f], Rect2(Vector2.ZERO, area), true)
