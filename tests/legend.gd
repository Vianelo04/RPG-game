extends Node

const SHOTS := "/tmp/legend_shots"

var tree: SceneTree
var fails := 0
var battle: Node
var result := ""
var shots := {}


func check(ok: bool, msg: String) -> void:
	print("LEGEND %s | %s" % ["ok" if ok else "FAIL", msg])
	if not ok:
		fails += 1


func shot(tag: String) -> void:
	if DisplayServer.get_name() == "headless" or shots.has(tag):
		return
	shots[tag] = true
	DirAccess.make_dir_recursive_absolute(SHOTS)
	get_viewport().get_texture().get_image().save_png("%s/%s.png" % [SHOTS, tag])


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	Tutorial.enabled = false
	I18n.set_lang("pt")
	_data()
	_sword()
	_gear()
	_saves()
	_veil()
	await _scenes()
	var only := -1
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--lose="):
			only = int(str(a).substr(7))
	for n in [0, 2, 3]:
		if only < 0 or only == n:
			await _final_battle(n)
	print("LEGEND done failures=%d" % fails)
	Tutorial.enabled = true
	tree.quit(0 if fails == 0 else 1)


func _data() -> void:
	var prev := 0.0
	for id in Legend.form_ids():
		check(Db.items.has(id), "item %s exists" % id)
		var s := Legend.score(id)
		check(s > prev, "%s stronger than the previous form" % id)
		prev = s
		check(not Db.items.has(id + "_up1"), "%s has no +1" % id)
		check(Illus.item(id) != null, "%s has art" % id)
	for f in Legend.forms().slice(1):
		for k in f["mats"]:
			check(Db.items.has(str(k)), "material %s" % k)
	var nx: Dictionary = Legend.cfg()["next"]
	for a in nx:
		check(Db.items.has(str(a)), "line %s" % a)
		for b in nx[a]:
			check(Db.items.has(str(b)) and str(Db.items[b]["kind"]) == str(Db.items[a]["kind"]), "%s -> %s same kind" % [a, b])
			if str(Db.items[a]["kind"]) == "weapon":
				check(str(Db.items[b]["wtype"]) == str(Db.items[a]["wtype"]), "%s -> %s same weapon type" % [a, b])
	for sid in Db.read_json("res://data/scripts/legend.json"):
		_langs(Db.scripts[sid], sid)
	for code in ["en", "it", "es", "ja"]:
		var pt: Dictionary = Db.read_json("res://data/lang/pt/legend.json")
		var other: Dictionary = Db.read_json("res://data/lang/%s/legend.json" % code)
		check(pt.keys() == other.keys(), "strings match in %s" % code)


func _langs(v: Variant, where: String) -> void:
	if v is Dictionary:
		if v.has("pt"):
			for l in ["en", "it", "es", "ja"]:
				if str(v.get(l, "")) == "":
					check(false, "%s misses %s" % [where, l])
			return
		for k in v:
			_langs(v[k], where)
	elif v is Array:
		for x in v:
			_langs(x, where)


