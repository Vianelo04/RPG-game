extends "res://scenes/menu/tabs/TabBase.gd"

const WORLD_MAP := "res://scenes/world/WorldMap.tscn"
const MINI := Rect2(0, 0, 216, 200)
const TILE_COLORS := {
	"grass": "#3f7a3a", "tree": "#1d4528", "water": "#2f5fa8", "path": "#b49464", "house": "#7a4a3a", "door": "#4a2e18",
	"rock": "#6a6a74", "flowers": "#5f9e4c", "fence": "#7a5a3a", "bridge": "#8a6a3a", "sand": "#d8c088", "wall": "#3e3a52",
	"floor": "#7a6a58", "chest": "#f0c850", "sign": "#9a7a4a", "tallgrass": "#4c9238", "lava": "#e0502a", "ice": "#a8d8f0",
	"pillar": "#8a8aa0", "roof": "#a04a3a", "lamp": "#e8d070", "table": "#7a5030", "bookshelf": "#5a3a2a", "stall": "#a06a3a",
	"gravestone": "#8a8a8a", "mushroom": "#c05a8a", "crystal": "#8ae0f0", "snow": "#e8eef8", "stairs": "#5a5a64",
}

var _cache: Dictionary = {}
var _dot: ColorRect


func minimap_texture(map_id: String) -> Array:
	if _cache.has(map_id):
		return _cache[map_id]
	var mp: Dictionary = Db.maps.get(map_id, {})
	var rows: Array = mp.get("rows", []) if mp.get("rows") is Array else []
	if rows.is_empty():
		return []
	var h := rows.size()
	var w := 0
	for r in rows:
		w = maxi(w, str(r).length())
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	img.fill(Color.from_string(str(mp.get("bg", "#101828")), UiKit.NAVY_DARK))
	for y in h:
		var line := str(rows[y])
		for x in line.length():
			var name := Art.tile_for_char(line[x])
			img.set_pixel(x, y, Color.from_string(str(TILE_COLORS.get(name, "#3f7a3a")), Color.DIM_GRAY))
	var out := [ImageTexture.create_from_image(img), Vector2i(w, h)]
	_cache[map_id] = out
	return out


func build() -> void:
	var map_id := str(Game.state.get("map", "")) if not Game.state.is_empty() else ""
	add(K.box(MINI, UiKit.NAVY_DARK, K.SUB_BORDER, 0))
	var mm := minimap_texture(map_id)
	if not mm.is_empty():
		var sz: Vector2i = mm[1]
		var sc := maxi(1, int(floor(minf((MINI.size.x - 16) / float(sz.x), (MINI.size.y - 16) / float(sz.y)))))
		var dsz := Vector2(sz.x * sc, sz.y * sc)
		var origin := (MINI.position + (MINI.size - dsz) / 2.0).floor()
		add(K.rect(Rect2(origin - Vector2(1, 1), dsz + Vector2(2, 2)), UiKit.GOLD_DIM))
		var tr := TextureRect.new()
		tr.texture = mm[0]
		tr.position = origin
		tr.size = dsz
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_SCALE
		tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add(tr)
		var px := int(Game.state.get("x", 0))
		var py := int(Game.state.get("y", 0))
		add(K.rect(Rect2(origin + Vector2(px * sc - 1, py * sc - 1), Vector2(sc + 2, sc + 2)), UiKit.OUTLINE))
		_dot = K.rect(Rect2(origin + Vector2(px * sc, py * sc), Vector2(sc, sc)), Color.WHITE)
		add(_dot)
		var tw := _dot.create_tween().set_loops()
		tw.set_ignore_time_scale(true)
		tw.tween_property(_dot, "color", UiKit.GOLD, 0.4)
		tw.tween_property(_dot, "color", Color.WHITE, 0.4)
	var dx := MINI.size.x + 8
	var dw := W - dx
	var x := dx + 8
	var iw := dw - 16
	add(K.box(Rect2(dx, 0, dw, H)))
	add(K.lbl(I18n.t("menu_map_here"), UiKit.TEXT_DIM, Vector2(x, 4), iw))
	var ic := K.icon("map")
	ic.position = Vector2(x, 22)
	ic.size = Vector2(16, 16)
	add(ic)
	add(K.lbl(Db.map_name(map_id), UiKit.GOLD, Vector2(x + 20, 22), iw - 20))
	add(K.lbl(I18n.t("world_objective"), UiKit.TEXT_DIM, Vector2(x, 44), iw))
	var obj := Quests.objective()
	add(K.para(obj if obj != "" else I18n.t("world_no_objective"), Vector2(x, 60), iw, UiKit.TEXT, 2))
	add(K.rect(Rect2(dx + 6, 96, dw - 12, 1), K.SUB_BORDER))
	add(K.lbl(I18n.t("menu_map_discovered"), UiKit.TEXT_DIM, Vector2(x, 100), iw))
	var pts := discovered()
	var cols := 1 if pts.size() <= 3 else 2
	for i in mini(pts.size(), 3 * cols):
		var col := i / 3
		var rw := i % 3
		var cw := iw / float(cols)
		var wx := x + col * cw
		var wi := K.icon("waystone")
		wi.position = Vector2(wx, 118 + rw * 17)
		wi.size = Vector2(16, 16)
		add(wi)
		var here := str(pts[i]) == map_id
		add(K.lbl(Db.map_name(str(pts[i])), UiKit.GOLD if here else UiKit.TEXT, Vector2(wx + 20, 118 + rw * 17), cw - 24))
	var can := ResourceLoader.exists(WORLD_MAP)
	add(K.lbl(I18n.t("menu_map_open") if can else I18n.t("menu_map_unavailable"), UiKit.GOOD if can and focused else UiKit.TEXT_DISABLED, Vector2(x, H - 20), iw, HORIZONTAL_ALIGNMENT_RIGHT))


func _exit_tree() -> void:
	_cache.clear()


func discovered() -> Array:
	var out := []
	var ft = Game.state.get("fastTravel", {})
	if ft is Dictionary and ft.get("points") is Array:
		for p in ft["points"]:
			if Db.maps.has(str(p)) and not out.has(str(p)):
				out.append(str(p))
	return out


func handle(ev: InputEvent) -> bool:
	if K.pressed(ev, "confirm"):
		if ResourceLoader.exists(WORLD_MAP):
			Sfx.play("open")
			var ov: Node = Game.push_overlay(WORLD_MAP, {"from": "menu"})
			if ov != null and menu is CanvasItem:
				menu.visible = false
				ov.tree_exited.connect(_on_map_closed)
		else:
			Sfx.play("error")
		return true
	return false


func _on_map_closed() -> void:
	if is_instance_valid(menu) and menu.is_inside_tree():
		menu.visible = true


func hints() -> Array:
	return [["Z", I18n.t("hint_open")], ["X", I18n.t("ui_back")]]
