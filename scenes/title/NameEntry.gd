extends Control

signal finished(hero_name: String)

const K := preload("res://scenes/title/cin/CinKit.gd")
const W := 640.0
const H := 360.0
const MAX_LEN := 12
const COLS := 13
const CELL := Vector2(24, 20)
const GRID_POS := Vector2(220, 132)
const PAGES := [
	["ABCDEFGHIJKLM", "NOPQRSTUVWXYZ", "ÁÉÍÓÚÂÊÔÃÕÇÑÜ", "0123456789-'."],
	["abcdefghijklm", "nopqrstuvwxyz", "áéíóúâêôãõçñü", "àèìòùäëïöÿß·!"],
]
const ACTIONS := ["case", "space", "del", "default", "ok"]
const FORBIDDEN := "{}[]<>\\/|%#@$^&*=+~`\"_;:"

var from_script := false
var name_text := ""
var page := 0
var cx := 0
var cy := 0
var touched := false
var busy := false
var _t := 0.0
var _sky: ColorRect
var _ash: K.Ash
var _title: Label
var _hint: Label
var _keys: Label
var _count: Label
var _slots: Array = []
var _cells: Array = []
var _act_labels: Array = []
var _act_boxes: Array = []
var _cursor: Panel
var _portrait: TextureRect
var _plate: Label
var _portrait_frame: PanelContainer


func setup(params: Dictionary) -> void:
	from_script = bool(params.get("from_script", false))


