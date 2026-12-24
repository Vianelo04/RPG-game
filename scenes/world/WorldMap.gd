extends Control

signal finished

const MAP_RECT := Rect2(12, 36, 448, 292)
const PX := 2
const SIZE := Vector2i(224, 146)
const BIOME := {
	"grass": [Color("#4f8f3c"), Color("#3f7a32")],
	"town": [Color("#5c9c48"), Color("#4c863c")],
	"forest": [Color("#2f6a36"), Color("#24562c")],
	"cave": [Color("#7d6c5a"), Color("#66574a")],
	"snow": [Color("#e4ecf6"), Color("#b8c8e0")],
	"desert": [Color("#d8b870"), Color("#c09c58")],
	"castle": [Color("#8a4e44"), Color("#723c36")],
	"ruins": [Color("#7e70a8"), Color("#665a90")],
	"void": [Color("#40305a"), Color("#30244a")],
}
const SEA_DEEP := Color("#1c3664")
const SEA := Color("#27508a")
const SHALLOW := Color("#3d72b0")
const COAST := Color("#e8d8a0")
const FOG := Color("#1a1f33")

static var _base: Image
static var _owner: PackedInt32Array

var travel := false
var params: Dictionary = {}
var tex: ImageTexture
var nodes: Array = []
var sel := 0
var selectable: Array = []
var t := 0.0
var armed := 0
var m_released := false
var map_ctl: Control
var info_box: VBoxContainer
var title_label: Label
var hero_tex: Texture2D
var obj_map := ""
var cur_map := ""


