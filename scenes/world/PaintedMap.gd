class_name PaintedMap
extends RefCounted

const DIR := "res://assets/terr/%s_%s.png"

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
	for l in d.get("lights", []):
		w.light_points.append([Vector2(float(l[0]), float(l[1])) * k, str(l[2])])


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
		for i in 4:
			frames.append(ImageTexture.create_from_image(img.get_region(Rect2i(i * 64, 0, 64, 64))))

	func _process(delta: float) -> void:
		t += delta * 4.0
		if int(t) % 4 != f:
			f = int(t) % 4
			queue_redraw()

	func _draw() -> void:
		draw_texture_rect(frames[f], Rect2(Vector2.ZERO, area), true)
