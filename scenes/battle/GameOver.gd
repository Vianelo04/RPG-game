extends Control

var options: Array = []
var index := 0
var rows: Array = []
var ready_input := false
var latest_slot := -1
var t := 0.0
var embers: Array = []
var hero_tr: TextureRect
var title_l: Label


func setup(_params: Dictionary) -> void:
	pass


func _ready() -> void:
	UiKit.full_rect(self)
	theme = UiKit.make_theme()
	latest_slot = Save.latest()
	if Game.can_retry():
		options.append({"id": "retry", "text": I18n.t("gameover_retry")})
	if latest_slot >= 0:
		options.append({"id": "load", "text": I18n.t("gameover_load")})
	options.append({"id": "title", "text": I18n.t("gameover_title_screen")})
	for i in 70:
		embers.append({"p": Vector2(randf() * 640.0, randf() * 360.0), "v": randf_range(6.0, 18.0), "s": randf_range(0.5, 2.0), "ph": randf() * TAU})
	var hero_id := str(Game.state.get("hero", "aren")) if not Game.state.is_empty() else "aren"
	var tex := Art.portrait(hero_id)
	if tex:
		hero_tr = TextureRect.new()
		hero_tr.texture = tex
		hero_tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		hero_tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		hero_tr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR if Art.has_hd_portrait(hero_id) else CanvasItem.TEXTURE_FILTER_NEAREST
		hero_tr.size = Vector2(176, 176)
		hero_tr.position = Vector2(232, 40)
		hero_tr.modulate = Color(0.42, 0.4, 0.55, 0.0)
		hero_tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(hero_tr)
		var g := Gradient.new()
		g.set_color(0, Color(0.024, 0.016, 0.047, 0.0))
		g.set_color(1, Color(0.024, 0.016, 0.047, 1.0))
		var gt := GradientTexture2D.new()
		gt.gradient = g
		gt.fill_from = Vector2(0.5, 0.35)
		gt.fill_to = Vector2(0.5, 1.0)
		gt.width = 16
		gt.height = 64
		var fade := TextureRect.new()
		fade.texture = gt
		fade.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		fade.stretch_mode = TextureRect.STRETCH_SCALE
		fade.position = hero_tr.position + Vector2(-8, 0)
		fade.size = hero_tr.size + Vector2(16, 2)
		fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(fade)
		var gr := Gradient.new()
		gr.set_color(0, Color(0.024, 0.016, 0.047, 0.0))
		gr.set_color(1, Color(0.024, 0.016, 0.047, 1.0))
		var gtr := GradientTexture2D.new()
		gtr.gradient = gr
		gtr.fill = GradientTexture2D.FILL_RADIAL
		gtr.fill_from = Vector2(0.5, 0.5)
		gtr.fill_to = Vector2(1.0, 0.5)
		gtr.width = 64
		gtr.height = 64
		var vig := TextureRect.new()
		vig.texture = gtr
		vig.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		vig.stretch_mode = TextureRect.STRETCH_SCALE
		vig.position = hero_tr.position - Vector2(2, 2)
		vig.size = hero_tr.size + Vector2(4, 4)
		vig.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(vig)
	title_l = UiKit.label(I18n.t("gameover_title"), UiKit.FONT_SIZE_BIG, Color("#ff6b6b"), true)
	title_l.add_theme_constant_override("outline_size", 6)
	title_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_l.size = Vector2(640, 40)
	title_l.position = Vector2(0, 196)
	title_l.modulate.a = 0.0
	add_child(title_l)
	var sub := UiKit.label(I18n.t("gameover_retry_hint") if Game.can_retry() else I18n.t("gameover_text"), UiKit.FONT_SIZE, UiKit.TEXT_DIM, true)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.size = Vector2(640, 20)
	sub.position = Vector2(0, 236)
	sub.modulate.a = 0.0
	add_child(sub)
	var h := 12 + options.size() * 22
	var p := UiKit.panel_at(Rect2(208, 266, 224, h), 0.95)
	p.modulate.a = 0.0
	add_child(p)
	var v := UiKit.vbox(2)
	p.add_child(v)
	for o in options:
		var r := UiKit.text_row(str(o["text"]), false)
		v.add_child(r)
		rows.append(r)
	_draw_rows()
	Music.play("sad")
	var tw := create_tween()
	if hero_tr:
		tw.tween_property(hero_tr, "modulate:a", 0.9, 1.2)
	tw.tween_property(title_l, "modulate:a", 1.0, 0.6)
	tw.parallel().tween_property(title_l, "position:y", 192.0, 0.6).from(204.0)
	tw.tween_property(sub, "modulate:a", 1.0, 0.5)
	tw.tween_property(p, "modulate:a", 1.0, 0.3)
	tw.tween_callback(func(): ready_input = true)


func _draw_rows() -> void:
	for i in rows.size():
		var r: PanelContainer = rows[i]
		var sel := i == index
		var empty := StyleBoxEmpty.new()
		empty.content_margin_left = 6
		empty.content_margin_right = 4
		r.add_theme_stylebox_override("panel", UiKit.select_style() if sel else empty)
		var l: Label = r.get_child(0)
		l.text = ("▸ " if sel else "  ") + str(options[i]["text"])
		l.add_theme_color_override("font_color", UiKit.GOLD if sel else UiKit.TEXT)


func _process(delta: float) -> void:
	t += delta
	for e in embers:
		e["p"].y -= float(e["v"]) * delta
		e["p"].x += sin(t * 0.8 + float(e["ph"])) * 6.0 * delta
		if e["p"].y < -4.0:
			e["p"] = Vector2(randf() * 640.0, 364.0)
	queue_redraw()


func _draw() -> void:
	draw_rect(Rect2(0, 0, 640, 360), Color("#06040c"))
	for i in 12:
		var a := 0.05 * float(12 - i) / 12.0
		draw_rect(Rect2(0, 360 - (i + 1) * 12, 640, 12), Color(0.55, 0.12, 0.1, a))
	for e in embers:
		var s := float(e["s"])
		var fl := 0.5 + 0.5 * sin(t * 3.0 + float(e["ph"]))
		var c := Color("#ff8a4a").lerp(Color("#5a5a6a"), clampf(1.0 - float(e["p"].y) / 360.0, 0.0, 1.0))
		c.a = 0.35 + 0.45 * fl
		draw_rect(Rect2(Vector2(e["p"]).round(), Vector2(ceilf(s), ceilf(s))), c)


func _unhandled_input(event: InputEvent) -> void:
	if not ready_input or Game.transitioning:
		return
	if event.is_action_pressed("move_up"):
		index = posmod(index - 1, options.size())
		Sfx.play("cursor")
		_draw_rows()
	elif event.is_action_pressed("move_down"):
		index = posmod(index + 1, options.size())
		Sfx.play("cursor")
		_draw_rows()
	elif event.is_action_pressed("confirm"):
		choose(index)
	else:
		return
	get_viewport().set_input_as_handled()


func choose(i: int) -> void:
	if not ready_input:
		return
	ready_input = false
	var id := str(options[clampi(i, 0, options.size() - 1)]["id"])
	Sfx.play("confirm")
	if id == "retry" and Game.can_retry():
		Game.retry_battle()
		return
	if id == "load" and latest_slot >= 0 and Save.load(latest_slot):
		Game.goto(Game.WORLD_SCENE)
		return
	Game.to_title()
