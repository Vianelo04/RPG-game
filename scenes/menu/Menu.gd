extends Control

signal closed

const K := preload("res://scenes/menu/MenuKit.gd")
const PromptScript := preload("res://scenes/menu/Prompt.gd")
const TABS := [
	{"id": "group", "key": "menu_group", "icon": "party", "script": "res://scenes/menu/tabs/GroupTab.gd"},
	{"id": "items", "key": "menu_items", "icon": "bag", "script": "res://scenes/menu/tabs/ItemsTab.gd"},
	{"id": "missions", "key": "menu_quests", "icon": "quests", "script": "res://scenes/menu/tabs/MissionsTab.gd"},
	{"id": "map", "key": "menu_map", "icon": "map", "script": "res://scenes/menu/tabs/MapTab.gd"},
	{"id": "save", "key": "menu_save", "icon": "save", "script": "res://scenes/menu/tabs/SaveTab.gd"},
	{"id": "settings", "key": "menu_options", "icon": "settings", "script": "res://scenes/menu/tabs/SettingsTab.gd"},
]
const COL := Rect2(8, 8, 152, 312)
const CONTENT := Rect2(168, 80, 464, 240)
const BOTTOM := Rect2(8, 328, 624, 24)
const TAB_ORIGIN := Vector2(176, 88)
const CARD_W := 110.0
const CARD_H := 64.0
const STRIP := Rect2(168, 8, 464, 64)
const ENTRY_H := 28.0
const ENTRY_STEP := 36.0

var tab := 0
var focus := "tabs"
var tab_nodes: Dictionary = {}
var prompt: Control
var closing := false
var _start_tab := ""
var _col: Control
var _strip: Control
var _bottom: Control
var _hints: Control
var _time_label: Label
var _host: Control


func setup(params: Dictionary) -> void:
	_start_tab = str(params.get("tab", ""))


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_STOP
	theme = UiKit.make_theme()
	add_child(DsKit.backdrop())
	add_child(DsKit.panel_rect(COL, DsKit.WINDOW))
	add_child(DsKit.panel_rect(CONTENT, DsKit.WINDOW))
	add_child(K.rect(Rect2(CONTENT.position.x + 8, 292, CONTENT.size.x - 16, 1), Color(0.75, 0.85, 1.0, 0.45)))
	add_child(DsKit.panel_rect(BOTTOM, DsKit.DEEP))
	_col = _layer()
	_strip = _layer()
	_bottom = _layer()
	_hints = _layer()
	_host = _layer()
	for i in TABS.size():
		var info: Dictionary = TABS[i]
		var scr = load(str(info["script"]))
		var node: Control = scr.new()
		node.setup_tab(self, str(info["id"]))
		node.position = TAB_ORIGIN
		node.visible = false
		_host.add_child(node)
		tab_nodes[str(info["id"])] = node
	for i in TABS.size():
		if str(TABS[i]["id"]) == _start_tab:
			tab = i
	I18n.language_changed.connect(_on_lang)
	Game.party_changed.connect(_on_party)
	Game.gold_changed.connect(_on_gold)
	Game.fame_changed.connect(_on_gold)
	_rebuild_all()
	modulate.a = 0.0
	var tw := create_tween()
	tw.set_ignore_time_scale(true)
	tw.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
	tw.tween_property(self, "modulate:a", 1.0, 0.12)
	tw.parallel().tween_property(self, "position:y", 0.0, 0.18).from(8.0).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	_slide_in(_col, Vector2(-12, 0))
	_slide_in(_strip, Vector2(0, -8))
	Sfx.play("open")
	Tutorial.trigger("menu")
	if _start_tab != "":
		_enter_content.call_deferred()


func _exit_tree() -> void:
	K.clear_cache()
	if I18n.language_changed.is_connected(_on_lang):
		I18n.language_changed.disconnect(_on_lang)
	if Game.party_changed.is_connected(_on_party):
		Game.party_changed.disconnect(_on_party)
	if Game.gold_changed.is_connected(_on_gold):
		Game.gold_changed.disconnect(_on_gold)
	if Game.fame_changed.is_connected(_on_gold):
		Game.fame_changed.disconnect(_on_gold)


func _layer() -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(c)
	add_child(c)
	return c


func tab_id() -> String:
	return str(TABS[tab]["id"])


func current() -> Control:
	return tab_nodes[tab_id()]


