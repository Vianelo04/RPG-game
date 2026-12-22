class_name Combat
extends RefCounted

const STAT_KEYS := ["hp", "mp", "sp", "atk", "mag", "def", "res", "spd", "crit"]
const BUFF_CAP := 60.0
const STAGE_PCT := 20
const STAGE_MAX := 3
const PRI_ITEM := 5.0
const PRI_COMBO := 4.5
const PRI_GUARD := 4.0
const PRI_CHARGED := -3.0
const FULGOR_MAX := 100
const CRIT_MULT := 1.5
const WEAK_MULT := 1.5
const RESIST_MULT := 0.5
const STAB_MULT := 1.2
const AOE_MULT := 0.75
const FIRST_MULT := 1.15
const DEFEND_MULT := 0.6
const CHARGE_BREAK := 0.15
const ELEMENTS := ["fire", "ice", "thunder", "holy", "dark", "wind"]
const MAGIC_ANIMS := ["fire", "ice", "thunder", "holy", "dark", "wind", "poison"]
const SUPPORT_ANIMS := ["heal", "buff", "debuff", "shield"]
const ROLE_ICONS := {"tank": "shield", "assassin": "dagger", "bruiser": "axe", "mage": "orb", "ranger": "bow", "support": "cross", "summoner": "eye"}
const ROLE_GUESS := {"knight": "tank", "tank": "tank", "assassin": "assassin", "bruiser": "bruiser", "mage": "mage", "ranger": "ranger", "cleric": "support", "spellblade": "bruiser", "summoner": "summoner"}

static var uid_counter := 0


static func num(v: Variant, d: float = 0.0) -> float:
	return Stats.num(v, d)


static func norm_pct(p: Variant, fallback: float) -> float:
	var v := num(p, fallback)
	return v * 100.0 if absf(v) <= 1.5 else v


static func norm_chance(c: Variant) -> float:
	if not (c is int or c is float):
		return 1.0
	var f := float(c)
	return f / 100.0 if f > 1.0 else f


static func class_of(class_id: String) -> Dictionary:
	return Db.classes.get(class_id, {})


static func role_of(class_id: String) -> String:
	var c := class_of(class_id)
	if c.has("role"):
		return str(c["role"])
	return ROLE_GUESS.get(class_id, "bruiser")


static func regen_frac(v: Variant, max_v: float, d: float) -> int:
	var r := num(v, d)
	if r <= 0.0:
		return 0
	if r < 1.0:
		return maxi(1, int(round(max_v * r)))
	return int(round(r))


static func skill_def(id: String) -> Dictionary:
	return Db.skills.get(id, {})


static func base_unit(side: String, slot: int) -> Dictionary:
	uid_counter += 1
	return {
		"uid": uid_counter,
		"side": side,
		"slot": slot,
		"buffs": [],
		"regens": [],
		"dots": [],
		"stun": 0,
		"taunt": 0,
		"guard": false,
		"revealed": {},
		"next": 0.0,
		"weak": [],
		"resist": [],
		"boss": false,
		"phases": [],
		"phase_index": 0,
		"fulgor": 0,
		"acted": true,
		"defend": false,
		"stun_fresh": false,
		"dmg_round": 0,
		"element": "none",
		"actions": 1,
	}


static func member_stats(member: Dictionary) -> Dictionary:
	return Stats.get_stats(member)


static func make_ally(member_id: String, slot: int = 0) -> Dictionary:
	var member := Party.member(member_id)
	if member.is_empty():
		return {}
	var ch: Dictionary = Db.characters.get(member_id, {})
	var s := member_stats(member)
	var max_hp := maxi(1, int(round(num(s.get("hp"), 100.0))))
	var max_mp := maxi(0, int(round(num(s.get("mp"), 20.0))))
	var max_sp := maxi(0, int(round(num(s.get("sp"), 20.0))))
	var hp := clampi(int(round(num(member.get("hp"), max_hp))), 0, max_hp)
	var skills := []
	var owned: Dictionary = member.get("skills", {}) if member.get("skills") is Dictionary else {}
	for sid in owned:
		if int(num(owned[sid], 0.0)) > 0 and Db.skills.has(sid):
			skills.append({"id": sid, "level": int(owned[sid])})
	var weapon: Dictionary = {}
	var eq: Dictionary = member.get("equip", {}) if member.get("equip") is Dictionary else {}
	if eq.get("weapon") != null and str(eq.get("weapon")) != "":
		weapon = Db.items.get(str(eq["weapon"]), {})
	var u := base_unit("ally", slot)
	u.merge({
		"id": member_id,
		"member_id": member_id,
		"member": member,
		"name": Db.char_name(member_id),
		"class_id": str(member.get("classId", ch.get("classId", "knight"))),
		"level": int(num(member.get("level"), 1.0)),
		"stats": {
			"hp": max_hp, "mp": max_mp, "sp": max_sp,
			"atk": num(s.get("atk"), 10.0), "mag": num(s.get("mag"), 10.0), "def": num(s.get("def"), 5.0), "res": num(s.get("res"), 5.0),
			"spd": maxf(1.0, num(s.get("spd"), 10.0)), "crit": num(s.get("crit"), 5.0),
		},
		"regen": {
			"hp": regen_frac(s.get("hpRegen"), max_hp, 0.02),
			"mp": regen_frac(s.get("mpRegen"), max_mp, 0.04),
			"sp": regen_frac(s.get("spRegen"), max_sp, 0.05),
		},
		"hp": hp,
		"mp": clampi(int(round(num(member.get("mp"), max_mp))), 0, max_mp),
		"sp": clampi(int(round(num(member.get("sp"), max_sp))), 0, max_sp),
		"alive": hp > 0,
		"skills": skills,
		"wtype": str(weapon.get("wtype", "")),
		"sprite": {},
		"ai": "",
	}, true)
	u["element"] = str(ch.get("element", "")) if ch.get("element") is String else unit_element(skills)
	return u


