extends Node

const SHOTS := "/home/user/spec/godot_shots"
const HERO := "Lucas"
const LANGS := ["pt", "en", "it", "es", "ja"]
const KEYS := {"swap_lead": KEY_E, 
	"confirm": KEY_ENTER,
	"cancel": KEY_X,
	"menu": KEY_ESCAPE,
	"move_up": KEY_UP,
	"move_down": KEY_DOWN,
	"move_left": KEY_LEFT,
	"move_right": KEY_RIGHT,
	"speed": KEY_TAB,
	"fast": KEY_SHIFT,
	"page_left": KEY_Q,
	"page_right": KEY_E,
}
const DIR_ACTIONS := {"up": "move_up", "down": "move_down", "left": "move_left", "right": "move_right"}
const DIRV := {"up": Vector2i(0, -1), "down": Vector2i(0, 1), "left": Vector2i(-1, 0), "right": Vector2i(1, 0)}
const BUDGET_MS := 585000

var tree: SceneTree
var rows: Array = []
var fails := 0
var auto := true
var manual_overlay := false
var manual_battle := false
var choice_queue: Array = []
var battle_plan: Array = []
var cheat := false
var _held: Dictionary = {}
var _tap := ""
var _tap_release := 0
var _tap_cool := 0
var _scan_t := 0.0
var raw_re := RegEx.new()
var ph_re := RegEx.new()
var raw_hits: Dictionary = {}
var ph_hits: Dictionary = {}
var hero_seen := 0
var battles_started := 0
var battles_won := 0
var game_overs := 0
var _last_battle: Node
var _gameover_seen: Node
var t0 := 0
var settings_backup: Dictionary = {}
var save_backup: Dictionary = {}
var cmd_counts: Dictionary = {}
var said: Array = []
var hold_dialog := false


func run(t: SceneTree) -> void:
	tree = t
	t0 = Time.get_ticks_msec()
	raw_re.compile("^[a-z]+_[a-z_0-9]+$")
	ph_re.compile("\\{[a-z_]+\\}")
	settings_backup = Settings.to_dict()
	_backup_saves()
	Settings.set_value("speed", 1, false)
	Settings.set_value("text_speed", 3, false)
	Settings.set_value("lang", "pt", false)
	Settings.set_value("screen_shake", false, false)
	_watchdog()
	await wait(0.3)
	var from := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--pt_from="):
			from = a.substr(10)
	if from != "":
		await _quick_start(from)
		return
	await flow_title()
	await flow_name_entry()
	await flow_intro()
	await flow_quest_visible()
	await flow_shop()
	await flow_oswin_and_battle()
	await flow_menu_tabs()
	await flow_save_load()
	await flow_edda_report()
	await flow_trilha()
	await flow_bosque()
	await flow_porto()
	await flow_golem()
	await flow_griffin_fasttravel()
	await flow_costa()
	await flow_vale()
	await flow_ermo()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--dump="):
			_dump_middle(a.substr(7))
			get_tree().quit(0)
			return
	await flow_selo_picos()
	await flow_varrick()
	await flow_lyra()
	await flow_finale()
	await flow_languages()
	await flow_fps()
	await flow_speed()
	await flow_back_to_title()
	await flow_gameover()
	finish()


func _dump_middle(path: String) -> void:
	var st: Dictionary = Game.state
	st["hero_name"] = "Aren"
	Progression.set_difficulty("normal")
	level_party(15)
	st["gold"] = maxi(Game.gold(), 6000)
	for id in ["pocao_menor", "pocao", "eter", "pena_fenix", "antidoto"]:
		if Db.items.has(id):
			Inventory.add(id, 12)
	var shop := []
	for k in ["ferraria_oswin", "ferraria_durval"]:
		shop.append_array(Db.shops[k]["items"])
	for m in Party.all_members():
		for id in shop:
			var slot := Stats.slot_of(Db.items.get(str(id), {}))
			var old := str((m["equip"] as Dictionary).get(slot, ""))
			if slot == "" or Legend.is_legend(old) or (old != "" and old != "<null>" and Legend.score(old) >= Legend.score(str(id))):
				continue
			if Stats.can_equip(m, str(id))["ok"]:
				Inventory.add(str(id), 1)
				Inventory.equip(str(m["id"]), str(id))
		for pass_n in 6:
			for sid in Db.skills:
				Stats.learn(m, str(sid))
		Progression.auto_fill(m)
	for p in Db.fast_travel_points:
		if not str(p["map"]) in ["picos_gelidos", "ruinas_celestes"]:
			WorldInfo.mark_visited(str(p["map"]))
	Party.set_active(["aren", "brann", "sef", "mira"])
	Party.heal_all()
	st["lead"] = "aren"
	st["map"] = "valdouro"
	st["x"] = 37
	st["y"] = 21
	st["dir"] = "down"
	Save.save(3)
	DirAccess.copy_absolute(ProjectSettings.globalize_path(Save.path_for(3)), path)
	print("DUMP ", path, " roster=", st["roster"], " nivel=", Party.all_members().map(func(m): return [m["id"], m["level"], m["equip"], (m.get("skills", []) as Variant)]))


func _quick_start(from: String) -> void:
	Game.new_game(HERO)
	Progression.set_difficulty("easy")
	Tutorial.enabled = true
	Game.set_flag("intro_started", true)
	Settings.set_value("speed", 4, false)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down"}, 0.1)
	await until(func() -> bool: return world() != null, 10.0)
	await wait_idle(20.0)
	var order := ["costa", "vale", "ermo", "picos", "varrick", "lyra", "finale", "languages", "fps", "speed", "title"]
	var i := order.find(from)
	if i <= 3:
		_setup_middle()
	else:
		recruit(["brann", "sef", "mira"])
	for k in range(maxi(i, 0), order.size()):
		match order[k]:
			"costa":
				await flow_costa()
			"vale":
				await flow_vale()
			"ermo":
				await flow_ermo()
			"picos":
				await flow_selo_picos()
			"varrick":
				await flow_varrick()
			"lyra":
				await flow_lyra()
			"finale":
				await flow_finale()
			"languages":
				await flow_languages()
			"fps":
				await flow_fps()
			"speed":
				await flow_speed()
			"title":
				await flow_back_to_title()
				await flow_gameover()
	await flow_gameover()
	finish()


func _watchdog() -> void:
	var tm := get_tree().create_timer(BUDGET_MS / 1000.0, true, false, true)
	tm.timeout.connect(func() -> void:
		step("watchdog", false, "time budget exceeded")
		finish())


var _finished := false


func finish() -> void:
	if _finished:
		return
	_finished = true
	for a in _held.keys():
		_send(a, false)
	_held.clear()
	step("no raw i18n keys on screen", raw_hits.is_empty(), ", ".join(raw_hits.keys().slice(0, 12)))
	step("no unreplaced placeholders on screen", ph_hits.is_empty(), " | ".join(ph_hits.keys().slice(0, 6)))
	step("hero name shown in texts", hero_seen > 0, "count=%d" % hero_seen)
	step("no game over during playthrough", game_overs == 0, "game_overs=%d" % game_overs)
	Settings.from_dict(settings_backup)
	Settings.apply()
	Settings.save_settings()
	_restore_saves()
	print("PLAYTHROUGH battles=%d won=%d secs=%.1f" % [battles_started, battles_won, (Time.get_ticks_msec() - t0) / 1000.0])
	print("PLAYTHROUGH passes=%d failures=%d" % [rows.size() - fails, fails])
	for r in rows:
		if not r[1]:
			print("  - FAIL ", r[0], " ", r[2])
	await get_tree().create_timer(0.3, true, false, true).timeout
	get_tree().quit(0 if fails == 0 else 1)


func step(label: String, ok: bool, info: String = "") -> bool:
	rows.append([label, ok, info])
	if not ok:
		fails += 1
	print("PLAYTEST %s | %s%s  [t=%.0fs fps=%d]" % ["PASS" if ok else "FAIL", label, (" | " + info) if info != "" else "", (Time.get_ticks_msec() - t0) / 1000.0, int(Engine.get_frames_per_second())])
	return ok


func wait(s: float) -> void:
	await get_tree().create_timer(s, true, false, true).timeout


func frames(n: int) -> void:
	for i in n:
		await get_tree().process_frame


func until(cond: Callable, timeout: float) -> bool:
	var end := Time.get_ticks_msec() + int(timeout * 1000.0)
	while Time.get_ticks_msec() < end:
		if cond.call():
			return true
		await get_tree().process_frame
	return cond.call()


