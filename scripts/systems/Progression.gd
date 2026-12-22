class_name Progression
extends RefCounted

const DIFFS := ["easy", "normal", "hero"]
const MAX_EQUIP := 6
const AP_PER_POINT := 40
const JOIN_AP_PER_LEVEL := 30
const BRANCH_LEVELS := [3, 5]
const RESPEC_PER_LEVEL := 25
const EARLY_REGIONS := ["vila_aurora", "trilha_vagalumes", "bosque_sussurrante"]
const DIFF := {
	"easy": {"hp_early": 1.0, "hp_late": 1.0, "dmg_early": 1.0, "dmg_late": 1.0, "boss_hp": 1.0, "boss_dmg": 1.0, "heal_drop": 1.0, "smart": false, "full_heal": true, "retry_heal": true},
	"normal": {"hp_early": 1.5, "hp_late": 4.0, "dmg_early": 1.8, "dmg_late": 1.4, "boss_hp": 2.0, "boss_dmg": 1.0, "heal_drop": 1.0, "smart": false, "full_heal": false, "retry_heal": false},
	"hero": {"hp_early": 1.5, "hp_late": 4.0, "dmg_early": 2.16, "dmg_late": 1.68, "boss_hp": 2.0, "boss_dmg": 1.2, "heal_drop": 0.5, "smart": true, "full_heal": false, "retry_heal": false},
}
const BOSS_DMG_EARLY := 1.25
const OPEN_REGIONS := ["costa_leste", "gruta_farol", "vale_fundo", "pedreira_funda", "ermo_ambar", "torre_ventos"]
const FRAG_HP := 0.15
const FRAG_DMG := 0.08
const FRAG_BOSS_HP := 0.1
const FRAG_BOSS_DMG := 0.05
const FRAG_LV := 2
const BONUS_BATTLES := 5
const STAT_BONUS_AP := 60

static var _enemy_region: Dictionary = {}
static var _region_built := false


static func num(v: Variant, d: float = 0.0) -> float:
	return Stats.num(v, d)


static func _st() -> Dictionary:
	return Game.state


static func difficulty() -> String:
	var st := _st()
	if st.is_empty():
		return "normal"
	var d := str(st.get("difficulty", "normal"))
	return d if DIFFS.has(d) else "normal"


static func set_difficulty(d: String) -> void:
	var st := _st()
	if st.is_empty() or not DIFFS.has(d):
		return
	st["difficulty"] = d


static func diff_value(key: String) -> Variant:
	return (DIFF[difficulty()] as Dictionary).get(key)


static func diff_name(d: String = "") -> String:
	var k := d if d != "" else difficulty()
	return I18n.t("diff_" + k)


static func _build_regions() -> void:
	if _region_built and not _enemy_region.is_empty():
		return
	_region_built = true
	_enemy_region = {}
	for region in Db.encounters:
		var groups = Db.encounters[region]
		if not groups is Array:
			continue
		for g in groups:
			if g is Dictionary and g.get("enemies") is Array:
				for e in g["enemies"]:
					if not _enemy_region.has(str(e)):
						_enemy_region[str(e)] = str(region)


static func enemy_region(enemy_id: String) -> String:
	_build_regions()
	var e: Dictionary = Db.enemies.get(enemy_id, {})
	if e.get("area") is String and str(e["area"]) != "":
		return str(e["area"])
	return str(_enemy_region.get(enemy_id, ""))


static func is_early(enemy_id: String) -> bool:
	var r := enemy_region(enemy_id)
	if r != "":
		return EARLY_REGIONS.has(r)
	var e: Dictionary = Db.enemies.get(enemy_id, {})
	return int(num(e.get("level"), 1.0)) < 8


static func open_steps(enemy_id: String) -> int:
	if Game.state.is_empty() or not OPEN_REGIONS.has(enemy_region(enemy_id)):
		return 0
	return Story.fragments()


static func open_level_bonus(enemy_id: String) -> int:
	return open_steps(enemy_id) * FRAG_LV


