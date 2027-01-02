extends Control

signal closed

const K := preload("res://scenes/menu/MenuKit.gd")
const PromptScript := preload("res://scenes/menu/Prompt.gd")
const AREA_W := 448.0
const AREA_H := 200.0
const PANEL := Rect2(88, 48, 464, 264)
const ROWS := ["lang", "fps", "show_fps", "speed", "text_speed", "volume", "music", "shake", "fullscreen", "controls", "defense", "battle_anim", "reset"]
const CONTROLS := [
	["↑↓←→ / WASD", "controls_move"],
	["Z / Enter / Space", "controls_confirm"],
	["X / Backspace", "controls_cancel"],
	["X (hold)", "controls_run"],
	["Esc / C", "controls_menu"],
	["Q / E", "controls_page"],
	["Tab", "controls_speed"],
	["Shift (hold)", "controls_fast"],
]

var embedded := false
var focused := true
var row := 0
var view := "rows"
var asker: Callable
var _area: Control
var _chrome: Control
var _prompt: Control
var _closing := false


func setup(params: Dictionary) -> void:
	embedded = bool(params.get("embedded", false))


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE if embedded else Control.MOUSE_FILTER_STOP
	if not embedded:
		UiKit.full_rect(self)
		theme = UiKit.make_theme()
		_chrome = Control.new()
		_chrome.mouse_filter = Control.MOUSE_FILTER_IGNORE
		UiKit.full_rect(_chrome)
		add_child(_chrome)
		I18n.language_changed.connect(refresh)
		Sfx.play("open")
	_area = Control.new()
	_area.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_area.size = Vector2(AREA_W, AREA_H)
	_area.position = Vector2.ZERO if embedded else PANEL.position + Vector2(8, 32)
	add_child(_area)
	refresh()


func _exit_tree() -> void:
	if I18n.language_changed.is_connected(refresh):
		I18n.language_changed.disconnect(refresh)


func refresh() -> void:
	if _area == null:
		return
	if _chrome:
		_build_chrome()
	UiKit.clear(_area)
	if view == "controls":
		_build_controls()
	else:
		_build_rows()


func _build_chrome() -> void:
	UiKit.clear(_chrome)
	_chrome.add_child(UiKit.dim(0.8))
	_chrome.add_child(DsKit.window_at(PANEL))
	var ic := K.icon("settings")
	ic.position = PANEL.position + Vector2(12, 8)
	ic.size = Vector2(16, 16)
	_chrome.add_child(ic)
	_chrome.add_child(K.lbl(I18n.t("settings_title"), UiKit.GOLD, PANEL.position + Vector2(34, 8), 300))
	_chrome.add_child(K.rect(Rect2(PANEL.position.x + 8, PANEL.position.y + 27, PANEL.size.x - 16, 1), UiKit.GOLD_DIM))
	_chrome.add_child(K.rect(Rect2(PANEL.position.x + 8, PANEL.end.y - 28, PANEL.size.x - 16, 1), UiKit.GOLD_DIM))
	var h := K.hint_row(hints())
	h.position = Vector2(PANEL.position.x + 12, PANEL.end.y - 24)
	_chrome.add_child(h)


func _add(n: Node) -> void:
	_area.add_child(n)


func label_for(id: String) -> String:
	match id:
		"lang":
			return I18n.t("settings_language")
		"fps":
			return I18n.t("settings_fps")
		"show_fps":
			return I18n.t("settings_show_fps")
		"speed":
			return I18n.t("settings_speed")
		"text_speed":
			return I18n.t("settings_text_speed")
		"volume":
			return I18n.t("settings_volume")
		"music":
			return I18n.t("settings_music")
		"shake":
			return I18n.t("settings_shake")
		"fullscreen":
			return I18n.t("settings_fullscreen")
		"defense":
			return I18n.t("settings_defense_window")
		"battle_anim":
			return I18n.t("anim3_setting")
		"pad_size":
			return I18n.t("settings_pad_size")
		"button_size":
			return I18n.t("settings_button_size")
		"difficulty":
			return I18n.t("settings_difficulty")
		"controls":
			return I18n.t("settings_controls")
		"reset":
			return I18n.t("settings_reset")
	return id