func _rebuild_all() -> void:
	_build_col()
	_build_strip()
	_build_bottom()
	for id in tab_nodes:
		var n: Control = tab_nodes[id]
		n.visible = id == tab_id()
		if n.visible:
			n.refresh()
	_build_hints()


func _on_lang() -> void:
	if is_inside_tree():
		_rebuild_all()


func _on_party() -> void:
	if is_inside_tree() and not closing:
		_build_strip()


func _on_gold(_v: int = 0) -> void:
	if is_inside_tree() and not closing:
		_build_bottom()


func tab_label(i: int) -> String:
	var key := str(TABS[i]["key"])
	return I18n.t(key) if I18n.has(key) else I18n.t("menu_" + str(TABS[i]["id"]))


func _build_col() -> void:
	UiKit.clear(_col)
	for i in TABS.size():
		var y := COL.position.y + 12 + i * ENTRY_STEP
		var r := Rect2(COL.position.x + 10, y, COL.size.x - 18, ENTRY_H)
		var sel := i == tab
		var id := str(TABS[i]["id"])
		var tc: Color = DsKit.TAB_COLORS.get(id, DsKit.WINDOW)
		var chip := DsKit.Chip.new()
		chip.base = tc if sel else Color("#22305e")
		chip.sel = sel and focus == "tabs"
		chip.position = r.position
		chip.size = r.size
		_col.add_child(chip)
		var plate := DsKit.Chip.new()
		plate.base = tc
		plate.position = r.position + Vector2(4, 4)
		plate.size = Vector2(20, 20)
		_col.add_child(plate)
		var ic := K.icon(str(TABS[i]["icon"]), 16)
		ic.position = Vector2(r.position.x + 6, y + 6)
		ic.size = Vector2(16, 16)
		_col.add_child(ic)
		var lb := UiKit.label(tab_label(i), UiKit.FONT_SIZE, Color.WHITE if sel else Color("#c8d0e8"), sel)
		lb.clip_text = true
		lb.size = Vector2(r.size.x - 44, 16)
		lb.position = Vector2(r.position.x + 30, y + 5)
		_col.add_child(lb)
		if sel and focus == "tabs":
			_col.add_child(DsKit.pointer(Vector2(r.position.x - 8, y + 8)))
		if id == "items" and not Game.state.is_empty() and Inventory.new_count() > 0:
			_col.add_child(K.rect(Rect2(r.end.x - 11, y + 10, 8, 8), UiKit.OUTLINE))
			_col.add_child(K.rect(Rect2(r.end.x - 10, y + 11, 6, 6), UiKit.GOOD))


func badge_anchor() -> Vector2:
	return Vector2(COL.position.x + 10, COL.end.y - 22)


func _build_strip() -> void:
	UiKit.clear(_strip)
	var ids: Array = Game.state.get("party", []) if not Game.state.is_empty() else []
	var hl := ""
	var node := current()
	if node and node.has_method("draw_header") and node.draw_header(_strip, STRIP):
		return
	if node:
		hl = node.highlight_member()
	for i in Party.MAX_ACTIVE:
		var x := CONTENT.position.x + i * (CARD_W + 8)
		var r := Rect2(x, 8, CARD_W, CARD_H)
		if i >= ids.size():
			_strip.add_child(K.box(r, Color(UiKit.NAVY.r, UiKit.NAVY.g, UiKit.NAVY.b, 0.6), K.SUB_BORDER))
			_strip.add_child(K.lbl("—", UiKit.TEXT_DISABLED, r.position + Vector2(0, 24), CARD_W, HORIZONTAL_ALIGNMENT_CENTER))
			continue
		_strip.add_child(member_card(str(ids[i]), r, str(ids[i]) == hl))


