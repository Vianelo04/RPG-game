class_name DsKit
extends RefCounted

const WINDOW := Color("#2a56c0")
const DARK := Color("#18245a")
const DEEP := Color("#0e1638")
const GOLDEN := Color("#c8901e")
const OUT := Color("#05060f")
const CMD_COLORS := {"attack": Color("#d8443a"), "skills": Color("#9a4ad8"), "items": Color("#3aa04a"), "guard": Color("#3a78e0"), "swap": Color("#2aa8a8"), "flee": Color("#7a8498"), "fulgor": Color("#e0a020")}
const TAB_COLORS := {"group": Color("#3a78e0"), "items": Color("#3aa04a"), "missions": Color("#e07a2a"), "map": Color("#2aa8a8"), "save": Color("#9a4ad8"), "settings": Color("#7a8498")}
const ELEMENT_COLORS := {"none": Color("#c8ccd8"), "fire": Color("#ff6a2a"), "ice": Color("#6ad0ff"), "thunder": Color("#ffd83a"), "holy": Color("#ffe58a"), "dark": Color("#b07aff"), "wind": Color("#6ae8a0"), "poison": Color("#9ae04a")}
const TYPE_COLORS := {"physical": Color("#d8443a"), "magical": Color("#7a5ae0"), "heal": Color("#3ab868"), "buff": Color("#e08a2a"), "debuff": Color("#8a4ab8")}

static var _pals: Dictionary = {}


static func pal(base: Color) -> Dictionary:
	var key := base.to_html()
	if _pals.has(key):
		return _pals[key]
	var p := {
		"out": OUT,
		"hi": base.lerp(Color.WHITE, 0.78),
		"mid": base.lerp(Color.WHITE, 0.3),
		"low": base.darkened(0.35),
		"line": base.darkened(0.72),
		"top": base.lerp(Color.WHITE, 0.06),
		"bot": base.darkened(0.5),
		"gloss": base.lerp(Color.WHITE, 0.32),
	}
	_pals[key] = p
	return p


static func draw_window(ci: CanvasItem, r: Rect2, base: Color, alpha: float = 1.0, stripes: bool = true) -> void:
	var p := pal(base)
	var x := floorf(r.position.x)
	var y := floorf(r.position.y)
	var w := floorf(r.size.x)
	var h := floorf(r.size.y)
	if w < 10.0 or h < 10.0:
		return
	var a := alpha
	var c_out: Color = p["out"]
	c_out.a = a
	ci.draw_rect(Rect2(x + 2, y, w - 4, 1), c_out)
	ci.draw_rect(Rect2(x + 2, y + h - 1, w - 4, 1), c_out)
	ci.draw_rect(Rect2(x, y + 2, 1, h - 4), c_out)
	ci.draw_rect(Rect2(x + w - 1, y + 2, 1, h - 4), c_out)
	for q in [Vector2(x + 1, y + 1), Vector2(x + w - 2, y + 1), Vector2(x + 1, y + h - 2), Vector2(x + w - 2, y + h - 2)]:
		ci.draw_rect(Rect2(q, Vector2.ONE), c_out)
	var hi: Color = p["hi"]
	var mid: Color = p["mid"]
	var low: Color = p["low"]
	var line: Color = p["line"]
	hi.a = a
	mid.a = a
	low.a = a
	line.a = a
	ci.draw_rect(Rect2(x + 2, y + 1, w - 4, 1), hi)
	ci.draw_rect(Rect2(x + 1, y + 2, 1, h - 4), hi)
	ci.draw_rect(Rect2(x + 2, y + h - 2, w - 4, 1), mid)
	ci.draw_rect(Rect2(x + w - 2, y + 2, 1, h - 4), mid)
	ci.draw_rect(Rect2(x + 2, y + 2, w - 4, 1), mid)
	ci.draw_rect(Rect2(x + 2, y + 3, 1, h - 5), mid)
	ci.draw_rect(Rect2(x + 3, y + h - 3, w - 5, 1), low)
	ci.draw_rect(Rect2(x + w - 3, y + 3, 1, h - 6), low)
	ci.draw_rect(Rect2(x + 3, y + 3, w - 6, 1), line)
	ci.draw_rect(Rect2(x + 3, y + 4, 1, h - 7), line)
	ci.draw_rect(Rect2(x + 4, y + h - 4, w - 7, 1), line)
	ci.draw_rect(Rect2(x + w - 4, y + 4, 1, h - 8), line)
	var fx := x + 4
	var fy := y + 4
	var fw := w - 8
	var fh := h - 8
	var top: Color = p["top"]
	var bot: Color = p["bot"]
	var step := 2.0
	var yy := 0.0
	while yy < fh:
		var t := yy / maxf(1.0, fh - 1.0)
		var c := top.lerp(bot, t)
		c.a = a
		ci.draw_rect(Rect2(fx, fy + yy, fw, minf(step, fh - yy)), c)
		yy += step
	var gl: Color = p["gloss"]
	gl.a = 0.55 * a
	ci.draw_rect(Rect2(fx, fy, fw, 1), gl)
	if stripes and fh > 8:
		var sc := Color(1, 1, 1, 0.035 * a)
		var k := 3.0
		while k < fh:
			ci.draw_rect(Rect2(fx, fy + k, fw, 1), sc)
			k += 4.0
	ci.draw_rect(Rect2(x + 4, y + 4, 2, 1), Color(hi.r, hi.g, hi.b, 0.6 * a))
	ci.draw_rect(Rect2(x + 4, y + 5, 1, 1), Color(hi.r, hi.g, hi.b, 0.6 * a))