func setup(p: Dictionary) -> void:
	params = p
	if p.get("travel", false):
		travel = true


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_STOP
	armed = Engine.get_process_frames() + 1
	m_released = not Input.is_physical_key_pressed(KEY_M)
	cur_map = WorldInfo.parent_map(str(Game.state.get("map", "")))
	obj_map = WorldInfo.parent_map(WorldInfo.objective_map())
	hero_tex = Art.walk_frame_small(str(Game.state.get("hero", "aren")), "down")
	var bg := ColorRect.new()
	bg.color = Color(0.02, 0.03, 0.08, 0.94)
	UiKit.full_rect(bg)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)
	var head := UiKit.hbox(8)
	head.position = Vector2(14, 8)
	head.add_child(UiKit.icon_rect("waystone" if travel else "map", 16))
	title_label = UiKit.label(I18n.t("ft_title") if travel else I18n.t("worldmap_title"), UiKit.FONT_SIZE, UiKit.GOLD)
	head.add_child(title_label)
	add_child(head)
	var hint := UiKit.label(I18n.t("ft_hint") if travel else I18n.t("worldmap_hint"), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	hint.position = Vector2(300, 8)
	hint.size = Vector2(326, 18)
	add_child(hint)
	add_child(_sep(Vector2(12, 28), 616))
	map_ctl = Control.new()
	map_ctl.position = MAP_RECT.position
	map_ctl.size = MAP_RECT.size
	map_ctl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	map_ctl.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	map_ctl.draw.connect(_draw_map)
	add_child(map_ctl)
	var side := UiKit.panel_at(Rect2(470, 36, 158, 292), 0.9)
	add_child(side)
	info_box = UiKit.vbox(2)
	side.add_child(info_box)
	_build_nodes()
	_make_texture()
	_rebuild_info()
	modulate.a = 0.0
	create_tween().tween_property(self, "modulate:a", 1.0, 0.15)
	if not travel:
		Tutorial.trigger.call_deferred("worldmap")


func _sep(p: Vector2, wd: float) -> ColorRect:
	var r := ColorRect.new()
	r.color = UiKit.GOLD_DIM
	r.position = p
	r.size = Vector2(wd, 1)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r


func _build_nodes() -> void:
	nodes.clear()
	for id in WorldInfo.region_maps():
		var p := WorldInfo.layout_pos(id)
		var d: Dictionary = Db.map(id)
		nodes.append({
			"id": id,
			"pos": Vector2(p.x * SIZE.x, p.y * SIZE.y).round(),
			"type": str(d.get("type", "route")),
			"tileset": str(d.get("tileset", "grass")),
			"visited": WorldInfo.visited(id),
		})
	selectable.clear()
	if travel:
		var pts := WorldInfo.ft_points()
		for n in nodes:
			if pts.has(n["id"]) and Db.map(n["id"]).get("fastTravel", false):
				selectable.append(n)
	else:
		for n in nodes:
			if n["visited"]:
				selectable.append(n)
	sel = 0
	for i in selectable.size():
		if selectable[i]["id"] == cur_map:
			sel = i


static func _seg_dist(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab := b - a
	var l := ab.length_squared()
	if l <= 0.0001:
		return p.distance_to(a)
	var k := clampf((p - a).dot(ab) / l, 0.0, 1.0)
	return p.distance_to(a + ab * k)


func _ensure_base() -> void:
	if _base != null:
		return
	var noise := FastNoiseLite.new()
	noise.seed = 7
	noise.frequency = 0.045
	noise.fractal_octaves = 3
	var segs := []
	var pos := {}
	for n in nodes:
		pos[n["id"]] = n["pos"]
	for l in WorldInfo.region_links():
		if pos.has(l[0]) and pos.has(l[1]):
			segs.append([pos[l[0]], pos[l[1]]])
	var land := PackedByteArray()
	land.resize(SIZE.x * SIZE.y)
	_owner = PackedInt32Array()
	_owner.resize(SIZE.x * SIZE.y)
	for y in SIZE.y:
		for x in SIZE.x:
			var p := Vector2(x, y)
			var nz := noise.get_noise_2d(x, y)
			var best := 1e9
			var bi := 0
			for i in nodes.size():
				var dd: float = p.distance_to(nodes[i]["pos"])
				if dd < best:
					best = dd
					bi = i
			var sd := 1e9
			for s in segs:
				sd = minf(sd, _seg_dist(p, s[0], s[1]))
			var r := minf(best - 20.0, sd - 13.0) - nz * 14.0
			var edge := minf(minf(x, SIZE.x - 1 - x), minf(y, SIZE.y - 1 - y))
			if edge < 4:
				r = 99.0
			land[y * SIZE.x + x] = 1 if r < 0.0 else 0
			_owner[y * SIZE.x + x] = bi
	_base = Image.create(SIZE.x, SIZE.y, false, Image.FORMAT_RGBA8)
	for y in SIZE.y:
		for x in SIZE.x:
			var i := y * SIZE.x + x
			var c: Color
			if land[i] == 1:
				var coast := false
				for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					var q: Vector2i = Vector2i(x, y) + o
					if q.x < 0 or q.y < 0 or q.x >= SIZE.x or q.y >= SIZE.y or land[q.y * SIZE.x + q.x] == 0:
						coast = true
				var ts: String = nodes[_owner[i]]["tileset"] if not nodes.is_empty() else "grass"
				var pal: Array = BIOME.get(ts, BIOME["grass"])
				var nz2 := noise.get_noise_2d(x * 3.0, y * 3.0)
				c = pal[1] if (nz2 > 0.15 or (nz2 > -0.05 and (x + y) % 2 == 0)) else pal[0]
				if coast:
					c = COAST
			else:
				var near := false
				var far := true
				for oy in range(-3, 4):
					for ox in range(-3, 4):
						var q2 := Vector2i(x + ox, y + oy)
						if q2.x >= 0 and q2.y >= 0 and q2.x < SIZE.x and q2.y < SIZE.y and land[q2.y * SIZE.x + q2.x] == 1:
							far = false
							if absi(ox) <= 1 and absi(oy) <= 1:
								near = true
				c = SHALLOW if near else (SEA if not far else SEA_DEEP)
				if (x * 3 + y * 7) % 23 == 0 and far:
					c = SEA
				if (x + (y / 3) * 5) % 17 == 0 and y % 3 == 0 and not near:
					c = c.lightened(0.15)
			_base.set_pixel(x, y, c)


func _make_texture() -> void:
	_ensure_base()
	var img := _base.duplicate() as Image
	for y in SIZE.y:
		for x in SIZE.x:
			var i := y * SIZE.x + x
			var n: Dictionary = nodes[_owner[i]] if not nodes.is_empty() else {}
			if n.is_empty() or n["visited"]:
				continue
			var c := img.get_pixel(x, y)
			if c == SEA_DEEP or c == SEA:
				continue
			var k := 0.72 if (x + y) % 2 == 0 else 0.6
			img.set_pixel(x, y, c.lerp(FOG, k))
	tex = ImageTexture.create_from_image(img)
	map_ctl.queue_redraw()


func _rebuild_info() -> void:
	UiKit.clear(info_box)
	var info_w := 142.0
	if travel:
		info_box.add_child(UiKit.label(I18n.t("ft_choose"), UiKit.FONT_SIZE, UiKit.GOLD))
		info_box.add_child(UiKit.separator())
		if selectable.is_empty():
			var e := UiKit.label(I18n.t("ft_no_points"), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
			e.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			e.custom_minimum_size = Vector2(info_w, 0)
			info_box.add_child(e)
		for i in selectable.size():
			var n: Dictionary = selectable[i]
			var row := UiKit.text_row(WorldInfo.ft_name(n["id"]), i == sel, UiKit.TEXT if n["id"] != cur_map else UiKit.TEXT_DIM)
			row.custom_minimum_size = Vector2(info_w, 20)
			info_box.add_child(row)
		info_box.add_child(UiKit.spacer(6))
		if not selectable.is_empty():
			var cur: Dictionary = selectable[sel]
			var st := I18n.t("ft_current") if cur["id"] == cur_map else I18n.t("ft_confirm", {"name": WorldInfo.ft_name(cur["id"])})
			var l := UiKit.label(st, UiKit.FONT_SIZE, UiKit.TEXT_DIM)
			l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			l.custom_minimum_size = Vector2(info_w, 0)
			info_box.add_child(l)
		return
	info_box.add_child(UiKit.label(I18n.t("worldmap_location"), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	var here := Db.map_name(str(Game.state.get("map", "")))
	var hl := UiKit.label(here, UiKit.FONT_SIZE, UiKit.GOLD)
	hl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	hl.custom_minimum_size = Vector2(info_w, 0)
	info_box.add_child(hl)
	if not selectable.is_empty() and selectable[sel]["id"] != cur_map:
		info_box.add_child(UiKit.spacer(2))
		info_box.add_child(UiKit.label(I18n.t("worldmap_selected"), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		var sl := UiKit.label(Db.map_name(selectable[sel]["id"]), UiKit.FONT_SIZE, UiKit.TEXT)
		sl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		sl.custom_minimum_size = Vector2(info_w, 0)
		info_box.add_child(sl)
	info_box.add_child(UiKit.spacer(4))
	info_box.add_child(UiKit.separator())
	info_box.add_child(UiKit.spacer(2))
	var otitle := WorldInfo.objective_title()
	var th := UiKit.label(otitle if otitle != "" else I18n.t("world_objective"), UiKit.FONT_SIZE, UiKit.GOLD)
	th.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	th.custom_minimum_size = Vector2(info_w, 0)
	th.max_lines_visible = 2
	info_box.add_child(th)
	var ot := WorldInfo.objective_text()
	var ol := UiKit.label(ot if ot != "" else I18n.t("world_no_objective"), UiKit.FONT_SIZE, UiKit.TEXT)
	ol.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ol.custom_minimum_size = Vector2(info_w, 0)
	ol.max_lines_visible = 6
	info_box.add_child(ol)
	var dest := WorldInfo.objective_dest()
	if dest != "":
		var dl := UiKit.label(I18n.t("guide_dest", {"map": dest}), UiKit.FONT_SIZE, UiKit.GOLD_DIM)
		dl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		dl.custom_minimum_size = Vector2(info_w, 0)
		info_box.add_child(dl)
	if Quests.trackable().size() > 1:
		var ql := UiKit.label(I18n.t("guide_cycle_hint"), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
		ql.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		ql.custom_minimum_size = Vector2(info_w, 0)
		info_box.add_child(ql)
	info_box.add_child(UiKit.spacer(4))
	info_box.add_child(UiKit.separator())
	info_box.add_child(UiKit.spacer(2))
	for row in [["you", I18n.t("ft_current")], ["way", I18n.t("waystones")], ["obj", I18n.t("guide_area")], ["fog", I18n.t("worldmap_unexplored")]]:
		var h := UiKit.hbox(6)
		var ic := LegendIcon.new()
		ic.kind = row[0]
		ic.map = self
		h.add_child(ic)
		h.add_child(UiKit.label(row[1], UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		info_box.add_child(h)


func _process(delta: float) -> void:
	t += delta / maxf(Engine.time_scale, 0.001)
	map_ctl.queue_redraw()
	if Engine.get_process_frames() <= armed or Game.top_overlay() != self or Tutorial.is_open():
		return
	var m := Input.is_physical_key_pressed(KEY_M)
	if not m:
		if not m_released:
			m_released = true
	elif m_released:
		m_released = false
		_close()
		return
	if Input.is_action_just_pressed("cancel") or Input.is_action_just_pressed("menu"):
		_close()
		return
	if not travel and InputMap.has_action("track_quest") and Input.is_action_just_pressed("track_quest"):
		cycle_tracked()
	if selectable.size() > 1:
		var d := 0
		if Input.is_action_just_pressed("move_down") or Input.is_action_just_pressed("move_right"):
			d = 1
		elif Input.is_action_just_pressed("move_up") or Input.is_action_just_pressed("move_left"):
			d = -1
		if d != 0:
			sel = posmod(sel + d, selectable.size())
			Sfx.play("cursor")
			_rebuild_info()
	if travel and Input.is_action_just_pressed("confirm") and not selectable.is_empty():
		var id: String = selectable[sel]["id"]
		if id == cur_map:
			Sfx.play("error")
			return
		Sfx.play("confirm")
		var world := get_tree().current_scene
		_close()
		if world and world.has_method("travel_to"):
			world.travel_to(id)


func cycle_tracked() -> void:
	if Quests.trackable().size() < 2:
		Sfx.play("error")
		return
	Quests.cycle(1)
	Sfx.play("cursor")
	obj_map = WorldInfo.parent_map(WorldInfo.objective_map())
	_rebuild_info()
	var world := get_tree().current_scene
	if world and world.has_method("refresh_state"):
		world.refresh_state()


func region_center(on: Dictionary) -> Vector2:
	var center: Vector2 = on["pos"] * PX
	var mk := WorldInfo.objective_marker()
	if mk.is_empty() or WorldInfo.parent_map(str(mk["map"])) != str(mk["map"]):
		return center
	var sz := WorldInfo.map_size(str(mk["map"]))
	var rc := Vector2(WorldInfo.marker_rect(mk).get_center())
	return (center + Vector2((rc.x / float(sz.x) - 0.5) * 30.0, (rc.y / float(sz.y) - 0.5) * 22.0)).round()


func _draw_region(c: CanvasItem, on: Dictionary) -> void:
	var rc := region_center(on)
	var k := 0.5 + 0.5 * sin(t * 4.0)
	var r := 11.0 + 3.0 * k
	c.draw_circle(rc, r, Color(1.0, 0.45, 0.12, 0.22 + 0.2 * k))
	c.draw_arc(rc, r + 1.0, 0, TAU, 28, UiKit.OUTLINE, 4.0)
	var segs := 16
	for i in segs:
		if i % 2 == 1:
			continue
		var a0 := TAU * float(i) / segs + t * 0.8
		c.draw_arc(rc, r + 1.0, a0, a0 + TAU / segs, 4, Color(1.0, 0.62, 0.2).lerp(Color("#ffe080"), k), 2.0)


func _close() -> void:
	Sfx.play("cancel")
	finished.emit()
	Game.pop_overlay(self)


func _node(id: String) -> Dictionary:
	for n in nodes:
		if n["id"] == id:
			return n
	return {}


func _draw_map() -> void:
	var c := map_ctl
	var r := Rect2(Vector2.ZERO, MAP_RECT.size)
	c.draw_rect(r.grow(2), UiKit.OUTLINE)
	c.draw_rect(r.grow(1), UiKit.GOLD)
	if tex:
		c.draw_texture_rect(tex, Rect2(Vector2.ZERO, Vector2(SIZE * PX)), false)
	for l in WorldInfo.region_links():
		var a := _node(l[0])
		var b := _node(l[1])
		if a.is_empty() or b.is_empty():
			continue
		var seen: bool = a["visited"] and b["visited"]
		var part: bool = a["visited"] or b["visited"]
		if not part:
			continue
		var pa: Vector2 = a["pos"] * PX
		var pb: Vector2 = b["pos"] * PX
		if not seen:
			if not a["visited"]:
				var tmp := pa
				pa = pb
				pb = tmp
			pb = pa.lerp(pb, 0.45)
		_dashed(c, pa, pb, Color("#f4e4b0") if seen else Color(0.75, 0.72, 0.62, 0.55), seen)
	for n in nodes:
		_draw_node(c, n)
	var on := _node(obj_map)
	if not on.is_empty():
		_draw_region(c, on)
		var p: Vector2 = on["pos"] * PX + Vector2(10, -22 - roundf(absf(sin(t * 3.0)) * 3.0))
		c.draw_rect(Rect2(p + Vector2(-1, -1), Vector2(10, 16)), UiKit.OUTLINE)
		c.draw_rect(Rect2(p, Vector2(8, 14)), UiKit.GOLD)
		PixelGlyph.draw_glyph(c, "!", p + Vector2(-1, 1), 2.0, Color("#3a2000"))
		c.draw_rect(Rect2(p + Vector2(3, 14), Vector2(2, 6)), UiKit.OUTLINE)
	var cn := _node(cur_map)
	if not cn.is_empty():
		var cp: Vector2 = cn["pos"] * PX
		var rr := 9.0 + 3.0 * sin(t * 4.0)
		c.draw_arc(cp, rr, 0, TAU, 20, Color(1, 0.35, 0.3, 0.9), 2.0)
		if hero_tex:
			var hs := hero_tex.get_size()
			c.draw_texture_rect(hero_tex, Rect2(cp + Vector2(-hs.x * 0.5 - (12.0 if obj_map == cur_map else 0.0), -hs.y - 10.0 - roundf(absf(sin(t * 4.0)) * 2.0)).round(), hs), false)
	if not selectable.is_empty():
		var sn: Dictionary = selectable[sel]
		var sp: Vector2 = sn["pos"] * PX
		var k := 13.0 + roundf(sin(t * 6.0))
		for corner in [Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1), Vector2(1, 1)]:
			var cc: Vector2 = sp + corner * k
			c.draw_rect(Rect2(cc - Vector2(2, 2) + Vector2(minf(0, corner.x * 4), 0), Vector2(6, 2)), UiKit.GOLD)
			c.draw_rect(Rect2(cc - Vector2(2, 2) + Vector2(0, minf(0, corner.y * 4)), Vector2(2, 6)), UiKit.GOLD)
	var f := UiKit.font()
	for n in nodes:
		var picked: bool = not selectable.is_empty() and selectable[sel]["id"] == n["id"]
		if not n["visited"] and not picked:
			continue
		var label: String = Db.map_name(n["id"]) if n["visited"] else I18n.t("ft_unknown")
		var tw := f.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x
		var lp: Vector2 = n["pos"] * PX + Vector2(-tw * 0.5, 26)
		lp.x = clampf(lp.x, 4, MAP_RECT.size.x - tw - 4)
		if lp.y > MAP_RECT.size.y - 4:
			lp.y = n["pos"].y * PX - 18
		var col := UiKit.TEXT if n["visited"] else UiKit.TEXT_DISABLED
		if not selectable.is_empty() and selectable[sel]["id"] == n["id"]:
			col = UiKit.GOLD
		c.draw_rect(Rect2(lp.round() + Vector2(-3, -13), Vector2(tw + 6, 17)), Color(0.03, 0.03, 0.08, 0.62))
		c.draw_string_outline(f, lp.round(), label, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE, 4, UiKit.OUTLINE)
		c.draw_string(f, lp.round(), label, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE, col)


func _dashed(c: CanvasItem, a: Vector2, b: Vector2, col: Color, solid_line: bool) -> void:
	var dist := a.distance_to(b)
	var steps := int(dist / 4.0)
	for i in steps:
		if not solid_line and i % 2 == 1:
			continue
		var p := a.lerp(b, float(i) / maxf(1.0, steps)).round()
		c.draw_rect(Rect2(p - Vector2(1, 1), Vector2(3, 3)), UiKit.OUTLINE)
	for i in steps:
		if i % 2 == 1:
			continue
		var p2 := a.lerp(b, float(i) / maxf(1.0, steps)).round()
		c.draw_rect(Rect2(p2 - Vector2(1, 1), Vector2(2, 2)), col)


func _draw_node(c: CanvasItem, n: Dictionary) -> void:
	var p: Vector2 = (n["pos"] * PX).round()
	if not n["visited"]:
		c.draw_rect(Rect2(p - Vector2(7, 7), Vector2(14, 14)), UiKit.OUTLINE)
		c.draw_rect(Rect2(p - Vector2(6, 6), Vector2(12, 12)), Color("#3a4058"))
		PixelGlyph.draw_glyph(c, "?", p - Vector2(5, 6), 2.0, UiKit.TEXT_DIM)
		return
	var accent := Color("#f0d080")
	match n["type"]:
		"town":
			c.draw_rect(Rect2(p + Vector2(-9, -3), Vector2(18, 12)), UiKit.OUTLINE)
			c.draw_rect(Rect2(p + Vector2(-8, -2), Vector2(16, 10)), Color("#f0e0c0"))
			c.draw_rect(Rect2(p + Vector2(-2, 2), Vector2(4, 6)), Color("#6a4028"))
			for i in 6:
				c.draw_rect(Rect2(p + Vector2(-10 + i, -3 - i), Vector2(20 - i * 2, 1)), Color("#c84838"))
			c.draw_rect(Rect2(p + Vector2(-11, -4), Vector2(22, 1)), UiKit.OUTLINE)
		"dungeon":
			c.draw_rect(Rect2(p + Vector2(-9, -6), Vector2(18, 14)), UiKit.OUTLINE)
			c.draw_rect(Rect2(p + Vector2(-8, -5), Vector2(16, 12)), Color("#8a7a68"))
			c.draw_rect(Rect2(p + Vector2(-4, -1), Vector2(8, 8)), Color("#140c10"))
			c.draw_rect(Rect2(p + Vector2(-3, -2), Vector2(6, 1)), Color("#140c10"))
		"castle":
			c.draw_rect(Rect2(p + Vector2(-9, -8), Vector2(18, 16)), UiKit.OUTLINE)
			c.draw_rect(Rect2(p + Vector2(-8, -4), Vector2(16, 11)), Color("#b0a4b8"))
			for i in 3:
				c.draw_rect(Rect2(p + Vector2(-8 + i * 6, -7), Vector2(4, 4)), Color("#b0a4b8"))
			c.draw_rect(Rect2(p + Vector2(-2, 1), Vector2(4, 6)), Color("#40202a"))
			c.draw_rect(Rect2(p + Vector2(-1, -13), Vector2(1, 6)), UiKit.OUTLINE)
			c.draw_rect(Rect2(p + Vector2(0, -13), Vector2(5, 3)), Color("#e04040"))
		_:
			c.draw_rect(Rect2(p - Vector2(6, 6), Vector2(12, 12)), UiKit.OUTLINE)
			c.draw_rect(Rect2(p - Vector2(5, 5), Vector2(10, 10)), accent)
			c.draw_rect(Rect2(p - Vector2(2, 2), Vector2(4, 4)), Color("#8a5a20"))
	if WorldInfo.ft_points().has(n["id"]) and Db.map(n["id"]).get("fastTravel", false):
		var wp := p + Vector2(12, -8)
		var pts := PackedVector2Array([wp + Vector2(0, -5), wp + Vector2(4, 0), wp + Vector2(0, 5), wp + Vector2(-4, 0)])
		var pts_o := PackedVector2Array([wp + Vector2(0, -7), wp + Vector2(6, 0), wp + Vector2(0, 7), wp + Vector2(-6, 0)])
		c.draw_colored_polygon(pts_o, UiKit.OUTLINE)
		c.draw_colored_polygon(pts, Color("#5ff0e0") if WorldInfo.ft_unlocked() else Color("#5a8a90"))


class LegendIcon extends Control:
	var kind := ""
	var map: Node

	func _init() -> void:
		custom_minimum_size = Vector2(16, 16)
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _draw() -> void:
		var p := Vector2(8, 8)
		match kind:
			"you":
				draw_arc(p, 6, 0, TAU, 16, Color(1, 0.35, 0.3), 2.0)
			"way":
				draw_colored_polygon(PackedVector2Array([p + Vector2(0, -7), p + Vector2(6, 0), p + Vector2(0, 7), p + Vector2(-6, 0)]), UiKit.OUTLINE)
				draw_colored_polygon(PackedVector2Array([p + Vector2(0, -5), p + Vector2(4, 0), p + Vector2(0, 5), p + Vector2(-4, 0)]), Color("#5ff0e0"))
			"obj":
				draw_circle(p, 7, Color(1.0, 0.45, 0.12, 0.35))
				draw_rect(Rect2(3, 0, 10, 16), UiKit.OUTLINE)
				draw_rect(Rect2(4, 1, 8, 14), UiKit.GOLD)
				PixelGlyph.draw_glyph(self, "!", Vector2(3, 2), 2.0, Color("#3a2000"))
			"fog":
				draw_rect(Rect2(1, 1, 14, 14), UiKit.OUTLINE)
				draw_rect(Rect2(2, 2, 12, 12), Color("#3a4058"))
				PixelGlyph.draw_glyph(self, "?", Vector2(3, 2), 2.0, UiKit.TEXT_DIM)
