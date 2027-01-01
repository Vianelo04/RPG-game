class_name AreaViva
extends Node2D

const TS := WorldInfo.TS
const K := float(TS) / 64.0
const ALTURA := 20.0
const DIRS := {"up": Vector2i(0, -1), "down": Vector2i(0, 1), "left": Vector2i(-1, 0), "right": Vector2i(1, 0)}
const BARRA := {"right": "up", "up": "right", "left": "down", "down": "left"}
const CONTRA := {"right": "down", "down": "right", "left": "up", "up": "left"}
const COR := {
	"branco": Color(0.78, 0.96, 1.0), "carmim": Color(1.0, 0.32, 0.46), "anil": Color(0.36, 0.62, 1.0),
	"ambar": Color(1.0, 0.72, 0.28), "menta": Color(0.36, 0.95, 0.86), "violeta": Color(0.72, 0.48, 1.0),
	"lamp": Color(1.0, 0.72, 0.38), "crystal": Color(0.45, 0.95, 0.9), "mushroom": Color(0.66, 0.47, 1.0),
	"campfire": Color(1.0, 0.66, 0.34), "window": Color(1.0, 0.7, 0.36), "waystone": Color(0.55, 0.95, 1.0),
}
const RAIO := {"lamp": 190.0, "crystal": 150.0, "mushroom": 120.0, "campfire": 420.0, "window": 130.0, "waystone": 300.0}
const CAMPO := {"push": "pedra", "lock": "cadeado", "seal": "selo", "crack": "rachada", "switch": "alvo_0"}
const LENTES := ["carmim", "anil", "ambar"]
const TXT := {
	"lente": {"pt": "O suporte espera uma lente.", "en": "The stand is waiting for a lens.", "it": "Il supporto attende una lente.", "es": "El soporte espera una lente.", "ja": "台座がレンズを待っている。"},
	"carmim": {"pt": "Lente Carmim", "en": "Crimson Lens", "it": "Lente Carminio", "es": "Lente Carmín", "ja": "紅のレンズ"},
	"anil": {"pt": "Lente Anil", "en": "Indigo Lens", "it": "Lente Indaco", "es": "Lente Añil", "ja": "藍のレンズ"},
	"ambar": {"pt": "Lente Âmbar", "en": "Amber Lens", "it": "Lente Ambra", "es": "Lente Ámbar", "ja": "琥珀のレンズ"},
	"vazio": {"pt": "Deixar vazio", "en": "Leave it empty", "it": "Lasciare vuoto", "es": "Dejar vacío", "ja": "空のままにする"},
}

static var vencidos: Dictionary = {}

var world: Node
var luz: Dictionary = {}
var solidos: Dictionary = {}
var trechos: Array = []
var acesos: Dictionary = {}
var pecas: Array = []
var rondas: Array = []
var frente := 99999.0
var total := 0.0
var t := 0.0
var avisado := true
var chao: Node2D
var mapa_luz: Node2D
var visor: SubViewport
var tela: Sprite2D
var luzes: Array = []
var clareza := 0.0


static func de(w: Node) -> AreaViva:
	var n = w.get_meta("area_viva") if w.has_meta("area_viva") else null
	return n if n != null and is_instance_valid(n) else null


static func build(w: Node) -> void:
	var old := de(w)
	if old != null:
		old.limpar()
		w.remove_meta("area_viva")
	for m in vencidos.keys():
		if str(m) != str(w.map_id):
			vencidos.erase(m)
	if not (w.def.has("luz") or w.def.has("pecas") or w.def.has("ronda")):
		return
	var a := AreaViva.new()
	a.name = "AreaViva"
	a.world = w
	w.set_meta("area_viva", a)
	a.montar()


static func refresh(w: Node) -> void:
	var a := de(w)
	if a != null:
		a.atualizar()


static func blocks(w: Node, c: Vector2i) -> bool:
	var a := de(w)
	return a != null and a.bloqueia(c)


static func interact(w: Node, c: Vector2i) -> bool:
	var a := de(w)
	return a != null and a.usar(c)


func limpar() -> void:
	for n in [chao, tela, visor, self]:
		if n != null and is_instance_valid(n):
			if n.get_parent():
				n.get_parent().remove_child(n)
			n.queue_free()


