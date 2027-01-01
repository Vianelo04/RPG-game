class_name CinematicPlayer
extends Control

signal finished
signal shot_started(index: int)

const SCENE := "res://scenes/title/Cinematic.tscn"
const SEQUENCES := {
	"flashback": "res://scenes/title/cin/Flashback.gd",
	"intro": "res://scenes/title/cin/Flashback.gd",
	"ending": "res://scenes/title/cin/Ending.gd",
	"credits": "res://scenes/title/cin/Ending.gd",
}
const W := 640.0
const H := 360.0
const BAR := 24.0
const BAR_BOT := 48.0
const HOLD_SKIP := 1.0

var seq_name := ""
var next_scene := ""
var next_params: Dictionary = {}
var seq: RefCounted
var shots: Array = []
var index := -1
var t := 0.0
var t_prev := -1.0
var shot: Dictionary = {}
var stage: Node2D
var stage_holder: Node2D
var cover_color := Color.BLACK
var cover_extra := 0.0
var bars_visible := 1.0
var text_override := ""

var _bg: ColorRect
var _bar_top: ColorRect
var _bar_bot: ColorRect
var _text: Label
var _text_back: TextureRect
var _say_box: PanelContainer
var _say_port: TextureRect
var _say_name: Label
var _say_text: Label
var _say_shown := 0
var _cover: ColorRect
var _card: Label
var _card_sub: Label
var _skip_box: Control
var _skip_label: Label
var _skip_bar: ColorRect
var _hold := 0.0
var _hint_time := 0.0
var _done := false
var _shake_amp := 0.0
var _shake_time := 0.0
var _rng := RandomNumberGenerator.new()
var _total := 0.0


static func has_sequence(n: String) -> bool:
	return SEQUENCES.has(n)


static func sequence_names() -> Array:
	return SEQUENCES.keys()


static func play(n: String, params: Dictionary = {}) -> CinematicPlayer:
	var p := params.duplicate()
	p["name"] = n
	var node = Game.push_overlay(SCENE, p)
	return node as CinematicPlayer


func setup(params: Dictionary) -> void:
	seq_name = str(params.get("name", params.get("cinematic", "flashback")))
	next_scene = str(params.get("next", ""))
	var np = params.get("next_params", {})
	next_params = np if np is Dictionary else {}


func _ready() -> void:
	if seq_name == "":
		var sp: Dictionary = Game.scene_params
		if not sp.is_empty():
			setup(sp)
		else:
			seq_name = "flashback"
	_rng.seed = 4242
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	clip_contents = true
	_build()
	var path: String = SEQUENCES.get(seq_name, "")
	if path == "" or not ResourceLoader.exists(path):
		_finish.call_deferred()
		return
	var scr = load(path)
	seq = scr.new()
	shots = seq.shots(self)
	for s in shots:
		_total += float(s.get("dur", 1.0))
	_next_shot()


