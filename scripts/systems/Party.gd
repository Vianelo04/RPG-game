class_name Party
extends RefCounted

const MAX_ACTIVE := 4
const ROWS := ["front", "back"]
const LANES := 3
const LANE_ORDER := {"front": [1, 0, 2], "back": [1, 2, 0]}
const BACK_ROLES := ["mage", "ranger", "support", "summoner"]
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
	if bool(ch.get("veteran", false)):
		var gear: Dictionary = ch.get("gear", {})
		for slot in gear:
			if Db.items.has(str(gear[slot])):
				m["equip"][slot] = str(gear[slot])
		Postgame._auto_learn(m, 1)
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
		"outfit": "aren_vila",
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
	_unmark_guest(id)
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
	_unmark_guest(id)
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
	var g := guests()
	for id in ids:
		var sid := str(id)
		if seen.has(sid) or g.has(sid) or not st["roster"].has(sid) or not st["members"].has(sid):
			continue
		seen[sid] = true
		out.append(sid)
		if out.size() >= MAX_ACTIVE - g.size():
			break
	if out.is_empty():
		return false
	var final := []
	for id in ids:
		var gid := str(id)
		if g.has(gid) and not final.has(gid):
			final.append(gid)
		elif out.has(gid) and not final.has(gid):
			final.append(gid)
	for gid in g:
		if not final.has(gid):
			final.append(gid)
	st["party"] = final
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
	for id in guests():
		if not st.get("roster", []).has(id):
			var gm := member(str(id))
			if not gm.is_empty():
				out.append(gm)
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


static func default_row(id: String) -> String:
	var class_id := str(member(id).get("classId", Db.characters.get(id, {}).get("classId", "knight")))
	return "back" if Combat.role_of(class_id) in BACK_ROLES else "front"


static func cell_of(id: String) -> Dictionary:
	var cells = _st().get("cells", {})
	var c = cells.get(id) if cells is Dictionary else null
	if c is Dictionary and str(c.get("row", "")) in ROWS:
		return {"row": str(c["row"]), "lane": clampi(int(c.get("lane", 1)), 0, LANES - 1)}
	return {}


static func row_of(id: String) -> String:
	var ids: Array = _st().get("party", [])
	if ids.has(id):
		return str(layout(ids)[id]["row"])
	var c := cell_of(id)
	return str(c["row"]) if not c.is_empty() else default_row(id)


static func layout(ids: Array) -> Dictionary:
	var out := {}
	var used := {}
	var rest := []
	for i in ids:
		var c := cell_of(str(i))
		var key := "%s%d" % [c.get("row", ""), int(c.get("lane", -1))]
		if c.is_empty() or used.has(key):
			rest.append(str(i))
			continue
		used[key] = true
		out[str(i)] = c
	for id in rest:
		var row := default_row(id)
		var best := {}
		var score := 99
		for r in [row, "back" if row == "front" else "front"]:
			var order: Array = LANE_ORDER[r]
			for k in order.size():
				var lane: int = order[k]
				if used.has("%s%d" % [r, lane]):
					continue
				var sharing := int(used.has("front%d" % lane)) + int(used.has("back%d" % lane))
				var s := sharing * 4 + k + (20 if r != row else 0)
				if s < score:
					score = s
					best = {"row": r, "lane": lane}
		if best.is_empty():
			best = {"row": row, "lane": 1}
		used["%s%d" % [best["row"], best["lane"]]] = true
		out[id] = best
	return out


static func place(id: String, row: String, lane: int) -> bool:
	var st := _st()
	if st.is_empty() or not row in ROWS or member(id).is_empty():
		return false
	var cells: Dictionary = st["cells"] if st.get("cells") is Dictionary else {}
	var now := layout(st.get("party", []))
	for k in now:
		cells[k] = now[k]
	var spot := {"row": row, "lane": clampi(lane, 0, LANES - 1)}
	var from: Dictionary = now.get(id, {})
	for k in now:
		if k != id and now[k]["row"] == spot["row"] and now[k]["lane"] == spot["lane"] and not from.is_empty():
			cells[k] = from
	cells[id] = spot
	st["cells"] = cells
	Game.party_changed.emit()
	return true


