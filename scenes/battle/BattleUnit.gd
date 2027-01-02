class_name BattleUnit
extends Node2D

const SHADER := preload("res://scenes/battle/battle_unit.gdshader")
const FLYERS := ["bat", "spirit"]
const SLUMPERS := ["slime", "golem", "plant"]
const BIG_HEIGHT := 100.0

const MAP_SCALE := 1.0
const ASH_FALL_TIME := 1.9
const ASH_COLS := [Color(1.0, 0.93, 0.62), Color(1.0, 0.5, 0.16), Color(0.55, 0.12, 0.08)]
const LIGHT_COLS := [Color(0.92, 1.0, 0.97), Color(0.48, 0.94, 0.82), Color(0.3, 0.5, 0.92)]
const POSE_ALIAS := {"axe": "attack", "dash": "attack", "retreat": "guard"}

static var _bbox_cache: Dictionary = {}
static var map_sprites := true

var u: Dictionary = {}
var art_id := ""
var px_scale := 2.0
var spr: AnimatedSprite2D
var mat: ShaderMaterial
var overhead: Overhead
var status_fx: StatusFx
var idle_rate := 1.0
var bbox := Rect2(0, 0, 48, 48)
var fw := 48
var fh := 48
var home := Vector2.ZERO
var off := Vector2.ZERO
var lift := 0.0
var sq := Vector2.ONE
var facing := 1.0
var hover := false
var dead_done := false
var gone := false
var show_overhead := true
var bar_shown := 1.0
var bar_ghost := 1.0
var hover_t := 0.0
var _flash_tw: Tween
var _pose_lock := 0.0
var dissolve_v := 0.0
var telegraph_text := ""
var telegraph_dock := Vector2(-1, -1)
var prompt_on := false
var prompt_t := 0.0
var hp_hold := 0.0
var auras: Array = []
var map_mode := false
var walk_id := ""
var leans: Dictionary = {}
var user_flip := false
var walking := false
var walk_back := false
var _walk_restore: Array = []
var _last_pos := Vector2.ZERO
var _move_n := 0
var _still_n := 0
var _explicit := "idle"
var fall_k := 0.0
var fall_left := 0.0
var lying := false
var _spin_tw: Tween
var fx_host: Node
var kb := Vector2.ZERO
var air := 0.0
var tilt := 0.0
var spin_r := 0.0
var jit := 0.0
var jit_decay := 12.0
var wob_amp := 0.0
var wob_t := 0.0
var base_tint := Color.WHITE
var last_dir := 1.0
var _kb_tw: Tween
var _air_tw: Tween
var _tint_tw: Tween
var _sq_tw: Tween
var _hurt_seq := 0
var pose_dano := false
var pose_ko := false
var dash_mode := false
var vjump := false
var hop_y := 0.0
var _hop_go := 0.0
var _hop_len := 0.0
var _ghost_t := 0.0
var _vic_seq := 0
var weapon: Dictionary = {}
var wposes: Dictionary = {}
var _wback: Node2D
var _wfront: Node2D
var _wl: Dictionary = {}
var _w_pose := ""
var _w_trail: Array = []
var _w_trail_t := 9.0
var _w_shine_t := 9.0
var _w_t := 0.0


func setup(unit: Dictionary, scale_px: float = 2.0) -> void:
	u = unit
	px_scale = scale_px
	var ally: bool = u.get("side") == "ally"
	art_id = str(u.get("member_id", u.get("id", ""))) if ally else str(u.get("id", ""))
	facing = -1.0 if ally else 1.0
	hover = (not ally) and Combat.sprite_type(u) in FLYERS
	walk_id = Art.map_battler_id(art_id, ally) if map_sprites else ""
	if ally and walk_id != "":
		walk_id = Art.skin(walk_id)
	map_mode = walk_id != ""
	spr = AnimatedSprite2D.new()
	if map_mode:
		if ally:
			var wid := _weapon_item()
			var wa := Art.weapon_art(wid, art_id) if wid != "" else {}
			var wp := Art.weapon_poses(walk_id)
			if not wp.is_empty() and wp.get("poses") is Dictionary:
				weapon = wa if not wa.is_empty() else {"length": 38.0}
				wposes = wp
		var sfm := Art.map_battler(walk_id, ally, weapon.has("tex"))
		spr.sprite_frames = sfm
		leans = sfm.get_meta("lean", {})
		fw = int(sfm.get_meta("fw", 128))
		pose_dano = bool(sfm.get_meta("dano", false))
		pose_ko = bool(sfm.get_meta("derrota", false))
		dash_mode = bool(sfm.get_meta("dash", false))
		vjump = bool(sfm.get_meta("vjump", false))
		fh = int(sfm.get_meta("fh", Art.MAP_BATTLER_FOOT))
	else:
		var size := Art.battler_size(art_id)
		fw = size.x
		fh = size.y
		spr.sprite_frames = Art.battler(art_id)
	spr.centered = true
	spr.offset = Vector2(0, -fh / 2.0)
	if map_sprites:
		spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	else:
		spr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR if px_scale < 0.99 else CanvasItem.TEXTURE_FILTER_NEAREST
	mat = ShaderMaterial.new()
	mat.shader = SHADER
	spr.material = mat
	add_child(spr)
	if not wposes.is_empty():
		_weapon_build()
	bbox = _content_rect()
	status_fx = StatusFx.new()
	status_fx.unit = self
	add_child(status_fx)
	overhead = Overhead.new()
	overhead.unit = self
	overhead.z_index = 30
	overhead.z_as_relative = false
	add_child(overhead)
	bar_shown = hp_ratio()
	bar_ghost = bar_shown
	hover_t = randf() * TAU
	if u.get("alive", true):
		pose("idle")
	else:
		pose("dead")
		dead_done = true
		if not ally:
			visible = false
			gone = true
	_apply()


func wear(skin: String) -> void:
	if not map_mode:
		return
	var sfm := Art.map_battler(skin, u.get("side") == "ally")
	walk_id = skin
	spr.sprite_frames = sfm
	leans = sfm.get_meta("lean", {})
	fw = int(sfm.get_meta("fw", 128))
	fh = int(sfm.get_meta("fh", Art.MAP_BATTLER_FOOT))
	spr.offset = Vector2(0, -fh / 2.0)
	bbox = _content_rect()
	refresh_weapon()
	pose("idle")


func _content_rect() -> Rect2:
	var ck := ("m|" + walk_id + str(u.get("side"))) if map_mode else art_id
	if _bbox_cache.has(ck):
		return _bbox_cache[ck]
	var r := Rect2(0, 0, fw, fh)
	var tex: Texture2D = null
	if map_mode and spr.sprite_frames.has_animation("walk") and spr.sprite_frames.get_frame_count("walk") > 0:
		tex = spr.sprite_frames.get_frame_texture("walk", 0)
	elif spr.sprite_frames and spr.sprite_frames.has_animation("idle") and spr.sprite_frames.get_frame_count("idle") > 0:
		tex = spr.sprite_frames.get_frame_texture("idle", 0)
	if tex:
		var img := tex.get_image()
		if img and not img.is_empty():
			var used := img.get_used_rect()
			if used.size.x > 0:
				r = Rect2(used)
	_bbox_cache[ck] = r
	return r


