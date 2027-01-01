extends Node

signal gold_changed(gold: int)
signal quest_notice(text: String, kind: String)
signal party_changed
signal flag_changed(key: String, value: Variant)
signal fame_changed(fame: int)
signal scene_changed(path: String)
signal overlay_changed
signal battle_finished(result: String)
signal new_game_started

const TITLE_SCENE := "res://scenes/title/Title.tscn"
const WORLD_SCENE := "res://scenes/world/World.tscn"
const BATTLE_SCENE := "res://scenes/battle/Battle.tscn"
const GAME_OVER_SCENE := "res://scenes/battle/GameOver.tscn"
const DEFAULT_HERO := "Aren"

var state: Dictionary = {}
var party := Party.new()
var inv := Inventory.new()
var quests := Quests.new()
var flags := Flags.new()

var scene_params: Dictionary = {}
var current_scene_path := ""
var auto_quest_toasts := true
var transitioning := false
var battle_ctx: Dictionary = {}
var retry_ctx: Dictionary = {}

var overlay_layer: CanvasLayer
var toast_layer: CanvasLayer
var toast_box: VBoxContainer
var fade_layer: CanvasLayer
var fade_rect: ColorRect
var _stash: Array = []
var _detached_scene: Node


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	overlay_layer = CanvasLayer.new()
	overlay_layer.name = "Overlay"
	overlay_layer.layer = 50
	overlay_layer.process_mode = Node.PROCESS_MODE_PAUSABLE
	add_child(overlay_layer)
	toast_layer = CanvasLayer.new()
	toast_layer.name = "Toasts"
	toast_layer.layer = 90
	add_child(toast_layer)
	toast_box = VBoxContainer.new()
	toast_box.name = "ToastBox"
	toast_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	toast_box.position = Vector2(8, 24)
	toast_box.size = Vector2(300, 200)
	toast_box.add_theme_constant_override("separation", 4)
	toast_layer.add_child(toast_box)
	overlay_changed.connect(_layout_toasts)
	fade_layer = CanvasLayer.new()
	fade_layer.name = "Fade"
	fade_layer.layer = 100
	add_child(fade_layer)
	fade_rect = ColorRect.new()
	fade_rect.color = Color(0, 0, 0, 0)
	fade_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fade_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	fade_layer.add_child(fade_rect)
	UiKit.apply_theme(get_tree().root)
	var cs := get_tree().current_scene
	if cs:
		current_scene_path = cs.scene_file_path


func _exit_tree() -> void:
	_free_detached()
	_stash_clear()
	get_tree().root.theme = null
	UiKit.release()


func _process(delta: float) -> void:
	if not state.is_empty() and in_game():
		state["playtime"] = float(state.get("playtime", 0.0)) + delta / maxf(Engine.time_scale, 0.001)


func in_game() -> bool:
	return not state.is_empty() and current_scene_path != "" and current_scene_path != TITLE_SCENE and not current_scene_path.begins_with("res://scenes/boot/") and not current_scene_path.begins_with("res://scenes/title/")


func hero_name() -> String:
	var n := str(state.get("hero_name", "")).strip_edges()
	if n == "" or n == DEFAULT_HERO:
		var ch: Dictionary = Db.characters.get("aren", {})
		var nm = ch.get("name")
		if nm is Dictionary:
			var s = nm.get(I18n.lang, nm.get("en", DEFAULT_HERO))
			return str(s) if str(s) != "" else DEFAULT_HERO
		return DEFAULT_HERO
	return n


func set_hero_name(n: String) -> void:
	var clean := n.strip_edges()
	if state.is_empty():
		return
	state["hero_name"] = clean if clean != "" else DEFAULT_HERO


func new_game(hero_nm: String = DEFAULT_HERO) -> Dictionary:
	_clear_overlays()
	Party.new_game(hero_nm.strip_edges() if hero_nm.strip_edges() != "" else DEFAULT_HERO)
	battle_ctx = {}
	gold_changed.emit(gold())
	party_changed.emit()
	new_game_started.emit()
	return state


func gold() -> int:
	return int(state.get("gold", 0))


func add_gold(n: int) -> void:
	if state.is_empty() or n == 0:
		return
	state["gold"] = maxi(0, gold() + n)
	gold_changed.emit(gold())


func spend_gold(n: int) -> bool:
	if gold() < n:
		return false
	add_gold(-n)
	return true


