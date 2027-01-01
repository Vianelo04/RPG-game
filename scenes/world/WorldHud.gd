class_name WorldHud
extends Control

const OBJ_W := 232.0
const BANNER_Y := 270.0

var world: Node
var gold_panel: PanelContainer
var party_strip: PartyStrip
var gold_label: Label
var obj_panel: PanelContainer
var obj_head: Label
var obj_text: Label
var obj_style: StyleBoxFlat
var obj_sep: Control
var obj_icon: Control
var obj_dest: Label
var guide_arrow: GuideArrow
var expand_t := 0.0
var expanded := false
var minimap: Minimap
var map_tag: PanelContainer
var banner: PanelContainer
var banner_name: Label
var banner_sub: Label
var banner_tw: Tween
var banner_pending: Array = []
var gold_shown := -1.0
var last_obj := ""
var pulse := 0.0
var script_mode := false
var minimap_on := true
var alpha := 1.0


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	gold_panel = PanelContainer.new()
	var gs := UiKit.panel_style(0.86)
	gs.set_content_margin_all(2)
	gs.content_margin_left = 6
	gs.content_margin_right = 8
	gold_panel.add_theme_stylebox_override("panel", gs)
	gold_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gh := UiKit.hbox(4)
	gh.add_child(UiKit.icon_rect("coin", 16))
	gold_label = UiKit.label("0", UiKit.FONT_SIZE, UiKit.GOLD)
	gh.add_child(gold_label)
	gold_panel.add_child(gh)
	add_child(gold_panel)
	obj_panel = PanelContainer.new()
	obj_style = UiKit.panel_style(0.84)
	obj_style.set_content_margin_all(6)
	obj_style.content_margin_top = 3
	obj_style.content_margin_bottom = 5
	obj_panel.add_theme_stylebox_override("panel", obj_style)
	obj_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ov := UiKit.vbox(2)
	var oh := UiKit.hbox(4)
	obj_head = UiKit.label(I18n.t("world_objective"), UiKit.FONT_SIZE, UiKit.GOLD)
	oh.add_child(obj_head)
	ov.add_child(oh)
	obj_sep = UiKit.separator(0.0, UiKit.GOLD_DIM)
	ov.add_child(obj_sep)
	var row := UiKit.hbox(4)
	obj_icon = UiKit.icon_rect("quests", 16)
	row.add_child(obj_icon)
	obj_text = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT)
	obj_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	obj_text.custom_minimum_size = Vector2(OBJ_W - 24.0, 0)
	obj_text.max_lines_visible = 1
	obj_text.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	row.add_child(obj_text)
	ov.add_child(row)
	obj_dest = UiKit.label("", UiKit.FONT_SIZE, UiKit.GOLD)
	obj_dest.visible = false
	ov.add_child(obj_dest)
	obj_panel.add_child(ov)
	add_child(obj_panel)
	obj_head.get_parent().visible = false
	obj_sep.visible = false
	guide_arrow = GuideArrow.new()
	guide_arrow.hud = self
	add_child(guide_arrow)
	party_strip = PartyStrip.new()
	add_child(party_strip)
	minimap = Minimap.new()
	minimap.world = world
	minimap.position = Vector2(640 - 8 - minimap.size.x, 360 - 8 - minimap.size.y)
	add_child(minimap)
	map_tag = PanelContainer.new()
	var ts := UiKit.flat_style(Color(UiKit.NAVY_DARK.r, UiKit.NAVY_DARK.g, UiKit.NAVY_DARK.b, 0.85), 1)
	ts.content_margin_left = 4
	ts.content_margin_right = 4
	map_tag.add_theme_stylebox_override("panel", ts)
	map_tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var th := UiKit.hbox(4)
	th.add_child(UiKit.label("M", UiKit.FONT_SIZE, UiKit.GOLD))
	th.add_child(UiKit.label(I18n.t("worldmap_short"), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	map_tag.add_child(th)
	add_child(map_tag)
	banner = PanelContainer.new()
	var bs := UiKit.panel_style(0.9)
	bs.content_margin_left = 24
	bs.content_margin_right = 24
	bs.content_margin_top = 4
	bs.content_margin_bottom = 6
	banner.add_theme_stylebox_override("panel", bs)
	banner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bv := UiKit.vbox(0)
	banner_name = UiKit.label("", UiKit.FONT_SIZE_BIG, UiKit.GOLD, true)
	banner_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	bv.add_child(banner_name)
	banner_sub = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	banner_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	bv.add_child(banner_sub)
	banner.add_child(bv)
	banner.visible = false
	add_child(banner)
	Game.gold_changed.connect(func(_g): pass)
	_layout()


func _layout() -> void:
	gold_panel.reset_size()
	gold_panel.position = Vector2(640 - 8 - gold_panel.size.x, 8)
	obj_panel.reset_size()
	obj_panel.size.x = OBJ_W
	obj_panel.position = Vector2(640 - 8 - OBJ_W, 8 + gold_panel.size.y + 4)
	map_tag.reset_size()
	map_tag.position = Vector2(minimap.position.x + minimap.size.x - map_tag.size.x, minimap.position.y - map_tag.size.y - 2)


func on_map_loaded() -> void:
	minimap.world = world
	minimap.build()
	refresh()


func refresh() -> void:
	if world == null:
		return
	var title := WorldInfo.objective_title()
	obj_head.text = title if title != "" else I18n.t("world_objective")
	var txt := WorldInfo.objective_text()
	if txt == "":
		txt = I18n.t("world_no_objective")
	var dest := WorldInfo.objective_dest()
	var dtxt := I18n.t("guide_dest", {"map": dest}) if dest != "" else ""
	if txt + dtxt != last_obj:
		if last_obj != "":
			pulse = 1.6
			expand_t = 4.5
		last_obj = txt + dtxt
		obj_text.text = txt
		obj_dest.text = dtxt
		obj_dest.visible = dtxt != ""
		_fit_obj()
		obj_panel.size.x = OBJ_W
	minimap.refresh()
	party_strip.queue_redraw()
	_layout()


func _fit_obj() -> void:
	expanded = expand_t > 0.0
	obj_head.get_parent().visible = expanded
	obj_sep.visible = expanded
	var f := UiKit.font()
	var lh := f.get_height(UiKit.FONT_SIZE) + obj_text.get_theme_constant("line_spacing")
	var tw := OBJ_W - 24.0
	var cap := 4 if expanded else 2
	var sz := f.get_multiline_string_size(obj_text.text, HORIZONTAL_ALIGNMENT_LEFT, tw, UiKit.FONT_SIZE, 4, TextServer.BREAK_MANDATORY | TextServer.BREAK_WORD_BOUND | TextServer.BREAK_ADAPTIVE)
	var lines := clampi(int(round(sz.y / maxf(lh, 1.0))), 1, cap)
	obj_text.max_lines_visible = lines
	obj_text.custom_minimum_size = Vector2(tw, lines * lh)
	obj_text.size = obj_text.custom_minimum_size
	obj_panel.reset_size()
	obj_panel.size.x = OBJ_W


func toggle_minimap() -> void:
	minimap_on = not minimap_on
	Sfx.play("cursor")


func set_script_mode(on: bool) -> void:
	script_mode = on


func show_banner(nm: String, sub: String) -> void:
	if script_mode or Game.has_overlay():
		banner_pending = [nm, sub]
		return
	banner_pending = []
	banner_name.text = nm
	banner_sub.text = sub
	banner_sub.visible = sub != ""
	banner.visible = true
	banner.reset_size()
	var x := roundf((640.0 - banner.size.x) * 0.5)
	var by := BANNER_Y
	if minimap != null and minimap_on and minimap.visible:
		var left := minimap.position.x - 8.0
		if banner.size.x <= left - 16.0:
			x = roundf((left - banner.size.x) * 0.5)
		else:
			by = minf(BANNER_Y, map_tag.position.y - banner.size.y - 6.0)
	banner.position = Vector2(x, by + 10.0)
	banner.modulate.a = 0.0
	if banner_tw and banner_tw.is_valid():
		banner_tw.kill()
	banner_tw = create_tween()
	banner_tw.tween_property(banner, "modulate:a", 1.0, 0.35)
	banner_tw.parallel().tween_property(banner, "position:y", by, 0.35).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	banner_tw.tween_interval(2.0)
	banner_tw.tween_property(banner, "modulate:a", 0.0, 0.5)
	banner_tw.tween_callback(func(): banner.visible = false)


func _process(delta: float) -> void:
	var real := delta / maxf(Engine.time_scale, 0.001)
	var want := 0.0 if (script_mode or Game.has_overlay()) else 1.0
	alpha = move_toward(alpha, want, real * 6.0)
	if want < 0.5 and banner.visible:
		if banner_tw and banner_tw.is_valid():
			banner_tw.kill()
		banner.visible = false
		if banner.modulate.a < 0.95:
			banner_pending = [banner_name.text, banner_sub.text]
	elif want > 0.5 and alpha >= 0.99 and not banner_pending.is_empty():
		var bp := banner_pending
		show_banner(str(bp[0]), str(bp[1]))
	gold_panel.modulate.a = alpha
	if expand_t > 0.0 and want > 0.5:
		expand_t -= real
		if expand_t <= 0.0:
			_fit_obj()
			_layout()
	elif expanded != (expand_t > 0.0):
		_fit_obj()
		_layout()
	var cover := 0.0
	if banner.visible and banner.get_rect().intersects(obj_panel.get_rect()):
		cover = 1.0
	obj_panel.modulate.a = alpha * (1.0 - cover)
	guide_arrow.modulate.a = alpha
	party_strip.modulate.a = alpha
	guide_arrow.visible = alpha > 0.01
	minimap.visible = minimap_on and alpha > 0.01
	minimap.modulate.a = alpha
	map_tag.visible = minimap.visible
	map_tag.modulate.a = alpha
	var g := float(Game.gold())
	if gold_shown < 0.0:
		gold_shown = g
	if absf(g - gold_shown) > 0.5:
		gold_shown = lerpf(gold_shown, g, minf(1.0, real * 8.0))
	else:
		gold_shown = g
	var gtxt := str(int(round(gold_shown)))
	if gold_label.text != gtxt:
		gold_label.text = gtxt
		gold_panel.reset_size()
		gold_panel.position = Vector2(640 - 8 - gold_panel.size.x, 8)
	if pulse > 0.0:
		pulse = maxf(0.0, pulse - real)
		var k := 0.5 + 0.5 * sin(pulse * 12.0)
		obj_style.border_color = UiKit.GOLD.lerp(Color.WHITE, k * minf(1.0, pulse))
		obj_style.bg_color = Color(UiKit.NAVY.r, UiKit.NAVY.g, UiKit.NAVY.b, 0.84).lerp(UiKit.SELECT, 0.5 * minf(1.0, pulse))
	else:
		obj_style.border_color = UiKit.GOLD
		obj_style.bg_color = Color(UiKit.NAVY.r, UiKit.NAVY.g, UiKit.NAVY.b, 0.84)


func guide_target() -> Vector2:
	if world == null or world.hero == null or minimap == null:
		return Vector2(-1, -1)
	if minimap.exit_cell.x >= 0:
		return Vector2(minimap.exit_cell) * float(WorldInfo.TS) + Vector2.ONE * WorldInfo.TS * 0.5
	if minimap.region.size != Vector2i.ZERO:
		var r := Rect2(Vector2(minimap.region.position) * float(WorldInfo.TS), Vector2(minimap.region.size) * float(WorldInfo.TS))
		var hp: Vector2 = world.hero.position
		if r.grow(WorldInfo.TS * 0.5).has_point(hp):
			return Vector2(-1, -1)
		return r.get_center()
	return Vector2(-1, -1)


func screen_of(world_px: Vector2) -> Vector2:
	return world.screen_of(world_px)


class GuideArrow extends Control:
	var hud: Node
	var t := 0.0

	func _init() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		size = Vector2(640, 360)

	func _process(delta: float) -> void:
		t += delta / maxf(Engine.time_scale, 0.001)
		queue_redraw()

	func arrow_point() -> Vector2:
		if hud == null or hud.world == null or hud.world.hero == null or hud.script_mode:
			return Vector2(-1, -1)
		var tg: Vector2 = hud.guide_target()
		if tg.x < 0:
			return Vector2(-1, -1)
		var sp: Vector2 = hud.screen_of(tg)
		var view := Rect2(Vector2(24, 24), Vector2(640 - 48, 360 - 48))
		if view.has_point(sp):
			return Vector2(-1, -1)
		return sp

	func _draw() -> void:
		var sp := arrow_point()
		if sp.x < 0 and sp.y < 0:
			return
		var center := Vector2(320, 180)
		var d := sp - center
		if d.length() < 1.0:
			return
		var box := Rect2(Vector2(20, 40), Vector2(600, 290))
		var s := INF
		if absf(d.x) > 0.001:
			s = minf(s, (box.size.x * 0.5) / absf(d.x))
		if absf(d.y) > 0.001:
			s = minf(s, (box.size.y * 0.5) / absf(d.y))
		var bob := roundf((0.5 + 0.5 * sin(t * 5.0)) * 3.0)
		var n := d.normalized()
		var p := (box.get_center() + d * minf(s, 1.0) - n * bob).round()
		var side := Vector2(-n.y, n.x)
		var tip := p + n * 8.0
		var o := PackedVector2Array([tip + n * 2.5, p - n * 6.0 + side * 9.0, p - n * 2.0, p - n * 6.0 - side * 9.0])
		var f := PackedVector2Array([tip, p - n * 4.5 + side * 6.5, p - n * 1.0, p - n * 4.5 - side * 6.5])
		draw_colored_polygon(o, UiKit.OUTLINE)
		draw_colored_polygon(f, UiKit.GOLD.lerp(Color.WHITE, 0.35 * (0.5 + 0.5 * sin(t * 5.0))))
