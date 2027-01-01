class_name BattleFx
extends RefCounted

const ELEMENT_COLORS := {
	"fire": [Color("#ff7a2a"), Color("#ffd24a"), Color("#c8321e")],
	"ice": [Color("#8ae6ff"), Color("#e8fbff"), Color("#3a8ad8")],
	"thunder": [Color("#ffe85a"), Color("#ffffff"), Color("#b89a1a")],
	"holy": [Color("#fff3b0"), Color("#ffffff"), Color("#e0b84a")],
	"dark": [Color("#a05aff"), Color("#e0b8ff"), Color("#3a1460")],
	"wind": [Color("#8ff0a8"), Color("#e8fff0"), Color("#3aa060")],
	"poison": [Color("#a8e04a"), Color("#e8ff9a"), Color("#4a7a1a")],
	"heal": [Color("#7bff9a"), Color("#e8fff0"), Color("#2aa04a")],
	"buff": [Color("#ffd24a"), Color("#fff3b0"), Color("#c88a1a")],
	"debuff": [Color("#c070ff"), Color("#f0c8ff"), Color("#5a1a8a")],
	"shield": [Color("#7ac8ff"), Color("#e8f6ff"), Color("#2a6ab8")],
	"none": [Color("#ffffff"), Color("#fff3c8"), Color("#a8a8b8")],
	"physical": [Color("#ffffff"), Color("#fff3c8"), Color("#a8a8b8")],
	"earth": [Color("#c89a5a"), Color("#f0d8a0"), Color("#6a4a2a")],
	"light": [Color("#fff3b0"), Color("#ffffff"), Color("#e0b84a")],
	"lightning": [Color("#ffe85a"), Color("#ffffff"), Color("#b89a1a")],
}

const ELEM_ALIAS := {"light": "holy", "lightning": "thunder", "electric": "thunder", "shadow": "dark", "air": "wind", "rock": "earth"}

const STAT_ICONS := {"atk": "sword", "mag": "staff", "def": "shield", "res": "holy", "spd": "wind", "crit": "star", "hp": "heart", "mp": "mp", "sp": "sp", "regen": "heart", "dot": "poison", "burn": "fire", "bleed": "heart", "stun": "thunder", "taunt": "eye", "guard": "guard"}

const DIGITS := {
	"0": ["111", "101", "101", "101", "111"],
	"1": ["010", "110", "010", "010", "111"],
	"2": ["111", "001", "111", "100", "111"],
	"3": ["111", "001", "011", "001", "111"],
	"4": ["101", "101", "111", "001", "001"],
	"5": ["111", "100", "111", "001", "111"],
	"6": ["111", "100", "111", "101", "111"],
	"7": ["111", "001", "010", "010", "010"],
	"8": ["111", "101", "111", "101", "111"],
	"9": ["111", "101", "111", "001", "111"],
}

static var _dot_tex: Texture2D
static var _soft_tex: Texture2D
static var _add_mat: CanvasItemMaterial
static var _fx_man: Dictionary = {}
static var _fx_tex: Dictionary = {}

const AURA_BY_EL := {"fire": "aura_fire", "holy": "aura_gold", "light": "aura_gold", "thunder": "aura_gold", "dark": "aura_purple", "ice": "aura_blue", "wind": "aura_green", "poison": "aura_green", "heal": "aura_green", "buff": "aura_gold", "debuff": "aura_purple", "shield": "aura_blue", "earth": "aura_red", "none": "aura_blue", "physical": "aura_blue"}
const ORB_BY_EL := {"fire": "orb_fire", "ice": "orb_ice", "thunder": "orb_thunder", "holy": "orb_holy", "light": "orb_holy", "dark": "orb_dark", "poison": "orb_poison", "heal": "orb_heal", "wind": "orb_wind", "earth": "orb_red", "none": "orb_crystal", "physical": "orb_crystal", "buff": "orb_holy", "debuff": "orb_dark", "shield": "orb_ice"}
const SLASH_BY_EL := {"fire": "slash_fire", "holy": "slash_holy", "light": "slash_holy", "thunder": "slash_holy", "dark": "slash_dark", "wind": "slash_wind", "poison": "slash_poison", "ice": "slash", "none": "slash", "physical": "slash"}
const BOOM_BY_EL := {"fire": "explode", "holy": "explode_holy", "light": "explode_holy", "dark": "explode_dark", "ice": "ice_spikes", "thunder": "spark", "wind": "slash_wind", "poison": "bubbles", "earth": "rock_spikes", "heal": "sparkle", "none": "hit_big", "physical": "hit_big"}
const CIRCLE_BY_EL := {"fire": "circle_fire", "holy": "circle_holy", "light": "circle_holy", "dark": "circle_dark", "heal": "circle_nature", "poison": "circle_nature", "wind": "circle_nature", "ice": "circle_arcane", "thunder": "circle_arcane", "none": "circle_arcane", "buff": "circle_holy", "debuff": "circle_dark", "shield": "circle_arcane"}
const PILLAR_BY_EL := {"holy": "pillar_holy", "light": "pillar_holy", "dark": "pillar_dark", "heal": "pillar_heal", "fire": "pillar_fire", "none": "pillar_holy"}


static func clear_cache() -> void:
	_fx_tex.clear()
	_add_mat = null
	_dot_tex = null
	_soft_tex = null


static func fx_manifest() -> Dictionary:
	if _fx_man.is_empty():
		var d = Db.read_json("res://assets/fx/fx.json")
		if d is Dictionary:
			_fx_man = d
	return _fx_man


static func has_fx(name: String) -> bool:
	return fx_manifest().has(name)


static func fx_texture(name: String) -> Texture2D:
	if _fx_tex.has(name):
		return _fx_tex[name]
	var e: Dictionary = fx_manifest().get(name, {})
	var path := str(e.get("file", ""))
	var tex: Texture2D = null
	if path != "":
		if ResourceLoader.exists(path):
			tex = load(path)
		elif FileAccess.file_exists(path):
			var img := Image.load_from_file(path)
			if img:
				tex = ImageTexture.create_from_image(img)
	_fx_tex[name] = tex
	return tex


static func by_el(table: Dictionary, el: String, fallback: String) -> String:
	var k := str(ELEM_ALIAS.get(el, el))
	return str(table.get(k, table.get(el, fallback)))