func fame() -> int:
	return int(state.get("fame", 0))


func add_fame(n: int) -> void:
	if state.is_empty():
		return
	state["fame"] = maxi(0, fame() + n)
	fame_changed.emit(fame())


func set_flag(key: String, value: Variant = true) -> void:
	Flags.set_flag(key, value)


func get_flag(key: String, fallback: Variant = null) -> Variant:
	return Flags.get_flag(key, fallback)


func has_flag(key: String) -> bool:
	return Flags.has(key)


func on_quest_notice(n: Dictionary) -> void:
	var kind := str(n.get("kind", "update"))
	quest_notice.emit(str(n.get("text", "")), kind)
	if auto_quest_toasts:
		var col := Color(0.55, 0.8, 1.0)
		if kind == "done":
			col = Color(1.0, 0.82, 0.35)
		elif kind == "start":
			col = Color(0.6, 1.0, 0.65)
		var prev: Toast = Toast.find_tag("quest_start") if kind == "start" else null
		if prev != null:
			prev.count += 1
			var many: Dictionary = {"pt": "{n} novas missões", "en": "{n} new quests", "it": "{n} nuove missioni", "es": "{n} misiones nuevas", "ja": "新クエスト×{n}"}
			prev.retext(str(many.get(I18n.lang, many["en"])).replace("{n}", str(prev.count)))
		else:
			var t := Toast.push(str(n.get("text", "")), col)
			if t != null and kind == "start":
				t.tag = "quest_start"
		if kind == "start" and in_game():
			Tutorial.trigger("side_quest" if str(n.get("quest_kind", "")) == "side" else "quest_new")


func _layout_toasts() -> void:
	if toast_box == null:
		return
	var top := top_overlay()
	var full := top != null and (top.has_method("switch_tab") or top.has_method("_commit"))
	if full:
		toast_box.alignment = BoxContainer.ALIGNMENT_END
		toast_box.position = Vector2(176, 352 - 200)
	else:
		toast_box.alignment = BoxContainer.ALIGNMENT_BEGIN
		toast_box.position = Vector2(8, 24)


func toast(text: String, color: Color = Color(0.92, 0.92, 0.95)) -> void:
	Toast.push(text, color)


func goto(path: String, params: Dictionary = {}, fade: float = 0.3) -> void:
	if transitioning:
		await _wait_transition()
	retry_ctx = {}
	transitioning = true
	if fade > 0.0:
		await _fade_to(1.0, fade)
	_clear_overlays()
	_free_detached()
	_swap_scene(path, params)
	await get_tree().process_frame
	if fade > 0.0:
		await _fade_to(0.0, fade)
	transitioning = false


func _wait_transition() -> void:
	var guard := 0
	while transitioning and guard < 600:
		guard += 1
		await get_tree().process_frame


func _swap_scene(path: String, params: Dictionary) -> Node:
	scene_params = params.duplicate()
	var node: Node = null
	if ResourceLoader.exists(path):
		var ps = load(path)
		if ps is PackedScene:
			node = ps.instantiate()
	if node == null:
		node = _placeholder(path)
	if node.has_method("setup"):
		node.setup(params)
	var tree := get_tree()
	var old := tree.current_scene
	if old and old != _detached_scene:
		old.queue_free()
	tree.root.add_child(node)
	tree.current_scene = node
	current_scene_path = path
	scene_changed.emit(path)
	return node


func _placeholder(path: String) -> Node:
	var root := Control.new()
	root.name = "Placeholder"
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	var bg := ColorRect.new()
	bg.color = UiKit.NAVY_DARK
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(bg)
	var l := UiKit.label(path.get_file().get_basename(), UiKit.FONT_SIZE, UiKit.GOLD)
	l.set_anchors_preset(Control.PRESET_FULL_RECT)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	root.add_child(l)
	return root


func _fade_to(alpha: float, time: float) -> void:
	var tw := create_tween()
	tw.set_ignore_time_scale(true)
	tw.tween_property(fade_rect, "color:a", alpha, time)
	await tw.finished


func fade_out(time: float = 0.3) -> void:
	await _fade_to(1.0, time)


func fade_in(time: float = 0.3) -> void:
	await _fade_to(0.0, time)


