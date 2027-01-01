class_name WorldInfo
extends RefCounted

const TS := 32
const GROUND_BY_SET := {"grass": "grass", "town": "grass", "forest": "grass", "cave": "floor", "snow": "snow", "desert": "sand", "castle": "floor", "ruins": "floor", "interior": "floor", "void": "floor"}
const BG_BY_SET := {"grass": "field", "town": "town", "forest": "forest", "cave": "cave", "snow": "snow", "desert": "desert", "castle": "castle", "ruins": "ruins", "interior": "town", "void": "void"}
const BG_BY_MAP := {"costa_leste": "coast", "gruta_farol": "grotto", "vale_fundo": "vale", "celeiro_vale": "vale", "pedreira_funda": "quarry", "ermo_ambar": "amber", "torre_ventos": "windtower", "norte_claro": "north", "poco_cinza": "ashwell", "abismo_auroras_1": "abyss", "abismo_auroras_2": "abyss", "abismo_auroras_3": "abyss", "torre_aurora": "auratower", "torre_corredor": "auratower"}
const ART_BY_MAP := {
	"costa_leste": "coast", "vale_fundo": "valley", "norte_claro": "north", "jardim_boreal": "garden",
	"gruta_farol": "grotto", "pedreira_funda": "quarry", "torre_ventos": "windtower", "santuario_veu": "sanctuary",
	"torre_aurora": "aurora", "torre_corredor": "aurora", "abismo_auroras_1": "abyss", "abismo_auroras_2": "abyss", "abismo_auroras_3": "abyss",
	"taverna": "tavern", "ferraria": "forge", "forja_durval": "forge", "academia_lumen": "academy",
}
const BASE_BGS := ["field", "forest", "cave", "town", "snow", "desert", "castle", "ruins", "void"]
const LAYOUT := {
	"vila_aurora": Vector2(0.2, 0.74),
	"trilha_vagalumes": Vector2(0.4, 0.7),
	"bosque_sussurrante": Vector2(0.43, 0.47),
	"porto_lumen": Vector2(0.68, 0.76),
	"cavernas_cristal": Vector2(0.78, 0.5),
	"picos_gelidos": Vector2(0.56, 0.26),
	"fortaleza_rubra": Vector2(0.82, 0.18),
	"ruinas_celestes": Vector2(0.32, 0.2),
	"santuario_veu": Vector2(0.14, 0.12),
}

static var _parent_cache: Dictionary = {}
static var _script_text: Dictionary = {}


static func bg_for_map(id: String) -> String:
	var def: Dictionary = Db.maps.get(id, {})
	if BG_BY_MAP.has(id):
		return str(BG_BY_MAP[id])
	if def.has("battleBg"):
		return str(def["battleBg"])
	return str(BG_BY_SET.get(str(def.get("tileset", "grass")), "field"))


static func is_interior(id: String) -> bool:
	var m: Dictionary = Db.map(id)
	return str(m.get("tileset", "")) == "interior" or m.get("secret", false)


static func parent_map(id: String) -> String:
	if not is_interior(id):
		return id
	if _parent_cache.has(id):
		return _parent_cache[id]
	var out := id
	for mid in Db.maps:
		if mid == id or is_interior(mid):
			continue
		for w in Db.maps[mid].get("warps", []):
			if str(w.get("to", "")) == id:
				out = mid
	_parent_cache[id] = out
	return out


static func region_maps() -> Array:
	var out := []
	for id in Db.maps:
		if not is_interior(id):
			out.append(id)
	return out


static func layout_pos(id: String) -> Vector2:
	for p in Db.fast_travel_points:
		if p is Dictionary and str(p.get("map", "")) == id:
			return Vector2(float(p.get("x", 0.5)), float(p.get("y", 0.5)))
	if LAYOUT.has(id):
		return LAYOUT[id]
	var wp = Db.map(id).get("worldPos")
	if wp is Array and wp.size() >= 2:
		return Vector2(float(wp[0]), float(wp[1]))
	var ids := region_maps()
	var i := ids.find(id)
	return Vector2(0.15 + 0.7 * float(i) / maxf(1.0, ids.size() - 1.0), 0.5)


