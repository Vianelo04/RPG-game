extends Node

signal changed

const PATH := "user://settings.cfg"
const FPS_CAPS := [30, 60, 120, 240, 0]
const FAST_SPEED := 4

var lang := "pt"
var fps_cap := 60
var show_fps := false
var speed := 1
var text_speed := 2
var volume := 0.6
var music_volume := 0.7
var screen_shake := true
var fullscreen := false
var defense_window := "normal"
var battle_anim := "full"
var pad_size := 3
var button_size := 2

var _layer: CanvasLayer
var _fps_label: Label
var _badge: Label
var _fps_samples: Array[float] = []
var _fps_timer := 0.0
var _effective := 1
var _fullscreen_applied := false


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_ensure_buses()
	load_settings()
	_build_overlay()
	apply()


func defaults() -> Dictionary:
	return {"lang": "pt", "fps_cap": 60, "show_fps": false, "speed": 1, "text_speed": 2, "volume": 0.6, "music_volume": 0.7, "screen_shake": true, "fullscreen": false, "defense_window": "normal", "battle_anim": "full", "pad_size": 3, "button_size": 2}


func to_dict() -> Dictionary:
	return {"lang": lang, "fps_cap": fps_cap, "show_fps": show_fps, "speed": speed, "text_speed": text_speed, "volume": volume, "music_volume": music_volume, "screen_shake": screen_shake, "fullscreen": fullscreen, "defense_window": defense_window, "battle_anim": battle_anim, "pad_size": pad_size, "button_size": button_size}


func from_dict(d: Dictionary) -> void:
	if d.get("lang") is String and I18n.is_supported(d["lang"]):
		lang = d["lang"]
	if int(d.get("fps_cap", -1)) in FPS_CAPS:
		fps_cap = int(d["fps_cap"])
	if d.get("show_fps") is bool:
		show_fps = d["show_fps"]
	if int(d.get("speed", 0)) in [1, 2, 3, 4]:
		speed = int(d["speed"])
	if int(d.get("text_speed", 0)) in [1, 2, 3]:
		text_speed = int(d["text_speed"])
	if d.get("volume") is float or d.get("volume") is int:
		volume = clampf(float(d["volume"]), 0.0, 1.0)
	if d.get("music_volume") is float or d.get("music_volume") is int:
		music_volume = clampf(float(d["music_volume"]), 0.0, 1.0)
	if d.get("screen_shake") is bool:
		screen_shake = d["screen_shake"]
	if d.get("fullscreen") is bool:
		fullscreen = d["fullscreen"]
	if str(d.get("defense_window", "")) in ["normal", "large"]:
		defense_window = str(d["defense_window"])
	if str(d.get("battle_anim", "")) in ["full", "fast"]:
		battle_anim = str(d["battle_anim"])
	if int(d.get("pad_size", 0)) in [1, 2, 3, 4]:
		pad_size = int(d["pad_size"])
	if int(d.get("button_size", 0)) in [1, 2, 3, 4]:
		button_size = int(d["button_size"])


func load_settings() -> void:
	var cfg := ConfigFile.new()
	if cfg.load(PATH) != OK:
		from_dict(defaults())
		return
	var d := {}
	for k in defaults():
		if cfg.has_section_key("settings", k):
			d[k] = cfg.get_value("settings", k)
	from_dict(d)


func save_settings() -> void:
	var cfg := ConfigFile.new()
	var d := to_dict()
	for k in d:
		cfg.set_value("settings", k, d[k])
	cfg.save(PATH)


func reset() -> void:
	from_dict(defaults())
	apply()
	save_settings()


func apply() -> void:
	I18n.set_lang(lang)
	Engine.max_fps = fps_cap
	if DisplayServer.get_name() != "headless":
		var vs := DisplayServer.VSYNC_ENABLED if (fps_cap > 0 and fps_cap <= 60) else DisplayServer.VSYNC_DISABLED
		if DisplayServer.window_get_vsync_mode() != vs:
			DisplayServer.window_set_vsync_mode(vs)
		if fullscreen != _fullscreen_applied or fullscreen:
			var mode := DisplayServer.WINDOW_MODE_FULLSCREEN if fullscreen else DisplayServer.WINDOW_MODE_WINDOWED
			if DisplayServer.window_get_mode() != mode:
				DisplayServer.window_set_mode(mode)
			_fullscreen_applied = fullscreen
	_apply_volume()
	_update_speed()
	if _fps_label:
		_fps_label.visible = show_fps
	changed.emit()


func set_value(key: String, value: Variant, persist: bool = true) -> void:
	var d := to_dict()
	d[key] = value
	from_dict(d)
	apply()
	if persist:
		save_settings()


