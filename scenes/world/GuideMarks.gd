class_name GuideMarks
extends RefCounted

const TS := 16


static func build(world: Node) -> void:
	world.creatures.clear()
	if world.decals != null and is_instance_valid(world.decals):
		world.decals.get_parent().remove_child(world.decals)
		world.decals.queue_free()
	world.decals = DecalLayer.new()
	world.decals.name = "Decals"
	world.decals.world = world
	world.decals.list = world.def.get("decals", []) if world.def.get("decals") is Array else []
	world.add_child(world.decals)
	world.move_child(world.decals, world.entities.get_index())
	var defs = world.def.get("creatures", [])
	if not defs is Array:
		return
	for d in defs:
		if not d is Dictionary:
			continue
		var c := Creature.new()
		c.setup(d)
		world.entities.add_child(c)
		world.creatures.append(c)
	refresh(world)


static func refresh(world: Node) -> void:
	for c in world.creatures:
		if is_instance_valid(c):
			c.active = ScriptRunner.eval_cond(c.def.get("cond"))
			c.visible = c.active
	if world.decals != null and is_instance_valid(world.decals):
		world.decals.queue_redraw()


static func creature_at(world: Node, cell: Vector2i) -> Node:
	for c in world.creatures:
		if is_instance_valid(c) and c.active and c.covers(cell):
			return c
	return null


static func find(world: Node, id: String) -> Node:
	for c in world.creatures:
		if is_instance_valid(c) and c.cid == id:
			return c
	return null


class Creature extends Node2D:
	var def: Dictionary = {}
	var cid := ""
	var frames: SpriteFrames
	var rect := Rect2i()
	var sc := 0.5
	var flip := false
	var active := true
	var t := 0.0

	func setup(d: Dictionary) -> void:
		def = d
		cid = str(d.get("id", ""))
		frames = Art.battler(str(d.get("battler", cid)))
		rect = Rect2i(int(d.get("x", 0)), int(d.get("y", 0)), maxi(1, int(d.get("w", 1))), maxi(1, int(d.get("h", 1))))
		sc = float(d.get("scale", 0.5)) / Art.battler_res(str(d.get("battler", cid)))
		flip = str(d.get("facing", "right")) == "left"
		position = Vector2(rect.position.x * TS + rect.size.x * TS * 0.5, (rect.position.y + rect.size.y) * TS)
		t = randf() * 3.0

	func covers(cell: Vector2i) -> bool:
		return rect.has_point(cell)

	func script_id() -> Variant:
		return def.get("script", "")

	func _process(delta: float) -> void:
		t += delta
		if visible:
			queue_redraw()

	func _draw() -> void:
		var hw := rect.size.x * TS * 0.5
		if def.get("nest", false):
			_draw_nest(hw)
		elif def.get("den", false):
			_draw_den(hw)
		draw_rect(Rect2(-hw + 2, -3, hw * 2 - 4, 3), Color(0, 0, 0, 0.3))
		draw_rect(Rect2(-hw + 5, -4, hw * 2 - 10, 1), Color(0, 0, 0, 0.18))
		if frames == null or not frames.has_animation("idle"):
			return
		var n := frames.get_frame_count("idle")
		if n == 0:
			return
		var tex := frames.get_frame_texture("idle", int(t * 2.5) % n)
		if tex == null:
			return
		var sz := tex.get_size() * sc
		var bob := roundf(sin(t * 2.0) * 1.0)
		var origin := Vector2(-sz.x * 0.5, -sz.y + 2.0 + bob).round()
		if flip:
			draw_set_transform(Vector2(origin.x + sz.x, origin.y), 0.0, Vector2(-sc, sc))
		else:
			draw_set_transform(origin, 0.0, Vector2(sc, sc))
		draw_texture(tex, Vector2.ZERO)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		var k := 0.5 + 0.5 * sin(t * 3.0)
		var y := -sz.y - 6.0 - roundf(k * 2.0)
		PixelGlyph.draw_glyph(self, "!", Vector2(-3, y - 1), 1.0, UiKit.OUTLINE)
		PixelGlyph.draw_glyph(self, "!", Vector2(-1, y + 1), 1.0, UiKit.OUTLINE)
		PixelGlyph.draw_glyph(self, "!", Vector2(-2, y), 1.0, Color("#ff7050").lerp(Color("#ffd24a"), k))

	func _draw_nest(hw: float) -> void:
		var w := hw * 2 + 14
		var base := Rect2(-w * 0.5, -7, w, 9)
		draw_rect(base.grow(1), Color("#2a1a10"))
		draw_rect(base, Color("#6a4a2e"))
		for i in int(w / 3):
			var x := base.position.x + i * 3 + (i % 2)
			var yy := base.position.y + float((i * 5) % 6)
			draw_rect(Rect2(x, yy, 4, 1), Color("#8a6a42") if i % 3 else Color("#3e2a18"))
		draw_rect(Rect2(-w * 0.5 + 3, -5, 3, 2), Color("#e8e0d0"))
		draw_rect(Rect2(w * 0.5 - 8, -3, 4, 1), Color("#e8e0d0"))

	func _draw_den(hw: float) -> void:
		var w := hw * 2 + 10
		var r := Rect2(-w * 0.5, -22, w, 22)
		draw_rect(r.grow(1), Color("#1a2230"))
		draw_rect(r, Color("#3a4658"))
		draw_rect(Rect2(r.position.x + 5, r.position.y + 6, w - 10, 16), Color("#0e121a"))
		draw_rect(Rect2(r.position.x + 2, r.position.y, w - 4, 3), Color("#e8f0fa"))


