extends Node

signal saved(slot: int)
signal loaded(slot: int)

const SLOTS := [1, 2, 3]
const VERSION := 1
const TEST_SAVE := "res://data/teste/save_meio.json"
const TEST_MARK := "user://teste_meio.txt"


func _ready() -> void:
	if OS.has_feature("teste"):
		install_test_save()


func install_test_save() -> int:
	if FileAccess.file_exists(TEST_MARK) or not FileAccess.file_exists(TEST_SAVE):
		return -1
	for slot in [3, 2, 1]:
		if FileAccess.file_exists(path_for(slot)):
			continue
		var f := FileAccess.open(path_for(slot), FileAccess.WRITE)
		if f == null:
			return -1
		f.store_string(FileAccess.get_file_as_string(TEST_SAVE))
		f.close()
		var mark := FileAccess.open(TEST_MARK, FileAccess.WRITE)
		if mark != null:
			mark.store_string("1")
			mark.close()
		return slot
	return -1


func path_for(slot: int) -> String:
	return "user://save_%d.json" % slot


func _read(slot: int) -> Dictionary:
	var p := path_for(slot)
	if not FileAccess.file_exists(p):
		return {}
	var f := FileAccess.open(p, FileAccess.READ)
	if f == null:
		return {}
	var txt := f.get_as_text()
	f.close()
	var json := JSON.new()
	if json.parse(txt) != OK:
		return {}
	var d = Db.normalize(json.data)
	return d if d is Dictionary else {}


func hero_level(st: Dictionary) -> int:
	var members: Dictionary = st.get("members", {}) if st.get("members") is Dictionary else {}
	var hero: Dictionary = members.get(str(st.get("hero", "aren")), {})
	if hero.is_empty() and st.get("party") is Array and not st["party"].is_empty():
		hero = members.get(str(st["party"][0]), {})
	return int(hero.get("level", 1)) if not hero.is_empty() else 1


func save(slot: int) -> bool:
	if Game.state.is_empty():
		return false
	var st: Dictionary = Game.state
	var data := {
		"version": VERSION,
		"time": int(Time.get_unix_time_from_system()),
		"level": hero_level(st),
		"map": st.get("map", ""),
		"place": Db.map_name(str(st.get("map", ""))),
		"playtime": float(st.get("playtime", 0.0)),
		"gold": int(st.get("gold", 0)),
		"party": (st.get("party", []) as Array).duplicate(),
		"hero_name": str(st.get("hero_name", Game.DEFAULT_HERO)),
		"state": st,
	}
	var f := FileAccess.open(path_for(slot), FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(JSON.stringify(data))
	f.close()
	saved.emit(slot)
	return true


func normalize_state(st: Dictionary) -> Dictionary:
	var defaults := {
		"hero": "aren", "hero_name": Game.DEFAULT_HERO, "members": {}, "inventory": {}, "flags": {}, "quests": {},
		"fastTravel": {"unlocked": false, "points": []}, "playtime": 0.0, "stats": {"battles": 0, "steps": 0},
		"tutorialDone": {}, "tutorials_seen": {}, "journal": [], "gold": 0, "repel": 0, "fieldBuffs": [], "fame": 0,
		"map": "vila_aurora", "x": 10, "y": 12, "dir": "down",
	}
	for k in defaults:
		if not st.has(k) or st[k] == null:
			st[k] = defaults[k]
	if not st.get("party") is Array or st["party"].is_empty():
		st["party"] = [st["hero"]]
	if not st.get("roster") is Array:
		st["roster"] = (st["party"] as Array).duplicate()
	st["playtime"] = float(st["playtime"])
	Progression.migrate(st)
	return st


func load(slot: int) -> bool:
	var d := _read(slot)
	if d.is_empty() or not d.get("state") is Dictionary:
		return false
	Game.state = normalize_state(d["state"])
	Quests.reset()
	Legend.sync_save(Game.state)
	Game.battle_ctx = {}
	Game.gold_changed.emit(Game.gold())
	Game.party_changed.emit()
	loaded.emit(slot)
	return true


func exists(slot: int) -> bool:
	return not _read(slot).is_empty()


func remove(slot: int) -> bool:
	var p := path_for(slot)
	if not FileAccess.file_exists(p):
		return false
	return DirAccess.remove_absolute(ProjectSettings.globalize_path(p)) == OK


func list() -> Array:
	var out := []
	for slot in SLOTS:
		var d := _read(slot)
		if d.is_empty() or not d.get("state") is Dictionary:
			out.append({"slot": slot, "exists": false, "time": 0, "level": 0, "place": "", "playtime": 0.0, "hero_name": "", "gold": 0, "party": []})
			continue
		var map_id := str(d.get("map", ""))
		var place := Db.map_name(map_id) if Db.maps.has(map_id) else str(d.get("place", ""))
		out.append({
			"slot": slot,
			"exists": true,
			"time": int(d.get("time", 0)),
			"level": int(d.get("level", 1)),
			"place": place,
			"playtime": float(d.get("playtime", 0.0)),
			"hero_name": str(d.get("hero_name", Game.DEFAULT_HERO)),
			"gold": int(d.get("gold", 0)),
			"party": d.get("party", []),
		})
	return out


func latest() -> int:
	var best := -1
	var best_time := -1
	for e in list():
		if e["exists"] and int(e["time"]) > best_time:
			best_time = int(e["time"])
			best = int(e["slot"])
	return best


func has_any() -> bool:
	return latest() >= 0


func format_time(unix: int) -> String:
	if unix <= 0:
		return ""
	var dt := Time.get_datetime_dict_from_unix_time(unix + int(Time.get_time_zone_from_system().get("bias", 0)) * 60)
	return "%04d-%02d-%02d %02d:%02d" % [dt["year"], dt["month"], dt["day"], dt["hour"], dt["minute"]]


func format_playtime(seconds: float) -> String:
	var s := int(seconds)
	return "%d:%02d:%02d" % [s / 3600, (s / 60) % 60, s % 60]