static func sprite(parent: Node, name: String, pos: Vector2, o: Dictionary = {}) -> FxSprite:
	var tex := fx_texture(name)
	if tex == null or parent == null:
		return null
	var e: Dictionary = fx_manifest().get(name, {})
	var f := FxSprite.new()
	f.texture = tex
	f.frames = int(e.get("frames", 1))
	f.hframes = maxi(1, f.frames)
	f.fps = float(e.get("fps", 16)) * float(o.get("speed", 1.0))
	f.loop = bool(e.get("loop", false))
	f.life = float(o.get("life", -1.0))
	if not f.loop and f.life < 0.0:
		f.life = float(f.frames) / maxf(1.0, f.fps)
	elif f.loop and f.life < 0.0:
		f.life = 1.0
	f.position = pos.round()
	var sc = o.get("s", 1.0)
	f.scale = sc if sc is Vector2 else Vector2(float(sc), float(sc))
	f.flip_h = bool(o.get("flip", false))
	f.rotation = float(o.get("rot", 0.0))
	f.centered = true
	f.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var fr: Array = e.get("frame", [16, 16])
	var anchor := str(o.get("anchor", "center"))
	if anchor == "bottom":
		f.offset = Vector2(0, -float(fr[1]) * 0.5)
	elif anchor == "left":
		f.offset = Vector2(float(fr[0]) * 0.5, 0)
	if o.has("mod"):
		f.modulate = o["mod"] if o["mod"] is Color else Color(str(o["mod"]))
	if bool(o.get("add", e.get("add", false))):
		f.material = add_material()
	f.vel = o.get("vel", Vector2.ZERO)
	f.fade = float(o.get("fade", 0.0))
	f.grow = float(o.get("grow", 0.0))
	f.spin = float(o.get("spin", 0.0))
	f.z_index = int(o.get("z", 2))
	parent.add_child(f)
	return f


static func colors(kind: String) -> Array:
	return ELEMENT_COLORS.get(kind, ELEMENT_COLORS["none"])


static func dot_texture() -> Texture2D:
	if _dot_tex == null:
		var img := Image.create(2, 2, false, Image.FORMAT_RGBA8)
		img.fill(Color.WHITE)
		_dot_tex = ImageTexture.create_from_image(img)
	return _dot_tex


static func soft_texture() -> Texture2D:
	if _soft_tex == null:
		var img := Image.create(4, 4, false, Image.FORMAT_RGBA8)
		img.fill(Color(1, 1, 1, 0))
		for y in 4:
			for x in 4:
				if (x == 0 or x == 3) and (y == 0 or y == 3):
					continue
				img.set_pixel(x, y, Color(1, 1, 1, 1.0 if (x in [1, 2] and y in [1, 2]) else 0.55))
		_soft_tex = ImageTexture.create_from_image(img)
	return _soft_tex


static func add_material() -> CanvasItemMaterial:
	if _add_mat == null:
		_add_mat = CanvasItemMaterial.new()
		_add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return _add_mat


static func draw_digits(ci: CanvasItem, pos: Vector2, text: String, col: Color, outline: Color = Color(0.02, 0.03, 0.06)) -> void:
	var x := pos.x
	for ch in text:
		var g: Array = DIGITS.get(ch, [])
		if g.is_empty():
			x += 2
			continue
		for yy in 5:
			var row: String = g[yy]
			for xx in 3:
				if row[xx] == "1":
					ci.draw_rect(Rect2(x + xx - 1, pos.y + yy - 1, 3, 3), outline)
		for yy in 5:
			var row2: String = g[yy]
			for xx in 3:
				if row2[xx] == "1":
					ci.draw_rect(Rect2(x + xx, pos.y + yy, 1, 1), col)
		x += 4


static func draw_arrow(ci: CanvasItem, pos: Vector2, up: bool, col: Color) -> void:
	var o := Color(0.02, 0.03, 0.06)
	var rows := [[2, 1], [1, 3], [0, 5], [2, 1], [2, 1]]
	if not up:
		rows.reverse()
	for i in rows.size():
		var r: Array = rows[i]
		ci.draw_rect(Rect2(pos.x + r[0] - 1, pos.y + i - 1, r[1] + 2, 3), o)
	for i in rows.size():
		var r2: Array = rows[i]
		ci.draw_rect(Rect2(pos.x + r2[0], pos.y + i, r2[1], 1), col)


static func status_entries(u: Dictionary) -> Array:
	if u.is_empty():
		return []
	return Combat.buff_summary(u)


static func draw_status(ci: CanvasItem, pos: Vector2, u: Dictionary, max_n: int = 6, step: int = 18) -> int:
	var list := status_entries(u)
	var x := pos.x
	var n := 0
	for e in list:
		if n >= max_n:
			break
		var st := str(e.get("stat", ""))
		var tex := Art.icon(STAT_ICONS.get(st, "star"))
		var up: bool = bool(e.get("up", true))
		var tint := Color(1, 1, 1)
		if st == "bleed":
			StatusFx.draw_drop(ci, Vector2(x + 3, pos.y + 2))
		elif tex:
			ci.draw_texture_rect(tex, Rect2(x, pos.y, 16, 16), false, tint)
		if st in ["atk", "mag", "def", "res", "spd", "crit"]:
			draw_arrow(ci, Vector2(x + 11, pos.y), up, Color("#5cf07a") if up else Color("#ff5a5a"))
		var turns := int(e.get("turns", 0))
		if turns > 0 and turns < 90:
			draw_digits(ci, Vector2(x + 12, pos.y + 11), str(mini(turns, 9)), Color.WHITE)
		x += step
		n += 1
	return n


static func spawn_particles(parent: Node, pos: Vector2, o: Dictionary) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.position = pos
	p.texture = soft_texture() if o.get("soft", false) else dot_texture()
	p.amount = int(o.get("amount", 16))
	p.lifetime = float(o.get("life", 0.7))
	p.one_shot = bool(o.get("one_shot", true))
	p.explosiveness = float(o.get("explosive", 0.9))
	p.randomness = 0.4
	p.local_coords = bool(o.get("local", false))
	p.direction = o.get("dir", Vector2(0, -1))
	p.spread = float(o.get("spread", 180.0))
	p.gravity = o.get("gravity", Vector2(0, 120))
	p.initial_velocity_min = float(o.get("vmin", 30.0))
	p.initial_velocity_max = float(o.get("vmax", 90.0))
	p.damping_min = float(o.get("damp", 0.0))
	p.damping_max = float(o.get("damp", 0.0))
	p.scale_amount_min = float(o.get("smin", 1.0))
	p.scale_amount_max = float(o.get("smax", 2.0))
	if o.has("radial"):
		p.radial_accel_min = float(o["radial"])
		p.radial_accel_max = float(o["radial"])
	if o.has("tangent"):
		p.tangential_accel_min = float(o["tangent"])
		p.tangential_accel_max = float(o["tangent"])
	if o.has("box"):
		p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
		p.emission_rect_extents = o["box"]
	elif o.has("radius"):
		p.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
		p.emission_sphere_radius = float(o["radius"])
	elif o.has("ring"):
		p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RING
		p.emission_ring_radius = float(o["ring"])
		p.emission_ring_inner_radius = float(o["ring"]) - 2.0
	var cols: Array = o.get("colors", [Color.WHITE])
	var g := Gradient.new()
	g.remove_point(1)
	g.set_color(0, cols[0])
	if cols.size() > 1:
		g.add_point(0.45, cols[1])
	var last: Color = cols[cols.size() - 1]
	g.add_point(1.0, Color(last.r, last.g, last.b, 0.0))
	p.color_ramp = g
	if o.get("add", false):
		p.material = add_material()
	p.z_index = int(o.get("z", 0))
	parent.add_child(p)
	p.emitting = true
	if p.one_shot:
		var life := p.lifetime + 0.3
		p.get_tree().create_timer(life, false).timeout.connect(p.queue_free)
	return p


