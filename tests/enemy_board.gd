extends Node

const OUT := "/mnt/project-files/prints-r3"
const SHOTS := "/tmp/bsshots"

const SHEETS := [
	{"file": "inimigos_estilo_1_inicio", "title": "Inimigos comuns: Campos, Bosque e Minas", "ids": ["limo_tutorial", "limo_orvalho", "limo_cristal", "morcego_vaga", "morcego_cristal", "broto_espinho", "cogumelo_sussurro", "lobinho_cinza", "lobo_cinzento", "vagalume_cinza", "espirito_folha", "javali_cinza", "bandido_trilha", "contrabandista", "golem_seixo", "esqueleto_mineiro", "escaravelho_cristal"]},
	{"file": "inimigos_estilo_2_costa_vale_ermo", "title": "Inimigos comuns: Costa Leste, Vale Fundo e Ermo de Ambar", "ids": ["caranguejo_cinza", "gaivota_cinza", "afogado", "capanga_mao", "canhao_cinza", "brasa_viva", "lobo_carvao", "toupeira_cinza", "desertor_rubro", "escorpiao_ambar", "serpe_areia", "saqueador_ambar", "harpia_menor", "cavaleiro_aldren"]},
	{"file": "inimigos_estilo_3_norte_imperio_veu", "title": "Inimigos comuns: Norte, Imperio, Ruinas e Veu", "ids": ["lobo_neve", "espirito_geada", "urso_gelido", "serpe_gelo", "cacador_cinza", "soldado_rubro", "besteiro_rubro", "mago_rubro", "sacerdote_rubro", "cao_guerra", "sentinela_celeste", "espectro_ruina", "draco_cinza", "cavaleiro_ossos", "harpia_cinza", "acolito_veu", "cavaleiro_veu", "devorador_cinzas", "eco_sombrio", "serpe_cinzas"]},
	{"file": "inimigos_estilo_4_posjogo", "title": "Inimigos comuns: Pos-jogo", "ids": ["lobo_aurora", "cervo_boreal", "coruja_estelar", "golem_musgo", "fada_boreal", "centelha_errante", "cinza_primeva", "espectro_faminto", "cavaleiro_primevo", "serpe_abissal", "fome_alada", "boca_abissal", "arauto_faminto", "sentinela_vazio", "armadura_viva", "espelho_aurora", "quimera_torre", "cervo_dourado"]},
	{"file": "inimigos_estilo_5_chefes", "title": "Chefes da historia", "boss": true, "ids": ["lobo_alfa", "rainha_cogumelo", "golem_cristal", "chefe_contrabando", "mao_torta", "colosso_brasa", "harpia_ambar", "kael_rival", "fera_branca", "capitao_varrick", "grifo_negro", "lyra_corrompida", "caelum", "caelum_arauto"]},
	{"file": "leva2_inimigos", "title": "Leva 2: inimigos novos", "ids": ["capanga_mao", "contrabandista", "saqueador_ambar", "desertor_rubro", "cacador_cinza", "bandido_trilha", "mago_rubro", "sacerdote_rubro", "acolito_veu", "afogado", "esqueleto_mineiro", "cavaleiro_ossos", "limo_orvalho", "morcego_vaga", "lobo_cinzento", "cogumelo_sussurro", "javali_cinza", "broto_espinho"]},
	{"file": "leva3_inimigos", "title": "Leva 3: inimigos novos", "ids": ["morcego_cristal", "golem_seixo", "escaravelho_cristal", "gaivota_cinza", "canhao_cinza", "vagalume_cinza", "espirito_folha", "toupeira_cinza", "escorpiao_ambar", "serpe_areia", "harpia_menor", "cavaleiro_veu", "espirito_geada", "urso_gelido", "serpe_gelo", "cervo_boreal", "coruja_estelar", "fada_boreal"]},
	{"file": "leva4_inimigos", "title": "Leva 4: inimigos novos", "ids": ["sentinela_celeste", "espectro_ruina", "draco_cinza", "harpia_cinza", "devorador_cinzas", "eco_sombrio", "serpe_cinzas", "golem_musgo", "espectro_faminto", "cavaleiro_primevo", "serpe_abissal", "fome_alada", "arauto_faminto", "sentinela_vazio", "armadura_viva", "espelho_aurora", "quimera_torre", "cervo_dourado"]},
	{"file": "leva5_inimigos", "title": "Leva 5: inimigos novos", "ids": ["lobinho_cinza", "lobo_neve", "cao_guerra", "lobo_carvao", "lobo_aurora", "caranguejo_cinza", "limo_tutorial", "limo_cristal", "brasa_viva", "centelha_errante", "cinza_primeva", "boca_abissal"]},
	{"file": "leva5_chefes", "title": "Leva 5: chefes e viloes", "boss": true, "ids": ["fera_branca", "grifo_negro", "mestre_forja", "guardiao_corredor", "vigia_cume", "campeao_aurora", "capitao_varrick", "eco_varrick", "chefe_contrabando", "mao_torta", "caelum", "eco_caelum", "caelum_arauto", "lyra_corrompida", "eco_lyra", "sentinela_primeva"]},
	{"file": "leva2_chefes", "title": "Leva 2: chefes novos", "boss": true, "ids": ["lobo_alfa", "golem_cristal", "colosso_brasa", "harpia_ambar", "rainha_cogumelo", "devorador_auroras", "sombra_devorador", "eco_lobo_alfa", "eco_golem"]},
	{"file": "inimigos_estilo_6_chefes_posjogo", "title": "Chefes do pos-jogo", "boss": true, "ids": ["sombra_devorador", "eco_lobo_alfa", "eco_golem", "sentinela_primeva", "eco_varrick", "mestre_forja", "guardiao_corredor", "eco_lyra", "vigia_cume", "eco_caelum", "devorador_auroras", "campeao_aurora"]},
]