func _sword() -> void:
	Game.new_game("Aren")
	check(not Legend.owned(), "no sword at start")
	Legend.run({"legend": "grant"}, null)
	var hero := Party.member("aren")
	check(hero["equip"]["weapon"] == "vigilia_1", "granted and equipped")
	check(Inventory.count("espada_treino") == 1, "old sword kept")
	Legend.grant()
	check(Inventory.count("vigilia_1") == 0, "granted only once")
	Party.recruit("brann")
	check(not Stats.can_equip(Party.member("brann"), "vigilia_1")["ok"], "answers only to the hero")
	Game.add_gold(20000)
	for id in ["minerio_bruto", "aco_lumen", "nucleo_estelar"]:
		Inventory.add(id, 30)
	Quests.start("sq_vigilia")
	check(not Legend.evolve_sword(), "needs the Alpha first")
	var gates := ["alfa_defeated", "golem_defeated", "fragmentos_reunidos", "tova_joined", "vigilia_canto"]
	for i in gates.size():
		Game.set_flag(gates[i], true)
		if i == 2:
			Inventory.unequip("aren", "weapon")
		check(Legend.evolve_sword(), "evolves after %s" % gates[i])
		check(Legend.current() == "vigilia_%d" % (i + 2), "form %d" % (i + 2))
		check(not Legend.evolve_sword(), "one form per milestone")
		if i == 2:
			check(Inventory.count("vigilia_4") == 1, "evolves inside the bag")
			Inventory.equip("aren", "vigilia_4")
	check(int(Quests.store()["sq_vigilia"]["step"]) == 5, "quest waits for the awakening")
	check(Combat.ultimate_id("aren") == "aren_chama_aurora", "normal ultimate before")
	Legend.awaken()
	check(hero["equip"]["weapon"] == "espada_alvorada" and not Inventory.bag().has("vigilia_6"), "awakened in hand")
	check(Quests.status("sq_vigilia") == "done", "quest done")
	check(Combat.ultimate_id("aren") == "aren_primeiro_amanhecer", "new ultimate")
	Inventory.equip("aren", "espada_treino")
	check(Combat.ultimate_id("aren") == "aren_chama_aurora", "ultimate follows the sword")
	Legend.awaken()
	check(hero["equip"]["weapon"] == "espada_alvorada" and Inventory.count("espada_alvorada") == 0, "awaken twice is safe")
	Postgame.start_ngplus()
	check(Legend.is_awake(), "sword kept in Hero+")
	check(not Game.has_flag("vigilia"), "story flags reset in Hero+")


func _gear() -> void:
	Game.new_game("Aren")
	Party.recruit("brann", 10)
	Game.add_gold(50000)
	for id in ["minerio_bruto", "aco_lumen", "nucleo_estelar"]:
		Inventory.add(id, 30)
	var m := Party.member("brann")
	m["equip"]["armor"] = "couraca_couro"
	check(Legend.gear_cost(m, "couraca_couro").is_empty(), "base gear does not evolve")
	for i in 3:
		Towns.apply_upgrade("brann", "armor")
	check(m["equip"]["armor"] == "couraca_couro_up3", "leather +3")
	var before := Legend.score("couraca_couro_up3")
	check(Legend.evolve_gear("brann", "armor"), "leather evolves")
	check(Towns.base_of(str(m["equip"]["armor"])) == "cota_malha" and Legend.score(str(m["equip"]["armor"])) > before, "becomes stronger mail %s" % m["equip"]["armor"])
	m["equip"]["armor"] = "armadura_ferro_up3"
	check(not Legend.evolve_gear("brann", "armor"), "level requirement respected")
	var worse := []
	for a in Legend.cfg()["next"]:
		for id in Party.new_game("Aren")["roster"] + ["brann", "sef", "mira", "kael", "tova"]:
			var mm := Party.make_member(id, 60)
			var to := Legend.gear_next(mm, "%s_up3" % a)
			if to != "" and Legend.score(to) <= Legend.score("%s_up3" % a):
				worse.append([a, to])
	check(worse.is_empty(), "no evolution loses power %s" % str(worse))


func _saves() -> void:
	Game.new_game("Aren")
	Game.set_flag("caelum_conheceu", true)
	Legend.sync_save(Game.state)
	check(str(Game.state.get("pending_script", "")) == "lg_resgate", "old save receives the sword")
	Game.state.erase("pending_script")
	Game.set_flag("aurora_rekindled", true)
	Legend.sync_save(Game.state)
	check(str(Game.state.get("pending_script", "")) == "lg_resgate_final", "finished save receives it awake")