static func burst(parent: Node, pos: Vector2, kind: String, amount: int = 18, power: float = 1.0) -> void:
	var c := colors(kind)
	match kind:
		"fire":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 40 * power, "vmax": 120 * power, "gravity": Vector2(0, -80), "life": 0.6, "smin": 1, "smax": 3, "add": true, "radius": 6.0})
		"ice":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 50 * power, "vmax": 130 * power, "gravity": Vector2(0, 220), "life": 0.7, "smin": 1, "smax": 2})
		"thunder":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0]], "vmin": 80 * power, "vmax": 180 * power, "gravity": Vector2.ZERO, "damp": 200.0, "life": 0.35, "smin": 1, "smax": 2, "add": true})
		"holy":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 10, "vmax": 40 * power, "gravity": Vector2(0, -60), "life": 0.9, "smin": 1, "smax": 2, "add": true, "box": Vector2(14, 20)})
		"dark":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 20, "vmax": 50, "radial": -120.0, "gravity": Vector2.ZERO, "life": 0.6, "ring": 26.0, "smin": 1, "smax": 2})
		"wind":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 30, "vmax": 60, "tangent": 260.0, "radial": -30.0, "gravity": Vector2(0, -30), "life": 0.7, "ring": 18.0, "smin": 1, "smax": 2})
		"poison":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 10, "vmax": 40, "gravity": Vector2(0, -50), "life": 0.9, "box": Vector2(14, 10), "smin": 1, "smax": 3, "soft": true})
		"heal":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 10, "vmax": 30, "gravity": Vector2(0, -70), "life": 0.9, "box": Vector2(14, 18), "smin": 1, "smax": 2, "add": true, "explosive": 0.4})
		"buff":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 10, "vmax": 30, "gravity": Vector2(0, -90), "life": 0.8, "box": Vector2(14, 16), "smin": 1, "smax": 2, "add": true, "explosive": 0.5})
		"debuff":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 10, "vmax": 30, "gravity": Vector2(0, 90), "life": 0.8, "box": Vector2(14, 16), "smin": 1, "smax": 2, "explosive": 0.5})
		"shield":
			spawn_particles(parent, pos, {"amount": amount, "colors": [c[1], c[0], c[2]], "vmin": 0, "vmax": 10, "tangent": 120.0, "gravity": Vector2.ZERO, "life": 0.8, "ring": 22.0, "smin": 1, "smax": 2, "add": true})
		"dust":
			spawn_particles(parent, pos, {"amount": amount, "colors": [Color("#d8c8a8"), Color("#a8987a"), Color("#6a5a4a")], "vmin": 20 * power, "vmax": 70 * power, "dir": Vector2(0, -1), "spread": 70.0, "gravity": Vector2(0, 160), "life": 0.5, "smin": 1, "smax": 3, "box": Vector2(10, 2)})
		"coins":
			spawn_particles(parent, pos, {"amount": amount, "colors": [Color("#fff3a0"), Color("#ffd24a"), Color("#e8a83a")], "vmin": 70, "vmax": 140, "dir": Vector2(0, -1), "spread": 50.0, "gravity": Vector2(0, 260), "life": 1.0, "smin": 2, "smax": 3})
		"death":
			spawn_particles(parent, pos, {"amount": amount, "colors": [Color("#ffffff"), Color("#c8b8ff"), Color("#5a4a8a")], "vmin": 10, "vmax": 40, "gravity": Vector2(0, -50), "life": 1.2, "box": Vector2(20, 24), "smin": 1, "smax": 2, "explosive": 0.3})
		_:
			spawn_particles(parent, pos, {"amount": amount, "colors": [Color.WHITE, Color("#fff3c8"), Color("#b8b8c8")], "vmin": 50 * power, "vmax": 130 * power, "gravity": Vector2(0, 200), "damp": 60.0, "life": 0.35, "smin": 1, "smax": 2})


static func impact(parent: Node, pos: Vector2, kind: String, size: float = 30.0, facing: float = 1.0, crit: bool = false) -> void:
	var el := str(ELEM_ALIAS.get(kind, kind))
	var f: Fx = null
	match el:
		"fire":
			f = FxFlames.new()
		"ice":
			f = FxShards.new()
		"thunder":
			f = FxSpark.new()
		"holy":
			f = FxCross.new()
		"dark":
			f = FxVoid.new()
		"wind":
			f = FxCrescents.new()
		"earth":
			f = FxRocks.new()
		"slash", "heavy":
			f = FxSlashX.new()
		"thrust", "pierce", "arrow":
			f = FxPierce.new()
		"slam", "blunt", "bite", "hit":
			f = FxStar.new()
		_:
			return
	f.position = pos
	f.set("size", size * (1.25 if crit else 1.0))
	f.set("facing", facing)
	f.set("cols", colors(el if ELEMENT_COLORS.has(el) else "none"))
	f.life = 0.42 if el in ["slash", "heavy", "thrust", "pierce", "arrow", "slam", "blunt", "bite", "hit"] else 0.6
	f.z_index = 2
	parent.add_child(f)


static func ring(parent: Node, pos: Vector2, col: Color, r0: float, r1: float, life: float = 0.4, flat: float = 0.4, width: float = 2.0) -> Fx:
	var f := FxRing.new()
	f.position = pos
	f.col = col
	f.r0 = r0
	f.r1 = r1
	f.life = life
	f.flat = flat
	f.width = width
	parent.add_child(f)
	return f


static func circle(parent: Node, pos: Vector2, kind: String, radius: float = 26.0, life: float = 1.0) -> Fx:
	var f := FxCircle.new()
	f.position = pos
	f.cols = colors(kind)
	f.radius = radius
	f.life = life
	parent.add_child(f)
	return f