static func make_enemy(enemy_id: String, slot: int = 0) -> Dictionary:
	var e: Dictionary = Db.enemies.get(enemy_id, {})
	if e.is_empty():
		e = {"id": enemy_id, "name": enemy_id, "classId": "bruiser", "level": 1, "stats": {}, "skills": [], "ai": "aggressive", "sprite": {"type": "slime", "colors": ["#6fd06f"], "size": 1}, "xp": 5, "gold": 5, "drops": []}
	var st: Dictionary = e.get("stats", {}) if e.get("stats") is Dictionary else {}
	var max_hp := maxi(1, int(round(num(st.get("hp"), 40.0))))
	var max_mp := maxi(0, int(round(num(st.get("mp"), 20.0))))
	var max_sp := maxi(0, int(round(num(st.get("sp"), 20.0))))
	var cls := class_of(str(e.get("classId", "")))
	var rg: Dictionary = cls.get("regen", {}) if cls.get("regen") is Dictionary else {}
	var level := int(num(e.get("level"), 1.0))
	var is_boss: bool = bool(e.get("boss", false))
	var sk_level := 1 + mini(4, int(floor(float(level) / 12.0)))
	var skills := []
	for sid in e.get("skills", []):
		if Db.skills.has(str(sid)):
			skills.append({"id": str(sid), "level": sk_level})
	var phases: Array = (e.get("phases", []) as Array).duplicate(true) if e.get("phases") is Array else []
	phases.sort_custom(func(a, b): return num(a.get("hpBelow"), 0.0) > num(b.get("hpBelow"), 0.0))
	var u := base_unit("enemy", slot)
	u.merge({
		"id": enemy_id,
		"def": e,
		"name": I18n.tr_obj(e.get("name", enemy_id)),
		"sprite": e.get("sprite", {"type": "slime", "colors": [], "size": 1}),
		"class_id": str(e.get("classId", "bruiser")),
		"level": level,
		"boss": is_boss,
		"ai": str(e.get("ai", "aggressive")),
		"stats": {
			"hp": max_hp, "mp": max_mp, "sp": max_sp,
			"atk": num(st.get("atk"), 8.0), "mag": num(st.get("mag"), 8.0), "def": num(st.get("def"), 4.0), "res": num(st.get("res"), 4.0),
			"spd": maxf(1.0, num(st.get("spd"), 8.0)), "crit": num(st.get("crit"), 3.0),
		},
		"regen": {
			"hp": 0 if is_boss else regen_frac(rg.get("hp"), max_hp, 0.01),
			"mp": regen_frac(rg.get("mp"), max_mp, 0.04),
			"sp": regen_frac(rg.get("sp"), max_sp, 0.05),
		},
		"hp": max_hp,
		"mp": max_mp,
		"sp": max_sp,
		"alive": true,
		"skills": skills,
		"wtype": "",
		"weak": (e.get("weak", []) as Array).duplicate() if e.get("weak") is Array else [],
		"resist": (e.get("resist", []) as Array).duplicate() if e.get("resist") is Array else [],
		"phases": phases,
		"phase_index": 0,
	}, true)
	u["element"] = str(e.get("element")) if e.get("element") is String else unit_element(skills)
	u["actions"] = maxi(1, int(num(e.get("actions_per_round"), 2.0 if is_boss else 1.0)))
	return u


static func unit_element(skills: Array) -> String:
	var counts := {}
	var order := []
	for s in skills:
		var sk := skill_def(str(s.get("id", "")))
		if not str(sk.get("type", "")) in ["physical", "magical"]:
			continue
		var el := str(sk.get("element", "none"))
		if el == "" or el == "none" or el == "poison":
			continue
		if not counts.has(el):
			order.append(el)
		counts[el] = int(counts.get(el, 0)) + 1
	var best := "none"
	var bn := 0
	for el in order:
		if int(counts[el]) > bn:
			bn = int(counts[el])
			best = el
	return best


static func actions_for(u: Dictionary) -> int:
	var n := int(u.get("actions", 1))
	var phases: Array = u.get("phases", [])
	for i in mini(int(u.get("phase_index", 0)), phases.size()):
		var ph = phases[i]
		if ph is Dictionary and ph.has("actions"):
			n = maxi(n, int(num(ph["actions"], 1.0)))
	return maxi(1, n)


static func buff_total(u: Dictionary, stat_key: String) -> float:
	var t := 0.0
	for b in u["buffs"]:
		if b["stat"] == stat_key:
			t += float(b["pct"])
	return clampf(t, -BUFF_CAP, BUFF_CAP)


static func stat(u: Dictionary, key: String) -> float:
	var base := num(u["stats"].get(key), 0.0)
	var pct := buff_total(u, key)
	return maxf(0.0 if key == "crit" else 1.0, base * (1.0 + pct / 100.0))


static func stage_of(u: Dictionary, stat_key: String) -> int:
	for b in u["buffs"]:
		if b["stat"] == stat_key:
			return int(b.get("stage", int(b["pct"]) / STAGE_PCT))
	return 0


static func steps_for_pct(pct: float) -> int:
	if is_zero_approx(pct):
		return 0
	var n := 2 if absf(pct) >= 35.0 else 1
	return n if pct > 0.0 else -n


static func add_stage(u: Dictionary, stat_key: String, steps: int, turns: Variant = 3) -> int:
	if steps == 0:
		return 0
	var t := maxi(1, int(round(num(turns, 3.0))))
	var idx := -1
	for i in u["buffs"].size():
		if u["buffs"][i]["stat"] == stat_key:
			idx = i
			break
	var old := 0
	var old_turns := 0
	if idx >= 0:
		old = int(u["buffs"][idx].get("stage", 0))
		old_turns = int(u["buffs"][idx]["turns"])
	var nv := clampi(old + steps, -STAGE_MAX, STAGE_MAX)
	if nv == 0:
		if idx >= 0:
			u["buffs"].remove_at(idx)
		return nv - old
	var nt := t if signi(nv) != signi(old) else maxi(old_turns, t)
	var entry := {"stat": stat_key, "pct": nv * STAGE_PCT, "stage": nv, "turns": nt}
	if idx >= 0:
		u["buffs"][idx] = entry
	else:
		u["buffs"].append(entry)
	return nv - old


static func add_buff(u: Dictionary, stat_key: String, pct: float, turns: Variant = 3) -> void:
	add_stage(u, stat_key, steps_for_pct(pct), turns)


static func buff_summary(u: Dictionary) -> Array:
	var out := []
	var seen := {}
	for b in u["buffs"]:
		var key: String = str(b["stat"]) + ("+" if b["pct"] > 0 else "-")
		if not seen.has(key):
			seen[key] = {"stat": b["stat"], "up": b["pct"] > 0, "turns": b["turns"], "pct": 0}
			out.append(seen[key])
		seen[key]["pct"] += b["pct"]
		seen[key]["stage"] = int(seen[key].get("stage", 0)) + int(b.get("stage", int(b["pct"]) / STAGE_PCT))
		seen[key]["turns"] = maxi(seen[key]["turns"], b["turns"])
	if not u["regens"].is_empty():
		var mt := 0
		for r in u["regens"]:
			mt = maxi(mt, r["turns"])
		out.append({"stat": "regen", "up": true, "turns": mt})
	if not u["dots"].is_empty():
		var md := 0
		for r in u["dots"]:
			md = maxi(md, r["turns"])
		out.append({"stat": "dot", "up": false, "turns": md})
	if u["stun"] > 0:
		out.append({"stat": "stun", "up": false, "turns": u["stun"]})
	if u["taunt"] > 0:
		out.append({"stat": "taunt", "up": true, "turns": u["taunt"]})
	if u["guard"]:
		out.append({"stat": "guard", "up": true, "turns": 1})
	return out


