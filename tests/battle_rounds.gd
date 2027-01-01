extends Node

var tree: SceneTree
var battle: Node
var passes := 0
var failures := 0
var menus := 0
var backs_done := 0
var combo_round := false
var combo_picked := false
var orders_ok := true
var boss_double := false
var rounds_seen := 0
var result := ""
var shot_n := 0
var shots_taken := {}


func shot(tag: String) -> void:
	if DisplayServer.get_name() == "headless" or shots_taken.has(tag):
		return
	shots_taken[tag] = true
	DirAccess.make_dir_recursive_absolute("/home/user/spec/godot_shots")
	shot_n += 1
	var img := get_viewport().get_texture().get_image()
	img.save_png("/home/user/spec/godot_shots/battle_rounds_%02d_%s.png" % [shot_n, tag])


func check(cond: bool, label: String) -> void:
	if cond:
		passes += 1
	else:
		failures += 1
		printerr("FAIL: ", label)


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func setup_party() -> void:
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 4
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 8)
	Party.recruit("brann", 8)
	Party.recruit("sef", 8)
	Party.recruit("kael", 8)
	Party.recruit("mira", 8)
	Party.recruit("tova", 8)
	Party.set_active(["aren", "brann"])
	Party.member("kael")["skills"]["kael_tiro_rapido"] = 1
	Party.member("tova")["skills"]["tova_martelada"] = 1
	for m in Party.all_members():
		Stats.heal_full(m)
	Inventory.add("pocao_menor", 3)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	setup_party()
	logic_tests()
	await live_battle()
	print("BATTLE_ROUNDS passes=%d failures=%d result=%s menus=%d backs=%d combo=%s boss_double=%s" % [passes, failures, result, menus, backs_done, combo_picked, boss_double])
	tree.quit(0 if failures == 0 else 1)


