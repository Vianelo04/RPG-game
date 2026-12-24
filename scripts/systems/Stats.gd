class_name Stats
extends RefCounted

const KEYS := ["hp", "mp", "sp", "atk", "mag", "def", "res", "spd", "crit"]
const REGEN_KEYS := ["hpRegen", "mpRegen", "spRegen"]
const PER_POINT := {"hp": 8.0, "mp": 5.0, "sp": 5.0, "atk": 1.0, "mag": 1.0, "def": 1.0, "res": 1.0, "spd": 1.0, "crit": 0.5}
const MAX_LEVEL := 60
const SLOTS := ["weapon", "armor", "clothes", "griffin", "accessory"]
const KIND_SLOT := {"weapon": "weapon", "armor": "armor", "clothes": "clothes", "griffin": "griffin", "accessory": "accessory"}

const MSG := {
	"equip_cannot": {"pt": "Não pode equipar", "en": "Cannot equip", "it": "Impossibile equipaggiare", "es": "No se puede equipar", "ja": "装備できません"},
	"equip_req_owner": {"pt": "Só responde a {name}", "en": "Answers only to {name}", "it": "Risponde solo a {name}", "es": "Solo responde a {name}", "ja": "{name}にしか応えない"},
	"equip_req_level": {"pt": "Requer nível {level}", "en": "Requires Level {level}", "it": "Richiede livello {level}", "es": "Requiere nivel {level}", "ja": "レベル{level}以上が必要"},
	"equip_req_class": {"pt": "Classe exigida: {class}", "en": "Class required: {class}", "it": "Classe richiesta: {class}", "es": "Clase requerida: {class}", "ja": "必要クラス：{class}"},
	"equip_req_wtype": {"pt": "Esta classe não usa {wtype}", "en": "This class can't wield a {wtype}", "it": "Questa classe non può usare {wtype}", "es": "Esta clase no puede usar {wtype}", "ja": "このクラスは{wtype}を装備できない"},
	"equip_req_stat": {"pt": "Requer {stat} {value}", "en": "Requires {stat} {value}", "it": "Richiede {stat} {value}", "es": "Requiere {stat} {value}", "ja": "{stat}{value}以上が必要"},
	"skill_locked": {"pt": "Bloqueada", "en": "Locked", "it": "Bloccata", "es": "Bloqueada", "ja": "未解放"},
	"skill_maxed": {"pt": "Nível máximo", "en": "Maxed", "it": "Livello massimo", "es": "Nivel máximo", "ja": "最大レベル"},
	"skill_req_level": {"pt": "Requer nível {level}", "en": "Requires Level {level}", "it": "Richiede livello {level}", "es": "Requiere nivel {level}", "ja": "レベル{level}以上が必要"},
	"skill_req_skill": {"pt": "Requer: {skill}", "en": "Requires: {skill}", "it": "Richiede: {skill}", "es": "Requiere: {skill}", "ja": "前提スキル：{skill}"},
	"skill_no_points": {"pt": "Pontos insuficientes", "en": "Not enough points", "it": "Punti insufficienti", "es": "Puntos insuficientes", "ja": "ポイントが足りません"},
	"skill_no_ap": {"pt": "AP insuficiente ({n})", "en": "Not enough AP ({n})", "it": "PA insufficienti ({n})", "es": "PA insuficientes ({n})", "ja": "APが足りない（{n}）"},
	"skill_branch_pending": {"pt": "Escolha uma ramificação primeiro", "en": "Choose a branch first", "it": "Scegli prima un ramo", "es": "Elige primero una rama", "ja": "先に派生を選ぼう"},
}


static func num(v: Variant, d: float = 0.0) -> float:
	if v is int or v is float:
		var f := float(v)
		return f if is_finite(f) else d
	return d


static func say(key: String, params: Dictionary = {}) -> String:
	if I18n.has(key):
		return I18n.t(key, params)
	return I18n.tr_obj(MSG.get(key, key), params)


static func label(prefix: String, key: String, fallback: String) -> String:
	var k := prefix + key
	return I18n.t(k) if I18n.has(k) else fallback


static func round_stat(k: String, v: float) -> float:
	if k == "crit":
		return roundf(v * 10.0) / 10.0
	return roundf(v)