static func links(id: String) -> Array:
	var out := []
	for w in Db.map(id).get("warps", []):
		var to := str(w.get("to", ""))
		if to != "" and not out.has(to) and Db.maps.has(to):
			out.append(to)
	return out


static func region_links() -> Array:
	var out := []
	var seen := {}
	for id in region_maps():
		for to in links(id):
			var p := parent_map(to)
			if p == id:
				continue
			var key := "%s|%s" % [id, p] if id < p else "%s|%s" % [p, id]
			if seen.has(key):
				continue
			seen[key] = true
			out.append([id, p])
	return out


static func visited(id: String) -> bool:
	var v = Game.state.get("visited", {})
	if v is Dictionary and v.has(id):
		return true
	return str(Game.state.get("map", "")) == id


static func mark_visited(id: String) -> void:
	if Game.state.is_empty():
		return
	if not Game.state.get("visited") is Dictionary:
		Game.state["visited"] = {}
	Game.state["visited"][id] = true


static func ft_points() -> Array:
	var ft = Game.state.get("fastTravel", {})
	if not ft is Dictionary:
		return []
	var pts = ft.get("points", [])
	return pts if pts is Array else []


static func ft_unlocked() -> bool:
	var ft = Game.state.get("fastTravel", {})
	return ft is Dictionary and bool(ft.get("unlocked", false))


static func ft_name(id: String) -> String:
	for p in Db.fast_travel_points:
		if p is Dictionary and str(p.get("map", "")) == id:
			return I18n.tr_obj(p.get("name", id))
	return Db.map_name(id)


static func waystone_pos(id: String) -> Vector2i:
	var m: Dictionary = Db.map(id)
	var w = m.get("waystone")
	if w is Dictionary:
		return Vector2i(int(w.get("x", 0)), int(w.get("y", 0)))
	return Vector2i(-1, -1)


static func script_text(script_id: String) -> String:
	if _script_text.has(script_id):
		return _script_text[script_id]
	var s := JSON.stringify(Db.scripts.get(script_id, []))
	_script_text[script_id] = s
	return s


static func _map_refs_text(id: String, needle: String) -> bool:
	var m: Dictionary = Db.map(id)
	var srcs := []
	for n in m.get("npcs", []):
		srcs.append(str(n.get("script", "")))
	for t in m.get("triggers", []):
		srcs.append(str(t.get("script", "")))
	for s in m.get("signs", []):
		srcs.append(str(s.get("script", "")))
	if m.get("onEnter") is String:
		srcs.append(str(m["onEnter"]))
	for s in srcs:
		if s != "" and script_text(s).find(needle) >= 0:
			return true
	return false


static func npc_map(npc: String) -> String:
	var best := ""
	for id in Db.maps:
		for n in Db.maps[id].get("npcs", []):
			if str(n.get("id", "")) == npc or str(n.get("char", "")) == npc:
				if ScriptRunner.eval_cond(n.get("cond")):
					return id
				if best == "":
					best = id
	return best


static func objective_entry() -> Dictionary:
	return Quests.tracked_entry()


static func objective_marker() -> Dictionary:
	var id := Quests.tracked()
	return Quests.step_marker(id) if id != "" else {}


static func objective_title() -> String:
	var e := objective_entry()
	return str(e.get("title", "")) if not e.is_empty() else ""


static func objective_dest() -> String:
	var om := objective_map()
	var cur := str(Game.state.get("map", ""))
	if om == "" or cur == "" or om == cur:
		return ""
	return Db.map_name(om)


static func marker_rect(mk: Dictionary) -> Rect2i:
	if mk.is_empty():
		return Rect2i()
	return Rect2i(int(mk["x"]), int(mk["y"]), int(mk["w"]), int(mk["h"]))


