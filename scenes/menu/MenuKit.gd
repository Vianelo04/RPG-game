extends RefCounted

const ROW := 18
const LINE := 16
const SUB_BORDER := Color("#2c3a6a")
const SUB_BG := Color("#0f1630")
const INK := Color("#3a2614")
const INK_SOFT := Color("#7a5c3a")
const INK_RED := Color("#8a2a1e")
const PAPER := Color("#e9dcb8")
const PAPER_DARK := Color("#d6c497")
const SLOT_ICONS := {"weapon": "sword", "armor": "armor", "clothes": "robe", "griffin": "griffin", "accessory": "ring"}
const STAT_ORDER := ["hp", "mp", "sp", "atk", "mag", "def", "res", "spd", "crit"]

static var _faces: Dictionary = {}


static func clear_cache() -> void:
	_faces.clear()


static func t(key: String, params: Dictionary = {}) -> String:
	return I18n.t(key, params)


static func pressed(ev: InputEvent, action: String, echo: bool = false) -> bool:
	return InputMap.has_action(action) and ev.is_action_pressed(action, echo)


static func face_tex(id: String, size: int) -> Texture2D:
	var key := "%s@%d@%s" % [id, size, "hd" if Art.has_hd_portrait(id) else "px"]
	if _faces.has(key):
		return _faces[key]
	var src: Texture2D = Art.portrait(id, "neutral")
	var out: Texture2D = src
	if src != null:
		var img := src.get_image()
		if img != null and not img.is_empty():
			if img.is_compressed():
				img.decompress()
			img.convert(Image.FORMAT_RGBA8)
			if img.get_width() != size or img.get_height() != size:
				var hd := Art.has_hd_portrait(id)
				img.resize(size, size, Image.INTERPOLATE_LANCZOS if hd else (Image.INTERPOLATE_NEAREST if size % img.get_width() == 0 or size > img.get_width() else Image.INTERPOLATE_LANCZOS))
			out = ImageTexture.create_from_image(img)
	_faces[key] = out
	return out


static func face(id: String, size: int, border: Color = UiKit.GOLD_DIM, bg: Color = UiKit.NAVY_DARK) -> PanelContainer:
	var p := PanelContainer.new()
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.set_border_width_all(1)
	s.anti_aliasing = false
	s.set_content_margin_all(1)
	p.add_theme_stylebox_override("panel", s)
	p.custom_minimum_size = Vector2(size + 2, size + 2)
	p.size = Vector2(size + 2, size + 2)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.draw.connect(func() -> void:
		p.draw_rect(Rect2(-1, 0, 1, p.size.y), DsKit.OUT)
		p.draw_rect(Rect2(p.size.x, 0, 1, p.size.y), DsKit.OUT)
		p.draw_rect(Rect2(0, -1, p.size.x, 1), DsKit.OUT)
		p.draw_rect(Rect2(0, p.size.y, p.size.x, 1), DsKit.OUT)
	)
	if id != "" and not Art.has_hd_portrait(id):
		var bgr := TextureRect.new()
		bgr.texture = Art.portrait_bg()
		bgr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		bgr.stretch_mode = TextureRect.STRETCH_SCALE
		bgr.custom_minimum_size = Vector2(size, size)
		bgr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		p.add_child(bgr)
	var tr := TextureRect.new()
	tr.texture = face_tex(id, size) if id != "" else null
	tr.custom_minimum_size = Vector2(size, size)
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR if Art.has_hd_portrait(id) else CanvasItem.TEXTURE_FILTER_NEAREST
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(tr)
	return p


static func icon(name: String, size: int = 16) -> TextureRect:
	var tr := UiKit.icon_rect(name, size)
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	return tr


static func style(bg: Color, border: Color = Color(0, 0, 0, 0), bw: int = 1, margin: int = 4) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.anti_aliasing = false
	if border.a > 0.0:
		s.border_color = border
		s.set_border_width_all(bw)
	s.set_content_margin_all(margin)
	return s


static func box(rect: Rect2, bg: Color = SUB_BG, border: Color = SUB_BORDER, margin: int = 4) -> PanelContainer:
	var p := PanelContainer.new()
	var st := StyleBoxEmpty.new()
	st.set_content_margin_all(margin)
	p.add_theme_stylebox_override("panel", st)
	p.position = rect.position
	p.size = rect.size
	p.custom_minimum_size = rect.size
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var b := bg
	var bo := border
	p.draw.connect(func() -> void: draw_box(p, Rect2(Vector2.ZERO, p.size), b, bo))
	return p


