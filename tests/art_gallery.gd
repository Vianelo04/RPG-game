extends Node

const SHOTS := "/home/user/spec/godot_shots"

var layer: CanvasLayer
var root: Node2D
var shot_index := 0
var errors := 0


func _ready() -> void:
	if scene_file_path != "":
		run.call_deferred(get_tree())


func run(tree: SceneTree) -> void:
	layer = CanvasLayer.new()
	layer.layer = 50
	add_child(layer)
	await tree.process_frame
	check_api()
	await page_walk(tree)
	await page_battlers(tree, ["aren", "brann", "sef", "mira", "kael", "tova"], ["limo_tutorial", "lobinho_cinza", "morcego_vaga", "bandido_trilha", "broto_espinho", "vagalume_cinza"])
	await page_battlers(tree, ["lyra", "edda", "caelum_herald"], ["capitao_varrick", "lyra_corrompida", "caelum", "golem_cristal", "lobo_alfa", "soldado_rubro", "mago_rubro", "esqueleto_mineiro"])
	await page_portraits(tree)
	await page_map(tree, "vila_aurora", Vector2i(2, 0))
	await page_map(tree, "trilha_vagalumes", Vector2i(0, 0))
	await page_map(tree, "casa_aren", Vector2i(0, 0))
	await page_map(tree, "picos_gelidos", Vector2i(0, 0))
	await page_map(tree, "fortaleza_rubra", Vector2i(0, 0))
	await page_battle(tree, "field", ["aren", "brann", "mira", "sef"], ["limo_orvalho", "lobinho_cinza", "morcego_vaga"])
	await page_battle(tree, "castle", ["aren", "kael", "tova", "mira"], ["capitao_varrick", "soldado_rubro"])
	await page_battle(tree, "void", ["aren", "brann", "sef", "kael"], ["devorador_auroras"])
	await page_misc(tree)
	print("ART_GALLERY shots=%d errors=%d" % [shot_index, errors])
	tree.quit(0 if errors == 0 else 1)


func check_api() -> void:
	for id in Db.characters.keys():
		if Art.walk(id).get_frame_count("walk_down") < 4:
			errors += 1
			printerr("walk frames ", id)
		if Art.portrait(id, "happy") == null or Art.portrait(id, "sad", true) == null:
			errors += 1
			printerr("portrait ", id)
	for id in Db.enemies.keys():
		var sf := Art.battler(id)
		for p in ["idle", "attack", "cast", "hurt", "dead", "guard", "victory"]:
			if not sf.has_animation(p) or sf.get_frame_count(p) == 0:
				errors += 1
				printerr("battler ", id, " ", p)
	for m in Db.maps.values():
		for row in m.get("rows", []):
			for ch in str(row):
				if Art.tile(str(m.get("tileset", "grass")), Art.tile_for_char(ch), 0) == null:
					errors += 1
	if Art.tile("grass", "water", 3) == null or Art.tile_tall("forest", "tree") == null:
		errors += 1
	if Art.icon("potion") == null or Art.logo() == null or Art.battle_bg_layers("cave").size() != 4:
		errors += 1
	if Art.cg("nonexistent") != null:
		errors += 1


func clear_page(color: Color) -> void:
	if root != null:
		root.queue_free()
	root = Node2D.new()
	layer.add_child(root)
	var bg := ColorRect.new()
	bg.color = color
	bg.size = Vector2(640, 360)
	root.add_child(bg)


func shot(tree: SceneTree, name: String) -> void:
	for i in 6:
		await tree.process_frame
	await RenderingServer.frame_post_draw
	shot_index += 1
	var img := get_viewport().get_texture().get_image()
	DirAccess.make_dir_recursive_absolute(SHOTS)
	img.save_png("%s/art_gallery_%02d_%s.png" % [SHOTS, shot_index, name])