func logic_tests() -> void:
	var aren := Combat.make_ally("aren", 0)
	var brann := Combat.make_ally("brann", 1)
	var kael := Combat.make_ally("kael", 2)
	var tova := Combat.make_ally("tova", 3)
	var foe := Combat.make_enemy("lobinho_cinza", 0)
	var foe2 := Combat.make_enemy("lobinho_cinza", 1)
	var boss := Combat.make_enemy("lobo_alfa", 2)
	var charged_info := Combat.skill_info(boss, "e_alfa_dilacerar", 1)
	check(bool(charged_info.get("charged", false)), "dilacerar is charged")
	var entries := [
		{"actor": aren, "kind": "attack", "info": Combat.basic_attack(aren), "targets": [foe], "slot": 0},
		{"actor": boss, "kind": "skill", "info": charged_info, "targets": [aren], "slot": 0},
		{"actor": tova, "kind": "skill", "info": Combat.skill_info(tova, "tova_martelada", 1), "targets": [foe], "slot": 0},
		{"actor": kael, "kind": "skill", "info": Combat.skill_info(kael, "kael_tiro_rapido", 1), "targets": [foe], "slot": 0},
		{"actor": brann, "kind": "guard", "slot": 0},
		{"actor": foe, "kind": "item", "item_id": "pocao_menor", "targets": [foe], "slot": 0},
	]
	entries.shuffle()
	var ord := Combat.order_actions(entries)
	var kinds := ord.map(func(e): return str(e["actor"]["id"]) + ":" + str(e["kind"]))
	check(ord[0]["kind"] == "item", "item resolves first %s" % str(kinds))
	check(ord[1]["kind"] == "guard", "guard second %s" % str(kinds))
	check(ord[2]["actor"] == kael, "priority +1 third %s" % str(kinds))
	check(ord[3]["actor"] == aren, "normal fourth %s" % str(kinds))
	check(ord[4]["actor"] == tova, "heavy fifth %s" % str(kinds))
	check(ord[5]["actor"] == boss, "charged last %s" % str(kinds))
	var fast := Combat.make_ally("sef", 0)
	var slow := Combat.make_ally("brann", 1)
	fast["stats"]["spd"] = 50.0
	slow["stats"]["spd"] = 5.0
	var tie := Combat.order_actions([
		{"actor": slow, "kind": "attack", "info": Combat.basic_attack(slow), "targets": [foe], "slot": 0},
		{"actor": fast, "kind": "attack", "info": Combat.basic_attack(fast), "targets": [foe], "slot": 0},
	])
	check(tie[0]["actor"] == fast, "speed breaks priority ties")
	check(Combat.actions_for(boss) == 2, "boss acts twice")
	check(Combat.enemy_actions(boss, [boss], [aren, brann]).size() == 2, "boss plans two actions")
	check(Combat.actions_for(foe) == 1, "common enemy acts once")
	var herald := Combat.make_enemy("caelum_arauto", 0)
	check(Combat.actions_for(herald) == 2, "final boss two actions early")
	herald["hp"] = int(herald["stats"]["hp"] * 0.3)
	Combat.check_phase(herald)
	Combat.check_phase(herald)
	check(Combat.actions_for(herald) == 3, "final boss three actions in last phase")
	foe["alive"] = false
	foe["hp"] = 0
	var rt := Combat.retarget(aren, {"kind": "attack", "info": Combat.basic_attack(aren), "targets": [foe]}, [aren, brann], [foe, foe2])
	check(rt.size() == 1 and rt[0] == foe2, "retarget to living foe")
	var rt2 := Combat.retarget(aren, {"kind": "skill", "info": {"target": "allEnemies"}, "targets": [foe, foe2]}, [aren], [foe, foe2])
	check(rt2.size() == 1 and rt2[0] == foe2, "aoe drops fallen")
	foe["alive"] = true
	foe["hp"] = foe["stats"]["hp"]
	var u := Combat.make_enemy("lobinho_cinza", 3)
	u["regen"] = {"hp": 0, "mp": 0, "sp": 0}
	u["dots"].append({"amount": 5, "turns": 2})
	Combat.add_buff(u, "atk", 20, 2)
	u["stun"] = 1
	Combat.begin_round([u])
	var hp0 := int(u["hp"])
	Combat.end_round(u)
	check(int(u["hp"]) == hp0 - 5, "dot ticks once per round")
	check(int(u["buffs"][0]["turns"]) == 1, "buff duration ticks at round end")
	check(int(u["stun"]) == 0, "stun spent at round end")
	Combat.end_round(u)
	check(int(u["hp"]) == hp0 - 10 and u["dots"].is_empty() and u["buffs"].is_empty(), "effects expire after their rounds")
	u["acted"] = true
	Combat.apply_effects(aren, {"target": "enemy", "effects": [{"kind": "stun", "chance": 1.0, "turns": 1}]}, [u])
	if int(u["stun"]) > 0:
		Combat.end_round(u)
		check(int(u["stun"]) == 1, "stun after acting carries to next round")
	var s := Combat.make_enemy("lobinho_cinza", 4)
	for i in 5:
		Combat.add_buff(s, "def", -20, 3)
	check(Combat.stage_of(s, "def") == -3, "stages clamp at -3")
	check(is_equal_approx(Combat.stat(s, "def"), maxf(1.0, float(s["stats"]["def"]) * 0.4)), "20 percent per stage")
	Combat.add_buff(s, "def", 40, 3)
	check(Combat.stage_of(s, "def") == -1, "big buff is two stages")
	var w := Combat.make_enemy("limo_orvalho", 5)
	w["weak"] = ["fire"]
	w["acted"] = true
	aren["element"] = "fire"
	var m1 := Combat.damage_mult(aren, w, {"element": "fire", "n_targets": 1}, false)
	check(is_equal_approx(float(m1["mult"]), 1.5 * 1.2), "weak and same element stack")
	var m2 := Combat.damage_mult(aren, w, {"element": "none", "n_targets": 3}, true)
	check(is_equal_approx(float(m2["mult"]), 1.5 * 0.75), "crit and aoe")
	w["acted"] = false
	var m3 := Combat.damage_mult(aren, w, {"element": "none", "n_targets": 1}, false)
	check(is_equal_approx(float(m3["mult"]), 1.15) and m3["first"], "speed advantage bonus")
	w["defend"] = true
	w["acted"] = true
	var m4 := Combat.damage_mult(aren, w, {"element": "none", "n_targets": 1}, false)
	check(is_equal_approx(float(m4["mult"]), 0.6), "active defense cuts 40 percent")
	check(is_equal_approx(Combat.xp_scale(20, 5.0), 1.5) and is_equal_approx(Combat.xp_scale(1, 20.0), 0.5) and is_equal_approx(Combat.xp_scale(6, 5.0), 1.1), "xp scales with level gap")
	aren["fulgor"] = 100
	brann["fulgor"] = 100
	var av := Combat.combos_available([aren, brann])
	check(av.size() == 1 and str(av[0]["id"]) == "muralha_em_brasa", "combo visible when bars full")
	brann["fulgor"] = 40
	check(Combat.combos_available([aren, brann]).is_empty(), "combo hidden with partial bar")
	brann["fulgor"] = 100
	Game.set_flag("combo_muralha_em_brasa", false)
	check(Combat.combos_available([aren, brann]).is_empty(), "combo locked by explicit flag")
	Game.set_flag("combo_muralha_em_brasa", true)
	brann["alive"] = false
	check(Combat.combos_available([aren, brann]).is_empty(), "combo needs living members")
	brann["alive"] = true
	var mira := Combat.make_ally("mira", 2)
	tova["fulgor"] = 100
	mira["fulgor"] = 100
	var trio := Combat.combos_available([aren, brann, mira, tova])
	var ids := trio.map(func(c): return str(c["id"]))
	check(ids.has("forja_da_aurora") and ids.has("aco_sagrado") and ids.has("muralha_em_brasa"), "trio and duo combos listed %s" % str(ids))
	check(not Combat.ultimate_info(aren).is_empty(), "hero has an ultimate")
	check(Combat.item_list().size() >= 1, "battle items listed")