func montar() -> void:
	luz = world.def.get("luz", {})
	chao = Node2D.new()
	chao.name = "ChaoVivo"
	world.add_child(chao)
	world.move_child(chao, world.entities.get_index())
	var veios := Veios.new()
	veios.area = self
	chao.add_child(veios)
	var mat := CanvasItemMaterial.new()
	mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	mat.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	material = mat
	z_index = 40
	world.add_child(self)
	_montar_pecas()
	_montar_ronda()
	if world.def.get("sombra") != null:
		_montar_sombra()
	tracar()
	frente = 99999.0
	atualizar()


func _fonte() -> String:
	for p in world.def.get("pecas", []):
		if p.has("de"):
			return str(p["de"])
	return str(world.map_id)


func _montar_pecas() -> void:
	var inf := PaintedMap.info(_fonte())
	var nomes: Dictionary = inf.get("pecas", {})
	var regs: Array = inf.get("regions", [])
	var atlas: Texture2D = load(PaintedMap.DIR % [_fonte(), "pecas"])
	var lista: Array = (world.def.get("pecas", []) as Array).duplicate(true)
	for o in Story.field_objects(world.def):
		var f := {"flag": Story.field_flag(world.map_id, o)}
		var nm: String = CAMPO.get(str(o.get("kind", "push")), "pedra")
		lista.append({"n": nm, "x": o["x"], "y": o["y"], "cond": [{"not": f}, o["cond"]] if o.has("cond") else {"not": f}})
		if str(o.get("kind", "")) == "switch":
			lista.append({"n": "alvo_1", "x": o["x"], "y": o["y"], "cond": f})
		if o.get("to") is Array:
			lista.append({"n": nm, "x": o["to"][0], "y": o["to"][1], "cond": f})
	for p in lista:
		_peca(p, nomes, regs, atlas)
	for g in ["fontes", "espelhos", "divisores", "suportes", "alvos", "carros"]:
		for o in luz.get(g, []):
			var alts := []
			match g:
				"fontes": alts = ["fonte_apagada", "fonte"]
				"espelhos": alts = ["prisma_0", "prisma_1"]
				"divisores": alts = ["divisor"]
				"suportes": alts = ["suporte_vazio", "suporte_carmim", "suporte_anil", "suporte_ambar"]
				"carros": alts = ["carro_0", "carro_1"]
				"alvos":
					var pc := str(o.get("peca", "receptor"))
					alts = [pc + "_0", pc + "_1"]
					if pc.begins_with("geodo"):
						alts.append(pc + "_2")
					elif pc == "botao":
						alts = ["botao_0", "chapeu"]
			var ss := []
			for n in alts:
				ss.append(_peca({"n": n, "x": o["x"], "y": o["y"], "plano": n == "chapeu"}, nomes, regs, atlas))
			o["_s"] = ss
	for cr in luz.get("carros", []):
		var la: Array = cr.get("alavanca", [0, 0])
		var ls := []
		for i in 3:
			ls.append(_peca({"n": "alavanca_%d" % i, "x": la[0], "y": la[1]}, nomes, regs, atlas))
		cr["_a"] = ls


func _peca(p: Dictionary, nomes: Dictionary, regs: Array, atlas: Texture2D) -> Sprite2D:
	var q: Array = nomes.get(str(p["n"]), [])
	if q.is_empty():
		push_warning("peca sem desenho: " + str(p["n"]))
		return null
	var r: Array = regs[int(q[0])]
	var at := AtlasTexture.new()
	at.atlas = atlas
	at.region = Rect2(r[0], r[1], r[2], r[3])
	var sp := Sprite2D.new()
	sp.texture = at
	sp.centered = false
	sp.scale = Vector2(K, K)
	sp.offset = Vector2(-int(q[1]), -int(q[2]))
	sp.position = _pe(Vector2(float(p["x"]) + float(p.get("dx", 0.0)), float(p["y"]) + float(p.get("dy", 0.0))))
	(chao if p.get("plano", false) else world.entities).add_child(sp)
	if p.has("z"):
		var dz := float(p["z"]) * TS
		sp.position.y += dz
		sp.offset.y -= dz / K
	pecas.append([sp, p])
	return sp


func _pe(c: Vector2) -> Vector2:
	return Vector2((c.x + 0.5) * TS, (c.y + 1.0) * TS - 3.0)


