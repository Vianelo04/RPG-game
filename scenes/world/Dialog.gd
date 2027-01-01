extends Control

signal advanced
signal chosen(index: int)

const BOX := Rect2(8, 258, 624, 94)
const PORT := 116.0
const LINE_H := 18
const LINES := 4
const NARR_LINES := 7
const NARR_W := 460.0
const BAR_H := 40.0
const PARTY_IDS := ["aren", "brann", "sef", "mira", "kael", "tova"]
const PAUSE_LONG := ".!?。！？…"
const PAUSE_SHORT := ",;:、，"

var font: Font
var mode := ""
var box: BoxFrame
var text_label: Label
var plate: PanelContainer
var plate_name: Label
var plate_title: Label
var arrow: ArrowMark
var portrait: PortraitView
var bar_top: ColorRect
var bar_bottom: ColorRect
var narr_dim: ColorRect
var narr_label: Label
var narr_band: NarrBand
var narr_arrow: ArrowMark
var choice_panel: PanelContainer
var choice_list: VBoxContainer
var crowd: Control
var card: ColorRect
var card_label: Label

var speaker := ""
var side := "left"
var pages: Array = []
var page := 0
var shown := 0.0
var total := 0
var pause := 0.0
var voice := "mid"
var blip_n := 0
var wait_confirm := true
var page_done := false
var box_visible := false
var bars := 0.0
var bars_target := 0.0
var narr_pages: Array = []
var narr_page := 0
var narr_alpha := 0.0
var narr_out := false
var choice_items: Array = []
var choice_idx := 0
var armed_frame := 0
var crowd_views: Array = []
var confetti: Array = []
var _click := false


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	font = UiKit.font()
	narr_dim = ColorRect.new()
	narr_dim.color = Color(0.01, 0.015, 0.04, 0.0)
	UiKit.full_rect(narr_dim)
	narr_dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(narr_dim)
	crowd = Control.new()
	crowd.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(crowd)
	crowd.draw.connect(_draw_confetti)
	add_child(crowd)
	bar_top = _bar()
	bar_bottom = _bar()
	narr_band = NarrBand.new()
	UiKit.full_rect(narr_band)
	narr_band.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(narr_band)
	narr_label = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT, true)
	narr_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	narr_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	narr_label.position = Vector2((640.0 - NARR_W) * 0.5, BAR_H + 8)
	narr_label.size = Vector2(NARR_W, 360.0 - BAR_H * 2.0 - 16.0)
	narr_label.add_theme_constant_override("line_spacing", 4)
	narr_label.add_theme_constant_override("outline_size", 4)
	narr_label.add_theme_color_override("font_outline_color", Color(0.02, 0.02, 0.05, 1.0))
	narr_label.modulate.a = 0.0
	add_child(narr_label)
	narr_arrow = ArrowMark.new()
	narr_arrow.position = Vector2(316, 360 - BAR_H - 14)
	narr_arrow.visible = false
	add_child(narr_arrow)
	box = BoxFrame.new()
	box.position = BOX.position
	box.size = BOX.size
	box.modulate.a = 0.0
	add_child(box)
	portrait = PortraitView.new(PORT)
	portrait.visible = false
	add_child(portrait)
	text_label = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT)
	text_label.add_theme_constant_override("line_spacing", LINE_H - 16)
	text_label.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.6))
	text_label.add_theme_constant_override("shadow_offset_x", 1)
	text_label.add_theme_constant_override("shadow_offset_y", 1)
	box.add_child(text_label)
	arrow = ArrowMark.new()
	arrow.visible = false
	box.add_child(arrow)
	plate = PanelContainer.new()
	plate.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ph := UiKit.hbox(6)
	plate.add_child(ph)
	plate_name = UiKit.label("", UiKit.FONT_SIZE, UiKit.GOLD)
	ph.add_child(plate_name)
	plate_title = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	ph.add_child(plate_title)
	plate.visible = false
	add_child(plate)
	choice_panel = UiKit.panel()
	choice_panel.visible = false
	add_child(choice_panel)
	choice_list = UiKit.vbox(0)
	choice_panel.add_child(choice_list)
	card = ColorRect.new()
	card.color = Color(0.01, 0.015, 0.04, 0.0)
	UiKit.full_rect(card)
	card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	card.visible = false
	add_child(card)
	card_label = UiKit.label("", UiKit.FONT_SIZE_BIG, UiKit.GOLD, true)
	card_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	card_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	card_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	card_label.position = Vector2(40, 120)
	card_label.size = Vector2(560, 120)
	card.add_child(card_label)
	var deco := Control.new()
	deco.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(deco)
	deco.draw.connect(func():
		var cy := 180.0
		deco.draw_rect(Rect2(120, cy - 52, 400, 1), UiKit.GOLD_DIM)
		deco.draw_rect(Rect2(120, cy + 52, 400, 1), UiKit.GOLD_DIM)
		for x in [116.0, 520.0]:
			deco.draw_rect(Rect2(x, cy - 54, 4, 4), UiKit.GOLD)
			deco.draw_rect(Rect2(x, cy + 50, 4, 4), UiKit.GOLD)
	)
	card.add_child(deco)


