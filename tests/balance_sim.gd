extends Node

const SHOPS_CH1 := ["mercearia_ivone", "ferraria_oswin"]
const SHOPS_CH2 := ["mercearia_ivone", "ferraria_oswin", "emporio_pino"]
const SHOPS_CH3 := ["mercearia_ivone", "ferraria_oswin", "emporio_pino", "ferraria_durval", "acampamento_hakon"]
const SHOPS_CH4 := ["mercearia_ivone", "ferraria_oswin", "emporio_pino", "ferraria_durval", "acampamento_hakon", "botica_zeferina"]
const ALLOC := {
	"spellblade": ["atk", "hp", "spd"],
	"tank": ["hp", "def", "atk"],
	"assassin": ["atk", "spd", "hp"],
	"cleric": ["mag", "hp", "res"],
	"ranger": ["atk", "spd", "hp"],
	"bruiser": ["atk", "hp", "def"],
	"knight": ["hp", "def", "atk"],
	"mage": ["mag", "hp", "res"],
}
const RANDOM_FIGHTS := {"trilha_vagalumes": 4, "bosque_sussurrante": 4, "cavernas_cristal": 5, "picos_gelidos": 5, "fortaleza_rubra": 5, "ruinas_celestes": 5, "santuario_veu": 5}

var n_runs := 600
var lines: Array = []
var path_levels: Dictionary = {}
var failures: Array = []
var only := ""
var naive := false


func run(tree: SceneTree) -> void:
	await tree.process_frame
	seed(20261219)
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--sim_runs="):
			n_runs = int(a.substr(11))
		if a.begins_with("--sim_only="):
			only = a.substr(11).to_lower()
	xp_path()
	scenarios()
	var out_path := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--sim_out="):
			out_path = a.substr(10)
	if out_path != "":
		var f := FileAccess.open(out_path, FileAccess.WRITE)
		if f:
			f.store_string("\n".join(lines) + "\n")
			f.close()
	print("BALANCE_SIM done rows=%d failures=%d" % [lines.size(), failures.size()])
	for x in failures:
		print("  - ", x)
	tree.quit(0 if failures.is_empty() else 1)


func emit(s: String) -> void:
	lines.append(s)
	print(s)


func group_xp(region: String) -> float:
	var groups: Array = Db.encounters.get(region, [])
	var tw := 0.0
	var tx := 0.0
	for g in groups:
		var w := float(g.get("weight", 1))
		var x := 0.0
		for e in g.get("enemies", []):
			x += float(Db.enemies.get(str(e), {}).get("xp", 0))
		tw += w
		tx += w * x
	return tx / maxf(1.0, tw)


func fixed_xp(ids: Array) -> int:
	var x := 0
	for e in ids:
		x += int(Db.enemies.get(str(e), {}).get("xp", 0))
	return x


func quest_xp(id: String) -> int:
	return int(Quests.reward_for(id).get("xp", 0))