func _meio(c: Vector2i) -> Vector2:
	return Vector2((c.x + 0.5) * TS, (c.y + 1.0) * TS - 3.0 - ALTURA - 6.0)


func chave(id: Variant) -> String:
	return "fx_%s_%s" % [world.map_id, str(id)]


func giro(o: Dictionary) -> int:
	return int(Stats.num(Game.get_flag(chave(o["id"]), o.get("s", 0)), 0.0))


func lente_em(o: Dictionary) -> String:
	return str(Game.get_flag(chave(o["id"]), ""))


func carro_pos(o: Dictionary) -> Vector2i:
	var ps: Array = o["paradas"]
	var i := clampi(int(Stats.num(Game.get_flag(chave(str(o["id"]) + "_p"), 0), 0.0)), 0, ps.size() - 1)
	return Vector2i(int(ps[i][0]), int(ps[i][1]))


func ativo(o: Dictionary) -> bool:
	return ScriptRunner.eval_cond(o.get("cond"))


func feito(o: Dictionary) -> bool:
	return Game.has_flag(str(o.get("flag", chave(o["id"]))))


func atualizar() -> void:
	solidos.clear()
	for p in pecas:
		var sp: Sprite2D = p[0]
		if sp != null and is_instance_valid(sp) and not p[1].has("_livre"):
			var d: Dictionary = p[1]
			sp.visible = ScriptRunner.eval_cond(d.get("cond"))
			if sp.visible and d.get("solido", false):
				for i in int(d.get("w", 1)):
					solidos[Vector2i(int(d["x"]) + i - int(d.get("w", 1)) / 2, int(d["y"]))] = true
	for o in luz.get("fontes", []):
		solidos[Vector2i(o["x"], o["y"])] = true
		_mostra(o["_s"], 1 if ativo(o) else 0)
	for o in luz.get("espelhos", []):
		if ativo(o):
			solidos[Vector2i(o["x"], o["y"])] = true
		_mostra(o["_s"], giro(o) if ativo(o) else -1)
	for o in luz.get("divisores", []):
		solidos[Vector2i(o["x"], o["y"])] = true
	for o in luz.get("suportes", []):
		solidos[Vector2i(o["x"], o["y"])] = true
		_mostra(o["_s"], LENTES.find(lente_em(o)) + 1)
	for o in luz.get("carros", []):
		var c := carro_pos(o)
		solidos[c] = true
		_mostra(o["_s"], giro(o))
		for s in o["_s"]:
			if s != null and not o.get("_anda", false):
				s.position = _pe(Vector2(c))
		var la: Array = o["alavanca"]
		solidos[Vector2i(la[0], la[1])] = true
		_mostra(o["_a"], clampi(int(Stats.num(Game.get_flag(chave(str(o["id"]) + "_p"), 0), 0.0)), 0, 2))
	for o in luz.get("alvos", []):
		var f := feito(o)
		var pc := str(o.get("peca", "receptor"))
		if pc == "botao":
			if not f:
				solidos[Vector2i(o["x"], o["y"])] = true
			_mostra(o["_s"], 1 if f else 0)
			continue
		solidos[Vector2i(o["x"], o["y"])] = true
		if pc.begins_with("geodo"):
			_mostra(o["_s"], 0 if not f else (2 if Game.has_flag(str(o.get("pego", ""))) else 1))
		else:
			_mostra(o["_s"], 1 if f or acesos.get(str(o["id"]), false) else 0)
	world._parse_rows()
	if PaintedMap.active(world.def):
		world.anim_cells.clear()
	tracar()
	_luzes()
	queue_redraw()


func _mostra(l: Array, i: int) -> void:
	for k in l.size():
		if l[k] != null:
			l[k].visible = k == i


func bloqueia(c: Vector2i) -> bool:
	if solidos.has(c):
		return true
	for r in rondas:
		if r.viva() and (r.cell == c or (r.prog < 1.0 and r.from == c)):
			return true
	return false


func _no(lista: String, c: Vector2i) -> Dictionary:
	for o in luz.get(lista, []):
		if int(o["x"]) == c.x and int(o["y"]) == c.y and ativo(o):
			return o
	return {}


func _opaco(c: Vector2i) -> bool:
	if not world.in_bounds(c):
		return true
	return world.solid[c.y][c.x] and world.tiles[c.y][c.x] != "water"