static func class_base(class_id: String, level: int) -> Dictionary:
	var cls: Dictionary = Db.classes.get(class_id, Db.classes.get("knight", {}))
	var base: Dictionary = cls.get("base", {})
	var growth: Dictionary = cls.get("growth", {})
	var lv := maxi(1, level)
	var out := {}
	for k in KEYS:
		var v := num(base.get(k), 100.0 if k == "hp" else 5.0) + num(growth.get(k), 0.0) * float(lv - 1)
		var r := round_stat(k, v)
		out[k] = r if k == "crit" else int(r)
	return out


static func empty_stats() -> Dictionary:
	var o := {}
	for k in KEYS:
		o[k] = 0
	return o


static func field_buffs(member: Dictionary) -> Array:
	var out := []
	var st: Dictionary = Game.state
	if st.get("fieldBuffs") is Array:
		out.append_array(st["fieldBuffs"])
	if member.get("fieldBuffs") is Array:
		out.append_array(member["fieldBuffs"])
	return out.filter(func(b): return b is Dictionary and b.has("stat"))


static func get_stats(member: Variant) -> Dictionary:
	var out := {}
	if not member is Dictionary or member.is_empty():
		for k in KEYS:
			out[k] = 0
		for k in REGEN_KEYS:
			out[k] = 0.0
		return out
	var base: Dictionary = member.get("base", {})
	if base.is_empty():
		base = class_base(str(member.get("classId", "knight")), int(num(member.get("level"), 1)))
	var alloc: Dictionary = member.get("alloc", {})
	var flat := {}
	for k in KEYS:
		flat[k] = num(base.get(k), 0.0) + num(alloc.get(k), 0.0) * float(PER_POINT[k])
	var cls: Dictionary = Db.classes.get(str(member.get("classId", "")), {})
	var rg: Dictionary = cls.get("regen", {})
	var regen := {"hpRegen": num(rg.get("hp"), 0.02), "mpRegen": num(rg.get("mp"), 0.04), "spRegen": num(rg.get("sp"), 0.05)}
	var equip: Dictionary = member.get("equip", {})
	for slot in equip:
		var iid = equip[slot]
		if iid == null or str(iid) == "":
			continue
		var it: Dictionary = Db.items.get(str(iid), {})
		var ist = it.get("stats")
		if not ist is Dictionary:
			continue
		for k in ist:
			if flat.has(k):
				flat[k] += num(ist[k], 0.0)
			elif regen.has(k):
				regen[k] += num(ist[k], 0.0)
	var mid := str(member.get("id", ""))
	if mid != "":
		for k in KEYS:
			flat[k] = float(flat[k]) * Progression.temperament_mult(mid, k)
	var pct := {}
	for b in field_buffs(member):
		var p := num(b.get("pct"), 0.0)
		var s := str(b["stat"])
		pct[s] = num(pct.get(s), 0.0) + (p if absf(p) <= 1.5 else p / 100.0)
	for k in KEYS:
		var v: float = flat[k] * (1.0 + clampf(num(pct.get(k), 0.0), -0.6, 0.6))
		if k == "crit":
			v = clampf(v, 0.0, 100.0)
		else:
			v = maxf(1.0 if (k == "hp" or k == "spd") else 0.0, v)
		var r := round_stat(k, v)
		out[k] = r if k == "crit" else int(r)
	for k in REGEN_KEYS:
		out[k] = roundf(float(regen[k]) * 1000.0) / 1000.0
	return out


static func xp_to_next(level: int) -> int:
	var lv := float(maxi(1, level))
	return int(round(20.0 * pow(lv, 1.6) + 15.0 * lv))


static func tree(member: Dictionary) -> Array:
	if member.is_empty():
		return []
	var t = Db.skill_trees.get(str(member.get("id", "")), Db.skill_trees.get(str(member.get("classId", "")), []))
	return t if t is Array else []


static func _node_level(n: Dictionary) -> int:
	var req = n.get("req", {})
	return int(num(req.get("level") if req is Dictionary else null, 1.0))


static func unlocked_at(member: Dictionary, level: int) -> Array:
	var out := []
	for n in tree(member):
		if n is Dictionary and _node_level(n) == level and Db.skills.has(str(n.get("skill", ""))):
			out.append(str(n["skill"]))
	return out


static func heal_full(member: Dictionary) -> void:
	var s := get_stats(member)
	member["hp"] = s["hp"]
	member["mp"] = s["mp"]
	member["sp"] = s["sp"]


