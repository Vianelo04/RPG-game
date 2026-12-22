extends Node

const SHOTS := "/home/user/spec/godot_shots"

var tree: SceneTree
var tag := "after"
var battle: Node
var want_ult := false
var ult_shot := false
var errors := 0
var only := ""


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/gfx_%s_%s.png" % [SHOTS, tag, name])


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func press(action: String, hold: float = 0.08) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = true
	Input.parse_input_event(ev)
	await wait(hold)
	var up := InputEventAction.new()
	up.action = action
	up.pressed = false
	Input.parse_input_event(up)
	await wait(0.05)


func drain(w: Node) -> void:
	var g := 0
	while w.runner.running and g < 60:
		g += 1
		await press("confirm")
		await wait(0.2)


func close_tuts() -> void:
	var g := 0
	while Tutorial.is_open() and g < 20:
		g += 1
		Tutorial.close_now()
		await wait(0.1)


func run(t: SceneTree) -> void:
	tree = t
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--gfxtag="):
			tag = a.substr(9)
		if a.begins_with("--gfxonly="):
			only = a.substr(10)
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Quests.start("mq01_cinzas_vila")
	for id in ["brann", "sef", "mira", "kael", "tova"]:
		Party.recruit(id, 14)
	Party.member("aren")["level"] = 14
	Party.set_active(["aren", "brann", "mira", "sef"])
	for m in Party.all_members():
		Stats.heal_full(m)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 19, "y": 13, "dir": "down"})
	await wait(1.5)
	var w := tree.current_scene
	await drain(w)
	if only == "battle":
		await fights_run()
		tree.quit(0)
		return
	var maps := [["vila", "vila_aurora", 19, 13, "down"], ["route", "trilha_vagalumes", 12, 12, "right"], ["coast", "costa_leste", 10, 10, "right"], ["dungeon", "cavernas_cristal", 24, 28, "up"], ["quarry", "pedreira_funda", 20, 25, "up"], ["forest", "bosque_sussurrante", 23, 30, "up"]]
	for m in maps:
		w.load_map(m[1], m[2], m[3], m[4])
		await wait(2.5)
		await drain(w)
		for i in 3:
			await press("move_" + str(m[4]), 0.25)
		await wait(4.5)
		await drain(w)
		await shot("map_" + str(m[0]))
	w.load_map("vila_aurora", 19, 13, "down")
	await wait(3.0)
	await drain(w)
	w.run_script([
		{"say": "aren", "expr": "neutral", "text": "Vó Edda? Que barulho foi esse lá fora?"},
		{"say": "aren", "expr": "fear", "text": "Isso é... cinza? A aurora está queimando!"},
		{"say": "brann", "expr": "anger", "text": "Ninguém toca nesta vila enquanto eu estiver de pé!"},
		{"say": "mira", "expr": "joy", "text": "Consegui! O selo respondeu à minha voz!"},
		{"say": "ivone", "expr": "fear", "text": "Meu Tito! Alguém viu o meu Tito?"},
	])
	await wait(1.6)
	await shot("dlg_1_neutral")
	await press("confirm")
	await wait(1.6)
	await shot("dlg_2_fear")
	await press("confirm")
	await wait(1.6)
	await shot("dlg_3_anger")
	await press("confirm")
	await wait(1.6)
	await shot("dlg_4_joy")
	await press("confirm")
	await wait(1.6)
	await shot("dlg_5_npc")
	await drain(w)
	if only == "world":
		tree.quit(0)
		return
	await fights_run()
	print("GFX SHOTS DONE errors=", errors)
	tree.quit(0)


func fights_run() -> void:
	var w: Node = tree.current_scene
	var fights := [["b_forest", ["lobo_cinzento", "cogumelo_sussurro", "javali_cinza"], "forest", false], ["b_coast", ["caranguejo_cinza", "gaivota_cinza", "caranguejo_cinza"], bg_of("costa_leste", "field"), false], ["b_ermo", ["escorpiao_ambar", "serpe_areia"], bg_of("ermo_ambar", "desert"), false], ["b_quarry", ["brasa_viva", "toupeira_cinza", "brasa_viva"], bg_of("pedreira_funda", "cave"), false], ["boss_lobo", ["lobo_alfa"], "forest", true], ["boss_colosso", ["colosso_brasa"], bg_of("pedreira_funda", "cave"), true], ["boss_devorador", ["devorador_auroras"], bg_of("abismo_auroras_3", "void"), true]]
	for f in fights:
		await fight(f[0], f[1], f[2], f[3], f[0] == "b_forest")
		await wait(1.0)
		w = tree.current_scene
		if w and w.get("runner") != null:
			await drain(w)


func bg_of(map_id: String, fb: String) -> String:
	return WorldInfo.bg_for_map(map_id) if fb != "" else fb


func fight(name: String, foes: Array, bg: String, boss: bool, ult: bool) -> void:
	want_ult = ult
	ult_shot = false
	Game.start_battle({"enemies": foes, "boss": boss, "bg": bg, "can_flee": true})
	await wait(0.4)
	battle = tree.current_scene
	if battle == null or not battle.has_signal("menu_opened"):
		errors += 1
		return
	if ult:
		for a in battle.allies:
			a["fulgor"] = Combat.FULGOR_MAX
	battle.menu_opened.connect(_on_menu)
	battle.action_started.connect(_on_action)
	battle.confirm_opened.connect(_on_confirm)
	await wait(1.0)
	await shot(name + "_intro")
	await wait(3.0)
	await close_tuts()
	await shot(name + "_menu")
	var g := 0
	while g < (260 if ult else 70) and is_instance_valid(battle):
		g += 1
		await wait(0.05)
		await close_tuts()
		if battle.hud._line_wait:
			battle.hud._line_wait = false
		if g == 40 and not ult:
			await shot(name + "_action")
		if ult and ult_shot and g > 200:
			break
	if is_instance_valid(battle):
		Game.end_battle("flee")
	await wait(1.5)


func _on_menu(actor: Dictionary) -> void:
	await wait(0.1)
	if not is_instance_valid(battle):
		return
	var hud = battle.hud
	if want_ult and actor.get("member_id") == "aren" and hud._cmd_enabled("fulgor"):
		hud.choose_command("fulgor")
		await wait(0.2)
		for i in hud.list_rows.size():
			if hud.list_rows[i]["kind"] == "ultimate":
				hud.choose_row(i)
				await wait(0.1)
				if hud.state == "target":
					hud._confirm_target()
				return
		hud._input_list(false, false, false, true)
	hud.choose_command("attack")
	await wait(0.05)
	if hud.state == "target":
		hud._confirm_target()


func _on_confirm() -> void:
	await wait(0.3)
	if is_instance_valid(battle):
		await shot("confirm")
		battle.hud.confirm_round(true)


func _on_action(e: Dictionary) -> void:
	var k := str(e.get("kind", ""))
	if k == "ultimate" and not ult_shot:
		ult_shot = true
		await wait(0.25)
		await shot("ult_cutin_a")
		await wait(0.5)
		await shot("ult_cutin_b")
		await wait(0.6)
		await shot("ult_hit")
	elif k == "attack" and not want_ult and not ult_shot:
		ult_shot = true
		await wait(0.35)
		await shot("attack_windup")
		await wait(0.3)
		await shot("attack_hit")
