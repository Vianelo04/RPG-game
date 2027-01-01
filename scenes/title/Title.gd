extends Control

const NAME_ENTRY := "res://scenes/title/NameEntry.tscn"
const SETTINGS := "res://scenes/menu/SettingsScreen.tscn"
const ART_SHADER := preload("res://scenes/title/title_art.gdshader")
const K := preload("res://scenes/title/cin/CinKit.gd")
const W := 640.0
const H := 360.0
const LABELS := {"new": "title_new", "continue": "title_continue", "load": "title_load", "meio": "title_meio", "settings": "title_settings", "quit": "title_quit"}
const MENU_RECT := Rect2(462, 168, 160, 124)
const ROW_H := 22.0

var sel := 0
var mode := "intro"
var load_sel := 0
var busy := false
var _t := 0.0
var _slots: Array = []
var _bg: TextureRect
var _mat: ShaderMaterial
var _ash_far: K.Ash
var _ash_near: K.Ash
var _logo: TextureRect
var _logo_glow: TextureRect
var _subtitle: Label
var _menu: PanelContainer
var _rows: Array = []
var _cursor: Label
var _hl: ColorRect
var _lang: Label
var _hint: Label
var _footer: Label
var _about: Label
var ITEMS: Array[String] = ["new", "continue", "load", "settings", "quit"]
var _load_panel: PanelContainer
var _load_rows: VBoxContainer
var _intro_t := 0.0


func _ready() -> void:
	UiKit.full_rect(self)
	theme = UiKit.make_theme()
	mouse_filter = Control.MOUSE_FILTER_STOP
	clip_contents = true
	_build()
	_refresh_texts()
	I18n.language_changed.connect(_refresh_texts)
	Music.play("title")


func _exit_tree() -> void:
	if I18n.language_changed.is_connected(_refresh_texts):
		I18n.language_changed.disconnect(_refresh_texts)


func _build() -> void:
	var back := ColorRect.new()
	back.color = UiKit.NAVY_DARK
	back.size = Vector2(W, H)
	back.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(back)
	_bg = TextureRect.new()
	_bg.texture = Art.cg("title")
	_bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_bg.stretch_mode = TextureRect.STRETCH_SCALE
	_bg.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_bg.size = Vector2(W, H) * 1.06
	_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat = ShaderMaterial.new()
	_mat.shader = ART_SHADER
	_bg.material = _mat
	add_child(_bg)
	_ash_far = K.Ash.new()
	_ash_far.vel = Vector2(5, 9)
	_ash_far.sway = 5.0
	_ash_far.color = Color(0.85, 0.86, 0.95, 0.45)
	_ash_far.color2 = Color(0.6, 0.62, 0.75, 0.35)
	add_child(_ash_far)
	_ash_far.setup(Rect2(-20, -20, W + 40, H + 40), 70, 11)
	_ash_near = K.Ash.new()
	_ash_near.vel = Vector2(11, 20)
	_ash_near.sway = 10.0
	_ash_near.color = Color(0.93, 0.92, 0.97, 0.8)
	_ash_near.color2 = Color(1.0, 0.82, 0.55, 0.65)
	add_child(_ash_near)
	_ash_near.setup(Rect2(-20, -20, W + 40, H + 40), 28, 23)
	var shade := TextureRect.new()
	var g := Gradient.new()
	g.set_color(0, Color(0.02, 0.03, 0.08, 0.0))
	g.set_color(1, Color(0.02, 0.03, 0.08, 0.75))
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	gt.width = 4
	gt.height = 64
	shade.texture = gt
	shade.stretch_mode = TextureRect.STRETCH_SCALE
	shade.position = Vector2(0, H - 70)
	shade.size = Vector2(W, 70)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(shade)
	var logo_tex := Art.logo()
	_logo_glow = TextureRect.new()
	_logo_glow.texture = logo_tex
	_logo_glow.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_logo_glow.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_logo_glow.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_logo_glow.modulate = Color(1.0, 0.85, 0.5, 0.0)
	var add := CanvasItemMaterial.new()
	add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_logo_glow.material = add
	_logo_glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_logo_glow)
	_logo = TextureRect.new()
	_logo.texture = logo_tex
	_logo.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_logo.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_logo.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_logo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ls := Vector2(312, 74)
	if logo_tex:
		ls = Vector2(312, 312.0 * logo_tex.get_height() / maxf(1.0, logo_tex.get_width()))
	_logo.size = ls
	_logo.position = Vector2(round((W - ls.x) / 2.0), 14)
	_logo_glow.size = ls
	_logo_glow.position = _logo.position
	add_child(_logo)
	_subtitle = UiKit.label("", UiKit.FONT_SIZE, Color("#f3e2b4"), true)
	_subtitle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_subtitle.position = Vector2(0, _logo.position.y + ls.y + 2)
	_subtitle.size = Vector2(W, 18)
	add_child(_subtitle)
	_build_menu()
	_lang = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT, true)
	_lang.position = Vector2(10, H - 22)
	_lang.size = Vector2(300, 18)
	add_child(_lang)
	_footer = UiKit.label("© 2026 Vianelo04", UiKit.FONT_SIZE, UiKit.TEXT_DIM, true)
	_footer.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_footer.position = Vector2(W - 210, H - 22)
	_footer.size = Vector2(200, 18)
	add_child(_footer)
	_hint = UiKit.label("", UiKit.FONT_SIZE, Color("#f3e2b4"), true)
	_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_hint.position = Vector2(236, H - 50)
	_hint.size = Vector2(384, 18)
	add_child(_hint)
	_build_load()
	for n in [_menu, _lang, _footer, _subtitle]:
		n.modulate.a = 0.0
	_logo.modulate.a = 0.0