static func gain_xp(member: Dictionary, amount: Variant) -> Array:
	var events := []
	if member.is_empty():
		return events
	member["xp"] = int(num(member.get("xp"), 0.0)) + maxi(0, int(round(num(amount, 0.0))))
	member["level"] = int(num(member.get("level"), 1.0))
	while member["level"] < MAX_LEVEL and member["xp"] >= xp_to_next(member["level"]):
		member["xp"] -= xp_to_next(member["level"])
		member["level"] += 1
		var before := get_stats(member)
		member["base"] = class_base(str(member.get("classId", "knight")), member["level"])
		member["statPoints"] = int(num(member.get("statPoints"), 0.0)) + 3
		if Progression.full_heal_on_level():
			heal_full(member)
		else:
			var after := get_stats(member)
			for k in ["hp", "mp", "sp"]:
				var gain := maxi(0, int(after[k]) - int(before[k]))
				member[k] = clampi(int(num(member.get(k), 0.0)) + gain, 0, int(after[k]))
		events.append({"level": member["level"], "gained_stat_points": 3, "gained_skill_points": 0, "new_skills": unlocked_at(member, member["level"]), "member_id": str(member.get("id", ""))})
	if member["level"] >= MAX_LEVEL:
		member["xp"] = 0
	return events


static func allocate(member: Dictionary, stat: String, n: int = 1) -> bool:
	var k := maxi(1, n)
	if member.is_empty() or not PER_POINT.has(stat):
		return false
	if int(num(member.get("statPoints"), 0.0)) < k:
		return false
	if not Progression.can_alloc(member, stat, k):
		return false
	var before := get_stats(member)
	if not member.get("alloc") is Dictionary:
		member["alloc"] = empty_stats()
	member["alloc"][stat] = int(num(member["alloc"].get(stat), 0.0)) + k
	member["statPoints"] = int(member["statPoints"]) - k
	var after := get_stats(member)
	if stat == "hp" or stat == "mp" or stat == "sp":
		member[stat] = mini(int(after[stat]), int(num(member.get(stat), before[stat])) + int(after[stat]) - int(before[stat]))
	return true


static func slot_of(it: Dictionary) -> String:
	if it.is_empty():
		return ""
	return KIND_SLOT.get(str(it.get("kind", "")), "")


static func can_equip(member: Dictionary, item_id: String) -> Dictionary:
	var it: Dictionary = Db.items.get(item_id, {})
	if member.is_empty() or it.is_empty():
		return {"ok": false, "reason": say("equip_cannot")}
	var slot := slot_of(it)
	if slot == "":
		return {"ok": false, "reason": say("equip_cannot")}
	if it.has("owner") and str(it["owner"]) != str(member.get("id", "")):
		return {"ok": false, "reason": say("equip_req_owner", {"name": Db.char_name(str(it["owner"]))})}
	var req: Dictionary = it.get("req", {}) if it.get("req") is Dictionary else {}
	if req.has("level") and num(req["level"], 0.0) > 0.0 and num(member.get("level"), 1.0) < num(req["level"], 0.0):
		return {"ok": false, "reason": say("equip_req_level", {"level": req["level"]})}
	var classes = req.get("classes", [])
	if classes is Array and classes.size() > 0 and not classes.has(member.get("classId", "")):
		var names := []
		for c in classes:
			names.append(I18n.tr_obj(Db.classes.get(c, {}).get("name", c)))
		return {"ok": false, "reason": say("equip_req_class", {"class": ", ".join(names)})}
	if it.get("kind") == "weapon" and it.has("wtype"):
		var cls: Dictionary = Db.classes.get(str(member.get("classId", "")), {})
		var allowed = cls.get("weaponTypes", [])
		if not (allowed is Array and allowed.has(it["wtype"])):
			return {"ok": false, "reason": say("equip_req_wtype", {"wtype": label("wtype_", str(it["wtype"]), str(it["wtype"]))})}
	var rs = req.get("stats")
	if rs is Dictionary and not rs.is_empty():
		var copy := member.duplicate(false)
		var eq: Dictionary = (member.get("equip", {}) as Dictionary).duplicate()
		eq[slot] = null
		copy["equip"] = eq
		var s := get_stats(copy)
		for k in rs:
			if num(s.get(k), 0.0) < num(rs[k], 0.0):
				return {"ok": false, "reason": say("equip_req_stat", {"stat": label("stat_", str(k), str(k).to_upper()), "value": rs[k]})}
	return {"ok": true, "reason": ""}