class DecalLayer extends Node2D:
	var world: Node
	var list: Array = []
	var t := 0.0

	func _process(delta: float) -> void:
		t += delta
		if int(t * 4.0) != int((t - delta) * 4.0):
			queue_redraw()

	func _draw() -> void:
		for d in list:
			if not d is Dictionary or not ScriptRunner.eval_cond(d.get("cond")):
				continue
			var cells = d.get("cells", [])
			if not cells is Array:
				continue
			var kind := str(d.get("kind", "feather"))
			var i := 0
			for c in cells:
				if not c is Array or c.size() < 2:
					continue
				var cell := Vector2i(int(c[0]), int(c[1]))
				var o := Vector2(cell * TS)
				var h := absi(hash(str(cell)))
				if kind == "tracks":
					_paw(o + Vector2(3 + h % 3, 4), str(d.get("dir", "left")))
					_paw(o + Vector2(9 + h % 3, 10), str(d.get("dir", "left")))
				else:
					_feather(o + Vector2(3 + h % 6, 4 + (h / 7) % 6), h % 2 == 0, i)
				i += 1

	func _feather(p: Vector2, tilt: bool, i: int) -> void:
		var dark := Color("#141418")
		var grey := Color("#5a5a66")
		var hi := Color("#9a9aa8")
		var dx := 1.0 if tilt else -1.0
		for k in 7:
			var q := (p + Vector2(dx * k * 0.6, k)).round()
			draw_rect(Rect2(q + Vector2(-1, 0), Vector2(3, 1)), Color(0, 0, 0, 0.35))
			draw_rect(Rect2(q, Vector2(2 if k > 1 and k < 6 else 1, 1)), dark if k % 3 else grey)
		draw_rect(Rect2((p + Vector2(dx * 1.2, 2)).round(), Vector2(1, 3)), grey)
		draw_rect(Rect2((p + Vector2(dx * 4.2, 7)).round(), Vector2(1, 1)), hi)
		var glint := fmod(t * 0.7 + i * 0.37, 2.0)
		if glint < 0.25:
			draw_rect(Rect2((p + Vector2(dx * 1.8, 3)).round(), Vector2(1, 1)), Color(1, 1, 1, 0.9))

	func _paw(p: Vector2, dir: String) -> void:
		var col := Color("#7a8aa8")
		var deep := Color("#5a6a88")
		var toes := [Vector2(-2, -2), Vector2(0, -3), Vector2(2, -2)]
		if dir == "left":
			toes = [Vector2(-2, -2), Vector2(-3, 0), Vector2(-2, 2)]
		elif dir == "right":
			toes = [Vector2(2, -2), Vector2(3, 0), Vector2(2, 2)]
		elif dir == "down":
			toes = [Vector2(-2, 2), Vector2(0, 3), Vector2(2, 2)]
		draw_rect(Rect2(p - Vector2(1, 1), Vector2(3, 3)), deep)
		draw_rect(Rect2(p - Vector2(1, 1), Vector2(2, 2)), col)
		for to in toes:
			draw_rect(Rect2(p + to, Vector2(1, 1)), deep)
