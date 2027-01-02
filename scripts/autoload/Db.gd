extends Node

var items: Dictionary = {}
var skills: Dictionary = {}
var skill_trees: Dictionary = {}
var classes: Dictionary = {}
var enemies: Dictionary = {}
var encounters: Dictionary = {}
var characters: Dictionary = {}
var quests: Dictionary = {}
var maps: Dictionary = {}
var scripts: Dictionary = {}
var journal: Dictionary = {}
var shops: Dictionary = {}
var fast_travel_points: Array = []
var tiers: Dictionary = {}
var tutorials: Dictionary = {}
var combos: Dictionary = {}
var bonds: Dictionary = {}
var loaded := false


func _init() -> void:
	load_all()


func load_all() -> void:
	items = _dict("items")
	skills = _dict("skills")
	skill_trees = _dict("skillTrees")
	classes = _dict("classes")
	enemies = _dict("enemies")
	encounters = _dict("encounters")
	characters = _dict("characters")
	quests = _dict("quests")
	maps = _dict("maps")
	scripts = _dict("scripts")
	journal = _dict("journal")
	shops = _dict("shops")
	tiers = _dict("tiers")
	tutorials = _dict("tutorials")
	combos = _dict("combos")
	bonds = _dict("bonds")
	Towns.register_upgrades(items)
	var ftp = read_json("res://data/fastTravelPoints.json")
	fast_travel_points = ftp if ftp is Array else []
	var fdir := DirAccess.open("res://data/fastTravelPoints")
	if fdir:
		var ffiles := Array(fdir.get_files())
		ffiles.sort()
		for f in ffiles:
			if f.ends_with(".json"):
				var extra = read_json("res://data/fastTravelPoints/%s" % f)
				if extra is Array:
					fast_travel_points.append_array(extra)
	Postgame.register(maps, skill_trees, fast_travel_points)
	Sides.register(maps, quests, items, scripts)
	loaded = true


func _dict(name: String) -> Dictionary:
	var path := "res://data/%s.json" % name
	var out: Dictionary = {}
	if FileAccess.file_exists(path):
		var v = read_json(path)
		if v is Dictionary:
			out = v
	var dir := DirAccess.open("res://data/%s" % name)
	if dir:
		var files := Array(dir.get_files())
		files.sort()
		for f in files:
			if f.ends_with(".json"):
				var extra = read_json("res://data/%s/%s" % [name, f])
				if extra is Dictionary:
					out.merge(extra, true)
	return out


static func read_json(path: String) -> Variant:
	if not FileAccess.file_exists(path):
		return null
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return null
	var txt := f.get_as_text()
	f.close()
	var json := JSON.new()
	if json.parse(txt) != OK:
		push_warning("JSON parse failed: %s line %d" % [path, json.get_error_line()])
		return null
	return normalize(json.data)


static func normalize(v: Variant) -> Variant:
	if v is Dictionary:
		var out := {}
		for k in v:
			out[k] = normalize(v[k])
		return out
	if v is Array:
		var arr := []
		arr.resize(v.size())
		for i in v.size():
			arr[i] = normalize(v[i])
		return arr
	if v is float and is_finite(v) and v == floorf(v) and absf(v) < 1.0e15:
		return int(v)
	return v


func item(id: String) -> Dictionary:
	return items.get(id, {})


func skill(id: String) -> Dictionary:
	return skills.get(id, {})


func enemy(id: String) -> Dictionary:
	return enemies.get(id, {})


func character(id: String) -> Dictionary:
	return characters.get(id, {})


func quest(id: String) -> Dictionary:
	return quests.get(id, {})


func map(id: String) -> Dictionary:
	return maps.get(id, {})


func class_def(id: String) -> Dictionary:
	return classes.get(id, {})


func shop(id: String) -> Dictionary:
	return shops.get(id, {})


func script_cmds(id: String) -> Array:
	var s = scripts.get(id, [])
	return s if s is Array else []


func char_name(id: String) -> String:
	if id == "aren" or (Game.state.has("hero") and id == str(Game.state.get("hero", ""))):
		return Game.hero_name()
	var ch: Dictionary = characters.get(id, {})
	if ch.is_empty():
		return id
	return I18n.tr_obj(ch.get("name", id))


func item_icon(id: String, fallback: String = "potion") -> String:
	var it: Dictionary = items.get(id, {})
	var art := str(it.get("upgradeOf", id))
	return "item:" + art if Art.has_item_icon(art) else str(it.get("icon", fallback))


func item_name(id: String) -> String:
	var it: Dictionary = items.get(id, {})
	return I18n.tr_obj(it.get("name", id)) if not it.is_empty() else id


func skill_name(id: String) -> String:
	var sk: Dictionary = skills.get(id, {})
	return I18n.tr_obj(sk.get("name", id)) if not sk.is_empty() else id


func enemy_name(id: String) -> String:
	var e: Dictionary = enemies.get(id, {})
	return I18n.tr_obj(e.get("name", id)) if not e.is_empty() else id


func map_name(id: String) -> String:
	var m: Dictionary = maps.get(id, {})
	return I18n.tr_obj(m.get("name", id)) if not m.is_empty() else id


func tier_color(tier: String) -> Color:
	var t: Dictionary = tiers.get(tier, {})
	var c = t.get("color", "#c8c8c8")
	return Color.from_string(str(c), Color(0.78, 0.78, 0.78))


func tier_name(tier: String) -> String:
	var t: Dictionary = tiers.get(tier, {})
	return I18n.tr_obj(t.get("name", tier)) if not t.is_empty() else tier


func tier_rank(tier: String) -> int:
	var t: Dictionary = tiers.get(tier, {})
	return int(t.get("rank", 0))


func char_color(id: String) -> Color:
	var ch: Dictionary = characters.get(id, {})
	if ch.has("color"):
		return Color.from_string(str(ch["color"]), Color.WHITE)
	var look = ch.get("look", {})
	if look is Dictionary and look.has("accent"):
		return Color.from_string(str(look["accent"]), Color.WHITE)
	var cls: Dictionary = classes.get(str(ch.get("classId", "")), {})
	if cls.has("color"):
		return Color.from_string(str(cls["color"]), Color.WHITE)
	return Color(0.85, 0.72, 0.4)