func hp_ratio() -> float:
	if u.is_empty():
		return 0.0
	return clampf((float(u.get("hp", 0)) + hp_hold) / maxf(1.0, float(u["stats"]["hp"])), 0.0, 1.0)


func width() -> float:
	return bbox.size.x * px_scale


func height() -> float:
	return bbox.size.y * px_scale


func cx() -> float:
	return (bbox.position.x + bbox.size.x * 0.5 - fw * 0.5) * px_scale


func feet() -> Vector2:
	return home + off + kb


func center() -> Vector2:
	var foot_gap := (fh - (bbox.position.y + bbox.size.y)) * px_scale
	return home + off + kb + Vector2(cx(), -foot_gap - height() * 0.5 - lift - air)


func home_center() -> Vector2:
	var foot_gap := (fh - (bbox.position.y + bbox.size.y)) * px_scale
	return home + Vector2(cx(), -foot_gap - height() * 0.5)


func top() -> Vector2:
	var foot_gap := (fh - (bbox.position.y + bbox.size.y)) * px_scale
	return home + off + kb + Vector2(cx(), -foot_gap - height() - lift - air)


func hand() -> Vector2:
	return center() + Vector2(facing * width() * 0.42, -height() * 0.08)


func reach() -> float:
	return 20.0 * px_scale if map_mode else 0.0


func front_point() -> Vector2:
	return home + Vector2(cx() + facing * width() * 0.5, 0)


func _process(delta: float) -> void:
	hover_t += delta
	fall_left = maxf(0.0, fall_left - delta)
	if telegraph_text != "" and not dead_done:
		mat.set_shader_parameter("glow", 0.55 + 0.45 * sin(hover_t * 9.0))
	if prompt_on:
		prompt_t += delta
	var r := hp_ratio()
	bar_shown = move_toward(bar_shown, r, delta * 1.6)
	bar_ghost = move_toward(bar_ghost, r, delta * (0.45 if bar_ghost > r else 1.6))
	if _pose_lock > 0.0:
		_pose_lock -= delta
		if _pose_lock <= 0.0 and u.get("alive", false) and spr.animation == "hurt":
			pose("guard" if u.get("guard", false) else "idle")
	if map_mode:
		_auto_walk()
	_apply()
	status_fx.step(delta)
	if spr.animation == "idle" and not walking:
		spr.speed_scale = idle_rate * status_fx.idle_speed()
	overhead.queue_redraw()


func _walk_ok() -> bool:
	if dead_done or not u.get("alive", false):
		return false
	if _explicit == "idle" or _explicit == "attack:0" or _explicit == "walk":
		return dash_mode or lift < 14.0
	return false


func _auto_walk() -> void:
	var p := home + off
	var d := p - _last_pos
	_last_pos = p
	if dash_mode:
		_auto_dash(d)
		return
	if absf(d.x) > 0.12 and _walk_ok():
		_move_n += 1
		_still_n = 0
		if _move_n >= 1:
			var back := signf(d.x) != signf(facing) and absf(off.x) > 12.0
			if not walking:
				_walk_restore = [spr.animation, spr.frame, spr.is_playing()]
				walking = true
				spr.play("walk")
				spr.speed_scale = 1.0
			walk_back = back
			spr.speed_scale = clampf(absf(d.x) / maxf(get_process_delta_time(), 0.001) / 90.0, 1.0, 2.5)
	else:
		_move_n = 0
		if walking:
			_still_n += 1
			if _still_n >= 3:
				_end_walk(true)


func _auto_dash(d: Vector2) -> void:
	var dt := get_process_delta_time()
	if absf(d.x) > 0.12 and _walk_ok():
		_still_n = 0
		var back := signf(d.x) != signf(facing)
		var anim := "retreat" if back else "dash"
		if not walking:
			_walk_restore = [spr.animation, spr.frame, spr.is_playing()]
			walking = true
			_hop_len = 0.0
			_ghost_t = 0.0
			if fx_host:
				BattleFx.dust_puff(fx_host, feet() + Vector2(cx(), 0), -signf(d.x), 5, 0.9)
		if spr.animation != anim:
			spr.play(anim)
			spr.speed_scale = 1.0
		walk_back = false
		if back:
			_hop_step(absf(d.x))
		else:
			hop_y = 0.0
			_ghost_t -= dt
			if _ghost_t <= 0.0:
				_ghost_t = 0.035
				afterimage(get_parent(), Color(0.75, 0.88, 1.0, 0.38))
				if fx_host and lift < 4.0:
					BattleFx.dust_puff(fx_host, feet() + Vector2(cx(), 0), -signf(d.x), 2, 0.6)
	elif walking:
		_still_n += 1
		if _still_n >= 3:
			_end_walk(true)


func _hop_step(dx: float) -> void:
	if lift > 0.5:
		_hop_len = 0.0
		hop_y = 0.0
		return
	if _hop_len <= 0.0:
		var rem := absf(off.x) + dx
		var n := clampi(roundi(rem / 70.0), 1, 2)
		_hop_len = maxf(rem / float(n), 12.0)
		_hop_go = 0.0
	var k0 := floori(_hop_go / _hop_len)
	_hop_go += dx
	var k1 := floori(_hop_go / _hop_len)
	hop_y = absf(sin(PI * _hop_go / _hop_len)) * 7.0
	if k1 != k0 and fx_host:
		BattleFx.dust_puff(fx_host, feet() + Vector2(cx(), 0), facing, 3, 0.7)
		squash(1.12, 0.9, 0.12)


func _end_walk(restore: bool) -> void:
	hop_y = 0.0
	_hop_len = 0.0
	if not walking:
		return
	walking = false
	walk_back = false
	if restore and _walk_restore.size() == 3:
		var a: String = _walk_restore[0]
		if spr.sprite_frames.has_animation(a):
			spr.animation = a
			spr.set_frame_and_progress(int(_walk_restore[1]), 0.0)
			if bool(_walk_restore[2]):
				spr.play(a)
			else:
				spr.pause()


func _apply() -> void:
	var dt := get_process_delta_time()
	var jx := Vector2.ZERO
	if jit > 0.0:
		jit = move_toward(jit, 0.0, dt * jit_decay)
		jx = Vector2(randf_range(-jit, jit), randf_range(-jit, jit) * 0.4)
	position = (home + off + kb + jx).round()
	var bob := 0.0
	if hover and not dead_done:
		bob = round(sin(hover_t * 3.0) * 3.0) - 6.0
	if vjump and spr.animation == "victory" and not dead_done:
		bob -= round(absf(sin(hover_t * 3.4)) * 2.0)
	spr.position = Vector2(0, round(-lift - air - hop_y + bob))
	spr.scale = Vector2(px_scale * sq.x, px_scale * sq.y)
	if map_mode:
		_apply_map()
	else:
		spr.rotation = 0.0
	var extra := tilt * facing
	if status_fx and not walking and spr.animation == "idle":
		extra += status_fx.sway()
	if wob_amp != 0.0:
		wob_t += dt
		var dec := exp(-wob_t * 5.5)
		extra += wob_amp * dec * sin(wob_t * 30.0)
		if dec < 0.02:
			wob_amp = 0.0
	spr.rotation += extra
	if spin_r != 0.0:
		var hc := height() * 0.5 + (fh - (bbox.position.y + bbox.size.y)) * px_scale
		spr.rotation += spin_r
		spr.position += Vector2(0, -hc) - Vector2(0, -hc).rotated(spin_r)
	if not auras.is_empty():
		_physics_aura()
	if _wback != null:
		_weapon_sync(dt)
	queue_redraw()


