extends Node

var failures: Array = []
var passes := 0


func check(cond: bool, label: String) -> void:
	if cond:
		passes += 1
	else:
		failures.append(label)
		printerr("FAIL: ", label)


func run(tree: SceneTree) -> void:
	await tree.process_frame
	test_data()
	test_new_game()
	test_i18n()
	test_level_up()
	test_equip()
	test_items()
	test_quests()
	test_combat()
	await test_save()
	await test_scene_flow(tree)
	if DisplayServer.get_name() != "headless" and DirAccess.dir_exists_absolute("/home/user/spec/godot_shots"):
		await tree.process_frame
		get_viewport().get_texture().get_image().save_png("/home/user/spec/godot_shots/core_smoke_1.png")
	print("CORE_SMOKE passes=%d failures=%d" % [passes, failures.size()])
	for f in failures:
		print("  - ", f)
	await tree.create_timer(0.8, true, false, true).timeout
	tree.quit(0 if failures.is_empty() else 1)


func test_data() -> void:
	check(Db.items.size() > 20, "items loaded")
	check(Db.classes.has("spellblade"), "classes loaded")
	check(Db.enemies.has("limo_tutorial"), "enemies loaded")
	check(Db.tiers.has("divine"), "tiers loaded")
	check(Db.items["pocao_menor"]["price"] is int, "json ints normalized")


func test_new_game() -> void:
	Game.new_game("Teo")
	check(Game.hero_name() == "Teo", "custom hero name")
	check(Game.state["party"] == ["aren"], "party starts with hero")
	var hero := Party.member("aren")
	check(not hero.is_empty(), "hero member exists")
	check(hero["equip"]["weapon"] == "espada_treino", "starter weapon equipped")
	check(int(hero["hp"]) == int(Stats.get_stats(hero)["hp"]), "hero full hp")
	check(hero["skills"].size() >= 1, "starter skills")
	check(Inventory.count("pocao_menor") == 3, "starting potions")
	check(Game.party.active().size() == 1, "party instance call")


func test_i18n() -> void:
	I18n.set_lang("en")
	check(I18n.tr_obj({"pt": "Olá {hero}", "en": "Hello {hero}"}) == "Hello Teo", "tr_obj hero replace")
	check(I18n.t("title_new") == "New Game", "t lookup")
	check(I18n.t("missing_key_xyz") == "missing_key_xyz", "t fallback")
	check(Db.char_name("aren") == "Teo", "hero char name")
	I18n.set_lang("pt")


func test_level_up() -> void:
	var hero := Party.member("aren")
	var need := Stats.xp_to_next(1)
	check(need == 35, "xp curve level 1")
	var before_atk: int = Stats.get_stats(hero)["atk"]
	var ev := Stats.gain_xp(hero, need)
	check(ev.size() == 1 and int(hero["level"]) == 2, "level up to 2")
	check(int(hero["statPoints"]) == 3 and int(hero.get("skillPoints", 0)) == 0, "level up points")
	check(int(Stats.get_stats(hero)["atk"]) >= before_atk, "stats grow")
	var hp_before: int = Stats.get_stats(hero)["hp"]
	check(Stats.allocate(hero, "hp", 1), "allocate hp")
	check(int(Stats.get_stats(hero)["hp"]) == hp_before + 8, "allocate hp +8")
	check(not Stats.allocate(hero, "atk", 5), "allocate over budget fails")


func test_equip() -> void:
	var hero := Party.member("aren")
	var locked := ""
	for id in Db.items:
		var it: Dictionary = Db.items[id]
		if it.get("kind") == "weapon" and it.get("req") is Dictionary and int(it["req"].get("level", 0)) > 10:
			locked = id
			break
	check(locked != "", "found high level weapon")
	if locked != "":
		Inventory.add(locked, 1)
		var r := Inventory.equip("aren", locked)
		check(not r["ok"] and str(r["reason"]) != "", "equip blocked by requirement")
		check(Inventory.count(locked) == 1, "item kept after failed equip")
	var bow := ""
	for id in Db.items:
		var it2: Dictionary = Db.items[id]
		if it2.get("kind") == "weapon" and it2.get("wtype") == "bow":
			bow = id
			break
	if bow != "":
		var cr := Stats.can_equip(hero, bow)
		check(not cr["ok"], "spellblade cannot use bow")
	var armor := ""
	for id in Db.items:
		var it3: Dictionary = Db.items[id]
		if it3.get("kind") == "armor" and Stats.can_equip(hero, id)["ok"]:
			armor = id
			break
	check(armor != "", "found equippable armor")
	if armor != "":
		Inventory.add(armor, 1)
		var r2 := Inventory.equip("aren", armor)
		check(r2["ok"], "equip armor ok")
		check(hero["equip"]["armor"] == armor, "armor slot set")
		var u := Inventory.unequip("aren", "armor")
		check(u["ok"] and Inventory.count(armor) == 1, "unequip returns item")