func _bar() -> ColorRect:
	var r := ColorRect.new()
	r.color = Color(0, 0, 0, 1)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.size = Vector2(640, 0)
	add_child(r)
	return r


func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		_click = true


func _can_input() -> bool:
	if Engine.get_process_frames() <= armed_frame:
		return false
	if Tutorial.is_open() or get_tree().paused:
		return false
	return Game.top_overlay() == self


func _confirm() -> bool:
	if not _can_input():
		return false
	return Input.is_action_just_pressed("confirm") or _click


func _arm() -> void:
	armed_frame = Engine.get_process_frames()


func is_party_side(id: String) -> bool:
	if id == "" :
		return false
	if id == str(Game.state.get("hero", "aren")):
		return true
	if (Game.state.get("roster", []) as Array).has(id):
		return true
	return PARTY_IDS.has(id) and bool(Db.character(id).get("playable", false))


func wrap_text(text: String, width: float) -> Array:
	var out := []
	for para in text.split("\n"):
		var tokens := _tokens(para)
		var cur := ""
		for tok in tokens:
			var test: String = cur + tok
			if cur != "" and _w(test.rstrip(" ")) > width:
				out.append(cur.rstrip(" "))
				cur = tok.lstrip(" ")
			else:
				cur = test
			while _w(cur.rstrip(" ")) > width and cur.length() > 1:
				var cut := cur.length() - 1
				while cut > 1 and _w(cur.substr(0, cut)) > width:
					cut -= 1
				out.append(cur.substr(0, cut))
				cur = cur.substr(cut)
		out.append(cur.rstrip(" "))
	return out


func _tokens(s: String) -> Array:
	var out := []
	var cur := ""
	for i in s.length():
		var ch := s[i]
		var code := s.unicode_at(i)
		if code >= 0x2E80:
			if cur != "":
				out.append(cur)
				cur = ""
			if not out.is_empty() and "、。，！？」』）".find(ch) >= 0:
				out[out.size() - 1] += ch
			else:
				out.append(ch)
			continue
		cur += ch
		if ch == " ":
			out.append(cur)
			cur = ""
	if cur != "":
		out.append(cur)
	return out


func _w(s: String) -> float:
	return font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x


