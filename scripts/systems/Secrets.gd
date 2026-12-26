class_name Secrets
extends RefCounted

const MAP_KEYS := ["npcs", "triggers", "signs", "warps", "chests", "patches", "props", "hidden"]
const ECHO := "eco_estrela"
const COMPASS := "reliquia_bussola_estelar"

static var _cfg: Dictionary = {}


static func cfg() -> Dictionary:
	if _cfg.is_empty():
		var d = Sides._read("res://data/secrets.json")
		_cfg = d if d is Dictionary else {"loaded": true}
	return _cfg


static func register(maps: Dictionary) -> void:
	var inj: Dictionary = cfg().get("inject", {})
	for mid in inj:
		if not maps.get(mid) is Dictionary:
			continue
		var m: Dictionary = maps[mid]
		for key in MAP_KEYS:
			if not inj[mid].get(key) is Array:
				continue
			if not m.get(key) is Array:
				m[key] = []
			(m[key] as Array).append_array((inj[mid][key] as Array).duplicate(true))
		if inj[mid].get("puzzles") is Dictionary:
			var pz: Dictionary = m.get("puzzles", {}) if m.get("puzzles") is Dictionary else {}
			pz.merge((inj[mid]["puzzles"] as Dictionary).duplicate(true), true)
			m["puzzles"] = pz


static func list() -> Array:
	return cfg().get("secrets", [])


static func total() -> int:
	return list().size()


static func entry(id: String) -> Dictionary:
	for s in list():
		if str(s.get("id", "")) == id:
			return s
	return {}


static func flag_of(id: String) -> String:
	return "sec_" + id


static func puzzle_flag(gid: String) -> String:
	return "pz_" + gid


static func found(id: String) -> bool:
	return Game.has_flag(flag_of(id))


static func found_count() -> int:
	var n := 0
	for s in list():
		if found(str(s["id"])):
			n += 1
	return n


static func pending_in(map_id: String) -> int:
	var n := 0
	for s in list():
		if str(s.get("map", "")) == map_id and not found(str(s["id"])):
			n += 1
	return n


static func has_compass() -> bool:
	return Inventory.count(COMPASS) > 0


static func give_cmds(reward: Dictionary) -> Array:
	var out := []
	for it in reward.get("items", []):
		out.append({"give": {"item": str(it[0]), "count": int(it[1])}})
	if int(reward.get("gold", 0)) > 0:
		out.append({"gold": int(reward["gold"])})
	return out


static func reward_script(id: String) -> Array:
	var s := entry(id)
	if s.is_empty() or found(id):
		return []
	var out: Array = [{"flag": flag_of(id)}, {"sfx": "levelup"}]
	if s.get("reveal") != null:
		out.append({"narrate": s["reveal"]})
	out.append_array(give_cmds(s.get("reward", {})))
	out.append({"give": {"item": ECHO}})
	out.append({"narrate": I18n.t("sec_found", {"name": I18n.tr_obj(s.get("name", id)), "n": found_count() + 1, "max": total()})})
	out.append({"tutorial": "secrets"})
	return out


static func next_hint() -> Dictionary:
	for s in list():
		if not found(str(s["id"])) and WorldInfo.visited(str(s.get("map", ""))):
			return s
	return {}


static func goal_flag(n: int) -> String:
	return "sec_goal_%d" % n


static func next_goal() -> int:
	for g in cfg().get("goals", []):
		if not Game.has_flag(goal_flag(int(g["n"]))):
			return int(g["n"])
	return 0


static func altar_script() -> Array:
	var n := found_count()
	var out: Array = [{"tutorial": "secrets"}, {"narrate": I18n.t("sec_altar", {"n": n, "max": total()})}]
	for g in cfg().get("goals", []):
		var need := int(g["n"])
		if n < need or Game.has_flag(goal_flag(need)):
			continue
		out.append({"flag": goal_flag(need)})
		out.append({"sfx": "magic"})
		out.append({"shake": 0.4})
		out.append({"narrate": g["text"]})
		out.append_array(give_cmds(g.get("reward", {})))
	if n >= total():
		out.append({"narrate": I18n.t("sec_altar_done")})
		return out
	var h := next_hint()
	var hint: Variant = h["hint"] if not h.is_empty() else I18n.t("sec_altar_travel")
	var place := "" if h.is_empty() else Db.map_name(str(h["map"])) + ": "
	out.append({"choice": [
		{"text": I18n.t("sec_ask_hint"), "then": [{"narrate": place + I18n.tr_obj(hint)}]},
		{"text": I18n.t("sec_ask_next"), "then": [{"narrate": _goal_text(n)}]},
		{"text": I18n.t("ui_back"), "then": []},
	]})
	return out


static func _goal_text(n: int) -> String:
	for g in cfg().get("goals", []):
		if int(g["n"]) > n:
			return I18n.t("sec_next_goal", {"n": int(g["n"]) - n})
	return I18n.t("sec_altar_done")