func value_for(id: String) -> String:
	match id:
		"lang":
			return I18n.lang_name(Settings.lang)
		"fps":
			return I18n.t("settings_fps_unlimited") if Settings.fps_cap == 0 else str(Settings.fps_cap)
		"show_fps":
			return I18n.t("ui_on") if Settings.show_fps else I18n.t("ui_off")
		"speed":
			return "%dx" % Settings.speed
		"text_speed":
			return [I18n.t("settings_text_slow"), I18n.t("settings_text_normal"), I18n.t("settings_text_fast")][clampi(Settings.text_speed, 1, 3) - 1]
		"volume":
			return "%d%%" % int(round(Settings.volume * 100.0))
		"music":
			return "%d%%" % int(round(Settings.music_volume * 100.0))
		"shake":
			return I18n.t("ui_on") if Settings.screen_shake else I18n.t("ui_off")
		"fullscreen":
			return I18n.t("ui_on") if Settings.fullscreen else I18n.t("ui_off")
		"defense":
			return I18n.t("settings_defense_" + Settings.defense_window)
		"battle_anim":
			return I18n.t("anim3_" + Settings.battle_anim)
		"pad_size":
			return I18n.t("settings_size_%d" % Settings.pad_size)
		"button_size":
			return I18n.t("settings_size_%d" % Settings.button_size)
		"difficulty":
			return Progression.diff_name()
	return ""


func _build_rows() -> void:
	var vx := 216.0
	var vw := AREA_W - vx - 8
	var rl := rows()
	var step := mini(18, int(floor(AREA_H / float(rl.size()))))
	for i in rl.size():
		var id: String = rl[i]
		var y := i * step
		var sel := focused and i == row
		if i % 2 == 1:
			_add(K.rect(Rect2(0, y, AREA_W, step), Color(1, 1, 1, 0.045)))
		_add(K.row_bg(Rect2(0, y, AREA_W, step), sel, true))
		var lc := UiKit.GOLD if sel else UiKit.TEXT
		_add(K.lbl(label_for(id), lc, Vector2(10, y + 1), vx - 16))
		if id == "controls" or id == "reset":
			_add(K.lbl("›", UiKit.GOLD if sel else UiKit.GOLD_DIM, Vector2(AREA_W - 20, y + 1)))
			continue
		if id == "volume" or id == "music":
			var v := Settings.volume if id == "volume" else Settings.music_volume
			var n := int(round(v * 10.0))
			for j in 10:
				_add(K.rect(Rect2(vx + 20 + j * 13, y + 5, 11, 8), (UiKit.GOLD if j < n else UiKit.NAVY_LIGHT)))
			_add(K.lbl(value_for(id), UiKit.TEXT, Vector2(vx + 154, y + 1), vw - 170, HORIZONTAL_ALIGNMENT_RIGHT))
		else:
			var vc := UiKit.TEXT
			if id in ["show_fps", "shake", "fullscreen"]:
				var on: bool = (Settings.show_fps if id == "show_fps" else (Settings.screen_shake if id == "shake" else Settings.fullscreen))
				vc = UiKit.GOOD if on else UiKit.TEXT_DIM
			_add(K.lbl(value_for(id), vc, Vector2(vx + 16, y + 1), vw - 32, HORIZONTAL_ALIGNMENT_CENTER))
		var ac := UiKit.GOLD if sel else UiKit.TEXT_DISABLED
		_add(K.lbl("◀", ac, Vector2(vx, y + 1)))
		_add(K.lbl("▶", ac, Vector2(AREA_W - 20, y + 1)))


func _build_controls() -> void:
	_add(K.lbl(I18n.t("settings_controls"), UiKit.GOLD, Vector2(8, 0), AREA_W - 16))
	_add(K.rect(Rect2(4, 18, AREA_W - 8, 1), UiKit.GOLD_DIM))
	for i in CONTROLS.size():
		var y := 24 + i * 21
		_add(K.box(Rect2(4, y, 168, 19), UiKit.NAVY_DARK, K.SUB_BORDER, 0))
		_add(K.lbl(str(CONTROLS[i][0]), UiKit.GOLD, Vector2(4, y + 1), 168, HORIZONTAL_ALIGNMENT_CENTER))
		_add(K.lbl(I18n.t(str(CONTROLS[i][1])), UiKit.TEXT, Vector2(184, y + 1), AREA_W - 192))


func rows() -> Array:
	var out := ROWS.duplicate()
	if Touch.active:
		out.erase("fullscreen")
		out.erase("controls")
		out.insert(1, "pad_size")
		out.insert(2, "button_size")
	if not Game.state.is_empty() and Game.in_game():
		out.insert(out.find("defense") + 1, "difficulty")
	return out


