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
	Tutorial.enabled = false
	test_data()
	test_ap_and_skills()
	test_branches()
	test_equip()
	test_attributes()
	test_passives()
	test_relics()
	test_bonus_items()
	test_difficulty()
	test_migration()
	test_weakness()
	Tutorial.enabled = true
	print("PROGRESSION passes=%d failures=%d" % [passes, failures.size()])
	for f in failures:
		print("  - ", f)
	tree.quit(0 if failures.is_empty() else 1)


func test_data() -> void:
	var missing := []
	for cid in ["aren", "brann", "sef", "mira", "kael", "tova"]:
		var m := Party.make_member(cid, 1)
		for n in Stats.tree(m):
			var sid := str(n.get("skill", ""))
			for bl in Progression.BRANCH_LEVELS:
				if Progression.branch_options(sid, int(bl)).size() != 2:
					missing.append("%s@%d" % [sid, bl])
		var ps: Array = Progression.passives_of(cid)
		check(ps.size() >= 3, "passives for " + cid)
		check(Db.characters[cid].get("temperament") is Dictionary, "temperament for " + cid)
	check(missing.is_empty(), "every hero skill has two branches at 3 and 5: " + str(missing.slice(0, 5)))
	var relics := 0
	for iid in Db.items:
		if Progression.is_relic(iid):
			relics += 1
			for lang in ["pt", "en", "it", "es", "ja"]:
				I18n.set_lang(lang)
				check(Db.item_name(iid) != iid, "relic name %s %s" % [iid, lang])
	I18n.set_lang("pt")
	check(relics >= 8, "at least 8 relics (%d)" % relics)
	var placed := {}
	for mid in Db.maps:
		for c in Db.maps[mid].get("chests", []):
			for it in c.get("items", []) if c.get("items") is Array else []:
				var iid := str(it.get("id", it) if it is Dictionary else it)
				if Progression.is_relic(iid):
					placed[iid] = true
			if c.get("item") is String and Progression.is_relic(str(c["item"])):
				placed[str(c["item"])] = true
	for qid in Db.quests:
		for it in Db.quests[qid].get("rewards", {}).get("items", []):
			var qi := str(it.get("id", it) if it is Dictionary else it)
			if Progression.is_relic(qi):
				placed[qi] = true
	check(placed.size() >= 8, "relics placed in chests or quests (%d)" % placed.size())
	for key in ["tut_prog_ap_title", "diff_normal", "relic_slot_main", "prog_equip_full"]:
		for lang in ["pt", "en", "it", "es", "ja"]:
			I18n.set_lang(lang)
			check(I18n.t(key) != key, "string %s in %s" % [key, lang])
	I18n.set_lang("pt")
	for mid in ["vila_aurora", "porto_lumen"]:
		var has_npc := false
		for n in Db.maps[mid].get("npcs", []):
			if str(n.get("script", "")).begins_with("npc_instrutor"):
				has_npc = true
		check(has_npc, "respec npc in " + mid)


func test_ap_and_skills() -> void:
	Game.new_game("Teste")
	var hero := Party.member("aren")
	check(int(hero.get("skillPoints", 0)) == 0, "no skill points on new game")
	check(Progression.ap_of(hero) == 0, "hero starts with 0 AP")
	var lobo := Progression.enemy_ap(Db.enemies["lobo_cinzento"])
	var alfa := Progression.enemy_ap(Db.enemies["lobo_alfa"])
	check(lobo > 0 and alfa >= lobo * 5, "boss AP well above common (%d vs %d)" % [alfa, lobo])
	var limo := Progression.enemy_ap(Db.enemies["limo_tutorial"])
	check(lobo > limo, "AP scales with enemy level")
	var allies := [Combat.make_ally("aren", 0)]
	var enemies := [Combat.make_enemy("lobo_cinzento", 0)]
	enemies[0]["alive"] = false
	enemies[0]["hp"] = 0
	var rw := Combat.rewards(enemies)
	check(int(rw.get("ap", 0)) == lobo, "battle rewards include AP")
	Combat.apply_victory(allies, enemies)
	check(Progression.ap_of(hero) == lobo, "victory grants AP to members")
	var target := ""
	for n in Stats.tree(hero):
		var sid := str(n.get("skill", ""))
		if Progression.skill_level(hero, sid) == 0 and Progression.node_level(hero, sid) <= 1 and not Progression.is_ultimate(sid):
			target = sid
			break
	if target == "":
		for n in Stats.tree(hero):
			var sid2 := str(n.get("skill", ""))
			if Progression.skill_level(hero, sid2) > 0 and not Progression.is_ultimate(sid2):
				target = sid2
				break
	check(target != "", "found a skill to learn")
	var cost := Progression.next_cost(hero, target)
	hero["ap"] = 0
	check(not Stats.can_learn(hero, target).get("ok", false), "cannot learn without AP")
	hero["ap"] = cost + 3
	var lv0 := Progression.skill_level(hero, target)
	var before := Stats.effective_skill(hero, target)
	check(Stats.learn(hero, target).get("ok", false), "learn/upgrade with AP")
	check(Progression.skill_level(hero, target) == lv0 + 1, "skill level raised")
	check(Progression.ap_of(hero) == 3, "AP spent (%d)" % Progression.ap_of(hero))
	if lv0 >= 1:
		var after := Stats.effective_skill(hero, target)
		check(float(after.get("power", 0)) > float(before.get("power", 0)), "upgrade raises power")
	check(Progression.upgrade_cost(hero, target, 3) > Progression.upgrade_cost(hero, target, 2), "upgrade cost grows")
	check(Progression.level_cost_mult(3) > Progression.level_cost_mult(1), "upgrade raises resource cost")


