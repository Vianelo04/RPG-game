extends CanvasLayer

const KEYS := {
	"up": KEY_UP, "down": KEY_DOWN, "left": KEY_LEFT, "right": KEY_RIGHT,
	"z": KEY_Z, "x": KEY_X, "c": KEY_C, "e": KEY_E, "q": KEY_Q, "m": KEY_M, "tab": KEY_TAB,
}
const LABELS := {"z": "Z", "x": "X", "c": "C", "e": "E", "q": "Q", "m": "M"}
const TINT := {"z": Color("#3fa66b"), "x": Color("#b0505c"), "c": Color("#4a6db0"), "e": Color("#a8823a"), "q": Color("#5a6478"), "m": Color("#5a6478"), "tab": Color("#5a6478")}
const REPEAT_DELAY := 0.38
const REPEAT_RATE := 0.11
const H := 360.0
const PAD_R := [38.0, 52.0, 66.0, 80.0]
const BUTTON_K := [1.0, 1.2, 1.4, 1.6]

var active := false
var buttons := {}
var pad_center := Vector2.ZERO
var pad_radius := 40.0
var pad_zone := Rect2()
var overlay := false
var fingers := {}
var held := {}
var bars := []
var painter: Painter
var faded := false
var sizes := Vector2i.ZERO
var fighting := false


class Painter extends Node2D:
	var touch

	func _draw() -> void:
		touch.paint(self)


func _ready() -> void:
	layer = 125
	process_mode = Node.PROCESS_MODE_ALWAYS
	painter = Painter.new()
	painter.touch = self
	add_child(painter)
	painter.visible = false
	get_tree().root.size_changed.connect(_layout, CONNECT_DEFERRED)
	Settings.changed.connect(_resized)
	if OS.has_feature("mobile") or OS.get_cmdline_user_args().has("--touch"):
		enable()


func _resized() -> void:
	if active and sizes != Vector2i(Settings.pad_size, Settings.button_size):
		_layout.call_deferred()


func enable() -> void:
	if active:
		return
	active = true
	Input.emulate_mouse_from_touch = false
	get_tree().quit_on_go_back = false
	_layout()


func disable() -> void:
	if not active:
		return
	release_all()
	active = false
	Input.emulate_mouse_from_touch = true
	painter.visible = false
	_drop_bars()


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:
		_key("x", true)
		_key("x", false)
	elif what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED:
		release_all()


func release_all() -> void:
	for k in held.keys():
		_key(k, false)
	held.clear()
	fingers.clear()
	_repaint()


func side_width() -> float:
	var win := Vector2(get_tree().root.size)
	var k := _scale(win)
	return maxf(0.0, (win.x / k - 640.0) * 0.5)


func _scale(win: Vector2) -> float:
	return maxf(0.01, minf(win.x / 640.0, win.y / H))


func _layout() -> void:
	if not active:
		return
	var win := get_tree().root.size
	if win.x < 2 or win.y < 2:
		return
	get_tree().root.content_scale_stretch = Window.CONTENT_SCALE_STRETCH_INTEGER if win.y % 360 == 0 and win.x >= win.y * 16 / 9 else Window.CONTENT_SCALE_STRETCH_FRACTIONAL
	var side := side_width()
	overlay = side < 62.0
	sizes = Vector2i(Settings.pad_size, Settings.button_size)
	var span := 84.0 if overlay else clampf(side, 62.0, 110.0)
	var left := span * 0.5 if overlay else -side * 0.5
	var right := 640.0 - left
	var edge := 0.0 if overlay else -side
	var big := clampf(span * 0.36, 26.0, 29.0) * float(BUTTON_K[Settings.button_size - 1])
	var act := maxf(edge + big + 8.0, left)
	var small := clampf(span * 0.26, 18.0, 22.0)
	pad_radius = PAD_R[Settings.pad_size - 1]
	if fighting:
		pad_radius = minf(pad_radius, maxf(38.0, (BattleHud.CMD_X - 12.0 - edge) * 0.5))
	pad_center = Vector2(maxf(edge + pad_radius + 8.0, left), H - pad_radius - 14.0)
	pad_zone = Rect2(pad_center - Vector2(pad_radius + 14.0, pad_radius + 14.0), Vector2.ONE * (pad_radius + 14.0) * 2.0)
	if not overlay:
		pad_zone = Rect2(-side, pad_zone.position.y, maxf(side + 26.0, pad_center.x + pad_radius + 14.0 + side), H - pad_zone.position.y)
	buttons = {
		"z": {"pos": Vector2(640.0 - act, H - big - 16.0), "r": big},
		"x": {"pos": Vector2(640.0 - act, H - big * 3.0 - 24.0), "r": big},
		"e": {"pos": Vector2(right, 102.0), "r": small},
		"c": {"pos": Vector2(right, 40.0), "r": small},
		"m": {"pos": Vector2(left, 40.0), "r": small},
		"q": {"pos": Vector2(left, 92.0), "r": small},
		"tab": {"pos": Vector2(left, 144.0), "r": small},
	}
	if overlay:
		var s := 17.0
		buttons["c"] = {"pos": Vector2(618.0, 96.0), "r": s}
		buttons["e"] = {"pos": Vector2(618.0, 138.0), "r": s}
		buttons["m"] = {"pos": Vector2(22.0, 96.0), "r": s}
		buttons["q"] = {"pos": Vector2(22.0, 138.0), "r": s}
		buttons["tab"] = {"pos": Vector2(22.0, 180.0), "r": s}
	painter.visible = overlay
	_build_bars(win)
	_repaint()