func say(char_id: String, expr: String, text: String, side_pref: String = "", wait: bool = true) -> void:
	_arm()
	mode = "say"
	wait_confirm = wait
	var has_port := char_id != "" and (not Db.character(char_id).is_empty() or char_id == "aren")
	var new_side := side_pref
	if new_side != "left" and new_side != "right":
		new_side = "left" if is_party_side(char_id) else "right"
	if not has_port:
		new_side = "none"
	var changed := char_id != speaker or new_side != side
	speaker = char_id
	side = new_side
	voice = str(Db.character(char_id).get("voice", "mid")) if has_port else "low"
	var text_x := 14.0
	var text_w := BOX.size.x - 28.0
	var in_crowd := false
	for pv in crowd_views:
		if is_instance_valid(pv) and (pv as PortraitView).char_id == char_id:
			in_crowd = true
			(pv as PortraitView).set_expr(expr, true)
	if in_crowd:
		portrait.visible = false
		_set_plate(char_id, text_x)
	elif has_port:
		if changed:
			portrait.set_character(char_id, expr)
			portrait.visible = true
			portrait.modulate.a = 0.0
			var target_x := 16.0 if side == "left" else 640.0 - 16.0 - PORT
			portrait.position = Vector2(target_x + (-36.0 if side == "left" else 36.0), BOX.end.y - 6.0 - PORT)
			var tw := create_tween().set_parallel(true)
			tw.tween_property(portrait, "position:x", target_x, 0.18).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
			tw.tween_property(portrait, "modulate:a", 1.0, 0.14)
		else:
			portrait.set_expr(expr)
		portrait.dim = false
		text_w = BOX.size.x - PORT - 40.0
		text_x = PORT + 22.0 if side == "left" else 14.0
		_set_plate(char_id, text_x)
	else:
		portrait.visible = false
		plate.visible = false
	text_label.position = Vector2(text_x, 12)
	text_label.size = Vector2(text_w, LINE_H * LINES)
	arrow.position = Vector2(text_x + text_w - 6, BOX.size.y - 14)
	var lines := wrap_text(text, text_w)
	pages = []
	for i in range(0, lines.size(), LINES):
		pages.append("\n".join(lines.slice(i, i + LINES)))
	if pages.is_empty():
		pages = [""]
	page = 0
	_show_box()
	_start_page()
	await advanced


func _set_plate(char_id: String, text_x: float) -> void:
	var col := Db.char_color(char_id)
	var st := UiKit.panel_style(1.0, col, UiKit.NAVY_DARK)
	st.content_margin_top = 1
	st.content_margin_bottom = 1
	st.content_margin_left = 8
	st.content_margin_right = 8
	plate.add_theme_stylebox_override("panel", st)
	plate_name.text = Db.char_name(char_id)
	plate_name.add_theme_color_override("font_color", col.lightened(0.15))
	var ttl = Db.character(char_id).get("title")
	plate_title.text = I18n.tr_obj(ttl) if ttl != null else ""
	plate_title.visible = plate_title.text != ""
	plate.visible = true
	plate.reset_size()
	plate.position = Vector2(BOX.position.x + text_x - 4, BOX.position.y - 11)


func _show_box() -> void:
	if not box_visible:
		box_visible = true
		var tw := create_tween()
		tw.tween_property(box, "modulate:a", 1.0, 0.12)
	box.modulate.a = maxf(box.modulate.a, 0.01)


func _start_page() -> void:
	text_label.text = pages[page]
	total = text_label.text.length()
	shown = 0.0
	pause = 0.0
	blip_n = 0
	page_done = total == 0
	text_label.visible_characters = 0
	arrow.visible = false


func hide_box() -> void:
	if not box_visible and not portrait.visible:
		return
	box_visible = false
	var tw := create_tween().set_parallel(true)
	tw.tween_property(box, "modulate:a", 0.0, 0.1)
	tw.tween_property(portrait, "modulate:a", 0.0, 0.1)
	plate.visible = false
	speaker = ""
	side = ""
	await tw.finished
	if not box_visible:
		portrait.visible = false


func _process(delta: float) -> void:
	_update_bars(delta)
	_update_crowd(delta)
	match mode:
		"say":
			_update_say(delta)
		"narrate":
			_update_narr(delta)
		"choice":
			_update_choice()
	_click = false


func _update_bars(delta: float) -> void:
	if bars != bars_target:
		bars = move_toward(bars, bars_target, maxf(delta, 0.004) * 4.0)
		bar_top.size = Vector2(640, roundf(BAR_H * bars))
		bar_top.position = Vector2.ZERO
		bar_bottom.size = Vector2(640, roundf(BAR_H * bars))
		bar_bottom.position = Vector2(0, 360 - bar_bottom.size.y)
		narr_dim.color.a = 0.5 * bars
		narr_band.strength = bars if mode == "narrate" else minf(narr_band.strength, bars)
		narr_band.queue_redraw()


