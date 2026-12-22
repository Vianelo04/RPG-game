extends Node

const SHOTS := "/home/user/spec/godot_shots"

var tree: SceneTree
var battle: Node
var shot_n := 0
var test_name := "battle_boss"
var result := ""
var phase_shot := false
var tut_seen := {}
var turns := 0
var telegraphs := 0
var max_boss_acts := 0


func shot(tag: String = "") -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	shot_n += 1
	var img := get_viewport().get_texture().get_image()
	img.save_png("%s/%s_%02d%s.png" % [SHOTS, test_name, shot_n, ("_" + tag) if tag != "" else ""])


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 2
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 5)
	Party.recruit("brann", 5)
	Party.set_active(["aren", "brann"])
	Party.member("aren")["skills"]["aren_lamina_rubra"] = 1
	Progression.set_difficulty("easy")
	Progression.auto_fill(Party.member("aren"))
	var hero: Dictionary = Party.member("aren")
	hero["xp"] = Stats.xp_to_next(5) - 30
	for m in Party.active():
		Stats.heal_full(m)
	Inventory.add("pocao_menor", 3)
	_tutorial_watch()
	Game.start_battle({"enemies": ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"], "boss": true, "bg": "forest", "on_win": func(_d): result = "win", "on_lose": func(_d): result = "lose"})
	await sleep(0.5)
	var wait_n := 0
	while wait_n < 40 and (tree.current_scene == null or not tree.current_scene.has_signal("menu_opened")):
		wait_n += 1
		await sleep(0.1)
	battle = tree.current_scene
	if battle == null or not battle.has_signal("menu_opened"):
		printerr("BATTLE scene missing")
		tree.quit(1)
		return
	battle.auto_defense = "perfect"
	battle.menu_opened.connect(_on_menu)
	battle.confirm_opened.connect(_auto_confirm)
	battle.round_started.connect(_on_round)
	await sleep(0.55)
	shot("boss_banner")
	var guard := 0
	while guard < 2400:
		await sleep(0.05)
		guard += 1
		if not is_instance_valid(battle):
			break
		if not phase_shot and battle.hud._line_wait:
			phase_shot = true
			await sleep(0.5)
			shot("phase_line")
		if battle.hud.victory_open and battle.hud._victory_ready:
			await sleep(1.2)
			shot("victory")
			battle.hud._close_victory()
			break
	await sleep(1.5)
	await _flee_run()
	print("BATTLE_BOSS result=", result, " aren_lv=", Party.member("aren")["level"], " turns=", turns, " phase=", phase_shot, " boss_acts=", max_boss_acts, " telegraphs=", telegraphs, " tuts=", tut_seen.keys())
	await _defeat_run()


func _flee_run() -> void:
	var res := {"r": ""}
	Game.start_battle({"enemies": ["limo_orvalho"], "bg": "field"})
	await sleep(0.6)
	battle = tree.current_scene
	if battle == null or not battle.has_signal("menu_opened"):
		return
	battle.menu_opened.connect(func(_a): _flee_only())
	battle.confirm_opened.connect(_auto_confirm)
	battle.battle_ended.connect(func(r): res["r"] = r)
	var g := 0
	while res["r"] == "" and g < 300:
		await sleep(0.1)
		g += 1
	print("BATTLE_FLEE result=", res["r"])
	await sleep(1.2)


func _flee_only() -> void:
	await sleep(0.3)
	if is_instance_valid(battle):
		battle.hud.choose_command("flee")
		await sleep(0.5)
		if test_name == "battle_boss" and not tut_seen.has("_flee_shot"):
			tut_seen["_flee_shot"] = true
			shot("flee")


func _defeat_run() -> void:
	test_name = "battle_gameover"
	shot_n = 0
	for m in Party.active():
		m["hp"] = 1
	Game.start_battle({"enemies": ["lobo_alfa"], "bg": "forest", "can_flee": false})
	await sleep(0.6)
	battle = tree.current_scene
	if battle and battle.has_signal("menu_opened"):
		battle.menu_opened.connect(func(_a): _guard_only())
		battle.confirm_opened.connect(_auto_confirm)
	var g := 0
	while g < 400:
		await sleep(0.1)
		g += 1
		var cs := tree.current_scene
		if cs and cs.scene_file_path.ends_with("GameOver.tscn") and cs.get("ready_input"):
			await sleep(0.3)
			shot("screen")
			print("BATTLE_GAMEOVER ok options=", cs.options.size(), " retry=", cs.options.any(func(o): return o["id"] == "retry"))
			tree.quit(0 if result == "win" else 1)
			return
	printerr("gameover not reached")
	tree.quit(1)


func _auto_confirm() -> void:
	await sleep(0.2)
	if is_instance_valid(battle) and battle.hud.state == "confirm":
		if not tut_seen.has("_confirm_shot"):
			tut_seen["_confirm_shot"] = true
			shot("confirm")
		battle.hud.confirm_round(true)


func _on_round(_n: int) -> void:
	await tree.process_frame
	if not is_instance_valid(battle):
		return
	var tele: Array = battle.charged_plans()
	if not tele.is_empty():
		telegraphs += 1
		if telegraphs == 1:
			await sleep(0.6)
			shot("telegraph")
	var acts := 0
	for e in battle.enemy_plan:
		if e["actor"].get("boss", false):
			acts += 1
	max_boss_acts = maxi(max_boss_acts, acts)


func _guard_only() -> void:
	await sleep(0.3)
	if is_instance_valid(battle):
		battle.hud.choose_command("guard")


func _tutorial_watch() -> void:
	while true:
		await sleep(0.1)
		if Tutorial.is_open():
			var id: String = Tutorial._current
			if not tut_seen.has(id):
				tut_seen[id] = true
				if id == "levelup":
					await sleep(0.3)
					shot("tut_levelup")
			Tutorial.close_now()


func _on_menu(actor: Dictionary) -> void:
	var hud = battle.hud
	await sleep(0.3)
	turns += 1
	var who := str(actor.get("member_id", ""))
	var hp_ratio := float(actor["hp"]) / maxf(1.0, float(actor["stats"]["hp"]))
	if hp_ratio < 0.4 and Inventory.count("pocao_menor") > 0:
		hud.choose_command("items")
		await sleep(0.2)
		for i in hud.list_rows.size():
			if hud.list_rows[i]["id"] == "pocao_menor":
				hud.choose_row(i)
				break
		await sleep(0.2)
		if hud.state == "target":
			hud._confirm_target()
		return
	if who == "aren" and int(actor["mp"]) >= 8:
		hud.choose_command("skills")
		await sleep(0.2)
		var idx := -1
		for i in hud.list_rows.size():
			if hud.list_rows[i]["info"]["id"] == "aren_lamina_rubra" and hud.list_rows[i].get("enabled", true):
				idx = i
		if idx >= 0:
			hud.list_index = idx
			hud._draw_list()
			hud.choose_row(idx)
			await sleep(0.2)
			if hud.state == "target":
				_aim_boss(hud)
				if turns == 1:
					await sleep(0.2)
					shot("target_info")
				hud._confirm_target()
			return
		hud.state = "command"
	hud.choose_command("attack")
	await sleep(0.2)
	if hud.state == "target":
		_aim_boss(hud)
		hud._confirm_target()


func _aim_boss(hud) -> void:
	for i in hud.target_list.size():
		if hud.target_list[i].get("boss", false) and hud.target_list[i]["alive"]:
			hud.target_index = i
			hud._draw_info(hud._cur_target())
			return