func _drop_bars() -> void:
	if bars.is_empty():
		return
	for b in bars:
		b["view"].queue_free()
	bars.clear()
	var root := get_tree().root
	RenderingServer.viewport_set_update_mode(root.get_viewport_rid(), RenderingServer.VIEWPORT_UPDATE_WHEN_VISIBLE)
	var size := (Vector2(640.0, H) * _scale(Vector2(root.size))).round()
	RenderingServer.viewport_attach_to_screen(root.get_viewport_rid(), Rect2(((Vector2(root.size) - size) * 0.5).floor(), size), DisplayServer.MAIN_WINDOW_ID)


func _build_bars(win: Vector2i) -> void:
	_drop_bars()
	if overlay or DisplayServer.get_name() == "headless":
		return
	var root := get_tree().root
	var k := _scale(Vector2(win))
	var v := SubViewport.new()
	v.size = win
	v.disable_3d = true
	v.gui_disable_input = true
	v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(v)
	var bg := ColorRect.new()
	bg.color = Color(0.03, 0.035, 0.07)
	bg.size = Vector2(win)
	v.add_child(bg)
	var game := TextureRect.new()
	game.texture = root.get_texture()
	game.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	game.stretch_mode = TextureRect.STRETCH_SCALE
	game.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	game.size = (Vector2(640.0, H) * k).round()
	game.position = ((Vector2(win) - game.size) * 0.5).floor()
	v.add_child(game)
	var p := Painter.new()
	p.touch = self
	p.scale = Vector2(k, k)
	p.position = (Vector2(win) - Vector2(640.0, H) * k) * 0.5
	v.add_child(p)
	RenderingServer.viewport_attach_to_screen(root.get_viewport_rid(), Rect2(), DisplayServer.INVALID_WINDOW_ID)
	RenderingServer.viewport_set_update_mode(root.get_viewport_rid(), RenderingServer.VIEWPORT_UPDATE_ALWAYS)
	RenderingServer.viewport_attach_to_screen(v.get_viewport_rid(), Rect2(Vector2.ZERO, Vector2(win)), DisplayServer.MAIN_WINDOW_ID)
	bars.append({"view": v, "paint": p})


func _repaint() -> void:
	if painter != null:
		painter.queue_redraw()
	for b in bars:
		b["paint"].queue_redraw()


func paint(ci: Node2D) -> void:
	var a := 0.5 if overlay else 0.92
	var full := a
	if not overlay and pad_center.x + pad_radius > 2.0:
		a = 0.6
	if faded:
		a *= 0.5
	var base := Color(0.1, 0.13, 0.22, a)
	var rim := Color(0.78, 0.66, 0.4, a)
	ci.draw_circle(pad_center, pad_radius, base, true, -1.0, true)
	ci.draw_arc(pad_center, pad_radius, 0.0, TAU, 48, rim, 1.5, true)
	for d in {"up": Vector2.UP, "down": Vector2.DOWN, "left": Vector2.LEFT, "right": Vector2.RIGHT}:
		var v: Vector2 = {"up": Vector2.UP, "down": Vector2.DOWN, "left": Vector2.LEFT, "right": Vector2.RIGHT}[d]
		var on: bool = held.has(d)
		var tip := pad_center + v * pad_radius * 0.84
		var mid := pad_center + v * pad_radius * 0.42
		var o := v.orthogonal() * pad_radius * 0.26
		ci.draw_colored_polygon(PackedVector2Array([tip, mid + o, mid - o]), Color(1.0, 0.88, 0.5, minf(1.0, a + 0.1)) if on else Color(0.8, 0.84, 0.95, a * 0.8))
	var f := UiKit.font()
	for id in buttons:
		var b: Dictionary = buttons[id]
		a = full
		if not overlay and b["pos"].x - b["r"] < 638.0 and b["pos"].x + b["r"] > 2.0:
			a = 0.6
		if faded and id in ["z", "x"] and a < 0.9:
			a *= 0.7
		rim.a = a
		var on: bool = held.has(id)
		var c: Color = TINT[id]
		c = c.lightened(0.35) if on else c
		c.a = a
		ci.draw_circle(b["pos"], b["r"], c, true, -1.0, true)
		ci.draw_arc(b["pos"], b["r"], 0.0, TAU, 40, rim, 1.5, true)
		var txt: String = LABELS.get(id, "")
		if id == "tab":
			txt = "%dx" % Settings.speed
		var size := 32 if b["r"] >= 26.0 else 16
		var w := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
		ci.draw_string(f, b["pos"] + Vector2(-w * 0.5, size * 0.36), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, size, Color(1, 1, 1, minf(1.0, a + 0.2)))


