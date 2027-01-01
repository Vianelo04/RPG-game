class_name UiKit
extends RefCounted

const GRID := 8
const FONT_SIZE := 16
const FONT_SIZE_BIG := 32
const FONT_PATH := "res://fonts/unifont.otf"

const NAVY := Color("#16203d")
const NAVY_DARK := Color("#0b1026")
const NAVY_LIGHT := Color("#24315a")
const GOLD := Color("#d8b25a")
const GOLD_DIM := Color("#8a7038")
const TEXT := Color("#eef0f6")
const TEXT_DIM := Color("#98a0b8")
const TEXT_DISABLED := Color("#5c6480")
const SELECT := Color("#2f4380")
const HP := Color("#e0484e")
const HP_BACK := Color("#4a1418")
const MP := Color("#4a8cf0")
const MP_BACK := Color("#142a52")
const SP := Color("#4ccf6a")
const SP_BACK := Color("#133a1e")
const XP := Color("#f0c43c")
const XP_BACK := Color("#3e3210")
const GOOD := Color("#7be38a")
const BAD := Color("#ff6b6b")
const OUTLINE := Color("#05070f")

const STAT_COLORS := {"hp": HP, "mp": MP, "sp": SP, "atk": Color("#ff9a5a"), "mag": Color("#c08cff"), "def": Color("#e0c060"), "res": Color("#62d6e8"), "spd": Color("#9ce86a"), "crit": Color("#ffd24a")}

static var _font: Font
static var _theme: Theme


static func font() -> Font:
	if _font != null:
		return _font
	if ResourceLoader.exists(FONT_PATH):
		var f = load(FONT_PATH)
		if f is FontFile:
			f.antialiasing = TextServer.FONT_ANTIALIASING_NONE
			f.hinting = TextServer.HINTING_NONE
			f.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_DISABLED
			f.generate_mipmaps = false
			f.multichannel_signed_distance_field = false
			f.force_autohinter = false
			_font = f
	if _font == null:
		_font = ThemeDB.fallback_font
	return _font


static func release() -> void:
	_font = null
	_theme = null


static func panel_style(alpha: float = 0.96, border: Color = GOLD, bg: Color = NAVY) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color(bg.r, bg.g, bg.b, alpha)
	s.border_color = border
	s.set_border_width_all(1)
	s.set_corner_radius_all(2)
	s.anti_aliasing = false
	s.set_content_margin_all(GRID)
	s.shadow_color = Color(0, 0, 0, 0.35)
	s.shadow_size = 0
	s.shadow_offset = Vector2(2, 2)
	return s


static func flat_style(bg: Color, margin: int = 4) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.anti_aliasing = false
	s.set_content_margin_all(margin)
	return s


static func select_style() -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = SELECT
	s.border_color = GOLD_DIM
	s.border_width_left = 2
	s.anti_aliasing = false
	s.content_margin_left = 6
	s.content_margin_right = 4
	s.content_margin_top = 0
	s.content_margin_bottom = 0
	return s


static func make_theme() -> Theme:
	if _theme != null:
		return _theme
	var t := Theme.new()
	t.default_font = font()
	t.default_font_size = FONT_SIZE
	t.set_color("font_color", "Label", TEXT)
	t.set_color("font_outline_color", "Label", OUTLINE)
	t.set_constant("line_spacing", "Label", 0)
	t.set_stylebox("panel", "PanelContainer", panel_style())
	t.set_stylebox("panel", "Panel", panel_style())
	t.set_color("default_color", "RichTextLabel", TEXT)
	t.set_constant("line_separation", "RichTextLabel", 0)
	t.set_stylebox("normal", "RichTextLabel", StyleBoxEmpty.new())
	var bn := flat_style(NAVY_LIGHT, 4)
	var bh := flat_style(SELECT, 4)
	bh.border_color = GOLD
	bh.set_border_width_all(1)
	t.set_stylebox("normal", "Button", bn)
	t.set_stylebox("hover", "Button", bh)
	t.set_stylebox("pressed", "Button", bh)
	t.set_stylebox("focus", "Button", bh)
	t.set_stylebox("disabled", "Button", flat_style(NAVY_DARK, 4))
	t.set_color("font_color", "Button", TEXT)
	t.set_color("font_hover_color", "Button", GOLD)
	t.set_color("font_focus_color", "Button", GOLD)
	t.set_color("font_pressed_color", "Button", GOLD)
	t.set_color("font_disabled_color", "Button", TEXT_DISABLED)
	var le := flat_style(NAVY_DARK, 4)
	le.border_color = GOLD_DIM
	le.set_border_width_all(1)
	t.set_stylebox("normal", "LineEdit", le)
	t.set_stylebox("focus", "LineEdit", le)
	t.set_color("font_color", "LineEdit", TEXT)
	t.set_color("caret_color", "LineEdit", GOLD)
	t.set_stylebox("background", "ProgressBar", flat_style(NAVY_DARK, 0))
	t.set_stylebox("fill", "ProgressBar", flat_style(HP, 0))
	t.set_constant("separation", "VBoxContainer", 0)
	t.set_constant("separation", "HBoxContainer", GRID)
	t.set_constant("h_separation", "GridContainer", GRID)
	t.set_constant("v_separation", "GridContainer", 0)
	t.set_stylebox("panel", "TooltipPanel", panel_style())
	t.set_color("font_color", "TooltipLabel", TEXT)
	_theme = t
	return t