func test_items() -> void:
	var hero := Party.member("aren")
	var max_hp: int = Stats.get_stats(hero)["hp"]
	hero["hp"] = 10
	var r := Inventory.use_field("pocao_menor", ["aren"])
	check(r["ok"], "potion used")
	check(int(hero["hp"]) > 10 and int(hero["hp"]) <= max_hp, "potion healed")
	check(Inventory.count("pocao_menor") == 2, "potion consumed")
	hero["hp"] = max_hp
	var r2 := Inventory.use_field("pocao_menor", ["aren"])
	check(not r2["ok"] and Inventory.count("pocao_menor") == 2, "no effect at full hp")
	Inventory.add("repelente", 1)
	var r3 := Inventory.use_field("repelente", [])
	check(r3["ok"] and int(Game.state["repel"]) > 0, "repel works")


func test_quests() -> void:
	var got := []
	var cb := func(text, kind): got.append(kind)
	Game.quest_notice.connect(cb)
	Quests.reset()
	var qid := "mq01_cinzas_vila"
	check(Quests.start(qid), "quest started")
	check(Quests.status(qid) == "active", "quest active")
	check(got.has("start"), "quest_notice start")
	var n = Quests.pop_notice()
	check(n is Dictionary and n["kind"] == "start", "pop_notice start")
	var q: Dictionary = Db.quests[qid]
	var gold_before := Game.gold()
	for step in q["steps"]:
		var t := str(step["type"])
		var target = step.get("target")
		var tgt := str(target[0] if target is Array else target)
		for i in int(step.get("count", 1)):
			match t:
				"talk":
					Quests.notify({"type": "talk", "npc": tgt})
				"kill":
					Quests.notify({"type": "kill", "enemy": tgt})
				"boss":
					Quests.notify({"type": "boss", "enemy": tgt})
				"reach":
					Quests.notify({"type": "reach", "map": tgt})
				"collect":
					Inventory.add(tgt, 1)
					Quests.notify({"type": "collect", "item": tgt})
				"flag":
					Game.set_flag(tgt, true)
	check(Quests.status(qid) == "done", "quest completed")
	check(got.has("done"), "quest_notice done")
	check(Game.gold() >= gold_before + int(Quests.reward_for(qid)["gold"]), "quest gold reward")
	var rw := Quests.reward_for({"difficulty": 3, "rewards": {"gold": 100, "xp": 10}})
	check(int(rw["gold"]) == 300 and int(rw["xp"]) == 30, "difficulty multiplier")
	Game.quest_notice.disconnect(cb)
	Quests.reset()