static func skill_info(u: Dictionary, sid: String, level: int = 1) -> Dictionary:
	var sk := skill_def(sid)
	if sk.is_empty():
		return {}
	var lvl := maxi(1, level)
	var power := num(sk.get("power"), 1.0)
	var cost: Dictionary = sk.get("cost", {}) if sk.get("cost") is Dictionary else {}
	var scaled := false
	if u.get("side") == "ally" and u.get("member") is Dictionary and not u["member"].is_empty():
		var eff := Stats.effective_skill(u["member"], sid)
		if not eff.is_empty():
			if eff.get("power") is float or eff.get("power") is int:
				power = float(eff["power"])
				scaled = true
			if eff.get("cost") is Dictionary:
				cost = eff["cost"]
	if not scaled:
		power = power * (1.0 + float(lvl - 1) * 0.12)
	var typ := str(sk.get("type", "physical"))
	return {
		"id": sid,
		"skill": sk,
		"basic": false,
		"name": I18n.tr_obj(sk.get("name", sid)),
		"desc": I18n.tr_obj(sk.get("desc", "")),
		"type": typ,
		"target": str(sk.get("target", "enemy")),
		"power": power,
		"hits": maxi(1, int(num(sk.get("hits"), 1.0))),
		"anim": str(sk.get("anim", "fire" if typ == "magical" else "slash")),
		"element": str(sk.get("element", "none")),
		"effects": sk.get("effects", []) if sk.get("effects") is Array else [],
		"cost": {"mp": maxi(0, int(round(num(cost.get("mp"), 0.0)))), "sp": maxi(0, int(round(num(cost.get("sp"), 0.0))))},
		"level": lvl,
		"priority": int(num(sk.get("priority"), 0.0)),
		"charged": bool(sk.get("charged", false)),
		"crit_bonus": num(sk.get("crit_bonus"), 0.0),
	}


static func can_pay(u: Dictionary, info: Dictionary) -> bool:
	return u["mp"] >= info["cost"]["mp"] and u["sp"] >= info["cost"]["sp"]


static func pay(u: Dictionary, info: Dictionary) -> void:
	u["mp"] = maxi(0, int(u["mp"]) - int(info["cost"]["mp"]))
	u["sp"] = maxi(0, int(u["sp"]) - int(info["cost"]["sp"]))


static func sprite_type(u: Dictionary) -> String:
	var sp = u.get("sprite", {})
	if sp is Dictionary:
		return str(sp.get("type", ""))
	return ""


static func basic_anim(u: Dictionary) -> String:
	if u.get("side") == "ally":
		var w := str(u.get("wtype", ""))
		if w == "bow":
			return "arrow"
		if w == "" and role_of(str(u.get("class_id", ""))) == "ranger":
			return "arrow"
		if w == "dagger":
			return "thrust"
		if w == "axe":
			return "heavy"
		return "slash"
	var m := {"wolf": "bite", "beast": "bite", "slime": "bounce", "bat": "swoop", "golem": "heavy", "mage": "dark", "spirit": "wind", "plant": "poison", "drake": "fire", "skeleton": "slash", "bandit": "slash", "knight": "slash", "humanoid": "slash", "boss": "heavy"}
	return m.get(sprite_type(u), "slash")


static func basic_attack(u: Dictionary) -> Dictionary:
	var anim := basic_anim(u)
	var t := sprite_type(u)
	var magic: bool = u.get("side") == "enemy" and anim in ["dark", "wind", "fire"] and (t == "mage" or t == "spirit")
	return {
		"id": "attack",
		"basic": true,
		"name": "",
		"type": "magical" if magic else "physical",
		"target": "enemy",
		"power": 1.0,
		"hits": 1,
		"anim": anim,
		"element": "none",
		"effects": [],
		"cost": {"mp": 0, "sp": 0},
		"level": 1,
		"priority": 0,
		"charged": false,
		"crit_bonus": 0.0,
	}


static func motion_for(u: Dictionary, info: Dictionary) -> String:
	var anim := str(info.get("anim", ""))
	var t := sprite_type(u) if u.get("side") == "enemy" else ""
	var typ := str(info.get("type", ""))
	if typ in ["heal", "buff", "debuff"]:
		return "cast"
	if anim in SUPPORT_ANIMS:
		return "cast"
	if typ == "magical" or anim in MAGIC_ANIMS:
		if t == "drake" and anim == "fire":
			return "breath"
		if t == "plant" and anim == "poison":
			return "spit"
		return "cast"
	if anim == "arrow" or anim == "rain":
		return "shoot"
	if t != "":
		var m := {"wolf": "lunge", "beast": "lunge", "slime": "bounce", "bat": "swoop", "golem": "slam", "drake": "lunge", "boss": "leap", "plant": "whip", "spirit": "swoop", "mage": "melee"}
		if m.has(t):
			return m[t]
	if anim == "heavy":
		return "leap"
	return "melee"


static func fx_for(info: Dictionary) -> String:
	var m := {"bite": "slash", "bounce": "hit", "swoop": "slash"}
	var a := str(info.get("anim", ""))
	if m.has(a):
		return m[a]
	return a if a != "" else "hit"


static func damage_mult(actor: Dictionary, target: Dictionary, info: Dictionary, crit: bool) -> Dictionary:
	var m := 1.0
	var weak := false
	var resist := false
	var stab := false
	var first := false
	var el := str(info.get("element", "none"))
	if crit:
		m *= CRIT_MULT
	if el != "" and el != "none":
		if target["weak"].has(el):
			m *= WEAK_MULT
			weak = true
		elif target["resist"].has(el):
			m *= RESIST_MULT
			resist = true
		if el == str(actor.get("element", "none")):
			m *= STAB_MULT
			stab = true
	if int(info.get("n_targets", 1)) >= 2:
		m *= AOE_MULT
	if actor.get("side") != target.get("side") and not bool(target.get("acted", true)):
		m *= FIRST_MULT
		first = true
	if target.get("guard", false):
		m *= 0.5
	if target.get("defend", false):
		m *= DEFEND_MULT
	return {"mult": m, "weak": weak, "resist": resist, "stab": stab, "first": first}


static func calc_damage(actor: Dictionary, target: Dictionary, info: Dictionary) -> Dictionary:
	var magical: bool = info.get("type") == "magical"
	var off := stat(actor, "mag") if magical else stat(actor, "atk")
	if info.has("off_override"):
		off = num(info["off_override"], off)
	var dfn := stat(target, "res") if magical else stat(target, "def")
	var dmg := off * num(info.get("power"), 1.0) * (100.0 / (100.0 + dfn)) * randf_range(0.9, 1.1) * 4.0
	var crit_chance := clampf(stat(actor, "crit") / 100.0 + num(info.get("crit_bonus"), 0.0), 0.0, 0.9)
	var crit := randf() < crit_chance
	var mm := damage_mult(actor, target, info, crit)
	dmg *= float(mm["mult"])
	return {"amount": maxi(1, int(round(dmg))), "crit": crit, "weak": mm["weak"], "resist": mm["resist"], "stab": mm["stab"], "first": mm["first"], "defended": bool(target.get("defend", false))}


static func heal_amount(actor: Dictionary, target: Dictionary, info: Dictionary) -> int:
	var v := stat(actor, "mag") * num(info.get("power"), 1.0) * 2.2 + float(target["stats"]["hp"]) * 0.08
	return maxi(1, int(round(v * randf_range(0.95, 1.05))))


