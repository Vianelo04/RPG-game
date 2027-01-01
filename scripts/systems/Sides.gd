class_name Sides
extends RefCounted

const WORLD_KEYS := ["npcs", "triggers", "signs", "warps", "chests", "patches", "pecas"]
const TYPES := ["favor", "historia"]
const MASTER_LEVEL := 4

static var _cfg: Dictionary = {}


static func cfg() -> Dictionary:
	if _cfg.is_empty():
		var d = _read("res://data/sides.json")
		_cfg = d if d is Dictionary else {"loaded": true}
	return _cfg


static func _read(path: String) -> Variant:
	if not FileAccess.file_exists(path):
		return null
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return null
	var json := JSON.new()
	var ok := json.parse(f.get_as_text())
	f.close()
	if ok != OK:
		push_warning("JSON parse failed: %s line %d" % [path, json.get_error_line()])
		return null
	return _norm(json.data)


static func _norm(v: Variant) -> Variant:
	if v is Dictionary:
		var out := {}
		for k in v:
			out[k] = _norm(v[k])
		return out
	if v is Array:
		var arr := []
		for x in v:
			arr.append(_norm(x))
		return arr
	if v is float and is_finite(v) and v == floorf(v) and absf(v) < 1.0e15:
		return int(v)
	return v


static func register(maps: Dictionary, quests: Dictionary, items: Dictionary, scripts: Dictionary = {}) -> void:
	var c := cfg()
	var inj = c.get("inject", {})
	if inj is Dictionary:
		for mid in inj:
			if maps.get(mid) is Dictionary and inj[mid] is Dictionary:
				_inject_map(maps[mid], inj[mid])
	var meta = c.get("meta", {})
	if meta is Dictionary:
		for qid in meta:
			if quests.get(qid) is Dictionary and meta[qid] is Dictionary:
				for k in meta[qid]:
					if not (quests[qid] as Dictionary).has(k):
						quests[qid][k] = meta[qid][k]
	var sb = c.get("scriptBefore", {})
	if sb is Dictionary:
		for sid in sb:
			if scripts.get(sid) is Array and sb[sid] is Dictionary:
				_insert_before(scripts[sid], str(sb[sid].get("key", "")), sb[sid].get("cmds", []))
	_register_master(items)


static func _insert_before(list: Array, key: String, cmds: Variant) -> void:
	if not cmds is Array:
		return
	var at := list.size()
	for i in list.size():
		if list[i] is Dictionary and (list[i] as Dictionary).has(key):
			at = i
			break
	var add: Array = (cmds as Array).duplicate(true)
	add.reverse()
	for c in add:
		list.insert(at, c)


static func _inject_map(m: Dictionary, add: Dictionary) -> void:
	for key in WORLD_KEYS:
		if add.get(key) is Array:
			if not m.get(key) is Array:
				m[key] = []
			for e in add[key]:
				m[key].append(e.duplicate(true) if e is Dictionary else e)
	var ss = add.get("setScript")
	var ln = add.get("lines")
	for n in m.get("npcs", []):
		if not n is Dictionary:
			continue
		var nid := str(n.get("id", ""))
		if ss is Dictionary and ss.has(nid):
			n["script"] = str(ss[nid])
		if ln is Dictionary and ln.get(nid) is Array:
			var cur: Array = n.get("lines_by_flag", []) if n.get("lines_by_flag") is Array else []
			n["lines_by_flag"] = (ln[nid] as Array).duplicate(true) + cur
	var tc = add.get("triggerConds")
	if tc is Dictionary:
		for t in m.get("triggers", []):
			if t is Dictionary and t.get("script") is String and tc.has(str(t["script"])):
				var cur = t.get("cond")
				var extra = tc[str(t["script"])]
				if cur == null:
					t["cond"] = extra
				elif cur is Array:
					t["cond"] = (cur as Array) + [extra]
				else:
					t["cond"] = [cur, extra]


static func _register_master(items: Dictionary) -> void:
	var kinds: Array = cfg().get("master", {}).get("kinds", ["weapon"])
	var base_ids := []
	for id in items:
		var it = items[id]
		if it is Dictionary and kinds.has(str(it.get("kind", ""))) and not it.has("upgradeOf") and not bool(it.get("legend", false)):
			base_ids.append(id)
	for id in base_ids:
		var vid := "%s_up%d" % [id, MASTER_LEVEL]
		if items.has(vid):
			continue
		var it: Dictionary = items[id]
		var v: Dictionary = it.duplicate(true)
		v["id"] = vid
		v["upgradeOf"] = id
		v["upgradeLevel"] = MASTER_LEVEL
		var nm = it.get("name", id)
		var nn := {}
		var tag: Dictionary = cfg().get("master", {}).get("tag", {})
		for l in ["pt", "en", "it", "es", "ja"]:
			nn[l] = "%s %s" % [str(nm.get(l, nm.get("pt", id))) if nm is Dictionary else str(nm), str(tag.get(l, "+4"))]
		v["name"] = nn
		if it.get("stats") is Dictionary:
			var stv := {}
			for k in it["stats"]:
				var x = it["stats"][k]
				if (x is int or x is float) and float(x) > 0.0:
					if float(x) < 1.0:
						stv[k] = snappedf(float(x) * (1.0 + 0.15 * MASTER_LEVEL), 0.001)
					else:
						stv[k] = int(x) + maxi(MASTER_LEVEL + 1, int(round(float(x) * 0.15 * MASTER_LEVEL)))
				else:
					stv[k] = x
			v["stats"] = stv
		v["price"] = int(int(it.get("price", 0)) * 3.0)
		v["sell"] = int(int(it.get("sell", int(it.get("price", 0)) / 2)) * 3.0)
		items[vid] = v


