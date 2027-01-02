extends Node2D

signal map_loaded(id: String)

const TS := WorldInfo.TS
const U := TS / 16
const ZOOM := 1.0
const WALK_SPEED := 4.6
const RUN_SPEED := 8.0
const NPC_SPEED := 2.6
const DIRS := WorldActor.DIRS
const OPPOSITE := {"up": "down", "down": "up", "left": "right", "right": "left"}
const PATH_DIRS := {"U": "up", "D": "down", "L": "left", "R": "right"}
const TALL_NAMES := ["tree", "lamp", "pillar", "crystal", "statue", "well", "bookshelf", "hearth", "forge", "bed", "table"]
const NO_ENCOUNTER := ["path", "bridge", "door", "stairs"]
const WALL_SETS := ["interior", "ruins", "castle", "cave", "desert", "void"]
const CAP_COLORS := {
	"interior": [Color("#3a2a22"), Color("#6a4e3a"), Color("#1a120e")],
	"ruins": [Color("#2e2850"), Color("#5a5288"), Color("#140f28")],
	"castle": [Color("#2a1622"), Color("#5a3448"), Color("#12080e")],
	"cave": [Color("#1a1530"), Color("#4a4076"), Color("#0c0a18")],
	"desert": [Color("#b8784a"), Color("#ecbe8a"), Color("#6e3e22")],
	"void": [Color("#0e0818"), Color("#38225e"), Color("#06040c")],
	"quarry": [Color("#4a3a30"), Color("#9a836a"), Color("#2a1e18")],
	"grotto": [Color("#1e2a2c"), Color("#566a64"), Color("#0c1416")],
	"sanctuary": [Color("#1e1a36"), Color("#6c6696"), Color("#0c0a1a")],
	"windtower": [Color("#2e363e"), Color("#7e8a92"), Color("#161a20")],
	"aurora": [Color("#3e3448"), Color("#b8acbc"), Color("#1e1824")],
	"abyss": [Color("#0e1420"), Color("#38425a"), Color("#060a10")],
}
const LIGHT_TILES := {
	"lamp": [Color(1.0, 0.72, 0.38), 1.3, true],
	"crystal": [Color(0.45, 0.95, 0.9), 1.0, false],
	"lava": [Color(1.0, 0.45, 0.15), 0.8, true],
	"mushroom": [Color(0.66, 0.47, 1.0), 0.55, false],
	"campfire": [Color(1.0, 0.62, 0.3), 1.1, true],
	"seal": [Color(0.5, 0.95, 1.0), 0.6, false],
	"window": [Color(1.0, 0.7, 0.36), 0.55, true],
	"hearth": [Color(1.0, 0.58, 0.28), 0.9, true],
	"forge": [Color(1.0, 0.5, 0.2), 1.1, true],
	"rosa": [Color(1.0, 0.46, 0.84), 0.75, false],
	"cordao": [Color(1.0, 0.74, 0.42), 0.62, true],
	"tocha": [Color(1.0, 0.56, 0.22), 1.55, true],
	"azul": [Color(0.42, 0.62, 1.0), 1.0, false],
}
const CRYSTAL_GLOW := {
	"cave": Color("#4ee8d4"), "grotto": Color("#8ad8e0"), "quarry": Color("#ffb84a"), "desert": Color("#ffb84a"),
	"castle": Color("#ff6650"), "ruins": Color("#78a8ff"), "sanctuary": Color("#a47cff"), "windtower": Color("#5ee8c8"),
	"aurora": Color("#5cf0c4"), "void": Color("#d25cff"), "abyss": Color("#3ee8b4"), "snow": Color("#a8dcff"), "north": Color("#a8dcff"),
}
const MENU_SCENE := "res://scenes/menu/Menu.tscn"
const WORLD_MAP_SCENE := "res://scenes/world/WorldMap.tscn"
const FAST_TRAVEL_SCENE := "res://scenes/world/FastTravel.tscn"
const MAP_HOLD := 0.4

var params: Dictionary = {}
var map_id := ""
static var grey_mat: ShaderMaterial
var def: Dictionary = {}
var w := 0
var h := 0
var tileset := "grass"
var artset := "grass"
var px := 32
var ak := 1.0
var ground := "grass"
var tiles: Array = []
var solid: Array = []
var anim_cells: Array = []
var grass_count := 0
var hero: WorldActor
var followers: Array[WorldActor] = []
var npcs: Array[WorldActor] = []
var creatures: Array = []
var secrets := SecretField.new()
var decals: Node2D
var chests: Array = []
var waystone := Vector2i(-1, -1)
var waystone_sprite: Sprite2D
var light_points: Array = []
var t := 0.0
var grace := 4
var busy := false
var cooldown := 0.2
var started := false
var pending_enter := false
var last_dir := ""
var m_prev := false
var m_time := 0.0
var m_long := false
var shake_t := 0.0
var shake_amp := 0.0
var walked_steps := 0
var ran := false

var waystone_glow: PaintedFx.Waystone
var ground_sprite: Sprite2D
var anim_layer: AnimLayer
var shade_sprite: Sprite2D
var shore_sprite: Sprite2D
var bank_sprite: Sprite2D
var entities: Node2D
var fx: FxLayer
var gap_cells := {}
var cam: Camera2D
var cam_target := Vector2.ZERO
var cam_slide := Vector2.ZERO
var canvas_mod: CanvasModulate
var lights_root: Node2D
var glow_root: Node2D
var glow_points: Array = []
var glow_nodes: Array = []
static var _halo_tex: Texture2D
static var _bloom_tex: Texture2D
static var _add_mat: CanvasItemMaterial
var hero_light: PointLight2D
var weather: WeatherLayer
var hud: WorldHud
var trans: EncounterFx
var runner: ScriptRunner

static var _img_cache: Dictionary = {}
static var _light_tex: Texture2D


func setup(p: Dictionary) -> void:
	params = p.duplicate()


func _ready() -> void:
	if Game.state.is_empty():
		Game.new_game()
	if params.is_empty():
		params = Game.scene_params.duplicate()
	_build_nodes()
	var st: Dictionary = Game.state
	var id := str(params.get("map", st.get("map", "casa_aren")))
	var x := int(params.get("x", st.get("x", -1)))
	var y := int(params.get("y", st.get("y", -1)))
	load_map(id, x, y, str(params.get("dir", st.get("dir", "down"))), false)
	Game.party_changed.connect(_on_party_changed)
	Game.quest_notice.connect(func(_t, _k): refresh_state())
	Game.flag_changed.connect(func(_k, _v): _flag_dirty = true)
	I18n.language_changed.connect(func(): refresh_state())
	var intro := ""
	if params.has("script"):
		intro = str(params["script"])
	elif str(Game.state.get("pending_script", "")) != "":
		intro = str(Game.state["pending_script"])
		Game.state.erase("pending_script")
	elif not Game.has_flag("intro_started") and Db.scripts.has("intro") and (Game.state.get("quests", {}) as Dictionary).is_empty() and map_id == "casa_aren":
		intro = "intro"
	if intro != "":
		Game.set_flag("intro_started", true)
		pending_enter = false
		_start_script.call_deferred(intro)


var _flag_dirty := false


func _start_script(s: String) -> void:
	await get_tree().process_frame
	await run_script(s)


func _build_nodes() -> void:
	y_sort_enabled = false
	ground_sprite = Sprite2D.new()
	ground_sprite.centered = false
	ground_sprite.name = "Ground"
	add_child(ground_sprite)
	shade_sprite = Sprite2D.new()
	shade_sprite.centered = false
	shade_sprite.scale = Vector2(TS, TS)
	shade_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	add_child(shade_sprite)
	anim_layer = AnimLayer.new()
	anim_layer.world = self
	add_child(anim_layer)
	bank_sprite = Sprite2D.new()
	bank_sprite.centered = false
	add_child(bank_sprite)
	shore_sprite = Sprite2D.new()
	shore_sprite.centered = false
	add_child(shore_sprite)
	var gl := CanvasLayer.new()
	gl.layer = 1
	gl.follow_viewport_enabled = true
	add_child(gl)
	glow_root = Node2D.new()
	glow_root.name = "Glow"
	gl.add_child(glow_root)
	entities = Node2D.new()
	entities.name = "Entities"
	entities.y_sort_enabled = true
	add_child(entities)
	fx = FxLayer.new()
	fx.z_index = 50
	fx.scale = Vector2(0.5, 0.5)
	add_child(fx)
	lights_root = Node2D.new()
	lights_root.name = "Lights"
	add_child(lights_root)
	canvas_mod = CanvasModulate.new()
	add_child(canvas_mod)
	get_viewport().snap_2d_transforms_to_pixel = false
	get_viewport().snap_2d_vertices_to_pixel = false
	cam = Camera2D.new()
	cam.zoom = Vector2(ZOOM, ZOOM)
	add_child(cam)
	cam.make_current()
	var wl := CanvasLayer.new()
	wl.layer = 2
	add_child(wl)
	weather = WeatherLayer.new()
	wl.add_child(weather)
	var hl := CanvasLayer.new()
	hl.layer = 10
	add_child(hl)
	hud = WorldHud.new()
	hud.world = self
	hl.add_child(hud)
	var tl := CanvasLayer.new()
	tl.layer = 45
	add_child(tl)
	trans = EncounterFx.new()
	tl.add_child(trans)
	runner = ScriptRunner.new()
	runner.name = "Runner"
	runner.world = self
	add_child(runner)


func in_bounds(c: Vector2i) -> bool:
	return c.x >= 0 and c.y >= 0 and c.x < w and c.y < h


func tile_at(c: Vector2i) -> String:
	if not in_bounds(c):
		return ""
	return tiles[c.y][c.x]


func load_map(id: String, x: int = -1, y: int = -1, facing: String = "down", from_script: bool = false) -> void:
	if not Db.maps.has(id):
		id = "vila_aurora" if Db.maps.has("vila_aurora") else (Db.maps.keys()[0] if not Db.maps.is_empty() else "")
	map_id = id
	def = Db.map(id)
	tileset = str(def.get("tileset", "grass"))
	artset = WorldInfo.art_set(id, tileset)
	px = Art.tile_px(artset)
	ak = float(TS) / float(px)
	TerrainDeco.P = px
	TerrainDeco.V = maxi(1, px / 16)
	for sp in [ground_sprite, bank_sprite, shore_sprite]:
		sp.scale = Vector2(ak, ak)
	ground = str(def.get("ground", WorldInfo.GROUND_BY_SET.get(tileset, "grass")))
	_parse_rows()
	for c in entities.get_children():
		entities.remove_child(c)
		c.queue_free()
	for c in lights_root.get_children():
		lights_root.remove_child(c)
		c.queue_free()
	npcs.clear()
	chests.clear()
	followers.clear()
	light_points.clear()
	glow_points.clear()
	fx.parts.clear()
	for c in ground_sprite.get_children():
		ground_sprite.remove_child(c)
		c.queue_free()
	if PaintedMap.active(def):
		PaintedMap.build(self)
	else:
		_bake_ground()
		_build_tall()
	_build_waystone()
	_build_chests()
	_build_field_props()
	_build_npcs()
	GuideMarks.build(self)
	secrets.build(self)
	AreaViva.build(self)
	var sp: Dictionary = def.get("spawn", {"x": w / 2, "y": h / 2})
	var hx := x if x >= 0 else int(sp.get("x", w / 2))
	var hy := y if y >= 0 else int(sp.get("y", h / 2))
	var changed := Story.change_outfit()
	hero = WorldActor.new()
	hero.is_hero = true
	hero.setup("hero", Story.lead(), Vector2i(hx, hy), facing if facing != "" else "down")
	hero.grass_tex = Art.tile(artset, "tallgrass", 0)
	entities.add_child(hero)
	if changed:
		Toast.push(I18n.t("outfit_travel"), UiKit.GOLD, "armor")
	rebuild_followers(false)
	_build_lights()
	weather.setup(str(def.get("weather", "")))
	weather.room = _room_rect()
	_setup_camera()
	update_camera(true)
	grace = 4 + randi() % 4
	var st: Dictionary = Game.state
	st["map"] = map_id
	st["x"] = hx
	st["y"] = hy
	st["dir"] = hero.dir
	if str(def.get("type", "")) == "town" or def.get("respawn", false):
		st["respawn"] = {"map": map_id, "x": hx, "y": hy, "dir": hero.dir}
	WorldInfo.mark_visited(map_id)
	WorldInfo.mark_visited(WorldInfo.parent_map(map_id))
	var mus := str(def.get("music", ""))
	if mus != "":
		Music.play(mus)
	hud.on_map_loaded()
	if not params.get("no_banner", false):
		hud.show_banner(Db.map_name(map_id), _banner_sub())
	Quests.notify({"type": "reach", "map": map_id})
	pending_enter = not from_script
	refresh_state()
	map_loaded.emit(map_id)


