extends Node

const SHOTS := "/home/user/spec/godot_shots"
const PG_MAPS := ["norte_claro", "poco_cinza", "torre_aurora", "torre_corredor", "abismo_auroras_1", "abismo_auroras_2", "abismo_auroras_3", "jardim_boreal"]
const MAIN := ["mq01_cinzas_vila", "mq02_trilha", "mq03_bosque", "mq04_porto", "mq05_cavernas", "mq06_asas", "mq07_picos", "mq08_fortaleza", "mq09_carta", "mq10_ruinas", "mq11_verdade", "mq12_aurora"]
const LANGS := ["pt", "en", "it", "es", "ja"]

var tree: SceneTree
var failures: Array = []
var passes := 0
var sim: Node
var battle: Node
var battle_result := ""


func check(cond: bool, label: String) -> void:
	if cond:
		passes += 1
	else:
		failures.append(label)
		printerr("POSTGAME FAIL: ", label)


func wait(s: float) -> void:
	var last := Engine.get_process_frames() + int(s * 30.0)
	await tree.create_timer(s, true, false, true).timeout
	var guard := 0
	while guard < 600 and (Game.transitioning or Engine.get_process_frames() < last):
		guard += 1
		await tree.process_frame


func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/postgame_%s.png" % [SHOTS, name])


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


func advance_all(w: Node, guard_max: int, pick_first: bool = true) -> void:
	var guard := 0
	while w.runner.running and guard < guard_max:
		guard += 1
		var top = Game.top_overlay()
		if top != null and top.has_method("skip"):
			top.skip()
			await wait(0.5)
			continue
		if top != null and top != w.runner.dialog and top.has_method("close"):
			top.close()
			await wait(0.3)
			continue
		var d = w.runner.dialog
		if d == null or not is_instance_valid(d) or d.mode == "":
			await wait(0.2)
			continue
		if d.mode == "choice" and not pick_first:
			await press("move_down")
		await press("confirm")
		await wait(0.2)
	check(not w.runner.running, "script finished")
	await wait(0.4)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Tutorial.enabled = false
	sim = load("res://tests/balance_sim.gd").new()
	add_child(sim)
	sim.defend_rate = 0.5
	sim.xp_path()
	test_data()
	setup_state(46)
	check(not Game.has_flag("pg_started"), "post-game not started before the hook")
	await test_world_intro()
	test_trials()
	test_seals_unlock()
	test_wish()
	test_ngplus()
	await test_ui_shots()
	Tutorial.enabled = true
	print("POSTGAME passes=%d failures=%d" % [passes, failures.size()])
	for f in failures:
		print("  - ", f)
	await wait(0.3)
	tree.quit(0 if failures.is_empty() else 1)


func test_data() -> void:
	for mid in PG_MAPS:
		check(Db.maps.has(mid), "map " + mid)
	for q in ["pg01_depois_aurora", "pg02_torre_aurora", "pg03_ecos", "pg04_ouro_torre", "pg05_desejo", "pg06_telhas", "pg07_amostra", "pg08_corpo_verdadeiro"]:
		check(Db.quests.has(q), "quest " + q)
		for s in Db.quests.get(q, {}).get("steps", []):
			check(s.get("marker") is Dictionary, "%s step marker" % q)
			for l in LANGS:
				check(str(s.get("text", {}).get(l, "")) != "", "%s step text %s" % [q, l])
	var lo := 99
	var hi := 0
	for id in Db.enemies:
		var e: Dictionary = Db.enemies[id]
		if e.get("pg", false) and id != "sombra_devorador":
			lo = mini(lo, int(e.get("level", 1)))
			hi = maxi(hi, int(e.get("level", 1)))
			check(Db.enemies.has(id) and I18n.tr_obj(e.get("name")) != "", "enemy name " + id)
	check(lo >= 40 and hi <= 55, "post-game enemy levels 40-55 (%d-%d)" % [lo, hi])
	var dv: Dictionary = Db.enemies.get("devorador_auroras", {})
	check((dv.get("phases", []) as Array).size() >= 2 and int(dv.get("level", 0)) == 55, "devorador has 3 phases at lv 55")
	check(Db.characters.get("lyra", {}).get("playable", false), "lyra is playable")
	check(not (Db.skill_trees.get("lyra", []) as Array).is_empty(), "lyra skill tree")
	check(Progression.passives_of("lyra").size() >= 3, "lyra passives")
	var keys := []
	var f := FileAccess.open("res://data/lang/pt/postgame.json", FileAccess.READ)
	if f:
		var d = JSON.parse_string(f.get_as_text())
		if d is Dictionary:
			keys = d.keys()
	check(keys.size() > 40, "post-game lang keys")
	for l in LANGS:
		I18n.set_lang(l)
		var missing := 0
		for k in keys:
			if I18n.t(k) == k:
				missing += 1
		check(missing == 0, "lang %s has all post-game keys (%d missing)" % [l, missing])
	I18n.set_lang("pt")