static func slash(parent: Node, pos: Vector2, facing: float, col: Color = Color.WHITE, size: float = 26.0, kind: String = "slash", life: float = 0.22) -> Fx:
	var f := FxSlash.new()
	f.position = pos
	f.facing = facing
	f.col = col
	f.size = size
	f.kind = kind
	f.life = life
	parent.add_child(f)
	return f


static func bolt(parent: Node, from: Vector2, to: Vector2, col: Color, life: float = 0.35, width: float = 2.0) -> Fx:
	var f := FxBolt.new()
	f.a = from
	f.b = to
	f.col = col
	f.life = life
	f.width = width
	parent.add_child(f)
	return f


static func beam(parent: Node, pos: Vector2, cols: Array, width: float = 22.0, height: float = 200.0, life: float = 0.6) -> Fx:
	var f := FxBeam.new()
	f.position = pos
	f.cols = cols
	f.width = width
	f.height = height
	f.life = life
	parent.add_child(f)
	return f


static func arrows(parent: Node, pos: Vector2, up: bool, col: Color, life: float = 0.8) -> Fx:
	var f := FxArrows.new()
	f.position = pos
	f.up = up
	f.col = col
	f.life = life
	parent.add_child(f)
	return f


static func bubble(parent: Node, pos: Vector2, col: Color, radius: float = 26.0, life: float = 0.8) -> Fx:
	var f := FxBubble.new()
	f.position = pos
	f.col = col
	f.radius = radius
	f.life = life
	parent.add_child(f)
	return f


static func flash_rect(parent: Node, col: Color, life: float = 0.2) -> Fx:
	var f := FxScreen.new()
	f.col = col
	f.life = life
	f.z_index = 50
	parent.add_child(f)
	return f


static func projectile(parent: Node, from: Vector2, to: Vector2, kind: String, dur: float, arc: float = 0.0) -> FxProjectile:
	var f := FxProjectile.new()
	f.a = from
	f.b = to
	f.kind = kind
	f.life = dur
	f.arc = arc
	f.cols = colors(kind)
	f.position = from
	parent.add_child(f)
	return f


class FxSprite extends Sprite2D:
	var t := 0.0
	var life := 0.5
	var fps := 16.0
	var frames := 1
	var loop := false
	var vel := Vector2.ZERO
	var fade := 0.0
	var grow := 0.0
	var spin := 0.0
	var follow: Node2D
	var follow_off := Vector2.ZERO

	func _process(delta: float) -> void:
		t += delta
		var fi := int(t * fps)
		frame = (fi % frames) if loop else mini(fi, frames - 1)
		if vel != Vector2.ZERO:
			position += vel * delta
		if follow != null:
			if is_instance_valid(follow):
				position = (follow.position + follow_off).round()
		if grow != 0.0:
			scale *= 1.0 + grow * delta
		if spin != 0.0:
			rotation += spin * delta
		if fade > 0.0 and t > life - fade:
			modulate.a = clampf((life - t) / fade, 0.0, 1.0)
		if t >= life:
			queue_free()

	func stop(after: float = 0.2) -> void:
		fade = after
		life = t + after


class FxBeamH extends Node2D:
	var t := 0.0
	var life := 0.6
	var a := Vector2.ZERO
	var b := Vector2.ZERO
	var cols: Array = [Color.WHITE, Color.WHITE, Color.GRAY]
	var width := 10.0
	var grow_t := 0.12

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()
		if t >= life:
			queue_free()

	func _draw() -> void:
		var k := clampf(t / maxf(life, 0.001), 0.0, 1.0)
		var reach := clampf(t / maxf(grow_t, 0.001), 0.0, 1.0)
		var tip := a.lerp(b, reach)
		var d := tip - a
		var ln := d.length()
		if ln < 1.0:
			return
		var ang := d.angle()
		var w := width * (1.0 - pow(k, 3.0)) * (0.9 + 0.1 * sin(t * 60.0))
		draw_set_transform(a, ang, Vector2.ONE)
		var c0: Color = cols[0]
		var c1: Color = cols[1]
		var c2: Color = cols[2]
		draw_rect(Rect2(0, -w * 0.5 - 2, ln, w + 4), Color(c2.r, c2.g, c2.b, 0.6))
		draw_rect(Rect2(0, -w * 0.5, ln, w), c0)
		draw_rect(Rect2(0, -w * 0.25, ln, w * 0.5), c1)
		draw_rect(Rect2(0, -1, ln, 2), Color.WHITE)
		for i in 6:
			var x := fmod(t * 420.0 + float(i) * 37.0, ln)
			draw_rect(Rect2(x, -w * 0.5 - 3 + float(i % 3) * (w * 0.5 + 3), 8, 1), c1)
		draw_circle(Vector2.ZERO, w * 0.8 + 2, c0)
		draw_circle(Vector2.ZERO, w * 0.5, c1)
		draw_circle(Vector2(ln, 0), w * 0.9 + 3.0 * sin(t * 40.0), c0)
		draw_circle(Vector2(ln, 0), w * 0.55, Color.WHITE)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


class FxLines extends Node2D:
	var t := 0.0
	var life := 0.6
	var col := Color.WHITE
	var center := Vector2(320, 180)
	var mode := "radial"
	var seeds: Array = []

	func _ready() -> void:
		for i in 28:
			seeds.append([randf() * TAU, randf_range(0.0, 1.0), randf_range(0.6, 1.4), randf_range(30.0, 160.0)])

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()
		if t >= life:
			queue_free()

	func _draw() -> void:
		var k := clampf(t / maxf(life, 0.001), 0.0, 1.0)
		var a := (1.0 - k) * col.a
		for s in seeds:
			if mode == "radial":
				var ang: float = s[0]
				var ph := fmod(float(s[1]) + t * 2.6 * float(s[2]), 1.0)
				var r0 := lerpf(340.0, 30.0, ph)
				var r1 := r0 + float(s[3]) * (1.0 - ph * 0.5)
				var dv := Vector2(cos(ang), sin(ang))
				draw_line((center + dv * r0).round(), (center + dv * r1).round(), Color(col.r, col.g, col.b, a * ph), 1.0 + float(int(s[2] * 2.0) % 2), false)
			else:
				var y := float(s[1]) * 300.0 + 20.0
				var x := fmod(float(s[0]) * 100.0 - t * 900.0 * float(s[2]), 760.0) + 700.0
				x = fmod(x, 760.0) - 60.0
				draw_rect(Rect2(x, y, float(s[3]), 1.0 + float(int(s[2] * 2.0) % 2)), Color(col.r, col.g, col.b, a * 0.7))