func tracar() -> void:
	var antes := {}
	for s in trechos:
		antes[var_to_str(s)] = true
	trechos = []
	acesos = {}
	total = 0.0
	for o in luz.get("fontes", []):
		if ativo(o):
			_raio(Vector2i(o["x"], o["y"]), str(o["dir"]), str(o.get("cor", "branco")), 0.0, {})
	var novo := INF
	for s in trechos:
		if not antes.has(var_to_str(s)):
			novo = minf(novo, float(s[4]))
	if novo < INF:
		frente = novo
	if novo < INF or trechos.size() != antes.size():
		avisado = false


func _raio(c: Vector2i, d: String, cor: String, dist: float, vistos: Dictionary) -> void:
	var ini := c
	while true:
		var k := "%s%s" % [c, d]
		if vistos.has(k):
			break
		vistos[k] = true
		var n: Vector2i = c + DIRS[d]
		var fim := false
		var vira := ""
		var nova := cor
		var saidas := []
		if _opaco(n):
			_trecho(ini, c, d, cor, dist, true)
			return
		var e := _no("espelhos", n)
		if e.is_empty():
			for cr in luz.get("carros", []):
				if carro_pos(cr) == n:
					e = cr
		if not e.is_empty():
			vira = (CONTRA if giro(e) == 1 else BARRA)[d]
		var dv := _no("divisores", n)
		if not dv.is_empty():
			saidas = dv["saidas"]
			fim = true
		var su := _no("suportes", n)
		if not su.is_empty() and lente_em(su) != "":
			nova = lente_em(su)
		var al := _no("alvos", n)
		if not al.is_empty():
			if not al.has("cor") or str(al["cor"]) == cor:
				acesos[str(al["id"])] = true
			fim = not (al.get("passa", false) and feito(al))
		c = n
		if vira != "" or fim or nova != cor or not _no("fontes", n).is_empty():
			var l := _trecho(ini, c, d, cor, dist, false)
			if not _no("fontes", n).is_empty():
				return
			if fim:
				for s in saidas:
					_raio(c, s, cor, dist + l, vistos)
				return
			dist += l
			ini = c
			cor = nova
			if vira != "":
				d = vira


func _trecho(a: Vector2i, b: Vector2i, d: String, cor: String, dist: float, parede: bool) -> float:
	var p := _meio(a)
	var q := _meio(b)
	if parede:
		q += Vector2(DIRS[d]) * (TS * 0.5 if d != "up" else TS * 0.9)
	var l := p.distance_to(q)
	trechos.append([p, q, d, cor, dist, l])
	total = maxf(total, dist + l)
	return l


func usar(c: Vector2i) -> bool:
	for r in rondas:
		if r.viva() and r.cell == c:
			r.lutar()
			return true
	var e := _no("espelhos", c)
	if not e.is_empty():
		_girar(e)
		return true
	for cr in luz.get("carros", []):
		if carro_pos(cr) == c:
			_girar(cr)
			return true
		if Vector2i(cr["alavanca"][0], cr["alavanca"][1]) == c:
			_empurrar(cr)
			return true
	var s := _no("suportes", c)
	if not s.is_empty():
		_lente(s)
		return true
	for l in ["alvos", "fontes", "divisores"]:
		var a := _no(l, c)
		if not a.is_empty():
			var sc = a.get("script", "")
			if l == "alvos" and feito(a) and a.has("abrir") and not Game.has_flag(str(a.get("pego", ""))):
				sc = a["abrir"]
			if sc is String and sc == "":
				return false
			world.run_script(sc)
			return true
	return false


func _girar(o: Dictionary) -> void:
	Sfx.play("open")
	for k in 8:
		world.fx.spawn("sparkle", _pe(Vector2(world.facing_cell())) + Vector2(0, -24))
	Game.set_flag(chave(o["id"]), 1 - giro(o))
	atualizar()