func _room_rect() -> Rect2:
	var x0 := w
	var y0 := h
	var x1 := -1
	var y1 := -1
	for yy in h:
		for xx in w:
			if tiles[yy][xx] != "wall":
				x0 = mini(x0, xx)
				y0 = mini(y0, yy)
				x1 = maxi(x1, xx)
				y1 = maxi(y1, yy)
	if x1 < 0:
		return Rect2(0, 0, w * TS, h * TS)
	return Rect2(x0 * TS, (y0 - 1) * TS, (x1 - x0 + 1) * TS, (y1 - y0 + 2) * TS)


func _banner_sub() -> String:
	var ty := str(def.get("type", "route"))
	if tileset == "interior":
		var par := WorldInfo.parent_map(map_id)
		return Db.map_name(par) if par != map_id else ""
	if ty == "town" or tileset == "forest":
		return ""
	var key := "region_" + ty
	return I18n.t(key) if I18n.has(key) else ""


func _patched_rows() -> Array:
	var rows: Array = (def.get("rows", []) as Array).duplicate()
	for pt in def.get("patches", []):
		if not pt is Dictionary or not ScriptRunner.eval_cond(pt.get("cond")):
			continue
		var px := int(pt.get("x", 0))
		var py := int(pt.get("y", 0))
		var prow: Array = pt.get("rows", [])
		for i in prow.size():
			var ry := py + i
			if ry < 0 or ry >= rows.size():
				continue
			var line := str(rows[ry])
			var src := str(prow[i])
			for j in src.length():
				var rx := px + j
				if src[j] == " " or rx < 0 or rx >= line.length():
					continue
				line = line.substr(0, rx) + src[j] + line.substr(rx + 1)
			rows[ry] = line
	return rows


func _parse_rows() -> void:
	var rows: Array = _patched_rows()
	h = rows.size()
	w = 0
	for r in rows:
		w = maxi(w, str(r).length())
	var legend: Dictionary = def.get("legend", {}) if def.get("legend") is Dictionary else {}
	tiles = []
	solid = []
	anim_cells = []
	grass_count = 0
	for yy in h:
		var row := str(rows[yy])
		var tr := []
		var sr := []
		for xx in w:
			var ch := row[xx] if xx < row.length() else ""
			var nm := ground
			if ch != "":
				nm = str(legend[ch]) if legend.has(ch) else Art.tile_for_char(ch)
			tr.append(nm)
			sr.append(Art.is_solid(nm))
			if nm == "tallgrass":
				grass_count += 1
			if Art.tile_frames(nm) > 1 and nm != "waystone" and not _is_tall(nm):
				anim_cells.append([Vector2i(xx, yy), nm])
		tiles.append(tr)
		solid.append(sr)
	if def.get("solidTiles") is Array:
		for yy in h:
			for xx in w:
				if (def["solidTiles"] as Array).has(tiles[yy][xx]):
					solid[yy][xx] = true
	if def.get("walkTiles") is Array:
		for yy in h:
			for xx in w:
				if (def["walkTiles"] as Array).has(tiles[yy][xx]):
					solid[yy][xx] = false
	for hc in def.get("hidden", []):
		solid[int(hc[1])][int(hc[0])] = false
	_apply_field()


const GROUP_WALKS := false
const FIELD_ART := {"cut": "res://assets/field/thorns.png"}
const FIELD_TILE := {"push": "rock", "lock": "lockgate", "seal": "seal", "switch": "target", "crack": "crackrock"}


func _set_cell(c: Vector2i, nm: String, is_solid: bool) -> void:
	if not in_bounds(c):
		return
	tiles[c.y][c.x] = nm
	solid[c.y][c.x] = is_solid


func _apply_field() -> void:
	gap_cells.clear()
	for o in Story.field_objects(def):
		var c := Vector2i(int(o.get("x", 0)), int(o.get("y", 0)))
		var kind := str(o.get("kind", "push"))
		var tl := str(o.get("tile", FIELD_TILE.get(kind, "rock")))
		var under := str(o.get("under", ground))
		if kind == "gap":
			gap_cells[c] = true
			_set_cell(c, under, false)
			continue
		if not Story.field_done(map_id, o):
			if FIELD_ART.has(kind) and not o.has("tile"):
				if ScriptRunner.eval_cond(o.get("cond")):
					_set_cell(c, under, true)
				continue
			if ScriptRunner.eval_cond(o.get("cond")):
				_set_cell(c, tl, true)
			continue
		if kind == "switch":
			_set_cell(c, str(o.get("after", tl)), true)
			continue
		_set_cell(c, str(o.get("after", under)), false)
		var to = o.get("to")
		if to is Array and to.size() >= 2:
			_set_cell(Vector2i(int(to[0]), int(to[1])), tl, true)


func _build_field_props() -> void:
	for o in Story.field_objects(def):
		var kind := str(o.get("kind", "push"))
		var c := Vector2i(int(o.get("x", 0)), int(o.get("y", 0)))
		if kind == "gap":
			_add_prop(_gap_texture(), c, 1.0)
		elif FIELD_ART.has(kind) and not o.has("tile") and not Story.field_done(map_id, o) and ScriptRunner.eval_cond(o.get("cond")):
			_add_prop(load(FIELD_ART[kind]), c, 0.0)


func _add_prop(tex: Texture2D, c: Vector2i, ahead: float) -> void:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = tex
	s.scale = Vector2(0.5, 0.5)
	s.position = Vector2(c.x * TS, c.y * TS + TS + ahead)
	s.offset = Vector2(0, -tex.get_height() - ahead * 2.0)
	entities.add_child(s)


func _gap_texture() -> Texture2D:
	var src := Art.tile(artset, "wall", 0).get_image()
	if src.is_compressed():
		src.decompress()
	src.convert(Image.FORMAT_RGBA8)
	var gw := 64
	var gh := 92
	var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
	for y in gh:
		var jag := int(roundf(sin(y * 0.33) * 2.0 + sin(y * 0.91 + 1.0) * 1.5))
		var l := 23 + jag - (6 if y < 10 else 0)
		var r := 41 + jag + (6 if y < 10 else 0)
		for x in gw:
			if x >= l and x < r:
				continue
			var cap := 3 + absi(int(sin((x + 5) * 0.5) * 3.0))
			if y < cap:
				continue
			var k := src.get_pixel(x, (y + 36) % 64)
			var near := (l - x) if x < l else (x - r + 1)
			if near <= 2 or y == cap:
				k = Color(0.07, 0.05, 0.1)
			elif near <= 5:
				k = k.lightened(0.16)
			elif y < cap + 4:
				k = k.lightened(0.2)
			img.set_pixel(x, y, k)
	return ImageTexture.create_from_image(img)


func in_gap() -> bool:
	return gap_cells.has(hero.cell) or (hero.moving and gap_cells.has(hero.from))


func swap_lead() -> void:
	var id := Story.next_lead()
	if id == hero.char_id:
		return
	if in_gap():
		Sfx.play("error")
		Toast.push(I18n.t("world_swap_gap"), UiKit.TEXT_DIM, "party")
		return
	Game.state["lead"] = id
	show_lead(true)


func show_lead(animate: bool) -> void:
	var id := Story.lead()
	if hero == null or hero.char_id == id:
		return
	hero.set_character(id)
	hero.swap_t = 1.0 if animate else 0.0
	if animate:
		Sfx.play("cursor")
		for k in 10:
			fx.spawn("sparkle", hero.position + Vector2(randf_range(-7, 7) * U, randf_range(-20, -4) * U))
	hud.refresh()


func field_target() -> Dictionary:
	var f := facing_cell()
	var o := Story.field_at(def, map_id, f)
	if str(o.get("kind", "")) == "gap" and Story.can("gap"):
		return {}
	if not o.is_empty():
		return o
	for so in Story.field_objects(def):
		if str(so.get("kind", "")) != "switch" or Story.field_done(map_id, so) or not ScriptRunner.eval_cond(so.get("cond")):
			continue
		var fr = so.get("from")
		if fr is Array and fr.size() >= 2 and Vector2i(int(fr[0]), int(fr[1])) == hero.cell:
			return so
	return {}


func use_field(o: Dictionary) -> void:
	busy = true
	if Story.can(str(o.get("kind", ""))) and Tutorial.trigger("field_ability"):
		await Tutorial.wait_closed()
	busy = false
	var key := Story.field_flag(map_id, o)
	await run_script(Story.field_script(map_id, o))
	if Game.has_flag(key):
		var c := Vector2i(int(o.get("x", 0)), int(o.get("y", 0)))
		for k in 16:
			fx.spawn("sparkle", Vector2(c.x * TS + 8 * U, c.y * TS + 6 * U))
		await reload_map()


func _is_tall(nm: String) -> bool:
	return TALL_NAMES.has(nm) and Art.tile_tall(artset, nm) != null


var _tall_cache := {}


func _tall_variant(nm: String, c: Vector2i) -> int:
	var n := Art.tall_variants(nm)
	if n <= 1:
		return 0
	var r := _cell_hash(c, 21) % 100
	if n == 2:
		return 0 if r < 62 else 1
	if r < 50:
		return 0
	return 1 if r < 85 else 2


func _tall_frames(nm: String, v: int) -> SpriteFrames:
	var key := "%s|%s|%d" % [artset, nm, v]
	if _tall_cache.has(key):
		return _tall_cache[key]
	var sf := SpriteFrames.new()
	sf.set_animation_speed("default", Art.tall_fps())
	sf.set_animation_loop("default", true)
	for f in Art.tall_frames(nm):
		sf.add_frame("default", Art.tile_tall(artset, nm, v, f))
	_tall_cache[key] = sf
	return sf


func _objects() -> Array:
	var tm = Art.manifest.get("tiles", {})
	return tm.get("objects", []) if tm is Dictionary else []


static func _image_of(tex: Texture2D) -> Image:
	if tex == null:
		return null
	if _img_cache.has(tex):
		return _img_cache[tex]
	var img := tex.get_image()
	if img != null:
		if img.is_compressed():
			img.decompress()
		if img.get_format() != Image.FORMAT_RGBA8:
			img.convert(Image.FORMAT_RGBA8)
	_img_cache[tex] = img
	return img


func _blit(img: Image, tile_name: String, cell: Vector2i, frame: int = 0, variant: int = -1) -> void:
	var at := Art.tile_variant(artset, tile_name, variant) if variant >= 0 else Art.tile(artset, tile_name, frame)
	if at == null:
		return
	if at is AtlasTexture:
		var src := _image_of(at.atlas)
		if src == null:
			return
		img.blend_rect(src, Rect2i(at.region), cell * px)
	else:
		var src2 := _image_of(at)
		if src2:
			img.blend_rect(src2, Rect2i(Vector2i.ZERO, src2.get_size()), cell * px)


func _cell_hash(c: Vector2i, salt: int = 0) -> int:
	return absi(hash(Vector3i(c.x, c.y, salt + (hash(map_id) & 0xffff))))


const UNDER_KINDS := ["grass", "sand", "snow", "path", "floor"]


func under_ground(c: Vector2i) -> String:
	var counts := {}
	for d in [Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(0, 1)]:
		var n: Vector2i = c + d
		if not in_bounds(n):
			continue
		var t: String = tiles[n.y][n.x]
		if UNDER_KINDS.has(t) and t != "path":
			counts[t] = int(counts.get(t, 0)) + 1
	var best := ground
	var bc := 0
	for k in counts:
		if int(counts[k]) > bc or (int(counts[k]) == bc and k == ground):
			best = k
			bc = int(counts[k])
	return best


func _ground_variant(nm: String, c: Vector2i) -> int:
	var n := Art.tile_variants(nm)
	if n <= 1:
		return -1
	var r := _cell_hash(c, 7) % 100
	if nm == "grass" or nm == "snow" or nm == "sand":
		if r < 40:
			return 0
		if r < 68:
			return 1 % n
		if r < 84:
			return 2 % n
		return 3 % n
	if nm == "wall" or nm == "house":
		return 0 if r < 80 else 1
	if nm == "floor" or nm == "path":
		if r < 55:
			return 0
		return 1 % n if r < 85 else 2 % n
	return r % n


