extends Node

const SHOTS := "/home/user/spec/godot_shots"

var tree: SceneTree
var battle: Node
var shot_n := 0
var plan: Array = []
var turn := 0
var errors := 0
var tut_seen := {}
var test_name := "battle_smoke"
var done := false
var result := ""
var confirms := 0
var defenses := 0


func shot(tag: String = "") -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	shot_n += 1
	var img := get_viewport().get_texture().get_image()
	img.save_png("%s/%s_%02d%s.png" % [SHOTS, test_name, shot_n, ("_" + tag) if tag != "" else ""])


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func setup_party() -> void:
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1
	Settings.apply()
	var st := Game.state
	st["members"]["aren"] = Party.make_member("aren", 3)
	Party.recruit("brann", 3)
	Party.recruit("mira", 3)
	Party.recruit("sef", 3)
	Party.set_active(["aren", "brann", "mira"])
	Party.member("aren")["skills"]["aren_promessa"] = 1
	Party.member("aren")["skills"]["aren_lampejo"] = 1
	Party.member("brann")["skills"]["brann_rugido"] = 1
	Party.member("mira")["skills"]["mira_bencao"] = 1
	Party.member("mira")["skills"]["mira_cura"] = 1
	for m in Party.active():
		Stats.heal_full(m)
	Inventory.add("moeda_sorte", 1)
	Inventory.add("estandarte_guerra", 1)
	Inventory.add("nevoa_lenta", 1)
	Inventory.add("bomba_fogo", 1)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	setup_party()
	plan = [
		{"who": "aren", "cmd": "items", "item": "moeda_sorte"},
		{"who": "brann", "cmd": "skills", "skill": "brann_rugido"},
		{"who": "mira", "cmd": "skills", "skill": "mira_bencao"},
		{"who": "mira", "cmd": "swap", "to": "sef"},
		{"who": "aren", "cmd": "skills", "skill": "aren_faisca"},
		{"who": "brann", "cmd": "items", "item": "estandarte_guerra"},
		{"who": "mira", "cmd": "skills", "skill": "mira_raio_arcano"},
		{"who": "aren", "cmd": "guard"},
		{"who": "aren", "cmd": "skills", "skill": "aren_lampejo"},
	]
	_tutorial_watch()
	Game.start_battle({"enemies": ["lobinho_cinza", "limo_orvalho", "morcego_vaga", "vagalume_cinza"], "bg": "forest", "on_win": func(_d): result = "win"})
	await sleep(0.8)
	var wait_n := 0
	while wait_n < 40 and (tree.current_scene == null or not tree.current_scene.has_signal("menu_opened")):
		wait_n += 1
		await sleep(0.1)
	battle = tree.current_scene
	if battle == null or not battle.has_signal("menu_opened"):
		printerr("BATTLE scene missing")
		tree.quit(1)
		return
	battle.menu_opened.connect(_on_menu)
	battle.turn_started.connect(_on_turn)
	battle.confirm_opened.connect(_on_confirm)
	battle.defense_prompt.connect(_on_defense)
	await sleep(0.6)
	shot("intro")
	var guard := 0
	while not done and guard < 900:
		await sleep(0.1)
		guard += 1
		if battle == null or not is_instance_valid(battle):
			break
		if battle.hud and battle.hud.victory_open and battle.hud._victory_ready:
			shot("victory")
			await sleep(0.3)
			battle.hud._close_victory()
			break
	await sleep(1.5)
	print("BATTLE_SMOKE result=", result, " gold=", Game.gold(), " aren_lv=", Party.member("aren")["level"], " bonus_ok=", result == "win", " rounds=", confirms, " defenses=", defenses, " perfect=", battle.defense_count if is_instance_valid(battle) else -1)
	tree.quit(0 if result == "win" else 1)


func _tutorial_watch() -> void:
	while true:
		await sleep(0.15)
		if Tutorial.is_open():
			var id: String = Tutorial._current
			if not tut_seen.has(id):
				tut_seen[id] = true
				await sleep(0.25)
				shot("tut_" + id)
			Tutorial.close_now()


func _on_confirm() -> void:
	await sleep(0.25)
	if confirms == 0:
		shot("confirm")
	confirms += 1
	if is_instance_valid(battle):
		battle.hud.confirm_round(true)


func _on_defense(_ally: Dictionary) -> void:
	defenses += 1
	if defenses == 1:
		shot("defense_prompt")
	if defenses % 2 == 1 and is_instance_valid(battle):
		battle.press_defense()


func _on_turn(actor: Dictionary) -> void:
	if actor["side"] == "enemy":
		var who := str(actor["id"])
		await sleep(0.75)
		if is_instance_valid(battle) and battle.current == actor:
			shot("enemy_" + who)


func _on_menu(actor: Dictionary) -> void:
	var hud = battle.hud
	await sleep(0.35)
	var who := str(actor.get("member_id", ""))
	var step: Dictionary = {}
	for i in plan.size():
		if plan[i]["who"] == who:
			step = plan[i]
			plan.remove_at(i)
			break
	if turn == 0:
		shot("menu")
	turn += 1
	if step.is_empty():
		hud.choose_command("attack")
		await sleep(0.3)
		if turn <= 2:
			shot("target")
		hud._confirm_target()
		_anim_shots("attack_" + who)
		return
	if step["cmd"] == "guard":
		hud.choose_command("guard")
		_anim_shots("guard_" + who)
		return
	if step["cmd"] == "swap":
		hud.choose_command("swap")
		await sleep(0.25)
		shot("swap_list")
		var si := -1
		for i in hud.list_rows.size():
			if hud.list_rows[i]["id"] == step["to"]:
				si = i
		hud.choose_row(maxi(0, si))
		_anim_shots("swap_" + who)
		return
	if step["cmd"] == "skills":
		hud.choose_command("skills")
		await sleep(0.25)
		var idx := -1
		for i in hud.list_rows.size():
			if hud.list_rows[i]["info"]["id"] == step["skill"]:
				idx = i
		if idx < 0:
			printerr("skill missing ", step["skill"])
			errors += 1
			hud.state = "command"
			hud.choose_command("guard")
			return
		hud.list_index = idx
		hud._draw_list()
		await sleep(0.15)
		shot("skills_" + who)
		hud.choose_row(idx)
		await sleep(0.25)
		if hud.state == "target":
			hud._confirm_target()
		_anim_shots(str(step["skill"]))
	elif step["cmd"] == "items":
		hud.choose_command("items")
		await sleep(0.25)
		var idx2 := -1
		for i in hud.list_rows.size():
			if hud.list_rows[i]["id"] == step["item"]:
				idx2 = i
		hud.list_index = maxi(0, idx2)
		hud._draw_list()
		await sleep(0.15)
		shot("items_" + who)
		hud.choose_row(maxi(0, idx2))
		await sleep(0.25)
		if hud.state == "target":
			hud._confirm_target()
		_anim_shots(str(step["item"]))


func _anim_shots(tag: String) -> void:
	await sleep(0.55)
	shot(tag + "_a")
	await sleep(0.45)
	shot(tag + "_b")
