extends Node

signal opened(id: String)
signal closed(id: String)

const IDS := ["move", "talk", "run", "chest", "sign", "encounter", "battle_attack", "battle_skill", "battle_item", "battle_guard", "battle_flee", "battle_swap", "victory", "levelup", "menu", "menu_items", "menu_equip", "menu_skills", "menu_status", "menu_quests", "menu_party", "menu_journal", "menu_settings", "menu_save", "shop", "shop_sell", "fasttravel", "waystone", "speed", "party_join", "quest_new", "side_quest", "minimap", "worldmap"]
const GUIDE := "edda"
const MIN_SHOW := 0.35

var enabled := true
var _queue: Array = []
var _current := ""
var _layer: CanvasLayer
var _root: Control
var _shown_at := 0
var _was_paused := false
var _closing := false


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_layer = CanvasLayer.new()
	_layer.name = "TutorialLayer"
	_layer.layer = 110
	_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_layer)


func _seen_store() -> Dictionary:
	var st: Dictionary = Game.state
	if st.is_empty():
		return {}
	if not st.get("tutorials_seen") is Dictionary:
		st["tutorials_seen"] = {}
	return st["tutorials_seen"]


func seen(id: String) -> bool:
	return _seen_store().has(id)


func mark_seen(id: String) -> void:
	if Game.state.is_empty():
		return
	_seen_store()[id] = true
	if not Game.state.get("tutorialDone") is Dictionary:
		Game.state["tutorialDone"] = {}
	Game.state["tutorialDone"][id] = true


func reset() -> void:
	if not Game.state.is_empty():
		Game.state["tutorials_seen"] = {}
		Game.state["tutorialDone"] = {}


func is_open() -> bool:
	return _current != ""


func content(id: String) -> Dictionary:
	var d = Db.tutorials.get(id)
	var meta: Dictionary = d if d is Dictionary else {}
	var portrait := str(meta.get("portrait", GUIDE))
	var expr := str(meta.get("expr", "smile"))
	if meta.has("title"):
		return {"title": I18n.tr_obj(meta["title"]), "text": I18n.tr_obj(meta.get("text", "")), "portrait": portrait, "expr": expr}
	var tk := "tut_%s_title" % id
	var xk := "tut_%s_text" % id
	if I18n.has(tk) and I18n.has(xk):
		return {"title": I18n.t(tk), "text": I18n.t(xk), "portrait": portrait, "expr": expr}
	return {}


func trigger(id: String) -> bool:
	if not enabled or Game.state.is_empty() or id == "":
		return false
	if seen(id) or _queue.has(id) or _current == id:
		return false
	if content(id).is_empty():
		mark_seen(id)
		return false
	mark_seen(id)
	_queue.append(id)
	if _current == "":
		_was_paused = get_tree().paused
		_show_next()
	return true


func wait_closed() -> void:
	while _current != "" or not _queue.is_empty():
		await closed


func _show_next() -> void:
	if _queue.is_empty():
		return
	var id: String = _queue.pop_front()
	var c := content(id)
	_current = id
	_closing = false
	get_tree().paused = true
	_build(c)
	_shown_at = Time.get_ticks_msec()
	Sfx.play("open")
	opened.emit(id)


func _build(c: Dictionary) -> void:
	if _root:
		_root.queue_free()
	_root = Control.new()
	_root.name = "Tutorial"
	UiKit.full_rect(_root)
	_root.mouse_filter = Control.MOUSE_FILTER_STOP
	_layer.add_child(_root)
	_root.add_child(UiKit.dim(0.5))
	var w := 432.0
	var p := UiKit.panel(Vector2(w, 0))
	p.position = Vector2((640.0 - w) / 2.0, 92)
	p.size = Vector2(w, 0)
	_root.add_child(p)
	var h := UiKit.hbox(UiKit.GRID)
	p.add_child(h)
	var port := UiKit.portrait_of(str(c.get("portrait", GUIDE)), 48, str(c.get("expr", "smile")))
	port.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	h.add_child(port)
	var v := UiKit.vbox(4)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(v)
	var head := UiKit.hbox(6)
	head.add_child(UiKit.label(I18n.t("tutorial") if I18n.has("tutorial") else "Tutorial", UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	head.add_child(UiKit.label(str(c.get("title", "")), UiKit.FONT_SIZE, UiKit.GOLD))
	v.add_child(head)
	v.add_child(UiKit.separator())
	var body := UiKit.rich(str(c.get("text", "")))
	body.custom_minimum_size = Vector2(w - 48 - 32, 0)
	v.add_child(body)
	var hint := UiKit.label(I18n.t("tut_continue") if I18n.has("tut_continue") else "Z / Enter", UiKit.FONT_SIZE, UiKit.GOLD_DIM)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	v.add_child(hint)
	p.modulate.a = 0.0
	var tw := _root.create_tween()
	tw.set_ignore_time_scale(true)
	tw.tween_property(p, "modulate:a", 1.0, 0.15)
	_place.call_deferred(p)


func _place(p: Control) -> void:
	if not is_instance_valid(p):
		return
	var sc := get_tree().current_scene
	if sc == null or not ("hero" in sc) or not sc.has_method("cam_screen_origin"):
		return
	var hero = sc.get("hero")
	if not (hero is Node2D):
		return
	var sy: float = sc.screen_of((hero as Node2D).position).y if sc.has_method("screen_of") else 180.0
	var ph := p.get_combined_minimum_size().y
	if sy < 200.0 and sy > 60.0:
		p.position.y = maxf(8.0, 352.0 - ph)
	elif sy >= 200.0:
		p.position.y = 40.0


func _input(event: InputEvent) -> void:
	if _current == "" or _closing:
		return
	if event is InputEventKey or event is InputEventJoypadButton or event is InputEventMouseButton:
		get_viewport().set_input_as_handled()
	if Time.get_ticks_msec() - _shown_at < int(MIN_SHOW * 1000.0):
		return
	if event.is_action_pressed("confirm") or event.is_action_pressed("cancel") or (event is InputEventMouseButton and event.pressed):
		_close()


func close_now() -> void:
	if _current != "":
		_close()


func _close() -> void:
	_closing = true
	Sfx.play("confirm")
	var id := _current
	await get_tree().process_frame
	await get_tree().process_frame
	if _root:
		_root.queue_free()
		_root = null
	_current = ""
	if _queue.is_empty():
		get_tree().paused = _was_paused
	closed.emit(id)
	if not _queue.is_empty():
		_show_next()