static func apply_theme(target: Node) -> void:
	var th := make_theme()
	if target is Window:
		target.theme = th
	elif target is Control:
		target.theme = th


static func label(text: String, size: int = FONT_SIZE, color: Color = TEXT, outline: bool = false) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_override("font", font())
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	if outline:
		l.add_theme_color_override("font_outline_color", OUTLINE)
		l.add_theme_constant_override("outline_size", 2)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


static func rich(bbcode: String = "", size: int = FONT_SIZE) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = true
	r.scroll_active = false
	r.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	r.add_theme_font_override("normal_font", font())
	r.add_theme_font_size_override("normal_font_size", size)
	r.add_theme_color_override("default_color", TEXT)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.text = bbcode
	return r


static func panel(min_size: Vector2 = Vector2.ZERO, alpha: float = 0.96) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", panel_style(alpha))
	p.custom_minimum_size = min_size
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame_deco(p, GOLD, alpha)
	return p


static func frame_deco(c: Control, border: Color = GOLD, alpha: float = 0.96) -> void:
	c.draw.connect(func() -> void:
		var r := Rect2(Vector2.ZERO, c.size)
		if r.size.x < 12 or r.size.y < 12:
			return
		var a := clampf(alpha, 0.0, 1.0)
		c.draw_rect(Rect2(r.position - Vector2(1, 1), r.size + Vector2(2, 2)), Color(OUTLINE.r, OUTLINE.g, OUTLINE.b, 0.9 * a), false, 1.0)
		c.draw_rect(Rect2(1, 1, r.size.x - 2, floorf(r.size.y * 0.45)), Color(1, 1, 1, 0.035 * a))
		c.draw_line(Vector2(2, 1.5), Vector2(r.size.x - 2, 1.5), Color(0.55, 0.65, 0.95, 0.28 * a), 1.0)
		c.draw_line(Vector2(1.5, 2), Vector2(1.5, r.size.y - 2), Color(0.55, 0.65, 0.95, 0.16 * a), 1.0)
		c.draw_line(Vector2(2, r.size.y - 1.5), Vector2(r.size.x - 2, r.size.y - 1.5), Color(0, 0, 0, 0.35 * a), 1.0)
		c.draw_line(Vector2(r.size.x - 1.5, 2), Vector2(r.size.x - 1.5, r.size.y - 2), Color(0, 0, 0, 0.3 * a), 1.0)
		var hi := border.lightened(0.35)
		for q in [Vector2(0, 0), Vector2(r.size.x - 1, 0), Vector2(0, r.size.y - 1), Vector2(r.size.x - 1, r.size.y - 1)]:
			var o: Vector2 = q.round()
			c.draw_rect(Rect2(o + Vector2(-1, 0), Vector2(3, 1)), Color(border.r, border.g, border.b, a))
			c.draw_rect(Rect2(o + Vector2(0, -1), Vector2(1, 3)), Color(border.r, border.g, border.b, a))
			c.draw_rect(Rect2(o, Vector2(1, 1)), Color(hi.r, hi.g, hi.b, a))
	)


static func panel_at(rect: Rect2, alpha: float = 0.96) -> PanelContainer:
	var p := panel(Vector2.ZERO, alpha)
	p.position = rect.position
	p.size = rect.size
	p.custom_minimum_size = rect.size
	return p