func refresh_weapon() -> void:
	if not map_mode or u.get("side") != "ally":
		return
	for n in [_wback, _wfront]:
		if n != null:
			n.queue_free()
	_wback = null
	_wfront = null
	_wl = {}
	_w_trail = []
	weapon = {}
	wposes = {}
	var wid := _weapon_item()
	var wa := Art.weapon_art(wid, art_id) if wid != "" else {}
	var wp := Art.weapon_poses(walk_id)
	if not wp.is_empty() and wp.get("poses") is Dictionary:
		weapon = wa if not wa.is_empty() else {"length": 38.0}
		wposes = wp
	var a := spr.animation
	var f := spr.frame
	var playing := spr.is_playing()
	spr.sprite_frames = Art.map_battler(walk_id, true, weapon.has("tex"))
	if spr.sprite_frames.has_animation(a):
		spr.animation = a
		spr.frame = f
		if playing:
			spr.play(a)
	if not wposes.is_empty():
		_weapon_build()
	_apply()


func _weapon_item() -> String:
	var m = u.get("member", {})
	if not (m is Dictionary):
		return ""
	var eq = (m as Dictionary).get("equip", {})
	if not (eq is Dictionary) or eq.get("weapon") == null:
		return ""
	return str(eq["weapon"])


func _weapon_now() -> void:
	if _wback != null:
		_weapon_sync(0.0)


func _weapon_build() -> void:
	if not spr.frame_changed.is_connected(_weapon_now):
		spr.frame_changed.connect(_weapon_now)
		spr.animation_changed.connect(_weapon_now)
	_wback = Node2D.new()
	_wback.show_behind_parent = true
	spr.add_child(_wback)
	_wfront = Node2D.new()
	spr.add_child(_wfront)
	var mk := func(parent: Node2D, key: String) -> WeaponLayer:
		var l := WeaponLayer.new()
		parent.add_child(l)
		_wl[key] = l
		return l
	if bool(weapon.get("glow", false)):
		(mk.call(_wback, "halo") as WeaponLayer).setup_halo()
	(mk.call(_wback, "trail") as WeaponLayer).kind = "trail"
	if weapon.get("wings") is Dictionary:
		(mk.call(_wback, "wings") as WeaponLayer).setup_blade(weapon["wings"], true)
	if weapon.get("tex") is Dictionary:
		(mk.call(_wback, "back") as WeaponLayer).setup_blade(weapon["tex"], true)
		(mk.call(_wfront, "front") as WeaponLayer).setup_blade(weapon["tex"], false)
	if bool(weapon.get("glow", false)):
		(mk.call(_wfront, "sparks") as WeaponLayer).kind = "sparks"


func _w_point(v: Array, tex: Texture2D) -> Vector2:
	var p := Vector2(float(v[0]) + 0.5, float(v[1]) + 0.5)
	if bool(tex.get_meta("mir", false)):
		p.x = 128.0 - p.x
	p.x += float(tex.get_meta("ox", 0))
	if bool(tex.get_meta("breath", false)) and p.y < float(tex.get_meta("waist", 0)):
		p.y += 1.0
	return p


func _w_anchor(pn: String, tex: Texture2D) -> Array:
	var e: Dictionary = wposes["poses"].get(pn, {})
	if e.is_empty():
		return []
	var h := _w_point(e["hilt"], tex)
	var t := _w_point(e["tip"], tex)
	return [h, (t - h).normalized(), e]


func blade_shine() -> void:
	_w_shine_t = 0.0


func _weapon_sync(dt: float) -> void:
	_w_t += dt
	_w_trail_t += dt
	_w_shine_t += dt
	var tex: Texture2D = spr.sprite_frames.get_frame_texture(spr.animation, spr.frame) if spr.sprite_frames.has_animation(spr.animation) else null
	var pn := str(tex.get_meta("pose", "")) if tex != null else ""
	var ok := tex != null and pn != "" and (wposes["poses"] as Dictionary).has(pn) and not lying and not gone
	var ash_v = mat.get_shader_parameter("ash")
	ok = ok and (ash_v == null or float(ash_v) <= 0.0) and dissolve_v <= 0.0
	_wback.visible = ok
	_wfront.visible = ok
	if not ok:
		_w_pose = pn
		return
	if pn != _w_pose:
		var sw: Array = wposes.get("swings", [])
		if sw.has([_w_pose, pn]):
			_w_trail = [_w_pose, pn, tex]
			_w_trail_t = 0.0
		elif not _w_trail.is_empty() and str(_w_trail[1]) != pn:
			_w_trail = []
		_w_pose = pn
	var sz := Vector2(tex.get_width(), tex.get_height())
	var o := spr.offset - sz * 0.5
	if spr.flip_h:
		_wback.position = Vector2(spr.offset.x + sz.x * 0.5, o.y)
		_wback.scale = Vector2(-1, 1)
	else:
		_wback.position = o
		_wback.scale = Vector2.ONE
	_wfront.position = _wback.position
	_wfront.scale = _wback.scale
	var an := _w_anchor(pn, tex)
	var h: Vector2 = an[0]
	var d: Vector2 = an[1]
	var e: Dictionary = an[2]
	var mirror := bool(tex.get_meta("mir", false))
	var clip := float(e.get("clip", -99.0))
	var fr: Array = e.get("front", wposes.get("front", [-2.5, 999]))
	var cols := {"tint": mat.get_shader_parameter("tint"), "flash": mat.get_shader_parameter("flash"), "flash_color": mat.get_shader_parameter("flash_color"), "silhouette": mat.get_shader_parameter("silhouette"), "silhouette_color": mat.get_shader_parameter("silhouette_color")}
	var sh := -999.0
	if _w_shine_t < 0.09:
		sh = 6.0
	elif _w_shine_t < 0.17:
		sh = 20.0
	elif _w_shine_t < 0.25:
		sh = 34.0
	for k in _wl:
		var l: WeaponLayer = _wl[k]
		if l.mat:
			for c in cols:
				if cols[c] != null:
					l.param(c, cols[c])
		match k:
			"back", "front":
				l.place(h, d, mirror, clip, Vector2(float(fr[0]), float(fr[1])) if k == "front" else Vector2(-9999, 9999))
				l.param("shine", sh)
			"wings":
				l.place(h, d, mirror, -99.0, Vector2(-9999, 9999))
			"halo":
				l.place(h, d, mirror, -99.0, Vector2.ZERO)
				l.param("halo_i", floor(_w_t * 10.0))
			"trail":
				_w_trail_draw(l)
			"sparks":
				_w_sparks_draw(l, h, d, int(floor(_w_t * 10.0)))