static func item_damage(user: Dictionary, target: Dictionary, dmg: Dictionary) -> int:
	var magical: bool = dmg.get("type") == "magical"
	var p := num(dmg.get("power"), 1.0)
	var dfn := stat(target, "res") if magical else stat(target, "def")
	var base := p if p > 10.0 else maxf(stat(user, "mag" if magical else "atk"), 12.0) * p * 4.0
	var v := base * (100.0 / (100.0 + dfn)) * randf_range(0.9, 1.1)
	var el = dmg.get("element")
	if el is String and target["weak"].has(el):
		v *= WEAK_MULT
	elif el is String and target["resist"].has(el):
		v *= RESIST_MULT
	if target.get("guard", false):
		v *= 0.5
	return maxi(1, int(round(v)))


static func apply_hp(u: Dictionary, delta: float) -> int:
	var before := int(u["hp"])
	u["hp"] = clampi(int(round(float(u["hp"]) + delta)), 0, int(u["stats"]["hp"]))
	if u["hp"] <= 0:
		u["alive"] = false
	return int(u["hp"]) - before


static func restore(u: Dictionary, key: String, delta: float) -> int:
	var before := int(u[key])
	u[key] = clampi(int(round(float(u[key]) + delta)), 0, int(u["stats"][key]))
	return int(u[key]) - before


static func start_turn(u: Dictionary) -> Dictionary:
	var ev := {"hp": 0, "mp": 0, "sp": 0, "dot": 0, "stunned": false, "expired": []}
	u["guard"] = false
	var hp_gain := float(u["regen"]["hp"])
	var mp_gain := float(u["regen"]["mp"])
	var sp_gain := float(u["regen"]["sp"])
	for r in u["regens"]:
		if r["stat"] == "mp":
			mp_gain += float(r["amount"])
		elif r["stat"] == "sp":
			sp_gain += float(r["amount"])
		else:
			hp_gain += float(r["amount"])
		r["turns"] = int(r["turns"]) - 1
	u["regens"] = u["regens"].filter(func(r): return r["turns"] > 0)
	var dot := 0
	for d in u["dots"]:
		dot += int(d["amount"])
		d["turns"] = int(d["turns"]) - 1
	u["dots"] = u["dots"].filter(func(d): return d["turns"] > 0)
	if u["alive"]:
		ev["hp"] = restore(u, "hp", hp_gain)
	ev["mp"] = restore(u, "mp", mp_gain)
	ev["sp"] = restore(u, "sp", sp_gain)
	if dot > 0:
		ev["dot"] = -apply_hp(u, -float(mini(dot, int(u["hp"]) - (1 if u.get("boss", false) else 0))))
		if u["hp"] <= 0:
			u["alive"] = false
	for b in u["buffs"]:
		b["turns"] = int(b["turns"]) - 1
	ev["expired"] = u["buffs"].filter(func(b): return b["turns"] <= 0)
	u["buffs"] = u["buffs"].filter(func(b): return b["turns"] > 0)
	if u["taunt"] > 0:
		u["taunt"] = int(u["taunt"]) - 1
	if u["stun"] > 0 and u["alive"]:
		u["stun"] = int(u["stun"]) - 1
		ev["stunned"] = true
	return ev


static func effect_recipients(actor: Dictionary, info: Dictionary, targets: Array, kind: String) -> Array:
	var offensive: bool = info.get("target") == "enemy" or info.get("target") == "allEnemies"
	var friendly: bool = kind in ["buff", "regen", "cleanse", "taunt", "shield"]
	if kind == "taunt":
		return [actor]
	if friendly:
		return [actor] if offensive else targets.filter(func(t): return t["alive"])
	return targets.filter(func(t): return t["alive"]) if offensive else []


static func apply_effects(actor: Dictionary, info: Dictionary, targets: Array) -> Array:
	var out := []
	for eff in info.get("effects", []):
		if not eff is Dictionary:
			continue
		var kind := str(eff.get("kind", ""))
		var recipients := effect_recipients(actor, info, targets, kind)
		var chance := norm_chance(eff.get("chance"))
		for t in recipients:
			var c := chance
			if t.get("defend", false) and kind in ["debuff", "dot", "stun"]:
				c *= 0.5
			if randf() > c:
				continue
			if kind == "buff" or kind == "shield":
				var st := str(eff.get("stat", "def" if kind == "shield" else "atk"))
				add_buff(t, st, absf(norm_pct(eff.get("pct"), 0.2)), eff.get("turns", 3))
				out.append({"unit": t, "kind": "buff", "stat": st})
			elif kind == "debuff":
				var st2 := str(eff.get("stat", "def"))
				add_buff(t, st2, -absf(norm_pct(eff.get("pct"), 0.2)), eff.get("turns", 3))
				out.append({"unit": t, "kind": "debuff", "stat": st2})
			elif kind == "regen":
				var rs: String = eff.get("stat") if (eff.get("stat") == "mp" or eff.get("stat") == "sp") else "hp"
				var amount := maxi(1, int(round(float(t["stats"][rs]) * absf(norm_pct(eff.get("pct"), 0.08)) / 100.0)))
				t["regens"].append({"stat": rs, "amount": amount, "turns": maxi(1, int(num(eff.get("turns"), 3.0)))})
				out.append({"unit": t, "kind": "regen", "stat": rs})
			elif kind == "dot":
				var pct := absf(norm_pct(eff.get("pct"), 0.06)) / 100.0
				var caster_stat := maxf(stat(actor, "mag"), stat(actor, "atk"))
				var amt := maxi(1, int(round(minf(float(t["stats"]["hp"]) * pct, caster_stat * 1.6 + float(t["stats"]["hp"]) * 0.02))))
				t["dots"].append({"amount": amt, "turns": maxi(1, int(num(eff.get("turns"), 3.0)))})
				out.append({"unit": t, "kind": "dot"})
			elif kind == "stun":
				if t.get("boss", false) and randf() < 0.6:
					out.append({"unit": t, "kind": "resist_stun"})
					continue
				t["stun"] = maxi(int(t["stun"]), maxi(1, int(num(eff.get("turns"), 1.0))))
				if bool(t.get("acted", true)):
					t["stun_fresh"] = true
				out.append({"unit": t, "kind": "stun"})
			elif kind == "taunt":
				t["taunt"] = maxi(int(t["taunt"]), maxi(1, int(num(eff.get("turns"), 2.0))))
				out.append({"unit": t, "kind": "taunt"})
			elif kind == "cleanse":
				cleanse(t)
				out.append({"unit": t, "kind": "cleanse"})
	return out


static func cleanse(u: Dictionary) -> void:
	u["buffs"] = u["buffs"].filter(func(b): return b["pct"] > 0)
	u["dots"] = []
	u["stun"] = 0


static func alive(list: Array) -> Array:
	return list.filter(func(u): return u["alive"])


static func speed_of(u: Dictionary) -> float:
	return maxf(1.0, stat(u, "spd"))


static func init_times(units: Array) -> void:
	for u in units:
		u["next"] = (100.0 / speed_of(u)) * randf_range(0.35, 1.0)


static func next_actor(units: Array) -> Dictionary:
	var best: Dictionary = {}
	for u in units:
		if u["alive"] and (best.is_empty() or u["next"] < best["next"]):
			best = u
	return best


