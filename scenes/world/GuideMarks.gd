class_name GuideMarks
extends RefCounted

const TS := WorldInfo.TS
const U := TS / 16
const HD := 0.5
const K := float(U) / HD


static func build(world: Node) -> void:
	world.creatures.clear()
	if world.decals != null and is_instance_valid(world.decals):
		world.decals.get_parent().remove_child(world.decals)
		world.decals.queue_free()
	world.decals = DecalLayer.new()
	world.decals.name = "Decals"
	world.decals.scale = Vector2(HD, HD)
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
		scale = Vector2(HD, HD)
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
		var hw := rect.size.x * TS * 0.5 / HD
		if def.get("nest", false):
			_draw_nest(hw)
		elif def.get("den", false):
			_draw_den(hw)
		_ellipse(Vector2(0, -6), hw * 0.62, 9.0, Color(0.06, 0.03, 0.12, 0.32))
		_ellipse(Vector2(0, -6), hw * 0.42, 6.0, Color(0.06, 0.03, 0.12, 0.2))
		if frames == null or not frames.has_animation("idle"):
			return
		var n := frames.get_frame_count("idle")
		if n == 0:
			return
		var tex := frames.get_frame_texture("idle", int(t * 2.5) % n)
		if tex == null:
			return
		var s2 := sc * K
		var sz := tex.get_size() * s2
		var bob := roundf(sin(t * 2.0) * 3.0)
		var origin := Vector2(-sz.x * 0.5, -sz.y + 8.0 + bob).round()
		if flip:
			draw_set_transform(Vector2(origin.x + sz.x, origin.y), 0.0, Vector2(-s2, s2))
		else:
			draw_set_transform(origin, 0.0, Vector2(s2, s2))
		draw_texture(tex, Vector2.ZERO)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		_bubble(Vector2(0, -sz.y - 26.0 - roundf((0.5 + 0.5 * sin(t * 3.0)) * 6.0)))

	func _ellipse(c: Vector2, rx: float, ry: float, col: Color) -> void:
		draw_set_transform(c, 0.0, Vector2(1.0, ry / maxf(1.0, rx)))
		draw_circle(Vector2.ZERO, rx, col)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	func _bubble(p: Vector2) -> void:
		var k := 0.5 + 0.5 * sin(t * 3.0)
		var ink := Color("#22151e")
		var r := Rect2(p + Vector2(-13, -20), Vector2(26, 28))
		draw_rect(r.grow(2), ink)
		draw_rect(Rect2(r.position + Vector2(-2, 2), Vector2(r.size.x + 4, r.size.y - 4)), ink)
		draw_rect(r, Color("#f4ecd8"))
		draw_rect(Rect2(r.position, Vector2(r.size.x, 3)), Color("#fffaf0"))
		draw_rect(Rect2(r.position + Vector2(0, r.size.y - 3), Vector2(r.size.x, 3)), Color("#d8c8a8"))
		draw_colored_polygon(PackedVector2Array([p + Vector2(-5, 8), p + Vector2(5, 8), p + Vector2(0, 16)]), ink)
		draw_colored_polygon(PackedVector2Array([p + Vector2(-3, 7), p + Vector2(3, 7), p + Vector2(0, 12)]), Color("#d8c8a8"))
		var col := Color("#d8402e").lerp(Color("#f0a020"), k)
		draw_rect(Rect2(p + Vector2(-3, -15), Vector2(6, 13)), col)
		draw_rect(Rect2(p + Vector2(-3, -15), Vector2(2, 13)), col.lightened(0.3))
		draw_rect(Rect2(p + Vector2(-3, 1), Vector2(6, 5)), col)

	func _draw_nest(hw: float) -> void:
		var w := hw * 2 + 40
		var c := Vector2(0, -14)
		_ellipse(c + Vector2(0, 6), w * 0.5 + 4, 16.0, Color("#22140c"))
		_ellipse(c + Vector2(0, 4), w * 0.5, 13.0, Color("#5a3c22"))
		_ellipse(c + Vector2(0, 1), w * 0.5 - 8, 8.0, Color("#2e1e12"))
		var cols := [Color("#8a6a42"), Color("#6a4a2e"), Color("#a8885a"), Color("#3e2a18")]
		for i in int(w / 5):
			var x := -w * 0.5 + 4 + i * 5 + (i % 2) * 2
			var yy := c.y + 6 + float((i * 7) % 9) - 4
			draw_line(Vector2(x, yy), Vector2(x + 10, yy - 3 + (i % 3)), cols[i % 4], 2.0)
		for e in [[-10.0, -2.0], [2.0, -4.0], [12.0, -1.0]]:
			var ep := c + Vector2(e[0], e[1])
			_ellipse(ep + Vector2(0, 1), 6.0, 7.0, Color("#3a3028"))
			_ellipse(ep, 5.0, 6.0, Color("#e8e0d0"))
			draw_rect(Rect2(ep + Vector2(-3, -4), Vector2(2, 2)), Color("#fffaf0"))
			draw_rect(Rect2(ep + Vector2(1, 0), Vector2(2, 1)), Color("#a89c88"))

	func _draw_den(hw: float) -> void:
		var w := hw * 2 + 36
		var c := Vector2(0, -4)
		var pts := PackedVector2Array()
		for i in 17:
			var a := PI + PI * float(i) / 16.0
			pts.append(c + Vector2(cos(a) * w * 0.5, sin(a) * 70.0))
		draw_colored_polygon(pts, Color("#1a2230"))
		var pts2 := PackedVector2Array()
		for i in 17:
			var a := PI + PI * float(i) / 16.0
			pts2.append(c + Vector2(cos(a) * (w * 0.5 - 3), sin(a) * 67.0))
		draw_colored_polygon(pts2, Color("#5a6a80"))
		var pts3 := PackedVector2Array()
		for i in 17:
			var a := PI + PI * float(i) / 16.0
			pts3.append(c + Vector2(cos(a) * (w * 0.5 - 3) - 4, sin(a) * 62.0 - 2))
		draw_colored_polygon(pts3, Color("#76869c"))
		var cap := PackedVector2Array()
		for i in 13:
			var a := PI * 1.15 + PI * 0.7 * float(i) / 12.0
			cap.append(c + Vector2(cos(a) * (w * 0.5 - 2), sin(a) * 68.0))
		for i in 13:
			var a := PI * 1.85 - PI * 0.7 * float(i) / 12.0
			cap.append(c + Vector2(cos(a) * (w * 0.42), sin(a) * 54.0 + 6.0 + (i % 3) * 2.0))
		draw_colored_polygon(cap, Color("#eef4fa"))
		var hole := PackedVector2Array()
		for i in 13:
			var a := PI + PI * float(i) / 12.0
			hole.append(c + Vector2(cos(a) * w * 0.26, sin(a) * 36.0))
		draw_colored_polygon(hole, Color("#0a0e16"))
		draw_rect(Rect2(c + Vector2(-w * 0.26, -2), Vector2(w * 0.52, 2)), Color("#2a3444"))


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
				var o := Vector2(cell) * (TS / HD)
				var h := absi(hash(str(cell)))
				if kind == "tracks":
					_paw(o + Vector2(14 + h % 10, 18), str(d.get("dir", "left")))
					_paw(o + Vector2(38 + h % 10, 42), str(d.get("dir", "left")))
				else:
					_feather(o + Vector2(14 + h % 20, 14 + (h / 7) % 20), h % 2 == 0, i)
				i += 1

	func _feather(p: Vector2, tilt: bool, i: int) -> void:
		var ink := Color("#141418")
		var dark := Color("#2a2a34")
		var mid := Color("#4a4a58")
		var hi := Color("#8a8a9c")
		var dx := 1.0 if tilt else -1.0
		var tip := p + Vector2(dx * 14, 26)
		draw_line(p + Vector2(2, 3), tip + Vector2(2, 3), Color(0, 0, 0, 0.25), 7.0)
		for k in 13:
			var f := float(k) / 12.0
			var q := p.lerp(tip, f)
			var wd := sin(f * PI) * 5.0 + 1.0
			var side := Vector2(1, -dx * 0.5).normalized()
			draw_line(q - side * (wd + 1.0), q + side * (wd + 1.0), ink, 3.0)
		for k in 13:
			var f := float(k) / 12.0
			var q := p.lerp(tip, f)
			var wd := sin(f * PI) * 5.0
			var side := Vector2(1, -dx * 0.5).normalized()
			draw_line(q - side * wd, q, dark if k % 3 else mid, 2.0)
			draw_line(q, q + side * wd, mid if k % 3 else hi, 2.0)
		draw_line(p, tip + Vector2(dx * 2, 4), Color("#b8b8c4"), 1.0)
		var glint := fmod(t * 0.7 + i * 0.37, 2.0)
		if glint < 0.25:
			draw_rect(Rect2((p.lerp(tip, 0.3) + Vector2(-1, -1)).round(), Vector2(3, 3)), Color(1, 1, 1, 0.9))

	func _oval(c: Vector2, rx: float, ry: float, col: Color) -> void:
		draw_set_transform(c, 0.0, Vector2(1.0, ry / maxf(1.0, rx)))
		draw_circle(Vector2.ZERO, rx, col)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	func _paw(p: Vector2, dir: String) -> void:
		var rim := Color(0.24, 0.3, 0.44, 0.55)
		var deep := Color(0.35, 0.42, 0.58, 0.7)
		var toes := [Vector2(-7, -8), Vector2(0, -11), Vector2(7, -8)]
		if dir == "left":
			toes = [Vector2(-8, -7), Vector2(-11, 0), Vector2(-8, 7)]
		elif dir == "right":
			toes = [Vector2(8, -7), Vector2(11, 0), Vector2(8, 7)]
		elif dir == "down":
			toes = [Vector2(-7, 8), Vector2(0, 11), Vector2(7, 8)]
		_oval(p, 6.0, 5.0, rim)
		_oval(p + Vector2(0.5, 0.5), 4.5, 3.5, deep)
		for to in toes:
			_oval(p + to, 3.0, 3.0, rim)
			_oval(p + to + Vector2(0.5, 0.5), 2.0, 2.0, deep)