func member_card(id: String, r: Rect2, selected: bool) -> Control:
	var c := Control.new()
	c.position = r.position
	c.size = r.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := Party.member(id)
	var s := Stats.get_stats(m)
	var cc := Db.char_color(id)
	c.add_child(DsKit.panel_rect(Rect2(Vector2.ZERO, r.size), DsKit.WINDOW if selected else cc.lerp(DsKit.DARK, 0.7)))
	var lv := "%s%d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))]
	var lvw := K.text_width(lv)
	var nl := UiKit.label(Db.char_name(id), UiKit.FONT_SIZE, Color.WHITE, true)
	nl.clip_text = true
	nl.size = Vector2(r.size.x - 16 - lvw, 16)
	nl.position = Vector2(6, 3)
	c.add_child(nl)
	c.add_child(K.lbl(lv, Color("#c8d8ff"), Vector2(r.size.x - 6 - lvw, 3)))
	var f := K.face(id, 38, cc.lerp(Color.WHITE, 0.3) if selected else cc)
	f.position = Vector2(6, 21)
	if int(m.get("hp", 0)) <= 0:
		f.modulate = Color(1.0, 0.45, 0.45, 0.8)
	c.add_child(f)
	if int(m.get("statPoints", 0)) > 0 or Progression.has_pending(m) or Progression.can_afford_any(m):
		c.add_child(K.rect(Rect2(39, 19, 8, 8), UiKit.OUTLINE))
		c.add_child(K.rect(Rect2(40, 20, 6, 6), UiKit.XP))
	var bx := 50.0
	var bw := r.size.x - bx - 6
	var rows := [["hp", m.get("hp", 0), s["hp"]], ["mp", m.get("mp", 0), s["mp"]], ["sp", m.get("sp", 0), s["sp"]]]
	for j in rows.size():
		var b := UiKit.bar(str(rows[j][0]), float(rows[j][1]), float(rows[j][2]), int(bw), 7)
		b.digits = true
		b.position = Vector2(bx, 23 + j * 12)
		c.add_child(b)
	if selected:
		var sf := DsKit.SelFrame.new()
		sf.size = r.size
		c.add_child(sf)
	return c


func _build_bottom() -> void:
	UiKit.clear(_bottom)
	if Game.state.is_empty():
		return
	var y := BOTTOM.position.y + 4
	var x := BOTTOM.position.x + 8
	var g := K.icon("gold", 16)
	g.position = Vector2(x, y)
	_bottom.add_child(g)
	_bottom.add_child(K.lbl(str(Game.gold()), UiKit.GOLD, Vector2(x + 20, y), 72))
	x += 104
	_bottom.add_child(K.lbl("⌛", UiKit.TEXT_DIM, Vector2(x, y)))
	_time_label = K.lbl(Save.format_playtime(float(Game.state.get("playtime", 0.0))), UiKit.TEXT, Vector2(x + 18, y), 72)
	_bottom.add_child(_time_label)
	x += 104
	var mi := K.icon("map", 16)
	mi.position = Vector2(x, y)
	_bottom.add_child(mi)
	_bottom.add_child(K.lbl(Db.map_name(str(Game.state.get("map", ""))), UiKit.TEXT, Vector2(x + 20, y), 168))
	x += 200
	var st := K.icon("star", 16)
	st.position = Vector2(x, y)
	_bottom.add_child(st)
	var fame := Game.fame()
	var title := ""
	var col := UiKit.TEXT
	if Game.has_flag("heroi_da_aurora"):
		title = I18n.t("title_heroi_aurora")
		col = UiKit.GOLD
	else:
		title = I18n.t("fame_rank_%d" % K.fame_rank(fame))
	var right := BOTTOM.end.x - 8
	var fame_txt := "%s %d" % [I18n.t("fame"), fame]
	var fw := K.text_width(fame_txt)
	_bottom.add_child(K.lbl(title, col, Vector2(x + 20, y), right - (x + 20) - fw - 12))
	_bottom.add_child(K.lbl(fame_txt, UiKit.TEXT_DIM, Vector2(right - fw, y)))


func _build_hints() -> void:
	UiKit.clear(_hints)
	var pairs: Array = []
	if focus == "tabs":
		pairs = [["↑↓", I18n.t("hint_select")], ["Z", I18n.t("hint_open")], ["Q/E", I18n.t("hint_tab")], ["Esc", I18n.t("menu_close")]]
	else:
		pairs = current().hints()
	var h := K.hint_row(pairs)
	h.position = Vector2(CONTENT.position.x + 8, 296)
	_hints.add_child(h)


func refresh_chrome() -> void:
	_build_col()
	_build_strip()
	_build_bottom()
	_build_hints()


func _process(_delta: float) -> void:
	if _time_label and is_instance_valid(_time_label) and not Game.state.is_empty():
		_time_label.text = Save.format_playtime(float(Game.state.get("playtime", 0.0)))


func ask(msg: String, cb: Callable, opts: Array = []) -> void:
	if prompt and is_instance_valid(prompt):
		prompt.queue_free()
	var p: Control = PromptScript.new()
	add_child(p)
	p.open(msg, opts if not opts.is_empty() else [I18n.t("ui_yes"), I18n.t("ui_no")], cb, 0, 1 if opts.is_empty() else opts.size() - 1)
	prompt = p