func _update_say(delta: float) -> void:
	if not page_done:
		if _confirm():
			shown = total
		else:
			if pause > 0.0:
				pause -= delta
			else:
				var before := int(shown)
				shown += Settings.text_chars_per_second() * delta
				var now := mini(int(shown), total)
				for i in range(before, now):
					var ch := text_label.text[i]
					if ch != " " and ch != "\n":
						blip_n += 1
						if blip_n % 2 == 1:
							Sfx.blip(voice)
					if PAUSE_LONG.find(ch) >= 0 and i < total - 1:
						pause = 0.16
						shown = i + 1
						break
					elif PAUSE_SHORT.find(ch) >= 0:
						pause = 0.06
						shown = i + 1
						break
		text_label.visible_characters = mini(int(shown), total)
		if shown >= total:
			page_done = true
			text_label.visible_characters = -1
			var last := page >= pages.size() - 1
			arrow.visible = wait_confirm or not last
			if last and not wait_confirm:
				mode = ""
				advanced.emit()
		return
	if _confirm():
		if page < pages.size() - 1:
			page += 1
			Sfx.play("cursor", 1.2)
			_start_page()
		else:
			arrow.visible = false
			mode = ""
			Sfx.play("cursor", 1.4)
			advanced.emit()


func narrate(text: String) -> void:
	_arm()
	hide_box()
	mode = "narrate"
	bars_target = 1.0
	var lines := wrap_text(text, NARR_W)
	narr_pages = []
	for i in range(0, lines.size(), NARR_LINES):
		narr_pages.append("\n".join(lines.slice(i, i + NARR_LINES)))
	if narr_pages.is_empty():
		narr_pages = [""]
	narr_page = 0
	narr_label.text = narr_pages[0]
	narr_band.set_lines(narr_pages[0].count("\n") + 1)
	narr_alpha = 0.0
	narr_out = false
	narr_label.modulate.a = 0.0
	await advanced
	bars_target = 0.0


func _update_narr(delta: float) -> void:
	if narr_out:
		narr_alpha = maxf(0.0, narr_alpha - delta * 4.0)
		narr_label.modulate.a = narr_alpha
		if narr_alpha <= 0.0:
			narr_out = false
			if narr_page < narr_pages.size() - 1:
				narr_page += 1
				narr_label.text = narr_pages[narr_page]
				narr_band.set_lines(narr_pages[narr_page].count("\n") + 1)
			else:
				mode = ""
				narr_arrow.visible = false
				advanced.emit()
		return
	if bars < 0.95:
		return
	narr_alpha = minf(1.0, narr_alpha + delta * 2.6)
	narr_label.modulate.a = narr_alpha
	narr_arrow.visible = narr_alpha >= 1.0
	if _confirm():
		if narr_alpha < 1.0:
			narr_alpha = 1.0
		else:
			Sfx.play("cursor", 1.3)
			narr_out = true
			narr_arrow.visible = false


func choose(labels: Array) -> int:
	_arm()
	mode = "choice"
	choice_items = labels
	choice_idx = 0
	UiKit.clear(choice_list)
	var maxw := 80.0
	for l in labels:
		maxw = maxf(maxw, _w(str(l)))
	var w := minf(maxw + 40.0, 600.0)
	for i in labels.size():
		var row := _choice_row(str(labels[i]), i == 0)
		choice_list.add_child(row)
	choice_panel.reset_size()
	choice_panel.size = Vector2(w, labels.size() * 20 + 16)
	var y := (BOX.position.y - choice_panel.size.y - 16.0) if box_visible else (180.0 - choice_panel.size.y * 0.5)
	var x := (640.0 - w) * 0.5
	if box_visible and portrait.visible:
		x = (BOX.end.x - w - 8.0) if side == "left" else BOX.position.x + 8.0
	choice_panel.position = Vector2(roundf(x), roundf(y))
	choice_panel.visible = true
	choice_panel.modulate.a = 0.0
	create_tween().tween_property(choice_panel, "modulate:a", 1.0, 0.1)
	Sfx.play("open", 1.4)
	var idx: int = await chosen
	choice_panel.visible = false
	return idx