class Fx extends Node2D:
	var t := 0.0
	var life := 0.5

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()
		if t >= life:
			queue_free()

	func k() -> float:
		return clampf(t / maxf(life, 0.0001), 0.0, 1.0)


class FxRing extends Fx:
	var col := Color.WHITE
	var r0 := 4.0
	var r1 := 30.0
	var flat := 0.4
	var width := 2.0

	func _draw() -> void:
		var e := 1.0 - pow(1.0 - k(), 2.0)
		var r := lerpf(r0, r1, e)
		var c := Color(col.r, col.g, col.b, col.a * (1.0 - k()))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, flat))
		draw_arc(Vector2.ZERO, r, 0.0, TAU, 40, c, width / maxf(flat, 0.1) if flat < 1.0 else width, false)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


class FxCircle extends Fx:
	var cols: Array = []
	var radius := 26.0

	func _draw() -> void:
		var kk := k()
		var grow := minf(1.0, kk * 5.0)
		var fade := 1.0 if kk < 0.75 else (1.0 - (kk - 0.75) / 0.25)
		var c0: Color = cols[0]
		var c1: Color = cols[1]
		var c2: Color = cols[2]
		var r := radius * grow
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.38))
		draw_circle(Vector2.ZERO, r, Color(c2.r, c2.g, c2.b, 0.25 * fade))
		draw_arc(Vector2.ZERO, r, 0.0, TAU, 48, Color(c0.r, c0.g, c0.b, fade), 2.0, false)
		draw_arc(Vector2.ZERO, r * 0.72, 0.0, TAU, 40, Color(c1.r, c1.g, c1.b, 0.9 * fade), 1.0, false)
		var rot := t * 2.2
		var pts := PackedVector2Array()
		for i in 6:
			var a := rot + TAU * float(i) / 6.0
			pts.append(Vector2(cos(a), sin(a)) * r * 0.72)
		for i in 6:
			draw_line(pts[i], pts[(i + 2) % 6], Color(c0.r, c0.g, c0.b, 0.8 * fade), 1.0, false)
		for i in 12:
			var a2 := -rot * 0.7 + TAU * float(i) / 12.0
			var p := Vector2(cos(a2), sin(a2)) * r * 0.86
			draw_rect(Rect2(p.round() - Vector2(1, 1), Vector2(2, 2)), Color(c1.r, c1.g, c1.b, fade))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		var h := 46.0 * grow
		for i in 5:
			var xx := (float(i) - 2.0) * r * 0.3
			var yy := -fmod(t * 60.0 + float(i) * 17.0, h)
			draw_rect(Rect2(Vector2(xx, yy).round(), Vector2(1, 3)), Color(c1.r, c1.g, c1.b, 0.8 * fade * (1.0 + yy / h)))


class FxSlash extends Fx:
	var facing := 1.0
	var col := Color.WHITE
	var size := 26.0
	var kind := "slash"

	func _draw() -> void:
		var kk := k()
		var c := Color(col.r, col.g, col.b, 1.0 - kk * kk)
		if kind == "bite":
			var gap := lerpf(size * 0.7, 0.0, minf(1.0, kk * 3.0))
			for s in [-1.0, 1.0]:
				var cy: float = s * gap
				for i in 4:
					var x := (float(i) - 1.5) * size * 0.3
					var tip := Vector2(x, cy - s * size * 0.3)
					draw_colored_polygon(PackedVector2Array([Vector2(x - 3, cy), Vector2(x + 3, cy), tip]), c)
			return
		if kind == "thrust":
			var ln := size * 1.6 * minf(1.0, kk * 4.0)
			draw_line(Vector2(-facing * ln * 0.5, 0), Vector2(facing * ln * 0.5, 0), c, 3.0, false)
			draw_line(Vector2(-facing * ln * 0.6, -3), Vector2(facing * ln * 0.3, -3), Color(c.r, c.g, c.b, c.a * 0.5), 1.0, false)
			draw_line(Vector2(-facing * ln * 0.6, 3), Vector2(facing * ln * 0.3, 3), Color(c.r, c.g, c.b, c.a * 0.5), 1.0, false)
			return
		var sweep := minf(1.0, kk * 3.0)
		var start := -2.2
		var end := lerpf(start, 1.0, sweep)
		var th := 4.0 if kind == "heavy" else 3.0
		var pts := 14
		for layer in 3:
			var rr := size - float(layer) * 3.0
			var cc := Color(c.r, c.g, c.b, c.a * (1.0 - float(layer) * 0.3))
			var prev := Vector2.ZERO
			for i in pts + 1:
				var a := lerpf(maxf(start, end - 1.6), end, float(i) / float(pts))
				var p := Vector2(cos(a) * facing, sin(a)) * rr
				if i > 0:
					draw_line(prev, p, cc, th - float(layer), false)
				prev = p


class FxBolt extends Fx:
	var a := Vector2.ZERO
	var b := Vector2.ZERO
	var col := Color.WHITE
	var width := 2.0
	var seed_i := 0

	func _draw() -> void:
		var kk := k()
		if int(t * 30.0) % 2 == 1 and kk > 0.5:
			return
		var rng := RandomNumberGenerator.new()
		rng.seed = int(t * 20.0) + seed_i
		var n := 9
		var prev := a
		var c := Color(col.r, col.g, col.b, 1.0 - kk * 0.6)
		for i in range(1, n + 1):
			var f := float(i) / float(n)
			var p := a.lerp(b, f)
			if i < n:
				p.x += rng.randf_range(-10.0, 10.0)
			draw_line(prev, p, Color(1, 1, 1, c.a), width + 2.0, false)
			draw_line(prev, p, c, width, false)
			prev = p


class FxBeam extends Fx:
	var cols: Array = []
	var width := 22.0
	var height := 200.0

	func _draw() -> void:
		var kk := k()
		var w := width * (sin(kk * PI)) + 2.0
		var c0: Color = cols[0]
		var c1: Color = cols[1]
		draw_rect(Rect2(-w * 0.5, -height, w, height), Color(c0.r, c0.g, c0.b, 0.55 * (1.0 - kk * 0.5)))
		draw_rect(Rect2(-w * 0.25, -height, w * 0.5, height), Color(c1.r, c1.g, c1.b, 0.85 * (1.0 - kk * 0.3)))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.35))
		draw_circle(Vector2.ZERO, w * 0.9, Color(c1.r, c1.g, c1.b, 0.6 * (1.0 - kk)))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