func _empurrar(o: Dictionary) -> void:
	var k := chave(str(o["id"]) + "_p")
	var n: int = (o["paradas"] as Array).size()
	var i := (int(Stats.num(Game.get_flag(k, 0), 0.0)) + 1) % n
	var p: Array = o["paradas"][i]
	if world.hero.cell == Vector2i(p[0], p[1]):
		Sfx.play("error")
		return
	var de_onde: Vector2 = o["_s"][0].position
	Sfx.play("hit")
	world.shake(0.2, 1.5)
	o["_anda"] = true
	Game.set_flag(k, i)
	atualizar()
	trechos = []
	world.busy = true
	var tw := create_tween()
	for s in o["_s"]:
		s.position = de_onde
		tw.parallel().tween_property(s, "position", _pe(Vector2(p[0], p[1])), 0.55).set_trans(Tween.TRANS_SINE)
	await tw.finished
	world.busy = false
	o["_anda"] = false
	atualizar()


func _lente(o: Dictionary) -> void:
	var ops := []
	for l in LENTES:
		if Game.has_flag("%s_%s" % [str(luz.get("lente", "lente")), l]) and lente_em(o) != l:
			ops.append({"text": TXT[l], "then": [{"flag": chave(o["id"]), "value": l}]})
	ops.append({"text": TXT["vazio"], "then": [{"flag": chave(o["id"]), "value": ""}]})
	await world.run_script([{"narrate": o.get("texto", TXT["lente"])}, {"choice": ops}])
	var v := lente_em(o)
	if v != "":
		for b in luz.get("suportes", []):
			if b["id"] != o["id"] and lente_em(b) == v:
				Game.set_flag(chave(b["id"]), "")
	Sfx.play("magic")
	atualizar()


func _process(delta: float) -> void:
	t += delta
	if frente < total + 40.0:
		frente += delta * 620.0
	elif not avisado and world.can_control():
		avisado = true
		_conferir()
	if visor != null:
		_sombra_passo()
	queue_redraw()


func _conferir() -> void:
	var grupos := {}
	for o in luz.get("alvos", []):
		if not ativo(o):
			continue
		var g := str(o.get("grupo", ""))
		var on: bool = acesos.get(str(o["id"]), false)
		if g != "":
			grupos[g] = grupos.get(g, true) and on
			continue
		if on and not feito(o):
			_acender(str(o.get("flag", chave(o["id"]))), Vector2i(o["x"], o["y"]), o.get("ao_acender", []))
			return
	for g in grupos:
		if grupos[g] and not Game.has_flag(g):
			_acender(g, world.hero.cell, (luz.get("grupos", {}) as Dictionary).get(g, []))
			return


func _acender(f: String, c: Vector2i, sc: Variant) -> void:
	Sfx.play("levelup")
	for k in 26:
		world.fx.spawn("sparkle", _meio(c) + Vector2(randf_range(-14, 14), randf_range(-10, 14)))
	world.shake(0.25, 1.5)
	Game.set_flag(f, true)
	Quests.notify({"type": "flag", "flag": f})
	atualizar()
	if not (sc is Array and sc.is_empty()):
		world.run_script(sc)


func _draw() -> void:
	var puls := 0.86 + 0.14 * sin(t * 5.0)
	for s in trechos:
		var vis := clampf((frente - float(s[4])) / maxf(1.0, float(s[5])), 0.0, 1.0)
		if vis <= 0.0:
			continue
		var a: Vector2 = s[0]
		var b: Vector2 = a.lerp(s[1], vis)
		var c: Color = COR.get(s[3], Color.WHITE)
		var hor := absf(b.x - a.x) > absf(b.y - a.y)
		for q in [[9.0, 0.1], [6.0, 0.16], [3.5, 0.34], [2.0, 0.8]]:
			_faixa(a, b, hor, q[0] * (puls if q[0] > 3.0 else 1.0), Color(c, q[1]))
		_faixa(a, b, hor, 1.0, Color(1, 1, 1, 0.9))
		var l := a.distance_to(b)
		var dir := (b - a).normalized()
		var n := int(l / 22.0)
		for i in n:
			var k := fposmod(float(i) * 22.0 + t * 46.0, l)
			var pv := a + dir * k + Vector2(-dir.y, dir.x) * sin(t * 3.0 + i * 1.7) * 4.0
			draw_rect(Rect2(pv.round() - Vector2(0.5, 0.5), Vector2(1, 1) * (1.5 if i % 3 == 0 else 1.0)), Color(c.lightened(0.5), 0.8))
		if vis >= 1.0:
			var fl := 5.0 + 1.5 * sin(t * 9.0)
			draw_rect(Rect2(b - Vector2(fl, 0.5), Vector2(fl * 2.0, 1.0)), Color(c, 0.8))
			draw_rect(Rect2(b - Vector2(0.5, fl), Vector2(1.0, fl * 2.0)), Color(c, 0.8))
			draw_rect(Rect2(b - Vector2(2, 2), Vector2(4, 4)), Color(1, 1, 1, 0.9))