static func advance(u: Dictionary) -> void:
	u["next"] = float(u["next"]) + (100.0 / speed_of(u)) * randf_range(0.92, 1.08)


static func predict(units: Array, n: int) -> Array:
	var sim := []
	for u in units:
		if u["alive"]:
			sim.append({"u": u, "t": float(u["next"])})
	var out := []
	if sim.is_empty():
		return out
	for i in n:
		var best: Dictionary = sim[0]
		for j in range(1, sim.size()):
			if sim[j]["t"] < best["t"]:
				best = sim[j]
		out.append(best["u"])
		best["t"] += 100.0 / speed_of(best["u"])
	return out


static func flee_chance(allies: Array, enemies: Array) -> float:
	var avg := func(l: Array) -> float:
		var a := alive(l)
		if a.is_empty():
			return 1.0
		var s := 0.0
		for u in a:
			s += speed_of(u)
		return s / float(a.size())
	var ratio: float = avg.call(allies) / maxf(1.0, avg.call(enemies))
	return clampf(0.3 + (ratio - 1.0) * 0.6 + 0.15, 0.1, 0.95)


static func _pick(arr: Array) -> Variant:
	return arr[randi() % arr.size()]


static func pick_target(list: Array, mode: String) -> Dictionary:
	var al := alive(list)
	if al.is_empty():
		return {}
	var taunters := al.filter(func(u): return u["taunt"] > 0)
	if not taunters.is_empty() and randf() < 0.8:
		return _pick(taunters)
	if mode == "weakest" and randf() < 0.65:
		var s := al.duplicate()
		s.sort_custom(func(a, b): return float(a["hp"]) / float(a["stats"]["hp"]) < float(b["hp"]) / float(b["stats"]["hp"]))
		return s[0]
	if mode == "lowres" and randf() < 0.6:
		var s2 := al.duplicate()
		s2.sort_custom(func(a, b): return stat(a, "res") < stat(b, "res"))
		return s2[0]
	return _pick(al)


static func targets_for(actor: Dictionary, info: Dictionary, friends: Array, foes: Array, mode: String) -> Array:
	var t := str(info.get("target", "enemy"))
	if t == "self":
		return [actor]
	if t == "allAllies":
		return alive(friends)
	if t == "allEnemies":
		return alive(foes)
	if t == "ally":
		var hurt := alive(friends)
		hurt.sort_custom(func(a, b): return float(a["hp"]) / float(a["stats"]["hp"]) < float(b["hp"]) / float(b["stats"]["hp"]))
		if info.get("type") == "heal":
			return [hurt[0]] if not hurt.is_empty() else [actor]
		var pool := alive(friends)
		return [_pick(pool)] if not pool.is_empty() else [actor]
	var one := pick_target(foes, mode)
	return [one] if not one.is_empty() else []


static func choose_action(actor: Dictionary, friends: Array, foes: Array) -> Dictionary:
	var options := []
	for s in actor["skills"]:
		var i := skill_info(actor, str(s["id"]), int(s.get("level", 1)))
		if not i.is_empty() and can_pay(actor, i):
			options.append(i)
	var ai := str(actor.get("ai", "aggressive"))
	if ai == "":
		ai = "aggressive"
	var hurt_friends := alive(friends).filter(func(u): return float(u["hp"]) / float(u["stats"]["hp"]) < 0.5)
	var heals := options.filter(func(i): return i["type"] == "heal")
	var buffs := options.filter(func(i): return i["type"] == "buff")
	var debuffs := options.filter(func(i): return i["type"] == "debuff")
	var attacks := options.filter(func(i): return i["type"] == "physical" or i["type"] == "magical")
	var choice: Dictionary = {}
	var mode := "random"
	var no_buffs := func() -> bool:
		for b in actor["buffs"]:
			if b["pct"] > 0:
				return false
		return true
	if not heals.is_empty() and not hurt_friends.is_empty() and (ai == "support" or randf() < 0.5):
		choice = _pick(heals)
	if choice.is_empty() and ai == "support":
		if not buffs.is_empty() and randf() < 0.45:
			choice = _pick(buffs)
		elif not debuffs.is_empty() and randf() < 0.4:
			choice = _pick(debuffs)
	if choice.is_empty() and ai == "tank":
		if not buffs.is_empty() and no_buffs.call() and randf() < 0.5:
			choice = _pick(buffs)
		mode = "random"
	if choice.is_empty() and ai == "caster":
		var mag := attacks.filter(func(i): return i["type"] == "magical")
		if not mag.is_empty() and randf() < 0.8:
			choice = _pick(mag)
		elif not debuffs.is_empty() and randf() < 0.3:
			choice = _pick(debuffs)
		mode = "lowres"
	if choice.is_empty() and ai == "aggressive":
		if not attacks.is_empty() and randf() < 0.6:
			var sorted := attacks.duplicate()
			sorted.sort_custom(func(a, b): return float(a["power"]) * (1.3 if a["target"] == "allEnemies" else 1.0) > float(b["power"]) * (1.3 if b["target"] == "allEnemies" else 1.0))
			choice = sorted[0]
		elif not buffs.is_empty() and no_buffs.call() and randf() < 0.25:
			choice = _pick(buffs)
		mode = "weakest"
	if choice.is_empty() and ai == "random" and not options.is_empty() and randf() < 0.5:
		choice = _pick(options)
	if choice.is_empty() and actor.get("boss", false) and not options.is_empty() and randf() < 0.65:
		choice = _pick(attacks if not attacks.is_empty() else options)
	if choice.is_empty() and not options.is_empty() and randf() < 0.3:
		choice = _pick(attacks if not attacks.is_empty() else options)
	if not choice.is_empty() and choice["type"] == "heal" and hurt_friends.is_empty() and choice["target"] != "self":
		choice = {}
	if choice.is_empty():
		choice = basic_attack(actor)
	var targets := targets_for(actor, choice, friends, foes, mode)
	return {"kind": "attack" if choice.get("basic", false) else "skill", "info": choice, "targets": targets}


static func check_phase(u: Dictionary) -> Dictionary:
	var phases: Array = u.get("phases", [])
	var pi := int(u.get("phase_index", 0))
	if phases.is_empty() or pi >= phases.size() or not u["alive"]:
		return {}
	var ph: Dictionary = phases[pi]
	if float(u["hp"]) / float(u["stats"]["hp"]) <= num(ph.get("hpBelow"), 0.5):
		u["phase_index"] = pi + 1
		for sid in ph.get("addSkills", []):
			var has_it := false
			for s in u["skills"]:
				if s["id"] == sid:
					has_it = true
			if Db.skills.has(str(sid)) and not has_it:
				u["skills"].append({"id": str(sid), "level": 1 + mini(4, int(floor(float(u["level"]) / 12.0)))})
		for b in ph.get("buff", []):
			if b is Dictionary:
				add_buff(u, str(b.get("stat", "atk")), norm_pct(b.get("pct"), 0.2), num(b.get("turns"), 99.0))
		if ph.has("heal"):
			apply_hp(u, float(u["stats"]["hp"]) * absf(norm_pct(ph["heal"], 0.0)) / 100.0)
		return ph
	return {}


static var _inv_api := -1