func test_branches() -> void:
	Game.new_game("Teste")
	var hero := Party.member("aren")
	hero["level"] = 30
	var sid := "aren_corte_cinza" if Db.skills.has("aren_corte_cinza") else ""
	if sid == "":
		for n in Stats.tree(hero):
			if Progression.skill_level(hero, str(n["skill"])) > 0:
				sid = str(n["skill"])
				break
	hero["skills"][sid] = 2
	hero["ap"] = 99999
	var r := Stats.learn(hero, sid)
	check(int(r.get("branch", 0)) == 3, "reaching level 3 asks for a branch")
	check(Progression.pending_branch(hero, sid) == 3, "branch pending at 3")
	check(not Stats.can_learn(hero, sid).get("ok", false), "pending branch blocks upgrade")
	var base := Stats.effective_skill(hero, sid)
	check(Progression.choose_branch(hero, sid, 3, 1), "choose branch")
	check(not Progression.choose_branch(hero, sid, 3, 0), "branch choice is permanent")
	var mod := Stats.effective_skill(hero, sid)
	check(JSON.stringify(mod) != JSON.stringify(base), "branch changes the skill")
	check(Stats.learn(hero, sid).get("ok", false), "upgrade after choosing")
	Stats.learn(hero, sid)
	check(Progression.pending_branch(hero, sid) == 5, "second branch at 5")
	Progression.choose_branch(hero, sid, 5, 0)
	check(Progression.active_mods(hero, sid).size() == 2, "two active branch mods")


func test_equip() -> void:
	Game.new_game("Teste")
	var hero := Party.member("aren")
	hero["level"] = 40
	for n in Stats.tree(hero):
		var sid := str(n.get("skill", ""))
		if Progression.equipable(sid):
			hero["skills"][sid] = maxi(1, Progression.skill_level(hero, sid))
	Progression.auto_fill(hero)
	check(Progression.equipped(hero).size() == Progression.MAX_EQUIP, "auto fill to 6")
	var extra := ""
	for sid in Progression.owned_skills(hero):
		if Progression.equipable(sid) and not Progression.is_equipped(hero, sid):
			extra = sid
			break
	check(extra != "", "has unequipped skill")
	check(not Progression.toggle_equip(hero, extra).get("ok", false), "cannot equip a 7th skill")
	var first: String = Progression.equipped(hero)[0]
	check(Progression.toggle_equip(hero, first).get("ok", false), "unequip")
	check(Progression.toggle_equip(hero, extra).get("ok", false), "equip after freeing slot")
	var u := Combat.make_ally("aren", 0)
	var ids: Array = u["skills"].map(func(s): return str(s["id"]))
	check(ids.size() <= Progression.MAX_EQUIP and ids.has(extra) and not ids.has(first), "battle uses equipped skills only")