var tree: SceneTree
var root2d: Node2D
var only := -1
var stats := {"mapa": [], "novo": [], "prov": []}


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--sheet="):
			only = int(str(a).substr(8))
	await tree.process_frame
	DirAccess.make_dir_recursive_absolute(OUT)
	DirAccess.make_dir_recursive_absolute(SHOTS)
	Game.new_game("Aren")
	I18n.set_lang("pt")
	if tree.current_scene is CanvasItem:
		(tree.current_scene as CanvasItem).visible = false
	for i in SHEETS.size():
		if only >= 0 and i != only:
			continue
		await _sheet(SHEETS[i])
	print("ENEMY_BOARD mapa=%d novo=%d prov=%d" % [stats["mapa"].size(), stats["novo"].size(), stats["prov"].size()])
	print("ENEMY_BOARD_PROV " + ",".join(stats["prov"]))
	print("ENEMY_BOARD_NOVO " + ",".join(stats["novo"]))
	print("ENEMY_BOARD_MAPA " + ",".join(stats["mapa"]))
	tree.quit(0)


func _kind(id: String) -> String:
	if Art.enemy_art(id) != "":
		return "novo"
	if Art.map_battler_id(id, false) != "":
		return "mapa"
	var files: Dictionary = Art._m("battler").get("files", {})
	if bool(files.get(id, {}).get("px", false)):
		return "novo"
	return "prov"


func _scale_for(u: Dictionary, id: String) -> float:
	var sz := Art.battler_size(id)
	if Art.map_battler_id(id, false) != "":
		return BattleUnit.MAP_SCALE
	var boss: bool = u.get("boss", false)
	if Art.battler_res(id) > 1.0:
		return 1.0 if boss else 0.5
	if boss:
		return 2.0 if sz.y <= 64 else 1.5
	return 1.5 if sz.y <= 64 else 1.0


func _label(parent: Node, text: String, pos: Vector2, w: float, col: Color, size: int = 16, align := HORIZONTAL_ALIGNMENT_CENTER) -> Label:
	var l := Label.new()
	l.text = text
	l.position = pos
	l.size = Vector2(w, 20)
	l.horizontal_alignment = align
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.add_theme_font_override("font", UiKit.font())
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", col)
	l.add_theme_color_override("font_outline_color", Color(0.02, 0.02, 0.05))
	l.add_theme_constant_override("outline_size", 4)
	parent.add_child(l)
	return l


func _tag(parent: Node, kind: String, center: Vector2) -> void:
	var txt: String = {"mapa": "sprite do mapa", "novo": "arte nova", "prov": "provisorio"}[kind]
	var col: Color = {"mapa": Color("#5aa8ff"), "novo": Color("#5ed27a"), "prov": Color("#ff9a3a")}[kind]
	var w := float(txt.length() * 8 + 8)
	var r := ColorRect.new()
	r.color = Color(col, 0.9)
	r.position = Vector2(roundf(center.x - w * 0.5), center.y)
	r.size = Vector2(w, 17)
	parent.add_child(r)
	var l := _label(parent, txt, r.position + Vector2(0, -1), w, Color("#10121a"), 16)
	l.remove_theme_constant_override("outline_size")


