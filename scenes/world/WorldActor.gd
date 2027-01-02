class_name WorldActor
extends Node2D

const TS := WorldInfo.TS
const U := TS / 16
const DIRS := {"up": Vector2i(0, -1), "down": Vector2i(0, 1), "left": Vector2i(-1, 0), "right": Vector2i(1, 0)}

static var grid := 1.0

var id := ""
var char_id := ""
var frames: SpriteFrames
var cell := Vector2i.ZERO
var from := Vector2i.ZERO
var moving := false
var prog := 0.0
var speed := 4.0
var walk := 0.0
var dir := "down"
var base_dir := "down"
var cloaked := false
var alpha := 1.0
var swap_t := 0.0
var emote_icon := ""
var emote_t := 0.0
var emote_dur := 1.3
var path: Array = []
var path_speed := 0.0
var def: Dictionary = {}
var wander := false
var home := Vector2i.ZERO
var wander_t := 2.0
var talking := false
var prev_dir := ""
var on_grass := false
var grass_tex: Texture2D
var breath := 0.0
var marker := false
var marker_t := 0.0
var is_hero := false
var follower := false
var lane_side := 0.0
var lane := 0.0
var carry := 0.0
var carry_frame := -1
var turn_hold := 0.0
var info: Dictionary = {}


func setup(actor_id: String, character: String, at: Vector2i, facing: String) -> void:
	id = actor_id
	char_id = character
	frames = Art.walk(Art.skin(character))
	info = Art.walk_info(Art.skin(character))
	place(at, facing)
	breath = randf() * 6.0
	wander_t = randf_range(1.0, 4.0)


func set_character(character: String) -> void:
	char_id = character
	frames = Art.walk(Art.skin(character))
	info = Art.walk_info(Art.skin(character))


func place(at: Vector2i, facing: String = "") -> void:
	cell = at
	from = at
	moving = false
	prog = 0.0
	if facing != "":
		dir = facing
	sync_pos()


func px() -> Vector2:
	var a := Vector2(from * TS)
	var b := Vector2(cell * TS)
	return a.lerp(b, prog) if moving else b


func sync_pos() -> void:
	var p := px()
	position = snapped_px(p + Vector2(lane, 0)) + Vector2(TS * 0.5, TS)


static func snapped_px(p: Vector2) -> Vector2:
	return (p * grid).round() / grid


func advance_walk(delta: float) -> void:
	walk += delta * speed * (1.25 if speed < 3.5 else (0.7 if speed > 6.0 else 1.0))


func rest() -> void:
	walk = fposmod(roundf(walk), 2.0)


func update_lane(delta: float) -> void:
	if not follower:
		lane = 0.0
		return
	var want := lane_side if dir == "up" or dir == "down" else 0.0
	lane = move_toward(lane, want, delta * 40.0 * U)


func start_move(d: String, spd: float) -> void:
	dir = d
	from = cell
	cell = cell + DIRS[d]
	moving = true
	prog = carry if carry_frame == Engine.get_process_frames() else 0.0
	carry = 0.0
	speed = spd
	sync_pos()


func step(delta: float) -> bool:
	if not moving:
		sync_pos()
		return false
	prog += delta * speed
	advance_walk(delta)
	var arrived := false
	if prog >= 1.0:
		carry = minf(prog - 1.0, 0.5)
		carry_frame = Engine.get_process_frames()
		prog = 1.0
		moving = false
		arrived = true
		from = cell
	sync_pos()
	return arrived


func face_toward(other: Vector2i) -> void:
	var d := other - cell
	if absi(d.x) > absi(d.y):
		dir = "right" if d.x > 0 else "left"
	elif d.y != 0:
		dir = "down" if d.y > 0 else "up"


func emote(icon: String, dur: float = 1.3) -> void:
	emote_icon = icon
	emote_t = 0.0
	emote_dur = dur


func _process(delta: float) -> void:
	breath += delta
	swap_t = maxf(0.0, swap_t - delta * 5.0)
	if emote_icon != "":
		emote_t += delta
		if emote_t >= emote_dur:
			emote_icon = ""
	if marker:
		marker_t += delta
	queue_redraw()


func frame_tex() -> Texture2D:
	if frames == null:
		return null
	var anim := ("walk_" if moving or walk_hold() else "idle_") + dir
	if not frames.has_animation(anim):
		anim = "idle_down"
	var n := frames.get_frame_count(anim)
	if n == 0:
		return null
	var idx := 0
	if anim.begins_with("walk_"):
		if n >= 6:
			idx = int(floor(walk * float(n) * 0.5)) % n
		else:
			idx = (int(floor(walk * 2.0)) + 1) % n
	return frames.get_frame_texture(anim, idx)


func walk_hold() -> bool:
	return false


func sprite_top() -> float:
	var foot := float(info.get("foot", 31))
	var top := float(info.get("top", 4))
	var sz: Vector2 = info.get("size", Vector2(24, 32))
	if not bool(info.get("hd", false)):
		return -sz.y + 2.0
	return -(foot - top) * float(info.get("scale", 1.0)) - 2.0


func _draw() -> void:
	if cloaked or alpha <= 0.01:
		return
	var mod := Color(1, 1, 1, alpha)
	var hd := bool(info.get("hd", false))
	var sw := 11.0 if hd else 6.5
	draw_set_transform(Vector2(0, -2.0 if hd else -1.5), 0.0, Vector2(1.0, 0.36))
	draw_circle(Vector2.ZERO, sw, Color(0.03, 0.02, 0.1, 0.18 * alpha))
	draw_circle(Vector2.ZERO, sw * 0.7, Color(0.03, 0.02, 0.1, 0.22 * alpha))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var bob := 0.0
	if not moving and not is_hero and not follower:
		bob = 1.0 if fmod(breath, 1.6) > 1.3 else 0.0
	var tex := frame_tex()
	var top := sprite_top()
	if tex != null:
		var sz := tex.get_size()
		var k := float(info.get("scale", 1.0))
		var foot := float(info.get("foot", sz.y - 1.0)) if hd else sz.y - 1.0
		var oy := -foot - 1.0
		var sq := sin(swap_t * PI) * 0.18
		draw_set_transform(Vector2(0, bob), 0.0, Vector2(k * (1.0 - sq), k * (1.0 + sq)))
		draw_texture(tex, Vector2(-sz.x * 0.5, oy).round(), mod)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if on_grass and grass_tex != null:
		var gs := grass_tex.get_size()
		var gk := float(TS) / gs.x
		var gh := roundf(gs.y * 0.375)
		draw_texture_rect_region(grass_tex, Rect2(-TS * 0.5, -gh * gk, TS, gh * gk), Rect2(0, gs.y - gh, gs.x, gh), mod)
	if emote_icon != "":
		var pop := clampf(emote_t / 0.12, 0.0, 1.0)
		PixelGlyph.draw_bubble(self, emote_icon, Vector2(0, top - roundf(sin(emote_t * 6.0)) * U), float(U), pop)
	elif marker:
		var y := top - 8.0 * U - roundf(absf(sin(marker_t * 3.0)) * 2.0) * U
		PixelGlyph.draw_glyph(self, "!", Vector2(-3 * U, y - U), float(U), UiKit.OUTLINE)
		PixelGlyph.draw_glyph(self, "!", Vector2(-U, y + U), float(U), UiKit.OUTLINE)
		PixelGlyph.draw_glyph(self, "!", Vector2(-2 * U, y), float(U), Color("#ffd24a"))