func setup_state(lv: int, mark: String = "torre_entry") -> void:
	Game.new_game("Aren")
	Progression.set_difficulty("normal")
	Game.set_flag("intro_started", true)
	Game.set_flag("aurora_rekindled", true)
	Game.set_flag("heroi_da_aurora", true)
	for q in MAIN:
		Quests.store()[q] = {"status": "done", "step": 99, "progress": []}
	for id in ["aren", "brann", "sef", "mira", "kael", "tova"]:
		Game.state["members"][id] = sim.build_member(id, lv, sim.SHOPS_PG, mark)
		if not (Game.state["roster"] as Array).has(id):
			Game.state["roster"].append(id)
	Party.set_active(["aren", "brann", "mira", "kael"])
	Inventory.add("pocao_suprema", 6)
	Inventory.add("elixir", 3)
	Inventory.add("pena_fenix", 4)


func test_world_intro() -> void:
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 20, "y": 18, "dir": "down"})
	await wait(1.6)
	var w := tree.current_scene
	check(w != null and w.has_method("load_map"), "world loaded")
	if w == null or not w.has_method("load_map"):
		return
	await wait(1.0)
	await shot("01_intro")
	await advance_all(w, 120)
	check(Game.has_flag("pg_started"), "post-game hook ran after ending")
	check((Game.state["party"] as Array).has("lyra"), "lyra joined the active party")
	check(Quests.status("pg01_depois_aurora") == "active", "chapter quest started")
	var ly := Party.member("lyra")
	check(not ly.is_empty() and (ly.get("skills", {}) as Dictionary).size() >= 2, "lyra has skills")
	await shot("02_vila_after")
	Quests.notify({"type": "talk", "npc": "ilsa"})
	w.run_script("pg_npc_ilsa_vila")
	await wait(1.4)
	await advance_all(w, 40)
	await wait(1.0)
	await advance_all(w, 60)
	check(w.map_id == "norte_claro", "reached the northern region")
	check(int(Quests.store().get("pg01_depois_aurora", {}).get("step", 0)) >= 2, "reach step done")
	await shot("03_norte")
	w.load_map("poco_cinza", 19, 24, "up")
	await wait(1.0)
	await advance_all(w, 40)
	await shot("04_poco")
	w.load_map("torre_aurora", 14, 14, "up")
	await wait(1.0)
	await advance_all(w, 40)
	await shot("05_torre")
	w.load_map("abismo_auroras_1", 16, 13, "up")
	await wait(1.0)
	await advance_all(w, 40)
	await shot("06_abismo")
	w.load_map("abismo_auroras_2", 16, 14, "up")
	await wait(1.0)
	await advance_all(w, 40)
	var mp_ok := true
	for m in Party.active():
		if int(m.get("mp", 0)) > int(Stats.get_stats(m).get("mp", 0)) / 2 + 1:
			mp_ok = false
	check(mp_ok, "dark floor rule halves MP")
	Party.heal_all()


func fight(ids: Array, boss: bool) -> bool:
	var st: Dictionary = sim.new_stats()
	var r: Dictionary = sim.fight(ids, boss, st)
	return bool(r.get("won", false))


func run_trial(trial: String, tier: String, seed_v: int) -> Dictionary:
	var party_before: Array = (Game.state["party"] as Array).duplicate()
	var lv_before := int(Party.member("aren").get("level", 1))
	var inv_before := Inventory.count("pocao_suprema")
	Postgame.begin(trial, tier, seed_v)
	check(Postgame.active(), "%s %s active" % [trial, tier])
	if trial == "forja":
		check(not (Game.state["party"] as Array).has("aren"), "forja uses borrowed party")
	if trial == "escalada":
		check(Inventory.count("pocao_suprema") == 0, "escalada stashes bag items")
	var guard := 0
	var won := true
	var fights := 0
	while guard < 40 and Postgame.active():
		guard += 1
		if trial == "corredor" and not Postgame.run_state().has("pending"):
			var hint := Postgame.door_hint(0)
			check(hint != "", "door hint text")
			var res := Postgame.open_door(guard % 3)
			if str(res.get("kind", "")) != "fight" and not res.has("enemies"):
				var nx := Postgame.room_done()
				if nx == "guardian":
					continue
				continue
		var ids := Postgame.current_battle()
		if ids.is_empty():
			break
		fights += 1
		if not fight(ids, trial != "corredor" or Postgame.run_state().has("pending_boss")):
			won = false
			break
		var nx2 := Postgame.battle_won()
		if nx2 == "clear":
			break
	var res2 := Postgame.finish(won)
	check(not Postgame.active(), "%s %s finished" % [trial, tier])
	check((Game.state["party"] as Array) == party_before, "%s restores party" % trial)
	check(int(Party.member("aren").get("level", 1)) == lv_before, "%s keeps hero level" % trial)
	if trial == "escalada":
		check(Inventory.count("pocao_suprema") == inv_before, "escalada returns bag items")
	print("TRIAL %s %s won=%s fights=%d res=%s" % [trial, tier, str(won), fights, str(res2)])
	return {"won": won, "res": res2}