static func deco(c: Control, base: Color, alpha: float = 1.0, stripes: bool = true) -> void:
	c.draw.connect(func() -> void: draw_window(c, Rect2(Vector2.ZERO, c.size), base, alpha, stripes))


static func window(min_size: Vector2 = Vector2.ZERO, base: Color = WINDOW, margin: int = 8, alpha: float = 1.0) -> PanelContainer:
	var p := PanelContainer.new()
	var s := StyleBoxEmpty.new()
	s.set_content_margin_all(margin)
	p.add_theme_stylebox_override("panel", s)
	p.custom_minimum_size = min_size
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	deco(p, base, alpha)
	return p


static func window_at(rect: Rect2, base: Color = WINDOW, margin: int = 8, alpha: float = 1.0) -> PanelContainer:
	var p := window(Vector2.ZERO, base, margin, alpha)
	p.position = rect.position
	p.size = rect.size
	p.custom_minimum_size = rect.size
	return p


static func panel_rect(rect: Rect2, base: Color = WINDOW, alpha: float = 1.0) -> Control:
	var c := Control.new()
	c.position = rect.position
	c.size = rect.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	deco(c, base, alpha)
	return c


static func draw_chip(ci: CanvasItem, r: Rect2, base: Color, sel: bool = false, enabled: bool = true, pulse: float = 0.0) -> void:
	var x := floorf(r.position.x)
	var y := floorf(r.position.y)
	var w := floorf(r.size.x)
	var h := floorf(r.size.y)
	var b := base
	if not enabled:
		b = base.lerp(Color("#4a5064"), 0.78)
	elif sel:
		b = base.lerp(Color.WHITE, 0.12 + 0.12 * pulse)
	var top := b.lerp(Color.WHITE, 0.28)
	var bot := b.darkened(0.32)
	ci.draw_rect(Rect2(x + 1, y, w - 2, h), OUT)
	ci.draw_rect(Rect2(x, y + 1, w, h - 2), OUT)
	var yy := 0.0
	var ih := h - 2
	while yy < ih:
		var t := yy / maxf(1.0, ih - 1.0)
		ci.draw_rect(Rect2(x + 1, y + 1 + yy, w - 2, minf(2.0, ih - yy)), top.lerp(bot, t))
		yy += 2.0
	ci.draw_rect(Rect2(x + 2, y + 1, w - 4, 1), Color(1, 1, 1, 0.55 if enabled else 0.2))
	ci.draw_rect(Rect2(x + 1, y + h - 2, w - 2, 1), b.darkened(0.55))
	if sel and enabled:
		var wc := Color(1, 1, 1, 0.75 + 0.25 * pulse)
		ci.draw_rect(Rect2(x + 1, y, w - 2, 1), wc)
		ci.draw_rect(Rect2(x + 1, y + h - 1, w - 2, 1), wc)
		ci.draw_rect(Rect2(x, y + 1, 1, h - 2), wc)
		ci.draw_rect(Rect2(x + w - 1, y + 1, 1, h - 2), wc)