func _deco_variant(c: Vector2i, salt: int, n: int) -> int:
	if n <= 1:
		return 0
	var r := _cell_hash(c, salt) % 100
	if r < 72:
		return 0
	return 1 % n if r < 86 else 2 % n


func _is(c: Vector2i, names: Array) -> bool:
	return in_bounds(c) and names.has(tiles[c.y][c.x])


const HOUSE_ROW := ["house", "door", "window"]


func _layers(nm: String, c: Vector2i) -> Array:
	if not Art.has_tile("roof_t"):
		return [[nm, -1]]
	match nm:
		"roof":
			var row := "m"
			if not _is(c + Vector2i(0, -1), ["roof"]):
				row = "t"
			elif not _is(c + Vector2i(0, 1), ["roof"]):
				row = "b"
			var edge := ""
			if not _is(c + Vector2i(-1, 0), ["roof"]):
				edge = "l"
			elif not _is(c + Vector2i(1, 0), ["roof"]):
				edge = "r"
			var out := [["roof_" + edge + row, -1]]
			if row == "t" and edge == "" and _is(c + Vector2i(-1, 0), ["roof"]) and not _is(c + Vector2i(-2, 0), ["roof"]) and _cell_hash(c, 3) % 3 != 0:
				out.append(["roof_chimney", -1])
			if row == "b" and Art.has_tile("door_top", artset):
				var below := c + Vector2i(0, 1)
				if _is(below, ["door"]):
					out.append(["door_top", -1])
				elif _is(below, ["house", "window"]) and _house_win(below):
					out.append(["win_top", -1])
			return out
		"house", "window", "door":
			var base := nm
			if nm == "door":
				if not _is(c + Vector2i(0, -1), ["roof"]):
					return [["door", -1]]
				base = "door_house"
			var out2 := []
			if base == "door_house":
				out2.append([base, -1])
			elif Art.has_tile("win_top", artset):
				out2.append(["house", 0] if _house_win(c) else ["house_plain", -1])
			elif _is(c + Vector2i(-1, 0), ["door"]) or _is(c + Vector2i(1, 0), ["door"]):
				out2.append(["house_plain", -1])
			else:
				out2.append(["house", 0])
			if not _is(c + Vector2i(-1, 0), HOUSE_ROW):
				out2.append(["house_el", -1])
			if not _is(c + Vector2i(1, 0), HOUSE_ROW):
				out2.append(["house_er", -1])
			return out2
		"rug":
			var rl := [["rug", -1]]
			for e in [["rug_n", Vector2i(0, -1)], ["rug_s", Vector2i(0, 1)], ["rug_w", Vector2i(-1, 0)], ["rug_e", Vector2i(1, 0)]]:
				if Art.has_tile(e[0]) and not _is(c + e[1], ["rug"]):
					rl.append([e[0], -1])
			return rl
		"fence":
			if Art.has_tile("fence_v") and (_is(c + Vector2i(0, -1), ["fence"]) or _is(c + Vector2i(0, 1), ["fence"])) and not (_is(c + Vector2i(-1, 0), ["fence"]) or _is(c + Vector2i(1, 0), ["fence"])):
				return [["fence_v", -1]]
			return [["fence", -1]]
		"bridge":
			var liq := ["water", "lava", "void"]
			var ud_liquid := _is(c + Vector2i(0, -1), liq) and _is(c + Vector2i(0, 1), liq)
			var lr_liquid := _is(c + Vector2i(-1, 0), liq) or _is(c + Vector2i(1, 0), liq)
			var vert := not ud_liquid and (lr_liquid or (not _is(c + Vector2i(0, -1), liq) and not _is(c + Vector2i(0, 1), liq)))
			return [["bridge_v" if vert else "bridge", -1]]
	return [[nm, _ground_variant(nm, c)]]


func _house_win(c: Vector2i) -> bool:
	var x0 := c.x
	while _is(Vector2i(x0 - 1, c.y), HOUSE_ROW):
		x0 -= 1
	var x1 := c.x
	while _is(Vector2i(x1 + 1, c.y), HOUSE_ROW):
		x1 += 1
	var best := 999
	for x in range(x0, x1 + 1):
		if _is(Vector2i(x, c.y), ["door"]):
			best = mini(best, absi(x - c.x))
	if best == 999:
		return (c.x - x0) % 2 == 1
	return best >= 2 and best % 2 == 0


func _wall(c: Vector2i) -> bool:
	if not in_bounds(c):
		return true
	return tiles[c.y][c.x] == "wall"


func wall_role(c: Vector2i) -> String:
	if c.y + 1 < h and not _wall(c + Vector2i(0, 1)):
		return "face"
	for dy in range(-1, 2):
		for dx in range(-1, 2):
			if not _wall(c + Vector2i(dx, dy)):
				return "cap"
	if c.y + 2 < h and not _wall(c + Vector2i(0, 2)):
		return "cap"
	return "void"


func is_upper_wall(c: Vector2i) -> bool:
	if not _wall(c) or not in_bounds(c + Vector2i(0, 1)):
		return false
	if wall_role(c + Vector2i(0, 1)) != "face":
		return false
	return _wall(c + Vector2i(0, -1))


func _draw_cap(img: Image, c: Vector2i) -> void:
	var role := wall_role(c)
	if role == "void":
		if tileset != "interior" and Art.has_tile("wall_top"):
			_blit(img, "wall_top", c, 0, _cell_hash(c, 11) % Art.tile_variants("wall_top"))
			var veil := Image.create(px, px, false, Image.FORMAT_RGBA8)
			veil.fill(Color(0.02, 0.01, 0.06, 0.5))
			img.blend_rect(veil, Rect2i(0, 0, px, px), c * px)
		return
	var cols: Array = CAP_COLORS.get(artset, CAP_COLORS.get(tileset, CAP_COLORS["interior"]))
	var tz := px
	var uu := maxi(1, px / 16)
	var p := c * tz
	if Art.has_tile("wall_top"):
		_blit(img, "wall_top", c, 0, _cell_hash(c, 11) % Art.tile_variants("wall_top"))
	else:
		img.fill_rect(Rect2i(p, Vector2i(tz, tz)), cols[0])
	var cap_below := c.y + 1 < h and (wall_role(c + Vector2i(0, 1)) == "face" or is_upper_wall(c + Vector2i(0, 1)))
	var side_l := not _wall(c + Vector2i(-1, 0)) or (not cap_below and not _wall(c + Vector2i(-1, 1))) or (cap_below and c.y + 2 < h and not _wall(c + Vector2i(-1, 2)) and _wall(c + Vector2i(0, 2)))
	var side_r := not _wall(c + Vector2i(1, 0)) or (not cap_below and not _wall(c + Vector2i(1, 1))) or (cap_below and c.y + 2 < h and not _wall(c + Vector2i(1, 2)) and _wall(c + Vector2i(0, 2)))
	var rim := maxi(1, uu)
	if side_l:
		img.fill_rect(Rect2i(p, Vector2i(rim, tz)), cols[1])
		img.fill_rect(Rect2i(p + Vector2i(rim, 0), Vector2i(1, tz)), cols[2])
	if side_r:
		img.fill_rect(Rect2i(p + Vector2i(tz - rim, 0), Vector2i(rim, tz)), cols[1])
		img.fill_rect(Rect2i(p + Vector2i(tz - rim - 1, 0), Vector2i(1, tz)), cols[2])
	if not _wall(c + Vector2i(0, -1)):
		img.fill_rect(Rect2i(p, Vector2i(tz, rim)), cols[1])
	if cap_below:
		img.fill_rect(Rect2i(p + Vector2i(0, tz - 2 * rim), Vector2i(tz, 2 * rim)), cols[1])
		img.fill_rect(Rect2i(p + Vector2i(0, tz - rim), Vector2i(tz, rim)), cols[2])


func _bake_ground() -> void:
	var bg := Color.from_string(str(def.get("bg", "#101018")), Color("#101018"))
	var img := Image.create(maxi(1, w * px), maxi(1, h * px), false, Image.FORMAT_RGBA8)
	img.fill(bg)
	var objs := _objects()
	var walls := WALL_SETS.has(tileset)
	var deferred: Array[Vector2i] = []
	for yy in h:
		for xx in w:
			var c := Vector2i(xx, yy)
			var nm: String = tiles[yy][xx]
			var is_anim := Art.tile_frames(nm) > 1
			var tall := _is_tall(nm)
			if objs.has(nm) or tall or is_anim or nm == "chest":
				if nm != "water" and nm != "lava" and nm != "void":
					var ug := under_ground(c)
					_blit(img, ug, c, 0, _ground_variant(ug, c))
			if tall or nm == "chest" or nm == "chest_open" or (is_anim and nm != "waystone"):
				continue
			if nm == "wall" and walls and wall_role(c) != "face":
				if is_upper_wall(c) and Art.has_tile("wall_hi"):
					_blit(img, "wall_hi", c, 0, _deco_variant(c, 13, Art.tile_variants("wall_hi")))
				else:
					_draw_cap(img, c)
				continue
			if px >= 64 and objs.has(nm) and nm != "flowers" and nm != "tallgrass":
				deferred.append(c)
				continue
			for ly in _layers(nm, c):
				_blit(img, str(ly[0]), c, 0, int(ly[1]))
	TerrainDeco.decorate(self, img)
	DepthDeco.contact(self, img)
	DepthDeco.rock_edges(self, img)
	for c2 in deferred:
		for ly in _layers(str(tiles[c2.y][c2.x]), c2):
			_blit(img, str(ly[0]), c2, 0, int(ly[1]))
	var shadow := Image.create(px, maxi(1, 3 * px / 32), false, Image.FORMAT_RGBA8)
	shadow.fill(Color(0.04, 0.02, 0.12, 0.22))
	for yy in range(0, h - 1):
		for xx in w:
			var nm2: String = tiles[yy][xx]
			if not solid[yy][xx] or nm2 == "water" or nm2 == "lava" or nm2 == "void" or _is_tall(nm2):
				continue
			if walls and nm2 == "wall":
				continue
			if objs.has(nm2) or nm2 == "chest" or nm2 == "chest_open":
				continue
			if px >= 64 and DepthDeco.is_building_cell(self, Vector2i(xx, yy)):
				continue
			if not solid[yy + 1][xx] and not (nm2 == "roof" and px >= 64):
				img.blend_rect(shadow, Rect2i(Vector2i.ZERO, shadow.get_size()), Vector2i(xx * px, (yy + 1) * px))
	if ground == "snow":
		var rng := RandomNumberGenerator.new()
		rng.seed = hash(map_id)
		for yy in h:
			for xx in w:
				if tiles[yy][xx] != "snow" or rng.randf() > 0.22:
					continue
				var o := Vector2i(xx * px + rng.randi_range(2, px - 5), yy * px + rng.randi_range(3, px - 4))
				img.fill_rect(Rect2i(o, Vector2i(3, 1)), Color(0.55, 0.62, 0.82, 0.8))
				img.fill_rect(Rect2i(o + Vector2i(0, -1), Vector2i(3, 1)), Color(1, 1, 1, 0.9))
	DepthDeco.draw_buildings(self, img)
	ground_sprite.texture = ImageTexture.create_from_image(img)
	var sh := TerrainDeco.shade(self)
	shade_sprite.texture = ImageTexture.create_from_image(sh) if sh != null else null
	var so := TerrainDeco.shore(self)
	shore_sprite.texture = ImageTexture.create_from_image(so) if so != null else null
	var bk := TerrainDeco.bank(self)
	bank_sprite.texture = ImageTexture.create_from_image(bk) if bk != null else null
	anim_layer.queue_redraw()