func _w_trail_draw(l: WeaponLayer) -> void:
	l.quads = []
	var k := 0.0
	var fade := 0.0
	if not _w_trail.is_empty():
		if _w_trail_t < 0.06:
			k = 1.0
			fade = 1.0
		elif _w_trail_t < 0.14:
			k = 0.65
			fade = 0.72
		elif _w_trail_t < 0.28:
			k = 0.35
			fade = 0.45
	if k <= 0.0:
		l.queue_redraw()
		return
	var tex: Texture2D = _w_trail[2]
	var e0: Dictionary = wposes["poses"].get(str(_w_trail[0]), {})
	var e1: Dictionary = wposes["poses"].get(str(_w_trail[1]), {})
	var g0 := Vector2(float(e0["hilt"][0]) + 0.5, float(e0["hilt"][1]) + 0.5)
	var t0 := Vector2(float(e0["tip"][0]) + 0.5, float(e0["tip"][1]) + 0.5)
	var g1 := Vector2(float(e1["hilt"][0]) + 0.5, float(e1["hilt"][1]) + 0.5)
	var t1 := Vector2(float(e1["tip"][0]) + 0.5, float(e1["tip"][1]) + 0.5)
	var a0 := (t0 - g0).angle()
	var a1 := (t1 - g1).angle()
	var da := fposmod(a1 - a0, TAU) - TAU
	var ln := float(weapon.get("length", 38))
	var strong := bool(weapon.get("strong", false))
	var larg := 0.62 if strong else 0.34
	var als := [120, 170, 230] if strong else [70, 110, 170]
	var tc: Array = weapon.get("trail", [[170, 186, 214], [214, 226, 242], [255, 255, 255]])
	var mir := bool(tex.get_meta("mir", false))
	var ox := float(tex.get_meta("ox", 0))
	var tf := func(p: Vector2) -> Vector2:
		return Vector2((128.0 - p.x if mir else p.x) + ox, p.y)
	var n := 28
	for z in 3:
		var c: Array = tc[mini(z, tc.size() - 1)]
		var col := Color8(int(c[0]), int(c[1]), int(c[2]), int(float(als[z]) * fade))
		var prev: Array = []
		for i in n + 1:
			var q := 1.0 - k + k * float(i) / float(n)
			var q2 := (q - 1.0 + k) / k
			var a := a0 + da * q
			var g := g0.lerp(g1, q)
			var w := ln * larg * pow(q2, 1.3) * (1.0 - z * 0.3)
			var ro := ln - z * 1.2
			var dv := Vector2(cos(a), sin(a))
			var po: Vector2 = tf.call(g + dv * ro)
			var pi: Vector2 = tf.call(g + dv * (ro - w))
			if not prev.is_empty():
				l.quads.append([PackedVector2Array([prev[0], po, pi, prev[1]]), col])
			prev = [po, pi]
	l.queue_redraw()


func _w_sparks_draw(l: WeaponLayer, h: Vector2, d: Vector2, i: int) -> void:
	l.sparks = []
	var rd := RandomNumberGenerator.new()
	rd.seed = 3
	for _n in 12:
		var s := rd.randf_range(4.0, 54.0)
		var o := rd.randf_range(-15.0, 15.0)
		var p := (i + rd.randi_range(0, 7)) % 8
		if p > 5:
			continue
		var x := floorf(h.x + d.x * s - d.y * o)
		var y := floorf(h.y + d.y * s + d.x * o - p * 2.2)
		var r: int = [0, 1, 2, 2, 1, 0][p]
		for uu in range(-r, r + 1):
			var c := Color.WHITE if absi(uu) < r or r == 0 else Color8(255, 214, 100)
			l.sparks.append([Vector2(x + uu, y), c])
			l.sparks.append([Vector2(x, y + uu), c])
	l.queue_redraw()


func _apply_map() -> void:
	spr.flip_h = user_flip != walk_back
	var a := spr.animation
	var l := 0.0
	var arr: Array = leans.get(a, [])
	if spr.frame < arr.size():
		l = float(arr[spr.frame])
	if a == "hurt" and not pose_dano:
		l = -0.12
	spr.skew = -facing * l if not spr.flip_h else facing * l
	if a == "dead" and not pose_ko:
		fall_k = move_toward(fall_k, 1.0, get_process_delta_time() * 5.0)
	else:
		fall_k = 0.0
	if fall_k > 0.0:
		var e := 1.0 - pow(1.0 - fall_k, 2.0)
		spr.rotation = -facing * PI * 0.5 * e
		spr.skew = 0.0
		spr.position += Vector2(facing * height() * 0.45 * e, -round(bbox.size.x * 0.3 * px_scale * e))
	else:
		spr.rotation = 0.0


func _draw() -> void:
	if gone:
		return
	var w := maxf(12.0, width() * (0.32 if hover else 0.5))
	var a := clampf(1.0 - lift / 120.0, 0.3, 1.0)
	if dissolve_v > 0.0:
		a *= 1.0 - dissolve_v
	var sc := 1.0 - clampf(lift / 160.0, 0.0, 0.4)
	var col := Color(0.05, 0.02, 0.09)
	draw_set_transform(Vector2(cx(), -1), 0.0, Vector2(sc, 0.26 * sc))
	draw_circle(Vector2.ZERO, w, Color(col, 0.16 * a), true, -1.0, false)
	draw_circle(Vector2.ZERO, w * 0.78, Color(col, 0.18 * a), true, -1.0, false)
	draw_circle(Vector2.ZERO, w * 0.52, Color(col, 0.2 * a), true, -1.0, false)
	if status_fx and not dead_done:
		status_fx.draw_ground(self, w, a)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func pose(p: String) -> void:
	if spr != null and not spr.sprite_frames.has_animation(p):
		p = str(POSE_ALIAS.get(p, p))
	if spr == null or not spr.sprite_frames.has_animation(p):
		return
	if dead_done and p != "dead" and not u.get("alive", false):
		return
	if p == "dead" and _can_lie():
		if not lying:
			_lie_now()
		return
	if map_mode:
		_explicit = p
		_end_walk(false)
	var was := spr.animation
	spr.play(p)
	if p == "victory" and vjump and was != "victory":
		_victory_hop()
	if p == "idle" or p == "victory":
		var hsh := absi(hash(art_id + str(u.get("uid", 0))))
		idle_rate = 0.82 + float(hsh % 7) * 0.06
		spr.speed_scale = idle_rate
		if was != p:
			var n := spr.sprite_frames.get_frame_count(p)
			spr.set_frame_and_progress((hsh / 7) % maxi(1, n), float(hsh % 10) / 10.0)
	else:
		spr.speed_scale = 1.0


func _victory_hop() -> void:
	_vic_seq += 1
	var seq := _vic_seq
	var hsh := absi(hash(art_id))
	await get_tree().create_timer(0.05 + float(hsh % 5) * 0.06, false).timeout
	if not is_instance_valid(self) or seq != _vic_seq or spr.animation != "victory":
		return
	squash(1.15, 0.86, 0.12)
	var tw := set_air(20.0, 0.2, Tween.EASE_OUT)
	await tw.finished
	if not is_instance_valid(self) or seq != _vic_seq:
		return
	await land(0.18, 0.7)


func frame(p: String, i: int) -> void:
	if spr != null and not spr.sprite_frames.has_animation(p):
		p = str(POSE_ALIAS.get(p, p))
	if spr == null or not spr.sprite_frames.has_animation(p):
		return
	if map_mode:
		_explicit = "%s:%d" % [p, i]
		_end_walk(false)
	spr.animation = p
	var n := spr.sprite_frames.get_frame_count(p)
	spr.set_frame_and_progress(clampi(i, 0, maxi(0, n - 1)), 0.0)
	spr.pause()