static func draw_select(ci: CanvasItem, r: Rect2, pulse: float = 0.0, focused: bool = true) -> void:
	var x := floorf(r.position.x)
	var y := floorf(r.position.y)
	var w := floorf(r.size.x)
	var h := floorf(r.size.y)
	var top := Color("#3a6ad0") if focused else Color("#2a3a6a")
	var bot := Color("#1a3482") if focused else Color("#1a2448")
	ci.draw_rect(Rect2(x + 1, y, w - 2, h), OUT)
	ci.draw_rect(Rect2(x, y + 1, w, h - 2), OUT)
	var yy := 0.0
	var ih := h - 2.0
	while yy < ih:
		ci.draw_rect(Rect2(x + 1, y + 1 + yy, w - 2, minf(2.0, ih - yy)), top.lerp(bot, yy / maxf(1.0, ih - 1.0)))
		yy += 2.0
	if focused:
		var wc := Color("#a8d0ff").lerp(Color.WHITE, pulse)
		ci.draw_rect(Rect2(x + 1, y, w - 2, 1), wc)
		ci.draw_rect(Rect2(x + 1, y + h - 1, w - 2, 1), wc.darkened(0.25))
		ci.draw_rect(Rect2(x, y + 1, 1, h - 2), wc)
		ci.draw_rect(Rect2(x + w - 1, y + 1, 1, h - 2), wc.darkened(0.25))
		ci.draw_rect(Rect2(x + 2, y + 1, w - 4, 1), Color(1, 1, 1, 0.25))


static func draw_ribbon(ci: CanvasItem, r: Rect2, base: Color, notch: bool = true) -> void:
	var x := floorf(r.position.x)
	var y := floorf(r.position.y)
	var w := floorf(r.size.x)
	var h := floorf(r.size.y)
	var top := base.lerp(Color.WHITE, 0.3)
	var bot := base.darkened(0.3)
	var n := h * 0.5 if notch else 0.0
	ci.draw_colored_polygon(PackedVector2Array([Vector2(x, y), Vector2(x + w - n, y), Vector2(x + w, y + h * 0.5), Vector2(x + w - n, y + h), Vector2(x, y + h)]), OUT)
	var yy := 1.0
	while yy < h - 1.0:
		var t := yy / maxf(1.0, h - 2.0)
		var inset := 0.0
		if notch:
			inset = absf(yy + 0.5 - h * 0.5) + 1.0
		var c := top.lerp(bot, t)
		ci.draw_rect(Rect2(x + 1, y + yy, w - 2 - (n - inset) - (1.0 if notch else 0.0), 1), c)
		yy += 1.0
	ci.draw_rect(Rect2(x + 2, y + 1, w - 3 - n, 1), Color(1, 1, 1, 0.5))


static func ribbon(text: String, base: Color, icon_name: String = "", width: float = 0.0, notch: bool = true) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tw := UiKit.font().get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x
	var w := width if width > 0.0 else tw + (22.0 if icon_name != "" else 4.0) + 18.0
	c.size = Vector2(w, 18)
	c.custom_minimum_size = c.size
	c.draw.connect(func() -> void: draw_ribbon(c, Rect2(Vector2.ZERO, c.size), base, notch))
	var x := 6.0
	if icon_name != "":
		var ic := UiKit.icon_rect(icon_name, 16)
		ic.position = Vector2(4, 1)
		ic.size = Vector2(16, 16)
		c.add_child(ic)
		x = 22.0
	var l := UiKit.label(text, UiKit.FONT_SIZE, Color.WHITE, true)
	l.clip_text = true
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l.size = Vector2(w - x - (10.0 if notch else 4.0), 18)
	l.position = Vector2(x, 0)
	c.add_child(l)
	return c