func xp_path() -> void:
	Game.new_game("Sim")
	var hero := Party.member("aren")
	var steps := [
		["fight", "limo_tutorial", fixed_xp(["limo_tutorial"])],
		["quest", "mq01", quest_xp("mq01_cinzas_vila")],
		["fight", "trilha 1", int(group_xp("trilha_vagalumes"))],
		["mark", "after_2_fights"],
		["random", "trilha_vagalumes", RANDOM_FIGHTS["trilha_vagalumes"] - 1],
		["fight", "caelum wolves", fixed_xp(["lobinho_cinza", "lobinho_cinza"])],
		["quest", "mq02", quest_xp("mq02_trilha")],
		["mark", "bosque_entry"],
		["random", "bosque_sussurrante", RANDOM_FIGHTS["bosque_sussurrante"]],
		["fight", "brann wolves", fixed_xp(["lobo_cinzento", "lobo_cinzento"])],
		["mark", "lobo_alfa"],
		["fight", "lobo_alfa", fixed_xp(["lobinho_cinza", "lobo_alfa", "lobinho_cinza"])],
		["quest", "mq03", quest_xp("mq03_bosque")],
		["fight", "sef bandits", fixed_xp(["bandido_trilha", "bandido_trilha", "bandido_trilha"])],
		["quest", "mq04", quest_xp("mq04_porto")],
		["mark", "cavernas_entry"],
		["random", "cavernas_cristal", RANDOM_FIGHTS["cavernas_cristal"]],
		["mark", "golem_cristal"],
		["fight", "golem_cristal", fixed_xp(["golem_cristal"])],
		["quest", "mq05", quest_xp("mq05_cavernas")],
		["quest", "mq06", quest_xp("mq06_asas")],
		["mark", "picos_entry"],
		["random", "picos_gelidos", RANDOM_FIGHTS["picos_gelidos"]],
		["fight", "kael wolves", fixed_xp(["lobo_neve", "lobo_neve"])],
		["fight", "picos guard", fixed_xp(["cacador_cinza", "soldado_rubro"])],
		["quest", "mq07", quest_xp("mq07_picos")],
		["mark", "fortaleza_entry"],
		["random", "fortaleza_rubra", RANDOM_FIGHTS["fortaleza_rubra"]],
		["fight", "patio", fixed_xp(["soldado_rubro", "besteiro_rubro", "soldado_rubro"])],
		["mark", "capitao_varrick"],
		["fight", "capitao_varrick", fixed_xp(["soldado_rubro", "capitao_varrick", "besteiro_rubro"])],
		["quest", "mq08", quest_xp("mq08_fortaleza")],
		["quest", "mq09", quest_xp("mq09_carta")],
		["mark", "ruinas_entry"],
		["random", "ruinas_celestes", RANDOM_FIGHTS["ruinas_celestes"]],
		["mark", "lyra_corrompida"],
		["fight", "lyra_corrompida", fixed_xp(["lyra_corrompida"])],
		["quest", "mq10", quest_xp("mq10_ruinas")],
		["mark", "santuario_entry"],
		["random", "santuario_veu", RANDOM_FIGHTS["santuario_veu"]],
		["mark", "caelum"],
	]
	emit("## XP path (main quests only, no side quests)")
	emit("")
	emit("Random fights counted per area: %s. Party members share full XP, so the whole party stays at the hero's level." % JSON.stringify(RANDOM_FIGHTS))
	emit("")
	emit("| Point | Hero level | XP into level |")
	emit("|---|---|---|")
	for s in steps:
		var kind: String = s[0]
		if kind == "mark":
			path_levels[s[1]] = int(hero["level"])
			emit("| %s | %d | %d/%d |" % [s[1], int(hero["level"]), int(hero["xp"]), Stats.xp_to_next(int(hero["level"]))])
		elif kind == "random":
			var per := group_xp(str(s[1]))
			Stats.gain_xp(hero, int(round(per * float(s[2]))))
		else:
			Stats.gain_xp(hero, int(s[2]))
	emit("")
	if int(path_levels.get("after_2_fights", 0)) < 2:
		failures.append("level 2 not reached after 2 fights")


func build_member(id: String, level: int, shops: Array) -> Dictionary:
	var m := Party.make_member(id, level)
	var cls := str(m.get("classId", "knight"))
	var order: Array = ALLOC.get(cls, ["atk", "hp", "def"])
	var i := 0
	while int(m.get("statPoints", 0)) > 0 and not naive:
		Stats.allocate(m, str(order[i % order.size()]), 1)
		i += 1
	var guard := 0
	while int(m.get("skillPoints", 0)) > 0 and guard < 60 and not naive:
		guard += 1
		var learned := false
		for n in Stats.tree(m):
			var sid := str(n.get("skill", ""))
			if int(m.get("skills", {}).get(sid, 0)) == 0 and Stats.can_learn(m, sid).get("ok", false):
				Stats.learn(m, sid)
				learned = true
				break
		if learned:
			continue
		var best := ""
		var bp := -1.0
		for sid in m.get("skills", {}):
			var sk: Dictionary = Db.skills.get(sid, {})
			if str(sk.get("type", "")) in ["physical", "magical", "heal"] and float(sk.get("power", 0)) > bp and Stats.can_learn(m, sid).get("ok", false):
				bp = float(sk.get("power", 0))
				best = sid
		if best == "":
			break
		Stats.learn(m, best)
	auto_gear(m, shops)
	Stats.heal_full(m)
	return m