static func master_open() -> bool:
	return not Game.state.is_empty() and ScriptRunner.eval_cond(cfg().get("master", {}).get("cond", {"flag": "aco_mestres"}))


static func master_cost(id: String, base_id: String) -> Dictionary:
	if not master_open():
		return {}
	var it: Dictionary = Db.items.get(id, {})
	var kinds: Array = cfg().get("master", {}).get("kinds", ["weapon"])
	if not kinds.has(str(it.get("kind", ""))):
		return {}
	var vid := "%s_up%d" % [base_id, MASTER_LEVEL]
	if not Db.items.has(vid):
		return {}
	var t: Dictionary = cfg().get("master", {}).get("cost", {})
	var base: Dictionary = Db.items.get(base_id, {})
	var gold := maxi(int(t.get("minGold", 600)), int(float(base.get("price", 100)) * float(t.get("goldFactor", 1.5))))
	return {"level": MASTER_LEVEL, "gold": gold, "mats": (t.get("mats", {}) as Dictionary).duplicate(), "to": vid}


static func sq_type(qid: String) -> String:
	var q: Dictionary = Db.quests.get(qid, {})
	if q.is_empty() or str(q.get("kind", "side")) == "main":
		return ""
	var t := str(q.get("sqType", ""))
	if TYPES.has(t):
		return t
	return "historia" if str(q.get("type", "")) == "historia" else "favor"


static func companion(qid: String) -> String:
	return str(Db.quests.get(qid, {}).get("companion", ""))


static func changes_text(qid: String) -> String:
	var ch = Db.quests.get(qid, {}).get("changes")
	return I18n.tr_obj(ch) if ch != null else ""


static func shop_extra(shop_id: String) -> Array:
	var out := []
	var all = cfg().get("shopExtra", {})
	if not all is Dictionary or not all.get(shop_id) is Array or Game.state.is_empty():
		return out
	for e in all[shop_id]:
		if e is Dictionary and ScriptRunner.eval_cond(e.get("cond")):
			for id in e.get("items", []):
				if not out.has(str(id)):
					out.append(str(id))
	return out


static func battle_mod(enemies: Array) -> Dictionary:
	var list: Array = enemies.duplicate()
	var notes := []
	if Game.state.is_empty():
		return {"enemies": list, "notes": notes}
	for m in cfg().get("battleMods", []):
		if not m is Dictionary or not list.has(str(m.get("match", ""))):
			continue
		if not ScriptRunner.eval_cond(m.get("cond")):
			continue
		var changed := false
		for r in m.get("remove", []):
			var i := list.find(str(r))
			if i >= 0 and list.size() > 1:
				list.remove_at(i)
				changed = true
		if changed and m.get("note") != null:
			notes.append(I18n.tr_obj(m["note"]))
	return {"enemies": list, "notes": notes}


static func extras(q: Dictionary) -> Dictionary:
	var r: Dictionary = q.get("rewards", {}) if q.get("rewards") is Dictionary else {}
	var sk: Dictionary = r.get("skills", {}) if r.get("skills") is Dictionary else {}
	var un: Array = r.get("unlocks", []) if r.get("unlocks") is Array else []
	return {"skills": sk.duplicate(), "unlocks": un.duplicate()}


static func grant(q: Dictionary) -> void:
	var ex := extras(q)
	for f in ex["unlocks"]:
		Game.set_flag(str(f), true)
	for mid in ex["skills"]:
		learn(str(mid), str(ex["skills"][mid]))
	var sets = q.get("sets")
	if sets is Array:
		for f in sets:
			Game.set_flag(str(f), true)


static func learn(member_id: String, sid: String) -> bool:
	var m := Party.member(member_id)
	if m.is_empty() or not Db.skills.has(sid):
		return false
	if not m.get("skills") is Dictionary:
		m["skills"] = {}
	m["skills"][sid] = maxi(1, int(Stats.num(m["skills"].get(sid), 0.0)))
	if m.get("equipped") is Array and not (m["equipped"] as Array).has(sid) and (m["equipped"] as Array).size() < Progression.MAX_EQUIP:
		m["equipped"].append(sid)
	return true


static func reward_lines(q: Dictionary) -> Array:
	var out := []
	var ex := extras(q)
	for mid in ex["skills"]:
		out.append(I18n.t("sd_reward_skill", {"name": Db.char_name(str(mid)), "skill": I18n.tr_obj(Db.skill(str(ex["skills"][mid])).get("name", ""))}))
	for f in ex["unlocks"]:
		for cid in Db.combos:
			if str(Db.combos[cid].get("unlock_flag", "")) == str(f):
				out.append(I18n.t("sd_reward_combo", {"name": I18n.tr_obj(Db.combos[cid].get("name", cid))}))
	var perk = q.get("perk")
	if perk != null:
		out.append(I18n.tr_obj(perk))
	return out