func rest_pose() -> void:
	if not u.get("alive", false):
		pose("dead")
	elif u.get("guard", false):
		pose("guard")
	else:
		pose("idle")


func telegraph(text: String) -> void:
	telegraph_text = text
	if mat:
		mat.set_shader_parameter("glow_color", Color("#ff3a4a"))
		mat.set_shader_parameter("glow", 0.0 if text == "" else 0.8)


func defense_prompt(on: bool) -> void:
	prompt_on = on
	prompt_t = 0.0
	if on:
		flash(Color("#8ae8ff"), 0.25, 0.6)


func flash(col: Color = Color.WHITE, time: float = 0.18, strength: float = 1.0) -> void:
	if _flash_tw and _flash_tw.is_valid():
		_flash_tw.kill()
	mat.set_shader_parameter("flash_color", col)
	mat.set_shader_parameter("flash", strength)
	_flash_tw = create_tween()
	_flash_tw.tween_method(func(v: float): mat.set_shader_parameter("flash", v), strength, 0.0, time)


func set_tint(col: Color) -> void:
	base_tint = col
	if _tint_tw and _tint_tw.is_valid():
		_tint_tw.kill()
	mat.set_shader_parameter("tint", col)


func tint_fade(from: Color, dur: float, hold: float = 0.0) -> void:
	if _tint_tw and _tint_tw.is_valid():
		_tint_tw.kill()
	mat.set_shader_parameter("tint", from)
	_tint_tw = create_tween()
	if hold > 0.0:
		_tint_tw.tween_interval(hold)
	_tint_tw.tween_method(func(c: Color): mat.set_shader_parameter("tint", c), from, base_tint, dur)


func move_to(target_off: Vector2, dur: float, arc: float = 0.0, trans: Tween.TransitionType = Tween.TRANS_QUAD, ease_type: Tween.EaseType = Tween.EASE_IN_OUT, to_lift: float = 0.0) -> Tween:
	if map_mode and arc <= 16.0 and to_lift == 0.0 and lift == 0.0:
		arc = 0.0
	var tw := create_tween()
	var from := off
	var l0 := lift
	var step := func(f: float) -> void:
		var e: float = Tween.interpolate_value(0.0, 1.0, f, 1.0, trans, ease_type)
		off = from.lerp(target_off, e)
		lift = lerpf(l0, to_lift, e) + arc * 4.0 * f * (1.0 - f)
	tw.tween_method(step, 0.0, 1.0, maxf(dur, 0.01))
	tw.tween_callback(func(): lift = to_lift)
	return tw


func afterimage(parent: Node, col: Color = Color(0.6, 0.85, 1.0, 0.45)) -> void:
	if spr == null or parent == null:
		return
	var tex := spr.sprite_frames.get_frame_texture(spr.animation, spr.frame)
	if tex == null:
		return
	var g := Sprite2D.new()
	g.texture = tex
	g.centered = true
	g.offset = spr.offset
	g.scale = spr.scale
	g.flip_h = spr.flip_h
	g.skew = spr.skew
	g.rotation = spr.rotation
	g.texture_filter = spr.texture_filter
	g.global_position = spr.global_position
	g.modulate = col
	g.z_index = -1
	if _wback != null and _wback.visible:
		for holder in [_wback, _wfront]:
			var hc := Node2D.new()
			hc.position = holder.position
			hc.scale = holder.scale
			hc.show_behind_parent = holder.show_behind_parent
			for l in holder.get_children():
				if l is WeaponLayer and l.kind == "blade":
					hc.add_child(l.clone())
			g.add_child(hc)
	parent.add_child(g)
	var tw := g.create_tween()
	tw.tween_property(g, "modulate:a", 0.0, 0.22)
	tw.tween_callback(g.queue_free)


func aura_on(name: String, scale_k: float = 1.0) -> void:
	var tex := BattleFx.fx_texture(name)
	if tex == null:
		return
	var e: Dictionary = BattleFx.fx_manifest().get(name, {})
	var fr: Array = e.get("frame", [80, 112])
	var a := BattleFx.FxSprite.new()
	a.texture = tex
	a.frames = int(e.get("frames", 1))
	a.hframes = maxi(1, a.frames)
	a.fps = float(e.get("fps", 10))
	a.loop = true
	a.life = 9999.0
	a.material = BattleFx.add_material()
	a.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var k := clampf(height() / 80.0, 0.6, 2.2) * scale_k
	a.scale = Vector2(k * clampf(width() / 50.0, 0.8, 1.6), k)
	a.position = Vector2(cx(), -float(fr[1]) * 0.5 * a.scale.y + 6.0)
	a.z_index = -1
	a.modulate = Color(1, 1, 1, 0.0)
	add_child(a)
	move_child(a, 0)
	var tw := a.create_tween()
	tw.tween_property(a, "modulate:a", 0.95, 0.15)
	auras.append(a)


func aura_off(dur: float = 0.2) -> void:
	for a in auras:
		if is_instance_valid(a):
			a.stop(dur)
	auras.clear()


func _physics_aura() -> void:
	for a in auras:
		if is_instance_valid(a):
			a.position.y = -float(a.texture.get_height()) * 0.5 * a.scale.y + 6.0 - lift


func set_alpha(a: float) -> void:
	if spr:
		spr.modulate.a = a


func face_flip(on: bool) -> void:
	if map_mode:
		user_flip = on
		_apply_map()
	elif spr:
		spr.flip_h = on


func squash(x: float, y: float, dur: float = 0.12) -> void:
	if _sq_tw and _sq_tw.is_valid():
		_sq_tw.kill()
	_sq_tw = create_tween()
	_sq_tw.tween_property(self, "sq", Vector2(x, y), dur * 0.4)
	_sq_tw.tween_property(self, "sq", Vector2.ONE, dur * 0.6)


func set_air(h: float, dur: float, ease_type: Tween.EaseType = Tween.EASE_OUT, trans: Tween.TransitionType = Tween.TRANS_QUAD) -> Tween:
	if _air_tw and _air_tw.is_valid():
		_air_tw.kill()
	_air_tw = create_tween()
	_air_tw.tween_property(self, "air", h, maxf(dur, 0.01)).set_trans(trans).set_ease(ease_type)
	return _air_tw


func land(dur: float = 0.16, power: float = 1.0) -> void:
	var tw := set_air(0.0, dur, Tween.EASE_IN)
	await tw.finished
	if not is_instance_valid(self):
		return
	squash(1.25, 0.78, 0.22)
	var fp := feet() + Vector2(cx(), 0)
	BattleFx.dust_puff(fx_host, fp + Vector2(-8, 0), 1.0, int(5 * power), power)
	BattleFx.dust_puff(fx_host, fp + Vector2(8, 0), -1.0, int(5 * power), power)
	if power > 1.2 and fx_host:
		BattleFx.ring(fx_host, fp, Color(0.9, 0.85, 0.7, 0.7), 6, 34 * power, 0.3, 0.3, 2)


func knock(dx: float, out_t: float, hold: float, back_t: float) -> void:
	if _kb_tw and _kb_tw.is_valid():
		_kb_tw.kill()
	_kb_tw = create_tween()
	_kb_tw.tween_property(self, "kb", Vector2(kb.x + dx, 0), out_t).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	if hold > 0.0:
		_kb_tw.tween_interval(hold)
	if back_t > 0.0:
		_kb_tw.tween_property(self, "kb", Vector2.ZERO, back_t).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN_OUT)


