class_name Ronda
extends Node2D

const TS := WorldInfo.TS

var area: AreaViva
var world: Node
var def: Dictionary = {}
var cell := Vector2i.ZERO
var from := Vector2i.ZERO
var casa := Vector2i.ZERO
var prog := 1.0
var vel := 1.6
var espera := 1.0
var tonto := 0.0
var viu := false
var esquerda := false
var quadros: SpriteFrames
var t := 0.0
var aviso := 0.0


func montar(d: Dictionary) -> void:
	def = d
	cell = Vector2i(int(d["x"]), int(d["y"]))
	from = cell
	casa = cell
	quadros = Art.battler(str(d["battler"]))
	t = randf() * 5.0
	espera = randf_range(0.4, 2.0)
	_pos()


func chave() -> String:
	return "ronda_%s_%s" % [world.map_id, str(def["id"])]


func viva() -> bool:
	if Game.has_flag(chave()) or (AreaViva.vencidos.get(world.map_id, {}) as Dictionary).has(def["id"]):
		return false
	return ScriptRunner.eval_cond(def.get("cond"))


func _pos() -> void:
	var a := Vector2((from.x + 0.5) * TS, (from.y + 1.0) * TS - 2.0)
	var b := Vector2((cell.x + 0.5) * TS, (cell.y + 1.0) * TS - 2.0)
	position = a.lerp(b, prog)


func _livre(c: Vector2i) -> bool:
	return world.passable(c, false) and c != world.hero.cell and world.warp_at(c).is_empty() and world.tiles[c.y][c.x] != "stairs"


func _process(delta: float) -> void:
	visible = viva()
	if not visible:
		return
	t += delta
	aviso = maxf(0.0, aviso - delta)
	tonto = maxf(0.0, tonto - delta)
	if not world.can_control():
		queue_redraw()
		return
	var h: Vector2i = world.hero.cell
	var dist := absi(h.x - cell.x) + absi(h.y - cell.y)
	if prog < 1.0:
		prog = minf(1.0, prog + delta * vel)
		_pos()
	elif tonto <= 0.0:
		var alcance := int(def.get("visao", 4))
		var repele := int(Game.state.get("repel", 0)) > 0 and not def.has("cena")
		var longe := absi(h.x - casa.x) + absi(h.y - casa.y) > int(def.get("alcance", 7))
		var quer := dist <= alcance and not repele and not longe
		if quer and not viu:
			aviso = 0.7
			espera = 0.45
			Sfx.play("cursor")
		viu = quer
		if dist <= int(def.get("perto", 1)) and quer and not longe:
			lutar()
			return
		espera -= delta
		if espera <= 0.0:
			if viu and not def.get("parado", false):
				_rumo(h, float(def.get("corre", 3.2)))
			elif def.get("parado", false):
				espera = 1.0
			elif absi(cell.x - casa.x) + absi(cell.y - casa.y) > int(def.get("raio", 3)):
				_rumo(casa, 2.0)
			else:
				var ds := [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]
				_passo(ds[randi() % 4], 1.5)
				espera = randf_range(0.5, 1.8)
	queue_redraw()


func _rumo(alvo: Vector2i, v: float) -> void:
	var d := alvo - cell
	var a := Vector2i(signi(d.x), 0)
	var b := Vector2i(0, signi(d.y))
	if absi(d.y) > absi(d.x):
		var s := a
		a = b
		b = s
	if a == Vector2i.ZERO or not _passo(a, v):
		if b == Vector2i.ZERO or not _passo(b, v):
			espera = 0.3


func _passo(d: Vector2i, v: float) -> bool:
	if d.x != 0:
		esquerda = d.x < 0
	var n := cell + d
	if not _livre(n):
		return false
	from = cell
	cell = n
	prog = 0.0
	vel = v
	return true


func lutar() -> void:
	if def.has("cena"):
		viu = false
		world.run_script(def["cena"])
		return
	world.busy = true
	esquerda = world.hero.position.x < position.x
	world.hero.emote("!", 0.8)
	Sfx.play("encounter")
	await get_tree().create_timer(0.35, false).timeout
	var chefe := bool(def.get("elite", false))
	await world.encounter_transition(chefe)
	Game.start_battle({
		"enemies": (def["enemies"] as Array).duplicate(),
		"bg": world.battle_bg(),
		"can_flee": true,
		"boss": false,
		"on_win": func(_d): _venceu(),
		"on_flee": func(_d): _fugiu(),
		"on_lose": func(_d): world._defeat(),
	})


func _venceu() -> void:
	if def.get("elite", false):
		Game.set_flag(chave(), true)
	else:
		if not AreaViva.vencidos.has(world.map_id):
			AreaViva.vencidos[world.map_id] = {}
		AreaViva.vencidos[world.map_id][def["id"]] = true
	world.after_battle()
	var s = def.get("script")
	if s != null:
		world.run_script(s)


func _fugiu() -> void:
	tonto = 4.0
	viu = false
	world.after_battle()


func _draw() -> void:
	if quadros == null or not quadros.has_animation("idle"):
		return
	var s := float(def.get("scale", 0.5)) * 2.0 / Art.battler_res(str(def["battler"]))
	var tex := quadros.get_frame_texture("idle", int(t * (6.0 if viu else 3.0)) % maxi(1, quadros.get_frame_count("idle")))
	var sz := tex.get_size() * s
	var voa := bool(def.get("voa", false))
	var alto := 9.0 + sin(t * 3.0) * 3.0 if voa else absf(sin(prog * PI)) * 2.5
	var larg := sz.x * 0.26
	draw_set_transform(Vector2(0, -1), 0.0, Vector2(1.0, 0.34))
	draw_circle(Vector2.ZERO, larg, Color(0.04, 0.02, 0.1, 0.4))
	var mod := Color(1, 1, 1, 0.45 + 0.3 * sin(t * 20.0)) if tonto > 0.0 else Color.WHITE
	var o := Vector2(-sz.x * 0.5, -sz.y + 2.0 - alto)
	draw_set_transform(Vector2(o.x + sz.x, o.y) if esquerda else o, 0.0, Vector2(-s if esquerda else s, s))
	draw_texture(tex, Vector2.ZERO, mod)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if aviso > 0.0:
		var p := Vector2(-1.5, -sz.y * 0.9 - alto - 6.0)
		draw_rect(Rect2(p - Vector2(2, 1), Vector2(7, 14)), Color("#15102a"))
		draw_rect(Rect2(p, Vector2(3, 7)), Color("#ffd24a"))
		draw_rect(Rect2(p + Vector2(0, 9), Vector2(3, 3)), Color("#ffd24a"))