func live_battle() -> void:
	Party.set_active(["aren", "brann"])
	for m in Party.all_members():
		Stats.heal_full(m)
	Game.start_battle({"enemies": ["lobo_alfa"], "bg": "forest", "on_win": func(_d): result = "win", "on_lose": func(_d): result = "lose"})
	await sleep(0.5)
	var wait_n := 0
	while wait_n < 40 and (tree.current_scene == null or not tree.current_scene.has_signal("confirm_opened")):
		wait_n += 1
		await sleep(0.1)
	battle = tree.current_scene
	if battle == null or not battle.has_signal("confirm_opened"):
		check(false, "battle scene")
		return
	battle.menu_opened.connect(_on_menu)
	battle.confirm_opened.connect(_on_confirm)
	battle.round_started.connect(_on_round)
	battle.action_started.connect(_on_action)
	battle.defense_prompt.connect(_on_defense)
	var g := 0
	while g < 3000:
		await sleep(0.05)
		g += 1
		if Tutorial.is_open():
			Tutorial.close_now()
		if not is_instance_valid(battle):
			break
		if battle.phase == "resolve" and battle.queue_index >= 0:
			var q: Array = battle.queue
			for i in range(1, q.size()):
				if float(q[i]["pri"]) > float(q[i - 1]["pri"]) + 0.001:
					orders_ok = false
		if battle.hud.victory_open and battle.hud._victory_ready:
			battle.hud._close_victory()
			break
		if battle.hud._line_wait:
			battle.hud._line_wait = false
	await sleep(1.0)
	check(result == "win", "live battle won")
	check(backs_done >= 1, "back returns to previous member")
	check(orders_ok, "resolution queue sorted by priority")
	check(boss_double, "boss planned two actions in a round")
	check(combo_picked, "combo chosen from fulgor menu")
	if is_instance_valid(battle):
		check(int(battle.combos_used) >= 1, "combo resolved")
		check(int(battle.defense_count) >= 1, "active defense simulated")


func _on_round(n: int) -> void:
	rounds_seen = n
	await tree.process_frame
	if not is_instance_valid(battle):
		return
	var boss_acts := 0
	for e in battle.enemy_plan:
		if e["actor"].get("boss", false):
			boss_acts += 1
	if boss_acts >= 2:
		boss_double = true
	for e in battle.enemies:
		if n <= 2:
			e["hp"] = maxi(int(e["hp"]), int(e["stats"]["hp"]) - 5)
		elif n >= 4:
			e["hp"] = 1
	for a in battle.allies:
		a["hp"] = a["stats"]["hp"]
	if n == 2:
		for a in battle.allies:
			a["fulgor"] = Combat.FULGOR_MAX
		combo_round = true
		battle.hud._draw_cmd()
		battle.hud.refresh_all()


func _on_menu(actor: Dictionary) -> void:
	menus += 1
	await sleep(0.1)
	var hud = battle.hud
	if rounds_seen == 1 and backs_done == 0 and actor.get("member_id") == "brann":
		backs_done += 1
		hud._input_command(false, false, false, false, false, true)
		return
	if combo_round and not combo_picked and hud._cmd_enabled("fulgor"):
		await sleep(0.2)
		shot("fulgor_menu")
		hud.choose_command("fulgor")
		await sleep(0.2)
		shot("fulgor_list")
		for i in hud.list_rows.size():
			if hud.list_rows[i]["kind"] == "combo":
				hud.choose_row(i)
				await sleep(0.1)
				if hud.state == "target":
					hud._confirm_target()
				combo_picked = true
				return
		hud._input_list(false, false, false, true)
	hud.choose_command("attack")
	await sleep(0.05)
	if hud.state == "target":
		hud._confirm_target()


func _on_action(e: Dictionary) -> void:
	var k := str(e.get("kind", ""))
	if k == "combo":
		await sleep(0.35)
		shot("combo_zoom")
		await sleep(0.6)
		shot("combo_hit")
	elif bool(e.get("info", {}).get("charged", false)):
		shot("charged_strike")


func _on_defense(_a: Dictionary) -> void:
	await tree.process_frame
	await tree.process_frame
	shot("defense_prompt")
	if is_instance_valid(battle):
		battle.press_defense()


func _on_confirm() -> void:
	await sleep(0.1)
	if is_instance_valid(battle):
		battle.hud.confirm_round(true)
