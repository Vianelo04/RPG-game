class_name Minimap
extends Control

const VIEW := Vector2i(120, 76)
const PX := 2

static var _tile_colors: Dictionary = {}

var world: Node
var tex: ImageTexture
var map_size := Vector2i.ZERO
var t := 0.0
var exit_cell := Vector2i(-1, -1)
var target_cell := Vector2i(-1, -1)
var region := Rect2i()
var redraw_t := 0.0


func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	custom_minimum_size = Vector2(VIEW) + Vector2(6, 6)
	size = custom_minimum_size


static func tile_color(tileset: String, nm: String) -> Color:
	var key := tileset + "|" + nm
	if _tile_colors.has(key):
		return _tile_colors[key]
	var col := Color(0.3, 0.4, 0.3)
	var at := Art.tile(tileset, nm, 0)
	var atl := at as AtlasTexture
	if atl != null and atl.atlas != null:
		var img: Image = atl.atlas.get_image()
		if img != null:
			if img.is_compressed():
				img.decompress()
			var r := Rect2i(atl.region)
			var acc := Vector3.ZERO
			var n := 0
			for y in range(r.position.y, r.end.y, 2):
				for x in range(r.position.x, r.end.x, 2):
					var c: Color = img.get_pixel(x, y)
					if c.a > 0.5:
						acc += Vector3(c.r, c.g, c.b)
						n += 1
			if n > 0:
				acc /= n
				col = Color(acc.x, acc.y, acc.z)
	_tile_colors[key] = col
	return col


func build() -> void:
	if world == null:
		return
	var w: int = world.w
	var h: int = world.h
	map_size = Vector2i(w, h)
	var img := Image.create(maxi(1, w * PX), maxi(1, h * PX), false, Image.FORMAT_RGBA8)
	var bg := Color.from_string(str(world.def.get("bg", "#101018")), Color("#101018")).darkened(0.3)
	img.fill(bg)
	var walls: bool = ["interior", "ruins", "castle"].has(world.tileset)
	var ground_col := tile_color(world.artset, world.ground)
	for y in h:
		for x in w:
			var nm: String = world.tiles[y][x]
			var c := tile_color(world.artset, nm)
			if nm == "wall" and walls:
				var role: String = world.wall_role(Vector2i(x, y))
				if role == "void":
					continue
				c = c.darkened(0.45) if role == "cap" else c.darkened(0.2)
			elif world.solid[y][x]:
				if nm == "tree" or nm == "rock" or nm == "lamp" or nm == "fence" or nm == "sign":
					c = ground_col.lerp(c, 0.55).darkened(0.35)
				else:
					c = c.darkened(0.15)
			else:
				c = c.lightened(0.08)
			if nm == "path" or nm == "bridge" or nm == "door" or nm == "stairs":
				c = c.lightened(0.18)
			img.fill_rect(Rect2i(x * PX, y * PX, PX, PX), c)
	tex = ImageTexture.create_from_image(img)
	_update_targets()
	queue_redraw()


func _update_targets() -> void:
	exit_cell = Vector2i(-1, -1)
	target_cell = Vector2i(-1, -1)
	region = Rect2i()
	if world == null:
		return
	var om := WorldInfo.objective_map()
	var npc := WorldInfo.objective_npc()
	var mk := WorldInfo.objective_marker()
	if not mk.is_empty() and str(mk["map"]) == world.map_id:
		region = WorldInfo.marker_rect(mk)
	if npc != "" and om == world.map_id and region.size == Vector2i.ZERO:
		for n in world.npcs:
			if (n.id == npc or n.char_id == npc) and not n.cloaked:
				target_cell = n.cell
	if om != "" and om != world.map_id:
		var wp := WorldInfo.next_warp_toward(world.map_id, om)
		if not wp.is_empty():
			exit_cell = Vector2i(int(wp.get("x", 0)), int(wp.get("y", 0)))


func refresh() -> void:
	_update_targets()
	queue_redraw()


func _process(delta: float) -> void:
	t += delta
	redraw_t -= delta
	if redraw_t <= 0.0 and visible:
		redraw_t = 0.08
		if world and world.hero and str(world.tileset) != "interior" and Tutorial.seen("move") and not Tutorial.seen("minimap") and not Game.input_blocked():
			Tutorial.trigger("minimap")
		elif world and world.hero and Tutorial.seen("minimap") and not Tutorial.seen("quest_track") and not Game.input_blocked() and not ScriptRunner.is_busy() and Quests.trackable().size() >= 2:
			Tutorial.trigger("quest_track")
		if world and world.hero and region.size == Vector2i.ZERO and target_cell.x >= 0:
			for n in world.npcs:
				if (WorldInfo.objective_npc() != "") and (n.id == WorldInfo.objective_npc() or n.char_id == WorldInfo.objective_npc()) and not n.cloaked:
					target_cell = n.cell
		queue_redraw()