func _build() -> void:
	_bg = ColorRect.new()
	_bg.color = Color.BLACK
	_bg.size = Vector2(W, H)
	_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_bg)
	stage_holder = Node2D.new()
	add_child(stage_holder)
	_text_back = TextureRect.new()
	var grad := Gradient.new()
	grad.set_color(0, Color(0, 0, 0, 0))
	grad.set_color(1, Color(0, 0, 0, 0.72))
	var gt := GradientTexture2D.new()
	gt.gradient = grad
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	gt.width = 4
	gt.height = 64
	_text_back.texture = gt
	_text_back.stretch_mode = TextureRect.STRETCH_SCALE
	_text_back.position = Vector2(0, H - BAR - 64)
	_text_back.size = Vector2(W, 64)
	_text_back.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_text_back.modulate.a = 0.0
	add_child(_text_back)
	_text = UiKit.label("", UiKit.FONT_SIZE, Color("#f4f1ea"), true)
	_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_text.vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM
	_text.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_text.position = Vector2(40, H - BAR_BOT + 2)
	_text.size = Vector2(W - 80, BAR_BOT - 4)
	_text.add_theme_constant_override("line_spacing", 2)
	_text.modulate.a = 0.0
	add_child(_text)
	_build_say()
	_bar_top = ColorRect.new()
	_bar_top.color = Color.BLACK
	_bar_top.size = Vector2(W, BAR)
	_bar_top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_bar_top)
	_bar_bot = ColorRect.new()
	_bar_bot.color = Color.BLACK
	_bar_bot.position = Vector2(0, H - BAR_BOT)
	_bar_bot.size = Vector2(W, BAR_BOT)
	_bar_bot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_bar_bot)
	remove_child(_text)
	add_child(_text)
	_cover = ColorRect.new()
	_cover.color = Color(0, 0, 0, 1)
	_cover.size = Vector2(W, H)
	_cover.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_cover)
	_card = UiKit.label("", UiKit.FONT_SIZE_BIG, Color("#f4f1ea"), true)
	_card.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_card.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_card.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_card.position = Vector2(32, H / 2.0 - 40)
	_card.size = Vector2(W - 64, 64)
	_card.modulate.a = 0.0
	add_child(_card)
	_card_sub = UiKit.label("", UiKit.FONT_SIZE, UiKit.GOLD, true)
	_card_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_card_sub.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_card_sub.position = Vector2(32, H / 2.0 + 26)
	_card_sub.size = Vector2(W - 64, 40)
	_card_sub.modulate.a = 0.0
	add_child(_card_sub)
	_skip_box = Control.new()
	_skip_box.position = Vector2(W - 196, 4)
	_skip_box.size = Vector2(188, 18)
	_skip_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_skip_box.modulate.a = 0.0
	add_child(_skip_box)
	_skip_label = UiKit.label(_skip_text(), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	_skip_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_skip_label.size = Vector2(188, 16)
	_skip_box.add_child(_skip_label)
	var track := ColorRect.new()
	track.color = Color(1, 1, 1, 0.15)
	track.position = Vector2(108, 16)
	track.size = Vector2(80, 1)
	track.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_skip_box.add_child(track)
	_skip_bar = ColorRect.new()
	_skip_bar.color = UiKit.GOLD
	_skip_bar.position = Vector2(108, 16)
	_skip_bar.size = Vector2(0, 1)
	_skip_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_skip_box.add_child(_skip_bar)


func _skip_text() -> String:
	return I18n.t("cin_skip") if I18n.has("cin_skip") else "Z: skip"


func _build_say() -> void:
	_say_box = PanelContainer.new()
	var st := UiKit.panel_style(0.9, UiKit.GOLD_DIM, UiKit.NAVY_DARK)
	st.set_content_margin_all(6)
	_say_box.add_theme_stylebox_override("panel", st)
	_say_box.position = Vector2(56, H - BAR_BOT - 84)
	_say_box.size = Vector2(W - 112, 76)
	_say_box.custom_minimum_size = Vector2(W - 112, 76)
	_say_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_say_box.modulate.a = 0.0
	add_child(_say_box)
	var h := UiKit.hbox(8)
	_say_box.add_child(h)
	var frame := PanelContainer.new()
	var fs := UiKit.panel_style(1.0, UiKit.GOLD, UiKit.NAVY)
	fs.set_content_margin_all(1)
	frame.add_theme_stylebox_override("panel", fs)
	frame.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	h.add_child(frame)
	_say_port = TextureRect.new()
	_say_port.custom_minimum_size = Vector2(62, 62)
	_say_port.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_say_port.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_say_port.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	frame.add_child(_say_port)
	var v := UiKit.vbox(2)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(v)
	_say_name = UiKit.label("", UiKit.FONT_SIZE, UiKit.GOLD)
	v.add_child(_say_name)
	_say_text = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT)
	_say_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_say_text.custom_minimum_size = Vector2(W - 112 - 12 - 64 - 8, 36)
	_say_text.visible_characters_behavior = TextServer.VC_CHARS_AFTER_SHAPING
	v.add_child(_say_text)