func _prompt_open() -> bool:
	return prompt != null and is_instance_valid(prompt) and not prompt.is_queued_for_deletion()


func _input(ev: InputEvent) -> void:
	if closing or not is_inside_tree() or Game.top_overlay() != self:
		return
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		if not Tutorial.is_open() and not _prompt_open():
			tap_at(ev.position)
		return
	if not (ev is InputEventKey or ev is InputEventJoypadButton or ev is InputEventJoypadMotion or ev is InputEventAction):
		return
	if not ev.is_pressed():
		return
	if K.pressed(ev, "speed") or K.pressed(ev, "fast"):
		return
	get_viewport().set_input_as_handled()
	handle_input(ev)


func tap_at(p: Vector2) -> void:
	for i in TABS.size():
		if not Rect2(COL.position.x, COL.position.y + 12 + i * ENTRY_STEP, COL.size.x, ENTRY_STEP).has_point(p):
			continue
		if focus == "content":
			back_to_tabs()
			_select_tab(i)
		elif i != tab:
			_select_tab(i)
		else:
			Sfx.play("confirm")
			_enter_content()
		return
	if focus == "tabs" and p.x > COL.end.x:
		Sfx.play("confirm")
		_enter_content()


func handle_input(ev: InputEvent) -> void:
	if _prompt_open():
		prompt.handle(ev)
		if not closing:
			_after_input()
		return
	if K.pressed(ev, "menu"):
		close()
		return
	if focus == "content" and (K.pressed(ev, "page_left", true) or K.pressed(ev, "page_right", true)):
		var pn := current()
		if pn.has_method("handles_pages") and pn.handles_pages() and pn.handle(ev):
			if not closing:
				_after_input()
			return
	if K.pressed(ev, "page_left", true):
		switch_tab(-1)
		return
	if K.pressed(ev, "page_right", true):
		switch_tab(1)
		return
	if focus == "tabs":
		if K.pressed(ev, "move_up", true):
			_select_tab(posmod(tab - 1, TABS.size()))
		elif K.pressed(ev, "move_down", true):
			_select_tab(posmod(tab + 1, TABS.size()))
		elif K.pressed(ev, "confirm") or K.pressed(ev, "move_right"):
			Sfx.play("confirm")
			_enter_content()
		elif K.pressed(ev, "cancel"):
			close()
		return
	var node := current()
	if node.handle(ev):
		if not closing:
			_after_input()
		return
	if K.pressed(ev, "cancel"):
		Sfx.play("cancel")
		back_to_tabs()


func _after_input() -> void:
	_build_col()
	_build_strip()
	_build_hints()


func _select_tab(i: int) -> void:
	var old := current()
	old.visible = false
	var dir := 1.0 if i >= tab else -1.0
	tab = i
	var node := current()
	node.visible = true
	node.focused = false
	node.refresh()
	Sfx.play("cursor")
	refresh_chrome()
	_slide_in(node, Vector2(14.0 * dir, 0), TAB_ORIGIN)
	_slide_in(_strip, Vector2(0, -4))


func _slide_in(n: Control, off: Vector2, home: Vector2 = Vector2.ZERO) -> void:
	if n == null or not is_instance_valid(n):
		return
	n.position = home + off
	n.modulate.a = 0.0
	var tw := n.create_tween()
	tw.set_ignore_time_scale(true)
	tw.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
	tw.tween_property(n, "position", home, 0.14).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(n, "modulate:a", 1.0, 0.12)


func switch_tab(dir: int) -> void:
	var was_content := focus == "content"
	if was_content:
		current().leave()
	_select_tab(posmod(tab + dir, TABS.size()))
	if was_content:
		_enter_content()


func _enter_content() -> void:
	focus = "content"
	var node := current()
	node.visible = true
	node.enter()
	refresh_chrome()
	Tutorial.trigger("menu_" + tab_id())


func back_to_tabs() -> void:
	focus = "tabs"
	current().leave()
	refresh_chrome()


func close() -> void:
	if closing:
		return
	closing = true
	Sfx.play("cancel")
	var tw := create_tween()
	tw.set_ignore_time_scale(true)
	tw.tween_property(self, "modulate:a", 0.0, 0.08)
	await tw.finished
	closed.emit()
	Game.pop_overlay(self)