func test_combat() -> void:
	var ally := Combat.make_ally("aren", 0)
	var foe := Combat.make_enemy("limo_tutorial", 0)
	check(not ally.is_empty() and not foe.is_empty(), "units built")
	var info := Combat.basic_attack(ally)
	var total := 0
	var lo := 999999
	var hi := 0
	for i in 200:
		var r := Combat.calc_damage(ally, foe, info)
		total += int(r["amount"])
		if not r["crit"]:
			lo = mini(lo, int(r["amount"]))
			hi = maxi(hi, int(r["amount"]))
	var expected := Combat.stat(ally, "atk") * 4.0 * (100.0 / (100.0 + Combat.stat(foe, "def")))
	check(float(lo) >= floorf(expected * 0.9) - 1.0 and float(hi) <= ceilf(expected * 1.1) + 1.0, "damage formula range")
	foe["guard"] = true
	var g := Combat.calc_damage(ally, foe, {"type": "physical", "power": 1.0, "element": "none"})
	foe["guard"] = false
	check(float(g["amount"]) <= expected * 1.1 * 1.75 * 0.5 + 1.0, "guard halves")
	var fire := Combat.calc_damage(ally, foe, {"type": "magical", "power": 1.0, "element": "fire"})
	check(fire["weak"], "weakness detected")
	Combat.add_buff(ally, "atk", 30, 2)
	check(is_equal_approx(Combat.stat(ally, "atk"), float(ally["stats"]["atk"]) * (1.0 + Combat.STAGE_PCT / 100.0)), "buff applies")
	Combat.add_buff(ally, "atk", 90, 2)
	check(Combat.buff_total(ally, "atk") <= Combat.BUFF_CAP, "buff cap")
	Combat.start_turn(ally)
	Combat.start_turn(ally)
	check(ally["buffs"].is_empty(), "buffs expire")
	ally["hp"] = 10
	var ev := Combat.start_turn(ally)
	check(int(ev["hp"]) > 0, "regen ticks")
	var bonus := Combat.new_bonus()
	var booster := ""
	for id in Db.items:
		var e = Db.items[id].get("effect", {})
		if e is Dictionary and e.get("bonus") is Dictionary and e["bonus"].has("xp"):
			booster = id
			break
	if booster != "":
		Combat.apply_item(ally, Db.items[booster], [ally], bonus)
		check(float(bonus["xp"]) > 0.0, "loot booster xp")
	var rw := Combat.rewards([foe], bonus)
	check(int(rw["xp"]) >= int(rw["base_xp"]), "boosted rewards")
	var act := Combat.choose_action(foe, [foe], [ally])
	check(act["targets"].size() >= 1, "ai picks target")
	Combat.init_times([ally, foe])
	check(not Combat.next_actor([ally, foe]).is_empty(), "turn order")
	var hero := Party.member("aren")
	var lvl := int(hero["level"])
	var res := Combat.apply_victory([ally], [foe], Combat.new_bonus())
	check(int(res["rewards"]["xp"]) > 0 and (int(hero["level"]) > lvl or int(hero["xp"]) > 0), "victory grants xp")


func test_save() -> void:
	Game.state["x"] = 7
	check(Save.save(3), "save slot 3")
	Game.state["x"] = 1
	check(Save.load(3), "load slot 3")
	check(int(Game.state["x"]) == 7 and Game.state["x"] is int, "state restored")
	check(Game.hero_name() == "Teo", "hero name restored")
	var l := Save.list()
	check(l.size() == 3 and l[2]["exists"] and l[2]["hero_name"] == "Teo", "save list")
	Save.remove(3)
	await get_tree().process_frame


func test_scene_flow(tree: SceneTree) -> void:
	var calls := []
	var node := Control.new()
	var ov := Game.push_overlay(node)
	check(Game.has_overlay() and ov == node, "push overlay")
	Game.pop_overlay()
	await tree.process_frame
	check(not Game.has_overlay(), "pop overlay")
	Toast.push("Toast test", UiKit.GOLD)
	Sfx.play("confirm")
	Sfx.blip("high")
	var prev_speed := Settings.speed
	Settings.speed = 1
	Settings.cycle_speed()
	check(Settings.speed == 2 and is_equal_approx(Engine.time_scale, 2.0), "speed cycle")
	Settings.speed = prev_speed
	Settings.apply()
	Settings.save_settings()
	Game.state["map"] = "vila_aurora"
	Game.state["x"] = 5
	Game.state["y"] = 6
	await Game.start_battle({"enemies": ["limo_tutorial"], "on_win": func(): calls.append("win")})
	Game.state["x"] = 99
	var guard := 0
	while calls.is_empty() and guard < 600:
		guard += 1
		await tree.process_frame
	if not ResourceLoader.exists(Game.BATTLE_SCENE):
		check(calls.has("win"), "battle on_win called")
		check(int(Game.state["x"]) == 5, "position restored")
	var shown := Tutorial.trigger("menu")
	await tree.process_frame
	check(Tutorial.is_open() == (not Tutorial.content("menu").is_empty()), "tutorial opens")
	var guard_t := 0
	while Tutorial.is_open() and guard_t < 20:
		guard_t += 1
		Tutorial.close_now()
		for i in 4:
			await tree.process_frame
	check(not Tutorial.is_open() and not tree.paused, "tutorial closes and unpauses")
	check(Tutorial.seen("menu"), "tutorial seen")