func cycle_fps_cap(dir: int = 1) -> int:
	var i := FPS_CAPS.find(fps_cap)
	fps_cap = FPS_CAPS[posmod(i + dir, FPS_CAPS.size())]
	apply()
	save_settings()
	return fps_cap


func cycle_speed() -> int:
	speed = speed % 4 + 1
	_update_speed()
	save_settings()
	changed.emit()
	return speed


func defense_window_secs() -> float:
	return 0.9 if defense_window == "large" else 0.5


func effective_speed() -> int:
	return _effective


func text_chars_per_second() -> float:
	return [0.0, 24.0, 48.0, 110.0][clampi(text_speed, 1, 3)]


func _ensure_buses() -> void:
	for bus_name in ["Music", "SFX"]:
		if AudioServer.get_bus_index(bus_name) < 0:
			AudioServer.add_bus()
			var idx := AudioServer.bus_count - 1
			AudioServer.set_bus_name(idx, bus_name)
			AudioServer.set_bus_send(idx, "Master")


func _apply_volume() -> void:
	var master := AudioServer.get_bus_index("Master")
	AudioServer.set_bus_volume_db(master, linear_to_db(maxf(volume, 0.0001)))
	AudioServer.set_bus_mute(master, volume <= 0.001)
	var mus := AudioServer.get_bus_index("Music")
	if mus >= 0:
		AudioServer.set_bus_volume_db(mus, linear_to_db(maxf(music_volume, 0.0001)))
		AudioServer.set_bus_mute(mus, music_volume <= 0.001)


func _update_speed() -> void:
	var fast := InputMap.has_action("fast") and Input.is_action_pressed("fast")
	_effective = FAST_SPEED if fast else speed
	Engine.time_scale = float(_effective)
	if _badge:
		_badge.visible = _effective > 1
		_badge.text = I18n.t("speed_badge", {"n": _effective})


func _build_overlay() -> void:
	_layer = CanvasLayer.new()
	_layer.layer = 120
	_layer.name = "SettingsOverlay"
	add_child(_layer)
	_fps_label = Label.new()
	_fps_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_fps_label.anchor_left = 1.0
	_fps_label.anchor_right = 1.0
	_fps_label.offset_left = -220
	_fps_label.offset_right = -4
	_fps_label.offset_top = 2
	_fps_label.offset_bottom = 20
	_fps_label.add_theme_color_override("font_color", Color(0.7, 1.0, 0.7))
	_fps_label.add_theme_color_override("font_outline_color", Color(0, 0, 0))
	_fps_label.add_theme_constant_override("outline_size", 2)
	_fps_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_fps_label.visible = show_fps
	_layer.add_child(_fps_label)
	_badge = Label.new()
	_badge.position = Vector2(6, 2)
	_badge.add_theme_color_override("font_color", Color(1.0, 0.85, 0.35))
	_badge.add_theme_color_override("font_outline_color", Color(0, 0, 0))
	_badge.add_theme_constant_override("outline_size", 2)
	_badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_badge.visible = false
	_layer.add_child(_badge)


func _place_badge() -> void:
	var top: Node = Game.top_overlay() if Game.overlay_layer != null else null
	var pos := Vector2(6, 2)
	if top != null and is_instance_valid(top):
		if top.has_method("badge_anchor"):
			pos = top.badge_anchor()
		elif top.has_method("switch_tab"):
			pos = Vector2(22, 300)
		elif top.has_method("_commit"):
			pos = Vector2(632.0 - _badge.size.x, 334)
		elif top.has_method("_draw_map"):
			pos = Vector2(14, 336)
	_badge.position = pos


func _input(event: InputEvent) -> void:
	if event.is_echo():
		return
	if event.is_action_pressed("speed"):
		cycle_speed()
		get_viewport().set_input_as_handled()
		if Game.in_game():
			Tutorial.trigger("speed")
	elif event.is_action("fast"):
		_update_speed()


func _process(delta: float) -> void:
	var want_fast := Input.is_action_pressed("fast")
	if (want_fast and _effective != FAST_SPEED) or (not want_fast and _effective != speed):
		_update_speed()
	if _badge and _badge.visible:
		_place_badge()
	if show_fps and _fps_label:
		_fps_timer += delta / maxf(Engine.time_scale, 0.001)
		if _fps_timer >= 0.25:
			_fps_timer = 0.0
			var cur := Engine.get_frames_per_second()
			_fps_samples.append(cur)
			if _fps_samples.size() > 20:
				_fps_samples.pop_front()
			var sum := 0.0
			for s in _fps_samples:
				sum += s
			var avg := sum / maxf(1.0, float(_fps_samples.size()))
			_fps_label.text = "%s  %s" % [I18n.t("fps_label", {"n": int(round(cur))}), I18n.t("fps_avg", {"n": int(round(avg))})]