const HURT_TINT := {
	"fire": Color(1.6, 0.75, 0.35), "ice": Color(0.6, 1.0, 1.6), "thunder": Color(1.5, 1.45, 0.5),
	"holy": Color(1.5, 1.35, 0.8), "light": Color(1.5, 1.35, 0.8), "dark": Color(0.85, 0.5, 1.3),
	"poison": Color(0.8, 1.35, 0.5), "wind": Color(0.85, 1.35, 1.0), "earth": Color(1.25, 1.0, 0.7),
}


func hurt(dir: float, power: float = 1.0, el: String = "none", heavy: bool = false) -> void:
	if dead_done:
		return
	last_dir = dir
	_hurt_seq += 1
	var seq := _hurt_seq
	flash(Color.WHITE, 0.1, 1.0)
	var p := clampf(power, 0.2, 2.5)
	if u.get("alive", false):
		pose("hurt")
		_pose_lock = 0.36 + (0.3 if heavy else 0.0)
	var tcol: Color = HURT_TINT.get(el, Color(1.55, 0.55, 0.55))
	tint_fade(tcol, 0.42 if el != "ice" else 0.35, 0.05 if el != "ice" else 0.45)
	var dist := (7.0 + 9.0 * p) * (1.7 if heavy else 1.0)
	knock(dir * dist, 0.1, 0.1 if not heavy else 0.22, 0.34)
	if _sq_tw and _sq_tw.is_valid():
		_sq_tw.kill()
	_sq_tw = create_tween()
	_sq_tw.tween_property(self, "sq", Vector2(0.8, 1.16), 0.04)
	_sq_tw.tween_property(self, "sq", Vector2(1.12, 0.92), 0.08)
	_sq_tw.tween_property(self, "sq", Vector2.ONE, 0.14).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	wob_amp = -dir * facing * 0.1 * clampf(p, 0.5, 1.4) * (0.35 if el == "ice" else 1.0)
	wob_t = 0.0
	jit = 2.0 + 1.6 * p
	jit_decay = 10.0
	if el == "thunder":
		jit = 5.0
		jit_decay = 9.0
	if fx_host:
		BattleFx.dust_puff(fx_host, feet() + Vector2(cx(), 0), dir, 4 + int(p * 2.0), 0.8 + p * 0.3)
	if heavy and u.get("alive", false) and air < 4.0:
		_hop(18.0 + 8.0 * p, seq)
	_el_flavor(el, seq)


func dodge(dir: float) -> void:
	afterimage(get_parent(), Color(0.7, 0.95, 1.0, 0.5))
	knock(dir * 20.0, 0.07, 0.16, 0.22)
	var tw := set_air(10.0, 0.08, Tween.EASE_OUT)
	tw.tween_property(self, "air", 0.0, 0.14).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	squash(0.9, 1.1, 0.2)


func _hop(h: float, seq: int) -> void:
	var tw := set_air(h, 0.16, Tween.EASE_OUT)
	await tw.finished
	if not is_instance_valid(self) or seq != _hurt_seq:
		return
	await land(0.2, 1.0)


func _el_flavor(el: String, seq: int) -> void:
	if fx_host == null:
		return
	match el:
		"fire":
			var e := BattleFx.spawn_particles(fx_host, center() + Vector2(0, height() * 0.2), {"amount": 14, "one_shot": false, "explosive": 0.0, "colors": [Color("#fff3a0"), Color("#ff9a3a"), Color("#c8321e")], "vmin": 10, "vmax": 30, "gravity": Vector2(0, -90), "life": 0.6, "box": Vector2(width() * 0.3, height() * 0.3), "smin": 1, "smax": 2, "add": true, "z": 3})
			for i in 5:
				await get_tree().create_timer(0.07, false).timeout
				if not is_instance_valid(self):
					break
				mat.set_shader_parameter("tint", Color(1.7, 0.8, 0.4) if i % 2 == 0 else base_tint.lerp(Color(1.4, 0.8, 0.5), 0.5))
			if is_instance_valid(self) and seq == _hurt_seq:
				tint_fade(Color(1.3, 0.8, 0.6), 0.25)
			if is_instance_valid(e):
				e.emitting = false
				e.get_tree().create_timer(0.7, false).timeout.connect(e.queue_free)
		"ice":
			BattleFx.spawn_particles(fx_host, center(), {"amount": 10, "colors": [Color("#ffffff"), Color("#9ae8ff"), Color("#3a8ad8")], "vmin": 40, "vmax": 110, "dir": Vector2(-last_dir, -1).normalized(), "spread": 70.0, "gravity": Vector2(0, 320), "life": 0.6, "smin": 2, "smax": 3, "z": 3})
			BattleFx.sprite(fx_host, "ice_spikes", feet() + Vector2(cx(), 0), {"anchor": "bottom", "s": 0.7, "z": 3, "mod": Color(1, 1, 1, 0.85)})
		"thunder":
			for i in 6:
				if not is_instance_valid(self):
					break
				flash(Color("#fff7a0") if i % 2 == 0 else Color.WHITE, 0.04, 0.9 if i % 2 == 0 else 0.4)
				await get_tree().create_timer(0.045, false).timeout
			if is_instance_valid(self):
				BattleFx.burst(fx_host, center(), "thunder", 8, 0.8)
		"holy", "light":
			BattleFx.burst(fx_host, center(), "holy", 10, 1.0)
		"dark":
			BattleFx.burst(fx_host, center(), "dark", 12, 1.0)


func die(fx_parent: Node) -> void:
	if dead_done:
		return
	dead_done = true
	_pose_lock = 0.0
	var dir := last_dir
	_hurt_seq += 1
	flash(Color.WHITE, 0.26)
	frame("hurt", 0)
	if u.get("side") == "enemy":
		_ash_death(fx_parent, dir)
	else:
		_knock_out(fx_parent, dir)


func _can_lie() -> bool:
	return map_mode and u.get("side") == "ally"


func _lie_anim() -> String:
	return "fallen" if spr.sprite_frames.has_animation("fallen") else "hurt"


func _lie_air(dir: float) -> float:
	var anim := _lie_anim()
	var ext := width() * 0.4
	var tex := spr.sprite_frames.get_frame_texture(anim, 0) if spr.sprite_frames.has_animation(anim) else null
	var img := tex.get_image() if tex else null
	if img:
		var r := img.get_used_rect()
		var right := (dir > 0.0) != spr.flip_h
		ext = (r.end.x - fw * 0.5 if right else fw * 0.5 - r.position.x) * px_scale
	return ext - height() * 0.5 - _foot_gap() * px_scale - 3.0


func _lie_now() -> void:
	frame(_lie_anim(), 0)
	lying = true
	spin_r = PI * 0.5
	air = _lie_air(1.0)


