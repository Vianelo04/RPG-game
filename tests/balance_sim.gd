extends Node

const SHOPS_CH1 := ["mercearia_ivone", "ferraria_oswin"]
const SHOPS_CH2 := ["mercearia_ivone", "ferraria_oswin", "emporio_pino"]
const SHOPS_CH3 := ["mercearia_ivone", "ferraria_oswin", "emporio_pino", "ferraria_durval", "acampamento_hakon"]
const SHOPS_CH4 := ["mercearia_ivone", "ferraria_oswin", "emporio_pino", "ferraria_durval", "acampamento_hakon", "botica_zeferina"]
const ALLOC := {
	"spellblade": ["atk", "hp", "mag"],
	"tank": ["hp", "def", "atk"],
	"assassin": ["atk", "spd", "hp"],
	"cleric": ["mag", "hp", "res"],
	"ranger": ["atk", "spd", "hp"],
	"bruiser": ["atk", "hp", "def"],
}
const RANDOM_FIGHTS := {"trilha_vagalumes": 6, "bosque_sussurrante": 7, "cavernas_cristal": 8, "costa_leste": 4, "gruta_farol": 5, "vale_fundo": 4, "pedreira_funda": 5, "ermo_ambar": 4, "torre_ventos": 5, "picos_gelidos": 8, "fortaleza_rubra": 8, "ruinas_celestes": 8, "santuario_veu": 8}
const AREA_ORDER := ["trilha_vagalumes", "bosque_sussurrante", "cavernas_cristal", "costa_leste", "gruta_farol", "vale_fundo", "pedreira_funda", "ermo_ambar", "torre_ventos", "picos_gelidos", "fortaleza_rubra", "ruinas_celestes", "santuario_veu"]
const MARK_FRAGS := {"vale_entry": ["frag_costa"], "colosso_brasa": ["frag_costa"], "ermo_entry": ["frag_costa", "frag_vale"], "harpia_ambar": ["frag_costa", "frag_vale"]}
const JOIN := {"brann": "bosque_entry", "sef": "costa_entry", "mira": "cavernas_entry", "kael": "ermo_entry", "tova": "fortaleza_entry"}
const SHOPS_PG := ["mercearia_ivone", "ferraria_oswin", "emporio_pino", "ferraria_durval", "acampamento_hakon", "botica_zeferina", "loja_boreal"]
const PG_FIGHTS := {"norte_claro": 8, "poco_cinza": 6, "abismo_auroras": 8}
const POST_STEPS := [
	["fight", ["caelum"]],
	["fight", ["caelum_arauto"]],
	["quest", "mq11_verdade"],
	["quest", "mq12_aurora"],
	["mark", "norte_entry"],
	["random", "norte_claro", 8],
	["mark", "poco_entry"],
	["random", "poco_cinza", 6],
	["mark", "sentinela_primeva"],
	["fight", ["sentinela_primeva"]],
	["quest", "pg01_depois_aurora"],
	["mark", "eco_lobo_alfa"],
	["fight", ["eco_lobo_alfa"]],
	["random", "norte_claro", 3],
	["mark", "eco_golem"],
	["fight", ["eco_golem"]],
	["quest", "pg06_telhas"],
	["quest", "pg07_amostra"],
	["mark", "torre_entry"],
	["quest", "pg02_torre_aurora"],
	["quest", "pg05_desejo"],
	["mark", "eco_varrick"],
	["fight", ["eco_varrick"]],
	["random", "poco_cinza", 3],
	["mark", "eco_lyra"],
	["fight", ["eco_lyra"]],
	["mark", "eco_caelum"],
	["fight", ["eco_caelum"]],
	["quest", "pg03_ecos"],
	["quest", "pg04_ouro_torre"],
	["mark", "abismo_entry"],
	["random", "abismo_auroras", 8],
	["mark", "devorador_auroras"],
]
const POST_AREA_OF := {"norte_entry": "norte_claro", "poco_entry": "poco_cinza", "sentinela_primeva": "poco_cinza", "eco_lobo_alfa": "norte_claro", "eco_golem": "norte_claro", "torre_entry": "norte_claro", "eco_varrick": "poco_cinza", "eco_lyra": "poco_cinza", "eco_caelum": "poco_cinza", "abismo_entry": "abismo_auroras", "devorador_auroras": "abismo_auroras"}
const SWORD_BEFORE := ["bosque_entry", "lobo_alfa", "cavernas_entry", "golem_cristal", "costa_entry", "mao_torta", "vale_entry", "colosso_brasa", "ermo_entry", "harpia_ambar", "picos_entry", "fortaleza_entry", "capitao_varrick", "ruinas_entry", "lyra_corrompida", "santuario_entry", "caelum"]
const SWORD_AFTER := {"lobo_alfa": 1, "golem_cristal": 2, "harpia_ambar": 3, "capitao_varrick": 4, "lyra_corrompida": 5}
const GOOD_BRANCH := ["aoe", "power", "heal_power", "multi", "crit", "drain", "amplify", "group", "stun_up", "linger", "burn", "poison", "regen"]

var n_runs := 120
var lines: Array = []
var path_levels: Dictionary = {}
var path_ap: Dictionary = {}
var failures: Array = []
var only := ""
var diffs: Array = ["easy", "normal", "hero"]
var results: Dictionary = {}
var defend_rate := 0.5


func run(tree: SceneTree) -> void:
	await tree.process_frame
	seed(20261222)
	var out_path := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--sim_runs="):
			n_runs = int(a.substr(11))
		if a.begins_with("--sim_only="):
			only = a.substr(11).to_lower()
		if a.begins_with("--sim_diff="):
			diffs = a.substr(11).split(",")
		if a.begins_with("--sim_solo="):
			var v := a.substr(11).split(",")
			Legend.cfg()["solo"] = {"hp": float(v[0]), "dmg": float(v[1])}
		if a.begins_with("--sim_out="):
			out_path = a.substr(10)
	Tutorial.enabled = false
	xp_path()
	for d in diffs:
		scenarios(str(d))
		postgame_scenarios(str(d))
	if out_path != "":
		var f := FileAccess.open(out_path, FileAccess.WRITE)
		if f:
			f.store_string("\n".join(lines) + "\n")
			f.close()
	print("BALANCE_SIM done rows=%d failures=%d" % [lines.size(), failures.size()])
	for x in failures:
		print("  - ", x)
	Tutorial.enabled = true
	tree.quit(0 if failures.is_empty() else 1)