func _build_tall() -> void:
	for yy in h:
		for xx in w:
			var nm: String = tiles[yy][xx]
			if not _is_tall(nm):
				continue
			var v := _tall_variant(nm, Vector2i(xx, yy))
			var nf := Art.tall_frames(nm)
			var s: Node2D
			var tex := Art.tile_tall(artset, nm, v, 0)
			if nf > 1:
				var an := AnimatedSprite2D.new()
				an.sprite_frames = _tall_frames(nm, v)
				an.centered = false
				an.play("default")
				an.frame = _cell_hash(Vector2i(xx, yy), 23) % nf
				an.offset = Vector2(-(tex.get_width() - px) / 2, -tex.get_height())
				s = an
			else:
				var sp := Sprite2D.new()
				sp.texture = tex
				sp.centered = false
				sp.offset = Vector2(-(tex.get_width() - px) / 2, -tex.get_height())
				s = sp
			s.scale = Vector2(ak, ak)
			s.position = Vector2(xx * TS, yy * TS + TS)
			entities.add_child(s)
			if nm == "tree" and yy == 0 and px >= 64:
				_add_crown(tex, xx, yy)
			if nm == "crystal" and px >= 64:
				if _cell_hash(Vector2i(xx, yy), 57) % 100 < 45 or (glow_points.is_empty() and _last_crystal(xx, yy)):
					var gc: Color = CRYSTAL_GLOW.get(artset, LIGHT_TILES["crystal"][0])
					glow_points.append([s, Vector2(xx * TS + TS * 0.5, yy * TS + TS - 4), gc, _cell_hash(Vector2i(xx, yy), 59) % 628])
					light_points.append([Vector2(xx * TS + TS * 0.5, yy * TS + TS - 22), "crystal", gc, float(_cell_hash(Vector2i(xx, yy), 59) % 628) / 100.0])
			elif LIGHT_TILES.has(nm):
				var ly := yy * TS - 6 * U if px < 64 else yy * TS + TS - 57
				if nm == "hearth" or nm == "forge":
					ly = yy * TS + TS - 12
				light_points.append([Vector2(xx * TS + 8 * U, ly), nm])
	for yy in h:
		for xx in w:
			var nm3: String = tiles[yy][xx]
			if LIGHT_TILES.has(nm3) and not _is_tall(nm3):
				light_points.append([Vector2(xx * TS + 8 * U, yy * TS + 8 * U), nm3])
	if Art.has_tile("win_top", artset) and (ambient().v < 0.8 or Towns.tint(tileset) != Color(1, 1, 1)):
		for yy in h:
			for xx in w:
				var c3 := Vector2i(xx, yy)
				if _is(c3, ["house", "window"]) and _is(c3 + Vector2i(0, -1), ["roof"]) and _house_win(c3):
					light_points.append([Vector2(xx * TS + TS * 0.5, yy * TS - 8), "window"])


func _last_crystal(cx: int, cy: int) -> bool:
	for yy in range(cy, h):
		for xx in range(cx + 1 if yy == cy else 0, w):
			if tiles[yy][xx] == "crystal":
				return false
	return true


var _crown_cache := {}


func _crown_bottom(tex: Texture2D) -> int:
	if _crown_cache.has(tex):
		return _crown_cache[tex]
	var out := tex.get_height() * 2 / 3
	var img: Image = null
	var reg := Rect2i(0, 0, tex.get_width(), tex.get_height())
	if tex is AtlasTexture:
		img = _image_of(tex.atlas)
		reg = Rect2i(tex.region)
	else:
		img = _image_of(tex)
	if img != null:
		for yy in range(reg.size.y - 1, 0, -1):
			var n := 0
			for xx in range(0, reg.size.x, 2):
				if img.get_pixel(reg.position.x + xx, reg.position.y + yy).a > 0.5:
					n += 1
			if n * 2 > reg.size.x * 2 / 5:
				out = yy + 1
				break
	_crown_cache[tex] = out
	return out


func _add_crown(tex: Texture2D, xx: int, yy: int) -> void:
	var cb := _crown_bottom(tex)
	var at := AtlasTexture.new()
	if tex is AtlasTexture:
		at.atlas = tex.atlas
		at.region = Rect2(tex.region.position, Vector2(tex.region.size.x, cb))
	else:
		at.atlas = tex
		at.region = Rect2(0, 0, tex.get_width(), cb)
	var sp := Sprite2D.new()
	sp.texture = at
	sp.centered = false
	sp.offset = Vector2(-(tex.get_width() - px) / 2, -cb)
	sp.scale = Vector2(ak, ak)
	sp.position = Vector2(xx * TS, yy * TS + TS + 3 + _cell_hash(Vector2i(xx, yy), 41) % 9)
	entities.add_child(sp)


func _build_waystone() -> void:
	waystone = Vector2i(-1, -1)
	waystone_sprite = null
	if not def.get("fastTravel", false):
		return
	var wp := WorldInfo.waystone_pos(map_id)
	if wp.x < 0:
		var sp: Dictionary = def.get("spawn", {"x": 2, "y": 2})
		wp = _find_waystone_spot(Vector2i(int(sp.get("x", 2)), int(sp.get("y", 2))))
	if wp.x < 0:
		return
	waystone = wp
	waystone_sprite = Sprite2D.new()
	var tex: Texture2D = load("res://assets/terr/fx/pedra.png")
	waystone_sprite.texture = tex
	waystone_sprite.centered = false
	waystone_sprite.scale = Vector2(ak, ak)
	waystone_sprite.position = Vector2(wp.x * TS, wp.y * TS + TS)
	waystone_sprite.offset = Vector2(-(tex.get_width() - px) / 2, -tex.get_size().y)
	entities.add_child(waystone_sprite)
	var glow := PaintedFx.Waystone.new()
	glow.gem = load("res://assets/terr/fx/gema.png")
	glow.who = hero
	glow.position = Vector2(wp.x * TS + TS * 0.5, wp.y * TS + TS + 0.5)
	entities.add_child(glow)
	waystone_glow = glow
	light_points.append([Vector2(wp.x * TS + 8 * U, wp.y * TS - 2 * U), "waystone"])


func _find_waystone_spot(spawn: Vector2i) -> Vector2i:
	for r in range(2, 10):
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var c := spawn + Vector2i(dx, dy)
				if c.x < 1 or c.y < 1 or c.x >= w - 1 or c.y >= h - 1:
					continue
				var ok := true
				for yy in range(-1, 2):
					for xx in range(-1, 2):
						var n := c + Vector2i(xx, yy)
						if solid[n.y][n.x] or tiles[n.y][n.x] == "door":
							ok = false
				if ok and not ["path", "bridge", "tallgrass"].has(tiles[c.y][c.x]):
					return c
	return Vector2i(-1, -1)


func _chest_key(c: Dictionary) -> String:
	return "chest_%s_%s" % [map_id, str(c.get("id", "%d_%d" % [c["x"], c["y"]]))]


func _build_chests() -> void:
	var seen := {}
	for d in def.get("chests", []):
		if not d is Dictionary:
			continue
		var c := {"x": int(d.get("x", 0)), "y": int(d.get("y", 0)), "id": d.get("id", null), "item": d.get("item", null), "count": int(d.get("count", 1)), "gold": int(d.get("gold", 0)), "script": d.get("script", null)}
		if c["id"] == null:
			c.erase("id")
		_add_chest(c)
		seen[Vector2i(c["x"], c["y"])] = true
	for yy in h:
		for xx in w:
			if tiles[yy][xx] == "chest" and not seen.has(Vector2i(xx, yy)):
				_add_chest({"x": xx, "y": yy, "item": null, "count": 0, "gold": 10 + (hash(map_id + str(xx) + "," + str(yy)) % 7) * 5})


func _add_chest(c: Dictionary) -> void:
	c["opened"] = Game.has_flag(_chest_key(c))
	var s := Sprite2D.new()
	s.centered = false
	s.texture = Art.tile(artset, "chest_open" if c["opened"] else "chest", 0)
	s.scale = Vector2(ak, ak)
	s.position = Vector2(int(c["x"]) * TS, int(c["y"]) * TS + TS)
	s.offset = Vector2(0, -px)
	entities.add_child(s)
	c["sprite"] = s
	chests.append(c)


func _build_npcs() -> void:
	for d in def.get("npcs", []):
		if not d is Dictionary:
			continue
		var n := WorldActor.new()
		var nid := str(d.get("id", d.get("char", "npc%d" % npcs.size())))
		n.setup(nid, str(d.get("char", nid)), Vector2i(int(d.get("x", 0)), int(d.get("y", 0))), str(d.get("dir", "down")))
		n.def = d
		n.wander = bool(d.get("wander", false))
		n.home = n.cell
		n.base_dir = n.dir
		n.grass_tex = Art.tile(artset, "tallgrass", 0)
		_apply_schedule(n)
		_refresh_npc(n)
		entities.add_child(n)
		npcs.append(n)


func _apply_schedule(n: WorldActor) -> void:
	var slot = Towns.schedule_slot(n.def)
	n.set_meta("sched_hidden", slot is bool and slot == false)
	var c := Vector2i(int(n.def.get("x", 0)), int(n.def.get("y", 0)))
	var d := str(n.def.get("dir", "down"))
	var wd := bool(n.def.get("wander", false))
	if slot is Dictionary:
		c = Vector2i(int(slot.get("x", c.x)), int(slot.get("y", c.y)))
		d = str(slot.get("dir", d))
		wd = bool(slot.get("wander", wd))
	n.path.clear()
	n.moving = false
	n.place(c, d)
	n.home = c
	n.base_dir = d
	n.wander = wd


func apply_period() -> void:
	if hero == null:
		return
	for n in npcs:
		if not n.talking:
			_apply_schedule(n)
	for c in lights_root.get_children():
		lights_root.remove_child(c)
		c.queue_free()
	_build_lights()
	refresh_state()


func reload_map() -> void:
	var keep: bool = params.get("no_banner", false)
	params["no_banner"] = true
	await warp_to(map_id, hero.cell.x, hero.cell.y, hero.dir, true)
	params["no_banner"] = keep


func _refresh_npc(n: WorldActor) -> void:
	var hid = Game.get_flag("npcHidden_" + n.id)
	n.cloaked = not ScriptRunner.eval_cond(n.def.get("cond")) or (hid is bool and hid)
	if n.def.get("hideIf") != null and ScriptRunner.eval_cond(n.def["hideIf"]):
		n.cloaked = true
	if n.has_meta("sched_hidden") and n.get_meta("sched_hidden"):
		n.cloaked = true
	n.visible = not n.cloaked
	if n.def.get("grey") != null:
		n.material = _grey_material() if ScriptRunner.eval_cond(n.def["grey"]) else null


static func _grey_material() -> ShaderMaterial:
	if grey_mat == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item; void fragment(){ float l = dot(COLOR.rgb, vec3(0.3, 0.5, 0.2)); COLOR.rgb = mix(COLOR.rgb, vec3(l * 0.8 + 0.08), 0.9); }"
		grey_mat = ShaderMaterial.new()
		grey_mat.shader = sh
	return grey_mat


func rebuild_followers(animate: bool) -> void:
	if hero == null:
		return
	show_lead(animate)
	var hid := str(Game.state.get("hero", "aren"))
	var ids := []
	for pid in Game.state.get("party", []):
		if GROUP_WALKS and str(pid) != hid and ids.size() < 3:
			ids.append(str(pid))
	var old := {}
	for f in followers:
		old[f.id] = f
	var list: Array[WorldActor] = []
	for i in ids.size():
		var fid: String = ids[i]
		var f: WorldActor = old.get(fid)
		if f == null:
			var prev: WorldActor = list[i - 1] if i > 0 else hero
			f = WorldActor.new()
			f.follower = true
			f.setup(fid, fid, _follower_spawn(prev.cell, list), hero.dir)
			f.grass_tex = Art.tile(artset, "tallgrass", 0)
			entities.add_child(f)
			if animate:
				f.alpha = 0.0
				for k in 14:
					fx.spawn("sparkle", f.position + Vector2(0, -10 * U))
		else:
			old.erase(fid)
		f.lane_side = [6.0 * U, -6.0 * U, 0.0][mini(i, 2)]
		list.append(f)
	for k in old:
		var gone: WorldActor = old[k]
		gone.queue_free()
	followers = list
	if hero.get_parent() == entities:
		entities.move_child(hero, -1)


func _follower_spawn(from: Vector2i, taken: Array) -> Vector2i:
	var back: Vector2i = Vector2i.ZERO - (DIRS.get(hero.dir, Vector2i(0, 1)) as Vector2i)
	var cands: Array = [from + back]
	for k in ["up", "down", "left", "right"]:
		var c: Vector2i = from + DIRS[k]
		if not cands.has(c):
			cands.append(c)
	for c in cands:
		if c == hero.cell or not passable(c) or not warp_at(c).is_empty():
			continue
		var used := false
		for o in taken:
			if (o as WorldActor).cell == c:
				used = true
		if not used and absi(c.y - hero.cell.y) + absi(c.x - hero.cell.x) <= 3:
			return c
	return from


static func light_texture() -> Texture2D:
	if _light_tex == null:
		var g := Gradient.new()
		g.set_color(0, Color(1, 1, 1, 1))
		g.set_color(1, Color(1, 1, 1, 0))
		g.add_point(0.5, Color(1, 1, 1, 0.45))
		var gt := GradientTexture2D.new()
		gt.gradient = g
		gt.fill = GradientTexture2D.FILL_RADIAL
		gt.fill_from = Vector2(0.5, 0.5)
		gt.fill_to = Vector2(1.0, 0.5)
		gt.width = 64
		gt.height = 64
		_light_tex = gt
	return _light_tex