class FxArrows extends Fx:
	var up := true
	var col := Color.WHITE

	func _draw() -> void:
		var kk := k()
		for i in 5:
			var ph := fmod(kk * 1.6 + float(i) * 0.23, 1.0)
			var x := (float(i) - 2.0) * 9.0 + (3.0 if i % 2 == 0 else -3.0)
			var y := (-ph * 40.0) if up else (-40.0 + ph * 40.0)
			var a := sin(ph * PI) * (1.0 - kk * 0.4)
			var c := Color(col.r, col.g, col.b, a)
			var p := Vector2(x, y - 12.0).round()
			if up:
				draw_colored_polygon(PackedVector2Array([p + Vector2(0, -4), p + Vector2(4, 0), p + Vector2(-4, 0)]), c)
				draw_rect(Rect2(p + Vector2(-1, 0), Vector2(2, 5)), c)
			else:
				draw_colored_polygon(PackedVector2Array([p + Vector2(0, 4), p + Vector2(4, 0), p + Vector2(-4, 0)]), c)
				draw_rect(Rect2(p + Vector2(-1, -5), Vector2(2, 5)), c)


class FxBubble extends Fx:
	var col := Color.WHITE
	var radius := 26.0

	func _draw() -> void:
		var kk := k()
		var g := minf(1.0, kk * 4.0)
		var a := 1.0 if kk < 0.7 else (1.0 - (kk - 0.7) / 0.3)
		var r := radius * (0.6 + 0.4 * g)
		var pts := PackedVector2Array()
		for i in 7:
			var an := TAU * float(i) / 6.0 + PI / 6.0
			pts.append(Vector2(cos(an), sin(an) * 1.1) * r + Vector2(0, -r))
		draw_colored_polygon(pts, Color(col.r, col.g, col.b, 0.18 * a))
		draw_polyline(pts, Color(col.r, col.g, col.b, 0.9 * a), 1.0, false)
		var sh := fmod(t * 1.5, 1.0)
		draw_line(Vector2(-r * 0.6, -r * 2.0 * sh), Vector2(r * 0.6, -r * 2.0 * sh - 4.0), Color(1, 1, 1, 0.5 * a), 1.0, false)


class FxScreen extends Fx:
	var col := Color.WHITE

	func _draw() -> void:
		draw_rect(Rect2(-40, -40, 720, 440), Color(col.r, col.g, col.b, col.a * (1.0 - k())))


class FxProjectile extends Fx:
	var a := Vector2.ZERO
	var b := Vector2.ZERO
	var kind := "fire"
	var arc := 0.0
	var cols: Array = []
	var trail: CPUParticles2D
	var dir := Vector2.RIGHT

	func _ready() -> void:
		if kind in ["fire", "dark", "holy", "ice", "poison", "wind", "thunder"]:
			var c0: Color = cols[0]
			var c1: Color = cols[1]
			var c2: Color = cols[2]
			trail = BattleFx.spawn_particles(self, Vector2.ZERO, {"amount": 24, "one_shot": false, "explosive": 0.0, "colors": [c1, c0, c2], "vmin": 4, "vmax": 16, "gravity": Vector2(0, -20) if kind != "ice" else Vector2(0, 40), "life": 0.35, "smin": 1, "smax": 2, "add": kind != "poison" and kind != "dark", "radius": 2.0})

	func pos_at(f: float) -> Vector2:
		var p := a.lerp(b, f)
		p.y -= arc * 4.0 * f * (1.0 - f)
		return p

	func _process(delta: float) -> void:
		t += delta
		var f := clampf(t / maxf(life, 0.0001), 0.0, 1.0)
		var np := pos_at(f)
		var d := np - position
		if d.length() > 0.01:
			dir = d.normalized()
		position = np.round()
		queue_redraw()
		if t >= life:
			if trail:
				trail.emitting = false
				var tr := trail
				remove_child(tr)
				get_parent().add_child(tr)
				tr.position = position
				tr.get_tree().create_timer(0.5, false).timeout.connect(tr.queue_free)
			queue_free()

	func _draw() -> void:
		var c0: Color = cols[0]
		var c1: Color = cols[1]
		match kind:
			"arrow":
				var tail := -dir * 12.0
				draw_line(tail, Vector2.ZERO, Color("#c89a5a"), 1.0, false)
				draw_line(tail + dir.orthogonal() * 2.0, tail - dir * 3.0, Color("#f0f0f0"), 1.0, false)
				draw_line(tail - dir.orthogonal() * 2.0, tail - dir * 3.0, Color("#f0f0f0"), 1.0, false)
				draw_colored_polygon(PackedVector2Array([dir * 3.0, dir.orthogonal() * 2.0, -dir.orthogonal() * 2.0]), Color("#e8e8f0"))
			"ice":
				var o := dir.orthogonal()
				draw_colored_polygon(PackedVector2Array([dir * 8.0, o * 3.0, -dir * 6.0, -o * 3.0]), c0)
				draw_line(-dir * 4.0, dir * 6.0, c1, 1.0, false)
			"glob":
				draw_circle(Vector2.ZERO, 4.0, c0)
				draw_rect(Rect2(-1, -3, 2, 2), c1)
			_:
				var r := 6.0 + roundf(sin(t * 30.0))
				draw_circle(Vector2.ZERO, r + 3.0, Color(c0.r, c0.g, c0.b, 0.3))
				draw_circle(Vector2.ZERO, r + 1.0, Color(c0.r, c0.g, c0.b, 0.6))
				draw_circle(Vector2.ZERO, r, c0)
				draw_circle(Vector2.ZERO, r * 0.55, c1)
				draw_rect(Rect2(-dir * (r + 2.0) - Vector2(1, 1), Vector2(2, 2)), c1)


class FxSig extends Fx:
	var size := 30.0
	var facing := 1.0
	var cols: Array = [Color.WHITE, Color.WHITE, Color.GRAY]

	func ca(i: int, a: float) -> Color:
		var c: Color = cols[i]
		return Color(c.r, c.g, c.b, clampf(a, 0.0, 1.0))


class FxFlames extends FxSig:
	func _draw() -> void:
		var kk := k()
		var fade := 1.0 - kk * kk
		for i in 7:
			var x := (float(i) - 3.0) * size * 0.16 + sin(float(i) * 2.3) * 3.0
			var h := size * (0.7 + 0.5 * sin(float(i) * 1.7 + 1.0)) * minf(1.0, kk * 4.0) * (1.0 - kk * 0.4)
			var y0 := size * 0.35 - kk * size * 0.3
			var w := size * 0.12 * (1.0 - kk * 0.5)
			var tip := Vector2(x + sin(t * 18.0 + float(i)) * 3.0, y0 - h)
			draw_colored_polygon(PackedVector2Array([Vector2(x - w, y0), Vector2(x - w * 0.6, y0 - h * 0.5), tip, Vector2(x + w * 0.6, y0 - h * 0.5), Vector2(x + w, y0)]), ca(0, fade * 0.95))
			draw_colored_polygon(PackedVector2Array([Vector2(x - w * 0.5, y0), Vector2(x, y0 - h * 0.6), Vector2(x + w * 0.5, y0)]), ca(1, fade))