func emit(s: String) -> void:
	lines.append(s)
	print(s)


func group_avg(region: String, key: String, lv: float) -> float:
	var groups: Array = Db.encounters.get(region, [])
	var tw := 0.0
	var tx := 0.0
	for g in groups:
		var w := float(g.get("weight", 1))
		var x := 0.0
		for e in g.get("enemies", []):
			var d: Dictionary = Db.enemies.get(str(e), {})
			if key == "xp":
				x += float(d.get("xp", 0)) * Combat.xp_scale(int(d.get("level", 1)), lv)
			else:
				x += float(Progression.enemy_ap(d))
		tw += w
		tx += w * x
	return tx / maxf(1.0, tw)


func fixed(ids: Array, key: String, lv: float) -> float:
	var x := 0.0
	for e in ids:
		var d: Dictionary = Db.enemies.get(str(e), {})
		if key == "xp":
			x += float(d.get("xp", 0)) * Combat.xp_scale(int(d.get("level", 1)), lv)
		else:
			x += float(Progression.enemy_ap(d))
	return x


func quest_xp(id: String) -> int:
	return int(Quests.reward_for(id).get("xp", 0))


func area_level(region: String) -> String:
	var lo := 99
	var hi := 0
	for g in Db.encounters.get(region, []):
		for e in g.get("enemies", []):
			var lv := int(Db.enemies.get(str(e), {}).get("level", 1))
			lo = mini(lo, lv)
			hi = maxi(hi, lv)
	return "%d-%d" % [lo, hi]