func _build_lights() -> void:
	var amb := ambient()
	canvas_mod.color = amb
	if def.has("sombra"):
		canvas_mod.color = Color(1, 1, 1)
		hero_light = null
		return
	var dark := amb.v < 0.8
	var dusk := tileset != "interior" and Towns.tint(tileset) != Color(1, 1, 1)
	light_texture()
	for lp in light_points:
		var kind: String = lp[1]
		var info: Array = LIGHT_TILES.get(kind, [Color(0.55, 0.95, 1.0), 1.0, false])
		var l := PointLight2D.new()
		l.texture = _light_tex
		l.color = lp[2] if lp.size() > 2 else info[0]
		l.texture_scale = float(info[1]) * (0.8 if dusk else (1.4 if dark else 1.0)) * U
		l.energy = (0.7 if dark else 0.35) if dusk else (0.9 if dark else 0.45)
		if kind == "window":
			l.energy *= 1.9
			l.texture_scale *= 0.55
		l.position = lp[0]
		l.set_meta("flick", info[2])
		l.set_meta("base", l.energy)
		l.set_meta("seed", randf() * 10.0)
		if lp.size() > 3:
			l.set_meta("seed", lp[3])
			l.set_meta("pulse", true)
			l.texture_scale *= 1.5 if dark else 1.1
			l.energy *= 1.6 if dark else 0.8
		lights_root.add_child(l)
	_build_glow(dark or dusk)
	hero_light = null
	if dark:
		hero_light = PointLight2D.new()
		hero_light.texture = _light_tex
		hero_light.color = Color(1.0, 0.92, 0.8)
		hero_light.texture_scale = (1.8 if dusk else 2.6) * U
		hero_light.energy = 0.6 if dusk else 0.75
		lights_root.add_child(hero_light)


static func _dither_tex(wd: int, ht: int, power: float, levels: int) -> Texture2D:
	var bayer := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
	var img := Image.create(wd, ht, false, Image.FORMAT_RGBA8)
	for y in ht:
		for x in wd:
			var dx := (float(x) + 0.5 - wd * 0.5) / (wd * 0.5)
			var dy := (float(y) + 0.5 - ht * 0.5) / (ht * 0.5)
			var d := sqrt(dx * dx + dy * dy)
			if d >= 1.0:
				continue
			var a := pow(1.0 - d, power)
			var q := a * levels + (float(bayer[(y % 4) * 4 + (x % 4)]) + 0.5) / 16.0 - 0.5
			var lv := clampf(roundf(q), 0.0, float(levels)) / float(levels)
			if lv > 0.0:
				img.set_pixel(x, y, Color(1, 1, 1, lv))
	return ImageTexture.create_from_image(img)


func _build_glow(dark: bool) -> void:
	for c in glow_root.get_children():
		glow_root.remove_child(c)
		c.queue_free()
	glow_nodes.clear()
	if glow_points.is_empty():
		return
	if _halo_tex == null:
		_halo_tex = _dither_tex(240, 104, 0.95, 8)
		_bloom_tex = _dither_tex(120, 150, 1.25, 7)
		_add_mat = CanvasItemMaterial.new()
		_add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	var ha := 0.42 if dark else 0.26
	var ba := 0.3 if dark else 0.1
	for gp in glow_points:
		var col: Color = gp[2]
		var seed := float(gp[3]) / 100.0
		var halo := Sprite2D.new()
		halo.texture = _halo_tex
		halo.material = _add_mat
		halo.scale = Vector2(ak, ak)
		halo.position = gp[1]
		halo.modulate = Color(col.r, col.g, col.b, ha)
		glow_root.add_child(halo)
		glow_nodes.append([halo, ha, seed, col])
		var bl := Sprite2D.new()
		bl.texture = _bloom_tex
		bl.material = _add_mat
		bl.scale = Vector2(ak, ak)
		bl.position = gp[1] + Vector2(0, -36)
		bl.modulate = Color(col.r, col.g, col.b, ba)
		glow_root.add_child(bl)
		glow_nodes.append([bl, ba, seed, col])


func ambient() -> Color:
	return _base_ambient() * Towns.tint(tileset)


func _base_ambient() -> Color:
	var own = def.get("ambient")
	if own is Array and (own as Array).size() >= 3:
		return Color(float(own[0]), float(own[1]), float(own[2]))
	match tileset:
		"interior":
			return Color(0.9, 0.84, 0.8)
		"cave":
			return Color(0.56, 0.6, 0.8)
		"castle":
			return Color(0.6, 0.48, 0.54)
		"ruins":
			return Color(0.74, 0.68, 0.9)
		"forest":
			return Color(0.66, 0.74, 0.76)
		"void":
			return Color(0.5, 0.42, 0.62)
		"snow":
			return Color(0.95, 0.97, 1.0)
		"desert":
			return Color(1.0, 0.96, 0.9)
	if str(def.get("type", "")) == "town":
		return Color(1.0, 0.97, 0.93)
	return Color(1, 1, 1)


func _setup_camera() -> void:
	var mw := w * TS
	var mh := h * TS
	var vw := int(640 / ZOOM)
	var vh := int(360 / ZOOM)
	if mw >= vw:
		cam.limit_left = 0
		cam.limit_right = mw
	else:
		cam.limit_left = -(vw - mw) / 2
		cam.limit_right = mw + (vw - mw) / 2
	if mh >= vh:
		cam.limit_top = 0
		cam.limit_bottom = mh
	else:
		cam.limit_top = -(vh - mh) / 2
		cam.limit_bottom = mh + (vh - mh) / 2


func update_camera(snap: bool = false) -> void:
	if hero == null:
		return
	var target := hero.position + Vector2(0, -12 * U)
	if snap:
		cam_slide = Vector2.ZERO
	elif target.distance_to(cam_target) > TS * 2.0:
		cam_slide += cam_target - target
	cam_target = target
	cam_slide *= exp(-9.0 * get_process_delta_time())
	if cam_slide.length() < 0.5:
		cam_slide = Vector2.ZERO
	cam.position = WorldActor.snapped_px(target + cam_slide)
	if shake_t > 0.0:
		var a := shake_amp * float(U) * clampf(shake_t / 0.4, 0.0, 1.0)
		cam.offset = Vector2(randf_range(-a, a), randf_range(-a, a)).round()
	else:
		cam.offset = Vector2.ZERO


func cam_screen_origin() -> Vector2:
	var half := Vector2(320, 180) / ZOOM
	var c := cam.get_screen_center_position()
	return c - half


func screen_of(world_px: Vector2) -> Vector2:
	return (world_px - cam_screen_origin()) * ZOOM


func shake(dur: float = 0.4, amp: float = 3.0) -> void:
	if not Settings.screen_shake:
		return
	shake_t = maxf(shake_t, dur)
	shake_amp = amp


func battle_bg() -> String:
	return WorldInfo.bg_for_map(map_id)


func npc_at(c: Vector2i) -> WorldActor:
	for n in npcs:
		if n.cloaked:
			continue
		if n.cell == c or (n.moving and n.from == c):
			return n
	return null


func chest_at(c: Vector2i) -> Dictionary:
	for ch in chests:
		if int(ch["x"]) == c.x and int(ch["y"]) == c.y:
			return ch
	return {}


func sign_at(c: Vector2i) -> Dictionary:
	for s in def.get("signs", []):
		if int(s.get("x", -1)) == c.x and int(s.get("y", -1)) == c.y and ScriptRunner.eval_cond(s.get("cond")):
			return s
	if tile_at(c) == "sign":
		return {"x": c.x, "y": c.y}
	return {}


func warp_at(c: Vector2i) -> Dictionary:
	for wp in def.get("warps", []):
		if int(wp.get("x", -9)) == c.x and int(wp.get("y", -9)) == c.y and ScriptRunner.eval_cond(wp.get("cond")):
			return wp
	return {}


func block_trigger_at(c: Vector2i) -> Dictionary:
	var list: Array = def.get("triggers", [])
	for i in list.size():
		var tg: Dictionary = list[i]
		if not tg.get("block", false):
			continue
		if _in_trigger(tg, c) and ScriptRunner.eval_cond(tg.get("cond")):
			if tg.get("once", false) and Game.has_flag(_trigger_key(tg, i)):
				continue
			var r := tg.duplicate()
			r["_i"] = i
			return r
	return {}


func _in_trigger(tg: Dictionary, c: Vector2i) -> bool:
	var tx := int(tg.get("x", 0))
	var ty := int(tg.get("y", 0))
	return c.x >= tx and c.y >= ty and c.x < tx + int(tg.get("w", 1)) and c.y < ty + int(tg.get("h", 1))


func passable(c: Vector2i, for_npc: bool = false) -> bool:
	if not in_bounds(c) or solid[c.y][c.x]:
		return false
	if gap_cells.has(c) and (for_npc or not Story.can("gap")):
		return false
	if not chest_at(c).is_empty() or c == waystone:
		return false
	if npc_at(c) != null:
		return false
	if GuideMarks.creature_at(self, c) != null or secrets.blocks(c) or AreaViva.blocks(self, c):
		return false
	if for_npc:
		if hero.cell == c or (hero.moving and hero.from == c):
			return false
		for f in followers:
			if f.cell == c:
				return false
		if not warp_at(c).is_empty():
			return false
		for tg in def.get("triggers", []):
			if _in_trigger(tg, c):
				return false
	return true


func _exit_tree() -> void:
	get_tree().root.snap_2d_transforms_to_pixel = true
	get_tree().root.snap_2d_vertices_to_pixel = true


func can_control() -> bool:
	if busy or runner.running or Game.input_blocked() or Game.transitioning or trans.active:
		return false
	return true


func _process(delta: float) -> void:
	t += delta
	shake_t = maxf(0.0, shake_t - delta)
	WorldActor.grid = maxf(1.0, roundf(get_viewport().get_final_transform().get_scale().x))
	_animate(delta)
	_control(delta)
	update_camera()


func _control(delta: float) -> void:
	_handle_map_key(delta)
	if _flag_dirty:
		_flag_dirty = false
		if not runner.running:
			refresh_state()
	if not can_control():
		cooldown = maxf(cooldown, 0.12)
		if hero.moving and not runner.running:
			_step_hero_only(delta)
		return
	if cooldown > 0.0:
		cooldown -= delta / maxf(Engine.time_scale, 0.001)
		return
	if not started:
		started = true
		if Tutorial.trigger("move"):
			return
	if not hero.moving and (Game.state.get("party", []) as Array).size() > 1 and not Tutorial.seen("swap_lead") and Tutorial.trigger("swap_lead"):
		return
	if pending_enter:
		pending_enter = false
		if _run_enter_scripts():
			return
	_update_hero(delta)


func _step_hero_only(delta: float) -> void:
	hero.step(delta)
	for f in followers:
		if f.moving:
			f.prog = hero.prog if hero.moving else 1.0
			f.advance_walk(delta)
			if not hero.moving:
				f.moving = false
				f.from = f.cell
			f.sync_pos()


func _handle_map_key(delta: float) -> void:
	var real := delta / maxf(Engine.time_scale, 0.001)
	var down := Input.is_physical_key_pressed(KEY_M)
	if down and not m_prev:
		m_time = 0.0
		m_long = false
	if down:
		m_time += real
		if m_time >= MAP_HOLD and not m_long:
			m_long = true
			if can_control():
				open_world_map()
	elif m_prev and not m_long:
		if can_control():
			hud.toggle_minimap()
	m_prev = down


func cycle_tracked() -> String:
	var list := Quests.trackable()
	if list.size() < 2:
		Sfx.play("error")
		Toast.push(I18n.t("guide_no_other") if not list.is_empty() else I18n.t("world_no_objective"), UiKit.TEXT_DIM, "quests")
		return Quests.tracked()
	var id := Quests.cycle(1)
	Sfx.play("cursor")
	var e := Quests.entry(id)
	Toast.push(I18n.t("guide_tracking", {"quest": str(e.get("title", id))}), UiKit.GOLD if str(e.get("kind", "")) == "main" else Color("#8ff0e0"), "quests")
	refresh_state()
	Tutorial.trigger("quest_track")
	return id


func open_world_map() -> Node:
	Sfx.play("open")
	return Game.push_overlay(WORLD_MAP_SCENE)