func _veil() -> void:
	_party()
	var aren := Combat.make_ally("aren", 0)
	var brann := Combat.make_ally("brann", 1)
	var boss := Combat.make_enemy("caelum", 0)
	check(not aren["skills"].any(func(k): return k["id"] == "aren_asas_alvorada"), "wings locked before the awakening")
	boss["veil"] = true
	boss["hold"] = true
	var kinds := {"zero": 0, "dodge": 0, "other": 0}
	for i in 60:
		var hit := Combat.resolve_hit(aren, Combat.basic_attack(aren), boss)
		var k := "dodge" if hit.get("dodged", false) else "zero" if int(hit["amount"]) == 0 else "other"
		kinds[k] += 1
	check(kinds["other"] == 0 and kinds["zero"] > 0 and kinds["dodge"] > 0 and int(boss["hp"]) == int(boss["stats"]["hp"]), "first fight only gives zero or dodge %s" % str(kinds))
	Combat.apply_hp(boss, -999999.0)
	check(int(boss["hp"]) == int(boss["stats"]["hp"]), "no other source hurts it")
	boss["veil"] = false
	Combat.apply_hp(boss, -999999.0)
	check(boss["alive"] and int(boss["hp"]) == 1, "second fight stops at the scene")
	brann["alive"] = false
	brann["hp"] = 0
	Legend.awaken_hero([aren, brann])
	check(not brann["alive"] and aren["dawn"] and Combat.fulgor_full(aren) and int(aren["hp"]) == int(aren["stats"]["hp"]), "only the hero rises")
	check(str(aren["skills"][0]["id"]) == "aren_asas_alvorada", "wings unlocked by the awakened sword")
	var solo := Legend.solo_boss(Combat.make_enemy("caelum_arauto", 0))
	check(not solo["resist"].has("holy") and not solo["phases"].any(func(ph): return ph.get("resist", []).has("holy")), "dawn is never resisted alone")


func _play(script: Variant, tag: String, max_wait: float = 60.0) -> void:
	var w := tree.current_scene
	var state := {"done": false}
	var go := func() -> void:
		await w.run_script(script)
		state["done"] = true
	go.call()
	var t0 := Time.get_ticks_msec()
	var n := 0
	while not state["done"] and Time.get_ticks_msec() - t0 < max_wait * 1000.0:
		await sleep(1.4)
		if state["done"]:
			break
		n += 1
		shot("%s_%02d" % [tag, n])
		for down in [true, false]:
			var ev := InputEventAction.new()
			ev.action = "confirm"
			ev.pressed = down
			Input.parse_input_event(ev)
			await sleep(0.05)
	check(state["done"], "%s scene finishes" % tag)


func _scenes() -> void:
	Game.new_game("Aren")
	Game.set_flag("intro_started", true)
	Game.goto(Game.WORLD_SCENE, {"map": "ferraria", "x": 11, "y": 8, "dir": "up"})
	await sleep(2.0)
	if DisplayServer.get_name() == "headless":
		Engine.time_scale = 4.0
	await _play("lg_recebe", "a_gift")
	check(Legend.current() == "vigilia_1", "scene hands over the sword")
	Game.set_flag("alfa_defeated", true)
	Game.add_gold(1000)
	Inventory.add("minerio_bruto", 3)
	await _play("lg_oswin", "b_forge")
	check(Legend.current() == "vigilia_2", "forge menu evolves the sword")
	Engine.time_scale = 1.0


func _party() -> void:
	Game.new_game("Aren")
	Game.state["members"]["aren"] = Party.make_member("aren", 34)
	for id in ["brann", "mira", "sef", "tova"]:
		Party.recruit(id, 34)
	Party.set_active(["brann", "mira", "sef", "tova"])
	Legend.ensure_final_party()
	check((Game.state["party"] as Array).has("aren"), "hero always joins the last fight")
	for m in Party.active():
		Stats.heal_full(m)