class FxShards extends FxSig:
	func _draw() -> void:
		var kk := k()
		var grow := minf(1.0, kk * 5.0)
		var fade := 1.0 if kk < 0.6 else 1.0 - (kk - 0.6) / 0.4
		for i in 9:
			var a := TAU * float(i) / 9.0 + 0.3
			var len := size * (0.6 + 0.4 * sin(float(i) * 2.1 + 0.5)) * grow
			var d := Vector2(cos(a), sin(a) * 0.8)
			var n := Vector2(-d.y, d.x)
			var base := d * size * 0.12
			draw_colored_polygon(PackedVector2Array([base - n * 3.0, base + d * len, base + n * 3.0]), ca(0, fade))
			draw_line(base, base + d * len * 0.8, ca(1, fade), 1.0, false)
		draw_circle(Vector2.ZERO, size * 0.2 * (1.0 - kk), ca(1, fade))


class FxSpark extends FxSig:
	func _draw() -> void:
		var kk := k()
		var fade := 1.0 - kk
		var rng := RandomNumberGenerator.new()
		rng.seed = int(t * 30.0) + 7
		for b in 5:
			var a := rng.randf() * TAU
			var p := Vector2.ZERO
			var pts := PackedVector2Array([p])
			for s2 in 4:
				p += Vector2(cos(a), sin(a)) * size * 0.22 + Vector2(rng.randf_range(-5, 5), rng.randf_range(-5, 5))
				pts.append(p)
			draw_polyline(pts, ca(1, fade), 2.0, false)
			draw_polyline(pts, ca(0, fade * 0.7), 4.0, false)
		draw_circle(Vector2.ZERO, size * 0.28 * (1.0 - kk * 0.6), ca(1, fade * 0.8))


class FxCross extends FxSig:
	func _draw() -> void:
		var kk := k()
		var g := minf(1.0, kk * 4.0)
		var fade := 1.0 - kk * kk
		var l := size * 1.1 * g
		var w := 3.0 * (1.0 - kk) + 1.0
		draw_rect(Rect2(-w, -l, w * 2.0, l * 2.0), ca(1, fade))
		draw_rect(Rect2(-l * 0.7, -w, l * 1.4, w * 2.0), ca(1, fade))
		draw_rect(Rect2(-w * 2.0, -l * 0.6, w * 4.0, l * 1.2), ca(0, fade * 0.4))
		for i in 8:
			var a := TAU * float(i) / 8.0 + t * 3.0
			var p := Vector2(cos(a), sin(a)) * size * (0.5 + kk * 0.6)
			draw_rect(Rect2(p.round() - Vector2(1, 1), Vector2(2, 2)), ca(1, fade))


class FxVoid extends FxSig:
	func _draw() -> void:
		var kk := k()
		var r := size * 0.75 * (1.0 - pow(kk, 0.6)) + 2.0
		var fade := 1.0 if kk < 0.8 else 1.0 - (kk - 0.8) / 0.2
		draw_circle(Vector2.ZERO, r, Color(0.04, 0.0, 0.08, 0.85 * fade))
		draw_arc(Vector2.ZERO, r, 0.0, TAU, 32, ca(0, fade), 2.0, false)
		draw_arc(Vector2.ZERO, r + 3.0, 0.0, TAU, 32, ca(2, fade * 0.6), 1.0, false)
		for i in 10:
			var a := TAU * float(i) / 10.0 + t * 5.0
			var rr := size * (1.2 - kk)
			var p := Vector2(cos(a), sin(a)) * rr
			draw_line(p, p * 0.8, ca(1, fade), 1.0, false)


class FxCrescents extends FxSig:
	func _draw() -> void:
		var kk := k()
		var fade := 1.0 - kk
		for i in 3:
			var off := (float(i) - 1.0) * size * 0.35
			var sw := minf(1.0, kk * 3.0 + float(i) * 0.1)
			var a0 := -2.4 + float(i) * 0.3
			draw_arc(Vector2(facing * (kk * size * 0.8 - size * 0.3), off), size * (0.55 + 0.1 * float(i)), a0, a0 + 2.6 * sw, 16, ca(1 if i == 1 else 0, fade), 2.0, false)
		for i in 5:
			var x := -facing * size + facing * kk * size * 2.0 + float(i) * 6.0
			draw_line(Vector2(x, -size * 0.5 + float(i) * size * 0.25), Vector2(x - facing * 12.0, -size * 0.5 + float(i) * size * 0.25), ca(1, fade * 0.6), 1.0, false)


class FxRocks extends FxSig:
	func _draw() -> void:
		var kk := k()
		var fade := 1.0 if kk < 0.7 else 1.0 - (kk - 0.7) / 0.3
		for i in 6:
			var x := (float(i) - 2.5) * size * 0.28
			var vy := -size * (1.6 + 0.5 * sin(float(i) * 1.9))
			var y := size * 0.5 + vy * kk + 260.0 * kk * kk
			var r := 3.0 + float(i % 3) * 2.0
			var pts := PackedVector2Array([Vector2(x - r, y), Vector2(x - r * 0.4, y - r), Vector2(x + r, y - r * 0.6), Vector2(x + r * 0.8, y + r * 0.5)])
			draw_colored_polygon(pts, ca(0, fade))
			draw_line(pts[1], pts[2], ca(1, fade), 1.0, false)
		var sp := minf(1.0, kk * 5.0)
		for i in 5:
			var x2 := (float(i) - 2.0) * size * 0.3
			draw_colored_polygon(PackedVector2Array([Vector2(x2 - 5, size * 0.5), Vector2(x2, size * 0.5 - size * 0.7 * sp * (1.0 - kk)), Vector2(x2 + 5, size * 0.5)]), ca(2, fade))


class FxSlashX extends FxSig:
	func _draw() -> void:
		var kk := k()
		var fade := 1.0 - kk * kk
		var g := minf(1.0, kk * 5.0)
		var l := size * 0.9 * g
		for s2 in [-1.0, 1.0]:
			var a := Vector2(-l, -l * 0.8 * s2)
			var b := Vector2(l, l * 0.8 * s2)
			var n := (b - a).normalized().orthogonal() * 3.0 * (1.0 - kk)
			draw_colored_polygon(PackedVector2Array([a, (a + b) * 0.5 + n, b, (a + b) * 0.5 - n]), ca(1, fade))
		for i in 6:
			var an := TAU * float(i) / 6.0 + 0.4
			var p := Vector2(cos(an), sin(an)) * size * (0.3 + kk * 0.9)
			draw_line(p, p * 1.25, ca(0, fade), 1.0, false)