static func enemy_hp_mult(enemy_id: String) -> float:
	var e: Dictionary = Db.enemies.get(enemy_id, {})
	var m := float(diff_value("hp_early" if is_early(enemy_id) else "hp_late"))
	if bool(e.get("boss", false)):
		m = float(diff_value("boss_hp"))
	if difficulty() != "easy" and e.has("hardHp"):
		m = num(e["hardHp"], m)
	return m * Postgame.ng_mult(enemy_id, "hp") * (1.0 + (FRAG_BOSS_HP if bool(e.get("boss", false)) else FRAG_HP) * open_steps(enemy_id))


static func enemy_dmg_mult(enemy_id: String) -> float:
	var e: Dictionary = Db.enemies.get(enemy_id, {})
	var early := is_early(enemy_id)
	if bool(e.get("boss", false)):
		var m := float(diff_value("boss_dmg"))
		if early and difficulty() != "easy":
			m *= BOSS_DMG_EARLY
		return m * (num(e["hardDmg"], 1.0) if difficulty() != "easy" and e.has("hardDmg") else 1.0) * Postgame.ng_mult(enemy_id, "dmg") * (1.0 + FRAG_BOSS_DMG * open_steps(enemy_id))
	return float(diff_value("dmg_early" if early else "dmg_late")) * Postgame.ng_mult(enemy_id, "dmg") * (1.0 + FRAG_DMG * open_steps(enemy_id))


static func heal_drop_mult() -> float:
	return float(diff_value("heal_drop"))


static func smart_ai() -> bool:
	return bool(diff_value("smart"))


static func full_heal_on_level() -> bool:
	return bool(diff_value("full_heal"))


static func retry_full_heal() -> bool:
	return bool(diff_value("retry_heal"))


static func enemy_ap(e: Dictionary) -> int:
	if e.has("ap"):
		return maxi(0, int(num(e["ap"], 0.0)))
	var lv := int(num(e.get("level"), 1.0))
	var base := 3 + lv
	if bool(e.get("boss", false)):
		base *= 8
	return base


static func ap_of(m: Dictionary) -> int:
	return int(num(m.get("ap"), 0.0))


static func add_ap(m: Dictionary, n: int) -> void:
	if m.is_empty() or n == 0:
		return
	m["ap"] = maxi(0, ap_of(m) + n)


static func is_ultimate(sid: String) -> bool:
	var sk: Dictionary = Db.skills.get(sid, {})
	return str(sk.get("ultimate_of", "")) != ""


static func node_level(m: Dictionary, sid: String) -> int:
	var n := Stats.tree_node(m, sid)
	var req = n.get("req", {})
	return int(num(req.get("level") if req is Dictionary else null, 1.0))


static func _round5(v: float) -> int:
	return maxi(5, int(round(v / 5.0)) * 5)


static func learn_cost(m: Dictionary, sid: String) -> int:
	var n := Stats.tree_node(m, sid)
	if n.has("ap"):
		return maxi(0, int(num(n["ap"], 0.0)))
	return _round5(10.0 + 5.0 * float(node_level(m, sid)))


static func upgrade_cost(m: Dictionary, sid: String, to_level: int) -> int:
	return _round5(float(learn_cost(m, sid)) * (0.5 + 0.25 * float(to_level)))


static func skill_level(m: Dictionary, sid: String) -> int:
	var sk = m.get("skills", {})
	if not sk is Dictionary:
		return 0
	return int(num(sk.get(sid), 0.0))


static func next_cost(m: Dictionary, sid: String) -> int:
	var cur := skill_level(m, sid)
	if cur <= 0:
		return learn_cost(m, sid)
	return upgrade_cost(m, sid, cur + 1)


static func branch_def(sid: String) -> Dictionary:
	var all = Db.skill_trees.get("branches", {})
	if not all is Dictionary:
		return {}
	var b = all.get(sid, {})
	return b if b is Dictionary else {}


static func branch_types() -> Dictionary:
	var t = Db.skill_trees.get("branch_types", {})
	return t if t is Dictionary else {}