static func _has_battle_items_api() -> bool:
	if _inv_api < 0:
		_inv_api = 0
		var scr: Script = load("res://scripts/systems/Inventory.gd")
		if scr:
			for m in scr.get_script_method_list():
				if str(m.get("name", "")) == "battle_items":
					_inv_api = 1
					break
	return _inv_api == 1


static func item_list() -> Array:
	var rows := []
	var used_api := false
	if _has_battle_items_api():
		var scr: Script = load("res://scripts/systems/Inventory.gd")
		var got = scr.call("battle_items")
		if got is Array:
			used_api = true
			for r in got:
				var id := ""
				if r is Dictionary:
					id = str(r.get("id", ""))
				elif r is String:
					id = r
				var it: Dictionary = Db.items.get(id, {})
				if id == "" or it.is_empty() or not _battle_usable(it):
					continue
				rows.append({"id": id, "count": Inventory.count(id), "item": it})
	if not used_api:
		rows = Inventory.list(func(it, _id): return _battle_usable(it))
	return rows.filter(func(r): return int(r["count"]) > 0)


static func _battle_usable(it: Dictionary) -> bool:
	return it.get("kind") == "consumable" and (it.get("use") == "battle" or it.get("use") == "both")


static func new_bonus() -> Dictionary:
	return {"gold": 0.0, "xp": 0.0, "skill_pts": 0, "stat_pts": 0}


static func apply_item(user: Dictionary, item: Dictionary, targets: Array, bonus: Dictionary = {}) -> Array:
	var eff: Dictionary = item.get("effect", {}) if item.get("effect") is Dictionary else {}
	var results := []
	for t in targets:
		var r := {"unit": t, "hp": 0, "mp": 0, "sp": 0, "dmg": 0, "revived": false, "buffs": [], "debuffs": [], "cleansed": false, "regen": false}
		if eff.get("revive") and not t["alive"]:
			var rv = eff["revive"]
			var pct := 0.3
			if rv is int or rv is float:
				pct = float(rv) if float(rv) <= 1.0 else float(rv) / 100.0
			t["alive"] = true
			t["hp"] = 0
			r["hp"] += apply_hp(t, maxf(1.0, float(t["stats"]["hp"]) * pct))
			r["revived"] = true
		if t["alive"] and t["side"] == user["side"]:
			if eff.has("heal"):
				r["hp"] += apply_hp(t, num(eff["heal"], 0.0))
			if eff.has("healPct"):
				r["hp"] += apply_hp(t, float(t["stats"]["hp"]) * absf(norm_pct(eff["healPct"], 0.0)) / 100.0)
			if eff.has("mp"):
				r["mp"] += restore(t, "mp", num(eff["mp"], 0.0))
			if eff.has("mpPct"):
				r["mp"] += restore(t, "mp", float(t["stats"]["mp"]) * absf(norm_pct(eff["mpPct"], 0.0)) / 100.0)
			if eff.has("sp"):
				r["sp"] += restore(t, "sp", num(eff["sp"], 0.0))
			if eff.has("spPct"):
				r["sp"] += restore(t, "sp", float(t["stats"]["sp"]) * absf(norm_pct(eff["spPct"], 0.0)) / 100.0)
			if eff.get("regen") is Dictionary:
				var turns := maxi(1, int(num(eff["regen"].get("turns"), 3.0)))
				for k in ["hp", "mp", "sp"]:
					if eff["regen"].get(k):
						var v := num(eff["regen"][k], 0.0)
						var amount := maxi(1, int(round(float(t["stats"][k]) * v))) if v <= 1.0 else int(round(v))
						t["regens"].append({"stat": k, "amount": amount, "turns": turns})
						r["regen"] = true
			for b in eff.get("buff", []):
				if b is Dictionary:
					add_buff(t, str(b.get("stat", "atk")), absf(norm_pct(b.get("pct"), 0.2)), b.get("turns", 3))
					r["buffs"].append(str(b.get("stat", "atk")))
			if eff.get("cleanse"):
				cleanse(t)
				r["cleansed"] = true
		if t["alive"] and t["side"] != user["side"]:
			if eff.get("damage") is Dictionary:
				r["dmg"] = item_damage(user, t, eff["damage"])
				apply_hp(t, -float(r["dmg"]))
				var el = eff["damage"].get("element")
				if el is String and el != "none":
					t["revealed"][el] = true
			for b in eff.get("debuff", []):
				if b is Dictionary:
					add_buff(t, str(b.get("stat", "def")), -absf(norm_pct(b.get("pct"), 0.2)), b.get("turns", 3))
					r["debuffs"].append(str(b.get("stat", "def")))
		results.append(r)
	if eff.get("bonus") is Dictionary and not bonus.is_empty():
		var bo: Dictionary = eff["bonus"]
		if bo.has("gold"):
			bonus["gold"] = float(bonus["gold"]) + norm_pct(bo["gold"], 0.0) / 100.0
		if bo.has("xp"):
			bonus["xp"] = float(bonus["xp"]) + norm_pct(bo["xp"], 0.0) / 100.0
		if bo.has("skillPts"):
			bonus["skill_pts"] = int(bonus["skill_pts"]) + int(round(num(bo["skillPts"], 0.0)))
		if bo.has("statPts"):
			bonus["stat_pts"] = int(bonus["stat_pts"]) + int(round(num(bo["statPts"], 0.0)))
	return results


static func item_target_mode(item: Dictionary) -> String:
	var t := str(item.get("target", "ally"))
	var eff: Dictionary = item.get("effect", {}) if item.get("effect") is Dictionary else {}
	if t == "party" or t == "allAllies":
		return "allAllies"
	if t == "self":
		return "none" if eff.has("bonus") else "self"
	if t == "allEnemies":
		return "allEnemies"
	if t == "enemy":
		return "enemy"
	return "ally"


static func rewards(enemies: Array, bonus: Dictionary = {}) -> Dictionary:
	var b := new_bonus()
	b.merge(bonus, true)
	var xp := 0.0
	var gold := 0.0
	var drops := {}
	var lv := party_level()
	for u in enemies:
		var d: Dictionary = u.get("def", {}) if u.get("def") is Dictionary else {}
		xp += num(d.get("xp"), 5.0) * xp_scale(int(u.get("level", 1)), lv)
		gold += num(d.get("gold"), 3.0)
		for dr in d.get("drops", []):
			if dr is Dictionary and dr.get("item") is String and randf() < norm_chance(dr.get("chance")):
				drops[dr["item"]] = int(drops.get(dr["item"], 0)) + 1
	return {
		"base_xp": int(xp),
		"base_gold": int(gold),
		"xp": int(round(xp * (1.0 + float(b["xp"])))),
		"gold": int(round(gold * (1.0 + float(b["gold"])))),
		"drops": drops,
		"xp_bonus": float(b["xp"]),
		"skill_pts": int(b["skill_pts"]),
		"stat_pts": int(b["stat_pts"]),
	}