class FxPierce extends FxSig:
	func _draw() -> void:
		var kk := k()
		var fade := 1.0 - kk
		var l := size * 1.4 * minf(1.0, kk * 6.0)
		draw_colored_polygon(PackedVector2Array([Vector2(-facing * l, -2.0), Vector2(facing * size * 0.3, 0.0), Vector2(-facing * l, 2.0)]), ca(1, fade))
		var r := size * 0.4 * (0.4 + kk)
		for i in 4:
			var an := TAU * float(i) / 4.0 + PI * 0.25
			draw_line(Vector2.ZERO, Vector2(cos(an), sin(an)) * r, ca(1, fade), 2.0, false)
		draw_arc(Vector2.ZERO, r * 0.8, 0.0, TAU, 16, ca(0, fade * 0.8), 1.0, false)


class FxStar extends FxSig:
	func _draw() -> void:
		var kk := k()
		var fade := 1.0 - kk
		var r1 := size * (0.45 + kk * 0.5)
		var r0 := r1 * 0.45
		var pts := PackedVector2Array()
		for i in 16:
			var an := TAU * float(i) / 16.0 + 0.2
			var rr := r1 if i % 2 == 0 else r0
			pts.append(Vector2(cos(an), sin(an)) * rr)
		draw_colored_polygon(pts, ca(1, fade * 0.85))
		draw_polyline(pts + PackedVector2Array([pts[0]]), ca(2, fade), 1.0, false)
		draw_arc(Vector2.ZERO, size * (0.4 + kk * 1.2), 0.0, TAU, 28, ca(0, fade * 0.7), 2.0, false)


static func arc(parent: Node, pos: Vector2, facing: float, o: Dictionary = {}) -> FxArc:
	if parent == null:
		return null
	var f := FxArc.new()
	f.position = pos.round()
	f.facing = facing
	f.radius = float(o.get("r", 34.0))
	f.thick = float(o.get("w", 9.0))
	f.a0 = float(o.get("a0", -2.5))
	f.a1 = float(o.get("a1", 1.0))
	f.flat = float(o.get("flat", 1.0))
	f.col = o.get("col", Color("#bfe6ff"))
	f.core = o.get("core", Color.WHITE)
	f.life = float(o.get("life", 0.26))
	f.rotation = float(o.get("rot", 0.0)) * facing
	f.z_index = int(o.get("z", 4))
	f.material = add_material() if bool(o.get("add", true)) else null
	parent.add_child(f)
	return f


static func spikes(parent: Node, pos: Vector2, col: Color, r: float = 40.0, life: float = 0.18, n: int = 14) -> FxSpikes:
	if parent == null:
		return null
	var f := FxSpikes.new()
	f.position = pos.round()
	f.col = col
	f.r = r
	f.life = life
	f.n = n
	f.z_index = 5
	parent.add_child(f)
	return f


static func dust_puff(parent: Node, pos: Vector2, dir: float, amount: int = 6, power: float = 1.0) -> void:
	if parent == null:
		return
	spawn_particles(parent, pos + Vector2(0, -2), {"amount": amount, "colors": [Color("#e8dcc0"), Color("#b8a888"), Color("#7a6a58")], "vmin": 20 * power, "vmax": 60 * power, "dir": Vector2(-dir, -0.5).normalized(), "spread": 40.0, "gravity": Vector2(0, 40), "damp": 80.0, "life": 0.4, "smin": 1, "smax": 2, "box": Vector2(6, 2), "z": 1})


class FxArc extends Fx:
	var col := Color("#bfe6ff")
	var core := Color.WHITE
	var radius := 34.0
	var thick := 9.0
	var a0 := -2.5
	var a1 := 1.0
	var flat := 1.0
	var facing := 1.0

	func _draw() -> void:
		var kk := k()
		var hk := 1.0 - pow(1.0 - minf(1.0, kk / 0.3), 3.0)
		var tk := clampf((kk - 0.12) / 0.88, 0.0, 1.0)
		tk = tk * tk
		var head := lerpf(a0, a1, hk)
		var tail := lerpf(a0, a1, tk)
		if head - tail < 0.02:
			return
		var fade := 1.0 - clampf((kk - 0.45) / 0.55, 0.0, 1.0)
		_band(tail, head, thick, Color(col.r, col.g, col.b, col.a * fade))
		_band(tail, head, thick * 0.45, Color(core.r, core.g, core.b, core.a * fade))

	func _band(ta: float, hd: float, w0: float, c: Color) -> void:
		var n := 16
		var prev_o := Vector2.ZERO
		var prev_i := Vector2.ZERO
		for i in n + 1:
			var f := float(i) / float(n)
			var ang := lerpf(ta, hd, f)
			var w := w0 * clampf(sin(f * PI * 0.95 + 0.08) * (0.35 + 0.65 * f), 0.05, 1.0)
			var dv := Vector2(cos(ang) * facing, sin(ang) * flat)
			var po := dv * (radius + w * 0.5)
			var pi := dv * (radius - w * 0.5)
			if i > 0:
				draw_primitive(PackedVector2Array([prev_o, po, pi, prev_i]), PackedColorArray([c, c, c, c]), PackedVector2Array())
			prev_o = po
			prev_i = pi


class FxSpikes extends Fx:
	var col := Color.WHITE
	var r := 40.0
	var n := 14
	var seeds: Array = []

	func _ready() -> void:
		for i in n:
			seeds.append([TAU * float(i) / float(n) + randf_range(-0.2, 0.2), randf_range(0.55, 1.15)])

	func _draw() -> void:
		var kk := k()
		var e := 1.0 - pow(1.0 - kk, 2.0)
		var a := 1.0 - kk
		draw_circle(Vector2.ZERO, r * 0.32 * (1.0 - kk), Color(1, 1, 1, a))
		for s in seeds:
			var dv := Vector2(cos(float(s[0])), sin(float(s[0])))
			var r0 := r * 0.25 + r * 0.6 * e
			var r1 := r0 + r * float(s[1]) * (1.0 - kk * 0.6)
			var side := Vector2(-dv.y, dv.x) * (2.5 * (1.0 - kk) + 0.5)
			draw_colored_polygon(PackedVector2Array([dv * r0 + side, dv * r1, dv * r0 - side]), Color(col.r, col.g, col.b, a))