static func vbox(sep: int = 0) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", sep)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return v


static func hbox(sep: int = GRID) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", sep)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return h


static func spacer(h: int = GRID, w: int = 0) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(w, h)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


static func separator(width: float = 0.0, color: Color = GOLD_DIM) -> ColorRect:
	var r := ColorRect.new()
	r.color = color
	r.custom_minimum_size = Vector2(width, 1)
	r.size_flags_horizontal = Control.SIZE_EXPAND_FILL if width <= 0.0 else Control.SIZE_SHRINK_BEGIN
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r


static func bar_colors(kind: String) -> Array:
	match kind:
		"hp":
			return [HP, HP_BACK]
		"mp":
			return [MP, MP_BACK]
		"sp":
			return [SP, SP_BACK]
		"xp":
			return [XP, XP_BACK]
	return [GOLD, NAVY_DARK]


static func bar(kind: String, value: float, max_value: float, width: int = 64, height: int = 4) -> Bar:
	var b := Bar.new()
	var cols := bar_colors(kind)
	b.fill = cols[0]
	b.back = cols[1]
	b.custom_minimum_size = Vector2(width, height)
	b.size = Vector2(width, height)
	b.set_values(value, max_value)
	return b


static func stat_bar(kind: String, value: int, max_value: int, width: int = 96) -> VBoxContainer:
	var v := vbox(0)
	var row := hbox(4)
	var name_l := label(I18n.t("stat_%s_abbr" % kind) if I18n.has("stat_%s_abbr" % kind) else kind.to_upper(), FONT_SIZE, bar_colors(kind)[0])
	row.add_child(name_l)
	var val := label("%d/%d" % [value, max_value], FONT_SIZE, TEXT)
	val.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	val.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	row.add_child(val)
	v.add_child(row)
	v.add_child(bar(kind, value, max_value, width, 4))
	v.custom_minimum_size.x = width
	return v


static func tier_color(tier: String) -> Color:
	return Db.tier_color(tier)


static func stat_color(stat: String) -> Color:
	return STAT_COLORS.get(stat, TEXT)


static func portrait_frame(tex: Texture2D, size: int = 64, border: Color = GOLD) -> PanelContainer:
	var p := PanelContainer.new()
	var s := StyleBoxFlat.new()
	s.bg_color = NAVY_DARK
	s.border_color = border
	s.set_border_width_all(1)
	s.anti_aliasing = false
	s.set_content_margin_all(1)
	p.add_theme_stylebox_override("panel", s)
	p.custom_minimum_size = Vector2(size + 2, size + 2)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if tex != null and tex.get_width() < 200:
		var bg := TextureRect.new()
		bg.texture = Art.portrait_bg()
		bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		bg.stretch_mode = TextureRect.STRETCH_SCALE
		bg.custom_minimum_size = Vector2(size, size)
		bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
		p.add_child(bg)
	var tr := TextureRect.new()
	tr.name = "Portrait"
	tr.texture = tex
	tr.custom_minimum_size = Vector2(size, size)
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(tr)
	return p


static func portrait_of(char_id: String, size: int = 64, expr: String = "neutral") -> PanelContainer:
	var tex: Texture2D = null
	if Art.has_method("portrait"):
		tex = Art.portrait(char_id, expr)
	return portrait_frame(tex, size, Db.char_color(char_id) if char_id != "" else GOLD)


static func icon_rect(name: String, size: int = 16) -> TextureRect:
	var tr := TextureRect.new()
	if Art.has_method("icon"):
		tr.texture = Art.icon(name)
	tr.custom_minimum_size = Vector2(size, size)
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return tr


static func item_row(item_id: String, count: int = -1, selected: bool = false, enabled: bool = true) -> PanelContainer:
	var it: Dictionary = Db.items.get(item_id, {})
	var row := list_row(selected)
	var h := hbox(6)
	h.add_child(icon_rect(str(it.get("icon", "potion")), 16))
	var nm := label(Db.item_name(item_id), FONT_SIZE, tier_color(str(it.get("tier", "common"))) if enabled else TEXT_DISABLED)
	nm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	nm.clip_text = true
	h.add_child(nm)
	if count >= 0:
		h.add_child(label("x%d" % count, FONT_SIZE, TEXT_DIM))
	row.add_child(h)
	return row