static func at_cell(row: String, lane: int) -> String:
	var now := layout(_st().get("party", []))
	for k in now:
		if now[k]["row"] == row and int(now[k]["lane"]) == lane:
			return str(k)
	return ""


static func sort_by_cells() -> void:
	var st := _st()
	var now := layout(st.get("party", []))
	var rank := func(id) -> int: return ROWS.find(now[id]["row"]) * LANES + int(now[id]["lane"])
	st["party"].sort_custom(func(a, b): return rank.call(a) < rank.call(b))


static func enter_at(id: String, row: String, lane: int) -> bool:
	var st := _st()
	if st.is_empty() or not st["roster"].has(id) or st["party"].has(id):
		return false
	var out := at_cell(row, lane)
	if out != "" and is_guest(out):
		return false
	if out == "" and st["party"].size() >= MAX_ACTIVE:
		return false
	var cells: Dictionary = st["cells"] if st.get("cells") is Dictionary else {}
	var now := layout(st["party"])
	for k in now:
		cells[k] = now[k]
	cells[id] = {"row": row, "lane": lane}
	st["cells"] = cells
	if out != "":
		st["party"][st["party"].find(out)] = id
		swap_order(out, id)
	else:
		st["party"].append(id)
	Game.party_changed.emit()
	return true


static func swap_order(a: String, b: String) -> bool:
	var st := _st()
	if st.is_empty():
		return false
	var roster: Array = st.get("roster", [])
	var i := roster.find(a)
	var j := roster.find(b)
	if i < 0 or j < 0 or i == j:
		return false
	roster[i] = b
	roster[j] = a
	Game.party_changed.emit()
	return true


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


static func guests() -> Array:
	var st := _st()
	if st.is_empty() or not st.get("guests") is Array:
		return []
	return st["guests"]


static func is_guest(id: String) -> bool:
	return guests().has(id)


static func _unmark_guest(id: String) -> void:
	var st := _st()
	if st.is_empty() or not st.get("guests") is Array:
		return
	st["guests"] = (st["guests"] as Array).filter(func(x): return str(x) != id)


static func add_guest(id: String, level: int = -1) -> Dictionary:
	var st := _st()
	if st.is_empty() or id == "" or Db.characters.get(id, {}).is_empty():
		return {}
	if st["roster"].has(id):
		if not st["party"].has(id) and st["party"].size() < MAX_ACTIVE:
			st["party"].append(id)
			Game.party_changed.emit()
		return st["members"].get(id, {})
	if not st["members"].has(id):
		st["members"][id] = make_member(id, average_level() if level < 1 else level)
	else:
		var m: Dictionary = st["members"][id]
		var want := average_level() if level < 1 else level
		var guard := 0
		while int(m.get("level", 1)) < want and guard < 99:
			guard += 1
			Stats.gain_xp(m, Stats.xp_to_next(int(m.get("level", 1))))
		Stats.heal_full(m)
	if not st.get("guests") is Array:
		st["guests"] = []
	if not st["guests"].has(id):
		st["guests"].append(id)
	if not st["party"].has(id):
		if st["party"].size() >= MAX_ACTIVE:
			var hero := str(st.get("hero", "aren"))
			for i in range(st["party"].size() - 1, -1, -1):
				var pid := str(st["party"][i])
				if pid != hero and not st["guests"].has(pid):
					st["party"].remove_at(i)
					break
		st["party"].append(id)
	Game.party_changed.emit()
	return st["members"][id]


static func remove_guest(id: String) -> bool:
	var st := _st()
	if st.is_empty() or not is_guest(id):
		return false
	_unmark_guest(id)
	st["party"] = st["party"].filter(func(p): return p != id)
	for rid in st["roster"]:
		if st["party"].size() >= MAX_ACTIVE:
			break
		if not st["party"].has(rid):
			st["party"].append(rid)
	if st["party"].is_empty() and not st["roster"].is_empty():
		st["party"].append(st["roster"][0])
	Game.party_changed.emit()
	return true