static func chip(text: String, base: Color, icon_name: String, size: Vector2, sel: bool, enabled: bool = true) -> Control:
	var c := Chip.new()
	c.base = base
	c.sel = sel
	c.enabled = enabled
	c.size = size
	c.custom_minimum_size = size
	var x := 4.0
	if icon_name != "":
		var ic := UiKit.icon_rect(icon_name, 16)
		ic.position = Vector2(3, floorf((size.y - 16.0) * 0.5))
		ic.size = Vector2(16, 16)
		ic.modulate = Color.WHITE if enabled else Color(1, 1, 1, 0.45)
		c.add_child(ic)
		x = 21.0
	var l := UiKit.label(text, UiKit.FONT_SIZE, Color.WHITE if enabled else Color("#9aa0b4"), enabled)
	l.clip_text = true
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l.size = Vector2(size.x - x - 2.0, 16)
	l.position = Vector2(x, floorf((size.y - 16.0) * 0.5) - 1.0)
	c.add_child(l)
	return c


static func illus_frame(tex: Texture2D, base: Color = WINDOW, size: int = 64, crop: bool = false) -> Control:
	if crop and tex != null and tex.get_width() > size:
		var at := AtlasTexture.new()
		at.atlas = tex
		var off := floorf((tex.get_width() - size) * 0.5)
		at.region = Rect2(off, off, size, size)
		tex = at
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size = Vector2(size + 6, size + 6)
	c.custom_minimum_size = c.size
	var col := base
	c.draw.connect(func() -> void:
		c.draw_rect(Rect2(0, 1, c.size.x, c.size.y - 2), OUT)
		c.draw_rect(Rect2(1, 0, c.size.x - 2, c.size.y), OUT)
		c.draw_rect(Rect2(1, 1, c.size.x - 2, c.size.y - 2), col.lerp(Color.WHITE, 0.55))
		c.draw_rect(Rect2(2, 2, c.size.x - 4, c.size.y - 4), col.darkened(0.2))
		c.draw_rect(Rect2(3, 3, c.size.x - 6, c.size.y - 6), OUT)
	)
	var tr := TextureRect.new()
	tr.name = "Illus"
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.texture = tex
	tr.position = Vector2(3, 3)
	tr.size = Vector2(size, size)
	tr.stretch_mode = TextureRect.STRETCH_SCALE
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.add_child(tr)
	var sh := Shine.new()
	sh.position = Vector2(3, 3)
	sh.size = Vector2(size, size)
	c.add_child(sh)
	return c


static func portrait_box(id: String, size: int, base: Color, expr: String = "neutral") -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size = Vector2(size + 6, size + 6)
	c.custom_minimum_size = c.size
	var col := base
	c.draw.connect(func() -> void:
		c.draw_rect(Rect2(0, 1, c.size.x, c.size.y - 2), OUT)
		c.draw_rect(Rect2(1, 0, c.size.x - 2, c.size.y), OUT)
		c.draw_rect(Rect2(1, 1, c.size.x - 2, c.size.y - 2), col.lerp(Color.WHITE, 0.6))
		c.draw_rect(Rect2(2, 2, c.size.x - 4, c.size.y - 4), col)
		c.draw_rect(Rect2(3, 3, c.size.x - 6, c.size.y - 6), Color("#0a0e22"))
	)
	var tex: Texture2D = Art.portrait(id, expr) if id != "" else null
	var hd := Art.has_hd_portrait(id)
	if tex != null and not hd:
		var bg := TextureRect.new()
		bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		bg.texture = Art.portrait_bg()
		bg.position = Vector2(3, 3)
		bg.size = Vector2(size, size)
		bg.stretch_mode = TextureRect.STRETCH_SCALE
		bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
		c.add_child(bg)
	var tr := TextureRect.new()
	tr.name = "Portrait"
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.texture = tex
	tr.position = Vector2(3, 3)
	tr.size = Vector2(size, size)
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR if hd else CanvasItem.TEXTURE_FILTER_NEAREST
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.add_child(tr)
	return c


static func pointer(pos: Vector2, col: Color = Color.WHITE) -> Control:
	var p := Pointer.new()
	p.position = pos
	p.tint = col
	return p


static func backdrop() -> Control:
	var b := Backdrop.new()
	UiKit.full_rect(b)
	return b


static func element_name(el: String) -> String:
	return I18n.t("element_" + el) if I18n.has("element_" + el) else el


static func element_icon(el: String) -> String:
	if el in ["fire", "ice", "thunder", "wind", "holy", "dark", "poison"]:
		return el
	return "attack"


