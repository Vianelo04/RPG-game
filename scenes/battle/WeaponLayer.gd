class_name WeaponLayer
extends Node2D

const SHADER := preload("res://scenes/battle/weapon_layer.gdshader")

var kind := "blade"
var mat: ShaderMaterial
var reach := 60.0
var hilt := Vector2.ZERO
var dir := Vector2.UP
var quads: Array = []
var sparks: Array = []


func setup_blade(art: Dictionary, back: bool) -> void:
	kind = "blade"
	var tex: Texture2D = art["texture"]
	var g: Array = art.get("guard", [0, 0])
	var ppu := float(art.get("ppu", 4.0))
	var ink: Array = art.get("ink", [38, 18, 40])
	mat = ShaderMaterial.new()
	mat.shader = SHADER
	mat.set_shader_parameter("art", tex)
	var ts := Vector2(tex.get_width(), tex.get_height())
	mat.set_shader_parameter("tex_size", ts)
	mat.set_shader_parameter("guard_t", Vector2(float(g[0]), float(g[1])))
	mat.set_shader_parameter("ppu", ppu)
	mat.set_shader_parameter("ink", Color8(int(ink[0]), int(ink[1]), int(ink[2])))
	if back:
		mat.set_shader_parameter("srange", Vector2(-9999.0, 9999.0))
	var gp := Vector2(float(g[0]), float(g[1]))
	var far := 0.0
	for c in [Vector2.ZERO, Vector2(ts.x, 0), Vector2(0, ts.y), ts]:
		far = maxf(far, gp.distance_to(c))
	reach = far / ppu + 3.0
	material = mat
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


func setup_halo() -> void:
	kind = "halo"
	mat = ShaderMaterial.new()
	mat.shader = SHADER
	mat.set_shader_parameter("mode", 1)
	reach = 80.0
	material = mat


func place(h: Vector2, d: Vector2, mirror: bool, clip: float, srange: Vector2) -> void:
	hilt = h
	dir = d
	if mat:
		mat.set_shader_parameter("hilt", h)
		mat.set_shader_parameter("dir", d)
		mat.set_shader_parameter("mir", -1.0 if mirror else 1.0)
		mat.set_shader_parameter("clip", clip)
		if kind == "blade":
			mat.set_shader_parameter("srange", srange)
	queue_redraw()


func clone() -> WeaponLayer:
	var l := WeaponLayer.new()
	l.kind = kind
	l.reach = reach
	l.hilt = hilt
	l.dir = dir
	if mat:
		l.mat = mat.duplicate() as ShaderMaterial
		l.material = l.mat
	l.texture_filter = texture_filter
	return l


func param(n: String, v) -> void:
	if mat:
		mat.set_shader_parameter(n, v)


func _draw() -> void:
	match kind:
		"blade", "halo":
			draw_rect(Rect2(hilt - Vector2(reach, reach), Vector2(reach, reach) * 2.0), Color.WHITE)
		"trail":
			for qd in quads:
				var c: Color = qd[1]
				draw_primitive(qd[0], PackedColorArray([c, c, c, c]), PackedVector2Array())
		"sparks":
			for s in sparks:
				draw_rect(Rect2(s[0], Vector2.ONE), s[1])