func _choice_row(text: String, selected: bool) -> PanelContainer:
	var row := UiKit.list_row(selected)
	row.custom_minimum_size = Vector2(0, 20)
	var h := UiKit.hbox(4)
	var cur := UiKit.label("▶" if selected else " ", UiKit.FONT_SIZE, UiKit.GOLD)
	cur.custom_minimum_size = Vector2(14, 0)
	h.add_child(cur)
	h.add_child(UiKit.label(text, UiKit.FONT_SIZE, UiKit.GOLD if selected else UiKit.TEXT))
	row.add_child(h)
	return row


func _update_choice() -> void:
	if not _can_input():
		return
	var d := 0
	if Input.is_action_just_pressed("move_down"):
		d = 1
	elif Input.is_action_just_pressed("move_up"):
		d = -1
	if d != 0 and choice_items.size() > 1:
		choice_idx = posmod(choice_idx + d, choice_items.size())
		Sfx.play("cursor")
		for i in choice_list.get_child_count():
			var old := choice_list.get_child(i)
			var nr := _choice_row(str(choice_items[i]), i == choice_idx)
			choice_list.remove_child(old)
			old.queue_free()
			choice_list.add_child(nr)
			choice_list.move_child(nr, i)
	if Input.is_action_just_pressed("confirm") or _click:
		Sfx.play("confirm")
		mode = ""
		chosen.emit(choice_idx)


func title_card(text: String, hold: float = 2.0) -> void:
	hide_box()
	card_label.text = text
	card.visible = true
	card.color.a = 0.0
	card_label.modulate.a = 0.0
	var tw := create_tween()
	tw.tween_property(card, "color:a", 0.92, 0.5)
	tw.tween_property(card_label, "modulate:a", 1.0, 0.5)
	await tw.finished
	Sfx.play("levelup", 0.8)
	await get_tree().create_timer(hold, false).timeout
	var tw2 := create_tween()
	tw2.tween_property(card_label, "modulate:a", 0.0, 0.4)
	tw2.tween_property(card, "color:a", 0.0, 0.5)
	await tw2.finished
	card.visible = false


func show_crowd(chars: Array, expr: String = "happy") -> void:
	hide_crowd(true)
	var n := chars.size()
	if n == 0:
		return
	var sz := 100.0
	var gap := 8.0
	var rows := 1 if n <= 5 else 2
	var per_row := ceili(float(n) / rows)
	var y0 := 20.0 if rows == 2 else 72.0
	for i in n:
		var row := floori(float(i) / per_row)
		var col := i % per_row
		var in_row := mini(per_row, n - row * per_row)
		var total_w := in_row * sz + (in_row - 1) * gap
		var x0 := (640.0 - total_w) * 0.5
		var pv := PortraitView.new(sz)
		pv.set_character(str(chars[i]), expr)
		pv.bounce = true
		pv.bounce_phase = i * 0.7
		pv.position = Vector2(roundf(x0 + col * (sz + gap)), y0 + row * (sz + gap))
		pv.modulate.a = 0.0
		crowd.add_child(pv)
		crowd_views.append(pv)
		var tw := create_tween()
		tw.tween_interval(i * 0.06)
		tw.tween_property(pv, "modulate:a", 1.0, 0.2)
	for k in 60:
		confetti.append(_confetto(true))
	Sfx.play("victory")


func _confetto(initial: bool) -> Dictionary:
	var cols := [UiKit.GOLD, Color("#5fe3a1"), Color("#a67cff"), Color("#ff7a8a"), Color("#8ff0e0")]
	return {"p": Vector2(randf() * 640.0, randf() * 360.0 if initial else -6.0), "v": Vector2(randf_range(-14, 14), randf_range(30, 70)), "c": cols[randi() % cols.size()], "ph": randf() * TAU}


func hide_crowd(instant: bool = false) -> void:
	confetti.clear()
	for pv: PortraitView in crowd_views:
		if is_instance_valid(pv):
			if instant:
				pv.queue_free()
			else:
				var tw := pv.create_tween()
				tw.tween_property(pv, "modulate:a", 0.0, 0.25)
				tw.tween_callback(pv.queue_free)
	crowd_views.clear()
	crowd.queue_redraw()