func _ready() -> void:
	UiKit.full_rect(self)
	theme = UiKit.make_theme()
	mouse_filter = Control.MOUSE_FILTER_STOP
	clip_contents = true
	name_text = Game.DEFAULT_HERO
	if from_script and not Game.state.is_empty():
		name_text = str(Game.state.get("hero_name", Game.DEFAULT_HERO))
	_build()
	_refresh_texts()
	_refresh()
	I18n.language_changed.connect(_refresh_texts)
	cy = PAGES[0].size()
	cx = ACTIONS.find("ok")
	_refresh()
	if not from_script:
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
	_sky = K.sky(self, Rect2(0, 0, W, H))
	K.setp(_sky, "band", 0.16)
	K.setp(_sky, "amp", 0.6)
	K.setp(_sky, "aurora", 0.55)
	K.setp(_sky, "bands", 18.0)
	_ash = K.Ash.new()
	_ash.vel = Vector2(6, 12)
	_ash.color = Color(0.85, 0.86, 0.95, 0.5)
	_ash.color2 = Color(1.0, 0.82, 0.55, 0.4)
	add_child(_ash)
	_ash.setup(Rect2(-20, -20, W + 40, H + 40), 50, 5)
	var hills := K.painter(self, func(ci: CanvasItem) -> void:
		var pts := K.hill_points(0, 640, 360.0, func(x: float) -> float: return 318.0 + 10.0 * sin(x * 0.012) + 6.0 * sin(x * 0.031 + 1.0), 2)
		ci.draw_colored_polygon(pts, Color("#0a0e22"))
		var pts2 := K.hill_points(0, 640, 360.0, func(x: float) -> float: return 336.0 + 7.0 * sin(x * 0.02 + 2.0), 2)
		ci.draw_colored_polygon(pts2, Color("#05070f")))
	hills.queue_redraw()
	_title = UiKit.label("", UiKit.FONT_SIZE_BIG, Color("#f3e2b4"), true)
	_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_title.position = Vector2(0, 14)
	_title.size = Vector2(W, 36)
	add_child(_title)
	var left := UiKit.panel_at(Rect2(36, 64, 160, 216), 0.9)
	var ls := UiKit.panel_style(0.9, UiKit.GOLD_DIM, UiKit.NAVY_DARK)
	ls.set_content_margin_all(8)
	left.add_theme_stylebox_override("panel", ls)
	add_child(left)
	var lv := UiKit.vbox(6)
	left.add_child(lv)
	_portrait_frame = UiKit.portrait_frame(Art.portrait("aren_vila"), 142, UiKit.GOLD)
	_portrait = _portrait_frame.get_node("Portrait") as TextureRect
	_portrait.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_portrait_frame.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	lv.add_child(_portrait_frame)
	_plate = UiKit.label("", UiKit.FONT_SIZE, UiKit.GOLD, true)
	_plate.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_plate.custom_minimum_size = Vector2(144, 18)
	lv.add_child(_plate)
	lv.add_child(UiKit.separator(144))
	_count = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	_count.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_count.custom_minimum_size = Vector2(144, 18)
	lv.add_child(_count)
	var right := UiKit.panel_at(Rect2(208, 64, 396, 216), 0.9)
	var rs := UiKit.panel_style(0.9, UiKit.GOLD_DIM, UiKit.NAVY_DARK)
	right.add_theme_stylebox_override("panel", rs)
	add_child(right)
	var field_w := MAX_LEN * 22.0
	var fx := 208.0 + (396.0 - field_w) / 2.0
	for i in MAX_LEN:
		var l := UiKit.label("", UiKit.FONT_SIZE_BIG, UiKit.TEXT, true)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.position = Vector2(fx + i * 22.0, 74)
		l.size = Vector2(22, 34)
		add_child(l)
		var u := ColorRect.new()
		u.color = UiKit.GOLD_DIM
		u.position = Vector2(fx + i * 22.0 + 3, 110)
		u.size = Vector2(16, 2)
		u.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(u)
		_slots.append([l, u])
	_hint = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_hint.position = Vector2(208, 114)
	_hint.size = Vector2(396, 18)
	add_child(_hint)
	_cursor = Panel.new()
	var cs := StyleBoxFlat.new()
	cs.bg_color = Color(UiKit.SELECT.r, UiKit.SELECT.g, UiKit.SELECT.b, 0.9)
	cs.border_color = UiKit.GOLD
	cs.set_border_width_all(1)
	cs.anti_aliasing = false
	_cursor.add_theme_stylebox_override("panel", cs)
	_cursor.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_cursor)
	var gx := 208.0 + (396.0 - COLS * CELL.x) / 2.0
	for r in PAGES[0].size():
		var row: Array = []
		for c in COLS:
			var l := UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT, true)
			l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			l.position = Vector2(gx + c * CELL.x, GRID_POS.y + 6 + r * CELL.y)
			l.size = CELL
			l.mouse_filter = Control.MOUSE_FILTER_STOP
			l.gui_input.connect(_cell_input.bind(c, r))
			add_child(l)
			row.append(l)
		_cells.append(row)
	var ay := GRID_POS.y + 12 + PAGES[0].size() * CELL.y
	var aw := [44.0, 72.0, 72.0, 80.0, 72.0]
	var total := 0.0
	for w in aw:
		total += w
	total += 6.0 * (aw.size() - 1)
	var ax := 208.0 + (396.0 - total) / 2.0
	for i in ACTIONS.size():
		var box := Rect2(ax, ay, aw[i], 20)
		var bg := Panel.new()
		var bs := StyleBoxFlat.new()
		bs.bg_color = Color(UiKit.NAVY.r, UiKit.NAVY.g, UiKit.NAVY.b, 0.9)
		bs.border_color = UiKit.GOLD if ACTIONS[i] == "ok" else UiKit.GOLD_DIM
		bs.set_border_width_all(1)
		bs.anti_aliasing = false
		bg.add_theme_stylebox_override("panel", bs)
		bg.position = box.position
		bg.size = box.size
		bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(bg)
		move_child(bg, _cursor.get_index())
		var l := UiKit.label("", UiKit.FONT_SIZE, UiKit.GOLD if ACTIONS[i] == "ok" else UiKit.TEXT, true)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l.position = box.position
		l.size = box.size
		l.mouse_filter = Control.MOUSE_FILTER_STOP
		l.gui_input.connect(_cell_input.bind(i, PAGES[0].size()))
		add_child(l)
		_act_labels.append(l)
		_act_boxes.append(box)
		ax += aw[i] + 6.0
	_keys = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT_DIM, true)
	_keys.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_keys.position = Vector2(0, 290)
	_keys.size = Vector2(W, 18)
	add_child(_keys)


