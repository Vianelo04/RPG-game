class_name Party
extends RefCounted

const MAX_ACTIVE := 4
const START_INVENTORY := {"pocao_menor": 3, "eter_menor": 1, "tonico": 1}


static func make_member(id: String, level: int = 1) -> Dictionary:
	var ch: Dictionary = Db.characters.get(id, {})
	var class_id := str(ch.get("classId", "knight"))
	var lv := maxi(1, level)
	var m := {
		"id": id,
		"level": lv,
		"xp": 0,
		"classId": class_id,
		"base": Stats.class_base(class_id, lv),
		"alloc": Stats.empty_stats(),
		"hp": 1,
		"mp": 0,
		"sp": 0,
		"equip": {"weapon": null, "armor": null, "clothes": null, "griffin": null, "accessory": null},
		"skills": {},
		"skillPoints": 0,
		"ap": maxi(0, lv - 1) * Progression.JOIN_AP_PER_LEVEL,
		"statPoints": maxi(0, (lv - 1) * 3),
		"statBonus": 0,
		"branches": {},
	}
	var cls: Dictionary = Db.classes.get(class_id, {})
	var starter: Dictionary = cls.get("starter", {}) if cls.get("starter") is Dictionary else {}
	for slot in starter:
		if Db.items.has(str(starter[slot])) and m["equip"].has(slot):
			m["equip"][slot] = str(starter[slot])
	Stats.starter_skills(m)
	Stats.heal_full(m)
	return m


static func new_game(hero_name: String = "Aren") -> Dictionary:
	var hero := "aren"
	var st := {
		"hero": hero,
		"hero_name": hero_name,
		"party": [hero],
		"roster": [hero],
		"members": {},
		"gold": 120,
		"inventory": START_INVENTORY.duplicate(),
		"flags": {},
		"quests": {},
		"map": "casa_aren",
		"x": 8,
		"y": 5,
		"dir": "down",
		"fastTravel": {"unlocked": false, "points": ["vila_aurora"]},
		"playtime": 0.0,
		"stats": {"battles": 0, "steps": 0},
		"tutorialDone": {},
		"tutorials_seen": {},
		"journal": [],
		"repel": 0,
		"fieldBuffs": [],
		"fame": 0,
		"difficulty": "normal",
		"relics": {"main": "", "support": ["", ""]},
		"bonusBuffs": {},
		"discovered": {},
	}
	for id in st["inventory"].keys():
		if not Db.items.has(id):
			st["inventory"].erase(id)
	Game.state = st
	st["members"][hero] = make_member(hero, 1)
	Quests.reset()
	return st


static func _st() -> Dictionary:
	return Game.state


static func member(id: String) -> Dictionary:
	var st := _st()
	if st.is_empty() or not st.get("members") is Dictionary:
		return {}
	return st["members"].get(id, {})


static func average_level() -> int:
	var st := _st()
	if st.is_empty():
		return 1
	var total := 0.0
	var n := 0
	for id in st.get("party", []):
		var m := member(str(id))
		if not m.is_empty():
			total += float(m.get("level", 1))
			n += 1
	if n == 0:
		return 1
	return maxi(1, int(round(total / float(n))))


static func recruit(id: String, level: int = -1) -> Dictionary:
	var st := _st()
	if st.is_empty() or id == "":
		return {}
	var ch: Dictionary = Db.characters.get(id, {})
	if not st["members"].has(id):
		if ch.is_empty():
			return {}
		st["members"][id] = make_member(id, average_level() if level < 1 else level)
	if not st["roster"].has(id):
		st["roster"].append(id)
	if not st["party"].has(id) and st["party"].size() < MAX_ACTIVE:
		st["party"].append(id)
	if ch.get("joinsAt") is String and ch["joinsAt"] != "":
		if not st["flags"].has(ch["joinsAt"]):
			st["flags"][ch["joinsAt"]] = true
	Game.party_changed.emit()
	return st["members"][id]


static func leave(id: String) -> bool:
	var st := _st()
	if st.is_empty() or id == st.get("hero", "aren"):
		return false
	var m: Dictionary = st["members"].get(id, {})
	st["party"] = st["party"].filter(func(p): return p != id)
	st["roster"] = st["roster"].filter(func(p): return p != id)
	if m.get("equip") is Dictionary:
		for slot in m["equip"]:
			var iid = m["equip"][slot]
			if iid != null and str(iid) != "":
				st["inventory"][str(iid)] = int(st["inventory"].get(str(iid), 0)) + 1
				m["equip"][slot] = null
	if st["party"].is_empty() and not st["roster"].is_empty():
		st["party"].append(st["roster"][0])
	Game.party_changed.emit()
	return true


static func set_active(ids: Array) -> bool:
	var st := _st()
	if st.is_empty():
		return false
	var seen := {}
	var out := []
	for id in ids:
		var sid := str(id)
		if seen.has(sid) or not st["roster"].has(sid) or not st["members"].has(sid):
			continue
		seen[sid] = true
		out.append(sid)
		if out.size() >= MAX_ACTIVE:
			break
	if out.is_empty():
		return false
	st["party"] = out
	Game.party_changed.emit()
	return true


static func active() -> Array:
	var out := []
	var st := _st()
	if st.is_empty():
		return out
	for id in st.get("party", []):
		var m := member(str(id))
		if not m.is_empty():
			out.append(m)
	return out


static func all_members() -> Array:
	var out := []
	var st := _st()
	if st.is_empty():
		return out
	for id in st.get("roster", []):
		var m := member(str(id))
		if not m.is_empty():
			out.append(m)
	return out


static func reserve() -> Array:
	var out := []
	var st := _st()
	if st.is_empty():
		return out
	for id in st.get("roster", []):
		if not st["party"].has(id):
			var m := member(str(id))
			if not m.is_empty():
				out.append(m)
	return out


static func heal_all() -> void:
	for m in all_members():
		Stats.heal_full(m)
	Game.party_changed.emit()


static func clamp_vitals(m: Dictionary) -> void:
	if m.is_empty():
		return
	var s := Stats.get_stats(m)
	for k in ["hp", "mp", "sp"]:
		m[k] = clampi(int(round(Stats.num(m.get(k), float(s[k])))), 0, int(s[k]))