func gear_score(m: Dictionary, it: Dictionary) -> float:
	var st: Dictionary = it.get("stats", {})
	var role := Combat.role_of(str(m.get("classId", "")))
	var off := "mag" if role in ["support", "mage", "summoner"] else "atk"
	var s := 0.0
	for k in st:
		var v := float(st[k])
		match str(k):
			"atk", "mag":
				s += v * (2.0 if k == off else (0.6 if str(m.get("classId")) == "spellblade" else 0.1))
			"def", "res":
				s += v * 1.0
			"hp":
				s += v * 0.12
			"spd":
				s += v * 1.5
			"crit":
				s += v * 0.6
			"mp", "sp":
				s += v * 0.05
			_:
				s += v * 20.0
	return s


func auto_gear(m: Dictionary, shops: Array) -> void:
	if shops.is_empty():
		return
	var pool := {}
	for sh in shops:
		var d: Dictionary = Db.shops.get(sh, {})
		for iid in d.get("items", []):
			pool[str(iid if iid is String else iid.get("id", ""))] = true
	for slot in ["weapon", "armor", "clothes", "accessory"]:
		var cur = m["equip"].get(slot)
		var best_id: Variant = cur
		var best_s := gear_score(m, Db.items.get(str(cur), {})) if cur != null else -1.0
		for iid in pool:
			var it: Dictionary = Db.items.get(iid, {})
			if Stats.slot_of(it) != slot:
				continue
			if not Stats.can_equip(m, iid).get("ok", false):
				continue
			var s := gear_score(m, it)
			if s > best_s:
				best_s = s
				best_id = iid
		m["equip"][slot] = best_id


func setup_party(ids: Array, level: int, shops: Array, inv: Dictionary) -> void:
	Game.new_game("Sim")
	var st := Game.state
	st["members"] = {}
	for id in ids:
		st["members"][id] = build_member(str(id), level, shops)
	st["party"] = ids.duplicate()
	st["roster"] = ids.duplicate()
	st["inventory"] = inv.duplicate()


func est_damage(actor: Dictionary, info: Dictionary, t: Dictionary) -> float:
	var magical: bool = info.get("type") == "magical"
	var off := Combat.stat(actor, "mag" if magical else "atk")
	var dfn := Combat.stat(t, "res" if magical else "def")
	var d := off * float(info.get("power", 1.0)) * 4.0 * 100.0 / (100.0 + dfn) * float(info.get("hits", 1))
	var el := str(info.get("element", "none"))
	if t["weak"].has(el):
		d *= 1.5
	elif t["resist"].has(el):
		d *= 0.5
	d *= 1.0 + clampf(Combat.stat(actor, "crit") / 100.0, 0.0, 0.75) * 0.75
	return d


func has_buff(u: Dictionary, stat_key: String) -> bool:
	for b in u["buffs"]:
		if b["stat"] == stat_key and int(b["pct"]) > 0:
			return true
	return false


func best_potion(target: Dictionary) -> String:
	var missing := float(target["stats"]["hp"]) - float(target["hp"])
	var best := ""
	var best_heal := 0.0
	for iid in ["pocao_menor", "pocao", "pocao_maior", "pocao_suprema", "elixir"]:
		if Inventory.count(iid) <= 0:
			continue
		var eff: Dictionary = Db.items.get(iid, {}).get("effect", {})
		var h := float(eff.get("heal", 0.0))
		if eff.has("healPct"):
			h = float(target["stats"]["hp"]) * float(eff["healPct"])
		if best == "" or (best_heal < missing * 0.6 and h > best_heal) or (h >= missing * 0.6 and h < best_heal):
			best = iid
			best_heal = h
	return best


