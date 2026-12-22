extends Control

signal finished

const SILVER := Color("#dfe6f0")
const GOLDC := Color("#ffd65a")
const EMPTY := Color("#2a3150")

var armed := 0
var t := 0.0
var art: Control
var closed := false


func setup(_p: Dictionary) -> void:
	pass


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_STOP
	armed = Engine.get_process_frames() + 2
	add_child(UiKit.dim(0.6))
	var w := 576.0
	var h := 236.0
	var x := floorf((640.0 - w) / 2.0)
	var y := floorf((360.0 - h) / 2.0)
	var p := UiKit.panel_at(Rect2(x, y, w, h))
	add_child(p)
	var root := Control.new()
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(root)
	var title := UiKit.label(I18n.t("pg_seals_title"), UiKit.FONT_SIZE, UiKit.GOLD, true)
	title.position = Vector2(0, 2)
	title.size = Vector2(w - 16, 18)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	root.add_child(title)
	art = Control.new()
	art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	art.position = Vector2(0, 24)
	art.size = Vector2(w - 16, 120)
	art.draw.connect(_draw_art)
	root.add_child(art)
	for i in Postgame.TRIALS.size():
		var id: String = Postgame.TRIALS[i]
		var cx := (w - 16) * (i + 0.5) / 3.0
		var nm := UiKit.label(Postgame.trial_name(id), UiKit.FONT_SIZE, UiKit.TEXT)
		nm.position = Vector2(cx - 92, 146)
		nm.size = Vector2(184, 18)
		nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		root.add_child(nm)
		var sl := Postgame.seal(id)
		var sn := UiKit.label(Postgame.tier_name(sl) if sl != "" else I18n.t("pg_seal_none"), UiKit.FONT_SIZE, GOLDC if sl == "gold" else (SILVER if sl == "silver" else UiKit.TEXT_DIM))
		sn.position = Vector2(cx - 92, 164)
		sn.size = Vector2(184, 18)
		sn.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		root.add_child(sn)
	var info := I18n.t("pg_seals_count", {"n": Postgame.seal_count()}) + "    " + I18n.t("pg_seals_sparks", {"n": Inventory.count(Postgame.SPARK)})
	if Postgame.ngplus() > 0:
		info += "    " + I18n.t("pg_seals_cycle", {"n": Postgame.ngplus()})
	var il := UiKit.label(info, UiKit.FONT_SIZE, UiKit.GOLD)
	il.position = Vector2(0, 188)
	il.size = Vector2(w - 16, 18)
	il.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	root.add_child(il)
	var hint := UiKit.label(I18n.t("pg_seals_hint"), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	hint.position = Vector2(0, 206)
	hint.size = Vector2(w - 16, 18)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	root.add_child(hint)


func _draw_art() -> void:
	var w := art.size.x
	for i in Postgame.TRIALS.size():
		var id: String = Postgame.TRIALS[i]
		var sl := Postgame.seal(id)
		var cx := w * (i + 0.5) / 3.0
		_medal(Vector2(cx - 30, 58), sl == "silver" or sl == "gold", SILVER, i)
		_medal(Vector2(cx + 30, 58), sl == "gold", GOLDC, i)


func _medal(c: Vector2, lit: bool, col: Color, kind: int) -> void:
	var pulse := 0.5 + 0.5 * sin(t * 2.4 + c.x * 0.05)
	if lit:
		art.draw_circle(c, 27.0 + pulse * 3.0, Color(col.r, col.g, col.b, 0.16))
	var base := col if lit else EMPTY
	var dark := base.darkened(0.45)
	art.draw_circle(c, 24.0, UiKit.OUTLINE)
	art.draw_circle(c, 22.0, dark)
	art.draw_circle(c, 19.0, base)
	art.draw_circle(c, 15.0, base.darkened(0.2))
	var g := dark if lit else Color("#3a4368")
	match kind:
		0:
			art.draw_rect(Rect2(c + Vector2(-9, 1), Vector2(18, 6)), g)
			art.draw_rect(Rect2(c + Vector2(-5, -7), Vector2(10, 8)), g)
			art.draw_rect(Rect2(c + Vector2(-2, 7), Vector2(4, 4)), g)
		1:
			for k in 3:
				art.draw_rect(Rect2(c + Vector2(-10 + k * 7, -8), Vector2(5, 16)), g)
		_:
			art.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -10), c + Vector2(10, 8), c + Vector2(-10, 8)]), g)
	if lit:
		art.draw_rect(Rect2(c + Vector2(-12, -14), Vector2(3, 3)), Color(1, 1, 1, 0.5 + 0.5 * pulse))


func _process(delta: float) -> void:
	t += delta / maxf(Engine.time_scale, 0.001)
	if art != null:
		art.queue_redraw()
	if closed or Engine.get_process_frames() <= armed or Game.top_overlay() != self:
		return
	if Input.is_action_just_pressed("cancel") or Input.is_action_just_pressed("confirm") or Input.is_action_just_pressed("menu"):
		Sfx.play("cancel")
		close()


func close() -> void:
	if closed:
		return
	closed = true
	finished.emit()
	Game.pop_overlay(self)