func push_overlay(scene: Variant, params: Dictionary = {}) -> Node:
	var node: Node = null
	if scene is Node:
		node = scene
	elif scene is PackedScene:
		node = scene.instantiate()
	elif scene is String:
		if ResourceLoader.exists(scene):
			var ps = load(scene)
			if ps is PackedScene:
				node = ps.instantiate()
			elif ps is GDScript:
				node = ps.new()
	if node == null:
		return null
	if node.has_method("setup"):
		node.setup(params)
	overlay_layer.add_child(node)
	overlay_changed.emit()
	return node


func pop_overlay(node: Node = null) -> void:
	var target := node
	if target == null:
		target = top_overlay()
	if target == null or not is_instance_valid(target):
		return
	if target.get_parent() == overlay_layer:
		overlay_layer.remove_child(target)
	target.queue_free()
	overlay_changed.emit()


func top_overlay() -> Node:
	var n := overlay_layer.get_child_count()
	for i in range(n - 1, -1, -1):
		var c := overlay_layer.get_child(i)
		if not c.is_queued_for_deletion():
			return c
	return null


func has_overlay() -> bool:
	return top_overlay() != null


func overlays() -> Array:
	return overlay_layer.get_children().filter(func(c): return not c.is_queued_for_deletion())


func input_blocked() -> bool:
	return transitioning or has_overlay() or Tutorial.is_open() or get_tree().paused


func _clear_overlays() -> void:
	if overlay_layer == null:
		return
	for c in overlay_layer.get_children():
		overlay_layer.remove_child(c)
		c.queue_free()
	for c in _stash:
		if is_instance_valid(c):
			c.queue_free()
	_stash.clear()
	overlay_changed.emit()


func _free_detached() -> void:
	if _detached_scene and is_instance_valid(_detached_scene):
		_detached_scene.queue_free()
	_detached_scene = null


func start_battle(opts: Dictionary) -> void:
	if transitioning:
		await _wait_transition()
	var tree := get_tree()
	battle_ctx = {
		"opts": opts,
		"scene_path": current_scene_path,
		"map": state.get("map", ""),
		"x": state.get("x", 0),
		"y": state.get("y", 0),
		"dir": state.get("dir", "down"),
		"music": Music.current(),
	}
	if _retryable(opts) and not state.is_empty():
		battle_ctx["snapshot"] = {
			"members": (state.get("members", {}) as Dictionary).duplicate(true),
			"inventory": (state.get("inventory", {}) as Dictionary).duplicate(true),
			"gold": gold(),
			"party": (state.get("party", []) as Array).duplicate(),
		}
	transitioning = true
	Sfx.play("encounter")
	await _fade_to(1.0, 0.35)
	for c in overlay_layer.get_children():
		overlay_layer.remove_child(c)
		_stash.append(c)
	var cur := tree.current_scene
	if cur:
		tree.root.remove_child(cur)
		_detached_scene = cur
	if ResourceLoader.exists(BATTLE_SCENE):
		_swap_scene(BATTLE_SCENE, opts)
	else:
		_swap_scene(BATTLE_SCENE, opts)
		_auto_resolve_missing_battle.call_deferred()
	await tree.process_frame
	await _fade_to(0.0, 0.3)
	transitioning = false


func _auto_resolve_missing_battle() -> void:
	await get_tree().create_timer(0.2).timeout
	end_battle("win", {})


func in_battle() -> bool:
	return not battle_ctx.is_empty() and current_scene_path == BATTLE_SCENE