static func branch_options(sid: String, at_level: int) -> Array:
	var b := branch_def(sid)
	var raw = b.get(str(at_level), [])
	var out := []
	if not raw is Array:
		return out
	var types := branch_types()
	for i in raw.size():
		var o = raw[i]
		var opt: Dictionary = {}
		if o is String:
			opt = {"type": o}
		elif o is Dictionary:
			opt = (o as Dictionary).duplicate(true)
		else:
			continue
		var tdef: Dictionary = types.get(str(opt.get("type", "")), {}) if types.get(str(opt.get("type", ""))) is Dictionary else {}
		var mods: Dictionary = (tdef.get("mods", {}) as Dictionary).duplicate(true) if tdef.get("mods") is Dictionary else {}
		if opt.get("mods") is Dictionary:
			mods.merge(opt["mods"], true)
		opt["mods"] = mods
		opt["index"] = i
		opt["key"] = "ab"[i] if i < 2 else str(i)
		out.append(opt)
	return out


static func branch_name(opt: Dictionary) -> String:
	if opt.has("name"):
		return I18n.tr_obj(opt["name"])
	var k := "br_%s_name" % str(opt.get("type", ""))
	return I18n.t(k) if I18n.has(k) else str(opt.get("type", ""))


static func branch_desc(opt: Dictionary) -> String:
	if opt.has("desc"):
		return I18n.tr_obj(opt["desc"])
	var k := "br_%s_desc" % str(opt.get("type", ""))
	var mods: Dictionary = opt.get("mods", {})
	var params := {}
	for mk in mods:
		var v = mods[mk]
		if v is float or v is int:
			params[mk] = int(round(absf(float(v)) * 100.0)) if absf(float(v)) < 1.5 and mk in ["power", "cost", "pct", "crit", "drain", "heal"] else int(round(absf(float(v))))
	return I18n.t(k, params) if I18n.has(k) else ""


static func chosen_branches(m: Dictionary, sid: String) -> Dictionary:
	var all = m.get("branches", {})
	if not all is Dictionary:
		return {}
	var b = all.get(sid, {})
	return b if b is Dictionary else {}


static func chosen_index(m: Dictionary, sid: String, at_level: int) -> int:
	var b := chosen_branches(m, sid)
	if not b.has(str(at_level)):
		return -1
	return int(num(b[str(at_level)], -1.0))


static func pending_branch(m: Dictionary, sid: String) -> int:
	var lv := skill_level(m, sid)
	for bl in BRANCH_LEVELS:
		if lv >= int(bl) and not branch_options(sid, int(bl)).is_empty() and chosen_index(m, sid, int(bl)) < 0:
			return int(bl)
	return 0


static func has_pending(m: Dictionary) -> bool:
	var sk = m.get("skills", {})
	if not sk is Dictionary:
		return false
	for sid in sk:
		if pending_branch(m, str(sid)) > 0:
			return true
	return false


static func choose_branch(m: Dictionary, sid: String, at_level: int, idx: int) -> bool:
	var opts := branch_options(sid, at_level)
	if idx < 0 or idx >= opts.size() or skill_level(m, sid) < at_level:
		return false
	if chosen_index(m, sid, at_level) >= 0:
		return false
	if not m.get("branches") is Dictionary:
		m["branches"] = {}
	if not m["branches"].get(sid) is Dictionary:
		m["branches"][sid] = {}
	m["branches"][sid][str(at_level)] = idx
	return true


static func active_mods(m: Dictionary, sid: String) -> Array:
	var out := []
	for bl in BRANCH_LEVELS:
		var ci := chosen_index(m, sid, int(bl))
		if ci < 0:
			continue
		var opts := branch_options(sid, int(bl))
		if ci < opts.size():
			out.append(opts[ci]["mods"])
	return out