func policy(actor: Dictionary, allies: Array, enemies: Array, boss_fight: bool) -> Dictionary:
	if naive:
		return {"kind": "attack", "info": Combat.basic_attack(actor), "targets": [Combat.alive(enemies)[0]]}
	var live_allies := Combat.alive(allies)
	var foes := Combat.alive(enemies)
	var options := []
	for s in actor["skills"]:
		var info := Combat.skill_info(actor, str(s["id"]), int(s.get("level", 1)))
		if not info.is_empty() and Combat.can_pay(actor, info):
			options.append(info)
	var dead := allies.filter(func(u): return not u["alive"])
	if not dead.is_empty() and Inventory.count("pena_fenix") > 0:
		return {"kind": "item", "item_id": "pena_fenix", "targets": [dead[0]]}
	var hurt := live_allies.filter(func(u): return float(u["hp"]) / float(u["stats"]["hp"]) < 0.5)
	hurt.sort_custom(func(a, b): return float(a["hp"]) / float(a["stats"]["hp"]) < float(b["hp"]) / float(b["stats"]["hp"]))
	var heals := options.filter(func(i): return i["type"] == "heal")
	if not heals.is_empty() and not hurt.is_empty():
		var group := heals.filter(func(i): return i["target"] == "allAllies")
		if hurt.size() >= 2 and not group.is_empty():
			return {"kind": "skill", "info": group[0], "targets": live_allies}
		var single := heals.filter(func(i): return i["target"] != "allAllies")
		single.sort_custom(func(a, b): return float(a["power"]) > float(b["power"]))
		if not single.is_empty():
			return {"kind": "skill", "info": single[0], "targets": [hurt[0]]}
	var low := live_allies.filter(func(u): return float(u["hp"]) / float(u["stats"]["hp"]) < 0.4)
	low.sort_custom(func(a, b): return float(a["hp"]) / float(a["stats"]["hp"]) < float(b["hp"]) / float(b["stats"]["hp"]))
	if not low.is_empty():
		var pid := best_potion(low[0])
		if pid != "":
			return {"kind": "item", "item_id": pid, "targets": [low[0]]}
		if float(actor["hp"]) / float(actor["stats"]["hp"]) < 0.3 and heals.is_empty():
			var healer_alive := live_allies.any(func(u): return u != actor and u["skills"].any(func(s): return str(Db.skills.get(str(s["id"]), {}).get("type", "")) == "heal"))
			if not healer_alive:
				return {"kind": "guard"}
	var foe_hp := 0.0
	for f in foes:
		foe_hp += float(f["hp"])
	if boss_fight:
		if actor["taunt"] == 0 and float(actor["hp"]) / float(actor["stats"]["hp"]) > 0.5:
			for i in options:
				if i["type"] == "buff" and i["effects"].any(func(e): return e.get("kind") == "taunt"):
					return {"kind": "skill", "info": i, "targets": [actor]}
		for i in options:
			if i["type"] != "buff" or i["effects"].any(func(e): return e.get("kind") == "taunt"):
				continue
			var stats_up: Array = []
			for e in i["effects"]:
				if e.get("kind") == "buff":
					stats_up.append(str(e.get("stat", "atk")))
			if stats_up.is_empty():
				continue
			var check_unit: Dictionary = actor
			if not (stats_up.has("atk") or stats_up.has("mag") or stats_up.has("def")):
				continue
			if has_buff(check_unit, stats_up[0]):
				continue
			var my_best := est_damage(actor, Combat.basic_attack(actor), foes[0]) if not foes.is_empty() else 1.0
			if foe_hp > my_best * 4.0:
				var tg: Array = live_allies if i["target"] == "allAllies" else [actor]
				if i["target"] == "ally":
					tg = [actor]
				return {"kind": "skill", "info": i, "targets": tg}
	var cands := [Combat.basic_attack(actor)]
	for i in options:
		if i["type"] == "physical" or i["type"] == "magical":
			cands.append(i)
	var best_info: Dictionary = cands[0]
	var best_t: Array = []
	var best_v := -1.0
	var sorted_foes := foes.duplicate()
	sorted_foes.sort_custom(func(a, b): return float(a["hp"]) < float(b["hp"]))
	for i in cands:
		if i["target"] == "allEnemies":
			var v := 0.0
			for f in foes:
				v += minf(est_damage(actor, i, f), float(f["hp"]))
			if v > best_v:
				best_v = v
				best_info = i
				best_t = foes
		else:
			for f in sorted_foes:
				var d := est_damage(actor, i, f)
				var v2 := minf(d, float(f["hp"])) + (float(f["stats"]["hp"]) * 0.3 if d >= float(f["hp"]) else 0.0)
				var cost := float(i["cost"]["mp"]) + float(i["cost"]["sp"])
				v2 -= cost * 0.2
				if v2 > best_v:
					best_v = v2
					best_info = i
					best_t = [f]
	return {"kind": "attack" if best_info.get("basic", false) else "skill", "info": best_info, "targets": best_t}