func _sheet(sh: Dictionary) -> void:
	if root2d:
		root2d.queue_free()
		await tree.process_frame
	var ids: Array = sh["ids"]
	var boss: bool = sh.get("boss", false)
	var units: Array = []
	var holder := Node2D.new()
	tree.root.add_child(holder)
	root2d = holder
	var units_root := Node2D.new()
	units_root.z_index = 5
	units_root.y_sort_enabled = true
	holder.add_child(units_root)
	for i in ids.size():
		var id := str(ids[i])
		var u := Combat.make_enemy(id, i)
		var v := BattleUnit.new()
		v.setup(u, _scale_for(u, id))
		v.show_overhead = false
		units_root.add_child(v)
		units.append({"id": id, "u": u, "v": v, "kind": _kind(id)})
	var aren_u := Combat.make_ally("aren", 0)
	var cand := [Vector2i(1280, 720), Vector2i(1600, 900), Vector2i(1920, 1080)]
	var size: Vector2i = cand[0]
	var rows: Array = []
	for c in cand:
		size = c
		rows = _pack(units, c, boss)
		if not rows.is_empty():
			break
	get_window().size = size * 2
	get_window().content_scale_size = size
	await tree.process_frame
	var bg := ColorRect.new()
	bg.size = Vector2(size)
	bg.color = Color("#1b1f2e")
	bg.z_index = -20
	holder.add_child(bg)
	var grad := ColorRect.new()
	grad.size = Vector2(size.x, 74)
	grad.color = Color("#11131d")
	grad.z_index = -19
	holder.add_child(grad)
	var ui := Node2D.new()
	ui.z_index = 30
	holder.add_child(ui)
	_label(ui, sh["title"], Vector2(16, 6), size.x - 32, Color("#ffe9a8"), 32, HORIZONTAL_ALIGNMENT_LEFT)
	var lx := 16.0
	for k in ["mapa", "novo", "prov"]:
		_tag(ui, k, Vector2(lx + 70, 50))
		lx += 160.0
	var layers := Art.battle_bg_layers("field")
	var ground: Texture2D = layers[3] if layers.size() > 3 else null
	for r in rows:
		var base: float = r["base"]
		var top: float = r["top"]
		var strip := Node2D.new()
		strip.z_index = -10
		holder.add_child(strip)
		var back := ColorRect.new()
		back.position = Vector2(0, top)
		back.size = Vector2(size.x, base - top)
		back.color = Color("#262b3f")
		strip.add_child(back)
		if ground:
			var gx := 0.0
			while gx < size.x:
				var s := Sprite2D.new()
				s.texture = ground
				s.centered = false
				s.region_enabled = true
				s.region_rect = Rect2(0, 214, 640, 40)
				s.position = Vector2(gx, base - 16)
				s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
				strip.add_child(s)
				gx += 640.0
		for it in r["items"]:
			var v: BattleUnit = it["v"]
			var x: float = it["x"]
			v.home = Vector2(roundf(x - v.cx()), base)
			v._apply()
			if it.has("id"):
				_label(ui, str(it["u"]["name"]), Vector2(x - 74, base + 8), 148, Color("#f4f0e8"), 13 if str(it["u"]["name"]).length() > 17 else 16)
				_tag(ui, it["kind"], Vector2(x, base + 50))
				stats[it["kind"]].append(it["id"])
		var av := BattleUnit.new()
		av.setup(aren_u, BattleUnit.MAP_SCALE)
		av.show_overhead = false
		units_root.add_child(av)
		av.home = Vector2(roundf(size.x - 40.0 - av.cx()), base)
		av._apply()
		_label(ui, "Aren", Vector2(size.x - 40 - 40, base + 8), 80, Color("#9fd0ff"), 16)
	await sleep(0.6)
	var img := get_viewport().get_texture().get_image()
	img.save_png("%s/%s.png" % [OUT, sh["file"]])
	print("ENEMY_BOARD sheet %s %dx%d rows=%d" % [sh["file"], img.get_width(), img.get_height(), rows.size()])


func _pack(units: Array, size: Vector2i, boss: bool) -> Array:
	var margin := 20.0
	var aren_w := 90.0
	var avail := float(size.x) - margin - aren_w
	var rows: Array = []
	var cur: Array = []
	var x := margin
	var rh := 0.0
	var label_h := 78.0
	for it in units:
		var v: BattleUnit = it["v"]
		var w := maxf(v.width(), 150.0) + 10.0
		if x + w > avail and not cur.is_empty():
			rows.append({"items": cur, "h": rh})
			cur = []
			x = margin
			rh = 0.0
		cur.append({"v": v, "x": x + w * 0.5, "id": it["id"], "u": it["u"], "kind": it["kind"]})
		x += w
		rh = maxf(rh, maxf(v.height(), 88.0) + 14.0)
	if not cur.is_empty():
		rows.append({"items": cur, "h": rh})
	var y := 84.0
	for r in rows:
		r["top"] = y
		y += float(r["h"])
		r["base"] = y
		y += label_h
	if y > float(size.y) + 4.0:
		return []
	var extra := (float(size.y) - y) / float(rows.size() + 1)
	var acc := extra
	for r in rows:
		r["top"] = float(r["top"]) + acc
		r["base"] = float(r["base"]) + acc
		acc += extra
		var items: Array = r["items"]
		var last: Dictionary = items[items.size() - 1]
		var used: float = float(last["x"]) + maxf((last["v"] as BattleUnit).width(), 150.0) * 0.5 + 5.0
		var shift := (avail - used) * 0.5
		for it in items:
			it["x"] = float(it["x"]) + shift
	return rows