static func apply_mods(out: Dictionary, mods_list: Array) -> void:
	for mods in mods_list:
		if not mods is Dictionary:
			continue
		var effs: Array = (out.get("effects", []) as Array).duplicate(true) if out.get("effects") is Array else []
		for k in mods:
			var v = mods[k]
			match str(k):
				"power":
					out["power"] = num(out.get("power"), 1.0) * (1.0 + num(v, 0.0))
				"target":
					out["target"] = str(v)
				"hits":
					out["hits"] = maxi(1, int(num(out.get("hits"), 1.0)) + int(num(v, 0.0)))
				"cost":
					var c: Dictionary = (out.get("cost", {}) as Dictionary).duplicate() if out.get("cost") is Dictionary else {}
					for ck in c:
						c[ck] = maxi(0, int(round(num(c[ck], 0.0) * (1.0 + num(v, 0.0)))))
					out["cost"] = c
				"priority":
					out["priority"] = int(num(out.get("priority"), 0.0)) + int(num(v, 0.0))
				"crit":
					out["crit_bonus"] = num(out.get("crit_bonus"), 0.0) + num(v, 0.0)
				"drain":
					out["drain"] = num(out.get("drain"), 0.0) + num(v, 0.0)
				"element":
					out["element"] = str(v)
				"turns":
					for e in effs:
						if e is Dictionary and e.has("turns"):
							e["turns"] = int(num(e["turns"], 1.0)) + int(num(v, 0.0))
						elif e is Dictionary and str(e.get("kind", "")) in ["dot", "regen", "buff", "debuff", "stun", "taunt"]:
							e["turns"] = 3 + int(num(v, 0.0))
				"chance":
					for e in effs:
						if e is Dictionary and e.has("chance"):
							e["chance"] = minf(100.0, num(e["chance"], 100.0) + num(v, 0.0))
				"pct":
					for e in effs:
						if e is Dictionary and e.has("pct"):
							e["pct"] = num(e["pct"], 0.0) * (1.0 + num(v, 0.0))
				"add":
					var adds = v if v is Array else [v]
					for a in adds:
						if a is Dictionary:
							effs.append((a as Dictionary).duplicate(true))
		out["effects"] = effs


static func level_cost_mult(level: int) -> float:
	return 1.0 + 0.08 * float(maxi(0, level - 1))


static func owned_skills(m: Dictionary) -> Array:
	var out := []
	var sk = m.get("skills", {})
	if not sk is Dictionary:
		return out
	for n in Stats.tree(m):
		if n is Dictionary:
			var sid := str(n.get("skill", ""))
			if int(num(sk.get(sid), 0.0)) > 0 and Db.skills.has(sid) and not out.has(sid):
				out.append(sid)
	for sid in sk:
		if int(num(sk[sid], 0.0)) > 0 and Db.skills.has(str(sid)) and not out.has(str(sid)):
			out.append(str(sid))
	return out


static func equipable(sid: String) -> bool:
	return Db.skills.has(sid) and not is_ultimate(sid)


static func equipped(m: Dictionary) -> Array:
	if m.is_empty():
		return []
	if not m.get("equipped") is Array:
		auto_fill(m)
	var out := []
	for sid in m.get("equipped", []):
		var s := str(sid)
		if equipable(s) and skill_level(m, s) > 0 and not out.has(s):
			out.append(s)
		if out.size() >= MAX_EQUIP:
			break
	return out


static func is_equipped(m: Dictionary, sid: String) -> bool:
	return equipped(m).has(sid)


static func auto_fill(m: Dictionary) -> void:
	var cur := []
	if m.get("equipped") is Array:
		for sid in m["equipped"]:
			if equipable(str(sid)) and skill_level(m, str(sid)) > 0 and not cur.has(str(sid)):
				cur.append(str(sid))
	for sid in owned_skills(m):
		if cur.size() >= MAX_EQUIP:
			break
		if equipable(sid) and not cur.has(sid):
			cur.append(sid)
	m["equipped"] = cur.slice(0, MAX_EQUIP)


static func toggle_equip(m: Dictionary, sid: String) -> Dictionary:
	if not equipable(sid) or skill_level(m, sid) <= 0:
		return {"ok": false, "reason": I18n.t("prog_equip_cannot")}
	var cur := equipped(m)
	if cur.has(sid):
		cur.erase(sid)
		m["equipped"] = cur
		return {"ok": true, "equipped": false}
	if cur.size() >= MAX_EQUIP:
		return {"ok": false, "reason": I18n.t("prog_equip_full", {"n": MAX_EQUIP})}
	cur.append(sid)
	m["equipped"] = cur
	return {"ok": true, "equipped": true}