static func resolve_hit(actor: Dictionary, info: Dictionary, target: Dictionary) -> Dictionary:
	if info.get("type") == "heal":
		if not target["alive"]:
			return {"unit": target, "kind": "none"}
		var amt := apply_hp(target, heal_amount(actor, target, info))
		return {"unit": target, "kind": "heal", "amount": amt}
	if not target["alive"]:
		return {"unit": target, "kind": "none"}
	var r := calc_damage(actor, target, info)
	apply_hp(target, -float(r["amount"]))
	target["dmg_round"] = int(target.get("dmg_round", 0)) + int(r["amount"])
	if actor.get("side") == "ally" and not bool(info.get("spends_fulgor", false)):
		add_fulgor(actor, 6 + (4 if r["crit"] else 0) + (3 if r["weak"] else 0))
	if target.get("side") == "ally":
		add_fulgor(target, 4 + int(round(20.0 * float(r["amount"]) / maxf(1.0, float(target["stats"]["hp"])))))
	var el := str(info.get("element", "none"))
	if el != "none" and el != "poison" and (r["weak"] or r["resist"]):
		target["revealed"][el] = true
	r["unit"] = target
	r["kind"] = "damage"
	r["killed"] = not target["alive"]
	return r


static func perform(actor: Dictionary, info: Dictionary, targets: Array) -> Dictionary:
	if not info.get("basic", false):
		pay(actor, info)
	var hits := []
	if info.get("type") in ["physical", "magical", "heal"]:
		for h in int(info.get("hits", 1)):
			for t in targets:
				var r := resolve_hit(actor, info, t)
				if r["kind"] != "none":
					hits.append(r)
	var effects := apply_effects(actor, info, targets)
	return {"hits": hits, "effects": effects}


static func sync_members(allies: Array, revive_downed: bool = false) -> void:
	for u in allies:
		var m = u.get("member")
		if not m is Dictionary or m.is_empty():
			continue
		m["hp"] = maxi(1 if revive_downed else 0, int(u["hp"]))
		m["mp"] = int(u["mp"])
		m["sp"] = int(u["sp"])
		Party.clamp_vitals(m)


static func apply_victory(allies: Array, enemies: Array, bonus: Dictionary = {}, boss: bool = false) -> Dictionary:
	var rw := rewards(enemies, bonus)
	Game.add_gold(int(rw["gold"]))
	for id in rw["drops"]:
		Inventory.add(str(id), int(rw["drops"][id]))
	sync_members(allies, true)
	var rows := []
	for u in allies:
		var m = u.get("member")
		if not m is Dictionary or m.is_empty():
			continue
		var start_level := int(m.get("level", 1))
		var start_xp := int(m.get("xp", 0))
		var mxp := member_xp(enemies, start_level, float(rw.get("xp_bonus", 0.0)))
		var share: int = mxp if u["alive"] else int(floor(float(mxp) / 2.0))
		var events := Stats.gain_xp(m, share)
		if int(rw["skill_pts"]) > 0:
			m["skillPoints"] = int(m.get("skillPoints", 0)) + int(rw["skill_pts"])
		if int(rw["stat_pts"]) > 0:
			m["statPoints"] = int(m.get("statPoints", 0)) + int(rw["stat_pts"])
		rows.append({"unit": u, "member": m, "start_level": start_level, "start_xp": start_xp, "end_level": int(m["level"]), "gain": share, "events": events})
	var st: Dictionary = Game.state
	if st.get("stats") is Dictionary:
		st["stats"]["battles"] = int(st["stats"].get("battles", 0)) + 1
	for u in enemies:
		Quests.notify({"type": "kill", "enemy": u["id"]})
		if u.get("boss", false) or boss:
			Quests.notify({"type": "boss", "enemy": u["id"]})
	Game.party_changed.emit()
	return {"rewards": rw, "rows": rows}


static func party_level() -> float:
	var act := Party.active()
	if act.is_empty():
		return 1.0
	var t := 0.0
	for m in act:
		t += num(m.get("level"), 1.0)
	return t / float(act.size())


static func xp_scale(enemy_level: int, member_level: float) -> float:
	return clampf(1.0 + (float(enemy_level) - member_level) * 0.1, 0.5, 1.5)


static func member_xp(enemies: Array, level: int, xp_bonus: float = 0.0) -> int:
	var t := 0.0
	for u in enemies:
		var d: Dictionary = u.get("def", {}) if u.get("def") is Dictionary else {}
		t += num(d.get("xp"), 5.0) * xp_scale(int(u.get("level", 1)), float(level))
	return int(round(t * (1.0 + xp_bonus)))


static func begin_round(units: Array) -> void:
	for u in units:
		u["acted"] = not u["alive"]
		u["dmg_round"] = 0
		u["defend"] = false
		u["stun_fresh"] = false


static func end_round(u: Dictionary) -> Dictionary:
	var ev := {"hp": 0, "mp": 0, "sp": 0, "dot": 0, "expired": []}
	u["guard"] = false
	u["defend"] = false
	var hp_gain := float(u["regen"]["hp"])
	var mp_gain := float(u["regen"]["mp"])
	var sp_gain := float(u["regen"]["sp"])
	for r in u["regens"]:
		if r["stat"] == "mp":
			mp_gain += float(r["amount"])
		elif r["stat"] == "sp":
			sp_gain += float(r["amount"])
		else:
			hp_gain += float(r["amount"])
		r["turns"] = int(r["turns"]) - 1
	u["regens"] = u["regens"].filter(func(r): return r["turns"] > 0)
	var dot := 0
	for d in u["dots"]:
		dot += int(d["amount"])
		d["turns"] = int(d["turns"]) - 1
	u["dots"] = u["dots"].filter(func(d): return d["turns"] > 0)
	if not u["alive"]:
		return ev
	ev["hp"] = restore(u, "hp", hp_gain)
	ev["mp"] = restore(u, "mp", mp_gain)
	ev["sp"] = restore(u, "sp", sp_gain)
	if dot > 0:
		ev["dot"] = -apply_hp(u, -float(mini(dot, int(u["hp"]) - (1 if u.get("boss", false) else 0))))
	for b in u["buffs"]:
		b["turns"] = int(b["turns"]) - 1
	ev["expired"] = u["buffs"].filter(func(b): return b["turns"] <= 0)
	u["buffs"] = u["buffs"].filter(func(b): return b["turns"] > 0)
	if u["taunt"] > 0:
		u["taunt"] = int(u["taunt"]) - 1
	if u["stun"] > 0 and not bool(u.get("stun_fresh", false)):
		u["stun"] = int(u["stun"]) - 1
	u["stun_fresh"] = false
	return ev


static func action_priority(act: Dictionary) -> float:
	var kind := str(act.get("kind", ""))
	if kind in ["item", "swap", "flee"]:
		return PRI_ITEM
	if kind == "combo":
		return PRI_COMBO
	if kind == "guard":
		return PRI_GUARD
	var info: Dictionary = act.get("info", {})
	if bool(info.get("charged", false)):
		return PRI_CHARGED
	return float(int(num(info.get("priority"), 0.0)))