func test_attributes() -> void:
	Game.new_game("Teste")
	var hero := Party.member("aren")
	Stats.gain_xp(hero, Stats.xp_to_next(1))
	Stats.gain_xp(hero, Stats.xp_to_next(2))
	var pts := int(hero.get("statPoints", 0))
	check(pts == Progression.stat_earned(hero), "points per level kept (%d)" % pts)
	var cap := Progression.stat_cap(hero)
	check(cap == int(ceil(pts / 2.0)), "cap is half of earned")
	var n := 0
	while Stats.allocate(hero, "atk", 1):
		n += 1
	check(n == cap, "allocation stops at cap (%d)" % n)
	check(Stats.allocate(hero, "def", 1), "other stats still allowed")
	Game.state["gold"] = 0
	var cost := Progression.respec_cost_member(hero)
	check(cost > 0, "respec has a gold cost")
	Progression.respec_member(hero)
	check(int(hero["statPoints"]) == pts and Progression.alloc_of(hero, "atk") == 0, "respec refunds points")
	check(Progression.temperament_mult("aren", "res") > 1.0 and Progression.temperament_mult("aren", "spd") < 1.0, "aren temperament")
	check(absf(Progression.temperament_mult("sef", "spd") - 1.1) < 0.001, "temperament is 10%")


func test_passives() -> void:
	Game.new_game("Teste")
	Party.recruit("brann", 10)
	Party.recruit("kael", 10)
	Party.set_active(["aren", "brann", "kael"])
	var a := Combat.make_ally("aren", 0)
	var b := Combat.make_ally("brann", 1)
	var k := Combat.make_ally("kael", 2)
	check(Combat.has_passive(a, "aren_alternancia"), "hero role passive active")
	check(Combat.has_passive(b, "brann_muralha_viva"), "tank role passive active")
	check(Combat.has_passive(b, "brann_coracao_mole"), "level passive unlocked at 10")
	check(not Combat.has_passive(b, "brann_veterano"), "level passive locked below 18")
	var e := Combat.make_enemy("lobo_cinzento", 0)
	e["hp"] = 99999
	e["stats"]["hp"] = 99999
	a["hp"] = int(a["stats"]["hp"]) / 5
	var cover := Combat.find_cover(a, [a, b, k])
	check(not cover.is_empty() and cover["uid"] == b["uid"], "tank covers low ally")
	var info := Combat.basic_attack(k)
	var plain := float(Combat.passive_mult(k, e, info, false).get("mult", 1.0))
	Combat.add_buff(e, "def", -20, 2)
	var marked := float(Combat.passive_mult(k, e, info, false).get("mult", 1.0))
	check(marked > plain, "ranger bonus vs marked target")


func test_relics() -> void:
	Game.new_game("Teste")
	Inventory.add("reliquia_pena_sabia", 1)
	Inventory.add("reliquia_selo_mestre", 1)
	Inventory.add("reliquia_trevo_dourado", 1)
	check(Progression.owned_relics().size() == 3, "owned relics listed")
	check(Progression.set_relic(0, "reliquia_pena_sabia"), "set main relic")
	Progression.set_relic(0, "reliquia_pena_sabia")
	Progression.set_relic(1, "reliquia_selo_mestre")
	var xp := Progression.relic_value("xp")
	var ap := Progression.relic_value("ap")
	check(absf(xp - 0.15) < 0.001, "main relic full effect (%.3f)" % xp)
	check(absf(ap - 0.125) < 0.001, "support relic half effect (%.3f)" % ap)
	var eq := Progression.equipped_relics()
	check(eq.size() == 2, "two relics equipped")
	Progression.set_relic(1, "")
	check(Progression.equipped_relics().size() == 1, "relic removed")


func test_bonus_items() -> void:
	Game.new_game("Teste")
	var hero := Party.member("aren")
	Inventory.add("moeda_sorte", 1)
	Inventory.add("gema_talento", 1)
	var r := Inventory.use_field("moeda_sorte", ["aren"])
	check(r.get("ok", false), "bonus coin usable from field")
	check(Progression.bonus_pct("gold") > 0.0, "gold buff active")
	check(Inventory.count("moeda_sorte") == 0, "bonus item consumed")
	for i in Progression.BONUS_BATTLES:
		Progression.tick_bonus_buffs()
	check(Progression.bonus_pct("gold") == 0.0, "gold buff expires after battles")
	var ap0 := Progression.ap_of(hero)
	check(Inventory.use_field("gema_talento", ["aren"]).get("ok", false), "talent gem usable from field")
	check(Progression.ap_of(hero) == ap0 + Progression.STAT_BONUS_AP, "talent gem grants AP")
	var bonus := 0
	for iid in Db.items:
		var eff = Db.items[iid].get("effect", {})
		if eff is Dictionary and eff.get("bonus") is Dictionary and str(Db.items[iid].get("use", "")) == "field":
			bonus += 1
	check(bonus >= 7, "seven bonus consumables usable in field (%d)" % bonus)