static func stat_earned(m: Dictionary) -> int:
	return maxi(0, (int(num(m.get("level"), 1.0)) - 1) * 3) + int(num(m.get("statBonus"), 0.0))


static func stat_cap(m: Dictionary) -> int:
	return maxi(2, int(ceil(float(stat_earned(m)) / 2.0)))


static func alloc_of(m: Dictionary, stat: String) -> int:
	var a = m.get("alloc", {})
	return int(num(a.get(stat), 0.0)) if a is Dictionary else 0


static func can_alloc(m: Dictionary, stat: String, n: int) -> bool:
	return alloc_of(m, stat) + n <= stat_cap(m)


static func respec_cost_member(m: Dictionary) -> int:
	var spent := 0
	var a = m.get("alloc", {})
	if a is Dictionary:
		for k in a:
			spent += int(num(a[k], 0.0))
	if spent <= 0:
		return 0
	return RESPEC_PER_LEVEL * int(num(m.get("level"), 1.0))


static func respec_cost() -> int:
	var t := 0
	for m in Party.all_members():
		t += respec_cost_member(m)
	return t


static func respec_member(m: Dictionary) -> void:
	var a = m.get("alloc", {})
	var spent := 0
	if a is Dictionary:
		for k in a:
			spent += int(num(a[k], 0.0))
	m["alloc"] = Stats.empty_stats()
	m["statPoints"] = int(num(m.get("statPoints"), 0.0)) + spent
	Party.clamp_vitals(m)


static func respec_party() -> Dictionary:
	var cost := respec_cost()
	if cost <= 0:
		return {"ok": false, "reason": "nothing", "cost": 0}
	if Game.gold() < cost:
		return {"ok": false, "reason": "gold", "cost": cost}
	Game.spend_gold(cost)
	for m in Party.all_members():
		respec_member(m)
	Game.party_changed.emit()
	return {"ok": true, "cost": cost}


static func temperament(member_id: String) -> Dictionary:
	var ch: Dictionary = Db.characters.get(member_id, {})
	var t = ch.get("temperament")
	return t if t is Dictionary else {}


static func temperament_mult(member_id: String, stat: String) -> float:
	var t := temperament(member_id)
	if t.is_empty():
		return 1.0
	if str(t.get("up", "")) == stat:
		return 1.0 + num(t.get("pct"), 0.1)
	if str(t.get("down", "")) == stat:
		return 1.0 - num(t.get("pct"), 0.1)
	return 1.0


static func passives_of(member_id: String) -> Array:
	var ch: Dictionary = Db.characters.get(member_id, {})
	var raw = ch.get("passives")
	return raw if raw is Array else []


static func passive_unlocked(m: Dictionary, p: Dictionary) -> bool:
	var u = p.get("unlock")
	if not u is Dictionary:
		return true
	if u.has("level") and int(num(m.get("level"), 1.0)) < int(num(u["level"], 1.0)):
		return false
	if u.has("flag") and not Game.has_flag(str(u["flag"])):
		return false
	return true


static func active_passives(m: Dictionary) -> Dictionary:
	var out := {}
	if m.is_empty():
		return out
	for p in passives_of(str(m.get("id", ""))):
		if p is Dictionary and passive_unlocked(m, p):
			out[str(p.get("id", ""))] = p
	return out


static func passive_value(p: Dictionary, key: String, d: float) -> float:
	var v = p.get("value", {})
	if v is Dictionary:
		return num(v.get(key), d)
	return d


static func relic_state() -> Dictionary:
	var st := _st()
	if st.is_empty():
		return {"main": "", "support": ["", ""]}
	if not st.get("relics") is Dictionary:
		st["relics"] = {"main": "", "support": ["", ""]}
	var r: Dictionary = st["relics"]
	if not r.get("support") is Array:
		r["support"] = ["", ""]
	while (r["support"] as Array).size() < 2:
		r["support"].append("")
	if r.get("main") == null:
		r["main"] = ""
	return r


