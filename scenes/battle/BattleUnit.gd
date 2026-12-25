class_name BattleUnit
extends Node2D

const SHADER := preload("res://scenes/battle/battle_unit.gdshader")
const FLYERS := ["bat", "spirit"]

const MAP_SCALE := 1.0

static var _bbox_cache: Dictionary = {}
static var map_sprites := true

var u: Dictionary = {}
var art_id := ""
var px_scale := 2.0
var spr: AnimatedSprite2D
var mat: ShaderMaterial
var overhead: Overhead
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


func setup(unit: Dictionary, scale_px: float = 2.0) -> void:
	u = unit
	px_scale = scale_px
	var ally: bool = u.get("side") == "ally"
	art_id = str(u.get("member_id", u.get("id", ""))) if ally else str(u.get("id", ""))
	facing = -1.0 if ally else 1.0
	hover = (not ally) and Combat.sprite_type(u) in FLYERS
	walk_id = Art.map_battler_id(art_id, ally) if map_sprites else ""
	map_mode = walk_id != ""
	spr = AnimatedSprite2D.new()
	if map_mode:
		var sfm := Art.map_battler(walk_id, ally)
		spr.sprite_frames = sfm
		leans = sfm.get_meta("lean", {})
		fw = 128
		fh = Art.MAP_BATTLER_FOOT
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
	bbox = _content_rect()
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


func _content_rect() -> Rect2:
	var ck := ("m|" + walk_id + str(u.get("side"))) if map_mode else art_id
	if _bbox_cache.has(ck):
		return _bbox_cache[ck]
	var r := Rect2(0, 0, fw, fh)
	var tex: Texture2D = null
	if spr.sprite_frames and spr.sprite_frames.has_animation("idle") and spr.sprite_frames.get_frame_count("idle") > 0:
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
	return home + off


func center() -> Vector2:
	var foot_gap := (fh - (bbox.position.y + bbox.size.y)) * px_scale
	return home + off + Vector2(cx(), -foot_gap - height() * 0.5 - lift)


func home_center() -> Vector2:
	var foot_gap := (fh - (bbox.position.y + bbox.size.y)) * px_scale
	return home + Vector2(cx(), -foot_gap - height() * 0.5)


func top() -> Vector2:
	var foot_gap := (fh - (bbox.position.y + bbox.size.y)) * px_scale
	return home + off + Vector2(cx(), -foot_gap - height() - lift)


func hand() -> Vector2:
	return center() + Vector2(facing * width() * 0.42, -height() * 0.08)


func reach() -> float:
	return 20.0 * px_scale if map_mode else 0.0


func front_point() -> Vector2:
	return home + Vector2(cx() + facing * width() * 0.5, 0)


func _process(delta: float) -> void:
	hover_t += delta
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
	overhead.queue_redraw()


func _walk_ok() -> bool:
	if dead_done or not u.get("alive", false):
		return false
	if _explicit == "idle" or _explicit == "attack:0" or _explicit == "walk":
		return lift < 14.0
	return false


func _auto_walk() -> void:
	var p := home + off
	var d := p - _last_pos
	_last_pos = p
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


func _end_walk(restore: bool) -> void:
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
	position = (home + off).round()
	var bob := 0.0
	if hover and not dead_done:
		bob = round(sin(hover_t * 3.0) * 3.0) - 6.0
	spr.position = Vector2(0, round(-lift + bob))
	spr.scale = Vector2(px_scale * sq.x, px_scale * sq.y)
	if map_mode:
		_apply_map()
	if not auras.is_empty():
		_physics_aura()
	queue_redraw()


func _apply_map() -> void:
	spr.flip_h = user_flip != walk_back
	var a := spr.animation
	var l := 0.0
	var arr: Array = leans.get(a, [])
	if spr.frame < arr.size():
		l = float(arr[spr.frame])
	spr.skew = -facing * l if not spr.flip_h else facing * l
	if a == "dead":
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
	var w := maxf(12.0, width() * 0.5)
	var a := clampf(1.0 - lift / 120.0, 0.3, 1.0)
	if dissolve_v > 0.0:
		a *= 1.0 - dissolve_v
	var sc := 1.0 - clampf(lift / 160.0, 0.0, 0.4)
	var col := Color(0.05, 0.02, 0.09)
	draw_set_transform(Vector2(cx(), -1), 0.0, Vector2(sc, 0.26 * sc))
	draw_circle(Vector2.ZERO, w, Color(col, 0.16 * a), true, -1.0, false)
	draw_circle(Vector2.ZERO, w * 0.78, Color(col, 0.18 * a), true, -1.0, false)
	draw_circle(Vector2.ZERO, w * 0.52, Color(col, 0.2 * a), true, -1.0, false)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func pose(p: String) -> void:
	if spr == null or not spr.sprite_frames.has_animation(p):
		return
	if dead_done and p != "dead" and not u.get("alive", false):
		return
	if map_mode:
		_explicit = p
		_end_walk(false)
	var was := spr.animation
	spr.play(p)
	if p == "idle" or p == "victory":
		var hsh := absi(hash(art_id + str(u.get("uid", 0))))
		spr.speed_scale = 0.82 + float(hsh % 7) * 0.06
		if was != p:
			var n := spr.sprite_frames.get_frame_count(p)
			spr.set_frame_and_progress((hsh / 7) % maxi(1, n), float(hsh % 10) / 10.0)
	else:
		spr.speed_scale = 1.0


func frame(p: String, i: int) -> void:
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
	mat.set_shader_parameter("tint", col)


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
	var tw := create_tween()
	tw.tween_property(self, "sq", Vector2(x, y), dur * 0.4)
	tw.tween_property(self, "sq", Vector2.ONE, dur * 0.6)


func hurt(dir: float, power: float = 1.0) -> void:
	flash(Color.WHITE, 0.16)
	if u.get("alive", false):
		pose("hurt")
		_pose_lock = 0.32
	var kb := 6.0 * power
	var base := off
	var tw := create_tween()
	tw.tween_property(self, "off", base + Vector2(dir * kb, 0), 0.06).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tw.tween_property(self, "off", base, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN_OUT)
	var tw2 := create_tween()
	tw2.tween_property(self, "sq", Vector2(1.12, 0.9), 0.05)
	tw2.tween_property(self, "sq", Vector2.ONE, 0.12)


func die(fx_parent: Node) -> void:
	if dead_done:
		return
	dead_done = true
	if u.get("side") == "enemy":
		flash(Color.WHITE, 0.12)
		frame("hurt", 0)
		var tw := create_tween()
		tw.tween_interval(0.12)
		tw.tween_method(_set_dissolve, 0.0, 1.0, 0.85)
		tw.tween_callback(_vanish)
		BattleFx.burst(fx_parent, center(), "death", 28)
	else:
		pose("dead")
		set_tint(Color(0.75, 0.7, 0.8))


func _set_dissolve(v: float) -> void:
	dissolve_v = v
	mat.set_shader_parameter("dissolve", v)


func _vanish() -> void:
	gone = true
	spr.visible = false


func revive() -> void:
	dead_done = false
	gone = false
	visible = true
	spr.visible = true
	_set_dissolve(0.0)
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