func _knock_out(fx_parent: Node, dir: float) -> void:
	lying = true
	fall_left = 0.95
	tint_fade(Color(1.6, 0.55, 0.55), 0.6)
	set_tint(Color(0.75, 0.7, 0.8))
	tint_fade(Color(1.6, 0.55, 0.55), 0.6)
	jit = 0.0
	wob_amp = 0.0
	if _kb_tw and _kb_tw.is_valid():
		_kb_tw.kill()
	_kb_tw = create_tween()
	var slide := clampf(home.x + dir * 10.0, 56.0, 584.0) - home.x
	_kb_tw.tween_property(self, "kb", Vector2(slide, 0), 0.6).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var rest := _lie_air(dir)
	if _air_tw and _air_tw.is_valid():
		_air_tw.kill()
	_air_tw = create_tween()
	_air_tw.tween_property(self, "air", 18.0, 0.2).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	_air_tw.tween_property(self, "air", rest, 0.24).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	_air_tw.tween_callback(func(): frame(_lie_anim(), 0))
	_air_tw.tween_callback(_ash_thud.bind(fx_parent, dir, 0.95))
	_air_tw.tween_property(self, "air", rest + 6.0, 0.09).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	_air_tw.tween_property(self, "air", rest, 0.09).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	_air_tw.tween_callback(_ash_thud.bind(fx_parent, dir, 0.4))
	_spin_tw = create_tween()
	_spin_tw.tween_property(self, "spin_r", dir * PI * 0.5, 0.44).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)


func fade_away(fx_parent: Node) -> void:
	if gone:
		return
	await _burn_to_ash(fx_parent, 0.0, true)


func _foot_gap() -> float:
	return fh - (bbox.position.y + bbox.size.y)


func _ash_death(fx_parent: Node, dir: float) -> void:
	var big := height() > BIG_HEIGHT
	fall_left = ASH_FALL_TIME + (0.35 if big else 0.0)
	tint_fade(Color(1.6, 0.6, 0.6), 0.5)
	BattleFx.spikes(fx_parent, center(), Color("#ffe9b0"), 70.0 if big else 46.0, 0.24, 16)
	jit = 0.0
	wob_amp = 0.0
	if big or Combat.sprite_type(u) in SLUMPERS:
		_slump(dir)
		get_tree().create_timer(0.42, false).timeout.connect(func():
			if is_instance_valid(self) and dead_done and is_instance_valid(fx_parent):
				_ash_thud(fx_parent, dir, 1.0))
	else:
		_tumble(fx_parent, dir)
	await get_tree().create_timer(0.95, false).timeout
	if not is_instance_valid(self) or not dead_done or not is_instance_valid(fx_parent):
		return
	await _burn_to_ash(fx_parent, dir)


func _ash_thud(fx_parent: Node, dir: float, power: float) -> void:
	var fp := feet() + Vector2(cx(), 0)
	BattleFx.dust_puff(fx_parent, fp + Vector2(-14, 0), 1.0, int(9 * power), 1.3 * power)
	BattleFx.dust_puff(fx_parent, fp + Vector2(14, 0), -1.0, int(9 * power), 1.3 * power)
	if power > 0.9:
		BattleFx.ring(fx_parent, fp, Color(0.9, 0.85, 0.7, 0.7), 8, 46, 0.32, 0.28, 2)
		Sfx.play("hit", 0.6)


func _burn_to_ash(fx_parent: Node, dir: float, light: bool = false) -> void:
	var img: Image = null
	var tex := spr.sprite_frames.get_frame_texture(spr.animation, spr.frame)
	if tex:
		img = tex.get_image()
	if img and img.is_compressed():
		img.decompress()
	mat.set_shader_parameter("ash_foot", -_foot_gap())
	mat.set_shader_parameter("ash_height", bbox.size.y)
	var cols := LIGHT_COLS if light else ASH_COLS
	mat.set_shader_parameter("ash_hot", cols[0])
	mat.set_shader_parameter("ash_mid", cols[1])
	mat.set_shader_parameter("ash_low", cols[2])
	mat.set_shader_parameter("ash_grey", 0.25 if light else 0.9)
	var fx := AshFx.new()
	fx.wind = dir
	fx.light = light
	fx.ground = feet().y - 4.0
	fx.z_index = 4
	fx_parent.add_child(fx)
	var dur := 1.3 if height() > BIG_HEIGHT else 0.95
	var rate := 150.0 * clampf(width() / 48.0, 1.0, 3.0)
	var el := 0.0
	var acc := 0.0
	while el < dur:
		await get_tree().process_frame
		if not is_instance_valid(self) or not is_instance_valid(fx):
			return
		if not dead_done:
			fx.finish(center())
			return
		var dt := get_process_delta_time()
		el += dt
		var k := minf(1.0, el / dur)
		dissolve_v = k
		mat.set_shader_parameter("ash", k)
		acc += dt * rate
		while acc >= 1.0:
			acc -= 1.0
			_shed_at(fx, img, clampf(k * 1.42 - 0.18, 0.0, 1.0))
	fx.finish(center())
	_vanish()


func _shed_at(fx: AshFx, img: Image, along: float) -> void:
	var y := int(bbox.position.y + bbox.size.y - 1.0 - along * (bbox.size.y - 1.0))
	for tries in 6:
		var x := randi_range(int(bbox.position.x), int(bbox.end.x) - 1)
		var col := Color(0.5, 0.48, 0.55)
		if img:
			col = img.get_pixel(clampi(x, 0, img.get_width() - 1), clampi(y, 0, img.get_height() - 1))
			if col.a < 0.5:
				continue
		fx.shed(position + spr.transform * Vector2(x - fw * 0.5, y - fh), Color(col, 1.0))
		return