func _build_menu() -> void:
	_menu = PanelContainer.new()
	var st := UiKit.panel_style(0.82, UiKit.GOLD_DIM, UiKit.NAVY_DARK)
	st.set_content_margin_all(0)
	_menu.add_theme_stylebox_override("panel", st)
	if Save.test_build():
		ITEMS.insert(3, "meio")
	var box := Vector2(MENU_RECT.size.x, 14 + ITEMS.size() * ROW_H)
	_menu.position = MENU_RECT.position
	_menu.size = box
	_menu.custom_minimum_size = box
	_menu.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_menu)
	var area := Control.new()
	area.mouse_filter = Control.MOUSE_FILTER_IGNORE
	area.custom_minimum_size = box
	_menu.add_child(area)
	_hl = ColorRect.new()
	_hl.color = Color(UiKit.SELECT.r, UiKit.SELECT.g, UiKit.SELECT.b, 0.85)
	_hl.size = Vector2(MENU_RECT.size.x - 8, ROW_H - 2)
	_hl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	area.add_child(_hl)
	var edge := ColorRect.new()
	edge.color = UiKit.GOLD
	edge.size = Vector2(2, ROW_H - 2)
	edge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hl.add_child(edge)
	_rows.clear()
	for i in ITEMS.size():
		var l := UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT, true)
		l.position = Vector2(26, 6 + i * ROW_H)
		l.size = Vector2(MENU_RECT.size.x - 32, ROW_H)
		l.mouse_filter = Control.MOUSE_FILTER_STOP
		l.gui_input.connect(_row_input.bind(i))
		l.mouse_entered.connect(_row_hover.bind(i))
		area.add_child(l)
		_rows.append(l)
	_cursor = UiKit.label("▶", UiKit.FONT_SIZE, UiKit.GOLD, true)
	_cursor.size = Vector2(16, ROW_H)
	area.add_child(_cursor)
	_about = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT, true)
	_about.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_about.position = Vector2(MENU_RECT.end.x - 340, MENU_RECT.position.y + box.y + 4)
	_about.size = Vector2(340, 18)
	_about.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_about)


func _build_load() -> void:
	_load_panel = PanelContainer.new()
	var st := UiKit.panel_style(0.94, UiKit.GOLD, UiKit.NAVY_DARK)
	st.set_content_margin_all(8)
	_load_panel.add_theme_stylebox_override("panel", st)
	_load_panel.position = Vector2(128, 104)
	_load_panel.size = Vector2(384, 184)
	_load_panel.custom_minimum_size = Vector2(384, 0)
	_load_panel.mouse_filter = Control.MOUSE_FILTER_STOP
	_load_panel.visible = false
	add_child(_load_panel)
	_load_rows = UiKit.vbox(4)
	_load_panel.add_child(_load_rows)


func _refresh_texts() -> void:
	_subtitle.text = I18n.t("title_subtitle")
	for i in ITEMS.size():
		_rows[i].text = I18n.t(LABELS[ITEMS[i]])
	_lang.text = "◀ %s ▶  %s" % [I18n.lang_name(), I18n.t("title_lang_hint")]
	_hint.text = I18n.t("title_press") if mode == "intro" else ""
	_update_rows()
	if mode == "load":
		_fill_load()


func _enabled(i: int) -> bool:
	var id: String = ITEMS[i]
	if id == "continue" or id == "load":
		return Save.has_any()
	return true


func _update_rows() -> void:
	for i in _rows.size():
		var c := UiKit.TEXT if _enabled(i) else UiKit.TEXT_DISABLED
		if i == sel and _enabled(i):
			c = Color("#fff4d0")
		_rows[i].add_theme_color_override("font_color", c)
	_about.text = _about_text() if mode != "intro" else ""