static func order_actions(entries: Array) -> Array:
	for e in entries:
		e["pri"] = action_priority(e)
		var u: Dictionary = e["actor"]
		e["spd"] = speed_of(u) / float(1 + int(e.get("slot", 0)))
		e["rnd"] = randf()
	var out := entries.duplicate()
	out.sort_custom(func(a, b):
		if not is_equal_approx(float(a["pri"]), float(b["pri"])):
			return float(a["pri"]) > float(b["pri"])
		if not is_equal_approx(float(a["spd"]), float(b["spd"])):
			return float(a["spd"]) > float(b["spd"])
		return float(a["rnd"]) < float(b["rnd"]))
	return out


static func retarget(actor: Dictionary, act: Dictionary, friends: Array, foes: Array) -> Array:
	var info: Dictionary = act.get("info", {})
	var kind := str(act.get("kind", ""))
	var targets: Array = act.get("targets", [])
	var mode := str(info.get("target", "enemy"))
	if kind == "item":
		var it: Dictionary = Db.items.get(str(act.get("item_id", "")), {})
		mode = item_target_mode(it)
		var eff: Dictionary = it.get("effect", {}) if it.get("effect") is Dictionary else {}
		if eff.has("revive"):
			return targets
		if mode == "allAllies":
			return alive(friends)
		if mode == "allEnemies":
			return alive(foes)
		if mode == "self" or mode == "none":
			return [actor]
	if mode == "self":
		return [actor]
	if mode == "allAllies":
		return alive(friends)
	if mode == "allEnemies":
		return alive(foes)
	var live := targets.filter(func(t): return t["alive"])
	if mode == "enemy" and kind != "item":
		var taunters := alive(foes).filter(func(u): return int(u["taunt"]) > 0)
		if not taunters.is_empty() and (live.is_empty() or not taunters.has(live[0])) and randf() < 0.8:
			return [_pick(taunters)]
	if not live.is_empty():
		return live
	if mode == "ally":
		var hurt := alive(friends)
		hurt.sort_custom(func(a, b): return float(a["hp"]) / float(a["stats"]["hp"]) < float(b["hp"]) / float(b["stats"]["hp"]))
		return [hurt[0]] if not hurt.is_empty() else []
	var one := pick_target(foes, "random")
	return [one] if not one.is_empty() else []


static func enemy_actions(u: Dictionary, friends: Array, foes: Array) -> Array:
	var out := []
	if not u["alive"] or int(u["stun"]) > 0:
		return out
	var n := actions_for(u)
	var charged_used := false
	for i in n:
		var act := choose_action(u, friends, foes)
		var tries := 0
		while bool(act["info"].get("charged", false)) and charged_used and tries < 4:
			act = choose_action(u, friends, foes)
			tries += 1
		if bool(act["info"].get("charged", false)):
			if charged_used:
				act = {"kind": "attack", "info": basic_attack(u), "targets": targets_for(u, basic_attack(u), friends, foes, "random")}
			charged_used = true
		act["actor"] = u
		act["slot"] = i
		out.append(act)
	return out


static func charge_broken(u: Dictionary) -> bool:
	if int(u.get("stun", 0)) > 0:
		return true
	return float(u.get("dmg_round", 0)) >= float(u["stats"]["hp"]) * CHARGE_BREAK


static func add_fulgor(u: Dictionary, n: int) -> void:
	if u.get("side") != "ally" or not u.get("alive", false):
		return
	u["fulgor"] = clampi(int(u.get("fulgor", 0)) + n, 0, FULGOR_MAX)


static func fulgor_full(u: Dictionary) -> bool:
	return int(u.get("fulgor", 0)) >= FULGOR_MAX


static func ultimate_id(member_id: String) -> String:
	for sid in Db.skills:
		var sk: Dictionary = Db.skills[sid]
		if str(sk.get("ultimate_of", "")) == member_id:
			var fl = sk.get("unlock_flag")
			if fl is String and fl != "" and Game.get_flag(fl) == false:
				return ""
			return str(sid)
	return ""


static func ultimate_info(u: Dictionary) -> Dictionary:
	var sid := ultimate_id(str(u.get("member_id", "")))
	if sid == "":
		return {}
	var lvl := 1
	for s in u.get("skills", []):
		if str(s["id"]) == sid:
			lvl = int(s.get("level", 1))
	var info := skill_info(u, sid, lvl)
	if info.is_empty():
		return {}
	info["power"] = float(info["power"]) * 1.25
	info["cost"] = {"mp": 0, "sp": 0}
	info["ultimate"] = true
	info["spends_fulgor"] = true
	return info


static func combo_unlocked(c: Dictionary) -> bool:
	var fl = c.get("unlock_flag")
	if fl is String and fl != "":
		return Game.get_flag(fl) != false
	return true


static func combo_member_ids(c: Dictionary) -> Array:
	var out := []
	for m in c.get("members", []):
		var id := str(m)
		if id == "hero":
			id = str(Game.state.get("hero", "aren")) if not Game.state.is_empty() else "aren"
		out.append(id)
	return out


static func combo_units(c: Dictionary, allies: Array) -> Array:
	var out := []
	for id in combo_member_ids(c):
		var found: Dictionary = {}
		for a in allies:
			if str(a.get("member_id", "")) == id:
				found = a
		if found.is_empty():
			return []
		out.append(found)
	return out


static func combos_available(allies: Array, reserved: Dictionary = {}) -> Array:
	var out := []
	var ids := Db.combos.keys()
	ids.sort()
	for cid in ids:
		var c: Dictionary = Db.combos[cid]
		if not combo_unlocked(c):
			continue
		var units := combo_units(c, allies)
		if units.is_empty():
			continue
		var ok := true
		for u in units:
			if not u["alive"] or not fulgor_full(u) or int(u["stun"]) > 0 or reserved.has(int(u["uid"])):
				ok = false
		if ok:
			out.append({"id": str(cid), "def": c, "units": units})
	return out


static func combo_info(cid: String, units: Array) -> Dictionary:
	var c: Dictionary = Db.combos.get(cid, {})
	if c.is_empty() or units.is_empty():
		return {}
	var typ := str(c.get("type", "physical"))
	var off := 0.0
	for u in units:
		off += maxf(stat(u, "atk"), stat(u, "mag"))
	off = off / float(units.size()) * (1.0 + 0.25 * float(units.size() - 1))
	return {
		"id": cid,
		"basic": false,
		"combo": true,
		"spends_fulgor": true,
		"name": I18n.tr_obj(c.get("name", cid)),
		"desc": I18n.tr_obj(c.get("desc", "")),
		"type": typ,
		"target": str(c.get("target", "enemy")),
		"power": num(c.get("power"), 2.0),
		"hits": maxi(1, int(num(c.get("hits"), 1.0))),
		"anim": str(c.get("anim", "slash")),
		"element": str(c.get("element", "none")),
		"effects": c.get("effects", []) if c.get("effects") is Array else [],
		"cost": {"mp": 0, "sp": 0},
		"level": 1,
		"priority": int(num(c.get("priority"), 0.0)),
		"charged": false,
		"crit_bonus": num(c.get("crit_bonus"), 0.0),
		"off_override": off,
	}


static func combo_names(c: Dictionary) -> String:
	var parts := []
	for id in combo_member_ids(c):
		parts.append(Db.char_name(id))
	return "+".join(parts)