func fight(enemy_ids: Array, boss_fight: bool, stats: Dictionary, carry_allies: Array = []) -> Dictionary:
	var allies := []
	if carry_allies.is_empty():
		for i in Game.state["party"].size():
			allies.append(Combat.make_ally(str(Game.state["party"][i]), i))
	else:
		allies = carry_allies
	var enemies := []
	for i in enemy_ids.size():
		enemies.append(Combat.make_enemy(str(enemy_ids[i]), i))
	var units := allies + enemies
	Combat.init_times(units)
	var first := true
	var ally_turns := 0
	var guard_n := 0
	while guard_n < 600:
		guard_n += 1
		if not enemies.any(func(u): return u["alive"]):
			stats["wins"] += 1
			break
		if not allies.any(func(u): return u["alive"]):
			break
		var actor := Combat.next_actor(units)
		var ev := Combat.start_turn(actor)
		if not actor["alive"] or ev["stunned"]:
			Combat.advance(actor)
			continue
		if first and (actor["side"] == "enemy" or actor["id"] == "aren"):
			first = false
			if actor["side"] == "ally":
				stats["hero_first"] += 1
		var act: Dictionary
		if actor["side"] == "ally":
			ally_turns += 1
			if actor["id"] == "aren":
				stats["hero_actions"] += 1
			act = policy(actor, allies, enemies, boss_fight)
		else:
			stats["enemy_actions"] += 1
			act = Combat.choose_action(actor, enemies, allies)
		var kind := str(act.get("kind", "attack"))
		if kind == "guard":
			actor["guard"] = true
			Combat.restore(actor, "hp", round(float(actor["stats"]["hp"]) * 0.05))
			Combat.restore(actor, "mp", round(float(actor["stats"]["mp"]) * 0.08))
			Combat.restore(actor, "sp", round(float(actor["stats"]["sp"]) * 0.12))
		elif kind == "item":
			var iid := str(act["item_id"])
			if Inventory.remove(iid, 1):
				stats["potions"] += 1
				Combat.apply_item(actor, Db.items[iid], act["targets"], {})
		else:
			var info: Dictionary = act["info"]
			var targets: Array = act["targets"]
			if targets.is_empty() and info.get("target") != "self":
				targets = Combat.targets_for(actor, info, allies if actor["side"] == "ally" else enemies, enemies if actor["side"] == "ally" else allies, "random")
			var res := Combat.perform(actor, info, targets)
			for h in res["hits"]:
				if h["kind"] != "damage":
					continue
				var tu: Dictionary = h["unit"]
				if actor["side"] == "enemy" and tu["side"] == "ally":
					stats["enemy_hit_pct_sum"] += float(h["amount"]) / float(tu["stats"]["hp"]) * 100.0
					stats["enemy_hits"] += 1
				elif actor["side"] == "ally" and actor["id"] == "aren" and info.get("basic", false) == false and tu["side"] == "enemy":
					pass
				if actor["side"] == "ally" and actor["id"] == "aren" and tu["side"] == "enemy":
					var key := str(tu["id"])
					var hs: Dictionary = stats["hero_hits"]
					if not hs.has(key):
						hs[key] = [0.0, 0]
					hs[key][0] += float(h["amount"])
					hs[key][1] += 1
			if info.get("basic", false) and actor["side"] == "ally" and actor["alive"]:
				Combat.restore(actor, "sp", maxf(2.0, round(float(actor["stats"]["sp"]) * 0.08)))
		for u in units:
			if not u["alive"]:
				u["buffs"] = []
				u["regens"] = []
				u["dots"] = []
				u["stun"] = 0
				u["taunt"] = 0
				u["guard"] = false
		for e in enemies:
			Combat.check_phase(e)
		Combat.advance(actor)
	var won := not enemies.any(func(u): return u["alive"])
	stats["ally_turns"] += ally_turns
	stats["fights"] += 1
	if won:
		var hp := 0.0
		var mx := 0.0
		for a in allies:
			hp += float(a["hp"])
			mx += float(a["stats"]["hp"])
		stats["hp_left"] += hp / maxf(1.0, mx)
		stats["won_fights"] += 1
	return {"won": won, "allies": allies}