func _next_shot() -> void:
	index += 1
	if index >= shots.size():
		_finish()
		return
	_start_shot(index)


func _start_shot(i: int) -> void:
	index = i
	shot = shots[i]
	t = 0.0
	t_prev = -1.0
	cover_extra = 0.0
	cover_color = Color.BLACK
	text_override = ""
	_say_shown = 0
	_shake_time = 0.0
	if stage:
		stage.queue_free()
	stage = Node2D.new()
	stage.name = "Shot%d" % (i + 1)
	stage_holder.add_child(stage)
	stage.position = Vector2.ZERO
	stage.scale = Vector2.ONE
	_text.text = I18n.t(shot["text"]) if shot.has("text") else ""
	_text.modulate.a = 0.0
	_text_back.modulate.a = 0.0
	_card.modulate.a = 0.0
	_card_sub.modulate.a = 0.0
	var say: Dictionary = shot.get("say", {})
	if not say.is_empty():
		var cid := str(say.get("char", "lyra"))
		_say_port.texture = Art.portrait(cid, str(say.get("expr", "neutral")))
		_say_name.text = Db.char_name(cid)
		var cc = Db.characters.get(cid, {}).get("color") if Db.characters.get(cid) is Dictionary else null
		_say_name.add_theme_color_override("font_color", Color(str(cc)) if cc is String and str(cc).begins_with("#") else UiKit.GOLD)
		_say_text.text = I18n.t(say.get("key", ""))
		_say_text.visible_characters = 0
		_say_box.position.y = BAR + 8.0 if bool(say.get("top", false)) else H - BAR_BOT - 84.0
	_say_box.modulate.a = 0.0
	var b: Callable = shot.get("build", Callable())
	if b.is_valid():
		b.call(stage)
	shot_started.emit(i)
	_update(0.0)


func cue(at: float) -> bool:
	return t_prev < at and t >= at


func cam(zoom: float, center: Vector2) -> void:
	if stage == null:
		return
	stage.scale = Vector2(zoom, zoom)
	stage.position = (Vector2(W / 2.0, H / 2.0) - center * zoom).round()


func shake(amp: float, dur: float = 0.25) -> void:
	if not Settings.screen_shake:
		return
	_shake_amp = amp
	_shake_time = dur


func card(text: String, alpha: float, sub: String = "", color: Color = Color("#f4f1ea")) -> void:
	_card.text = text
	_card.modulate = Color(color.r, color.g, color.b, alpha)
	_card_sub.text = sub
	_card_sub.modulate.a = alpha if sub != "" else 0.0


func shot_time() -> float:
	return t


func _process(delta: float) -> void:
	if _done or shot.is_empty():
		return
	var real := delta / maxf(Engine.time_scale, 0.001)
	_handle_skip(real)
	t_prev = t
	t += delta
	_update(delta)
	if t >= float(shot.get("dur", 1.0)):
		_next_shot()


func _update(delta: float) -> void:
	var u: Callable = shot.get("update", Callable())
	if u.is_valid():
		u.call(t, delta)
	var dur := float(shot.get("dur", 1.0))
	var fi := float(shot.get("fade_in", 0.5))
	var fo := float(shot.get("fade_out", 0.5))
	var a := 0.0
	if fi > 0.0 and t < fi:
		a = 1.0 - t / fi
	if fo > 0.0 and t > dur - fo:
		a = maxf(a, (t - (dur - fo)) / fo)
	a = clampf(maxf(a, cover_extra), 0.0, 1.0)
	_cover.color = Color(cover_color.r, cover_color.g, cover_color.b, a)
	_update_text(dur)
	_update_say()
	if _shake_time > 0.0:
		_shake_time -= delta
		stage_holder.position = Vector2(_rng.randi_range(-1, 1), _rng.randi_range(-1, 1)) * _shake_amp
	else:
		stage_holder.position = Vector2.ZERO
	_bar_top.position.y = -BAR * (1.0 - bars_visible)
	_bar_bot.position.y = H - BAR_BOT * bars_visible