func button_at(p: Vector2) -> String:
	var best := ""
	var near := 1.0e9
	for id in buttons:
		var b: Dictionary = buttons[id]
		var d: float = p.distance_to(b["pos"])
		if d <= float(b["r"]) + (4.0 if overlay else 9.0) and d < near:
			near = d
			best = id
	return best


func _input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		if not active:
			if not ev.pressed:
				return
			enable()
		if ev.pressed:
			_press(ev.index, ev.position)
		else:
			_lift(ev.index, ev.position)
		get_viewport().set_input_as_handled()
	elif ev is InputEventScreenDrag and active:
		_drag(ev.index, ev.position)
		get_viewport().set_input_as_handled()
	elif ev is InputEventJoypadButton and ev.pressed and active:
		disable()


func _press(i: int, p: Vector2) -> void:
	var id := button_at(p)
	if id != "":
		fingers[i] = {"kind": "button", "id": id}
		_hold(id, true)
	elif pad_zone.has_point(p) and (p.x < 0.0 or p.distance_to(pad_center) <= pad_radius + (4.0 if fighting else 14.0)):
		fingers[i] = {"kind": "pad"}
		_steer(p)
	elif p.x >= 0.0 and p.x <= 640.0:
		fingers[i] = {"kind": "tap"}
		_mouse.call_deferred(p, true)
	_repaint()


func _drag(i: int, p: Vector2) -> void:
	if fingers.get(i, {}).get("kind", "") == "pad":
		_steer(p)


func _lift(i: int, p: Vector2) -> void:
	var f: Dictionary = fingers.get(i, {})
	fingers.erase(i)
	match str(f.get("kind", "")):
		"button":
			_hold(f["id"], false)
		"pad":
			for d in ["up", "down", "left", "right"]:
				_hold(d, false)
		"tap":
			_mouse.call_deferred(p, false)
	_repaint()


func _steer(p: Vector2) -> void:
	var v := p - pad_center
	var want := ""
	if v.length() > pad_radius * 0.2:
		var bias := 1.0
		if held.has("left") or held.has("right"):
			bias = 1.25
		elif held.has("up") or held.has("down"):
			bias = 0.8
		if absf(v.x) * bias > absf(v.y):
			want = "right" if v.x > 0.0 else "left"
		else:
			want = "down" if v.y > 0.0 else "up"
	if want != "" and held.has(want):
		return
	for d in ["up", "down", "left", "right"]:
		_hold(d, d == want)
	_repaint()


func _hold(id: String, on: bool) -> void:
	if on == held.has(id):
		return
	if on:
		held[id] = REPEAT_DELAY
	else:
		held.erase(id)
	_key(id, on)


func _key(id: String, on: bool, echo: bool = false) -> void:
	var k := InputEventKey.new()
	k.physical_keycode = KEYS[id]
	k.keycode = KEYS[id]
	k.pressed = on
	k.echo = echo
	Input.parse_input_event(k)


func _mouse(p: Vector2, on: bool) -> void:
	var m := InputEventMouseMotion.new()
	m.position = p
	m.global_position = p
	get_tree().root.push_input(m, true)
	var b := InputEventMouseButton.new()
	b.button_index = MOUSE_BUTTON_LEFT
	b.button_mask = MOUSE_BUTTON_MASK_LEFT if on else 0
	b.pressed = on
	b.position = p
	b.global_position = p
	get_tree().root.push_input(b, true)


func _process(delta: float) -> void:
	if not active:
		return
	var real := delta / maxf(Engine.time_scale, 0.001)
	var scene := get_tree().current_scene
	var busy: bool = scene != null and scene.has_method("can_control") and not scene.can_control() and not held.has("up") and not held.has("down") and not held.has("left") and not held.has("right")
	var fight: bool = scene != null and scene.has_signal("menu_opened")
	if fight != fighting:
		fighting = fight
		_layout()
	busy = busy or fight
	if busy != faded:
		faded = busy
		_repaint()
	for d in ["up", "down", "left", "right"]:
		if held.has(d):
			held[d] -= real
			if held[d] <= 0.0:
				held[d] = REPEAT_RATE
				_key(d, true, true)