func _about_text() -> String:
	match ITEMS[sel]:
		"new":
			return I18n.t("title_about_new")
		"meio":
			return I18n.t("title_about_meio")
		"continue":
			for e in Save.list():
				if e["exists"] and int(e["slot"]) == Save.latest():
					return I18n.t("save_info", {"place": e["place"], "level": e["level"], "time": Save.format_playtime(float(e["playtime"]))})
	return ""


func _process(delta: float) -> void:
	var real := delta / maxf(Engine.time_scale, 0.001)
	_t += real
	_mat.set_shader_parameter("t", _t)
	var drift := Vector2(sin(_t * 0.11) * 9.0 + 8.0, cos(_t * 0.083) * 5.0 + 6.0)
	_bg.position = -drift
	_ash_far.position = -drift * 0.35
	_ash_near.position = Vector2(-drift.x * 1.6, 0)
	_ash_far.step(real)
	_ash_near.step(real)
	_logo.position.y = 14.0 + round(sin(_t * 1.2) * 1.5)
	_logo_glow.position = _logo.position
	_logo_glow.modulate.a = (0.10 + 0.08 * sin(_t * 2.0)) * _logo.modulate.a
	if mode == "intro":
		_intro_t += real
		_logo.modulate.a = clampf((_intro_t - 0.2) / 1.0, 0.0, 1.0)
		_subtitle.modulate.a = clampf((_intro_t - 0.9) / 0.6, 0.0, 1.0)
		var blink := 0.55 + 0.45 * sin(_t * 3.0)
		_hint.modulate.a = clampf((_intro_t - 1.4) / 0.5, 0.0, 1.0) * blink
		_lang.modulate.a = _subtitle.modulate.a
		_footer.modulate.a = _subtitle.modulate.a
	else:
		_menu.modulate.a = minf(1.0, _menu.modulate.a + real * 4.0)
		_hint.modulate.a = maxf(0.0, _hint.modulate.a - real * 4.0)
		var ty := 6.0 + sel * ROW_H
		_hl.position = Vector2(4, lerpf(_hl.position.y, ty, minf(1.0, real * 18.0)))
		_cursor.position = Vector2(10 + round(sin(_t * 6.0) * 1.0), _hl.position.y)


func _open_menu() -> void:
	if mode != "intro":
		return
	mode = "menu"
	_intro_t = 99.0
	_logo.modulate.a = 1.0
	_subtitle.modulate.a = 1.0
	_lang.modulate.a = 1.0
	_footer.modulate.a = 1.0
	sel = 1 if Save.has_any() else 0
	_hl.position = Vector2(4, 6 + sel * ROW_H)
	_hint.text = ""
	_update_rows()
	Sfx.play("confirm")


func _input(ev: InputEvent) -> void:
	if mode != "intro" or busy or Game.transitioning or Game.has_overlay():
		return
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		_open_menu()
		get_viewport().set_input_as_handled()


func _unhandled_input(ev: InputEvent) -> void:
	if busy or Game.transitioning or Game.has_overlay():
		return
	if not (ev is InputEventKey or ev is InputEventJoypadButton or ev is InputEventMouseButton):
		return
	if not ev.is_pressed() or ev.is_echo() and not (ev.is_action("move_up") or ev.is_action("move_down")):
		return
	if ev.is_action("page_left") or ev.is_action("move_left") and mode != "load":
		_switch_lang(-1)
	elif ev.is_action("page_right") or ev.is_action("move_right") and mode != "load":
		_switch_lang(1)
	elif mode == "intro":
		if ev is InputEventKey or ev is InputEventJoypadButton or ev is InputEventMouseButton:
			_open_menu()
	elif mode == "menu":
		if ev.is_action("move_up"):
			_move(-1)
		elif ev.is_action("move_down"):
			_move(1)
		elif ev.is_action("confirm"):
			_activate(sel)
		elif ev.is_action("cancel"):
			sel = ITEMS.size() - 1
			Sfx.play("cursor")
			_update_rows()
	elif mode == "load":
		if ev.is_action("move_up"):
			_move_load(-1)
		elif ev.is_action("move_down"):
			_move_load(1)
		elif ev.is_action("confirm"):
			_load_slot(load_sel)
		elif ev.is_action("cancel") or ev.is_action("menu"):
			_close_load()
	get_viewport().set_input_as_handled()


func _switch_lang(dir: int) -> void:
	var code := I18n.next_lang(dir)
	Settings.set_value("lang", code)
	Sfx.play("cursor")