func open_menu() -> void:
	if ResourceLoader.exists(MENU_SCENE):
		Sfx.play("confirm")
		Game.push_overlay(MENU_SCENE)


func _animate(delta: float) -> void:
	for f in followers:
		f.update_lane(delta)
		f.sync_pos()
		if f.alpha < 1.0:
			f.alpha = minf(1.0, f.alpha + delta * 2.5)
		if not f.path.is_empty() or (f.moving and runner.running and hero.path.is_empty()):
			f.step(delta)
			_run_path(f)
	if not hero.path.is_empty() or (hero.moving and runner.running):
		var arrived := hero.step(delta)
		for f2 in followers:
			if f2.moving and f2.path.is_empty():
				f2.prog = hero.prog if hero.moving else 1.0
				f2.advance_walk(delta)
				if not hero.moving:
					f2.moving = false
					f2.from = f2.cell
				f2.sync_pos()
		if arrived:
			_sync_hero()
		_run_path(hero)
	_update_npcs(delta)
	if hero_light:
		hero_light.position = hero.position + Vector2(0, -10 * U)
	if shore_sprite and shore_sprite.texture:
		shore_sprite.modulate.a = 0.78 + 0.22 * sin(t * 2.2)
	for g in glow_nodes:
		var gn: Sprite2D = g[0]
		if is_instance_valid(gn):
			gn.modulate.a = float(g[1]) * (0.62 + 0.38 * sin(t * TAU / 3.2 + float(g[2])))
	for l in lights_root.get_children():
		if l.has_meta("pulse"):
			l.energy = float(l.get_meta("base")) * (0.78 + 0.22 * sin(t * TAU / 3.2 + float(l.get_meta("seed"))))
		elif l.has_meta("flick") and l.get_meta("flick"):
			var s := float(l.get_meta("seed"))
			l.energy = float(l.get_meta("base")) * (0.88 + 0.12 * sin(t * 7.0 + s) * sin(t * 3.1 + s * 2.0))
	if waystone_sprite:
		waystone_glow.who = hero
		waystone_sprite.modulate = Color(1, 1, 1).lerp(Color(0.8, 1.0, 1.0), 0.5 + 0.5 * sin(t * 2.5))
		if randf() < delta * 2.0:
			fx.spawn("rune", Vector2(waystone.x * TS + randf_range(3, 13) * U, waystone.y * TS + 2 * U))
	for ch in chests:
		if ch.has("bump"):
			ch["bump"] = maxf(0.0, float(ch["bump"]) - delta)
			var s2: Sprite2D = ch["sprite"]
			s2.offset.y = -px - roundf(sin(float(ch["bump"]) / 0.3 * PI) * 3.0 * U / ak)
	var cam_o := cam_screen_origin()
	weather.clip = Rect2((weather.room.position - cam_o) * ZOOM, weather.room.size * ZOOM)
	weather.advance(delta, cam_o * ZOOM)
	for a in [hero] + followers + npcs:
		var wa: WorldActor = a
		if wa.cloaked:
			continue
		wa.on_grass = tile_at(wa.cell) == "tallgrass" and (not wa.moving or wa.prog > 0.5)


func _run_path(a: WorldActor) -> void:
	if a.moving or a.path.is_empty():
		return
	var d: String = a.path.pop_front()
	var spd := a.path_speed if a.path_speed > 0.0 else (WALK_SPEED if (a == hero or a.follower) else NPC_SPEED)
	var o := a.cell
	a.start_move(d, spd)
	if a == hero:
		_move_followers(o, spd)


func _update_npcs(delta: float) -> void:
	var frozen := runner.running or not can_control()
	for n in npcs:
		if n.cloaked:
			continue
		var arrived := n.step(delta)
		if not n.path.is_empty():
			_run_path(n)
			continue
		if arrived:
			n.wander_t = randf_range(1.2, 3.8)
		if frozen or n.moving or n.talking:
			continue
		n.wander_t -= delta
		if n.wander_t > 0.0:
			continue
		n.wander_t = randf_range(1.4, 4.4)
		var dist := absi(hero.cell.x - n.cell.x) + absi(hero.cell.y - n.cell.y)
		if dist <= 2 and randf() < 0.6:
			n.face_toward(hero.cell)
			continue
		if n.wander:
			var keys := ["up", "down", "left", "right"]
			var d: String = keys[randi() % 4]
			var nc: Vector2i = n.cell + DIRS[d]
			var rng := int(n.def.get("range", 3))
			if absi(nc.x - n.home.x) <= rng and absi(nc.y - n.home.y) <= rng and passable(nc, true):
				n.start_move(d, NPC_SPEED)
			else:
				n.dir = d
		elif n.def.get("shop") == null and n.def.get("idleTurn", true) != false and randf() < 0.35:
			var keys2 := ["up", "down", "left", "right"]
			n.dir = n.base_dir if randf() < 0.5 else keys2[randi() % 4]


func _move_followers(o: Vector2i, spd: float) -> void:
	var tgt := o
	for f in followers:
		var prev := f.cell
		if prev != tgt:
			f.from = prev
			f.cell = tgt
			var d := tgt - prev
			if d.x > 0:
				f.dir = "right"
			elif d.x < 0:
				f.dir = "left"
			elif d.y > 0:
				f.dir = "down"
			else:
				f.dir = "up"
			f.moving = true
			f.prog = hero.prog
			f.speed = spd
			f.sync_pos()
		tgt = prev


func _held_dir() -> String:
	for k in ["up", "down", "left", "right"]:
		if Input.is_action_just_pressed("move_" + k):
			last_dir = k
	if last_dir != "" and Input.is_action_pressed("move_" + last_dir):
		return last_dir
	for k in ["up", "down", "left", "right"]:
		if Input.is_action_pressed("move_" + k):
			last_dir = k
			return k
	return ""


func _sync_hero() -> void:
	Game.state["x"] = hero.cell.x
	Game.state["y"] = hero.cell.y
	Game.state["dir"] = hero.dir


func _update_hero(delta: float) -> void:
	var running := Input.is_action_pressed("cancel")
	var spd := RUN_SPEED if running else WALK_SPEED
	var chain := false
	if hero.moving:
		var over := hero.prog + delta * hero.speed - 1.0
		var arrived := hero.step(delta)
		for f in followers:
			if f.moving:
				f.prog = hero.prog if hero.moving else 1.0
				f.advance_walk(delta)
				if not hero.moving:
					f.moving = false
					f.from = f.cell
				f.sync_pos()
		if hero.moving:
			return
		if arrived:
			if hero.speed >= RUN_SPEED - 0.01:
				fx.spawn("dust", hero.position + Vector2(0, -2 * U))
			if _on_arrive():
				return
			if not can_control():
				return
			chain = true
			hero.carry = clampf(over, 0.0, 0.5)
			var slide := secrets.slide_dir()
			if slide != "":
				var from := hero.cell
				hero.start_move(slide, RUN_SPEED)
				_move_followers(from, RUN_SPEED)
				return
	if Input.is_action_just_pressed("menu"):
		open_menu()
		return
	if Input.is_action_just_pressed("swap_lead") and (Game.state.get("party", []) as Array).size() > 1:
		swap_lead()
	if InputMap.has_action("track_quest") and Input.is_action_just_pressed("track_quest") and not hero.moving:
		cycle_tracked()
		return
	if Input.is_action_just_pressed("confirm") and not hero.moving:
		if interact():
			return
	var d := _held_dir()
	if d == "":
		hero.rest()
		hero.turn_hold = 0.0
		return
	if not chain and hero.dir != d:
		hero.dir = d
		hero.turn_hold = 0.07
		_sync_hero()
		return
	if hero.turn_hold > 0.0:
		hero.turn_hold -= delta
		return
	var nc: Vector2i = hero.cell + DIRS[d]
	var bt := block_trigger_at(nc)
	if not bt.is_empty():
		hero.dir = d
		hero.rest()
		if bt.get("once", false):
			Game.set_flag(_trigger_key(bt, int(bt["_i"])), true)
		run_script(bt.get("script", ""))
		return
	var free := passable(nc)
	if not free and secrets.push(nc, d):
		free = true
		spd = WALK_SPEED
	if free:
		var o := hero.cell
		hero.start_move(d, spd)
		_move_followers(o, spd)
		if running and not ran:
			ran = true
			Tutorial.trigger("run")
	else:
		hero.dir = d
		hero.rest()
		if not in_bounds(nc):
			var ew := warp_at(hero.cell)
			if not ew.is_empty():
				_do_warp(ew)


func _on_arrive() -> bool:
	_sync_hero()
	var st: Dictionary = Game.state
	if not st.get("stats") is Dictionary:
		st["stats"] = {"battles": 0, "steps": 0}
	st["stats"]["steps"] = int(st["stats"].get("steps", 0)) + 1
	walked_steps += 1
	var period_tut := Towns.on_step(self)
	if int(st.get("repel", 0)) > 0:
		st["repel"] = int(st["repel"]) - 1
		if int(st["repel"]) <= 0:
			st["repel"] = 0
			Toast.push(I18n.t("world_repel_end"), UiKit.TEXT_DIM)
	var tile := tile_at(hero.cell)
	if tile == "tallgrass":
		for k in 4:
			fx.spawn("leaf", hero.position + Vector2(0, -6 * U))
		if def.get("encounters") is Dictionary and Tutorial.trigger("encounter"):
			return true
	var wp := warp_at(hero.cell)
	if not wp.is_empty():
		_do_warp(wp)
		return true
	if secrets.arrive(hero.cell):
		return true
	if _check_triggers():
		return true
	if period_tut:
		return true
	if _check_encounter():
		return true
	return false


func _do_warp(wp: Dictionary) -> void:
	Sfx.play("open" if tile_at(hero.cell) == "door" else "step")
	warp_to(str(wp.get("to", "")), int(wp.get("tx", -1)), int(wp.get("ty", -1)), str(wp.get("dir", hero.dir)), false)


func warp_to(id: String, x: int, y: int, facing: String = "down", from_script: bool = false, fade: bool = true) -> void:
	busy = true
	if fade:
		await Game.fade_out(0.25)
	load_map(id, x, y, facing, from_script)
	if fade:
		await get_tree().create_timer(0.05, false).timeout
		await Game.fade_in(0.25)
	busy = false
	cooldown = 0.05


func travel_to(id: String) -> void:
	var wp := WorldInfo.waystone_pos(id)
	var sp: Dictionary = Db.map(id).get("spawn", {"x": 2, "y": 2})
	var x := int(sp.get("x", 2))
	var y := int(sp.get("y", 2))
	if wp.x >= 0:
		x = wp.x
		y = wp.y + 1
	busy = true
	Sfx.play("magic")
	for k in 24:
		fx.spawn("sparkle", hero.position + Vector2(randf_range(-8, 8) * U, -12 * U))
	await get_tree().create_timer(0.35, false).timeout
	await Game.fade_out(0.35)
	load_map(id, x, y, "down", false)
	await get_tree().create_timer(0.1, false).timeout
	await Game.fade_in(0.35)
	for k in 24:
		fx.spawn("sparkle", hero.position + Vector2(randf_range(-8, 8) * U, -12 * U))
	Toast.push(I18n.t("ft_arrived", {"name": WorldInfo.ft_name(id)}), Color("#8ff0e0"), "waystone")
	busy = false


func _trigger_key(tg: Dictionary, i: int) -> String:
	return "trig_%s_%s" % [map_id, str(tg.get("id", i))]


func _check_triggers() -> bool:
	var list: Array = def.get("triggers", [])
	for i in list.size():
		var tg: Dictionary = list[i]
		if tg.get("block", false) or not _in_trigger(tg, hero.cell):
			continue
		var key := _trigger_key(tg, i)
		if tg.get("once", false) and Game.has_flag(key):
			continue
		if not ScriptRunner.eval_cond(tg.get("cond")):
			continue
		if tg.get("once", false):
			Game.set_flag(key, true)
		run_script(tg.get("script", ""))
		return true
	return false


func _run_enter_scripts() -> bool:
	if def.get("onEnter") != null and ScriptRunner.eval_cond(def.get("onEnterCond")):
		var key := "enter_" + map_id
		var once: bool = def.get("onEnterOnce", true) != false
		if not (once and Game.has_flag(key)):
			if once:
				Game.set_flag(key, true)
			run_script(def["onEnter"])
			return true
	return _check_triggers()