static func effective_skill(member: Dictionary, skill_id: String) -> Dictionary:
	var sk: Dictionary = Db.skills.get(skill_id, {})
	if sk.is_empty():
		return {}
	var owned := 0
	if member.get("skills") is Dictionary:
		owned = int(num(member["skills"].get(skill_id), 0.0))
	var level := clampi(owned if owned > 0 else 1, 1, int(num(sk.get("maxLevel"), 5.0)))
	var power := num(sk.get("power"), 1.0) * (1.0 + float(level - 1) * 0.12)
	var out := sk.duplicate(true)
	out["level"] = level
	out["power"] = power
	var cost: Dictionary = (sk.get("cost", {}) as Dictionary).duplicate() if sk.get("cost") is Dictionary else {}
	for ck in cost:
		var cv := num(cost[ck], 0.0)
		cost[ck] = int(ceil(cv * Progression.level_cost_mult(level))) if cv > 0.0 else 0
	out["cost"] = cost
	Progression.apply_mods(out, Progression.active_mods(member, skill_id))
	out["power"] = roundf(num(out.get("power"), 1.0) * 1000.0) / 1000.0
	return out


static func tree_node(member: Dictionary, skill_id: String) -> Dictionary:
	for n in tree(member):
		if n is Dictionary and n.get("skill") == skill_id:
			return n
	return {}


static func can_learn(member: Dictionary, skill_id: String) -> Dictionary:
	var node := tree_node(member, skill_id)
	var sk: Dictionary = Db.skills.get(skill_id, {})
	if member.is_empty() or node.is_empty() or sk.is_empty():
		return {"ok": false, "reason": say("skill_locked")}
	var skills: Dictionary = member.get("skills", {})
	var cur := int(num(skills.get(skill_id), 0.0))
	if cur >= int(num(sk.get("maxLevel"), 5.0)):
		return {"ok": false, "reason": say("skill_maxed")}
	var req: Dictionary = node.get("req", {}) if node.get("req") is Dictionary else {}
	if num(member.get("level"), 1.0) < num(req.get("level"), 1.0):
		return {"ok": false, "reason": say("skill_req_level", {"level": req.get("level", 1)})}
	var need = req.get("skills", [])
	if need is Array:
		for id in need:
			if int(num(skills.get(id), 0.0)) <= 0:
				return {"ok": false, "reason": say("skill_req_skill", {"skill": Db.skill_name(str(id))})}
	if cur > 0 and Progression.pending_branch(member, skill_id) > 0:
		return {"ok": false, "reason": say("skill_branch_pending")}
	var cost := Progression.next_cost(member, skill_id)
	if Progression.ap_of(member) < cost:
		return {"ok": false, "reason": say("skill_no_ap", {"n": cost}), "cost": cost, "short": true}
	return {"ok": true, "reason": "", "cost": cost}


static func learn(member: Dictionary, skill_id: String) -> Dictionary:
	var r := can_learn(member, skill_id)
	if not r["ok"]:
		return r
	if not member.get("skills") is Dictionary:
		member["skills"] = {}
	var was := int(num(member["skills"].get(skill_id), 0.0))
	member["skills"][skill_id] = was + 1
	Progression.add_ap(member, -int(r["cost"]))
	if was == 0 and Progression.equipable(skill_id) and Progression.equipped(member).size() < Progression.MAX_EQUIP:
		var eq := Progression.equipped(member)
		eq.append(skill_id)
		member["equipped"] = eq
	return {"ok": true, "level": member["skills"][skill_id], "branch": Progression.pending_branch(member, skill_id)}


static func starter_skills(member: Dictionary) -> void:
	if not member.get("skills") is Dictionary:
		member["skills"] = {}
	for n in tree(member):
		if not n is Dictionary:
			continue
		var sid := str(n.get("skill", ""))
		var is_starter: bool = bool(n.get("starter", false)) or int(num(n.get("cost"), 1.0)) == 0
		if is_starter and _node_level(n) <= int(num(member.get("level"), 1.0)) and Db.skills.has(sid):
			if int(num(member["skills"].get(sid), 0.0)) <= 0:
				member["skills"][sid] = 1
	Progression.auto_fill(member)