static func draw_box(ci: CanvasItem, r: Rect2, bg: Color, border: Color) -> void:
	var w := floorf(r.size.x)
	var h := floorf(r.size.y)
	if w < 4.0 or h < 4.0:
		return
	var x := floorf(r.position.x)
	var y := floorf(r.position.y)
	var a := bg.a
	if bg.is_equal_approx(UiKit.SELECT) or border.is_equal_approx(UiKit.GOLD):
		DsKit.draw_select(ci, Rect2(x, y, w, h), 0.6, true)
		return
	var o := Color(DsKit.OUT.r, DsKit.OUT.g, DsKit.OUT.b, 0.9 * maxf(a, 0.5))
	ci.draw_rect(Rect2(x + 1, y, w - 2, 1), o)
	ci.draw_rect(Rect2(x + 1, y + h - 1, w - 2, 1), o)
	ci.draw_rect(Rect2(x, y + 1, 1, h - 2), o)
	ci.draw_rect(Rect2(x + w - 1, y + 1, 1, h - 2), o)
	var top := bg.darkened(0.25)
	var bot := bg.lightened(0.06)
	top.a = a
	bot.a = a
	var yy := 0.0
	var ih := h - 2.0
	while yy < ih:
		ci.draw_rect(Rect2(x + 1, y + 1 + yy, w - 2, minf(2.0, ih - yy)), top.lerp(bot, yy / maxf(1.0, ih)))
		yy += 2.0
	var sh := Color(0, 0, 0, 0.35 * a)
	ci.draw_rect(Rect2(x + 1, y + 1, w - 2, 1), sh)
	ci.draw_rect(Rect2(x + 1, y + 2, 1, h - 3), sh)
	var hl := border.lightened(0.35)
	hl.a = 0.8 * maxf(a, 0.4)
	ci.draw_rect(Rect2(x + 2, y + h - 2, w - 3, 1), hl)
	ci.draw_rect(Rect2(x + w - 2, y + 2, 1, h - 4), hl)


static func rect(r: Rect2, color: Color) -> ColorRect:
	var c := ColorRect.new()
	c.color = color
	c.position = r.position
	c.size = r.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