func _refresh_texts() -> void:
	_title.text = I18n.t("name_title")
	_hint.text = I18n.t("name_hint")
	_keys.text = I18n.t("name_keys")
	var names := {"case": "A/a", "space": "␣", "del": I18n.t("name_del"), "default": I18n.t("name_default"), "ok": I18n.t("name_ok")}
	for i in ACTIONS.size():
		_act_labels[i].text = names[ACTIONS[i]]
	_refresh()


func _refresh() -> void:
	var chars := name_text
	for i in MAX_LEN:
		var l: Label = _slots[i][0]
		var u: ColorRect = _slots[i][1]
		l.text = chars[i] if i < chars.length() else ""
		u.color = UiKit.GOLD if i == chars.length() else (UiKit.GOLD_DIM if i < chars.length() else Color(UiKit.GOLD_DIM, 0.4))
	var rows: Array = PAGES[page]
	for r in rows.size():
		var s: String = rows[r]
		for c in COLS:
			var l: Label = _cells[r][c]
			l.text = s[c] if c < s.length() else ""
			var on := r == cy and c == cx
			l.add_theme_color_override("font_color", Color("#fff4d0") if on else UiKit.TEXT)
	for i in _act_labels.size():
		var on := cy == rows.size() and cx == i
		_act_labels[i].add_theme_color_override("font_color", Color("#fff4d0") if on else (UiKit.GOLD if ACTIONS[i] == "ok" else UiKit.TEXT))
	if cy < rows.size():
		var l: Label = _cells[cy][cx]
		_cursor.position = l.position + Vector2(1, 0)
		_cursor.size = CELL - Vector2(2, 0)
	else:
		var b: Rect2 = _act_boxes[cx]
		_cursor.position = b.position - Vector2(1, 1)
		_cursor.size = b.size + Vector2(2, 2)
	var shown := name_text.strip_edges()
	_plate.text = shown if shown != "" else Game.DEFAULT_HERO
	_count.text = I18n.t("name_count", {"n": name_text.length(), "max": MAX_LEN})


func _process(delta: float) -> void:
	var real := delta / maxf(Engine.time_scale, 0.001)
	_t += real
	K.setp(_sky, "t", _t)
	_ash.step(real)
	var i := name_text.length()
	if i < MAX_LEN:
		var u: ColorRect = _slots[i][1]
		u.modulate.a = 0.35 + 0.65 * absf(sin(_t * 3.0))
	_portrait.position.y = 1.0 + round(sin(_t * 1.4) * 1.0)


func _type(ch: String) -> void:
	if not touched and name_text == Game.DEFAULT_HERO:
		name_text = ""
	touched = true
	if name_text.length() >= MAX_LEN:
		Sfx.play("error")
		_shake_field()
		return
	if ch == " " and (name_text == "" or name_text.ends_with(" ")):
		Sfx.play("error")
		return
	name_text += ch
	Sfx.blip(1.0 + 0.04 * name_text.length())
	_refresh()


func _delete() -> void:
	touched = true
	if name_text.is_empty():
		Sfx.play("error")
		return
	name_text = name_text.substr(0, name_text.length() - 1)
	Sfx.play("cancel")
	_refresh()


func _shake_field() -> void:
	var tw := create_tween()
	for s in _slots:
		s[0].modulate = Color(1, 0.6, 0.6)
	tw.tween_interval(0.15)
	tw.tween_callback(func() -> void:
		for s2 in _slots:
			s2[0].modulate = Color.WHITE)


func _press() -> void:
	var rows: Array = PAGES[page]
	if cy < rows.size():
		var s: String = rows[cy]
		if cx < s.length():
			_type(s[cx])
		return
	match ACTIONS[cx]:
		"case":
			page = 1 - page
			Sfx.play("cursor")
			_refresh()
		"space":
			_type(" ")
		"del":
			_delete()
		"default":
			name_text = Game.DEFAULT_HERO
			touched = true
			Sfx.play("confirm")
			_refresh()
		"ok":
			_confirm()