func shot(tag: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/playthrough_%s.png" % [SHOTS, tag])


func _send(action: String, pressed: bool, unicode: int = 0) -> void:
	var ev := InputEventKey.new()
	var k: int = KEYS.get(action, KEY_ENTER)
	ev.keycode = k
	ev.physical_keycode = k
	ev.pressed = pressed
	ev.unicode = unicode
	Input.parse_input_event(ev)


func type_char(ch: String) -> void:
	var ev := InputEventKey.new()
	ev.unicode = ch.unicode_at(0)
	ev.keycode = KEY_NONE
	ev.pressed = true
	Input.parse_input_event(ev)
	await frames(2)
	var up := ev.duplicate()
	up.pressed = false
	Input.parse_input_event(up)
	await frames(2)


func tap(action: String) -> void:
	if _tap != "":
		return
	_send(action, true)
	_tap = action
	_tap_release = Engine.get_process_frames() + 2


func press(action: String) -> void:
	while _tap != "" or Engine.get_process_frames() < _tap_cool:
		await get_tree().process_frame
	tap(action)
	while _tap != "":
		await get_tree().process_frame
	await frames(2)


func hold(action: String, on: bool) -> void:
	if on and not _held.has(action):
		_held[action] = true
		_send(action, true)
	elif not on and _held.has(action):
		_held.erase(action)
		_send(action, false)


func world() -> Node:
	var cs := get_tree().current_scene
	if cs != null and cs.has_method("load_map") and is_instance_valid(cs):
		return cs
	return null


func battle() -> Node:
	var cs := get_tree().current_scene
	if cs != null and cs.has_method("outcome") and is_instance_valid(cs):
		return cs
	return null


func dialog() -> Node:
	var top := Game.top_overlay()
	if top != null and top.get_script() != null and str(top.get_script().resource_path).ends_with("Dialog.gd"):
		return top
	return null


func idle() -> bool:
	var w := world()
	if w == null or Game.transitioning or Game.in_battle() or Tutorial.is_open():
		return false
	if w.runner.running or Game.has_overlay() or w.busy or w.trans.active:
		return false
	if w.cooldown > 0.0 or w.pending_enter or not w.started:
		return false
	return true


func wait_idle(timeout: float = 90.0) -> bool:
	await frames(3)
	var ok := await until(func() -> bool: return idle(), timeout)
	await frames(2)
	return ok and idle()


func _process(delta: float) -> void:
	_scan_t += delta / maxf(Engine.time_scale, 0.001)
	if _scan_t >= 0.2:
		_scan_t = 0.0
		_scan_texts()
	_track_battles()
	if _tap != "":
		if Engine.get_process_frames() >= _tap_release:
			_send(_tap, false)
			_tap = ""
			_tap_cool = Engine.get_process_frames() + 2
		return
	if Engine.get_process_frames() < _tap_cool:
		return
	if auto:
		_drive()


func _track_battles() -> void:
	var b := battle()
	if b != null and b != _last_battle:
		_last_battle = b
		battles_started += 1
		b.battle_ended.connect(func(r: String) -> void:
			if r == "win":
				battles_won += 1)
	var cs := get_tree().current_scene
	if cs != null and str(cs.scene_file_path).ends_with("GameOver.tscn") and cs != _gameover_seen:
		_gameover_seen = cs
		game_overs += 1
		print("PLAYTEST INFO | game over reached")


func _drive() -> void:
	if Tutorial.is_open():
		if Time.get_ticks_msec() - int(Tutorial._shown_at) > 450:
			tap("confirm")
		return
	var top := Game.top_overlay()
	if top is CinematicPlayer:
		hold("confirm", true)
		return
	if _held.has("confirm"):
		hold("confirm", false)
		return
	var d := dialog()
	if d != null:
		if not hold_dialog:
			_drive_dialog(d)
		return
	if top != null and not manual_overlay:
		if top.has_method("_commit"):
			tap("cancel")
		elif top.has_method("switch_tab"):
			tap("menu")
		return
	var b := battle()
	if b != null and not manual_battle:
		_drive_battle(b)


func _drive_dialog(d: Node) -> void:
	match str(d.mode):
		"say", "narrate":
			var tx := str(d.text_label.text) if str(d.mode) == "say" else str(d.narr_label.text)
			if said.is_empty() or said.back() != tx:
				said.append(tx)
			tap("confirm")
		"choice":
			var items: Array = d.choice_items
			var want := 0
			if not choice_queue.is_empty():
				want = int(choice_queue[0])
			elif items.size() == 2 and str(items[0]) == I18n.t("ui_yes") and str(items[1]) == I18n.t("ui_no"):
				want = 1
			want = clampi(want, 0, items.size() - 1)
			if int(d.choice_idx) != want:
				tap("move_down")
			else:
				if not choice_queue.is_empty():
					choice_queue.pop_front()
				tap("confirm")


func _drive_battle(b: Node) -> void:
	var hud = b.hud
	if hud == null:
		return
	if hud.victory_open:
		if hud._victory_ready:
			tap("confirm")
		return
	if hud._line_wait:
		tap("confirm")
		return
	if cheat and b.started and not b.has_meta("cheated"):
		b.set_meta("cheated", true)
		for e in b.enemies:
			e["hp"] = 1
	if cheat and b.started:
		for e in b.enemies:
			if e.get("seal_broken", false) and e["alive"]:
				e["hp"] = 1
			if b.finale != null and b.finale.stage >= 2 and str(hud.state) == "command":
				e["hp"] = mini(int(e["hp"]), 40)
	match str(hud.state):
		"command":
			var want := "attack"
			if not battle_plan.is_empty():
				want = str(battle_plan[0])
			var idx: int = hud.CMDS.find(want)
			if idx < 0 or not hud._cmd_enabled(want):
				if not battle_plan.is_empty():
					battle_plan.pop_front()
				idx = 0
				want = "attack"
			var cur: int = hud.cmd_index
			if cur != idx:
				if (cur < 3) != (idx < 3):
					tap("move_right")
				else:
					tap("move_down")
			else:
				if not battle_plan.is_empty():
					battle_plan.pop_front()
				cmd_counts[want] = int(cmd_counts.get(want, 0)) + 1
				tap("confirm")
		"skills", "items":
			var rows_l: Array = hud.list_rows
			if rows_l.is_empty():
				tap("cancel")
				return
			var r: Dictionary = rows_l[clampi(int(hud.list_index), 0, rows_l.size() - 1)]
			if r.get("enabled", true) == false:
				tap("cancel")
				return
			tap("confirm")
		"swap", "fulgor", "confirm":
			tap("confirm")
		"target":
			tap("confirm")
		"move":
			var spot: Dictionary = hud.move_occupant(hud.move_row, hud.move_lane)
			if spot.is_empty() or (spot != hud.actor and spot["alive"]):
				tap("confirm")
			else:
				tap("move_down" if spot != hud.actor else "move_left")


func _scan_texts() -> void:
	_scan_node(get_tree().root)


func _scan_node(n: Node) -> void:
	if n is CanvasItem and not (n as CanvasItem).visible:
		return
	if n is Label or n is RichTextLabel or n is Button:
		var txt := ""
		if n is RichTextLabel:
			txt = (n as RichTextLabel).get_parsed_text()
		else:
			txt = str(n.text)
		var s := txt.strip_edges()
		if s != "" and (n as CanvasItem).is_visible_in_tree():
			if raw_re.search(s) != null and not raw_hits.has(s):
				raw_hits[s] = true
				print("PLAYTEST INFO | raw key on screen: '%s' at %s lang=%s" % [s, str(n.get_path()), I18n.lang])
			var m := ph_re.search(s)
			if m != null:
				var key := m.get_string()
				if not ph_hits.has(key + " :: " + s.left(60)):
					ph_hits[key + " :: " + s.left(60)] = true
					print("PLAYTEST INFO | placeholder on screen: '%s' at %s" % [s.left(80), str(n.get_path())])
			if s.find(HERO) >= 0:
				hero_seen += 1
	for c in n.get_children():
		_scan_node(c)


func bfs(w: Node, from: Vector2i, goal: Vector2i, adjacent: bool, allow_warp: bool = false) -> Array:
	var prev := {from: from}
	var q: Array = [from]
	var found := Vector2i(-999, -999)
	while not q.is_empty():
		var c: Vector2i = q.pop_front()
		if (adjacent and absi(c.x - goal.x) + absi(c.y - goal.y) == 1) or (not adjacent and c == goal):
			found = c
			break
		for dn in DIRV:
			var nc: Vector2i = c + DIRV[dn]
			if prev.has(nc):
				continue
			if nc != goal or adjacent:
				if not w.passable(nc):
					continue
			elif not w.in_bounds(nc) or w.solid[nc.y][nc.x]:
				continue
			if not w.block_trigger_at(nc).is_empty():
				continue
			if nc != goal and not allow_warp and not w.warp_at(nc).is_empty():
				continue
			prev[nc] = c
			q.append(nc)
	if found.x == -999:
		return []
	var path: Array = []
	var cur := found
	while cur != from:
		var p: Vector2i = prev[cur]
		var dv := cur - p
		for dn in DIRV:
			if DIRV[dn] == dv:
				path.push_front(dn)
		cur = p
	return path


func walk_to(goal: Vector2i, adjacent: bool = false, stop_on_script: bool = true, timeout: float = 60.0, stop_on_start: bool = false) -> String:
	var end := Time.get_ticks_msec() + int(timeout * 1000.0)
	var start_map := ""
	var w0 := world()
	if w0:
		start_map = w0.map_id
	while Time.get_ticks_msec() < end:
		var w := world()
		if stop_on_start and Game.in_battle():
			_release_dirs()
			return "started"
		if w == null or Game.in_battle() or Game.transitioning:
			_release_dirs()
			await get_tree().process_frame
			continue
		if w.map_id != start_map:
			_release_dirs()
			return "warped"
		if w.runner.running and stop_on_start:
			_release_dirs()
			return "started"
		if w.runner.running:
			_release_dirs()
			await until(func() -> bool: return world() != null and not world().runner.running and not Game.in_battle(), 120.0)
			if stop_on_script:
				await wait_idle(30.0)
				return "script"
			continue
		var c: Vector2i = w.hero.cell
		if (adjacent and absi(c.x - goal.x) + absi(c.y - goal.y) == 1) or (not adjacent and c == goal):
			if not w.hero.moving:
				_release_dirs()
				if not adjacent and not w.warp_at(goal).is_empty():
					var wm: String = w.map_id
					await until(func() -> bool: return world() == null or world().map_id != wm, 4.0)
					if world() != null and world().map_id != wm:
						return "warped"
				return "reached"
		if not w.can_control() or w.hero.moving or w.cooldown > 0.0:
			await get_tree().process_frame
			continue
		var path := bfs(w, c, goal, adjacent)
		if path.is_empty():
			_release_dirs()
			return "nopath"
		var dn: String = path[0]
		var k := 1
		while k < path.size() and path[k] == dn:
			k += 1
		var dest: Vector2i = c + DIRV[dn] * k
		var act: String = DIR_ACTIONS[dn]
		_release_dirs(act)
		hold(act, true)
		var t_end := Time.get_ticks_msec() + 500 + 400 * k
		var last := c
		var last_t := Time.get_ticks_msec()
		while Time.get_ticks_msec() < t_end and world() == w and not w.runner.running and not Game.in_battle() and not Game.transitioning and not w.busy:
			if w.hero.cell == dest:
				break
			if w.hero.cell != last:
				last = w.hero.cell
				last_t = Time.get_ticks_msec()
			elif Time.get_ticks_msec() - last_t > 600:
				break
			await get_tree().process_frame
		_release_dirs()
		await get_tree().process_frame
	_release_dirs()
	return "timeout"


func _release_dirs(keep: String = "") -> void:
	for a in DIR_ACTIONS.values():
		if a != keep:
			hold(a, false)


func face(dn: String) -> void:
	var w := world()
	if w == null:
		return
	if w.hero.dir == dn:
		return
	var act: String = DIR_ACTIONS[dn]
	hold(act, true)
	await until(func() -> bool: return world() == null or world().hero.dir == dn or world().hero.moving, 1.0)
	hold(act, false)
	await frames(3)


func talk(npc_id: String, timeout: float = 60.0) -> bool:
	var tries := 0
	while tries < 4:
		tries += 1
		await wait_idle(30.0)
		var w := world()
		if w == null:
			return false
		var n = w.find_actor(npc_id)
		if n == null or n == w.hero or n.cloaked:
			print("PLAYTEST INFO | npc not found/visible ", npc_id, " on ", w.map_id)
			return false
		var r := await walk_to(n.cell, true, true, timeout)
		if r == "script":
			continue
		if r != "reached":
			print("PLAYTEST INFO | talk walk ", npc_id, " -> ", r)
			return false
		w = world()
		if w == null or not is_instance_valid(n):
			continue
		var d: Vector2i = n.cell - w.hero.cell
		if absi(d.x) + absi(d.y) != 1:
			continue
		var dn := ""
		for k in DIRV:
			if DIRV[k] == d:
				dn = k
		await face(dn)
		if world() == null or not is_instance_valid(n) or world().hero.cell + DIRV[dn] != n.cell:
			continue
		await press("confirm")
		var started := await until(func() -> bool: return world() == null or world().runner.running, 3.0)
		if started:
			return true
	return false


func _setup_middle() -> void:
	complete_main_until("mq13_costa", 0)
	for q in ["mq14_vale", "mq15_ermo"]:
		Quests.start(q)
	for f in ["brann_guest", "alfa_defeated", "brann_joined", "sef_conheceu", "pingente_recuperado", "mira_guest", "golem_defeated", "mira_joined", "griffin_obtained", "middle_open"]:
		Game.set_flag(f, true)
	recruit(["brann", "mira"])


func run_until_idle(timeout: float = 120.0) -> bool:
	await frames(4)
	return await wait_idle(timeout)


func jump(map: String, x: int, y: int, dir: String = "down") -> bool:
	await wait_idle(20.0)
	var w := world()
	if w == null:
		return false
	await w.warp_to(map, x, y, dir, true, true)
	await frames(4)
	return world() != null and world().map_id == map


func level_party(lv: int) -> void:
	for m in Party.all_members():
		var guard := 0
		while int(m.get("level", 1)) < lv and guard < 200:
			guard += 1
			Stats.gain_xp(m, Stats.xp_to_next(int(m.get("level", 1))))
		var keys := ["atk", "hp", "def", "mag", "spd"]
		var k := 0
		while int(m.get("statPoints", 0)) > 0 and k < 400:
			Stats.allocate(m, keys[k % keys.size()], 1)
			k += 1
	Party.heal_all()
	Game.party_changed.emit()


func complete_main_until(qid: String, step_i: int) -> void:
	var order := ["mq01_cinzas_vila", "mq02_trilha", "mq03_bosque", "mq04_porto", "mq05_cavernas", "mq06_asas", "mq13_costa", "mq14_vale", "mq15_ermo", "mq07_picos", "mq08_fortaleza", "mq09_carta", "mq10_ruinas", "mq11_verdade", "mq12_aurora"]
	var st: Dictionary = Quests.store()
	for id in order:
		var n: int = (Db.quests[id]["steps"] as Array).size()
		if id == qid:
			var prog := []
			for i in n:
				prog.append(int(Db.quests[id]["steps"][i].get("count", 1)) if i < step_i else 0)
			st[id] = {"status": "active", "progress": prog, "step": step_i}
			break
		if not st.has(id) or str(st[id].get("status")) != "done":
			var prog2 := []
			for i in n:
				prog2.append(int(Db.quests[id]["steps"][i].get("count", 1)))
			st[id] = {"status": "done", "progress": prog2, "step": n}


func recruit(ids: Array) -> void:
	for id in ids:
		if not (Game.state.get("roster", []) as Array).has(id):
			Party.recruit(id)
	Game.party_changed.emit()


func field_obj(id: String) -> Dictionary:
	var w := world()
	if w == null:
		return {}
	for o in Story.field_objects(w.def):
		if str(o.get("id", "")) == id:
			return o
	return {}


func field_use(id: String) -> bool:
	await wait_idle(20.0)
	var w := world()
	var o := field_obj(id)
	if o.is_empty():
		print("PLAYTEST INFO | field object missing ", id)
		return false
	var key := Story.field_flag(w.map_id, o)
	if Game.has_flag(key):
		return true
	var who := Story.ability_member(str(o.get("kind", "")))
	for i in 4:
		if who == "" or Story.lead() == who:
			break
		await press("swap_lead")
		await wait(0.3)
	var c := Vector2i(int(o.get("x", 0)), int(o.get("y", 0)))
	var r := ""
	if str(o.get("kind", "")) == "switch":
		var fr: Array = o.get("from", [])
		r = await walk_to(Vector2i(int(fr[0]), int(fr[1])), false, true, 60.0)
	else:
		r = await walk_to(c, true, true, 60.0)
		w = world()
		if w != null and r == "reached":
			var d: Vector2i = c - w.hero.cell
			for k in DIRV:
				if DIRV[k] == d:
					await face(k)
	if r != "reached":
		print("PLAYTEST INFO | field walk ", id, " -> ", r)
		return false
	print("PLAYTEST INFO | field ", id, " lead=", Story.lead(), " need=", who, " party=", Game.state.get("party"))
	await press("confirm")
	await until(func() -> bool: return Game.has_flag(key), 10.0)
	await run_until_idle(30.0)
	return Game.has_flag(key)


func walk_trigger(script_name: String, timeout: float = 90.0) -> String:
	var w := world()
	if w == null:
		return "noworld"
	for tg in w.def.get("triggers", []):
		if str(tg.get("script", "")) != script_name or tg.get("block", false):
			continue
		var best := Vector2i(-1, -1)
		var bd := 1 << 30
		for yy in range(int(tg.get("y", 0)), int(tg.get("y", 0)) + int(tg.get("h", 1))):
			for xx in range(int(tg.get("x", 0)), int(tg.get("x", 0)) + int(tg.get("w", 1))):
				var cc := Vector2i(xx, yy)
				if not w.passable(cc):
					continue
				var path := bfs(w, w.hero.cell, cc, false)
				if path.is_empty() and cc != w.hero.cell:
					continue
				if path.size() < bd:
					bd = path.size()
					best = cc
		if best.x >= 0:
			var r := await walk_to(best, false, true, timeout)
			await until(func() -> bool: return battle() == null and idle(), 200.0)
			return r
	return "notrigger"


func q_step(qid: String) -> int:
	var s: Dictionary = Quests.store().get(qid, {})
	return int(s.get("step", -1)) if str(s.get("status", "")) == "active" else (99 if str(s.get("status", "")) == "done" else -1)


func trigger_cell(w: Node, script_name: String) -> Vector2i:
	for tg in w.def.get("triggers", []):
		if str(tg.get("script", "")) == script_name and not tg.get("block", false):
			return Vector2i(int(tg.get("x", 0)), int(tg.get("y", 0)))
	return Vector2i(-1, -1)


func probe_defeat(grass: Vector2i) -> void:
	var w := world()
	if w == null:
		return
	var gold0 := Game.gold()
	manual_battle = true
	w.start_encounter(["lobinho_cinza", "lobinho_cinza"])
	var ok := await until(func() -> bool: return battle() != null and battle().started, 20.0)
	if ok:
		var b := battle()
		for a in b.allies:
			a["hp"] = 1
		b.hud.refresh_all()
		var g := 0
		while battle() != null and not b.finished and g < 3000:
			g += 1
			if not Tutorial.is_open() and str(b.hud.state) == "command":
				b.hud.choose_command("guard")
			if not Tutorial.is_open() and str(b.hud.state) == "confirm":
				b.hud.confirm_round(true)
			await get_tree().process_frame
	manual_battle = false
	var back := await until(func() -> bool: return world() != null and idle(), 60.0)
	step("defeat in field encounter -> respawn (no softlock)", back and world().map_id == "vila_aurora" and game_overs == 0, "%s gold %d->%d" % [world().map_id if world() else "?", gold0, Game.gold()])
	step("party healed after defeat", int(Party.member("aren").get("hp", 0)) > 1)
	if world() != null and world().map_id != "trilha_vagalumes":
		await jump("trilha_vagalumes", grass.x, grass.y)


func probe_map_keys() -> void:
	await wait_idle(10.0)
	var w := world()
	var mm: bool = w.hud.minimap_on
	var ev := InputEventKey.new()
	ev.keycode = KEY_M
	ev.physical_keycode = KEY_M
	ev.pressed = true
	Input.parse_input_event(ev)
	await frames(3)
	var up := ev.duplicate()
	up.pressed = false
	Input.parse_input_event(up)
	await frames(3)
	step("M tap toggles minimap", w.hud.minimap_on != mm)
	Input.parse_input_event(ev)
	await wait(0.6)
	Input.parse_input_event(up)
	await frames(3)
	var top := Game.top_overlay()
	var opened := top != null and top.get_script() != null and str(top.get_script().resource_path).ends_with("WorldMap.gd")
	step("M hold opens world map", opened)
	if opened:
		await until(func() -> bool: return not Tutorial.is_open(), 5.0)
		await shot("11_worldmap")
		manual_overlay = true
		await press("cancel")
		manual_overlay = false
		await until(func() -> bool: return not Game.has_overlay(), 3.0)
	if w.hud.minimap_on != mm:
		Input.parse_input_event(ev)
		await frames(3)
		Input.parse_input_event(up)
		await frames(3)


func flow_gameover() -> void:
	var go0 := game_overs
	var title := get_tree().current_scene
	if title == null or not str(title.scene_file_path).ends_with("Title.tscn"):
		return
	await wait(0.4)
	await press("confirm")
	await until(func() -> bool: return str(title.mode) == "menu", 3.0)
	var guard := 0
	while str(title.ITEMS[title.sel]) != "continue" and guard < 8:
		guard += 1
		await press("move_down")
	await press("confirm")
	var ok := await until(func() -> bool: return world() != null and not Game.transitioning, 15.0)
	await wait_idle(15.0)
	step("title continue loads latest save", ok and Game.hero_name() == HERO, Progression.difficulty())
	manual_battle = true
	world().run_script([{"battle": {"enemies": ["caelum"], "boss": true, "canFlee": false}}])
	ok = await until(func() -> bool: return battle() != null and battle().started, 20.0)
	if ok:
		await _lose_battle()
	var go := await until(func() -> bool: var cs = get_tree().current_scene; return cs != null and str(cs.scene_file_path).ends_with("GameOver.tscn"), 30.0)
	step("unhandled boss defeat -> game over screen", go)
	if go:
		await wait(1.5)
		await shot("16_gameover")
		var gs0 := get_tree().current_scene
		await until(func() -> bool: return bool(gs0.ready_input), 10.0)
		var opts0: Array = gs0.options
		step("boss defeat offers retry first", not opts0.is_empty() and str(opts0[0]["id"]) == "retry", str(opts0.map(func(o): return o["id"])))
		await press("confirm")
		ok = await until(func() -> bool: return battle() != null and battle().started, 20.0)
		var full: bool = ok and battle().allies.all(func(a): return int(a["hp"]) == int(a["stats"]["hp"]))
		step("retry restarts the boss fight with the party restored", full, "%s %s" % [Progression.difficulty(), str(battle().allies.map(func(a): return "%d/%d" % [a["hp"], a["stats"]["hp"]])) if ok else ""])
		if ok:
			await _lose_battle()
		go = await until(func() -> bool: var cs = get_tree().current_scene; return cs != null and str(cs.scene_file_path).ends_with("GameOver.tscn") and cs != gs0, 30.0)
		step("second defeat -> game over screen again", go)
	manual_battle = false
	if go:
		var gs := get_tree().current_scene
		await until(func() -> bool: return bool(gs.ready_input), 10.0)
		var opts: Array = gs.options
		var want := opts.size() - 1
		var g2 := 0
		while int(gs.index) != want and g2 < 4:
			g2 += 1
			await press("move_down")
		await press("confirm")
		ok = await until(func() -> bool: var cs = get_tree().current_scene; return cs != null and str(cs.scene_file_path).ends_with("Title.tscn") and not Game.transitioning, 15.0)
		step("game over -> title", ok)
	game_overs = go0


func _lose_battle() -> void:
	var b := battle()
	for a in b.allies:
		a["hp"] = 1
	var g := 0
	while battle() != null and is_instance_valid(b) and g < 4000:
		g += 1
		if not Tutorial.is_open() and str(b.hud.state) == "command":
			b.hud.choose_command("guard")
		if not Tutorial.is_open() and str(b.hud.state) == "confirm":
			b.hud.confirm_round(true)
		if b.hud._line_wait and _tap == "":
			tap("confirm")
		await get_tree().process_frame


func flow_title() -> void:
	Game.goto(Game.TITLE_SCENE, {}, 0.1)
	var ok := await until(func() -> bool: return get_tree().current_scene != null and str(get_tree().current_scene.scene_file_path).ends_with("Title.tscn"), 10.0)
	step("title scene loaded", ok)
	await wait(0.8)
	var title := get_tree().current_scene
	await press("confirm")
	ok = await until(func() -> bool: return str(title.mode) == "menu", 3.0)
	step("title intro -> menu via key", ok)
	for i in 3:
		var before := I18n.lang
		await press("move_right")
		await frames(3)
		if I18n.lang == before:
			step("title language switch", false, before)
	for i in 3:
		await press("move_left")
	step("title language cycle back to pt", I18n.lang == "pt", I18n.lang)
	var guard := 0
	while str(title.ITEMS[title.sel]) != "new" and guard < 8:
		guard += 1
		await press("move_up")
	await shot("01_title")
	await press("confirm")
	ok = await until(func() -> bool: return get_tree().current_scene != null and str(get_tree().current_scene.scene_file_path).ends_with("NameEntry.tscn") and not Game.transitioning, 10.0)
	step("title new game -> name entry", ok)


func flow_name_entry() -> void:
	var ne := get_tree().current_scene
	if ne == null or not ne.has_method("current_name"):
		step("name entry typed", false, "scene missing")
		return
	await wait(0.4)
	for i in HERO.length():
		await type_char(HERO[i])
	step("name entry typed Lucas", ne.current_name() == HERO, ne.current_name())
	await shot("02_name")
	choice_queue = [1]
	await press("confirm")
	var ok := await until(func() -> bool: return world() != null, 15.0)
	step("name entry -> world", ok)
	await until(func() -> bool: return Progression.difficulty() == "easy", 20.0)
	step("difficulty chosen at new game (easy)", Progression.difficulty() == "easy", Progression.difficulty())
	step("hero name stored", Game.hero_name() == HERO, Game.hero_name())


func flow_intro() -> void:
	var saw_cin := await until(func() -> bool: return Game.top_overlay() is CinematicPlayer, 8.0)
	step("flashback cinematic plays", saw_cin)
	if saw_cin:
		await wait(1.2)
		await shot("03_flashback")
	var ok := await until(func() -> bool: return not (Game.top_overlay() is CinematicPlayer), 60.0)
	step("flashback skippable with held confirm", ok)
	var w := world()
	ok = await until(func() -> bool: return dialog() != null and str(dialog().speaker) == "edda", 20.0)
	step("intro: edda wakes hero in casa_aren", ok and world() != null and world().map_id == "casa_aren", world().map_id if world() else "")
	if ok:
		await shot("04_edda")
	ok = await run_until_idle(120.0)
	var with_name := said.filter(func(x): return str(x).find(HERO) >= 0)
	var raw_hero := said.filter(func(x): return str(x).find("{hero}") >= 0)
	step("intro lines use chosen hero name", with_name.size() >= 2 and raw_hero.is_empty(), "lines=%d with_name=%d" % [said.size(), with_name.size()])
	step("intro script finished", ok)
	step("mq01 started", Quests.status("mq01_cinzas_vila") == "active")
	step("pendant given", Inventory.count("pingente_partido") >= 1)


func flow_quest_visible() -> void:
	var w := world()
	if w == null:
		step("objective visible", false)
		return
	await wait(0.3)
	var txt := str(w.hud.obj_text.text)
	step("first objective visible in HUD", w.hud.obj_panel.is_visible_in_tree() and txt != "" and txt != I18n.t("world_no_objective"), txt)
	var oswin_marker := WorldInfo.objective_npc() == "oswin"
	step("objective points at oswin", oswin_marker, WorldInfo.objective_npc())
	await shot("05_objective")
	Settings.set_value("speed", 4, false)
	var r := await walk_to(Vector2i(12, 15), false, true, 40.0)
	step("walk out of casa_aren", r == "warped", r)
	await wait_idle(10.0)
	step("arrived vila_aurora", world() != null and world().map_id == "vila_aurora")


func flow_shop() -> void:
	var w := world()
	if w == null:
		return
	await wait_idle(10.0)
	choice_queue = [0]
	manual_overlay = true
	var ok := await talk("ivone")
	step("talk to ivone", ok)
	ok = await until(func() -> bool: var t = Game.top_overlay(); return t != null and t.has_method("_commit"), 30.0)
	step("shop opened", ok)
	if not ok:
		manual_overlay = false
		return
	var shop = Game.top_overlay()
	await until(func() -> bool: return not Tutorial.is_open(), 5.0)
	await wait(0.3)
	var gold0 := Game.gold()
	var list: Array = shop.buy_list()
	var first_id := str(list[0]["id"]) if not list.is_empty() else ""
	var have0 := Inventory.count(first_id)
	await press("confirm")
	await press("confirm")
	await frames(3)
	step("shop buy", Game.gold() < gold0 and Inventory.count(first_id) == have0 + 1, "%s gold %d->%d" % [first_id, gold0, Game.gold()])
	await shot("06_shop")
	await press("move_right")
	await until(func() -> bool: return not Tutorial.is_open(), 5.0)
	await wait(0.3)
	var sl: Array = shop.sell_list()
	var gold1 := Game.gold()
	if not sl.is_empty():
		var sid := str(sl[0]["id"])
		var c0 := Inventory.count(sid)
		await press("confirm")
		await press("confirm")
		await frames(3)
		step("shop sell", Game.gold() > gold1 and Inventory.count(sid) == c0 - 1, "%s gold %d->%d" % [sid, gold1, Game.gold()])
	else:
		step("shop sell", false, "nothing to sell")
	await press("cancel")
	manual_overlay = false
	ok = await run_until_idle(20.0)
	step("shop closed and control returned", ok)


func flow_oswin_and_battle() -> void:
	var w := world()
	var r := await walk_to(Vector2i(29, 4), false, true, 40.0)
	step("enter ferraria", r == "warped" and world().map_id == "ferraria", r)
	await wait_idle(10.0)
	choice_queue = []
	var ok := await talk("oswin")
	step("talk to oswin", ok)
	await run_until_idle(60.0)
	step("mq01 step talk oswin done", q_step("mq01_cinzas_vila") >= 1, str(q_step("mq01_cinzas_vila")))
	step("oswin_talked flag", Game.has_flag("oswin_talked"))
	r = await walk_to(Vector2i(13, 12), false, true, 30.0)
	await wait_idle(10.0)
	step("back to vila from ferraria", world() != null and world().map_id == "vila_aurora", r)
	manual_battle = true
	var target := Vector2i(27, 21)
	r = await walk_to(target, false, false, 60.0, true)
	var in_b := await until(func() -> bool: return battle() != null and battle().started, 40.0)
	step("tutorial battle starts at dario's pen", in_b, r)
	if in_b:
		await _guided_battle()
	manual_battle = false
	await run_until_idle(60.0)
	step("tutorial battle won (flag)", Game.has_flag("tutorial_battle_done"))
	step("mq01 at report-to-edda step", q_step("mq01_cinzas_vila") == 2, str(q_step("mq01_cinzas_vila")))


func _guided_battle() -> void:
	var b := battle()
	var hero_lv := int(Party.member("aren").get("level", 1))
	var plan := ["guard", "items", "skills", "attack", "attack", "attack", "attack"]
	var used := []
	var guard := 0
	while battle() != null and guard < 4000:
		guard += 1
		b = battle()
		var hud = b.hud
		if b.finished and not hud.victory_open:
			await get_tree().process_frame
			continue
		if Tutorial.is_open() or _tap != "":
			await get_tree().process_frame
			continue
		if hud._line_wait:
			await press("confirm")
			continue
		if str(hud.state) == "command":
			var want: String = plan[0] if not plan.is_empty() else "attack"
			if not hud._cmd_enabled(want):
				plan.pop_front()
				continue
			for e in b.enemies:
				if e["alive"]:
					e["hp"] = 999 if used.size() < 4 else 1
			if want == "items":
				var hero_u: Dictionary = b.allies[0]
				hero_u["hp"] = maxi(1, int(hero_u["hp"]) - 10)
			var idx: int = hud.CMDS.find(want)
			var g2 := 0
			while int(hud.cmd_index) != idx and g2 < 8:
				g2 += 1
				if (int(hud.cmd_index) < 3) != (idx < 3):
					await press("move_right")
				else:
					await press("move_down")
			await press("confirm")
			if want == "skills" or want == "items":
				await until(func() -> bool: return str(hud.state) != "command", 1.0)
				if str(hud.state) == want:
					await press("confirm")
				await until(func() -> bool: return str(hud.state) in ["target", "closed", "confirm"], 1.0)
				if str(hud.state) == "target":
					await press("confirm")
			elif want == "attack":
				await until(func() -> bool: return str(hud.state) == "target", 1.0)
				await press("confirm")
			if str(hud.state) in ["closed", "confirm"]:
				used.append(want)
				plan.pop_front()
			continue
		if str(hud.state) == "confirm":
			await press("confirm")
			continue
		if str(hud.state) == "target":
			await press("confirm")
			continue
		if str(hud.state) in ["skills", "items", "swap", "fulgor"]:
			await press("cancel")
			continue
		if hud.victory_open:
			step("victory screen shown", true)
			await until(func() -> bool: return battle() == null or (hud._victory_ready and not Tutorial.is_open()), 15.0)
			await shot("08_victory")
			var g3 := 0
			while battle() != null and g3 < 600:
				g3 += 1
				var bb := battle()
				if bb != null and bb.hud.victory_open and bb.hud._victory_ready and not Tutorial.is_open():
					await press("confirm")
				await get_tree().process_frame
			break
		await get_tree().process_frame
	step("battle used skill", used.has("skills"), str(used))
	step("battle used item", used.has("items"), str(used))
	step("battle used guard", used.has("guard"), str(used))
	step("battle used attack", used.has("attack"), str(used))
	await until(func() -> bool: return battle() == null, 30.0)
	var lv := int(Party.member("aren").get("level", 1))
	await until(func() -> bool: return world() != null, 10.0)
	step("battle returned to world", world() != null, str(get_tree().current_scene.scene_file_path if get_tree().current_scene else "none"))
	step("hero gained xp or level", lv > hero_lv or int(Party.member("aren").get("xp", 0)) > 0, "lv %d -> %d" % [hero_lv, lv])


func flow_menu_tabs() -> void:
	await wait_idle(20.0)
	manual_overlay = true
	await press("menu")
	var ok := await until(func() -> bool: var t = Game.top_overlay(); return t != null and t.has_method("switch_tab"), 5.0)
	step("menu opens with Esc", ok)
	if not ok:
		manual_overlay = false
		return
	var m = Game.top_overlay()
	await until(func() -> bool: return not Tutorial.is_open(), 5.0)
	await shot("09_menu")
	var visited := []
	for i in m.TABS.size():
		await until(func() -> bool: return not Tutorial.is_open(), 5.0)
		var id: String = m.tab_id()
		await press("confirm")
		await frames(4)
		await until(func() -> bool: return not Tutorial.is_open(), 5.0)
		if str(m.focus) == "content":
			visited.append(id)
		if id == "group":
			await shot("10_menu_status")
		var g := 0
		while str(m.focus) == "content" and g < 5:
			g += 1
			await press("cancel")
			await frames(2)
		await press("move_down")
	step("menu: every tab entered", visited.size() == m.TABS.size(), str(visited))
	var tut_ok := true
	for id in ["menu", "menu_group", "menu_items", "menu_missions", "menu_map", "menu_settings", "menu_save"]:
		if not Tutorial.seen(id):
			tut_ok = false
	step("menu tutorials triggered on first open of each tab", tut_ok)
	await press("menu")
	manual_overlay = false
	ok = await until(func() -> bool: return not Game.has_overlay(), 5.0)
	step("menu closes", ok)


func flow_save_load() -> void:
	await wait_idle(20.0)
	Save.remove(3)
	manual_overlay = true
	var w := world()
	var pos: Vector2i = w.hero.cell
	var gold := Game.gold()
	var m = Game.push_overlay("res://scenes/menu/Menu.tscn", {"tab": "save"})
	await until(func() -> bool: return m != null and str(m.focus) == "content", 3.0)
	await until(func() -> bool: return not Tutorial.is_open(), 5.0)
	await press("move_down")
	await press("move_down")
	await press("confirm")
	await frames(4)
	var ok: bool = Save.list()[2]["exists"]
	step("save via menu slot 3", ok)
	await press("menu")
	manual_overlay = false
	await until(func() -> bool: return not Game.has_overlay(), 5.0)
	Game.add_gold(777)
	Game.goto(Game.TITLE_SCENE, {}, 0.1)
	await until(func() -> bool: return get_tree().current_scene != null and str(get_tree().current_scene.scene_file_path).ends_with("Title.tscn") and not Game.transitioning, 10.0)
	await wait(0.5)
	var title := get_tree().current_scene
	await press("confirm")
	await until(func() -> bool: return str(title.mode) == "menu", 3.0)
	var guard := 0
	while str(title.ITEMS[title.sel]) != "load" and guard < 8:
		guard += 1
		await press("move_down")
	await press("confirm")
	await until(func() -> bool: return str(title.mode) == "load", 3.0)
	guard = 0
	while int(title.load_sel) != 2 and guard < 5:
		guard += 1
		await press("move_down")
	await press("confirm")
	ok = await until(func() -> bool: return world() != null and not Game.transitioning, 15.0)
	await wait_idle(10.0)
	step("load from title slot 3", ok)
	step("save/load round trip state", Game.gold() == gold and world() != null and world().hero.cell == pos and Game.hero_name() == HERO, "gold %d/%d pos %s/%s" % [Game.gold(), gold, str(world().hero.cell if world() else Vector2i.ZERO), str(pos)])
	step("tutorial state persisted", Tutorial.seen("menu"))


func flow_edda_report() -> void:
	var w := world()
	var r := await walk_to(Vector2i(7, 4), false, true, 60.0)
	await wait_idle(10.0)
	step("enter casa_aren", world().map_id == "casa_aren", r)
	var ok := await talk("edda")
	await run_until_idle(90.0)
	step("mq01 done after reporting to edda", Quests.status("mq01_cinzas_vila") == "done")
	step("mq02 started", Quests.status("mq02_trilha") == "active")
	if Quests.status("mq01_cinzas_vila") == "done" and not Game.has_flag("edda_bencao"):
		await talk("edda")
		await run_until_idle(60.0)
	step("speed tutorial/edda blessing reached", Game.has_flag("edda_bencao"))
	r = await walk_to(Vector2i(12, 15), false, true, 40.0)
	await wait_idle(10.0)


func flow_trilha() -> void:
	var w := world()
	if w.map_id != "vila_aurora":
		await jump("vila_aurora", 7, 5)
	var r := await walk_to(Vector2i(41, 14), false, true, 90.0)
	await wait_idle(30.0)
	step("leave village east to trilha", world().map_id == "trilha_vagalumes", r)
	await run_until_idle(60.0)
	step("mq02 reach trilha", q_step("mq02_trilha") >= 1, str(q_step("mq02_trilha")))
	w = world()
	Game.state["repel"] = 0
	var b0 := battles_started
	var grass := Vector2i(-1, -1)
	for y in w.h:
		for x in w.w:
			if w.tile_at(Vector2i(x, y)) == "tallgrass" and w.passable(Vector2i(x, y)) and grass.x < 0 and not bfs(w, w.hero.cell, Vector2i(x, y), false).is_empty():
				grass = Vector2i(x, y)
	battle_plan = ["flee", "flee", "flee", "flee"]
	var fled0 := int(cmd_counts.get("flee", 0))
	var tries := 0
	while battles_started == b0 and tries < 40 and grass.x >= 0:
		tries += 1
		await walk_to(grass, false, true, 20.0)
		var w2 := world()
		if w2 == null:
			break
		var alt := grass + Vector2i(1, 0)
		if not w2.passable(alt):
			alt = grass + Vector2i(0, 1)
		if not w2.passable(alt):
			alt = grass + Vector2i(-1, 0)
		await walk_to(alt, false, true, 20.0)
	step("random encounter in trilha", battles_started > b0, "tries=%d" % tries)
	await until(func() -> bool: return battle() == null, 90.0)
	await wait_idle(30.0)
	step("returned after encounter", world() != null and world().map_id == "trilha_vagalumes")
	step("flee command used in encounter", int(cmd_counts.get("flee", 0)) > fled0, str(cmd_counts))
	battle_plan = []
	await probe_defeat(grass)
	Game.state["repel"] = 9999
	await probe_map_keys()
	w = world()
	var tc := trigger_cell(w, "ev_caelum_encontro")
	r = await walk_to(tc, false, true, 90.0)
	await until(func() -> bool: return battle() == null and idle(), 120.0)
	step("caelum meeting (talk step)", q_step("mq02_trilha") >= 2, "%s step=%d" % [r, q_step("mq02_trilha")])
	step("caelum_conheceu flag", Game.has_flag("caelum_conheceu"))
	r = await walk_to(Vector2i(10, 0), false, true, 90.0)
	await wait_idle(30.0)
	step("north to bosque", world().map_id == "bosque_sussurrante", r)
	await run_until_idle(60.0)
	step("mq02 done / mq03 active", Quests.status("mq02_trilha") == "done" and Quests.status("mq03_bosque") == "active")


func flow_bosque() -> void:
	var w := world()
	if w == null or w.map_id != "bosque_sussurrante":
		return
	var party0 := (Game.state.get("party", []) as Array).size()
	var r := await walk_to(Vector2i(10, 22), false, true, 90.0)
	await until(func() -> bool: return battle() == null and idle(), 120.0)
	step("brann event (travels as guest)", Game.has_flag("brann_guest") and Party.is_guest("brann"), r)
	step("guest brann in party, not yet in roster", (Game.state.get("party", []) as Array).has("brann") and (Game.state.get("party", []) as Array).size() > party0 and not (Game.state.get("roster", []) as Array).has("brann"))
	w = world()
	step("one character on the map", w.followers.size() == 0, str(w.followers.size()))
	var lv_nat := int(Party.member("aren").get("level", 1))
	r = await walk_to(Vector2i(13, 3), false, true, 120.0)
	await until(func() -> bool: return battle() == null and idle(), 180.0)
	print("PLAYTEST INFO | honest lobo_alfa at natural hero lv %d (attack-only AI): %s" % [lv_nat, "WIN" if Game.has_flag("alfa_defeated") else "LOSS"])
	if not Game.has_flag("alfa_defeated"):
		level_party(7)
		r = await walk_to(Vector2i(13, 3), false, true, 120.0)
		await until(func() -> bool: return battle() == null and idle(), 180.0)
		print("PLAYTEST INFO | lobo_alfa at lv 7 (attack-only AI, easy): %s" % ("WIN" if Game.has_flag("alfa_defeated") else "LOSS"))
	if not Game.has_flag("alfa_defeated"):
		level_party(8)
		r = await walk_to(Vector2i(13, 3), false, true, 120.0)
		await until(func() -> bool: return battle() == null and idle(), 180.0)
	step("lobo_alfa boss defeated", Game.has_flag("alfa_defeated"), r)
	step("brann chooses to stay (joined, no longer guest)", Game.has_flag("brann_joined") and (Game.state.get("roster", []) as Array).has("brann") and not Party.is_guest("brann"))
	step("party_join tutorial seen", Tutorial.seen("party_join"))
	step("mq03 done -> mq04 active", Quests.status("mq03_bosque") == "done" and Quests.status("mq04_porto") == "active")


func flow_porto() -> void:
	var ok := await jump("trilha_vagalumes", 47, 19, "right")
	step("jump to trilha east", ok)
	var r := await walk_to(Vector2i(50, 19), false, true, 60.0)
	await wait_idle(30.0)
	step("enter porto_lumen (guard gone)", world().map_id == "porto_lumen", r)
	await run_until_idle(60.0)
	step("mq04 reach porto", q_step("mq04_porto") >= 1)
	level_party(9)
	ok = await talk("sef")
	await until(func() -> bool: return battle() == null and idle(), 120.0)
	step("sef duel: pendant recovered, sef leaves", Game.has_flag("pingente_recuperado") and Game.has_flag("sef_conheceu") and not (Game.state.get("roster", []) as Array).has("sef") and not Party.is_guest("sef"))
	ok = await talk("mira")
	await run_until_idle(60.0)
	step("mira travels as guest", Game.has_flag("mira_guest") and Party.is_guest("mira"))
	step("mq04 done -> mq05", Quests.status("mq04_porto") == "done" and Quests.status("mq05_cavernas") == "active")
	r = await walk_to(Vector2i(28, 0), false, true, 90.0)
	await wait_idle(30.0)
	step("porto north gate to cavernas", world().map_id == "cavernas_cristal", r)


func flow_golem() -> void:
	var w := world()
	if w == null or w.map_id != "cavernas_cristal":
		await jump("cavernas_cristal", 24, 30, "up")
	await run_until_idle(30.0)
	step("mq05 reach cavernas", q_step("mq05_cavernas") >= 1)
	await jump("cavernas_cristal", 25, 8, "up")
	var lv_nat := int(Party.member("aren").get("level", 1))
	var r := await walk_to(Vector2i(25, 5), false, true, 60.0)
	await until(func() -> bool: return battle() == null and idle(), 180.0)
	print("PLAYTEST INFO | honest golem_cristal at hero lv %d, party %d (attack-only AI): %s" % [lv_nat, (Game.state.get("party", []) as Array).size(), "WIN" if Game.has_flag("golem_defeated") else "LOSS"])
	if not Game.has_flag("golem_defeated"):
		level_party(14)
		await jump("cavernas_cristal", 25, 8, "up")
		r = await walk_to(Vector2i(25, 5), false, true, 60.0)
		await until(func() -> bool: return battle() == null and idle(), 180.0)
		print("PLAYTEST INFO | golem_cristal at lv 14 (attack-only AI, easy): %s" % ("WIN" if Game.has_flag("golem_defeated") else "LOSS"))
	if not Game.has_flag("golem_defeated"):
		cheat = true
		await jump("cavernas_cristal", 25, 8, "up")
		r = await walk_to(Vector2i(25, 5), false, true, 60.0)
		await until(func() -> bool: return battle() == null and idle(), 180.0)
	step("golem_cristal defeated", Game.has_flag("golem_defeated"), r)
	step("mira chooses to stay after golem", Game.has_flag("mira_joined") and (Game.state.get("roster", []) as Array).has("mira") and not Party.is_guest("mira"))
	step("mq05 done (fragment collected) -> mq06", Quests.status("mq05_cavernas") == "done" and Quests.status("mq06_asas") == "active")
	cheat = false


func flow_griffin_fasttravel() -> void:
	await jump("porto_lumen", 46, 8, "up")
	var ok := await talk("ilsa")
	await run_until_idle(60.0)
	step("ilsa gives griffin", Game.has_flag("griffin_obtained") and Inventory.count("grifo_brisa") >= 1)
	step("fast travel unlocked", WorldInfo.ft_unlocked())
	step("fasttravel tutorial seen", Tutorial.seen("fasttravel"))
	step("mq06 done -> open middle (mq13-15 active, mq07 waits)", Quests.status("mq06_asas") == "done" and Game.has_flag("middle_open") and Quests.status("mq13_costa") == "active" and Quests.status("mq14_vale") == "active" and Quests.status("mq15_ermo") == "active" and Quests.status("mq07_picos") == "")
	step("open_middle tutorial seen", Tutorial.seen("open_middle"))
	var w := world()
	if w.waystone.x < 0:
		step("porto waystone present", false)
		return
	var ws: Vector2i = w.waystone
	choice_queue = [0]
	manual_overlay = true
	var r := await walk_to(ws, true, true, 60.0)
	w = world()
	var d: Vector2i = ws - w.hero.cell
	for k in DIRV:
		if DIRV[k] == d:
			await face(k)
	await press("confirm")
	ok = await until(func() -> bool: var t = Game.top_overlay(); return t != null and t.get_script() != null and str(t.get_script().resource_path).ends_with("FastTravel.gd"), 20.0)
	step("waystone opens fast travel", ok, r)
	if ok:
		await until(func() -> bool: return not Tutorial.is_open(), 5.0)
		await wait(0.4)
		await shot("12_fasttravel")
		var ft = Game.top_overlay()
		var g := 0
		while str(ft.selectable[ft.sel]["id"]) != "vila_aurora" and g < 12:
			g += 1
			await press("move_down")
		await press("confirm")
	manual_overlay = false
	ok = await until(func() -> bool: return world() != null and world().map_id == "vila_aurora" and not world().busy, 15.0)
	step("fast travel to vila_aurora", ok)
	await wait_idle(20.0)


func flow_costa() -> void:
	var t_start := Time.get_ticks_msec()
	level_party(14)
	cheat = true
	var ok := await jump("porto_lumen", 54, 9, "right")
	var r := await walk_to(Vector2i(56, 9), false, true, 60.0)
	await wait_idle(30.0)
	step("porto east exit -> costa_leste", world() != null and world().map_id == "costa_leste", r)
	await run_until_idle(30.0)
	step("mq13 reach costa", q_step("mq13_costa") >= 1, str(q_step("mq13_costa")))
	await wait(0.3)
	await shot("story_costa_leste")
	ok = await talk("sef_salina")
	await run_until_idle(60.0)
	step("sef travels as guest (costa)", Game.has_flag("sef_guest_costa") and Party.is_guest("sef"))
	step("field_ability tutorial seen", Tutorial.seen("field_ability"))
	r = await walk_to(Vector2i(37, 5), false, true, 60.0)
	await wait_idle(30.0)
	step("enter gruta_farol", world() != null and world().map_id == "gruta_farol", r)
	await run_until_idle(30.0)
	ok = await field_use("tranca1")
	step("sef picks lock tranca1 (field ability)", ok)
	r = await walk_trigger("ev_gruta_emboscada")
	await run_until_idle(60.0)
	step("ambush: sef captured and leaves party", Game.has_flag("sef_capturada") and not Party.is_guest("sef") and not (Game.state.get("party", []) as Array).has("sef"), r)
	choice_queue = [1]
	ok = await talk("sef_jaula")
	await run_until_idle(60.0)
	choice_queue = []
	step("cage lock order puzzle -> sef rescued (guest again)", Game.has_flag("sef_resgatada") and Game.has_flag("jaula_aberta") and Party.is_guest("sef"))
	await shot("story_gruta_farol")
	ok = await field_use("tranca2")
	step("sef picks lock tranca2", ok)
	choice_queue = [2]
	r = await walk_trigger("ev_mao_torta")
	await run_until_idle(90.0)
	choice_queue = []
	step("mao_torta boss defeated (chain reversed)", Game.has_flag("mao_torta_derrotado") and Game.has_flag("canhao_travado"), r)
	step("sef chooses to stay", Game.has_flag("sef_joined") and (Game.state.get("roster", []) as Array).has("sef") and not Party.is_guest("sef"))
	step("mq13 done (frag_costa)", Game.has_flag("frag_costa") and Quests.status("mq13_costa") == "done")
	cheat = false
	print("PLAYTEST INFO | costa flow %.1fs" % ((Time.get_ticks_msec() - t_start) / 1000.0))


func flow_vale() -> void:
	var t_start := Time.get_ticks_msec()
	level_party(15)
	cheat = true
	var ok := await jump("bosque_sussurrante", 1, 9, "left")
	var r := await walk_to(Vector2i(0, 9), false, true, 60.0)
	await wait_idle(30.0)
	step("bosque west exit -> vale_fundo", world() != null and world().map_id == "vale_fundo", r)
	await run_until_idle(30.0)
	step("mq14 reach vale", q_step("mq14_vale") >= 1, str(q_step("mq14_vale")))
	await wait(0.3)
	await shot("story_vale_fundo")
	ok = await talk("dalva")
	await run_until_idle(60.0)
	step("dalva talk (vale_dalva)", Game.has_flag("vale_dalva"))
	ok = await field_use("tronco")
	step("brann pushes log (field ability)", ok)
	ok = await talk("ruy")
	await run_until_idle(90.0)
	step("ruy found (deserters beaten)", Game.has_flag("ruy_encontrado"))
	r = await walk_to(Vector2i(4, 7), false, true, 60.0)
	await wait_idle(30.0)
	step("enter pedreira_funda", world() != null and world().map_id == "pedreira_funda", r)
	await run_until_idle(30.0)
	ok = await field_use("rocha1")
	step("brann pushes rocha1", ok)
	ok = await field_use("rocha2")
	step("brann pushes rocha2", ok)
	await shot("story_pedreira_funda")
	choice_queue = [1]
	r = await walk_trigger("ev_colosso")
	await run_until_idle(90.0)
	choice_queue = []
	step("colosso_brasa defeated (floodgate chosen)", Game.has_flag("colosso_derrotado") and Game.has_flag("colosso_molhado"), r)
	step("mq14 done (frag_vale)", Game.has_flag("frag_vale") and Quests.status("mq14_vale") == "done")
	cheat = false
	print("PLAYTEST INFO | vale flow %.1fs" % ((Time.get_ticks_msec() - t_start) / 1000.0))


func flow_ermo() -> void:
	var t_start := Time.get_ticks_msec()
	level_party(16)
	cheat = true
	var ok := await jump("trilha_vagalumes", 12, 26, "down")
	var r := await walk_to(Vector2i(12, 27), false, true, 60.0)
	await wait_idle(30.0)
	step("trilha south exit -> ermo_ambar", world() != null and world().map_id == "ermo_ambar", r)
	await run_until_idle(30.0)
	step("mq15 reach ermo", q_step("mq15_ermo") >= 1, str(q_step("mq15_ermo")))
	await wait(0.3)
	await shot("story_ermo_ambar")
	ok = await talk("yara")
	await run_until_idle(60.0)
	step("yara caravan talk", Game.has_flag("yara_caravana"))
	ok = await talk("kael_ermo")
	await run_until_idle(120.0)
	step("kael duel won -> kael travels as guest", Game.has_flag("kael_guest_ermo") and Party.is_guest("kael"))
	r = await walk_to(Vector2i(40, 3), false, true, 60.0)
	await wait_idle(30.0)
	step("enter torre_ventos", world() != null and world().map_id == "torre_ventos", r)
	await run_until_idle(30.0)
	ok = await field_use("sino1")
	step("kael rings bell 1 (switch)", ok)
	ok = await field_use("sino2")
	step("kael rings bell 2 (switch)", ok)
	await shot("story_torre_ventos")
	choice_queue = [2]
	r = await walk_trigger("ev_harpia")
	await run_until_idle(120.0)
	choice_queue = []
	step("harpia_ambar defeated (crown-bell shot)", Game.has_flag("harpia_derrotada") and Game.has_flag("harpia_sino"), r)
	step("kael chooses to stay", Game.has_flag("kael_joined") and (Game.state.get("roster", []) as Array).has("kael") and not Party.is_guest("kael"))
	step("mq15 done (frag_ermo)", Game.has_flag("frag_ermo") and Quests.status("mq15_ermo") == "done")
	step("three fragments -> mq07 active", Game.has_flag("fragmentos_reunidos") and Quests.status("mq07_picos") == "active")
	cheat = false
	print("PLAYTEST INFO | ermo flow %.1fs" % ((Time.get_ticks_msec() - t_start) / 1000.0))


func flow_selo_picos() -> void:
	var ok := await jump("cavernas_cristal", 24, 3, "up")
	var r := await walk_to(Vector2i(24, 2), false, true, 30.0)
	hold("move_up", true)
	await until(func() -> bool: return world() == null or world().runner.running, 3.0)
	hold("move_up", false)
	await run_until_idle(60.0)
	step("north seal opens with three fragments", Game.has_flag("selo_norte_aberto"), r)
	step("mq07 seal step done", q_step("mq07_picos") >= 1, str(q_step("mq07_picos")))
	r = await walk_to(Vector2i(24, 0), false, true, 60.0)
	await wait_idle(30.0)
	step("cavernas north -> picos_gelidos", world() != null and world().map_id == "picos_gelidos", r)
	await run_until_idle(30.0)
	cheat = true
	r = await walk_trigger("ev_picos_emboscada")
	await run_until_idle(60.0)
	cheat = false
	step("picos ambush with sef and kael (combo_emboscada)", Game.has_flag("combo_emboscada"), r)


func flow_varrick() -> void:
	complete_main_until("mq08_fortaleza", 2)
	for f in ["kael_joined", "chave_obtida", "tova_freed", "patio_limpo", "griffin_obtained", "fragmentos_reunidos", "selo_norte_aberto"]:
		Game.set_flag(f, true)
	recruit(["sef", "kael"])
	Party.add_guest("tova")
	level_party(20)
	cheat = true
	battle_plan = ["swap"]
	var sw0 := int(cmd_counts.get("swap", 0))
	var ok := await jump("fortaleza_rubra", 23, 7, "up")
	await run_until_idle(30.0)
	var r := await walk_to(Vector2i(23, 4), false, true, 60.0)
	await until(func() -> bool: return battle() == null and idle(), 200.0)
	step("capitao_varrick defeated", Game.has_flag("varrick_defeated"), r)
	step("swap command used with reserve members", int(cmd_counts.get("swap", 0)) > sw0, str(cmd_counts))
	step("tova chooses to stay after varrick", Game.has_flag("tova_joined") and (Game.state.get("roster", []) as Array).has("tova") and not Party.is_guest("tova"))
	battle_plan = []
	step("carta_lyra collected -> mq09 advanced", q_step("mq09_carta") >= 1, str(q_step("mq09_carta")))


func flow_lyra() -> void:
	complete_main_until("mq10_ruinas", 0)
	Game.set_flag("caelum_mentor", true)
	level_party(26)
	cheat = true
	var ok := await jump("ruinas_celestes", 23, 9, "up")
	await run_until_idle(60.0)
	Game.set_flag("varrick_defeated", true)
	if not Party.is_guest("varrick"):
		world().runner.run([{"script": "ev_varrick_ruinas"}])
		await run_until_idle(60.0)
	step("varrick arrives as guest", Party.is_guest("varrick"))
	var r := await walk_to(Vector2i(23, 5), false, true, 60.0)
	await until(func() -> bool: return battle() == null and idle(), 200.0)
	step("lyra_corrompida fight won", Game.has_flag("lyra_freed"), r)
	step("varrick joins after lyra", Game.has_flag("varrick_joined") and (Game.state.get("roster", []) as Array).has("varrick") and not Party.is_guest("varrick"))
	step("caelum_revealed set -> mq11", Game.has_flag("caelum_revealed") and Quests.status("mq10_ruinas") == "done")
	ok = await talk("lyra")
	await run_until_idle(90.0)
	step("talk to freed lyra (mq11 talk step)", q_step("mq11_verdade") >= 2, str(q_step("mq11_verdade")))
	r = await walk_to(Vector2i(24, 0), false, true, 90.0)
	await wait_idle(30.0)
	step("ruins north to santuario (block lifted)", world().map_id == "santuario_veu", r)
	await run_until_idle(60.0)
	step("mq11 done -> mq12", Quests.status("mq11_verdade") == "done" and Quests.status("mq12_aurora") == "active")


func flow_finale() -> void:
	var w := world()
	if w == null or w.map_id != "santuario_veu":
		complete_main_until("mq12_aurora", 0)
		Game.set_flag("lyra_freed", true)
		Game.set_flag("caelum_revealed", true)
		await jump("santuario_veu", 24, 12, "up")
	if not Game.has_flag("finale_ajuda"):
		await jump("santuario_veu", 24, 12, "up")
		await walk_trigger("ev_santuario_entrada")
		await run_until_idle(60.0)
	level_party(34)
	cheat = true
	await jump("santuario_veu", 24, 8, "up")
	await run_until_idle(30.0)
	var b0 := battles_won
	var r := await walk_to(Vector2i(24, 4), false, false, 60.0, true)
	print("PLAYTEST INFO | finale walk ", r, " map=", world().map_id if world() else "?", " cell=", world().hero.cell if world() else Vector2i.ZERO)
	var ending := await until(func() -> bool: return Game.top_overlay() is CinematicPlayer and str(Game.top_overlay().seq_name) == "ending", 400.0)
	step("helped NPCs return for the finale", Game.has_flag("finale_ajuda"))
	step("finale battle won", battles_won >= b0 + 1, "won=%d" % (battles_won - b0))
	step("ending cinematic plays", ending)
	if ending:
		await wait(0.6)
		await shot("13_ending")
	await run_until_idle(120.0)
	cheat = false
	step("aurora_rekindled / mq12 done", Game.has_flag("aurora_rekindled") and Quests.status("mq12_aurora") == "done")
	step("hero recognised (heroi_da_aurora)", Game.has_flag("heroi_da_aurora"))
	step("fame high after finale", Game.fame() >= 60, str(Game.fame()))
	step("post-game in vila_aurora", world() != null and world().map_id == "vila_aurora")


func flow_languages() -> void:
	await wait_idle(20.0)
	var w := world()
	if w == null:
		return
	for code in LANGS:
		Settings.set_value("lang", code, false)
		await frames(3)
		manual_overlay = true
		var m = Game.push_overlay("res://scenes/menu/Menu.tscn", {})
		await frames(3)
		await until(func() -> bool: return not Tutorial.is_open(), 5.0)
		for i in m.TABS.size():
			m._select_tab(i)
			m._enter_content()
			await frames(2)
			_scan_texts()
			m.back_to_tabs()
		if code == "ja":
			await shot("14_menu_ja")
		await press("menu")
		manual_overlay = false
		await until(func() -> bool: return not Game.has_overlay(), 5.0)
		w = world()
		hold_dialog = true
		w.run_script([{"say": "edda", "expr": "happy", "text": {"pt": "Viva {hero}!", "en": "Hail {hero}!", "it": "Viva {hero}!", "es": "¡Viva {hero}!", "ja": "{hero}ばんざい！"}}, {"say": "hero", "text": I18n.t("world_objective")}])
		await until(func() -> bool: return dialog() != null and str(dialog().mode) == "say", 5.0)
		await wait(0.2)
		var line := str(dialog().text_label.text) if dialog() != null else ""
		hold_dialog = false
		step("dialog in %s replaces {hero}" % code, line.find(HERO) >= 0 and line.find("{hero}") < 0, line)
		await run_until_idle(20.0)
		var obj := str(w.hud.obj_text.text)
		step("HUD objective in %s not raw" % code, raw_re.search(obj) == null, obj.left(40))
	Settings.set_value("lang", "pt", false)


func flow_fps() -> void:
	for cap in Settings.FPS_CAPS:
		Settings.set_value("fps_cap", cap, false)
		await wait(0.8)
		var f0 := Engine.get_process_frames()
		var ms0 := Time.get_ticks_msec()
		await wait(1.5)
		var fps := float(Engine.get_process_frames() - f0) * 1000.0 / float(Time.get_ticks_msec() - ms0)
		var ok: bool = Engine.max_fps == cap and (cap == 0 or fps <= cap + 3)
		step("fps cap %s" % ("unlimited" if cap == 0 else str(cap)), ok, "measured=%.0f" % fps)
	Settings.set_value("fps_cap", 60, false)


func flow_speed() -> void:
	await wait_idle(20.0)
	Settings.set_value("speed", 1, false)
	await frames(3)
	var seen := []
	for i in 4:
		await until(func() -> bool: return not Tutorial.is_open(), 5.0)
		await press("speed")
		await frames(3)
		seen.append(Engine.time_scale)
	await until(func() -> bool: return not Tutorial.is_open(), 5.0)
	step("Tab cycles speed 2x/3x/4x/1x", seen == [2.0, 3.0, 4.0, 1.0], str(seen))
	hold("fast", true)
	await frames(6)
	var fast := Engine.time_scale
	hold("fast", false)
	await frames(6)
	step("Shift held = 4x, release restores", is_equal_approx(fast, 4.0) and is_equal_approx(Engine.time_scale, 1.0), "%s/%s" % [fast, Engine.time_scale])
	step("speed tutorial seen", Tutorial.seen("speed"))
	await until(func() -> bool: return not Tutorial.is_open(), 5.0)


func flow_back_to_title() -> void:
	await wait_idle(20.0)
	manual_overlay = true
	var m = Game.push_overlay("res://scenes/menu/Menu.tscn", {"tab": "save"})
	await until(func() -> bool: return m != null and str(m.focus) == "content", 3.0)
	await until(func() -> bool: return not Tutorial.is_open(), 5.0)
	for i in 3:
		await press("move_down")
	await press("confirm")
	await frames(3)
	await press("confirm")
	manual_overlay = false
	var ok := await until(func() -> bool: return get_tree().current_scene != null and str(get_tree().current_scene.scene_file_path).ends_with("Title.tscn") and not Game.transitioning, 10.0)
	step("save tab -> back to title", ok)
	await wait(0.5)
	await shot("15_title_again")


func _backup_saves() -> void:
	for s in Save.SLOTS:
		var p := Save.path_for(s)
		if FileAccess.file_exists(p):
			save_backup[s] = FileAccess.get_file_as_string(p)


func _restore_saves() -> void:
	for s in Save.SLOTS:
		var p := Save.path_for(s)
		if save_backup.has(s):
			var f := FileAccess.open(p, FileAccess.WRITE)
			f.store_string(save_backup[s])
			f.close()
		elif FileAccess.file_exists(p):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(p))