func _move(dir: int) -> void:
	var n := ITEMS.size()
	var i := sel
	for k in n:
		i = posmod(i + dir, n)
		if _enabled(i):
			break
	sel = i
	Sfx.play("cursor")
	_update_rows()


func _row_hover(i: int) -> void:
	if mode != "menu" or busy or i == sel or not _enabled(i):
		return
	sel = i
	Sfx.play("cursor")
	_update_rows()


func _row_input(ev: InputEvent, i: int) -> void:
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		if mode == "intro":
			_open_menu()
		elif mode == "menu" and not busy:
			sel = i
			_activate(i)
		accept_event()


func _activate(i: int) -> void:
	if not _enabled(i):
		Sfx.play("error")
		return
	match ITEMS[i]:
		"new":
			busy = true
			Sfx.play("confirm")
			Game.goto(NAME_ENTRY, {}, 0.4)
		"continue":
			var slot := Save.latest()
			if slot >= 0:
				_load_now(slot)
		"load":
			Sfx.play("open")
			_open_load()
		"meio":
			if Save.load_test():
				busy = true
				Sfx.play("confirm")
				Game.goto(Game.WORLD_SCENE, {}, 0.45)
			else:
				Sfx.play("error")
		"settings":
			Sfx.play("confirm")
			Game.push_overlay(SETTINGS, {})
		"quit":
			busy = true
			Sfx.play("cancel")
			Music.stop(0.4)
			await Game.fade_out(0.4)
			get_tree().quit()


func _load_now(slot: int) -> void:
	if Save.load(slot):
		busy = true
		Sfx.play("confirm")
		Game.goto(Game.WORLD_SCENE, {}, 0.45)
	else:
		Sfx.play("error")
		Game.toast(I18n.t("load_failed"), UiKit.BAD)


func _open_load() -> void:
	mode = "load"
	_slots = Save.list()
	load_sel = 0
	for i in _slots.size():
		if _slots[i]["exists"]:
			load_sel = i
			break
	_fill_load()
	_load_panel.visible = true
	_load_panel.modulate.a = 0.0
	create_tween().tween_property(_load_panel, "modulate:a", 1.0, 0.15)


func _close_load() -> void:
	mode = "menu"
	_load_panel.visible = false
	Sfx.play("cancel")


func _move_load(dir: int) -> void:
	if _slots.is_empty():
		return
	load_sel = posmod(load_sel + dir, _slots.size())
	Sfx.play("cursor")
	_fill_load()


func _load_slot(i: int) -> void:
	if i < 0 or i >= _slots.size() or not _slots[i]["exists"]:
		Sfx.play("error")
		return
	_load_now(int(_slots[i]["slot"]))


func _fill_load() -> void:
	UiKit.clear(_load_rows)
	_load_rows.add_child(UiKit.title_bar(I18n.t("load_title")))
	_load_rows.add_child(UiKit.separator(368))
	for i in _slots.size():
		var e: Dictionary = _slots[i]
		var row := UiKit.list_row(i == load_sel)
		row.custom_minimum_size = Vector2(368, 40)
		row.mouse_filter = Control.MOUSE_FILTER_STOP
		row.gui_input.connect(func(ev: InputEvent) -> void:
			if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
				load_sel = i
				_load_slot(i))
		var h := UiKit.hbox(8)
		row.add_child(h)
		if e["exists"]:
			var fr := UiKit.portrait_frame(Art.portrait("aren"), 32)
			var pr := fr.get_node("Portrait") as TextureRect
			pr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
			h.add_child(fr)
		var v := UiKit.vbox(0)
		v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(v)
		var top := UiKit.hbox(8)
		v.add_child(top)
		top.add_child(UiKit.label(I18n.t("save_slot", {"n": e["slot"]}), UiKit.FONT_SIZE, UiKit.GOLD))
		if e["exists"]:
			top.add_child(UiKit.label(str(e["hero_name"]), UiKit.FONT_SIZE, UiKit.TEXT))
			var lv := UiKit.label(Save.format_playtime(float(e["playtime"])), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
			lv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			lv.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			top.add_child(lv)
			v.add_child(UiKit.label(I18n.t("save_info", {"place": e["place"], "level": e["level"], "time": Save.format_time(int(e["time"]))}), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		else:
			v.add_child(UiKit.label(I18n.t("save_empty"), UiKit.FONT_SIZE, UiKit.TEXT_DISABLED))
		_load_rows.add_child(row)
	_load_rows.add_child(UiKit.hint_bar([["Z", I18n.t("ui_confirm")], ["X", I18n.t("ui_back")]]))


func autotest_state() -> Dictionary:
	return {"mode": mode, "sel": sel, "item": ITEMS[sel]}


func autotest_open_menu() -> void:
	_open_menu()