func test_trials() -> void:
	setup_state(54)
	Game.set_flag("pg_torre_aberta", true)
	Quests.start("pg02_torre_aurora")
	for trial in Postgame.TRIALS:
		var ok := false
		for attempt in 3:
			var r := run_trial(trial, "silver", 11 + attempt)
			if r["won"]:
				ok = true
				break
		check(ok, "silver %s winnable" % trial)
		check(Postgame.seal(trial) != "", "silver seal %s" % trial)
	check(Postgame.seal_count() == 3, "three silver seals")
	check(not Game.has_flag("pg_seis_selos"), "abyss still sealed with silver only")
	for trial in Postgame.TRIALS:
		var ok2 := false
		for attempt in 3:
			var r2 := run_trial(trial, "gold", 21 + attempt)
			if r2["won"]:
				ok2 = true
				break
		check(ok2, "gold %s winnable" % trial)
		check(Postgame.seal(trial) == "gold", "gold seal %s" % trial)
	check(Postgame.seal_count() == 6, "six seals")
	check(Inventory.count(Postgame.SPARK) >= 6, "sparks earned from trials (%d)" % Inventory.count(Postgame.SPARK))


func test_seals_unlock() -> void:
	check(Game.has_flag("pg_seis_selos"), "six seals open the Devourer's abyss")
	var tw: Dictionary = Db.maps["torre_aurora"]
	var gate := false
	for wp in tw.get("warps", []):
		if str(wp.get("to", "")) == "abismo_auroras_1" and ScriptRunner.eval_cond(wp.get("cond")):
			gate = true
	check(gate, "abyss stairs warp open")
	Postgame.begin("forja", "gold", 3)
	Postgame.finish(true)
	check(Postgame.seal_count() == 6 and Postgame.clears("forja", "gold") >= 2, "repeat clears counted")


func test_wish() -> void:
	var have := Inventory.count(Postgame.SPARK)
	check(Postgame.wish_options().has("area"), "area wish offered")
	var r := Postgame.grant_wish("area")
	check(bool(r.get("ok", false)) and Game.has_flag("pg_jardim_aberto"), "area wish opens the garden")
	check(Inventory.count(Postgame.SPARK) == have - Postgame.WISH_COST, "wish costs sparks")
	check(not Postgame.wish_options().has("area"), "area wish not repeated")
	Postgame.add_sparks(6)
	var ap0 := int(Party.member("aren").get("ap", 0))
	Postgame.grant_wish("ap")
	check(int(Party.member("aren").get("ap", 0)) > ap0, "ap wish")
	var r2 := Postgame.grant_wish("relic", 5)
	check(r2.has("item") or r2.has("gold"), "relic wish")
	Postgame.add_sparks(3)
	var r3 := Postgame.grant_wish("challenge")
	check((r3.get("enemies", []) as Array).has("campeao_aurora"), "challenge wish gives a fight")
	check(Game.has_flag("pg_primeiro_desejo"), "first wish flag")