func _faixa(a: Vector2, b: Vector2, hor: bool, m: float, c: Color) -> void:
	if hor:
		draw_rect(Rect2(minf(a.x, b.x), a.y - m, absf(b.x - a.x), m * 2.0), c)
	else:
		draw_rect(Rect2(a.x - m, minf(a.y, b.y), m * 2.0, absf(b.y - a.y)), c)


func _montar_ronda() -> void:
	for d in world.def.get("ronda", []):
		var r := Ronda.new()
		r.area = self
		r.world = world
		r.montar(d)
		world.entities.add_child(r)
		rondas.append(r)


func _montar_sombra() -> void:
	visor = SubViewport.new()
	visor.size = Vector2i(320, 180)
	visor.transparent_bg = false
	visor.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	visor.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR
	world.add_child(visor)
	var fundo := Fundo.new()
	fundo.area = self
	visor.add_child(fundo)
	mapa_luz = Focos.new()
	mapa_luz.area = self
	var mat := CanvasItemMaterial.new()
	mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	mapa_luz.material = mat
	visor.add_child(mapa_luz)
	tela = Sprite2D.new()
	tela.texture = visor.get_texture()
	tela.centered = false
	tela.scale = Vector2(2, 2)
	tela.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	tela.z_index = 30
	var m2 := CanvasItemMaterial.new()
	m2.blend_mode = CanvasItemMaterial.BLEND_MODE_MUL
	m2.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	tela.material = m2
	world.add_child(tela)
	clareza = _alvo_claro()


func _alvo_claro() -> float:
	var v := 0.0
	for q in world.def["sombra"].get("clareia", []):
		if ScriptRunner.eval_cond(q.get("cond")):
			v += float(q.get("soma", 0.1))
	return v


func ambiente() -> Color:
	var b: Array = world.def["sombra"].get("cor", [0.3, 0.3, 0.5])
	return Color(float(b[0]) + clareza, float(b[1]) + clareza, float(b[2]) + clareza)


func _luzes() -> void:
	luzes = []
	for l in PaintedMap.info(world.map_id).get("lights", []):
		var k := str(l[2])
		luzes.append([Vector2(l[0], l[1]) * K, COR.get(k, COR["crystal"]), (float(l[3]) if l.size() > 3 else float(RAIO.get(k, 130.0))) * K, 0.62 if l.size() > 3 else (1.0 if k == "campfire" else 0.5)])
	for p in pecas:
		if p[0] != null and p[0].visible and p[1].has("luz"):
			var z: Array = p[1]["luz"]
			luzes.append([_pe(Vector2(p[1]["x"], p[1]["y"])) + Vector2(0, -24), COR.get(str(z[0]), Color.WHITE), float(z[1]) * K, 0.8])
	for o in luz.get("fontes", []):
		if ativo(o):
			luzes.append([_meio(Vector2i(o["x"], o["y"])), COR["branco"], 130.0, 0.9])
	for o in luz.get("alvos", []):
		var ac: bool = acesos.get(str(o["id"]), false) or feito(o)
		if ac:
			var cn := str(o.get("cor", str(o.get("peca", "")).trim_prefix("geodo_")))
			luzes.append([_meio(Vector2i(o["x"], o["y"])), COR.get(cn, COR["branco"]), 110.0, 0.9])
	for o in luz.get("espelhos", []):
		if ativo(o):
			luzes.append([_meio(Vector2i(o["x"], o["y"])), COR["branco"], 46.0, 0.5])


func _sombra_passo() -> void:
	clareza = move_toward(clareza, _alvo_claro(), 0.004)
	var o: Vector2 = world.cam_screen_origin().floor()
	if world.cam.offset != Vector2.ZERO:
		o += world.cam.offset
	tela.position = o
	mapa_luz.position = -o * 0.5
	mapa_luz.scale = Vector2(0.5, 0.5)
	mapa_luz.queue_redraw()
	visor.get_child(0).queue_redraw()