func _draw() -> void:
	var outer := Rect2(Vector2.ZERO, size)
	draw_rect(outer.grow(1), UiKit.OUTLINE)
	draw_rect(outer, Color(UiKit.NAVY_DARK.r, UiKit.NAVY_DARK.g, UiKit.NAVY_DARK.b, 0.9))
	draw_rect(outer, UiKit.GOLD, false, 1.0)
	if tex == null or world == null or world.hero == null:
		return
	var inner := Rect2(Vector2(3, 3), Vector2(VIEW))
	var hero_px: Vector2 = world.hero.px() / float(WorldInfo.TS) * PX + Vector2(PX, PX) * 0.5
	var full := Vector2(map_size * PX)
	var off := Vector2.ZERO
	for i in 2:
		if full[i] <= VIEW[i]:
			off[i] = (VIEW[i] - full[i]) * 0.5
		else:
			off[i] = clampf(VIEW[i] * 0.5 - hero_px[i], VIEW[i] - full[i], 0.0)
	off = off.round()
	var src := Rect2(-off, Vector2(VIEW)).intersection(Rect2(Vector2.ZERO, full))
	if src.size.x > 0 and src.size.y > 0:
		draw_texture_rect_region(tex, Rect2(inner.position + src.position + off, src.size), src)
	var blink := fmod(t, 0.8) < 0.5
	var origin := inner.position + off
	for wp in world.def.get("warps", []):
		var c := Vector2(int(wp.get("x", 0)), int(wp.get("y", 0))) * PX
		_dot(inner, origin + c, Vector2(PX, PX), Color("#e8c060"))
	if world.waystone.x >= 0:
		_dot(inner, origin + Vector2(world.waystone) * PX - Vector2(1, 1), Vector2(4, 4), Color("#5ff0e0"))
	for ch in world.chests:
		if not ch.get("opened", false):
			_dot(inner, origin + Vector2(int(ch["x"]), int(ch["y"])) * PX, Vector2(PX, PX), Color("#ffcf40"))
	for n in world.npcs:
		if n.cloaked:
			continue
		_dot(inner, origin + Vector2(n.cell) * PX, Vector2(PX, PX), Color("#e8eef8"))
	if region.size != Vector2i.ZERO:
		_draw_region(inner, origin)
	if target_cell.x >= 0:
		var tc := origin + Vector2(target_cell) * PX
		if blink:
			_dot(inner, tc - Vector2(1, 1), Vector2(4, 4), UiKit.GOLD)
		_dot(inner, tc, Vector2(PX, PX), Color("#ff5a3a"))
	if exit_cell.x >= 0:
		var ec := origin + Vector2(exit_cell) * PX + Vector2(1, 1)
		var cl := Vector2(clampf(ec.x, inner.position.x + 3, inner.end.x - 3), clampf(ec.y, inner.position.y + 3, inner.end.y - 3))
		if not inner.grow(-2).has_point(ec):
			_edge_arrow(inner, ec, UiKit.GOLD)
		elif blink:
			draw_rect(Rect2(cl - Vector2(3, 3), Vector2(6, 6)), UiKit.OUTLINE)
			draw_rect(Rect2(cl - Vector2(2, 2), Vector2(4, 4)), UiKit.GOLD)
	var hp := origin + hero_px
	draw_rect(Rect2(hp - Vector2(2, 2), Vector2(5, 5)), UiKit.OUTLINE)
	draw_rect(Rect2(hp - Vector2(1, 1), Vector2(3, 3)), Color("#ff4a4a") if blink else Color.WHITE)
	var d: Vector2i = WorldActor.DIRS.get(world.hero.dir, Vector2i(0, 1))
	draw_rect(Rect2(hp + Vector2(d) * 2.0, Vector2(1, 1)), Color.WHITE)


func _dot(inner: Rect2, p: Vector2, s: Vector2, c: Color) -> void:
	var r := Rect2(p, s)
	if inner.encloses(r):
		draw_rect(r, c)


func pulse_alpha() -> float:
	return 0.5 + 0.5 * sin(t * 4.0)


func _draw_region(inner: Rect2, origin: Vector2) -> void:
	var r := Rect2(origin + Vector2(region.position) * PX, Vector2(region.size) * PX)
	var k := pulse_alpha()
	var grow := roundf(k * 2.0)
	var vis := r.grow(grow).intersection(inner)
	if vis.size.x > 0 and vis.size.y > 0:
		draw_rect(vis, Color(1.0, 0.82, 0.25, 0.16 + 0.22 * k))
		var outline := r.grow(grow)
		for e in [Rect2(outline.position, Vector2(outline.size.x, 1)), Rect2(Vector2(outline.position.x, outline.end.y - 1), Vector2(outline.size.x, 1)), Rect2(outline.position, Vector2(1, outline.size.y)), Rect2(Vector2(outline.end.x - 1, outline.position.y), Vector2(1, outline.size.y))]:
			var cut: Rect2 = e.intersection(inner)
			if cut.size.x > 0 and cut.size.y > 0:
				draw_rect(cut, Color(1.0, 0.9, 0.4, 0.55 + 0.45 * k))
	var c := r.get_center()
	if not inner.grow(-2).has_point(c) and not inner.intersects(r):
		_edge_arrow(inner, c, Color(1.0, 0.85, 0.3))


func _edge_arrow(inner: Rect2, target: Vector2, col: Color) -> void:
	var center := inner.get_center()
	var d := target - center
	if d.length() < 0.5:
		return
	var box := inner.grow(-5)
	var s := INF
	if absf(d.x) > 0.001:
		s = minf(s, (box.size.x * 0.5) / absf(d.x))
	if absf(d.y) > 0.001:
		s = minf(s, (box.size.y * 0.5) / absf(d.y))
	var p := (center + d * minf(s, 1.0)).round()
	var n := d.normalized()
	var side := Vector2(-n.y, n.x)
	var bob := roundf(pulse_alpha() * 1.5)
	var tip := p + n * (3.0 + bob)
	var pts := PackedVector2Array([tip, p - n * 2.0 + side * 3.5, p - n * 2.0 - side * 3.5])
	var o := PackedVector2Array([tip + n * 1.5, p - n * 3.0 + side * 5.0, p - n * 3.0 - side * 5.0])
	draw_colored_polygon(o, UiKit.OUTLINE)
	draw_colored_polygon(pts, col)