func _check_encounter() -> bool:
	var enc = def.get("encounters")
	if not enc is Dictionary or str(enc.get("region", "")) == "":
		return false
	var tile := tile_at(hero.cell)
	if grass_count > 0:
		if tile != "tallgrass":
			return false
	elif NO_ENCOUNTER.has(tile):
		return false
	if int(Game.state.get("repel", 0)) > 0:
		return false
	if grace > 0:
		grace -= 1
		return false
	var rate := float(enc.get("rate", 0.08))
	if randf() >= rate:
		return false
	var groups := _groups(str(enc["region"]))
	if groups.is_empty():
		return false
	var total := 0.0
	for g in groups:
		total += float(g.get("weight", 1))
	var r := randf() * total
	var pick: Dictionary = groups[0]
	for g in groups:
		r -= float(g.get("weight", 1))
		if r <= 0.0:
			pick = g
			break
	start_encounter((pick.get("enemies", []) as Array).duplicate())
	return true


func _groups(region: String) -> Array:
	var all = Db.encounters.get(region, [])
	var out := []
	if all is Array:
		for g in all:
			if g is Dictionary and g.get("enemies") is Array and not (g["enemies"] as Array).is_empty():
				var ok := true
				for e in g["enemies"]:
					if not Db.enemies.has(str(e)):
						ok = false
				if ok:
					out.append(g)
	return out


func start_encounter(enemies: Array) -> void:
	busy = true
	hero.emote("!", 0.8)
	Sfx.play("encounter")
	await get_tree().create_timer(0.35, false).timeout
	if Tutorial.trigger("encounter"):
		await Tutorial.wait_closed()
	await encounter_transition(false)
	Game.start_battle({
		"enemies": enemies,
		"bg": battle_bg(),
		"can_flee": true,
		"boss": false,
		"on_win": func(_d): after_battle(),
		"on_flee": func(_d): after_battle(),
		"on_lose": func(_d): _defeat(),
	})


func encounter_transition(boss: bool) -> void:
	shake(0.35, 4.0 if boss else 2.0)
	await trans.play(boss)


func on_battle_return(_result: String, _data: Variant) -> void:
	trans.reset()
	cam.make_current()
	after_battle()


func after_battle() -> void:
	busy = false
	trans.reset()
	grace = 3 + randi() % 4
	cooldown = 0.25
	rebuild_followers(false)
	refresh_state()


func _defeat() -> void:
	busy = true
	Party.heal_all()
	Game.add_gold(-int(Game.gold() * 0.25))
	var rp = Game.state.get("respawn")
	var target := {"map": map_id, "x": int(def.get("spawn", {}).get("x", 2)), "y": int(def.get("spawn", {}).get("y", 2)), "dir": "down"}
	if rp is Dictionary and Db.maps.has(str(rp.get("map", ""))):
		target = rp
	await warp_to(str(target["map"]), int(target.get("x", 2)), int(target.get("y", 2)), str(target.get("dir", "down")), true)
	busy = false
	run_script([{"narrate": I18n.t("world_defeat_wake")}])


func run_script(script: Variant) -> void:
	var cmds := ScriptRunner.resolve(script)
	if cmds.is_empty():
		return
	if runner.running:
		runner.run(cmds)
		return
	hud.set_script_mode(true)
	await runner.run(cmds)
	if not is_inside_tree():
		return
	hud.set_script_mode(false)
	cooldown = 0.15
	refresh_state()


func refresh_state() -> void:
	if hero == null:
		return
	for n in npcs:
		_refresh_npc(n)
	var obj_npc := WorldInfo.objective_npc()
	for n2 in npcs:
		n2.marker = obj_npc != "" and (n2.id == obj_npc or n2.char_id == obj_npc) and not n2.cloaked
	GuideMarks.refresh(self)
	secrets.refresh()
	AreaViva.refresh(self)
	rebuild_followers(false)
	Towns.check_pages()
	hud.refresh()


func _on_party_changed() -> void:
	if is_inside_tree():
		rebuild_followers(true)


func facing_cell() -> Vector2i:
	return hero.cell + DIRS[hero.dir]


func interact() -> bool:
	var f := facing_cell()
	var n := npc_at(f)
	if n != null:
		talk_to(n)
		return true
	if AreaViva.interact(self, f):
		return true
	var cr := GuideMarks.creature_at(self, f)
	if cr != null:
		run_script(cr.script_id())
		return true
	var ch := chest_at(f)
	if not ch.is_empty():
		open_chest(ch)
		return true
	var fo := field_target()
	if not fo.is_empty():
		use_field(fo)
		return true
	if secrets.interact(f):
		return true
	if f == waystone:
		use_waystone()
		return true
	var s := sign_at(f)
	if not s.is_empty():
		read_sign(s)
		return true
	var tl := tile_at(f)
	if tl == "stall" or tl == "table" or tl == "counter":
		var n2 := npc_at(f + DIRS[hero.dir])
		if n2 != null:
			talk_to(n2)
			return true
	return false


func talk_to(n: WorldActor) -> void:
	busy = true
	if Tutorial.trigger("talk"):
		await Tutorial.wait_closed()
	n.talking = true
	n.prev_dir = n.dir
	n.face_toward(hero.cell)
	Quests.notify({"type": "talk", "npc": n.id})
	if n.char_id != n.id:
		Quests.notify({"type": "talk", "npc": n.char_id})
	var script := ScriptRunner.resolve(Towns.npc_script(n.def))
	var shop = n.def.get("shop")
	if script.is_empty():
		if shop != null:
			script = [{"say": n.char_id, "expr": "happy", "text": I18n.t("world_shop_greet")}, {"shop": shop}]
		else:
			script = [{"say": n.char_id, "text": I18n.t("world_npc_generic_%d" % (1 + hash(n.id) % 3))}]
	elif shop != null and JSON.stringify(script).find("\"shop\"") < 0:
		script = script + [{"shop": shop}]
	busy = false
	await run_script(script)
	if not is_instance_valid(n):
		return
	n.talking = false
	if not n.wander and n.prev_dir != "":
		n.dir = n.prev_dir
	n.wander_t = randf_range(1.5, 3.5)


func open_chest(c: Dictionary) -> void:
	if c.get("opened", false):
		run_script([{"text": I18n.t("world_chest_empty")}])
		return
	busy = true
	if Tutorial.trigger("chest"):
		await Tutorial.wait_closed()
	Game.set_flag(_chest_key(c), true)
	c["opened"] = true
	c["bump"] = 0.3
	Sfx.play("open")
	await get_tree().create_timer(0.12, false).timeout
	var s: Sprite2D = c["sprite"]
	s.texture = Art.tile(artset, "chest_open", 0)
	var p := Vector2(int(c["x"]) * TS + 8 * U, int(c["y"]) * TS + 4 * U)
	for k in 18:
		fx.spawn("sparkle", p)
	await get_tree().create_timer(0.25, false).timeout
	var lines := []
	var item = c.get("item")
	if item != null and str(item) != "":
		var n := maxi(1, int(c.get("count", 1)))
		Inventory.add(str(item), n)
		Toast.push(I18n.t("got_item", {"item": Db.item_name(str(item)), "n": n}), Db.tier_color(str(Db.item(str(item)).get("tier", "common"))), str(Db.item(str(item)).get("icon", "bag")))
		lines.append({"text": I18n.t("world_found_item", {"item": Db.item_name(str(item)), "n": n})})
		Quests.notify({"type": "collect", "item": str(item)})
		Sfx.play("confirm")
	var gold := int(c.get("gold", 0))
	if gold > 0:
		Game.add_gold(gold)
		for k in 10:
			fx.spawn("coin", p)
		Sfx.play("coin")
		lines.append({"text": I18n.t("world_found_gold", {"n": gold})})
	if c.get("script") != null:
		lines.append_array(ScriptRunner.resolve(c["script"]))
	if lines.is_empty():
		lines.append({"text": I18n.t("world_chest_empty")})
	busy = false
	await run_script(lines)


func read_sign(s: Dictionary) -> void:
	busy = true
	if Tutorial.trigger("sign"):
		await Tutorial.wait_closed()
	busy = false
	Sfx.play("cursor")
	if s.get("script") != null:
		await run_script(s["script"])
	else:
		await run_script([{"text": I18n.tr_obj(s["text"]) if s.get("text") != null else I18n.t("world_sign_default")}])


func register_waystone(silent: bool = false) -> bool:
	if Game.state.is_empty() or not def.get("fastTravel", false):
		return false
	if not Game.state.get("fastTravel") is Dictionary:
		Game.state["fastTravel"] = {"unlocked": false, "points": []}
	var ft: Dictionary = Game.state["fastTravel"]
	if not ft.get("points") is Array:
		ft["points"] = []
	if (ft["points"] as Array).has(map_id):
		return false
	ft["points"].append(map_id)
	if not silent and ft.get("unlocked", false):
		Toast.push(I18n.t("ft_new_point", {"name": WorldInfo.ft_name(map_id)}), Color("#8ff0e0"), "waystone")
	hud.refresh()
	return true


func use_waystone() -> void:
	busy = true
	if Tutorial.trigger("waystone"):
		await Tutorial.wait_closed()
	register_waystone(false)
	for k in 14:
		fx.spawn("sparkle", Vector2(waystone.x * TS + 8 * U, waystone.y * TS - 4 * U))
	Sfx.play("magic")
	busy = false
	if not WorldInfo.ft_unlocked():
		await run_script([{"text": I18n.t("world_waystone_locked")}])
		return
	Game.set_flag("_ft_open", false)
	await run_script([
		{"text": I18n.t("world_waystone_use")},
		{"choice": [{"text": I18n.t("ui_yes"), "then": [{"flag": "_ft_open", "value": true}]}, {"text": I18n.t("ui_no"), "then": []}]},
	])
	if Game.has_flag("_ft_open"):
		Game.set_flag("_ft_open", false)
		open_fast_travel()


func open_fast_travel() -> Node:
	if Tutorial.trigger("fasttravel"):
		await Tutorial.wait_closed()
	Sfx.play("open")
	return Game.push_overlay(FAST_TRAVEL_SCENE)


func find_actor(id: String) -> WorldActor:
	if id == "" or id == "hero" or id == "player" or id == str(Game.state.get("hero", "aren")):
		return hero
	for n in npcs:
		if n.id == id:
			return n
	for n2 in npcs:
		if n2.char_id == id:
			return n2
	for f in followers:
		if f.id == id:
			return f
	return null


func face_actor(id: String, d: String) -> void:
	var a := find_actor(id)
	if a != null and DIRS.has(d):
		a.dir = d
		if a == hero:
			_sync_hero()


func set_npc_hidden(id: String, hide: bool) -> void:
	for n in npcs:
		if n.id == id or n.char_id == id:
			_refresh_npc(n)
			if not hide and n.cloaked and ScriptRunner.eval_cond(n.def.get("cond")):
				n.cloaked = false
			n.visible = not n.cloaked


func emote(id: String, icon: String) -> void:
	var a := find_actor(id)
	if a != null:
		a.emote(icon, 1.3)


func sparkle_hero() -> void:
	for k in 16:
		fx.spawn("sparkle", hero.position + Vector2(randf_range(-6, 6) * U, -12 * U))


func move_actor(id: String, path_str: String, spd: float = 0.0) -> void:
	var a := find_actor(id)
	if a == null:
		return
	var list := []
	for ch in path_str.to_upper():
		if PATH_DIRS.has(ch):
			list.append(PATH_DIRS[ch])
	a.path = list
	a.path_speed = spd
	var guard := 0
	while (not a.path.is_empty() or a.moving) and guard < 3000 and is_instance_valid(a):
		guard += 1
		await get_tree().process_frame
	if a == hero:
		_sync_hero()


class AnimLayer extends Node2D:
	var world: Node
	var last_frame := -1

	func _process(_delta: float) -> void:
		var f := int(world.t * 4.0)
		if f != last_frame:
			last_frame = f
			queue_redraw()

	func _draw() -> void:
		if world == null:
			return
		var f := maxi(last_frame, 0)
		for cell in world.anim_cells:
			var c: Vector2i = cell[0]
			var nm: String = cell[1]
			var ph := 0
			if nm == "flowers" or nm == "tallgrass":
				ph = (c.x * 3 + c.y * 5) % 4
			var tex: Texture2D = Art.tile(world.artset, nm, f + ph)
			if tex:
				draw_texture_rect(tex, Rect2(Vector2(c * TS), Vector2(TS, TS)), false)