func _update_crowd(delta: float) -> void:
	if confetti.is_empty():
		return
	for i in confetti.size():
		var c: Dictionary = confetti[i]
		c["ph"] += delta * 6.0
		c["p"] += Vector2(c["v"].x + sin(c["ph"]) * 10.0, c["v"].y) * delta
		if c["p"].y > 366.0:
			confetti[i] = _confetto(false)
	crowd.queue_redraw()


func _draw_confetti() -> void:
	for c in confetti:
		var w := 2.0 if sin(c["ph"]) > 0.0 else 1.0
		crowd.draw_rect(Rect2((c["p"] as Vector2).round(), Vector2(w, 2)), c["c"])


func close() -> void:
	mode = ""
	bars_target = 0.0
	hide_crowd()
	if box_visible or portrait.visible:
		await hide_box()
	if bars > 0.0 and is_inside_tree():
		while bars > 0.0 and is_inside_tree():
			await get_tree().process_frame
	if is_inside_tree() and get_parent() == Game.overlay_layer:
		Game.pop_overlay(self)


class BoxFrame extends Control:
	func _init() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _draw() -> void:
		var r := Rect2(Vector2.ZERO, size)
		draw_rect(r.grow(1), UiKit.OUTLINE)
		draw_rect(r, Color(UiKit.NAVY.r, UiKit.NAVY.g, UiKit.NAVY.b, 0.96))
		draw_rect(Rect2(1, 1, size.x - 2, 1), Color(1, 1, 1, 0.06))
		draw_rect(r, UiKit.GOLD, false, 1.0)
		draw_rect(r.grow(-3), Color(UiKit.GOLD_DIM.r, UiKit.GOLD_DIM.g, UiKit.GOLD_DIM.b, 0.55), false, 1.0)
		for c in [Vector2(-1, -1), Vector2(size.x - 3, -1), Vector2(-1, size.y - 3), Vector2(size.x - 3, size.y - 3)]:
			draw_rect(Rect2(c, Vector2(4, 4)), UiKit.GOLD)


class ArrowMark extends Control:
	var t := 0.0

	func _init() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		size = Vector2(8, 8)

	func _process(delta: float) -> void:
		t += delta
		if visible:
			queue_redraw()

	func _draw() -> void:
		var y := roundf(absf(sin(t * 5.0)) * 2.0)
		var pts := PackedVector2Array([Vector2(0, y), Vector2(8, y), Vector2(4, y + 5)])
		draw_colored_polygon(PackedVector2Array([Vector2(-1, y - 1), Vector2(9, y - 1), Vector2(4, y + 6)]), UiKit.OUTLINE)
		draw_colored_polygon(pts, UiKit.GOLD)


class NarrBand extends Control:
	var strength := 0.0
	var lines := 1

	func set_lines(n: int) -> void:
		lines = maxi(1, n)
		queue_redraw()

	func _draw() -> void:
		if strength <= 0.01:
			return
		var h := float(lines) * 20.0 + 28.0
		var cy := 180.0
		var top := cy - h * 0.5
		var bot := cy + h * 0.5
		var fade := 24.0
		var a := 0.72 * strength
		var c := Color(0.0, 0.0, 0.02, a)
		var z := Color(0.0, 0.0, 0.02, 0.0)
		draw_rect(Rect2(0, top, 640, h), c)
		draw_polygon(PackedVector2Array([Vector2(0, top - fade), Vector2(640, top - fade), Vector2(640, top), Vector2(0, top)]), PackedColorArray([z, z, c, c]))
		draw_polygon(PackedVector2Array([Vector2(0, bot), Vector2(640, bot), Vector2(640, bot + fade), Vector2(0, bot + fade)]), PackedColorArray([c, c, z, z]))
		var g := Color(0.95, 0.8, 0.45, 0.35 * strength)
		draw_line(Vector2(120, top + 3), Vector2(520, top + 3), g, 1.0)
		draw_line(Vector2(120, bot - 3), Vector2(520, bot - 3), g, 1.0)