static func is_relic(id: String) -> bool:
	return str(Db.items.get(id, {}).get("kind", "")) == "relic"


static func owned_relics() -> Array:
	var out := []
	for id in Db.items:
		if is_relic(str(id)) and Inventory.count(str(id)) > 0:
			out.append(str(id))
	out.sort()
	return out


static func slot_relic(slot: int) -> String:
	var r := relic_state()
	if slot == 0:
		return str(r.get("main", ""))
	var sup: Array = r["support"]
	return str(sup[slot - 1]) if slot - 1 < sup.size() and sup[slot - 1] != null else ""


static func equipped_relics() -> Array:
	var out := []
	for i in 3:
		var id := slot_relic(i)
		if id != "" and is_relic(id) and Inventory.count(id) > 0:
			out.append([id, 1.0 if i == 0 else 0.5])
	return out


static func set_relic(slot: int, id: String) -> bool:
	if id != "" and (not is_relic(id) or Inventory.count(id) <= 0):
		return false
	var r := relic_state()
	if id != "":
		for i in 3:
			if slot_relic(i) == id and i != slot:
				_put_slot(r, i, "")
	_put_slot(r, slot, id)
	return true


static func _put_slot(r: Dictionary, slot: int, id: String) -> void:
	if slot == 0:
		r["main"] = id
	else:
		r["support"][slot - 1] = id


static func relic_value(key: String) -> float:
	var t := 0.0
	for e in equipped_relics():
		var it: Dictionary = Db.items.get(str(e[0]), {})
		var rd = it.get("relic", {})
		if rd is Dictionary and rd.has(key):
			var v = rd[key]
			var f := 1.0 if (v is bool and v) else num(v, 0.0)
			t += f * float(e[1])
	return t


static func relic_effect_lines(id: String, scale: float = 1.0) -> Array:
	var out := []
	var rd = Db.items.get(id, {}).get("relic", {})
	if not rd is Dictionary:
		return out
	for k in rd:
		var v = rd[k]
		var f := (1.0 if (v is bool and v) else num(v, 0.0)) * scale
		var key := "relic_fx_" + str(k)
		var n := int(round(f * 100.0)) if f < 1.5 else int(round(f))
		if str(k) in ["blind_rounds", "speed_rounds"]:
			n = maxi(1, int(round(f)))
		out.append(I18n.t(key, {"n": n}) if I18n.has(key) else "%s %s" % [str(k), str(n)])
	return out


static func bonus_buffs() -> Dictionary:
	var st := _st()
	if st.is_empty():
		return {}
	if not st.get("bonusBuffs") is Dictionary:
		st["bonusBuffs"] = {}
	return st["bonusBuffs"]


static func add_bonus_buff(kind: String, pct: float, battles: int = BONUS_BATTLES) -> void:
	var bb := bonus_buffs()
	var cur: Dictionary = bb.get(kind, {}) if bb.get(kind) is Dictionary else {}
	cur["pct"] = maxf(num(cur.get("pct"), 0.0), pct)
	cur["battles"] = int(num(cur.get("battles"), 0.0)) + battles
	bb[kind] = cur


static func bonus_pct(kind: String) -> float:
	var bb := bonus_buffs()
	var cur = bb.get(kind)
	if cur is Dictionary and int(num(cur.get("battles"), 0.0)) > 0:
		return num(cur.get("pct"), 0.0)
	return 0.0


static func tick_bonus_buffs() -> void:
	var bb := bonus_buffs()
	for k in bb.keys():
		var cur = bb[k]
		if not cur is Dictionary:
			bb.erase(k)
			continue
		cur["battles"] = int(num(cur.get("battles"), 0.0)) - 1
		if int(cur["battles"]) <= 0:
			bb.erase(k)