func new_stats() -> Dictionary:
	return {"wins": 0, "hero_first": 0, "hero_actions": 0, "enemy_actions": 0, "enemy_hit_pct_sum": 0.0, "enemy_hits": 0, "hero_hits": {}, "potions": 0, "ally_turns": 0, "hp_left": 0.0, "fights": 0, "won_fights": 0}


func hero_desc() -> String:
	var s := Stats.get_stats(Party.member("aren"))
	return "HP%d ATK%d MAG%d DEF%d SPD%d" % [s["hp"], s["atk"], s["mag"], s["def"], s["spd"]]


func scenario(label: String, ids: Array, level: int, enemy_ids: Array, inv: Dictionary, shops: Array, boss: bool, target: float = -1.0, chain: Array = []) -> float:
	if only != "" and not label.to_lower().contains(only):
		return -1.0
	var st := new_stats()
	var desc := ""
	for r in n_runs:
		setup_party(ids, level, shops, inv)
		if desc == "":
			desc = hero_desc()
		var res := fight(enemy_ids, boss, st)
		if res["won"] and not chain.is_empty():
			Party.heal_all()
			st["wins"] -= 1
			var r2 := fight(chain, true, st)
			if not r2["won"]:
				pass
	var n := float(n_runs)
	var win := float(st["wins"]) / n * 100.0
	var hits_txt := []
	for e in enemy_ids + chain:
		var hs = st["hero_hits"].get(str(e))
		if hs == null or int(hs[1]) == 0:
			hits_txt.append("-")
		else:
			var avg: float = float(hs[0]) / float(hs[1])
			hits_txt.append("%.1f" % (float(Db.enemies[str(e)]["stats"]["hp"]) / maxf(1.0, avg)))
	var avg_hit := 0.0
	var cnt := 0
	for k in st["hero_hits"]:
		avg_hit += float(st["hero_hits"][k][0])
		cnt += int(st["hero_hits"][k][1])
	var row := "| %s | %d | %s | %s | **%.1f** | %.1f | %d | %.1f | %d | %s | %.2f | %d%% | %s |" % [
		label, level, "+".join(ids), ", ".join(enemy_ids + chain), win,
		float(st["ally_turns"]) / n, int(round(float(st["hero_first"]) / maxf(1.0, float(st["fights"])) * 100.0)),
		float(st["enemy_hit_pct_sum"]) / maxf(1.0, float(st["enemy_hits"])),
		int(round(avg_hit / maxf(1.0, float(cnt)))), "/".join(hits_txt),
		float(st["potions"]) / n, int(round(float(st["hp_left"]) / maxf(1.0, float(st["won_fights"])) * 100.0)), desc]
	emit(row)
	if target >= 0.0 and win < target:
		failures.append("%s lv%d: win %.1f%% < %.0f%%" % [label, level, win, target])
	return win