func end_battle(result: String, data: Variant = null) -> void:
	if battle_ctx.is_empty():
		return
	if transitioning:
		await _wait_transition()
	var ctx := battle_ctx
	battle_ctx = {}
	var opts: Dictionary = ctx.get("opts", {})
	var on_lose = opts.get("on_lose", "gameover")
	if result == "lose" and not (on_lose is Callable and on_lose.is_valid()):
		if ctx.has("snapshot") and _detached_scene and is_instance_valid(_detached_scene):
			retry_ctx = ctx
			await _show_retry_screen()
			battle_finished.emit(result)
			return
		_free_detached()
		_stash_clear()
		game_over()
		battle_finished.emit(result)
		return
	transitioning = true
	await _fade_to(1.0, 0.35)
	state["map"] = ctx.get("map", state.get("map"))
	state["x"] = ctx.get("x", state.get("x"))
	state["y"] = ctx.get("y", state.get("y"))
	state["dir"] = ctx.get("dir", state.get("dir"))
	if result == "lose":
		for m in Party.all_members():
			if int(m.get("hp", 0)) <= 0:
				m["hp"] = 1
	var tree := get_tree()
	var battle_node := tree.current_scene
	if battle_node and battle_node != _detached_scene:
		battle_node.queue_free()
	if _detached_scene and is_instance_valid(_detached_scene):
		var back := _detached_scene
		_detached_scene = null
		tree.root.add_child(back)
		tree.current_scene = back
		current_scene_path = str(ctx.get("scene_path", WORLD_SCENE))
		scene_changed.emit(current_scene_path)
		if back.has_method("on_battle_return"):
			back.on_battle_return(result, data)
	else:
		_swap_scene(str(ctx.get("scene_path", WORLD_SCENE)) if str(ctx.get("scene_path", "")) != "" else WORLD_SCENE, {"from_battle": true, "result": result})
	for c in _stash:
		if is_instance_valid(c):
			overlay_layer.add_child(c)
	_stash.clear()
	var mus := str(ctx.get("music", ""))
	if mus != "":
		Music.play(mus)
	await tree.process_frame
	await _fade_to(0.0, 0.3)
	transitioning = false
	party_changed.emit()
	battle_finished.emit(result)
	var cb: Variant = null
	if result == "win":
		Towns.on_battle_won(opts)
		cb = opts.get("on_win")
	elif result == "lose":
		cb = on_lose
	elif result == "flee":
		cb = opts.get("on_flee")
	if cb is Callable and cb.is_valid():
		if cb.get_argument_count() >= 1:
			cb.call(data)
		else:
			cb.call()


func _retryable(opts: Dictionary) -> bool:
	if bool(opts.get("boss", false)):
		return true
	for id in opts.get("enemies", []):
		if bool(Db.enemies.get(str(id), {}).get("boss", false)):
			return true
	return false


func can_retry() -> bool:
	return not retry_ctx.is_empty() and _detached_scene != null and is_instance_valid(_detached_scene)


func _show_retry_screen() -> void:
	transitioning = true
	await _fade_to(1.0, 0.35)
	_swap_scene(GAME_OVER_SCENE, {"retry": true})
	await get_tree().process_frame
	await _fade_to(0.0, 0.3)
	transitioning = false


func _restore_dict(target: Dictionary, src: Dictionary) -> void:
	target.clear()
	target.merge(src.duplicate(true), true)


func retry_battle() -> bool:
	if not can_retry():
		return false
	if transitioning:
		await _wait_transition()
	var ctx := retry_ctx
	retry_ctx = {}
	var snap: Dictionary = ctx.get("snapshot", {})
	if snap.get("members") is Dictionary and state.get("members") is Dictionary:
		var members: Dictionary = state["members"]
		for id in snap["members"]:
			if members.get(id) is Dictionary:
				_restore_dict(members[id], snap["members"][id])
			else:
				members[id] = (snap["members"][id] as Dictionary).duplicate(true)
	if snap.get("inventory") is Dictionary and state.get("inventory") is Dictionary:
		_restore_dict(state["inventory"], snap["inventory"])
	if snap.has("gold"):
		state["gold"] = int(snap["gold"])
		gold_changed.emit(gold())
	if snap.get("party") is Array:
		state["party"] = (snap["party"] as Array).duplicate()
	if Progression.retry_full_heal():
		Party.heal_all()
	else:
		for m in Party.all_members():
			Party.clamp_vitals(m)
			var st := Stats.get_stats(m)
			for k in ["hp", "mp", "sp"]:
				m[k] = maxi(int(m.get(k, 0)), int(ceil(float(st[k]) * 0.5)))
		party_changed.emit()
	battle_ctx = ctx
	transitioning = true
	await _fade_to(1.0, 0.3)
	_swap_scene(BATTLE_SCENE, ctx.get("opts", {}))
	await get_tree().process_frame
	await _fade_to(0.0, 0.3)
	transitioning = false
	return true


func _stash_clear() -> void:
	for c in _stash:
		if is_instance_valid(c):
			c.queue_free()
	_stash.clear()


func game_over() -> void:
	if ResourceLoader.exists(GAME_OVER_SCENE):
		goto(GAME_OVER_SCENE)
	else:
		goto(TITLE_SCENE)


func to_title() -> void:
	battle_ctx = {}
	goto(TITLE_SCENE)


func char_name(id: String) -> String:
	return Db.char_name(id)