class Chip extends Control:
	var base := Color.WHITE
	var sel := false
	var enabled := true
	var t := 0.0

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		t = float(Time.get_ticks_msec() % 100000) / 1000.0

	func _process(delta: float) -> void:
		if sel:
			t += delta
			queue_redraw()

	func _draw() -> void:
		DsKit.draw_chip(self, Rect2(Vector2.ZERO, size), base, sel, enabled, 0.5 + 0.5 * sin(t * 6.0) if sel else 0.0)


class Pointer extends Control:
	var t := 0.0
	var tint := Color.WHITE

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		size = Vector2(9, 11)
		t = float(Time.get_ticks_msec() % 100000) / 1000.0

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()

	func _draw() -> void:
		var o := Vector2(roundf(sin(t * 9.0) * 1.5), 0)
		var pts := PackedVector2Array([o + Vector2(0, 0), o + Vector2(9, 5.5), o + Vector2(0, 11)])
		draw_colored_polygon(pts, DsKit.OUT)
		draw_colored_polygon(PackedVector2Array([o + Vector2(1, 2), o + Vector2(7, 5.5), o + Vector2(1, 9)]), tint)
		draw_colored_polygon(PackedVector2Array([o + Vector2(1, 5.5), o + Vector2(7, 5.5), o + Vector2(1, 9)]), tint.darkened(0.3))
		draw_rect(Rect2(o + Vector2(1, 2), Vector2(2, 1)), Color.WHITE)


class Shine extends Control:
	var t := 0.0

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		t = 0.0

	func _process(delta: float) -> void:
		t += delta
		if t < 1.6:
			queue_redraw()

	func _draw() -> void:
		if t >= 0.9:
			return
		var k := t / 0.9
		var x := -20.0 + (size.x + 40.0) * k
		for i in 6:
			var xx := x + float(i)
			var a := 0.22 * (1.0 - absf(float(i) - 2.5) / 3.0)
			for yy in int(size.y):
				var px := xx + float(yy) * 0.5 - size.y * 0.25
				if px >= 0.0 and px < size.x:
					draw_rect(Rect2(floorf(px), yy, 1, 1), Color(1, 1, 1, a))


class Backdrop extends Control:
	var t := 0.0

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.03, 0.05, 0.14, 0.86))
		var off := fmod(t * 10.0, 16.0)
		var c := Color(0.22, 0.34, 0.72, 0.10)
		var y := -16.0 + off
		while y < size.y + 16.0:
			var x := -16.0 + off
			var row := int(floorf((y - off) / 16.0))
			while x < size.x + 16.0:
				var col := int(floorf((x - off) / 16.0))
				if (row + col) % 2 == 0:
					draw_rect(Rect2(x, y, 16, 16), c)
				x += 16.0
			y += 16.0
		draw_rect(Rect2(0, 0, size.x, 2), Color(0.5, 0.7, 1.0, 0.25))
		draw_rect(Rect2(0, size.y - 2, size.x, 2), Color(0.5, 0.7, 1.0, 0.25))


class SelFrame extends Control:
	var t := 0.0

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _process(delta: float) -> void:
		if visible:
			t += delta
			queue_redraw()

	func _draw() -> void:
		var k := 0.5 + 0.5 * sin(t * 6.0)
		var c := Color("#ffe27a").lerp(Color.WHITE, k * 0.6)
		draw_rect(Rect2(2, 0, size.x - 4, 1), c)
		draw_rect(Rect2(2, size.y - 1, size.x - 4, 1), c)
		draw_rect(Rect2(0, 2, 1, size.y - 4), c)
		draw_rect(Rect2(size.x - 1, 2, 1, size.y - 4), c)
		draw_rect(Rect2(1, 1, 1, 1), c)
		draw_rect(Rect2(size.x - 2, 1, 1, 1), c)
		draw_rect(Rect2(1, size.y - 2, 1, 1), c)
		draw_rect(Rect2(size.x - 2, size.y - 2, 1, 1), c)


class SelBar extends Control:
	var t := 0.0
	var focused := true

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		t = float(Time.get_ticks_msec() % 100000) / 1000.0

	func _process(delta: float) -> void:
		if focused:
			t += delta
			queue_redraw()

	func _draw() -> void:
		DsKit.draw_select(self, Rect2(Vector2.ZERO, size), 0.5 + 0.5 * sin(t * 5.0), focused)