func header(title: String) -> void:
	emit("")
	emit("### " + title)
	emit("")
	emit("| Fight | Lv | Party | Enemies | win% | ally turns | hero first% | enemy hit %HP | hero hit | hits to kill | items used | HP left | hero stats |")
	emit("|---|---|---|---|---|---|---|---|---|---|---|---|---|")


func scenarios() -> void:
	var lv_alfa := int(path_levels.get("lobo_alfa", 4))
	var lv_golem := int(path_levels.get("golem_cristal", 9))
	var lv_varrick := int(path_levels.get("capitao_varrick", 18))
	var lv_lyra := int(path_levels.get("lyra_corrompida", 23))
	var lv_caelum := int(path_levels.get("caelum", 28))
	var pots1 := {"pocao_menor": 3}
	header("Tutorial and Trilha (hero alone, starter gear)")
	scenario("Tutorial slime", ["aren"], 1, ["limo_tutorial"], {}, [], false, 99.0)
	for g in [["limo_orvalho"], ["limo_orvalho", "limo_orvalho"], ["morcego_vaga"], ["broto_espinho", "limo_orvalho"], ["lobinho_cinza"], ["vagalume_cinza", "morcego_vaga"], ["lobinho_cinza", "lobinho_cinza"]]:
		scenario("Trilha", ["aren"], 1, g, pots1, [], false, 95.0)
	for g in [["lobinho_cinza", "lobinho_cinza"], ["vagalume_cinza", "morcego_vaga"]]:
		scenario("Trilha", ["aren"], 2, g, pots1, [], false, 98.0)
	header("Bosque Sussurrante")
	scenario("Bosque, solo before Brann", ["aren"], 3, ["lobo_cinzento", "lobo_cinzento"], pots1, [], false, 90.0)
	for g in [["lobo_cinzento", "lobo_cinzento"], ["cogumelo_sussurro", "javali_cinza"], ["bandido_trilha", "bandido_trilha"], ["espirito_folha", "cogumelo_sussurro"], ["lobo_cinzento", "espirito_folha", "lobinho_cinza"]]:
		scenario("Bosque", ["aren", "brann"], 3, g, pots1, [], false, 95.0)
	scenario("Bosque", ["aren", "brann"], 4, ["lobo_cinzento", "espirito_folha", "lobinho_cinza"], pots1, [], false, 98.0)
	header("Boss 1: Lobo-Cinzento Alfa (Aren + Brann, 3 Poções Menores, starter gear)")
	scenario("Lobo Alfa", ["aren", "brann"], 3, ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"], pots1, [], true, 60.0)
	scenario("Lobo Alfa", ["aren", "brann"], 4, ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"], pots1, [], true, 90.0)
	scenario("Lobo Alfa", ["aren", "brann"], 5, ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"], pots1, [], true, 90.0)
	scenario("Lobo Alfa, no potions", ["aren", "brann"], 4, ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"], {}, [], true)
	naive = true
	for lv in [3, 4, 5]:
		scenario("Lobo Alfa, attack only, no points spent", ["aren", "brann"], lv, ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"], {}, [], true)
	scenario("Golem, attack only, no points spent", ["aren", "brann", "sef", "mira"], lv_golem, ["golem_cristal"], {}, [], true)
	naive = false
	header("Cavernas and Golem de Cristal (Aren, Brann, Sef, Mira; Oswin/Pino gear)")
	var inv2 := {"pocao": 4, "pocao_menor": 2, "pena_fenix": 1}
	var p2 := ["aren", "brann", "sef", "mira"]
	scenario("Cavernas group", p2, lv_golem - 1, ["limo_cristal", "esqueleto_mineiro"], inv2, SHOPS_CH2, false, 95.0)
	scenario("Cavernas group", p2, lv_golem - 1, ["morcego_cristal", "morcego_cristal"], inv2, SHOPS_CH2, false, 95.0)
	scenario("Golem de Cristal", p2, lv_golem - 1, ["golem_cristal"], inv2, SHOPS_CH2, true)
	scenario("Golem de Cristal", p2, lv_golem, ["golem_cristal"], inv2, SHOPS_CH2, true, 70.0)
	scenario("Golem de Cristal", p2, lv_golem + 1, ["golem_cristal"], inv2, SHOPS_CH2, true)
	header("Fortaleza and Capitão Varrick (Aren, Brann, Mira, Tova; Durval/Hakon gear)")
	var inv3 := {"pocao_maior": 4, "pocao": 3, "pena_fenix": 2}
	var p3 := ["aren", "brann", "mira", "tova"]
	scenario("Picos group", ["aren", "brann", "mira", "kael"], lv_varrick - 3, ["lobo_neve", "lobo_neve", "lobo_neve"], inv3, SHOPS_CH3, false, 95.0)
	scenario("Fortaleza group", p3, lv_varrick - 1, ["soldado_rubro", "besteiro_rubro", "soldado_rubro"], inv3, SHOPS_CH3, false, 95.0)
	scenario("Capitão Varrick", p3, lv_varrick - 1, ["soldado_rubro", "capitao_varrick", "besteiro_rubro"], inv3, SHOPS_CH3, true)
	scenario("Capitão Varrick", p3, lv_varrick, ["soldado_rubro", "capitao_varrick", "besteiro_rubro"], inv3, SHOPS_CH3, true, 70.0)
	scenario("Capitão Varrick", p3, lv_varrick + 1, ["soldado_rubro", "capitao_varrick", "besteiro_rubro"], inv3, SHOPS_CH3, true)
	header("Ruínas and Lyra corrompida (Aren, Brann, Mira, Tova)")
	var inv4 := {"pocao_maior": 6, "pena_fenix": 3, "eter": 2}
	scenario("Ruínas group", p3, lv_lyra - 1, ["cavaleiro_ossos", "cavaleiro_ossos", "harpia_cinza"], inv4, SHOPS_CH4, false, 95.0)
	scenario("Lyra corrompida", p3, lv_lyra - 1, ["lyra_corrompida"], inv4, SHOPS_CH4, true)
	scenario("Lyra corrompida", p3, lv_lyra, ["lyra_corrompida"], inv4, SHOPS_CH4, true, 70.0)
	scenario("Lyra corrompida", p3, lv_lyra + 1, ["lyra_corrompida"], inv4, SHOPS_CH4, true)
	header("Finale: Irmão Caelum and Arauto das Cinzas (Aren, Brann, Mira, Tova)")
	var inv5 := {"pocao_maior": 6, "pena_fenix": 3, "pocao_suprema": 1}
	scenario("Santuário group", p3, lv_caelum - 1, ["cavaleiro_veu", "acolito_veu", "eco_sombrio"], inv5, SHOPS_CH4, false, 95.0)
	scenario("Irmão Caelum", p3, lv_caelum - 1, ["caelum"], inv5, SHOPS_CH4, true)
	scenario("Irmão Caelum", p3, lv_caelum, ["caelum"], inv5, SHOPS_CH4, true, 70.0)
	scenario("Arauto (fresh)", p3, lv_caelum, ["caelum_arauto"], inv5, SHOPS_CH4, true, 70.0)
	scenario("Caelum then Arauto (heal between, items carried)", p3, lv_caelum, ["caelum"], inv5, SHOPS_CH4, true, 60.0, ["caelum_arauto"])
	scenario("Irmão Caelum", p3, lv_caelum + 1, ["caelum"], inv5, SHOPS_CH4, true)
	scenario("Arauto (fresh)", p3, lv_caelum + 1, ["caelum_arauto"], inv5, SHOPS_CH4, true)