static func list_row(selected: bool = false) -> PanelContainer:
	var p := PanelContainer.new()
	if selected:
		p.add_theme_stylebox_override("panel", select_style())
	else:
		var s := StyleBoxEmpty.new()
		s.content_margin_left = 6
		s.content_margin_right = 4
		p.add_theme_stylebox_override("panel", s)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p


static func text_row(text: String, selected: bool = false, color: Color = TEXT, enabled: bool = true) -> PanelContainer:
	var row := list_row(selected)
	var l := label(text, FONT_SIZE, (GOLD if selected else color) if enabled else TEXT_DISABLED)
	l.clip_text = true
	row.add_child(l)
	return row


static func title_bar(text: String, icon_name: String = "") -> HBoxContainer:
	var h := hbox(6)
	if icon_name != "":
		h.add_child(icon_rect(icon_name, 16))
	h.add_child(label(text, FONT_SIZE, GOLD))
	return h


static func hint_bar(pairs: Array) -> HBoxContainer:
	var h := hbox(GRID * 2)
	for p in pairs:
		var row := hbox(4)
		var k := label(str(p[0]), FONT_SIZE, GOLD)
		row.add_child(k)
		row.add_child(label(str(p[1]), FONT_SIZE, TEXT_DIM))
		h.add_child(row)
	return h


static func clear(node: Node) -> void:
	for c in node.get_children():
		node.remove_child(c)
		c.queue_free()


static func full_rect(c: Control) -> void:
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.offset_left = 0
	c.offset_top = 0
	c.offset_right = 0
	c.offset_bottom = 0


static func dim(alpha: float = 0.55) -> ColorRect:
	var r := ColorRect.new()
	r.color = Color(0.02, 0.03, 0.08, alpha)
	full_rect(r)
	r.mouse_filter = Control.MOUSE_FILTER_STOP
	return r


class Bar extends Control:
	var fill := Color.RED
	var back := Color.BLACK
	var border := Color(0.02, 0.03, 0.06)
	var value := 1.0
	var max_value := 1.0
	var shown := 1.0
	var ghost := 1.0
	var digits := false
	const DG := {"0": [7, 5, 5, 5, 7], "1": [2, 6, 2, 2, 7], "2": [7, 1, 7, 4, 7], "3": [7, 1, 3, 1, 7], "4": [5, 5, 7, 1, 1], "5": [7, 4, 7, 1, 7], "6": [7, 4, 7, 5, 7], "7": [7, 1, 2, 2, 2], "8": [7, 5, 7, 5, 7], "9": [7, 5, 7, 1, 7]}

	func set_values(v: float, m: float, animate: bool = false) -> void:
		value = v
		max_value = maxf(m, 0.0001)
		if not animate:
			shown = ratio()
			ghost = shown
		queue_redraw()

	func ratio() -> float:
		return clampf(value / max_value, 0.0, 1.0)

	func _process(delta: float) -> void:
		var r := ratio()
		if absf(shown - r) > 0.001 or absf(ghost - r) > 0.001:
			shown = move_toward(shown, r, delta * 2.0)
			ghost = move_toward(ghost, r, delta * (0.6 if ghost > r else 2.0))
			queue_redraw()

	func _draw() -> void:
		var w := size.x
		var h := size.y
		draw_rect(Rect2(0, 0, w, h), border)
		draw_rect(Rect2(1, 1, w - 2, h - 2), back)
		var iw := w - 2
		if ghost > shown:
			draw_rect(Rect2(1, 1, floorf(iw * ghost), h - 2), Color(1, 1, 1, 0.55))
		var fw := floorf(iw * shown)
		if fw > 0:
			draw_rect(Rect2(1, 1, fw, h - 2), fill)
			if h >= 4:
				draw_rect(Rect2(1, 1, fw, 1), fill.lightened(0.35))
		if digits and h >= 6:
			var txt := str(int(round(value)))
			var tw := txt.length() * 4 - 1
			var x0 := w - tw - 2
			var y0 := floorf((h - 5) * 0.5)
			draw_rect(Rect2(x0 - 1, 0, tw + 2, h), Color(0.02, 0.03, 0.06, 0.85))
			for i in txt.length():
				var rows: Array = DG.get(txt[i], [])
				for yy in rows.size():
					var bits: int = rows[yy]
					for xx in 3:
						if bits & (4 >> xx):
							draw_rect(Rect2(x0 + i * 4 + xx, y0 + yy, 1, 1), Color.WHITE)