func _update_text(dur: float) -> void:
	if not shot.has("text"):
		_text.modulate.a = 0.0
		_text_back.modulate.a = 0.0
		return
	var at := float(shot.get("text_at", 0.8))
	var end := float(shot.get("text_end", dur - 0.5))
	var a := 0.0
	if t >= at and t <= end:
		a = minf(seg(t, at, at + 0.4), 1.0 - seg(t, end - 0.4, end))
	_text.modulate.a = a
	_text_back.modulate.a = 0.0


func _update_say() -> void:
	var say: Dictionary = shot.get("say", {})
	if say.is_empty():
		_say_box.modulate.a = 0.0
		return
	var at := float(say.get("at", 1.0))
	var end := float(say.get("end", float(shot.get("dur", 1.0)) - 0.4))
	var a := 0.0
	if t >= at - 0.25 and t <= end:
		a = minf(seg(t, at - 0.25, at), 1.0 - seg(t, end - 0.3, end))
	_say_box.modulate.a = a
	var cps := float(say.get("cps", 26.0))
	var n := int(maxf(0.0, t - at) * cps)
	var total := _say_text.get_total_character_count()
	n = mini(n, total)
	if n > _say_shown:
		if n / 3 != _say_shown / 3:
			Sfx.play("text")
		_say_shown = n
	_say_text.visible_characters = n


static func seg(x: float, a: float, b: float) -> float:
	if b <= a:
		return 1.0 if x >= b else 0.0
	return clampf((x - a) / (b - a), 0.0, 1.0)


func _handle_skip(real: float) -> void:
	var held := Input.is_action_pressed("confirm") or Input.is_action_pressed("cancel") or Input.is_action_pressed("menu")
	if held:
		_hold += real
		_hint_time = 2.0
	else:
		_hold = maxf(0.0, _hold - real * 2.0)
		_hint_time = maxf(0.0, _hint_time - real)
	_skip_box.modulate.a = clampf(_hint_time, 0.0, 1.0) * 0.9
	_skip_bar.size.x = 80.0 * clampf(_hold / HOLD_SKIP, 0.0, 1.0)
	if _hold >= HOLD_SKIP:
		_hold = 0.0
		_hint_time = 0.0
		skip()


func _input(event: InputEvent) -> void:
	if _done:
		return
	if event.is_action("speed") or event.is_action("fast"):
		return
	if event is InputEventKey or event is InputEventJoypadButton:
		if event.is_pressed():
			_hint_time = 2.0
		get_viewport().set_input_as_handled()


func skip() -> void:
	if _done:
		return
	var last := shots.size() - 1
	var skip_to := last
	if seq and seq.has_method("skip_index"):
		skip_to = int(seq.skip_index())
	if index >= skip_to:
		_finish()
		return
	if seq and seq.has_method("on_skip"):
		seq.on_skip(self)
	_start_shot(skip_to)


func total_duration() -> float:
	return _total


func _finish() -> void:
	if _done:
		return
	_done = true
	_cover.color = Color(0, 0, 0, 1)
	_text.modulate.a = 0.0
	_say_box.modulate.a = 0.0
	_card.modulate.a = 0.0
	_card_sub.modulate.a = 0.0
	_skip_box.modulate.a = 0.0
	if seq and seq.has_method("on_finish"):
		seq.on_finish(self)
	if next_scene != "":
		finished.emit()
		Game.goto(next_scene, next_params, 0.0)
		return
	finished.emit()
	if not is_inside_tree():
		return
	if stage:
		stage.queue_free()
		stage = null
	_bg.color = Color(0, 0, 0, 0)
	_bar_top.visible = false
	_bar_bot.visible = false
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tw := create_tween()
	tw.tween_interval(0.25)
	tw.tween_property(_cover, "color:a", 0.0, 0.45)
	tw.tween_callback(_dispose)


func _dispose() -> void:
	if get_parent() == Game.overlay_layer:
		Game.pop_overlay(self)
	else:
		queue_free()