static func lbl(text: String, color: Color = UiKit.TEXT, pos: Vector2 = Vector2.ZERO, width: float = 0.0, align: int = HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var l := UiKit.label("", UiKit.FONT_SIZE, color)
	l.horizontal_alignment = align
	if width > 0.0:
		l.clip_text = true
		l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		l.custom_minimum_size = Vector2(width, 0)
	l.text = text
	l.position = pos
	if width > 0.0:
		l.update_minimum_size()
		l.size = Vector2(width, LINE)
	return l


static func big(text: String, color: Color = UiKit.GOLD, pos: Vector2 = Vector2.ZERO, width: float = 0.0, align: int = HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var l := UiKit.label("", UiKit.FONT_SIZE_BIG, color, true)
	l.horizontal_alignment = align
	if width > 0.0:
		l.clip_text = true
		l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		l.custom_minimum_size = Vector2(width, 0)
	l.text = text
	l.position = pos
	if width > 0.0:
		l.update_minimum_size()
		l.size = Vector2(width, 32)
	return l


static func text_width(s: String) -> float:
	return UiKit.font().get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x


static func _is_cjk(c: int) -> bool:
	return c >= 0x2E80 and c <= 0xFFEF


static func wrap_text(text: String, width: float) -> PackedStringArray:
	var out := PackedStringArray()
	for para in text.split("\n"):
		var line := ""
		var tokens := PackedStringArray()
		var cur := ""
		for i in para.length():
			var ch := para[i]
			var code := para.unicode_at(i)
			if ch == " ":
				cur += ch
				tokens.append(cur)
				cur = ""
			elif _is_cjk(code):
				if cur != "":
					tokens.append(cur)
					cur = ""
				tokens.append(ch)
			else:
				cur += ch
		if cur != "":
			tokens.append(cur)
		for tk in tokens:
			var cand := line + tk
			if line != "" and text_width(cand.strip_edges(false, true)) > width:
				out.append(line.strip_edges(false, true))
				line = tk.strip_edges(true, false)
			else:
				line = cand
			while text_width(line.strip_edges(false, true)) > width and line.strip_edges(false, true).length() > 1:
				var cut := line.length() - 1
				while cut > 1 and text_width(line.substr(0, cut)) > width:
					cut -= 1
				out.append(line.substr(0, cut).strip_edges(false, true))
				line = line.substr(cut).strip_edges(true, false)
		out.append(line.strip_edges(false, true))
	return out


static func para(text: String, pos: Vector2, width: float, color: Color = UiKit.TEXT, max_lines: int = 0) -> Control:
	var c := Control.new()
	c.position = pos
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var lines := wrap_text(text, width)
	var n := lines.size()
	if max_lines > 0 and n > max_lines:
		n = max_lines
	for i in n:
		var s := lines[i]
		if max_lines > 0 and i == n - 1 and lines.size() > max_lines:
			s = s.substr(0, maxi(0, s.length() - 1)) + "…"
		c.add_child(lbl(s, color, Vector2(0, i * LINE)))
	c.size = Vector2(width, n * LINE)
	return c


static func row_bg(r: Rect2, selected: bool, focused: bool = true) -> Control:
	var c := Control.new()
	c.position = r.position
	c.size = r.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if selected:
		var cur := SelCursor.new()
		cur.size = r.size
		cur.focused = focused
		c.add_child(cur)
		if focused:
			c.add_child(DsKit.pointer(Vector2(-6, floorf((r.size.y - 11.0) * 0.5))))
	return c


class SelCursor extends Control:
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
		if not focused:
			DsKit.draw_select(self, Rect2(Vector2.ZERO, size), 0.0, false)
			return
		var k := 0.5 + 0.5 * sin(t * 5.0)
		DsKit.draw_select(self, Rect2(Vector2.ZERO, size), k, true)
		var sx := fmod(t * 120.0, size.x + 60.0) - 30.0
		for i in 10:
			var x := sx + float(i)
			if x >= 2.0 and x < size.x - 2.0:
				draw_rect(Rect2(x, 2, 1, size.y - 4), Color(1, 1, 1, 0.08 * (1.0 - absf(float(i) - 5.0) / 5.0)))


static func stars(n: int, pos: Vector2, total: int = 5) -> Control:
	var c := Control.new()
	c.position = pos
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in total:
		c.add_child(lbl("★", UiKit.GOLD if i < n else UiKit.TEXT_DISABLED, Vector2(i * 16, 0)))
	c.size = Vector2(total * 16, LINE)
	return c


static func hint_row(pairs: Array) -> HBoxContainer:
	var h := UiKit.hbox(12)
	for p in pairs:
		var row := UiKit.hbox(4)
		row.add_child(UiKit.label(str(p[0]), UiKit.FONT_SIZE, UiKit.GOLD))
		row.add_child(UiKit.label(str(p[1]), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		h.add_child(row)
	return h


static func window_start(index: int, count: int, visible: int) -> int:
	if count <= visible:
		return 0
	return clampi(index - visible / 2, 0, count - visible)


static func scroll_marks(parent: Control, x: float, top: float, bottom: float, start: int, visible: int, count: int) -> void:
	if start > 0:
		parent.add_child(lbl("▲", UiKit.GOLD_DIM, Vector2(x, top)))
	if start + visible < count:
		parent.add_child(lbl("▼", UiKit.GOLD_DIM, Vector2(x, bottom)))


static func stat_abbr(k: String) -> String:
	var key := "stat_%s_abbr" % k
	return I18n.t(key) if I18n.has(key) else k.to_upper()


static func stat_name(k: String) -> String:
	var key := "stat_%s" % k
	return I18n.t(key) if I18n.has(key) else k.to_upper()


static func fmt_stat(k: String, v: Variant) -> String:
	if k == "crit":
		return "%s%%" % str(snappedf(float(v), 0.1)).trim_suffix(".0")
	if k.ends_with("Regen"):
		return "%d%%" % int(round(float(v) * 100.0))
	return str(int(v))


static func fmt_diff(k: String, d: float) -> String:
	if k == "crit":
		var s := str(snappedf(d, 0.1)).trim_suffix(".0")
		return ("+" if d > 0 else "") + s
	return ("+" if d > 0 else "") + str(int(d))


static func diff_color(d: float) -> Color:
	if d > 0.0:
		return UiKit.GOOD
	if d < 0.0:
		return UiKit.BAD
	return UiKit.TEXT_DIM


static func class_name_of(m: Dictionary) -> String:
	var cid := str(m.get("classId", ""))
	var c: Dictionary = Db.classes.get(cid, {})
	if c.has("name"):
		return I18n.tr_obj(c["name"])
	return I18n.t("class_" + cid) if I18n.has("class_" + cid) else cid


static func char_title(id: String) -> String:
	var ch: Dictionary = Db.characters.get(id, {})
	return I18n.tr_obj(ch.get("title", "")) if ch.has("title") else ""


static func fame_rank(f: int) -> int:
	if f >= 100:
		return 4
	if f >= 60:
		return 3
	if f >= 30:
		return 2
	if f >= 10:
		return 1
	return 0


static func roman(n: int) -> String:
	var vals := [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]
	var out := ""
	var x := maxi(1, n)
	for v in vals:
		while x >= int(v[0]):
			out += str(v[1])
			x -= int(v[0])
	return out


static func item_icon(item_id: String) -> String:
	var it: Dictionary = Db.items.get(item_id, {})
	return str(it.get("icon", "potion"))


static func item_effect_lines(it: Dictionary) -> Array:
	var out := []
	var eff = it.get("effect")
	var has_desc := I18n.tr_obj(it.get("desc", "")) != ""
	if eff is Dictionary and not has_desc:
		if eff.has("heal"):
			out.append(I18n.t("effect_heal", {"n": eff["heal"]}))
		if eff.has("healPct"):
			out.append(I18n.t("effect_heal_pct", {"n": _pct(eff["healPct"])}))
		if eff.has("mp"):
			out.append(I18n.t("effect_mp", {"n": eff["mp"]}))
		if eff.has("mpPct"):
			out.append(I18n.t("effect_restore_pct", {"n": _pct(eff["mpPct"]), "stat": stat_abbr("mp")}))
		if eff.has("sp"):
			out.append(I18n.t("effect_sp", {"n": eff["sp"]}))
		if eff.has("spPct"):
			out.append(I18n.t("effect_restore_pct", {"n": _pct(eff["spPct"]), "stat": stat_abbr("sp")}))
		if eff.get("revive"):
			out.append(I18n.t("effect_revive"))
		if eff.get("cleanse"):
			out.append(I18n.t("effect_cleanse"))
	if it.get("relic") is Dictionary:
		out.append_array(Progression.relic_effect_lines(str(it.get("id", ""))))
	var st = it.get("stats")
	if st is Dictionary:
		var parts := []
		for k in st:
			if STAT_ORDER.has(k):
				parts.append("%s %s" % [stat_abbr(k), fmt_diff(k, float(st[k]))])
			elif str(k).ends_with("Regen"):
				parts.append("%s %s" % [stat_abbr(str(k).trim_suffix("Regen")), "+%d%%" % int(round(float(st[k]) * 100.0))])
		if not parts.is_empty():
			out.append("  ".join(parts))
	return out


static func _pct(v: Variant) -> int:
	var f := float(v)
	return int(round(f * 100.0 if absf(f) <= 1.5 else f))


static func member_ids() -> Array:
	var st: Dictionary = Game.state
	if st.is_empty():
		return []
	var out := []
	for id in st.get("party", []):
		if not Party.member(str(id)).is_empty():
			out.append(str(id))
	for id in st.get("roster", []):
		if not out.has(str(id)) and not Party.member(str(id)).is_empty():
			out.append(str(id))
	return out


static func preview_equip(m: Dictionary, slot: String, item_id: Variant) -> Dictionary:
	var copy := m.duplicate(false)
	var eq: Dictionary = (m.get("equip", {}) as Dictionary).duplicate()
	eq[slot] = item_id
	copy["equip"] = eq
	return Stats.get_stats(copy)


static func pills(parent: Control, pos: Vector2, defs: Array, sel: int, active: bool = true, dots: Array = [], labels: bool = true) -> float:
	var x := pos.x
	for i in defs.size():
		var d: Dictionary = defs[i]
		var on := i == sel and labels
		var hi := i == sel
		var label := I18n.t(str(d["key"])) if on else ""
		var w := 24.0 if not on else 30.0 + text_width(label)
		var chip := DsKit.Chip.new()
		chip.base = (Color("#3a8ae0") if active else Color("#34508a")) if hi else Color("#22305e")
		chip.sel = hi and active
		chip.position = Vector2(x, pos.y)
		chip.size = Vector2(w, 18)
		parent.add_child(chip)
		var ic := icon(str(d["icon"]), 16)
		ic.position = Vector2(x + 4, pos.y + 1)
		ic.size = Vector2(16, 16)
		ic.modulate = Color.WHITE if hi else Color(0.7, 0.72, 0.82)
		parent.add_child(ic)
		if on:
			var l := UiKit.label(label, UiKit.FONT_SIZE, Color.WHITE if active else UiKit.TEXT, active)
			l.position = Vector2(x + 24, pos.y)
			parent.add_child(l)
		if i < dots.size() and bool(dots[i]):
			parent.add_child(rect(Rect2(x + w - 6, pos.y + 1, 5, 5), UiKit.OUTLINE))
			parent.add_child(rect(Rect2(x + w - 5, pos.y + 2, 3, 3), UiKit.GOOD))
		x += w + 4
	return x