func test_difficulty() -> void:
	Game.new_game("Teste")
	check(Progression.difficulty() == "normal", "default difficulty normal")
	Progression.set_difficulty("easy")
	var easy_hp := int(Combat.make_enemy("lobo_cinzento", 0)["stats"]["hp"])
	var easy_boss := int(Combat.make_enemy("lobo_alfa", 0)["stats"]["hp"])
	var easy_cave := int(Combat.make_enemy("morcego_cristal" if Db.enemies.has("morcego_cristal") else "esqueleto", 0)["stats"]["hp"])
	Progression.set_difficulty("normal")
	var n_hp := int(Combat.make_enemy("lobo_cinzento", 0)["stats"]["hp"])
	var n_boss := int(Combat.make_enemy("lobo_alfa", 0)["stats"]["hp"])
	var n_cave := int(Combat.make_enemy("morcego_cristal" if Db.enemies.has("morcego_cristal") else "esqueleto", 0)["stats"]["hp"])
	check(n_hp >= int(easy_hp * 1.45), "normal early HP x1.5 (%d vs %d)" % [n_hp, easy_hp])
	check(n_cave >= easy_cave * 2, "normal late HP at least x2")
	check(n_boss >= easy_boss * 2, "normal boss HP at least x2")
	check(Progression.enemy_dmg_mult("lobo_cinzento") >= 1.8, "normal early damage x1.8")
	check(not Progression.smart_ai(), "normal AI not smart")
	Progression.set_difficulty("hero")
	check(Progression.smart_ai(), "hero AI smart")
	check(Progression.heal_drop_mult() < 1.0, "hero fewer healing drops")
	check(Progression.enemy_dmg_mult("lobo_cinzento") > 1.8 * 1.19, "hero +20% damage")
	Progression.set_difficulty("normal")
	var hero := Party.member("aren")
	hero["hp"] = 5
	Stats.gain_xp(hero, Stats.xp_to_next(1))
	check(int(hero["hp"]) < int(Stats.get_stats(hero)["hp"]), "normal: level up heals only the max HP gain")
	Progression.set_difficulty("easy")
	hero["hp"] = 5
	Stats.gain_xp(hero, Stats.xp_to_next(int(hero["level"])))
	check(int(hero["hp"]) == int(Stats.get_stats(hero)["hp"]), "easy: level up heals fully")
	check(Progression.retry_full_heal(), "easy retry heals")
	Progression.set_difficulty("normal")
	check(not Progression.retry_full_heal(), "normal retry keeps HP")


func test_migration() -> void:
	Game.new_game("Velho")
	var hero := Party.member("aren")
	hero.erase("ap")
	hero.erase("equipped")
	hero.erase("branches")
	hero["skillPoints"] = 3
	Game.state.erase("difficulty")
	Game.state.erase("relics")
	Progression.migrate(Game.state)
	check(Progression.ap_of(hero) == 3 * Progression.AP_PER_POINT, "old skill points become AP")
	check(int(hero.get("skillPoints", 0)) == 0, "skill points cleared")
	check(Game.state.get("relics") is Dictionary, "relic slots added")
	check(Progression.DIFFS.has(str(Game.state.get("difficulty", ""))), "difficulty added on load")
	check(Progression.equipped(hero).size() > 0, "equipped filled on load")


func test_weakness() -> void:
	Game.new_game("Teste")
	var e := Combat.make_enemy("lobo_cinzento", 0)
	var w: Array = e["weak"]
	check(not w.is_empty(), "enemy has a weakness")
	check(e["revealed"].is_empty(), "weakness hidden at start")
	Combat.reveal(e, str(w[0]))
	check(Progression.discovered("lobo_cinzento").has(str(w[0])), "weakness stored in save")
	var e2 := Combat.make_enemy("lobo_cinzento", 1)
	check(e2["revealed"].has(str(w[0])), "known weakness shown in later fights")
	var shifts := 0
	for bid in Db.enemies:
		var d: Dictionary = Db.enemies[bid]
		if not d.get("boss", false):
			continue
		for ph in d.get("phases", []):
			if ph.has("weak"):
				shifts += 1
				break
	check(shifts >= 8, "bosses shift weakness by phase (%d)" % shifts)