func _await_battle() -> void:
	battle = null
	for i in 200:
		await sleep(0.1)
		var c := tree.current_scene
		if c and c.has_signal("menu_opened") and c.is_node_ready() and c.finale and c.hud:
			battle = c
			break
	battle.auto_defense = "perfect"
	battle.menu_opened.connect(func(actor):
		var bt := battle
		seen["round_%d" % bt.finale.stage] = bt.round_n
		if str(actor["member_id"]) == "aren" and not bt.reserve_ids().is_empty():
			seen["swap"] = true
		if bt.finale.stage == 3 and bt.allies.size() != 1:
			seen["crowd"] = true
		await tree.process_frame
		var act := {"kind": "attack", "info": Combat.basic_attack(actor), "targets": [bt.enemies[0]]}
		if bool(actor.get("dawn", false)):
			var wings := Combat.skill_info(actor, "aren_asas_alvorada")
			if Combat.fulgor_full(actor):
				act = {"kind": "ultimate", "info": Combat.ultimate_info(actor), "targets": [bt.enemies[0]]}
			elif Combat.can_pay(actor, wings):
				act = {"kind": "skill", "info": wings, "targets": [bt.enemies[0]]}
		bt.hud.action_chosen.emit(act))
	battle.confirm_opened.connect(func():
		await tree.process_frame
		battle.hud.confirm_round(true))


var seen := {}


func _final_battle(lose_at: int) -> void:
	_party()
	Progression.set_difficulty("easy")
	Settings.speed = 2
	Engine.time_scale = 4.0 if DisplayServer.get_name() == "headless" else 1.0
	Settings.apply()
	result = ""
	seen = {}
	Game.start_battle({"enemies": ["caelum"], "boss": true, "bg": "ruins", "finale": true, "can_flee": false, "scripted": true, "on_win": func(_d): result = "win", "on_lose": "gameover"})
	await _await_battle()
	var t0 := Time.get_ticks_msec()
	var lost := false
	var primed := 0
	while result == "" and Time.get_ticks_msec() - t0 < 200000:
		await sleep(0.05)
		if Game.can_retry() and not Game.transitioning:
			await sleep(0.5)
			Game.retry_battle()
			await _await_battle()
			primed = 0
			seen["again"] = battle.finale.stage
			check(battle.finale.stage == lose_at, "retry goes back to fight %d" % lose_at)
			continue
		if not is_instance_valid(battle) or not battle.started:
			continue
		if battle.hud._line_wait and randf() < 0.1:
			battle.hud._line_wait = false
		var st: int = battle.finale.stage
		var boss: Dictionary = battle.enemies[0]
		if st == 1 and int(boss["hp"]) < int(boss["stats"]["hp"]):
			seen["hurt"] = true
		if st == 1 and battle.allies.any(func(a): return not a["alive"]):
			seen["down"] = true
		if st == lose_at and not lost and battle.phase == "resolve":
			lost = true
			for a in battle.allies:
				Combat.apply_hp(a, -99999.0)
			battle._fell_all()
			for id in battle.reserve_ids():
				Party.member(id)["hp"] = 0
		elif st > 1 and primed < st and battle.phase == "command":
			primed = st
			boss["hp"] = mini(int(boss["hp"]), int(boss["stats"]["hp"] * 0.05))
		if st == 3 and battle.phase == "command":
			seen["art"] = battle.view(battle.allies[0]).walk_id
			seen["boss"] = boss["id"]
		if battle.hud.victory_open and battle.hud._victory_ready:
			seen["up"] = battle.benched.all(func(a): return a["alive"])
			battle.hud._close_victory()
	for i in 60:
		if result != "" and not Game.transitioning:
			break
		await sleep(0.1)
	Engine.time_scale = 1.0
	print("LEGEND finale lose=%d %s" % [lose_at, str(seen)])
	check(result == "win", "lose=%d result %s" % [lose_at, result])
	check(not seen.has("hurt") and not seen.has("down"), "first fight hurts nobody for good")
	check(int(seen.get("round_1", 0)) == 3, "first fight lasts three turns")
	check(seen.get("boss") == "caelum_arauto" and seen.get("art") == "aren_alvorada" and not seen.has("crowd"), "last fight is the hero alone")
	check(not seen.has("swap"), "hero cannot leave the last fight")
	check(lose_at == 0 or seen.has("again"), "defeat offers the same fight again")
	check(seen.get("up", false), "friends stand up after the victory")
	check(str(Party.member("aren")["equip"]["weapon"]) == "espada_alvorada", "sword stays awake after the fight")