static var _foco: GradientTexture2D


static func foco() -> Texture2D:
	if _foco == null:
		var g := Gradient.new()
		g.set_color(0, Color(1, 1, 1, 1))
		g.set_color(1, Color(0, 0, 0, 1))
		g.add_point(0.35, Color(0.62, 0.62, 0.62, 1))
		g.add_point(0.7, Color(0.17, 0.17, 0.17, 1))
		_foco = GradientTexture2D.new()
		_foco.gradient = g
		_foco.fill = GradientTexture2D.FILL_RADIAL
		_foco.fill_from = Vector2(0.5, 0.5)
		_foco.fill_to = Vector2(1.0, 0.5)
		_foco.width = 128
		_foco.height = 128
	return _foco


class Fundo extends Node2D:
	var area: AreaViva

	func _draw() -> void:
		draw_rect(Rect2(0, 0, 320, 180), area.ambiente())


class Focos extends Node2D:
	var area: AreaViva

	func _um(p: Vector2, c: Color, r: float, e: float) -> void:
		draw_texture_rect(AreaViva.foco(), Rect2(p - Vector2(r, r * 0.86), Vector2(r * 2.0, r * 1.72)), false, Color(c.r * e, c.g * e, c.b * e, 1.0))

	func _draw() -> void:
		var w = area.world
		var o: Vector2 = w.cam_screen_origin()
		var v := Rect2(o, Vector2(640, 360))
		var t := area.t
		for i in area.luzes.size():
			var l: Array = area.luzes[i]
			if not v.grow(float(l[2])).has_point(l[0]):
				continue
			_um(l[0], l[1], float(l[2]), float(l[3]) * (0.92 + 0.08 * sin(t * 1.7 + i * 2.3)))
		_um(w.hero.position + Vector2(0, -20), Color(1.0, 0.9, 0.76), 104.0, 0.62)
		for r in area.rondas:
			if r.viva():
				_um(r.position + Vector2(0, -18), AreaViva.COR.get(str(r.def.get("luz", "violeta")), Color.WHITE), 60.0, 0.55)
		for s in area.trechos:
			var vis := clampf((area.frente - float(s[4])) / maxf(1.0, float(s[5])), 0.0, 1.0)
			var l2 := float(s[5]) * vis
			var c: Color = AreaViva.COR.get(s[3], Color.WHITE)
			var dir: Vector2 = ((s[1] as Vector2) - (s[0] as Vector2)).normalized()
			var k := 0.0
			while k <= l2:
				var p: Vector2 = (s[0] as Vector2) + dir * k
				if v.grow(70.0).has_point(p):
					_um(p + Vector2(0, 12), c, 58.0, 0.42)
				k += 26.0


class Veios extends Node2D:
	var area: AreaViva

	func _process(_d: float) -> void:
		queue_redraw()

	func _draw() -> void:
		for v in area.luz.get("veios", []):
			var on := ScriptRunner.eval_cond(v.get("cond"))
			var c: Color = AreaViva.COR.get(str(v.get("cor", "branco")), Color.WHITE)
			var ps: Array = v["pts"]
			var andado := 0.0
			for i in ps.size() - 1:
				var a := Vector2(ps[i][0], ps[i][1]) * TS
				var b := Vector2(ps[i + 1][0], ps[i + 1][1]) * TS
				var hor := absf(a.x - b.x) > absf(a.y - b.y)
				var r := Rect2(a.min(b) - Vector2(2, 2), (a - b).abs() + Vector2(4, 4))
				draw_rect(r, Color("#14122c"))
				draw_rect(Rect2(r.position + Vector2(0, r.size.y if hor else 0.0), Vector2(r.size.x, 1) if hor else Vector2(0, 0)), Color("#5a578e"))
				var n := r.grow(-1.0)
				draw_rect(n, Color(c.darkened(0.15), 1.0) if on else Color(c.darkened(0.72), 1.0))
				var l := a.distance_to(b)
				if on:
					var k := fposmod(-andado + area.t * 60.0, 36.0)
					while k < l:
						var p := a + (b - a) / l * k
						draw_rect(Rect2((p - Vector2(3, 1) if hor else p - Vector2(1, 3)).round(), Vector2(6, 2) if hor else Vector2(2, 6)), c.lightened(0.7))
						k += 36.0
				andado += l