func _change(dir: int) -> void:
	var id: String = rows()[clampi(row, 0, rows().size() - 1)]
	match id:
		"lang":
			var idx := 0
			for i in I18n.LANGS.size():
				if I18n.LANGS[i]["code"] == Settings.lang:
					idx = i
			Settings.set_value("lang", I18n.LANGS[posmod(idx + dir, I18n.LANGS.size())]["code"])
		"fps":
			Settings.cycle_fps_cap(dir)
		"show_fps":
			Settings.set_value("show_fps", not Settings.show_fps)
		"speed":
			Settings.set_value("speed", posmod(Settings.speed - 1 + dir, 4) + 1)
		"text_speed":
			Settings.set_value("text_speed", posmod(Settings.text_speed - 1 + dir, 3) + 1)
		"volume":
			Settings.set_value("volume", clampf(snappedf(Settings.volume + 0.1 * dir, 0.1), 0.0, 1.0))
		"music":
			Settings.set_value("music_volume", clampf(snappedf(Settings.music_volume + 0.1 * dir, 0.1), 0.0, 1.0))
		"shake":
			Settings.set_value("screen_shake", not Settings.screen_shake)
		"fullscreen":
			Settings.set_value("fullscreen", not Settings.fullscreen)
		"defense":
			Settings.set_value("defense_window", "large" if Settings.defense_window == "normal" else "normal")
		"battle_anim":
			Settings.set_value("battle_anim", "fast" if Settings.battle_anim == "full" else "full")
		"pad_size":
			Settings.set_value("pad_size", clampi(Settings.pad_size + dir, 1, 4))
		"button_size":
			Settings.set_value("button_size", clampi(Settings.button_size + dir, 1, 4))
		"difficulty":
			var di := Progression.DIFFS.find(Progression.difficulty())
			Progression.set_difficulty(Progression.DIFFS[posmod(di + dir, Progression.DIFFS.size())])
			Tutorial.trigger("prog_difficulty")
			Toast.push(I18n.t("diff_desc_" + Progression.difficulty()), UiKit.GOLD)
		_:
			return
	Sfx.play("cursor")


func _activate() -> void:
	var id: String = rows()[clampi(row, 0, rows().size() - 1)]
	if id == "controls":
		Sfx.play("open")
		view = "controls"
	elif id == "reset":
		Sfx.play("confirm")
		_ask(I18n.t("settings_reset_confirm"), func(c: int):
			if c == 0:
				Settings.reset()
				Sfx.play("confirm")
				Toast.push(I18n.t("settings_saved"), UiKit.GOOD)
			refresh())
	else:
		_change(1)


func _ask(msg: String, cb: Callable) -> void:
	if asker.is_valid():
		asker.call(msg, cb)
		return
	var p: Control = PromptScript.new()
	add_child(p)
	p.open(msg, [I18n.t("ui_yes"), I18n.t("ui_no")], cb, 1, 1)
	_prompt = p


func handle(ev: InputEvent) -> bool:
	if _prompt != null and is_instance_valid(_prompt) and not _prompt.is_queued_for_deletion():
		_prompt.handle(ev)
		return true
	if view == "controls":
		if K.pressed(ev, "cancel") or K.pressed(ev, "confirm"):
			Sfx.play("cancel")
			view = "rows"
			refresh()
			return true
		return K.pressed(ev, "move_up", true) or K.pressed(ev, "move_down", true) or K.pressed(ev, "move_left", true) or K.pressed(ev, "move_right", true)
	if K.pressed(ev, "move_up", true):
		row = posmod(row - 1, rows().size())
		Sfx.play("cursor")
	elif K.pressed(ev, "move_down", true):
		row = posmod(row + 1, rows().size())
		Sfx.play("cursor")
	elif K.pressed(ev, "move_left", true):
		_change(-1)
	elif K.pressed(ev, "move_right", true):
		_change(1)
	elif K.pressed(ev, "confirm"):
		_activate()
	else:
		return false
	refresh()
	return true


func hints() -> Array:
	if view == "controls":
		return [["X", I18n.t("ui_back")]]
	return [["↑↓", I18n.t("hint_select")], ["←→", I18n.t("hint_change")], ["Z", I18n.t("ui_confirm")], ["X", I18n.t("ui_back")]]


func _input(ev: InputEvent) -> void:
	if embedded or _closing or not is_inside_tree() or not visible:
		return
	if get_parent() == Game.overlay_layer and Game.top_overlay() != self:
		return
	if not (ev is InputEventKey or ev is InputEventJoypadButton or ev is InputEventJoypadMotion or ev is InputEventAction) or not ev.is_pressed():
		return
	if K.pressed(ev, "speed") or K.pressed(ev, "fast"):
		return
	get_viewport().set_input_as_handled()
	if handle(ev):
		return
	if K.pressed(ev, "cancel") or K.pressed(ev, "menu"):
		close()


func close() -> void:
	if _closing:
		return
	_closing = true
	Sfx.play("cancel")
	Settings.save_settings()
	closed.emit()
	if get_parent() == Game.overlay_layer:
		Game.pop_overlay(self)
	else:
		queue_free()