static func map_size(id: String) -> Vector2i:
	var rows = Db.map(id).get("rows", [])
	if not rows is Array or rows.is_empty():
		return Vector2i.ONE
	return Vector2i(maxi(1, str(rows[0]).length()), rows.size())


static func compass(id: String, rect: Rect2i) -> String:
	var sz := map_size(id)
	var c := Vector2(rect.position) + Vector2(rect.size) * 0.5
	var fx := c.x / float(sz.x)
	var fy := c.y / float(sz.y)
	var ns := "n" if fy < 0.36 else ("s" if fy > 0.64 else "")
	var ew := "w" if fx < 0.36 else ("e" if fx > 0.64 else "")
	var k := ns + ew
	return k if k != "" else "c"


static func hint_text(quest_id: String) -> String:
	var mk := Quests.step_marker(quest_id)
	var e := Quests.entry(quest_id)
	if e.is_empty():
		return ""
	var title := str(e.get("title", ""))
	if mk.is_empty():
		var om := objective_map() if quest_id == Quests.tracked() else ""
		if om == "":
			return I18n.t("guide_hint_none", {"quest": title})
		return I18n.t("guide_hint_map", {"quest": title, "place": Db.map_name(om)})
	var place := Db.map_name(str(mk["map"]))
	var parent := parent_map(str(mk["map"]))
	if parent != str(mk["map"]):
		place = "%s (%s)" % [place, Db.map_name(parent)]
	var side := I18n.t("guide_dir_" + compass(str(mk["map"]), marker_rect(mk)))
	return I18n.t("guide_hint", {"quest": title, "place": place, "side": side})


static func objective_text() -> String:
	return Quests.objective()


static func objective_npc() -> String:
	var e := objective_entry()
	if e.is_empty():
		return ""
	var step: Dictionary = e.get("step", {})
	if str(step.get("type", "")) == "talk":
		return str(step.get("target", ""))
	return ""


static func objective_map() -> String:
	var e := objective_entry()
	if e.is_empty():
		return ""
	var step: Dictionary = e.get("step", {})
	var t := str(step.get("type", ""))
	var tg = step.get("target")
	var target := str(tg[0]) if tg is Array and not tg.is_empty() else str(tg)
	var mk := objective_marker()
	if not mk.is_empty():
		return str(mk["map"])
	if step.has("map") and Db.maps.has(str(step["map"])):
		return str(step["map"])
	match t:
		"reach":
			return target if Db.maps.has(target) else ""
		"talk":
			return npc_map(target)
		"kill":
			for id in Db.maps:
				var enc = Db.maps[id].get("encounters")
				if enc is Dictionary:
					var groups = Db.encounters.get(str(enc.get("region", "")), [])
					if groups is Array:
						for g in groups:
							if g is Dictionary and (g.get("enemies", []) as Array).has(target):
								return id
	var needle := "\"%s\"" % target
	var cur := str(Game.state.get("map", ""))
	if cur != "" and _map_refs_text(cur, needle):
		return cur
	for id in Db.maps:
		if _map_refs_text(id, needle):
			return id
	if t == "collect":
		for id in Db.maps:
			for c in Db.maps[id].get("chests", []):
				if str(c.get("item", "")) == target:
					return id
	return ""


static func next_warp_toward(from_map: String, to_map: String) -> Dictionary:
	if from_map == "" or to_map == "" or from_map == to_map:
		return {}
	var prev := {from_map: ""}
	var first := {}
	var queue := [from_map]
	while not queue.is_empty():
		var cur: String = queue.pop_front()
		for w in Db.map(cur).get("warps", []):
			var to := str(w.get("to", ""))
			if to == "" or prev.has(to) or not Db.maps.has(to):
				continue
			prev[to] = cur
			first[to] = w if cur == from_map else first[cur]
			if to == to_map:
				return first[to]
			queue.append(to)
	return {}


static func art_set(map_id: String, tileset: String) -> String:
	var d: Dictionary = Db.map(map_id) if Db.maps.has(map_id) else {}
	return str(d.get("art", ART_BY_MAP.get(map_id, tileset)))