class FxLayer extends Node2D:
	const K := 4.0
	var parts: Array = []

	func spawn(kind: String, p: Vector2) -> void:
		if parts.size() > 300:
			return
		var q := {"k": kind, "p": p / scale.x, "v": Vector2.ZERO, "life": 0.0, "max": 0.6, "c": Color.WHITE, "s": 1.0, "r": randf() * TAU}
		match kind:
			"dust":
				q["v"] = Vector2(randf_range(-15, 15), randf_range(-12, -5)) * K
				q["max"] = randf_range(0.3, 0.5)
				q["c"] = Color(0.9, 0.85, 0.75, 0.7)
				q["s"] = randf_range(3.0, 6.0)
			"sparkle":
				var a := randf() * TAU
				var sp := randf_range(10, 30)
				q["v"] = (Vector2(cos(a), sin(a)) * sp + Vector2(0, -10)) * K
				q["max"] = randf_range(0.6, 1.1)
				q["c"] = Color("#ffe9a0") if randf() < 0.5 else Color("#8ff0e0")
				q["s"] = randf_range(2.0, 4.0)
			"leaf":
				q["v"] = Vector2(randf_range(-25, 25), randf_range(-30, -15)) * K
				q["max"] = 0.5
				q["c"] = Color("#6ac060") if randf() < 0.5 else Color("#3a8a40")
			"coin":
				q["v"] = Vector2(randf_range(-30, 30), randf_range(-65, -40)) * K
				q["max"] = 0.8
				q["c"] = Color("#ffd24a")
			"rune":
				q["v"] = Vector2(randf_range(-5, 5), randf_range(-16, -8)) * K
				q["max"] = randf_range(1.0, 2.0)
				q["c"] = Color("#8ff0e0")
		parts.append(q)

	func _process(delta: float) -> void:
		for i in range(parts.size() - 1, -1, -1):
			var q: Dictionary = parts[i]
			q["life"] += delta
			if q["life"] >= q["max"]:
				parts.remove_at(i)
				continue
			q["p"] += q["v"] * delta
			q["r"] += delta * 6.0
			if q["k"] == "leaf" or q["k"] == "coin":
				q["v"].y += 140.0 * K * delta
			elif q["k"] == "sparkle":
				q["v"] *= 0.94
		queue_redraw()

	func _draw() -> void:
		var ink := Color("#22151e")
		for q in parts:
			var a := 1.0 - float(q["life"]) / float(q["max"])
			var c: Color = q["c"]
			c.a *= a
			var p: Vector2 = (q["p"] as Vector2).round()
			var s := float(q["s"])
			match str(q["k"]):
				"sparkle":
					var arm := roundf(s * (0.6 + 0.4 * a))
					var soft := Color(c.r, c.g, c.b, c.a * 0.45)
					draw_rect(Rect2(p + Vector2(-arm - 1, 0), Vector2(arm * 2 + 3, 1)), soft)
					draw_rect(Rect2(p + Vector2(0, -arm - 1), Vector2(1, arm * 2 + 3)), soft)
					draw_rect(Rect2(p + Vector2(-1, -1), Vector2(3, 3)), Color(c.r, c.g, c.b, c.a * 0.8))
					draw_rect(Rect2(p, Vector2(1, 1)), Color(1, 1, 1, c.a))
				"rune":
					draw_rect(Rect2(p + Vector2(-1, -3), Vector2(3, 7)), Color(c.r, c.g, c.b, c.a * 0.35))
					draw_rect(Rect2(p + Vector2(0, -2), Vector2(1, 5)), c)
					draw_rect(Rect2(p + Vector2(-1, -1), Vector2(3, 1)), c)
				"leaf":
					var dir := Vector2(cos(q["r"]), sin(q["r"]) * 0.5)
					var dk := Color(ink.r, ink.g, ink.b, c.a * 0.7)
					draw_line(p - dir * 4.0, p + dir * 4.0, dk, 4.0)
					draw_line(p - dir * 3.0, p + dir * 3.0, c, 2.0)
					draw_rect(Rect2(p - dir * 2.0, Vector2(1, 1)), Color(c.lightened(0.35).r, c.lightened(0.35).g, c.lightened(0.35).b, c.a))
				"coin":
					var wd := maxf(1.0, absf(cos(q["r"])) * 4.0)
					draw_rect(Rect2(p + Vector2(-wd - 1, -5), Vector2(wd * 2 + 2, 10)), Color(ink.r, ink.g, ink.b, c.a))
					draw_rect(Rect2(p + Vector2(-wd, -4), Vector2(wd * 2, 8)), c)
					draw_rect(Rect2(p + Vector2(-wd, -4), Vector2(maxf(1.0, wd), 2)), Color(1, 0.96, 0.7, c.a))
					draw_rect(Rect2(p + Vector2(-wd, 2), Vector2(wd * 2, 2)), Color(0.75, 0.5, 0.1, c.a))
				_:
					var soft2 := Color(c.r, c.g, c.b, c.a * 0.4)
					draw_rect(Rect2(p - Vector2(s, s) * 0.5 - Vector2(1, 1), Vector2(s + 2, s + 2)), soft2)
					draw_rect(Rect2(p - Vector2(s, s) * 0.5, Vector2(s, s)), c)


class WeatherLayer extends Node2D:
	var kind := ""
	var parts: Array = []
	var last_cam := Vector2.ZERO
	var has_cam := false
	var room := Rect2()
	var clip := Rect2()

	const TINTS := {
		"petals": ["leaves", ["#ffdce4", "#f6b4c4", "#e890a8", "#fff2f4"]],
		"petals_red": ["leaves", ["#c8302a", "#e85a40", "#f0a078", "#8c1a1c"]],
		"greens": ["leaves", ["#a4d078", "#72ac58", "#d8e890", "#4c8848"]],
		"spores": ["fireflies", ["#a0fff0", "#ffb8ec", "#c4d0ff", "#ffeab0"]],
	}
	var tints: Array = []

	func setup(k: String) -> void:
		kind = k
		tints = []
		if TINTS.has(k):
			kind = TINTS[k][0]
			tints = TINTS[k][1]
		parts.clear()
		has_cam = false
		var counts := {"leaves": 22, "snow": 90, "embers": 40, "rain": 110, "fireflies": 30, "dust": 36, "ash": 60}
		if kind == "":
			queue_redraw()
			return
		for i in int(counts.get(kind, 30)):
			parts.append(_new(true))

	func _new(initial: bool) -> Dictionary:
		var p := {"x": randf() * 640.0, "y": randf() * 360.0 if initial else -10.0, "t": randf() * 10.0, "vx": 0.0, "vy": 0.0, "s": 1.0, "c": Color.WHITE, "d": 1.0}
		match kind:
			"leaves":
				p["vx"] = randf_range(14, 32)
				p["vy"] = randf_range(18, 34)
				p["c"] = [Color("#e8a040"), Color("#d0603a"), Color("#f0c050"), Color("#9ac050")][randi() % 4]
				p["s"] = 2.0
			"snow":
				p["vx"] = randf_range(-8, -2)
				p["vy"] = randf_range(16, 42)
				p["s"] = 2.0 if randf() < 0.3 else 1.0
				p["d"] = randf_range(0.5, 1.2)
			"embers", "ash":
				if kind == "embers":
					p["y"] = randf() * 360.0 if initial else 370.0
					p["vy"] = -randf_range(14, 42)
					p["c"] = [Color("#ffb040"), Color("#ff7030"), Color("#ffe080")][randi() % 3]
				else:
					p["vy"] = randf_range(10, 24)
					p["c"] = Color("#a8a0b8")
				p["vx"] = randf_range(-6, 6)
				p["s"] = 2.0 if randf() < 0.25 else 1.0
			"rain":
				p["vx"] = -90.0
				p["vy"] = randf_range(420, 580)
				p["s"] = randf_range(8, 16)
				p["x"] = randf() * 760.0
				p["c"] = Color(0.7, 0.8, 1.0, 0.55)
			"fireflies":
				p["ox"] = p["x"]
				p["oy"] = p["y"] if initial else randf() * 360.0
				p["ph"] = randf() * TAU
				p["c"] = Color(0.95, 1.0, 0.6)
			_:
				p["vx"] = randf_range(6, 16)
				p["vy"] = randf_range(-2, 2)
				p["c"] = Color(0.85, 0.8, 0.7, 0.5)
		if not tints.is_empty():
			p["c"] = Color(tints[randi() % tints.size()])
		return p

	func advance(delta: float, cam_origin: Vector2) -> void:
		if kind == "":
			return
		var dc := Vector2.ZERO
		if has_cam:
			dc = cam_origin - last_cam
		last_cam = cam_origin
		has_cam = true
		for i in parts.size():
			var p: Dictionary = parts[i]
			p["t"] += delta
			var par: float = p["d"]
			if kind == "fireflies":
				p["ox"] += sin(p["t"] * 0.4 + i) * 6.0 * delta - dc.x
				p["oy"] += cos(p["t"] * 0.3 + i * 2) * 5.0 * delta - dc.y
				p["ox"] = fposmod(p["ox"] + 20.0, 680.0) - 20.0
				p["oy"] = fposmod(p["oy"] + 20.0, 400.0) - 20.0
				p["x"] = p["ox"] + sin(p["t"] * 1.3 + p["ph"]) * 10.0
				p["y"] = p["oy"] + cos(p["t"] * 1.1 + p["ph"]) * 8.0
				continue
			p["x"] -= dc.x * par
			p["y"] -= dc.y * par
			if kind == "leaves":
				p["x"] += (p["vx"] + sin(p["t"] * 2.0) * 16.0) * delta
				p["y"] += p["vy"] * delta
			elif kind == "snow":
				p["x"] += (p["vx"] + sin(p["t"] * 1.5 + i) * 8.0) * delta * par
				p["y"] += p["vy"] * delta * par
			else:
				p["x"] += (p["vx"] + sin(p["t"] * 2.0 + i) * 6.0) * delta
				p["y"] += p["vy"] * delta
			if p["y"] > 380.0 or p["y"] < -30.0 or p["x"] < -40.0 or p["x"] > 780.0:
				var np := _new(false)
				if p["x"] < -40.0:
					np["x"] = 650.0
					np["y"] = randf() * 360.0
				elif p["x"] > 780.0:
					np["x"] = -10.0
					np["y"] = randf() * 360.0
				if p["y"] < -30.0 and kind != "embers":
					np["y"] = 370.0 if kind == "embers" else -10.0
				parts[i] = np
		queue_redraw()

	func _draw() -> void:
		if kind == "":
			return
		var use_clip := clip.size.x > 0.0
		for p in parts:
			var pos := (Vector2(p["x"], p["y"]) * 2.0).round() * 0.5
			if use_clip and not clip.has_point(pos):
				continue
			match kind:
				"rain":
					draw_line(pos, pos + Vector2(-2, p["s"]), p["c"], 0.5)
				"fireflies":
					var a := 0.5 + 0.5 * sin(p["t"] * 3.0 + p["ph"])
					draw_rect(Rect2(pos - Vector2(1.5, 1.5), Vector2(4, 4)), Color(p["c"], 0.16 * a))
					draw_rect(Rect2(pos - Vector2(0.5, 0.5), Vector2(2, 2)), Color(p["c"], 0.45 * a))
					draw_rect(Rect2(pos, Vector2(1, 1)), Color((p["c"] as Color).lightened(0.4), 0.95 * a))
				"snow":
					var sz := float(p["s"])
					draw_rect(Rect2(pos - Vector2(0.5, 0.5), Vector2(sz + 1.0, sz + 1.0)), Color(0.85, 0.9, 1.0, 0.3))
					draw_rect(Rect2(pos, Vector2(sz, sz)), Color(1, 1, 1, 0.9))
				"leaves":
					var flip := sin(p["t"] * 4.0) > 0.0
					var lc: Color = p["c"]
					draw_rect(Rect2(pos - Vector2(0.5, 0.5), Vector2(3.5, 2.5) if flip else Vector2(2.5, 3.5)), lc.darkened(0.45))
					draw_rect(Rect2(pos, Vector2(2.5, 1.5) if flip else Vector2(1.5, 2.5)), lc)
					draw_rect(Rect2(pos, Vector2(1.0, 0.5)), lc.lightened(0.3))
				_:
					var c2: Color = p["c"]
					var sz2 := float(p["s"]) * 1.2
					draw_rect(Rect2(pos - Vector2(0.5, 0.5), Vector2(sz2 + 1.0, sz2 + 1.0)), Color(c2.r, c2.g, c2.b, c2.a * 0.3))
					draw_rect(Rect2(pos, Vector2(sz2, sz2)), c2)
					draw_rect(Rect2(pos, Vector2(0.5, 0.5)), c2.lightened(0.4))