func _tumble(fx_parent: Node, dir: float) -> void:
	if _kb_tw and _kb_tw.is_valid():
		_kb_tw.kill()
	_kb_tw = create_tween()
	_kb_tw.tween_property(self, "kb", kb + Vector2(dir * 40.0, 0), 0.5)
	_kb_tw.tween_property(self, "kb", kb + Vector2(dir * 54.0, 0), 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var tall := height() > width() * 1.1
	var ground := _lie_air(dir) if tall else -_foot_gap() * px_scale
	if _air_tw and _air_tw.is_valid():
		_air_tw.kill()
	_air_tw = create_tween()
	_air_tw.tween_property(self, "air", 40.0, 0.22).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	_air_tw.tween_property(self, "air", ground, 0.28).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	_air_tw.tween_callback(_ash_thud.bind(fx_parent, dir, 1.0))
	_air_tw.tween_property(self, "air", ground + 11.0, 0.12).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	_air_tw.tween_property(self, "air", ground, 0.12).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	_air_tw.tween_callback(_ash_thud.bind(fx_parent, dir, 0.55))
	var turn := TAU + PI * 0.5 if tall else PI
	_spin_tw = create_tween()
	_spin_tw.tween_property(self, "spin_r", dir * (turn - PI * 0.08), 0.5)
	_spin_tw.tween_property(self, "spin_r", dir * turn, 0.24).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var gh := create_tween()
	for i in 6:
		gh.tween_callback(afterimage.bind(get_parent(), Color(1.0, 0.75, 0.6, 0.4)))
		gh.tween_interval(0.07)


func _slump(dir: float) -> void:
	var big := height() > BIG_HEIGHT
	knock(dir * (8.0 if big else 18.0), 0.3, 0.0, 0.0)
	set_air(0.0, 0.16, Tween.EASE_IN)
	jit = 5.0
	jit_decay = 7.0
	if _sq_tw and _sq_tw.is_valid():
		_sq_tw.kill()
	_sq_tw = create_tween()
	_sq_tw.tween_property(self, "sq", Vector2(0.94, 1.06), 0.12)
	_sq_tw.tween_property(self, "sq", Vector2(1.08, 0.82) if big else Vector2(1.35, 0.5), 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	var tl := create_tween()
	tl.tween_property(self, "tilt", dir * facing * (0.1 if big else 0.0), 0.42).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)


func _set_dissolve(v: float) -> void:
	dissolve_v = v
	mat.set_shader_parameter("dissolve", v)


func _vanish() -> void:
	gone = true
	spr.visible = false


func revive() -> void:
	dead_done = false
	gone = false
	fall_left = 0.0
	tilt = 0.0
	sq = Vector2.ONE
	for tw in [_spin_tw, _air_tw, _kb_tw]:
		if tw and tw.is_valid():
			tw.kill()
	if lying and spr.visible:
		spin_r = wrapf(spin_r, -PI, PI)
		_spin_tw = create_tween()
		_spin_tw.tween_property(self, "spin_r", 0.0, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		_air_tw = create_tween()
		_air_tw.tween_property(self, "air", 0.0, 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	else:
		spin_r = 0.0
		air = 0.0
	lying = false
	kb = Vector2.ZERO
	wob_amp = 0.0
	jit = 0.0
	status_fx.clear()
	visible = true
	spr.visible = true
	_set_dissolve(0.0)
	mat.set_shader_parameter("ash", 0.0)
	set_tint(Color.WHITE)
	pose("idle")


class Overhead extends Node2D:
	var unit: BattleUnit

	func _draw() -> void:
		if unit == null or unit.gone or not unit.show_overhead:
			return
		var uu := unit.u
		if uu.get("alive", false):
			_draw_stages(uu)
			if unit.prompt_on:
				_draw_prompt()
			if unit.telegraph_text != "":
				_draw_telegraph()
		if uu.get("side") != "enemy" or not uu.get("alive", false):
			return
		var t := unit.top() - unit.position
		if uu.get("boss", false):
			var nb := BattleFx.status_entries(uu).size()
			if nb > 0:
				var sw0 := mini(nb, 4) * 18 - 2
				BattleFx.draw_status(self, Vector2(floorf(t.x - sw0 * 0.5), maxf(t.y, 72.0 - unit.position.y) - 6.0), uu, 4, 18)
			return
		var w := clampf(unit.width() * 0.6, 28.0, 64.0)
		w = floorf(w)
		var x := floorf(t.x - w * 0.5)
		var y := floorf(t.y - 8.0)
		draw_rect(Rect2(x - 1, y - 1, w + 2, 5), Color(0.02, 0.03, 0.06))
		draw_rect(Rect2(x, y, w, 3), UiKit.HP_BACK)
		if unit.bar_ghost > unit.bar_shown:
			draw_rect(Rect2(x, y, floorf(w * unit.bar_ghost), 3), Color(1, 1, 1, 0.7))
		var fill := floorf(w * unit.bar_shown)
		if fill > 0:
			var col := UiKit.HP if unit.bar_shown > 0.3 else Color("#ff8a3a")
			draw_rect(Rect2(x, y, fill, 3), col)
			draw_rect(Rect2(x, y, fill, 1), col.lightened(0.35))
		var n := BattleFx.status_entries(uu).size()
		if n > 0:
			var sw := mini(n, 4) * 18 - 2
			BattleFx.draw_status(self, Vector2(floorf(t.x - sw * 0.5), y - 19), uu, 4, 18)

	func _draw_stages(uu: Dictionary) -> void:
		var list := []
		for b in uu.get("buffs", []):
			var st := int(b.get("stage", 0))
			if st != 0:
				list.append([str(b["stat"]), st])
		if list.is_empty():
			return
		var side := -1.0 if uu.get("side") == "enemy" else 1.0
		var c := unit.center() - unit.position
		var x := floorf(c.x + side * (unit.width() * 0.5 + 4.0))
		if side < 0.0:
			x -= 30.0
		var y := floorf(c.y - list.size() * 8.0)
		for e in list:
			var up: bool = int(e[1]) > 0
			var col := Color("#5cf07a") if up else Color("#ff5a5a")
			var tex := Art.icon(str(BattleFx.STAT_ICONS.get(str(e[0]), "star")))
			if tex:
				draw_texture_rect(tex, Rect2(x, y, 16, 16), false)
			for k in absi(int(e[1])):
				BattleFx.draw_arrow(self, Vector2(x + 17 + k * 6, y + 5), up, col)
			y += 16.0

	func _draw_prompt() -> void:
		var t := unit.top() - unit.position
		var k := clampf(unit.prompt_t / 0.5, 0.0, 1.0)
		var r := lerpf(30.0, 10.0, k)
		var p := Vector2(floorf(t.x), floorf(t.y - 20.0))
		var pulse := 0.6 + 0.4 * sin(unit.prompt_t * 30.0)
		draw_arc(p, r, 0.0, TAU, 24, Color(0.55, 0.92, 1.0, 0.9), 2.0, false)
		draw_circle(p, 9.0, Color(0.02, 0.05, 0.12, 0.9))
		draw_arc(p, 9.0, 0.0, TAU, 20, Color(1.0, 1.0, 1.0, pulse), 2.0, false)
		var f := UiKit.font()
		draw_string_outline(f, p + Vector2(-4, 5), "Z", HORIZONTAL_ALIGNMENT_LEFT, 16, 16, 3, Color(0.02, 0.03, 0.06))
		draw_string(f, p + Vector2(-4, 5), "Z", HORIZONTAL_ALIGNMENT_LEFT, 16, 16, Color("#8ae8ff"))
		var txt := I18n.t("b2_defend_prompt")
		draw_string_outline(f, p + Vector2(-60, -14), txt, HORIZONTAL_ALIGNMENT_CENTER, 120, 16, 3, Color(0.02, 0.03, 0.06))
		draw_string(f, p + Vector2(-60, -14), txt, HORIZONTAL_ALIGNMENT_CENTER, 120, 16, Color(0.6, 0.95, 1.0, pulse))

	func _draw_telegraph() -> void:
		var t := unit.top() - unit.position
		var f := UiKit.font()
		var y := floorf(maxf(t.y - 30.0, 96.0 - unit.position.y))
		var txt := "! %s !" % unit.telegraph_text
		var w := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + 12.0
		var x := floorf(t.x - w * 0.5)
		if unit.telegraph_dock.x > 0.0:
			var base := unit.get_parent().get_parent() as Node2D
			var org := unit.position + (base.position if base else Vector2.ZERO)
			x = floorf(unit.telegraph_dock.x - w - org.x)
			y = floorf(unit.telegraph_dock.y - org.y)
		var pulse := 0.65 + 0.35 * sin(unit.hover_t * 9.0)
		draw_rect(Rect2(x, y - 14, w, 18), Color(0.25, 0.02, 0.05, 0.85))
		draw_rect(Rect2(x, y - 14, w, 18), Color(1.0, 0.3, 0.35, pulse), false, 1.0)
		draw_string_outline(f, Vector2(x + 6, y), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, 3, Color(0.02, 0.03, 0.06))
		draw_string(f, Vector2(x + 6, y), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color(1.0, 0.75, 0.6))