func xp_path() -> void:
	Game.new_game("Sim")
	Progression.set_difficulty("normal")
	var hero := Party.member("aren")
	var ap := 0.0
	var steps := [
		["fight", ["limo_tutorial"]],
		["quest", "mq01_cinzas_vila"],
		["random", "trilha_vagalumes", 2],
		["mark", "after_3_fights"],
		["random", "trilha_vagalumes", RANDOM_FIGHTS["trilha_vagalumes"] - 2],
		["fight", ["lobinho_cinza", "lobinho_cinza"]],
		["quest", "mq02_trilha"],
		["mark", "bosque_entry"],
		["random", "bosque_sussurrante", RANDOM_FIGHTS["bosque_sussurrante"]],
		["fight", ["lobo_cinzento", "lobo_cinzento"]],
		["mark", "lobo_alfa"],
		["fight", ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"]],
		["quest", "mq03_bosque"],
		["fight", ["bandido_trilha", "bandido_trilha", "bandido_trilha"]],
		["quest", "mq04_porto"],
		["mark", "cavernas_entry"],
		["random", "cavernas_cristal", RANDOM_FIGHTS["cavernas_cristal"]],
		["mark", "golem_cristal"],
		["fight", ["golem_cristal"]],
		["quest", "mq05_cavernas"],
		["quest", "mq06_asas"],
		["mark", "costa_entry"],
		["random", "costa_leste", RANDOM_FIGHTS["costa_leste"]],
		["fight", ["capanga_mao", "capanga_mao", "afogado"]],
		["random", "gruta_farol", RANDOM_FIGHTS["gruta_farol"]],
		["mark", "mao_torta"],
		["fight", ["capanga_mao", "mao_torta"]],
		["quest", "mq13_costa"],
		["mark", "vale_entry"],
		["random", "vale_fundo", RANDOM_FIGHTS["vale_fundo"]],
		["fight", ["desertor_rubro", "desertor_rubro"]],
		["random", "pedreira_funda", RANDOM_FIGHTS["pedreira_funda"]],
		["mark", "colosso_brasa"],
		["fight", ["colosso_brasa"]],
		["quest", "mq14_vale"],
		["mark", "ermo_entry"],
		["random", "ermo_ambar", RANDOM_FIGHTS["ermo_ambar"]],
		["fight", ["kael_rival"]],
		["random", "torre_ventos", RANDOM_FIGHTS["torre_ventos"]],
		["mark", "harpia_ambar"],
		["fight", ["harpia_ambar"]],
		["fight", ["cavaleiro_aldren", "cavaleiro_aldren"]],
		["quest", "mq15_ermo"],
		["mark", "picos_entry"],
		["random", "picos_gelidos", RANDOM_FIGHTS["picos_gelidos"]],
		["fight", ["lobo_neve", "lobo_neve"]],
		["fight", ["cacador_cinza", "soldado_rubro"]],
		["quest", "mq07_picos"],
		["mark", "fortaleza_entry"],
		["random", "fortaleza_rubra", RANDOM_FIGHTS["fortaleza_rubra"]],
		["fight", ["soldado_rubro", "besteiro_rubro", "soldado_rubro"]],
		["mark", "capitao_varrick"],
		["fight", ["soldado_rubro", "capitao_varrick", "besteiro_rubro"]],
		["quest", "mq08_fortaleza"],
		["quest", "mq09_carta"],
		["mark", "ruinas_entry"],
		["random", "ruinas_celestes", RANDOM_FIGHTS["ruinas_celestes"]],
		["mark", "lyra_corrompida"],
		["fight", ["lyra_corrompida"]],
		["quest", "mq10_ruinas"],
		["mark", "santuario_entry"],
		["random", "santuario_veu", RANDOM_FIGHTS["santuario_veu"]],
		["mark", "caelum"],
	]
	steps.append_array(POST_STEPS)
	emit("## XP / AP path (main story, %s random fights per area)" % JSON.stringify(RANDOM_FIGHTS))
	emit("")
	emit("| Point | Hero level | Area enemy levels | AP earned so far |")
	emit("|---|---|---|---|")
	var area_of := {"after_3_fights": "trilha_vagalumes", "bosque_entry": "bosque_sussurrante", "lobo_alfa": "bosque_sussurrante", "cavernas_entry": "cavernas_cristal", "golem_cristal": "cavernas_cristal", "costa_entry": "costa_leste", "mao_torta": "gruta_farol", "vale_entry": "vale_fundo", "colosso_brasa": "pedreira_funda", "ermo_entry": "ermo_ambar", "harpia_ambar": "torre_ventos", "picos_entry": "picos_gelidos", "fortaleza_entry": "fortaleza_rubra", "capitao_varrick": "fortaleza_rubra", "ruinas_entry": "ruinas_celestes", "lyra_corrompida": "ruinas_celestes", "santuario_entry": "santuario_veu", "caelum": "santuario_veu"}
	area_of.merge(POST_AREA_OF)
	for s in steps:
		var kind: String = s[0]
		var lv := float(hero["level"])
		if kind == "mark":
			path_levels[s[1]] = int(hero["level"])
			path_ap[s[1]] = int(ap)
			emit("| %s | %d | %s | %d |" % [s[1], int(hero["level"]), area_level(str(area_of.get(s[1], ""))), int(ap)])
		elif kind == "random":
			for i in int(s[2]):
				Stats.gain_xp(hero, int(round(group_avg(str(s[1]), "xp", float(hero["level"])))))
				ap += group_avg(str(s[1]), "ap", lv)
		elif kind == "quest":
			Stats.gain_xp(hero, quest_xp(str(s[1])))
		else:
			Stats.gain_xp(hero, int(round(fixed(s[1], "xp", lv))))
			ap += fixed(s[1], "ap", lv)
	emit("")
	if int(path_levels.get("after_3_fights", 0)) < 2:
		failures.append("level 2 not reached after 3 fights")


func ap_budget(id: String, mark: String, level: int) -> int:
	var total := int(path_ap.get(mark, 0))
	if id == "aren":
		return total
	var jm := str(JOIN.get(id, mark))
	var at_join := int(path_ap.get(jm, 0))
	var join_lv := int(path_levels.get(jm, level))
	return maxi(0, total - at_join) + maxi(0, join_lv - 1) * Progression.JOIN_AP_PER_LEVEL


func skill_value(m: Dictionary, sid: String) -> float:
	var eff := Stats.effective_skill(m, sid)
	var typ := str(eff.get("type", ""))
	var v := 0.0
	if typ in ["physical", "magical"]:
		v = float(eff.get("power", 1.0)) * float(eff.get("hits", 1)) * (1.4 if str(eff.get("target", "")) == "allEnemies" else 1.0) * 10.0
	elif typ == "heal":
		v = 30.0 + float(eff.get("power", 1.0)) * 6.0 * (1.5 if str(eff.get("target", "")) == "allAllies" else 1.0)
	elif typ == "buff":
		v = 9.0 + (4.0 if str(eff.get("target", "")) == "allAllies" else 0.0)
		for e in eff.get("effects", []):
			if str(e.get("kind", "")) == "taunt":
				v += 8.0
	else:
		v = 7.0 + (3.0 if str(eff.get("target", "")) == "allEnemies" else 0.0)
	return v


func pick_branch(m: Dictionary, sid: String, bl: int) -> void:
	var opts := Progression.branch_options(sid, bl)
	var best := 0
	var bs := -1
	for o in opts:
		var t := str(o.get("type", ""))
		var sc := GOOD_BRANCH.size() - GOOD_BRANCH.find(t) if GOOD_BRANCH.has(t) else 0
		if sc > bs:
			bs = sc
			best = int(o["index"])
	Progression.choose_branch(m, sid, bl, best)


func spend_ap(m: Dictionary) -> void:
	var guard := 0
	while guard < 80:
		guard += 1
		var best := ""
		var bv := -1.0
		for n in Stats.tree(m):
			var sid := str(n.get("skill", ""))
			if not Stats.can_learn(m, sid).get("ok", false):
				continue
			var cur := Progression.skill_level(m, sid)
			var v := skill_value(m, sid) / float(Progression.next_cost(m, sid))
			if cur == 0:
				v *= 2.5
			if Progression.is_ultimate(sid):
				v *= 0.6
			if v > bv:
				bv = v
				best = sid
		if best == "":
			break
		var r := Stats.learn(m, best)
		if int(r.get("branch", 0)) > 0:
			pick_branch(m, best, int(r["branch"]))
	var owned := Progression.owned_skills(m).filter(func(s): return Progression.equipable(s))
	owned.sort_custom(func(a, b): return skill_value(m, a) > skill_value(m, b))
	var heals := owned.filter(func(s): return str(Db.skills[s].get("type", "")) == "heal")
	var eq := []
	for s in heals.slice(0, 2):
		eq.append(s)
	for s in owned:
		if eq.size() >= Progression.MAX_EQUIP:
			break
		if not eq.has(s) and not heals.has(s):
			eq.append(s)
	m["equipped"] = eq


func build_member(id: String, level: int, shops: Array, mark: String) -> Dictionary:
	var m := Party.make_member(id, level)
	m["ap"] = ap_budget(id, mark, level)
	var cls := str(m.get("classId", "knight"))
	var order: Array = ALLOC.get(cls, ["atk", "hp", "def"])
	var i := 0
	var guard := 0
	while int(m.get("statPoints", 0)) > 0 and guard < 400:
		guard += 1
		Stats.allocate(m, str(order[i % order.size()]), 1)
		i += 1
	spend_ap(m)
	auto_gear(m, shops)
	hold_sword(m, mark)
	Stats.heal_full(m)
	return m


func hold_sword(m: Dictionary, mark: String) -> void:
	if str(m.get("id", "")) != "aren" or mark in ["", "after_3_fights"]:
		return
	var sword := Legend.awakened_id()
	var at := SWORD_BEFORE.find(mark)
	if at >= 0:
		var form := 0
		for k in SWORD_AFTER:
			if SWORD_BEFORE.find(k) < at:
				form = maxi(form, int(SWORD_AFTER[k]))
		sword = str(Legend.forms()[form]["item"])
	var cur = m["equip"].get("weapon")
	if cur == null or gear_score(m, Db.items[sword]) > gear_score(m, Db.items.get(str(cur), {})):
		m["equip"]["weapon"] = sword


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


func setup_party(ids: Array, level: int, shops: Array, inv: Dictionary, mark: String, diff: String) -> void:
	Game.new_game("Sim")
	Progression.set_difficulty(diff)
	var st := Game.state
	st["members"] = {}
	for id in ids:
		st["members"][id] = build_member(str(id), level, shops, mark)
	st["party"] = ids.duplicate()
	st["roster"] = ids.duplicate()
	st["inventory"] = inv.duplicate()
	var frags: Array = MARK_FRAGS.get(mark, [])
	for f in frags:
		Game.set_flag(str(f), true)


func est_damage(actor: Dictionary, info: Dictionary, t: Dictionary) -> float:
	var magical: bool = info.get("type") == "magical"
	var off := Combat.stat(actor, "mag" if magical else "atk")
	var dfn := Combat.stat(t, "res" if magical else "def")
	var d := off * float(info.get("power", 1.0)) * 4.0 * 100.0 / (100.0 + dfn) * float(info.get("hits", 1))
	var el := str(info.get("element", "none"))
	if t["weak"].has(el) and t["revealed"].has(el):
		d *= 1.5
	elif t["resist"].has(el) and t["revealed"].has(el):
		d *= 0.5
	if el != "none" and el == str(actor.get("element", "")):
		d *= 1.2
	d *= 1.0 + clampf(Combat.stat(actor, "crit") / 100.0, 0.0, 0.75) * 0.5
	return d


func has_buff(u: Dictionary, stat_key: String) -> bool:
	for b in u["buffs"]:
		if b["stat"] == stat_key and int(b["pct"]) > 0:
			return true
	return false


func best_potion(target: Dictionary, reserved: Dictionary) -> String:
	var missing := float(target["stats"]["hp"]) - float(target["hp"])
	var best := ""
	var best_heal := 0.0
	for iid in ["pocao_menor", "pocao", "pocao_maior", "pocao_suprema", "elixir"]:
		if Inventory.count(iid) - int(reserved.get(iid, 0)) <= 0:
			continue
		var eff: Dictionary = Db.items.get(iid, {}).get("effect", {})
		var h := float(eff.get("heal", 0.0))
		if eff.has("healPct"):
			h = float(target["stats"]["hp"]) * float(eff["healPct"])
		if best == "" or (best_heal < missing * 0.6 and h > best_heal) or (h >= missing * 0.6 and h < best_heal):
			best = iid
			best_heal = h
	return best


func ratio(u: Dictionary) -> float:
	return float(u["hp"]) / maxf(1.0, float(u["stats"]["hp"]))


func policy(actor: Dictionary, allies: Array, enemies: Array, boss_fight: bool, reserved: Dictionary, claimed: Dictionary) -> Dictionary:
	var live_allies := Combat.alive(allies)
	var foes := Combat.alive(enemies)
	if Combat.fulgor_full(actor):
		var ui := Combat.ultimate_info(actor)
		if not ui.is_empty() and (boss_fight or foes.size() >= 2 or float(foes[0]["hp"]) > 200.0):
			return {"kind": "ultimate", "info": ui, "targets": Combat.targets_for(actor, ui, allies, enemies, "random")}
	var options := []
	for s in actor["skills"]:
		var info := Combat.skill_info(actor, str(s["id"]), int(s.get("level", 1)))
		if not info.is_empty() and Combat.can_pay(actor, info):
			options.append(info)
	var dead := allies.filter(func(u): return not u["alive"] and not claimed.has(int(u["uid"])))
	if not dead.is_empty() and Inventory.count("pena_fenix") - int(reserved.get("pena_fenix", 0)) > 0:
		reserved["pena_fenix"] = int(reserved.get("pena_fenix", 0)) + 1
		claimed[int(dead[0]["uid"])] = true
		return {"kind": "item", "item_id": "pena_fenix", "targets": [dead[0]]}
	var hurt := live_allies.filter(func(u): return ratio(u) < 0.5 and not claimed.has(int(u["uid"])))
	hurt.sort_custom(func(a, b): return ratio(a) < ratio(b))
	var heals := options.filter(func(i): return i["type"] == "heal")
	if not heals.is_empty() and not hurt.is_empty():
		var group := heals.filter(func(i): return i["target"] == "allAllies")
		if hurt.size() >= 2 and not group.is_empty():
			for h in hurt:
				claimed[int(h["uid"])] = true
			return {"kind": "skill", "info": group[0], "targets": live_allies}
		var single := heals.filter(func(i): return i["target"] != "allAllies")
		single.sort_custom(func(a, b): return float(a["power"]) > float(b["power"]))
		if not single.is_empty():
			claimed[int(hurt[0]["uid"])] = true
			return {"kind": "skill", "info": single[0], "targets": [hurt[0]]}
	var low := live_allies.filter(func(u): return ratio(u) < 0.35 and not claimed.has(int(u["uid"])))
	low.sort_custom(func(a, b): return ratio(a) < ratio(b))
	if not low.is_empty():
		var pid := best_potion(low[0], reserved)
		if pid != "":
			reserved[pid] = int(reserved.get(pid, 0)) + 1
			claimed[int(low[0]["uid"])] = true
			return {"kind": "item", "item_id": pid, "targets": [low[0]]}
		if ratio(actor) < 0.25:
			return {"kind": "guard"}
	var foe_hp := 0.0
	for f in foes:
		foe_hp += float(f["hp"])
	var my_best := est_damage(actor, Combat.basic_attack(actor), foes[0]) if not foes.is_empty() else 1.0
	if boss_fight or foe_hp > my_best * 6.0:
		if int(actor["taunt"]) == 0 and ratio(actor) > 0.5:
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
			if stats_up.is_empty() or not (stats_up.has("atk") or stats_up.has("mag") or stats_up.has("def")):
				continue
			if has_buff(actor, stats_up[0]):
				continue
			var tg: Array = live_allies if i["target"] == "allAllies" else [actor]
			return {"kind": "skill", "info": i, "targets": tg}
		for i in options:
			if i["type"] != "debuff":
				continue
			var st0 := ""
			for e in i["effects"]:
				if e.get("kind") == "debuff":
					st0 = str(e.get("stat", "def"))
					break
			var tgt: Dictionary = foes[0]
			for f in foes:
				if f.get("boss", false):
					tgt = f
			var has_deb := false
			for b in tgt["buffs"]:
				if str(b["stat"]) == st0 and int(b["pct"]) < 0:
					has_deb = true
			if st0 != "" and not has_deb and randf() < 0.6:
				return {"kind": "skill", "info": i, "targets": foes if i["target"] == "allEnemies" else [tgt]}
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
		var cost := float(i["cost"]["mp"]) + float(i["cost"]["sp"])
		if i["target"] == "allEnemies":
			var v := 0.0
			for f in foes:
				v += minf(est_damage(actor, i, f) * (0.75 if foes.size() >= 2 else 1.0), float(f["hp"]))
			v -= cost * 0.25
			if v > best_v:
				best_v = v
				best_info = i
				best_t = foes
		else:
			for f in sorted_foes:
				var d := est_damage(actor, i, f)
				var v2 := minf(d, float(f["hp"])) + (float(f["stats"]["hp"]) * 0.3 if d >= float(f["hp"]) else 0.0)
				v2 -= cost * 0.25
				if v2 > best_v:
					best_v = v2
					best_info = i
					best_t = [f]
	return {"kind": "attack" if best_info.get("basic", false) else "skill", "info": best_info, "targets": best_t}


func clean_dead(units: Array) -> void:
	for u in units:
		if not u["alive"]:
			u["buffs"] = []
			u["regens"] = []
			u["dots"] = []
			u["stun"] = 0
			u["taunt"] = 0
			u["guard"] = false
			u["fulgor"] = 0


func do_skill(actor: Dictionary, info_in: Dictionary, targets_in: Array, allies: Array, enemies: Array, stats: Dictionary) -> void:
	var info := info_in.duplicate()
	var friends: Array = allies if actor["side"] == "ally" else enemies
	var foes: Array = enemies if actor["side"] == "ally" else allies
	var targets := targets_in
	if targets.is_empty() and info.get("target") != "self":
		targets = Combat.targets_for(actor, info, friends, foes, "random")
	if targets.is_empty():
		targets = [actor]
	var offensive: bool = str(info.get("type", "")) in ["physical", "magical"]
	var shaped := str(info.get("shape", "")) != "" and str(info.get("target", "")) == "enemy"
	if shaped:
		targets = Combat.shape_targets(info, targets[0], foes)
	if offensive:
		info["n_targets"] = 1 if shaped else targets.size()
	if not info.get("basic", false):
		Combat.pay(actor, info)
	var def_target: Dictionary = {}
	if offensive and actor["side"] == "enemy":
		for t in targets:
			if t["side"] == "ally" and t["alive"]:
				def_target = t
				break
		if not def_target.is_empty() and randf() < defend_rate:
			def_target["defend"] = true
			Combat.add_fulgor(def_target, 12)
	if str(info.get("type", "")) in ["physical", "magical", "heal"]:
		for h in int(info.get("hits", 1)):
			for t in targets:
				if not t["alive"] and info.get("type") != "heal":
					continue
				var side: Array = allies if t["side"] == "ally" else enemies
				var r := Combat.resolve_hit(actor, info, t, side)
				if r.get("kind") == "damage" and actor["side"] == "enemy" and t["side"] == "ally":
					stats["dmg_taken"] += float(r["amount"])
				if r.get("cover") is Dictionary:
					stats["dmg_taken"] += float(r["cover"]["amount"])
			if not targets.any(func(t): return t["alive"]) and offensive:
				break
	if not (info.get("effects", []) as Array).is_empty():
		Combat.apply_effects(actor, info, targets)
	if not def_target.is_empty():
		def_target["defend"] = false
	if info.get("basic", false) and actor["side"] == "ally" and actor["alive"]:
		Combat.restore(actor, "sp", maxf(2.0, round(float(actor["stats"]["sp"]) * 0.08)))


func fight(enemy_ids: Array, boss_fight: bool, stats: Dictionary) -> Dictionary:
	var allies := []
	for i in Game.state["party"].size():
		allies.append(Combat.make_ally(str(Game.state["party"][i]), i))
	var enemies := []
	for i in enemy_ids.size():
		enemies.append(Combat.make_enemy(str(enemy_ids[i]), i))
	if enemy_ids == ["caelum_arauto"]:
		allies = allies.filter(func(a): return a["member_id"] == Legend.hero_id())
		Legend.awaken_hero(allies)
		Legend.solo_boss(enemies[0])
	Combat.place_allies(allies)
	Combat.place_enemies(enemies)
	var units := allies + enemies
	var hp0 := 0.0
	var mx := 0.0
	for a in allies:
		hp0 += float(a["hp"])
		mx += float(a["stats"]["hp"])
	stats["dmg_taken"] = 0.0
	Combat.battle_start(allies, enemies)
	var rounds := 0
	while rounds < 60:
		if not enemies.any(func(u): return u["alive"]) or not allies.any(func(u): return u["alive"]):
			break
		rounds += 1
		Combat.begin_round(units)
		var plan := []
		for e in enemies:
			plan.append_array(Combat.enemy_actions(e, enemies, allies))
		var reserved := {}
		var claimed := {}
		for a in allies:
			if not a["alive"] or int(a["stun"]) > 0:
				continue
			var act := policy(a, allies, enemies, boss_fight, reserved, claimed)
			act["actor"] = a
			act["slot"] = 0
			plan.append(act)
		var queue := Combat.order_actions(plan)
		for e in queue:
			if not enemies.any(func(u): return u["alive"]) or not allies.any(func(u): return u["alive"]):
				break
			var actor: Dictionary = e["actor"]
			if not actor["alive"]:
				continue
			var kind := str(e.get("kind", "attack"))
			var charged := bool(e.get("info", {}).get("charged", false))
			if int(actor["stun"]) > 0:
				actor["acted"] = true
				Combat.break_charge(actor, e.get("info", {}))
				continue
			if charged and Combat.charge_broken(actor, e.get("info", {})):
				actor["acted"] = true
				Combat.break_charge(actor, e["info"])
				stats["breaks"] = int(stats.get("breaks", 0)) + (1 if e["info"].get("ultimate", false) else 0)
				continue
			var friends: Array = allies if actor["side"] == "ally" else enemies
			var foes: Array = enemies if actor["side"] == "ally" else allies
			match kind:
				"guard":
					actor["guard"] = true
					Combat.restore(actor, "hp", round(float(actor["stats"]["hp"]) * 0.05))
					Combat.restore(actor, "mp", round(float(actor["stats"]["mp"]) * 0.08))
					Combat.restore(actor, "sp", round(float(actor["stats"]["sp"]) * 0.12))
				"item":
					var iid := str(e["item_id"])
					if Inventory.remove(iid, 1):
						stats["items"] += 1
						Combat.apply_item(actor, Db.items[iid], Combat.retarget(actor, e, friends, foes), {})
				"ultimate":
					var uinfo: Dictionary = e["info"]
					actor["fulgor"] = 0
					stats["ults"] += 1 if actor["side"] == "ally" else 0
					stats["boss_ults"] = int(stats.get("boss_ults", 0)) + (1 if actor["side"] == "enemy" else 0)
					do_skill(actor, uinfo, Combat.retarget(actor, e, friends, foes), allies, enemies, stats)
				_:
					var tg := Combat.retarget(actor, e, friends, foes)
					if not tg.is_empty() or str(e.get("info", {}).get("target", "")) == "self":
						do_skill(actor, e["info"], tg, allies, enemies, stats)
			actor["acted"] = true
			clean_dead(units)
			for en in enemies:
				Combat.check_phase(en)
		for u in units:
			Combat.end_round(u)
		clean_dead(units)
	var won := not enemies.any(func(u): return u["alive"])
	if not won and rounds >= 60:
		stats["timeouts"] += 1
	if not won:
		stats["loss_rounds"] += rounds
		var ehp := 0.0
		for en in enemies:
			ehp += float(en["hp"]) / maxf(1.0, float(en["stats"]["hp"]))
		stats["loss_ehp"] += ehp
	stats["fights"] += 1
	if won:
		stats["wins"] += 1
		stats["rounds"] += rounds
		stats["dmg_sum"] += float(stats["dmg_taken"]) / maxf(1.0, mx) * 100.0
		var hp1 := 0.0
		for a in allies:
			hp1 += float(a["hp"])
		stats["net_loss"] += maxf(0.0, hp0 - hp1) / maxf(1.0, mx) * 100.0
	return {"won": won, "rounds": rounds}


func new_stats() -> Dictionary:
	return {"wins": 0, "fights": 0, "rounds": 0, "dmg_sum": 0.0, "net_loss": 0.0, "items": 0, "ults": 0, "dmg_taken": 0.0, "timeouts": 0, "loss_rounds": 0, "loss_ehp": 0.0}


func pick_group(region: String) -> Array:
	var groups: Array = Db.encounters.get(region, [])
	var tw := 0.0
	for g in groups:
		tw += float(g.get("weight", 1))
	var r := randf() * tw
	for g in groups:
		r -= float(g.get("weight", 1))
		if r <= 0.0:
			return g["enemies"]
	return groups[0]["enemies"]


func row_for(st: Dictionary) -> Dictionary:
	var w := maxf(1.0, float(st["wins"]))
	return {
		"win": float(st["wins"]) / maxf(1.0, float(st["fights"])) * 100.0,
		"rounds": float(st["rounds"]) / w,
		"dmg": float(st["dmg_sum"]) / w,
		"loss": float(st["net_loss"]) / w,
		"items": float(st["items"]) / maxf(1.0, float(st["fights"])),
	}


func area_scenario(diff: String, label: String, region: String, ids: Array, level: int, shops: Array, mark: String) -> Dictionary:
	var st := new_stats()
	for r in n_runs:
		setup_party(ids, level, shops, {}, mark, diff)
		fight(pick_group(region), false, st)
	var row := row_for(st)
	emit("| %s | %s | %d | %s | %.1f | **%.2f** | %.0f%% | %.0f%% |" % [diff, label, level, "+".join(ids), row["win"], row["rounds"], row["dmg"], row["loss"]])
	return row


func boss_scenario(diff: String, label: String, enemy_ids: Array, ids: Array, level: int, shops: Array, inv: Dictionary, mark: String) -> Dictionary:
	var st := new_stats()
	for r in n_runs:
		setup_party(ids, level, shops, inv, mark, diff)
		fight(enemy_ids, true, st)
	var row := row_for(st)
	var nl := maxf(1.0, float(st["fights"] - st["wins"]))
	print("    boss ults/fight=%.2f broken=%.2f" % [float(st.get("boss_ults", 0)) / maxf(1.0, float(st["fights"])), float(st.get("breaks", 0)) / maxf(1.0, float(st["fights"]))])
	print("    losses: timeouts=%d avg_rounds=%.1f boss_hp_left=%.2f" % [st["timeouts"], float(st["loss_rounds"]) / nl, float(st["loss_ehp"]) / nl])
	emit("| %s | %s | %d | %s | **%.1f** | **%.2f** | %.0f%% | %.2f |" % [diff, label, level, "+".join(ids), row["win"], row["rounds"], row["loss"], row["items"]])
	return row


func want(label: String) -> bool:
	return only == "" or label.to_lower().contains(only)


func scenarios(diff: String) -> void:
	var p1 := ["aren"]
	var p2 := ["aren", "brann"]
	var p3 := ["aren", "brann", "mira"]
	var p4 := ["aren", "brann", "mira", "kael"]
	var p5 := ["aren", "brann", "mira", "tova"]
	var p6 := ["aren", "mira", "kael", "brann"]
	var pc := ["aren", "brann", "mira", "sef"]
	var pv := ["aren", "brann", "mira", "sef"]
	var pe := ["aren", "brann", "mira", "kael"]
	var areas := [
		["Trilha", "trilha_vagalumes", p1, int(path_levels.get("after_3_fights", 2)), SHOPS_CH1, "after_3_fights"],
		["Bosque", "bosque_sussurrante", p2, int(path_levels.get("bosque_entry", 4)), SHOPS_CH1, "bosque_entry"],
		["Cavernas", "cavernas_cristal", p3, int(path_levels.get("cavernas_entry", 8)), SHOPS_CH2, "cavernas_entry"],
		["Costa", "costa_leste", pc, int(path_levels.get("costa_entry", 11)), SHOPS_CH2, "costa_entry"],
		["Gruta", "gruta_farol", pc, int(path_levels.get("costa_entry", 11)), SHOPS_CH2, "costa_entry"],
		["Vale", "vale_fundo", pv, int(path_levels.get("vale_entry", 12)), SHOPS_CH2, "vale_entry"],
		["Pedreira", "pedreira_funda", pv, int(path_levels.get("vale_entry", 12)), SHOPS_CH2, "vale_entry"],
		["Ermo", "ermo_ambar", pe, int(path_levels.get("ermo_entry", 13)), SHOPS_CH2, "ermo_entry"],
		["Torre", "torre_ventos", pe, int(path_levels.get("ermo_entry", 13)), SHOPS_CH2, "ermo_entry"],
		["Picos", "picos_gelidos", p4, int(path_levels.get("picos_entry", 12)), SHOPS_CH3, "picos_entry"],
		["Fortaleza", "fortaleza_rubra", p5, int(path_levels.get("fortaleza_entry", 15)), SHOPS_CH3, "fortaleza_entry"],
		["Ruínas", "ruinas_celestes", p6, int(path_levels.get("ruinas_entry", 20)), SHOPS_CH4, "ruinas_entry"],
		["Santuário", "santuario_veu", p5, int(path_levels.get("santuario_entry", 24)), SHOPS_CH4, "santuario_entry"],
	]
	emit("")
	emit("### Common fights, difficulty %s (party at area entry level, full HP each fight)" % diff)
	emit("")
	emit("| Diff | Area | Lv | Party | win% | rounds/fight | dmg taken %maxHP | net HP lost |")
	emit("|---|---|---|---|---|---|---|---|")
	for a in areas:
		if not want(str(a[0])):
			continue
		var row := area_scenario(diff, a[0], a[1], a[2], a[3], a[4], a[5])
		results["%s|%s" % [diff, a[0]]] = row
		if diff == "normal":
			if float(row["rounds"]) < 1.7 or float(row["rounds"]) > 3.6:
				failures.append("%s %s: %.2f rounds per common fight (target 2-3)" % [diff, a[0], row["rounds"]])
			if float(row["win"]) < 95.0:
				failures.append("%s %s: common win %.1f%%" % [diff, a[0], row["win"]])
	emit("")
	emit("### Bosses, difficulty %s (party at expected level, reasonable driver, ~50%% perfect defense)" % diff)
	emit("")
	emit("| Diff | Boss | Lv | Party | win% | rounds | net HP lost | items/fight |")
	emit("|---|---|---|---|---|---|---|---|")
	var bosses := [
		["Lobo Alfa", ["lobinho_cinza", "lobo_alfa", "lobinho_cinza"], p2, int(path_levels.get("lobo_alfa", 5)), SHOPS_CH1, {"pocao_menor": 3}, "lobo_alfa"],
		["Golem de Cristal", ["golem_cristal"], p3, int(path_levels.get("golem_cristal", 10)), SHOPS_CH2, {"pocao": 4, "pocao_menor": 2, "pena_fenix": 1}, "golem_cristal"],
		["Mão-Torta", ["capanga_mao", "mao_torta"], pc, int(path_levels.get("mao_torta", 12)), SHOPS_CH2, {"pocao": 4, "pocao_menor": 2, "pena_fenix": 1}, "mao_torta"],
		["Colosso de Brasa", ["colosso_brasa"], pv, int(path_levels.get("colosso_brasa", 13)), SHOPS_CH2, {"pocao": 4, "pocao_menor": 2, "pena_fenix": 1}, "colosso_brasa"],
		["Rainha-Harpia", ["harpia_ambar"], pe, int(path_levels.get("harpia_ambar", 14)), SHOPS_CH2, {"pocao": 4, "pocao_menor": 2, "pena_fenix": 1}, "harpia_ambar"],
		["Tecelã de Prisma", ["tecela_prisma"], pv, int(path_levels.get("harpia_ambar", 14)), SHOPS_CH2, {"pocao": 4, "pocao_menor": 2, "pena_fenix": 1}, "harpia_ambar"],
		["Capitão Varrick", ["soldado_rubro", "capitao_varrick", "besteiro_rubro"], p5, int(path_levels.get("capitao_varrick", 18)), SHOPS_CH3, {"pocao_maior": 4, "pocao": 3, "pena_fenix": 2}, "capitao_varrick"],
		["Lyra corrompida", ["lyra_corrompida"], p6, int(path_levels.get("lyra_corrompida", 22)), SHOPS_CH4, {"pocao_maior": 6, "pena_fenix": 3, "eter": 2}, "lyra_corrompida"],
		["Irmão Caelum", ["caelum"], p5, int(path_levels.get("caelum", 26)), SHOPS_CH4, {"pocao_maior": 6, "pena_fenix": 3, "pocao_suprema": 1}, "caelum"],
		["Arauto das Cinzas", ["caelum_arauto"], p5, int(path_levels.get("caelum", 26)), SHOPS_CH4, {"pocao_maior": 6, "pena_fenix": 3, "pocao_suprema": 1}, "caelum"],
	]
	for b in bosses:
		if not want(str(b[0])):
			continue
		var row2 := boss_scenario(diff, b[0], b[1], b[2], b[3], b[4], b[5], b[6])
		results["%s|%s" % [diff, b[0]]] = row2
		if diff == "normal":
			if float(row2["win"]) < 60.0:
				failures.append("%s %s: win %.1f%% at lv %d" % [diff, b[0], row2["win"], b[3]])
			if float(row2["rounds"]) < 5.0 or float(row2["rounds"]) > 9.5:
				failures.append("%s %s: %.2f rounds (target 6-8)" % [diff, b[0], row2["rounds"]])
		elif diff == "easy" and float(row2["win"]) < 85.0:
			failures.append("%s %s: win %.1f%%" % [diff, b[0], row2["win"]])


func postgame_scenarios(diff: String) -> void:
	var pg := ["aren", "lyra", "brann", "mira"]
	var pg2 := ["aren", "lyra", "kael", "tova"]
	var areas := [
		["Planalto Boreal", "norte_claro", pg, int(path_levels.get("norte_entry", 30)), "norte_entry"],
		["Poço da Primeira Cinza", "poco_cinza", pg, int(path_levels.get("poco_entry", 32)), "poco_entry"],
		["Abismo das Auroras", "abismo_auroras", pg2, int(path_levels.get("abismo_entry", 40)), "abismo_entry"],
		["Jardim Boreal", "jardim_boreal", pg, int(path_levels.get("abismo_entry", 40)), "abismo_entry"],
	]
	emit("")
	emit("### Post-game common fights, difficulty %s" % diff)
	emit("")
	emit("| Diff | Area | Lv | Party | win% | rounds/fight | dmg taken %maxHP | net HP lost |")
	emit("|---|---|---|---|---|---|---|---|")
	for a in areas:
		if not want(str(a[0])):
			continue
		var row := area_scenario(diff, a[0], a[1], a[2], a[3], SHOPS_PG, a[4])
		results["%s|%s" % [diff, a[0]]] = row
		if diff == "normal":
			if float(row["rounds"]) < 1.7 or float(row["rounds"]) > 3.6:
				failures.append("%s %s: %.2f rounds per common fight (target 2-3)" % [diff, a[0], row["rounds"]])
			if float(row["win"]) < 95.0:
				failures.append("%s %s: common win %.1f%%" % [diff, a[0], row["win"]])
	emit("")
	emit("### Post-game bosses, difficulty %s" % diff)
	emit("")
	emit("| Diff | Boss | Lv | Party | win% | rounds | net HP lost | items/fight |")
	emit("|---|---|---|---|---|---|---|---|")
	var inv := {"pocao_suprema": 4, "elixir": 2, "pena_fenix": 3}
	var bosses := [
		["Sentinela Primeva", ["sentinela_primeva"], pg, "sentinela_primeva"],
		["Eco do Lobo Alfa", ["eco_lobo_alfa"], pg, "eco_lobo_alfa"],
		["Eco do Golem", ["eco_golem"], pg, "eco_golem"],
		["Guardião do Corredor", ["guardiao_corredor"], pg, "torre_entry"],
		["Vigia do Cume", ["vigia_cume"], pg, "torre_entry"],
		["Eco de Varrick", ["eco_varrick"], pg2, "eco_varrick"],
		["Eco de Lyra", ["eco_lyra"], pg, "eco_lyra"],
		["Eco do Arauto", ["eco_caelum"], pg, "eco_caelum"],
		["Devorador de Auroras", ["devorador_auroras"], pg, "devorador_auroras"],
		["Campeão da Aurora", ["campeao_aurora"], pg, "devorador_auroras"],
	]
	for b in bosses:
		if not want(str(b[0])):
			continue
		var lv := int(path_levels.get(str(b[3]), 40))
		var row2 := boss_scenario(diff, b[0], b[1], b[2], lv, SHOPS_PG, inv, b[3])
		results["%s|%s" % [diff, b[0]]] = row2
		if diff == "normal":
			if float(row2["win"]) < 60.0:
				failures.append("%s %s: win %.1f%% at lv %d" % [diff, b[0], row2["win"], lv])
			if float(row2["rounds"]) < 5.0 or float(row2["rounds"]) > 9.5:
				failures.append("%s %s: %.2f rounds (target 6-8)" % [diff, b[0], row2["rounds"]])
	emit("")
	emit("### Tower trial presets, difficulty %s" % diff)
	emit("")
	emit("| Diff | Trial | Lv | Party | win% | rounds | net HP lost | items/fight |")
	emit("|---|---|---|---|---|---|---|---|")
	for tier in ["silver", "gold"]:
		if not want("Forja " + tier):
			continue
		var tc: Dictionary = Postgame.trial_cfg("forja", tier)
		var bl: Array = tc.get("battles", [])
		var last: Array = bl[bl.size() - 1]
		var row3 := boss_scenario(diff, "Forja " + tier, last, tc.get("party", []), int(tc.get("level", 46)), SHOPS_PG, tc.get("items", {}), "devorador_auroras")
		if diff == "normal" and float(row3["win"]) < 60.0:
			failures.append("%s Forja %s final bout: win %.1f%%" % [diff, tier, row3["win"]])