func spr(tex: Texture2D, pos: Vector2, scale := 1.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = tex
	s.centered = false
	s.position = pos
	s.scale = Vector2(scale, scale)
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(s)
	return s


func anim(frames: SpriteFrames, a: String, pos: Vector2, frame := 0, scale := 1.0, flip := false) -> AnimatedSprite2D:
	var s := AnimatedSprite2D.new()
	s.sprite_frames = frames
	s.animation = a
	s.frame = frame
	s.centered = false
	s.flip_h = flip
	s.position = pos
	s.scale = Vector2(scale, scale)
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(s)
	return s


func label(text: String, pos: Vector2, size := 8) -> void:
	var l := Label.new()
	l.text = text
	l.position = pos
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", Color(1, 0.9, 0.6))
	root.add_child(l)


func page_walk(tree: SceneTree) -> void:
	clear_page(Color("3d8442"))
	var ids: Array = Db.characters.keys()
	var i := 0
	for id in ids:
		var x := 6 + (i % 11) * 58
		var y := 4 + int(i / 11) * 52
		var sf := Art.walk(id)
		var hk := 1.0 if bool(Art.walk_info(id).get("hd", false)) else 2.0
		anim(sf, "idle_down", Vector2(x, y), 0, hk * 0.75)
		anim(sf, "walk_right", Vector2(x + 28, y), 1, hk * 0.5)
		anim(sf, "idle_up", Vector2(x + 28, y + 24), 0, hk * 0.5)
		i += 1
	var hx := 6
	for d in ["down", "left", "right", "up"]:
		for f in 4:
			anim(Art.walk("aren"), "walk_" + d, Vector2(hx, 296), f * 2, 0.75)
			hx += 36
	await shot(tree, "walk")


func page_battlers(tree: SceneTree, allies: Array, enemies: Array) -> void:
	clear_page(Color("2a2848"))
	var poses := ["idle", "attack", "cast", "hurt", "guard", "victory", "dead"]
	var y := 2
	for id in allies:
		var sf := Art.battler(id)
		var x := 330
		for p in poses:
			anim(sf, p, Vector2(x, y), mini(1, sf.get_frame_count(p) - 1), 1.0)
			x += 44
		y += 50
	y = 2
	var col := 0
	for id in enemies:
		var sf := Art.battler(id)
		var sz := Art.battler_size(id)
		var sc := 1.0 if sz.y <= 64 else 0.5
		var x := 2 + col * 160
		anim(sf, "idle", Vector2(x, y), 0, sc)
		anim(sf, "attack", Vector2(x + sz.x * sc, y), 1, sc)
		col += 1
		if col >= 2:
			col = 0
			y += int(66)
	await shot(tree, "battlers")


func page_portraits(tree: SceneTree) -> void:
	clear_page(Color("141028"))
	var exprs := ["neutral", "happy", "sad", "angry", "surprised", "determined", "smirk", "hurt"]
	var y := 2
	for id in ["aren", "lyra", "mira"]:
		var x := 2
		for e in exprs:
			spr(Art.portrait(id, e), Vector2(x, y), 0.8)
			x += 79
		y += 80
	var x2 := 2
	for id in ["brann", "sef", "kael", "tova", "edda", "oswin", "caelum", "varrick"]:
		spr(Art.portrait(id, "neutral", id == "edda"), Vector2(x2, 244), 0.8)
		x2 += 79
	await shot(tree, "portraits")


func page_map(tree: SceneTree, map_id: String, origin: Vector2i) -> void:
	clear_page(Color.BLACK)
	var m: Dictionary = Db.maps.get(map_id, {})
	var rows: Array = m.get("rows", [])
	var ts := str(m.get("tileset", "grass"))
	var k := 32.0 / float(Art.tile_size())
	var tall: Array = []
	for y in range(0, mini(12, rows.size() - origin.y)):
		var row := str(rows[y + origin.y])
		for x in range(0, mini(20, row.length() - origin.x)):
			var n := Art.tile_for_char(row[x + origin.x])
			spr(Art.tile(ts, n, 1), Vector2(x * 32, y * 32), k)
			if n == "lamp" or n == "pillar" or n == "crystal":
				tall.append([n, x, y])
	for t in tall:
		var tex := Art.tile_tall(ts, t[0])
		if tex != null:
			spr(Art.tile(ts, "floor" if ts in ["cave", "castle", "ruins", "interior"] else "grass", 0), Vector2(t[1] * 32, t[2] * 32), k)
			spr(tex, Vector2(t[1] * 32 - (tex.get_width() * k - 32) * 0.5, (t[2] + 1) * 32 - tex.get_height() * k), k)
	var sp: Dictionary = m.get("spawn", {"x": 5, "y": 5})
	var px := int(sp.get("x", 5)) - origin.x
	var py := int(sp.get("y", 5)) - origin.y
	px = clampi(px, 1, 18)
	py = clampi(py, 1, 10)
	var wk := 1.0 if bool(Art.walk_info("aren").get("hd", false)) else 2.0
	var wo := -32.0 if wk == 1.0 else -16.0
	anim(Art.walk("aren"), "idle_down", Vector2(px * 32 - (16 if wk == 1.0 else 0), py * 32 + wo), 0, wk)
	anim(Art.walk("edda"), "idle_left", Vector2((px + 2) * 32 - (16 if wk == 1.0 else 0), py * 32 + wo), 0, wk)
	anim(Art.walk("mira"), "walk_right", Vector2((px - 2) * 32 - (16 if wk == 1.0 else 0), py * 32 + wo), 1, wk)
	await shot(tree, "map_" + map_id)


func page_battle(tree: SceneTree, bg: String, allies: Array, enemies: Array) -> void:
	clear_page(Color.BLACK)
	for t in Art.battle_bg_layers(bg):
		spr(t, Vector2.ZERO, 1.0)
	var i := 0
	for id in allies:
		anim(Art.battler(id), "idle" if i != 1 else "cast", Vector2(430 + i * 22, 130 + i * 44), 0, 2.0)
		i += 1
	i = 0
	for id in enemies:
		var sz := Art.battler_size(id)
		var sc := 2.0 if sz.y <= 64 else 1.5
		if sz.y > 100:
			sc = 1.5
		anim(Art.battler(id), "idle", Vector2(60 + (i % 2) * 70, 260 - sz.y * sc + i * 20), 0, sc)
		i += 1
	await shot(tree, "battle_" + bg)


func page_misc(tree: SceneTree) -> void:
	clear_page(Color("1a1836"))
	spr(Art.logo(), Vector2(10, 4), 1.0)
	var names: Array = Art.manifest.get("icons", {}).get("names", {}).keys()
	var i := 0
	for n in names:
		spr(Art.icon(n), Vector2(10 + (i % 20) * 30, 120 + int(i / 20) * 30), 2.0)
		i += 1
	var x := 10
	for ts in ["grass", "town", "forest", "cave", "snow", "desert", "castle", "ruins", "interior"]:
		var j := 0
		for n in ["grass", "path", "water", "wall", "floor", "tree", "flowers", "tallgrass", "chest", "roof", "house", "door"]:
			spr(Art.tile(ts, n, 0), Vector2(x + (j % 4) * 17, 220 + int(j / 4) * 17), 1.0)
			j += 1
		var tl := Art.tile_tall(ts, "tree")
		if tl != null:
			spr(tl, Vector2(x + 20, 275), 1.0)
		x += 70
	await shot(tree, "misc")