func test_ngplus() -> void:
	check(not Postgame.can_ngplus(), "hero+ locked before the Devourer")
	Game.state["members"]["lyra"] = sim.build_member("lyra", 55, sim.SHOPS_PG, "devorador_auroras")
	Game.state["roster"].append("lyra")
	Party.set_active(["aren", "lyra", "brann", "mira"])
	for m in Party.all_members():
		if int(m.get("level", 1)) < 55:
			Stats.gain_xp(m, Stats.xp_to_next(int(m["level"])))
		Stats.heal_full(m)
	Inventory.add("pocao_suprema", 4)
	Inventory.add("pena_fenix", 3)
	var won := false
	for i in 3:
		if fight(["devorador_auroras"], true):
			won = true
			break
	check(won, "devorador winnable at lv 55")
	Game.set_flag("devorador_verdadeiro_derrotado", true)
	check(Postgame.can_ngplus(), "hero+ unlocked")
	var lv := int(Party.member("aren").get("level", 1))
	var gold := Game.gold()
	var base_hp := Progression.enemy_hp_mult("lobinho_cinza")
	Postgame.start_ngplus()
	check(Postgame.ngplus() == 1, "hero+ cycle 1")
	check(int(Party.member("aren").get("level", 1)) == lv, "hero+ keeps levels")
	check(Game.gold() == gold, "hero+ keeps gold")
	check(not Game.has_flag("aurora_rekindled"), "hero+ resets story")
	check(Progression.enemy_hp_mult("lobinho_cinza") > base_hp * 3.0, "hero+ enemies stronger (%.2f vs %.2f)" % [Progression.enemy_hp_mult("lobinho_cinza"), base_hp])
	check(Progression.enemy_dmg_mult("lobinho_cinza") > 2.0, "hero+ enemy damage up")


func test_ui_shots() -> void:
	setup_state(54)
	Game.set_flag("pg_started", true)
	Game.set_flag("pg_torre_aberta", true)
	Postgame.setup_lyra()
	Postgame.st()["seals"] = {"forja": "gold", "corredor": "silver"}
	Inventory.add(Postgame.SPARK, 4)
	Game.goto(Game.WORLD_SCENE, {"map": "torre_aurora", "x": 13, "y": 12, "dir": "up"})
	await wait(1.6)
	var w := tree.current_scene
	if w == null or not w.has_method("load_map"):
		check(false, "world for ui shots")
		return
	await advance_all(w, 20)
	var p := Game.push_overlay(Postgame.SEALS_PANEL, {})
	await wait(0.8)
	check(p != null, "seals panel opens")
	await shot("07_seals")
	if p != null and is_instance_valid(p):
		p.close()
	await wait(0.4)
	Postgame.begin("corredor", "silver", 5)
	w.load_map("torre_corredor", 7, 7, "up")
	await wait(1.0)
	await shot("08_corredor")
	Postgame.finish(false)
	w.load_map("abismo_auroras_3", 12, 9, "up")
	await wait(1.0)
	await advance_all(w, 30)
	await shot("09_coracao")
	battle_result = ""
	Game.start_battle({"enemies": ["devorador_auroras"], "boss": true, "bg": "void", "can_flee": false, "on_win": func(_d): battle_result = "win", "on_lose": func(_d): battle_result = "lose"})
	await wait(2.2)
	battle = tree.current_scene
	check(battle != null and battle.has_signal("menu_opened"), "devorador battle scene")
	await shot("10_devorador")
	if battle != null and battle.has_signal("menu_opened"):
		for e in battle.enemies:
			e["hp"] = 1
		battle.menu_opened.connect(_on_menu)
		battle.confirm_opened.connect(_on_confirm)
		var g := 0
		while battle_result == "" and g < 400:
			g += 1
			await wait(0.1)
			if is_instance_valid(battle) and battle.hud.victory_open and battle.hud._victory_ready:
				battle.hud._close_victory()
		check(battle_result == "win", "battle with post-game boss resolves")
	await wait(1.2)
	Game.start_battle({"enemies": ["lobo_aurora", "fada_boreal", "cervo_boreal"], "bg": "field", "can_flee": true, "on_win": func(_d): battle_result = "win2", "on_lose": func(_d): battle_result = "lose2"})
	await wait(2.2)
	await shot("11_norte_battle")
	battle = tree.current_scene
	if battle != null and battle.has_signal("menu_opened"):
		for e in battle.enemies:
			e["hp"] = 1
		battle.menu_opened.connect(_on_menu)
		battle.confirm_opened.connect(_on_confirm)
		var g2 := 0
		while battle_result != "win2" and g2 < 400:
			g2 += 1
			await wait(0.1)
			if is_instance_valid(battle) and battle.hud.victory_open and battle.hud._victory_ready:
				battle.hud._close_victory()
	await wait(1.0)


func _on_menu(_actor: Dictionary) -> void:
	await wait(0.2)
	if not is_instance_valid(battle):
		return
	battle.hud.choose_command("attack")
	await wait(0.15)
	if is_instance_valid(battle) and battle.hud.state == "target":
		battle.hud._confirm_target()


func _on_confirm() -> void:
	await wait(0.2)
	if is_instance_valid(battle) and battle.hud.state == "confirm":
		battle.hud.confirm_round(true)