func _move(dx: int, dy: int) -> void:
	var rows: int = PAGES[page].size()
	var on_actions := cy == rows
	if dy != 0:
		if on_actions:
			var frac: float = (_act_boxes[cx].get_center().x - _cells[0][0].position.x) / (COLS * CELL.x)
			cy = rows - 1 if dy < 0 else 0
			cx = clampi(int(frac * COLS), 0, COLS - 1)
		else:
			cy += dy
			if cy < 0:
				cy = rows
			if cy == rows:
				var px: float = _cells[0][cx].position.x + CELL.x / 2.0
				var best := 0
				for i in _act_boxes.size():
					if absf(_act_boxes[i].get_center().x - px) < absf(_act_boxes[best].get_center().x - px):
						best = i
				cx = best
			elif cy > rows:
				cy = 0
	if dx != 0:
		if cy == rows:
			cx = posmod(cx + dx, ACTIONS.size())
		else:
			cx = posmod(cx + dx, COLS)
	Sfx.play("cursor")
	_refresh()


func _cell_input(ev: InputEvent, c: int, r: int) -> void:
	if busy:
		return
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		cx = c
		cy = r
		_refresh()
		_press()
		accept_event()


func _jump_to_ok() -> void:
	cy = PAGES[page].size()
	cx = ACTIONS.find("ok")


func _unhandled_input(ev: InputEvent) -> void:
	if busy or Game.transitioning:
		return
	if ev is InputEventKey:
		var k := ev as InputEventKey
		if not k.pressed:
			return
		get_viewport().set_input_as_handled()
		match k.keycode:
			KEY_BACKSPACE, KEY_DELETE:
				_delete()
				return
			KEY_ENTER, KEY_KP_ENTER:
				_press()
				return
			KEY_ESCAPE:
				_back()
				return
			KEY_UP:
				_move(0, -1)
				return
			KEY_DOWN:
				_move(0, 1)
				return
			KEY_LEFT:
				_move(-1, 0)
				return
			KEY_RIGHT:
				_move(1, 0)
				return
			KEY_TAB, KEY_SHIFT:
				return
		if k.echo and k.unicode == 0:
			return
		if k.unicode >= 32 and not k.ctrl_pressed and not k.alt_pressed:
			var ch := String.chr(k.unicode)
			if FORBIDDEN.contains(ch):
				Sfx.play("error")
				return
			_type(ch)
			_jump_to_ok()
			_refresh()
		return
	if ev is InputEventJoypadButton or ev is InputEventJoypadMotion:
		if not ev.is_pressed():
			return
		get_viewport().set_input_as_handled()
		if ev.is_action("move_up"):
			_move(0, -1)
		elif ev.is_action("move_down"):
			_move(0, 1)
		elif ev.is_action("move_left"):
			_move(-1, 0)
		elif ev.is_action("move_right"):
			_move(1, 0)
		elif ev.is_action("confirm"):
			_press()
		elif ev.is_action("cancel"):
			_delete()
		elif ev.is_action("menu"):
			_back()
		elif ev.is_action("page_left") or ev.is_action("page_right"):
			page = 1 - page
			_refresh()


func _back() -> void:
	if from_script:
		_confirm()
		return
	busy = true
	Sfx.play("cancel")
	Game.goto(Game.TITLE_SCENE, {}, 0.35)


func current_name() -> String:
	var n := name_text.strip_edges()
	return n if n != "" else Game.DEFAULT_HERO


func _confirm() -> void:
	if busy:
		return
	busy = true
	var n := current_name()
	Sfx.play("confirm")
	var tw := create_tween()
	tw.tween_property(_portrait_frame, "modulate", Color(1.4, 1.3, 1.0), 0.12)
	tw.tween_property(_portrait_frame, "modulate", Color.WHITE, 0.25)
	if from_script:
		Game.set_hero_name(n)
		finished.emit(n)
		return
	Music.stop(0.6)
	Game.new_game(n)
	finished.emit(n)
	Game.goto(Game.WORLD_SCENE, {"script": "new_game_difficulty"}, 0.6)


func autotest_type(s: String) -> void:
	for i in s.length():
		_type(s[i])
	_jump_to_ok()
	_refresh()


func autotest_move(dx: int, dy: int) -> void:
	_move(dx, dy)


func autotest_confirm() -> void:
	_confirm()