static func use_bonus_item(item_id: String, target_ids: Array) -> Dictionary:
	var it: Dictionary = Db.items.get(item_id, {})
	var eff: Dictionary = it.get("effect", {}) if it.get("effect") is Dictionary else {}
	var bo: Dictionary = eff.get("bonus", {}) if eff.get("bonus") is Dictionary else {}
	if bo.is_empty():
		return {"ok": false}
	var parts := []
	if bo.has("gold"):
		var p := Combat.norm_pct(bo["gold"], 0.0) / 100.0
		add_bonus_buff("gold", p)
		parts.append(I18n.t("bonus_buff_gold", {"p": int(round(p * 100.0)), "n": BONUS_BATTLES}))
	if bo.has("xp"):
		var p2 := Combat.norm_pct(bo["xp"], 0.0) / 100.0
		add_bonus_buff("xp", p2)
		parts.append(I18n.t("bonus_buff_xp", {"p": int(round(p2 * 100.0)), "n": BONUS_BATTLES}))
	var who: Dictionary = {}
	for id in target_ids:
		var m := Party.member(str(id))
		if not m.is_empty():
			who = m
			break
	if bo.has("skillPts") or bo.has("statPts"):
		if who.is_empty():
			return {"ok": false}
		if bo.has("skillPts"):
			var ap := int(round(num(bo["skillPts"], 0.0))) * STAT_BONUS_AP
			add_ap(who, ap)
			parts.append(I18n.t("bonus_ap_gain", {"name": Db.char_name(str(who.get("id", ""))), "n": ap}))
		if bo.has("statPts"):
			var sp := int(round(num(bo["statPts"], 0.0)))
			who["statPoints"] = int(num(who.get("statPoints"), 0.0)) + sp
			who["statBonus"] = int(num(who.get("statBonus"), 0.0)) + sp
			parts.append(I18n.t("bonus_stat_gain", {"name": Db.char_name(str(who.get("id", ""))), "n": sp}))
	return {"ok": true, "msg": " ".join(parts)}


static func discovered_all() -> Dictionary:
	var st := _st()
	if st.is_empty():
		return {}
	if not st.get("discovered") is Dictionary:
		st["discovered"] = {}
	return st["discovered"]


static func discovered(enemy_id: String) -> Dictionary:
	var d = discovered_all().get(enemy_id, {})
	return (d as Dictionary).duplicate() if d is Dictionary else {}


static func discover(enemy_id: String, el: String) -> void:
	if enemy_id == "" or el == "" or el == "none":
		return
	var all := discovered_all()
	if not all.get(enemy_id) is Dictionary:
		all[enemy_id] = {}
	all[enemy_id][el] = true


static func migrate_member(m: Dictionary) -> void:
	if m.is_empty():
		return
	if not m.has("ap"):
		m["ap"] = 0
	var sp := int(num(m.get("skillPoints"), 0.0))
	if sp > 0:
		m["ap"] = int(num(m.get("ap"), 0.0)) + sp * AP_PER_POINT
	m["skillPoints"] = 0
	if not m.get("branches") is Dictionary:
		m["branches"] = {}
	if not m.has("statBonus"):
		m["statBonus"] = 0
	if not m.get("equipped") is Array:
		auto_fill(m)


static func migrate(st: Dictionary) -> void:
	if not DIFFS.has(str(st.get("difficulty", ""))):
		st["difficulty"] = "normal"
	if st.get("members") is Dictionary:
		for id in st["members"]:
			var m = st["members"][id]
			if m is Dictionary:
				migrate_member(m)
	if not st.get("relics") is Dictionary:
		st["relics"] = {"main": "", "support": ["", ""]}
	if not st.get("bonusBuffs") is Dictionary:
		st["bonusBuffs"] = {}
	if not st.get("discovered") is Dictionary:
		st["discovered"] = {}


static func can_afford_any(m: Dictionary) -> bool:
	var ap := ap_of(m)
	for n in Stats.tree(m):
		if not n is Dictionary:
			continue
		var sid := str(n.get("skill", ""))
		if Stats.can_learn(m, sid).get("ok", false) and next_cost(m, sid) <= ap:
			return true
	return false
