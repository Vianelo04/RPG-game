class_name Quests
extends RefCounted

const DIFF_MULT := {1: 1.0, 2: 1.8, 3: 3.0, 4: 4.5, 5: 7.0}

const TEXT := {
	"quest_new": {"pt": "Nova missão: {name}", "en": "New quest: {name}", "it": "Nuova missione: {name}", "es": "Nueva misión: {name}", "ja": "新クエスト：{name}"},
	"quest_updated": {"pt": "Missão atualizada: {name}", "en": "Quest updated: {name}", "it": "Missione aggiornata: {name}", "es": "Misión actualizada: {name}", "ja": "クエスト更新：{name}"},
	"quest_completed": {"pt": "Missão concluída: {name}", "en": "Quest complete: {name}", "it": "Missione completata: {name}", "es": "Misión completada: {name}", "ja": "クエスト達成：{name}"},
}

static var queue: Array = []
static var busy := false


static func defs() -> Dictionary:
	return Db.quests


static func store() -> Dictionary:
	var st: Dictionary = Game.state
	if st.is_empty():
		return {}
	if not st.get("quests") is Dictionary:
		st["quests"] = {}
	return st["quests"]


static func say(key: String, params: Dictionary) -> String:
	if I18n.has(key):
		return I18n.t(key, params)
	return I18n.tr_obj(TEXT.get(key, key), params)


static func _push(kind: String, q: Dictionary, key: String, extra: Dictionary = {}) -> Dictionary:
	var n := {"kind": kind, "quest_id": str(q.get("id", "")), "quest_kind": str(q.get("kind", "side")), "text": say(key, {"name": I18n.tr_obj(q.get("title", q.get("id", "")))})}
	n.merge(extra, true)
	queue.append(n)
	if queue.size() > 30:
		queue.pop_front()
	Game.on_quest_notice(n)
	return n


static func reward_for(quest: Variant) -> Dictionary:
	var q: Dictionary = defs().get(quest, {}) if (quest is String or quest is StringName) else (quest if quest is Dictionary else {})
	if q.is_empty():
		return {"gold": 0, "xp": 0, "items": {}, "multiplier": 1.0}
	var r: Dictionary = q.get("rewards", {}) if q.get("rewards") is Dictionary else {}
	var d := clampi(int(round(Stats.num(q.get("difficulty"), 1.0))), 1, 5)
	var m: float = DIFF_MULT[d]
	var items: Dictionary = (r.get("items", {}) as Dictionary).duplicate() if r.get("items") is Dictionary else {}
	var ex := Sides.extras(q)
	return {"gold": int(round(Stats.num(r.get("gold"), 0.0) * m)), "xp": int(round(Stats.num(r.get("xp"), 0.0) * m)), "items": items, "multiplier": m, "skills": ex["skills"], "unlocks": ex["unlocks"]}


static func _targets(t: Variant) -> Array:
	return t if t is Array else [t]


static func match_target(step_target: Variant, value: Variant) -> bool:
	if step_target == null or str(step_target) == "*" or str(step_target) == "any":
		return true
	return _targets(step_target).has(value)


static func event_matches(step: Dictionary, ev: Dictionary) -> bool:
	if step.is_empty() or ev.is_empty():
		return false
	var t := str(step.get("type", ""))
	var et := str(ev.get("type", ""))
	var tg = step.get("target")
	match t:
		"kill":
			return et == "kill" and match_target(tg, ev.get("enemy"))
		"boss":
			return (et == "boss" or et == "kill") and match_target(tg, ev.get("enemy"))
		"talk":
			return et == "talk" and match_target(tg, ev.get("npc"))
		"reach":
			return et == "reach" and match_target(tg, ev.get("map"))
		"flag":
			return et == "flag" and match_target(tg, ev.get("flag"))
		"collect":
			return et == "collect" and match_target(tg, ev.get("item"))
	return false


static func passive(step: Dictionary) -> int:
	if step.is_empty():
		return 0
	var t := str(step.get("type", ""))
	var need := int(Stats.num(step.get("count"), 1.0))
	if t == "flag":
		return need if Game.get_flag(str(step.get("target", ""))) else 0
	if t == "collect":
		var total := 0
		for id in _targets(step.get("target")):
			total += Inventory.count(str(id))
		return total
	if t == "reach" and step.get("target") != null and match_target(step.get("target"), Game.state.get("map")):
		return need
	return 0


static func _grant(q: Dictionary) -> Dictionary:
	var r := reward_for(q)
	var st: Dictionary = Game.state
	if st.is_empty():
		return r
	Game.add_gold(int(r["gold"]))
	var level_ups := []
	if int(r["xp"]) > 0:
		for m in Party.all_members():
			for e in Stats.gain_xp(m, r["xp"]):
				var ev: Dictionary = e.duplicate()
				ev["member_id"] = str(m.get("id", ""))
				level_ups.append(ev)
	for id in r["items"]:
		Inventory.add(str(id), int(r["items"][id]))
	Sides.grant(q)
	r["level_ups"] = level_ups
	return r


static func advance(id: String) -> void:
	var q: Dictionary = defs().get(id, {})
	var s: Dictionary = store().get(id, {})
	if q.is_empty() or s.is_empty() or s.get("status") != "active":
		return
	var steps: Array = q.get("steps", []) if q.get("steps") is Array else []
	var guard := 0
	while s["status"] == "active" and guard < 50:
		guard += 1
		var si := int(s.get("step", 0))
		if si >= steps.size():
			s["status"] = "done"
			var r := _grant(q)
			_push("done", q, "quest_completed", {"rewards": r})
			var nxt = q.get("next")
			if nxt is String and defs().has(nxt):
				start(nxt)
			_start_after()
			return
		var step: Dictionary = steps[si]
		var need := maxi(1, int(Stats.num(step.get("count"), 1.0)))
		var prog: Array = s["progress"]
		while prog.size() < steps.size():
			prog.append(0)
		prog[si] = maxi(int(Stats.num(prog[si], 0.0)), mini(need, passive(step)))
		if prog[si] < need:
			return
		prog[si] = need
		s["step"] = si + 1
		if s["step"] < steps.size():
			_push("update", q, "quest_updated", {"step": s["step"]})


static func _start_after() -> void:
	for qid in defs():
		var d: Dictionary = defs()[qid]
		var af = d.get("after")
		if not af is Array or (af as Array).is_empty() or store().has(qid):
			continue
		var ok := true
		for a in af:
			if status(str(a)) != "done":
				ok = false
				break
		if ok:
			start(str(qid))


static func start(id: String) -> bool:
	var q: Dictionary = defs().get(id, {})
	var all := store()
	if q.is_empty() or all.has(id):
		return false
	var prog := []
	for _s in q.get("steps", []):
		prog.append(0)
	all[id] = {"status": "active", "progress": prog, "step": 0}
	_push("start", q, "quest_new")
	advance(id)
	return true


static func notify(ev: Dictionary) -> void:
	if ev.is_empty() or not ev.has("type") or busy:
		return
	busy = true
	var all := store()
	for id in all.keys():
		var s: Dictionary = all[id]
		var q: Dictionary = defs().get(id, {})
		if q.is_empty() or s.get("status") != "active":
			continue
		var steps: Array = q.get("steps", [])
		var si := int(s.get("step", 0))
		if si < steps.size() and event_matches(steps[si], ev):
			s["progress"][si] = int(Stats.num(s["progress"][si], 0.0)) + maxi(1, int(round(Stats.num(ev.get("count"), 1.0))))
		advance(id)
	busy = false


static func recheck() -> void:
	if busy:
		return
	busy = true
	for id in store().keys():
		advance(id)
	busy = false


static func entry(id: String) -> Dictionary:
	var q: Dictionary = defs().get(id, {})
	var s: Dictionary = store().get(id, {})
	if q.is_empty() or s.is_empty():
		return {}
	var steps: Array = q.get("steps", [])
	var si := int(s.get("step", 0))
	var step: Dictionary = steps[si] if si < steps.size() else {}
	return {
		"id": id,
		"def": q,
		"state": s,
		"kind": str(q.get("kind", "side")),
		"status": str(s.get("status", "active")),
		"title": I18n.tr_obj(q.get("title", id)),
		"desc": I18n.tr_obj(q.get("desc", "")),
		"difficulty": int(Stats.num(q.get("difficulty"), 1.0)),
		"chapter": int(Stats.num(q.get("chapter"), 0.0)),
		"giver": q.get("giver"),
		"sq_type": Sides.sq_type(id),
		"step": step,
		"step_index": si,
		"step_text": I18n.tr_obj(step.get("text", "")) if not step.is_empty() else "",
		"progress": int(Stats.num(s["progress"][si], 0.0)) if not step.is_empty() and si < s["progress"].size() else 0,
		"need": maxi(1, int(Stats.num(step.get("count"), 1.0))) if not step.is_empty() else 0,
		"rewards": reward_for(q),
	}


static func active(kind: String = "") -> Array:
	var out := []
	for id in store().keys():
		var e := entry(id)
		if not e.is_empty() and e["status"] == "active" and (kind == "" or e["kind"] == kind):
			out.append(e)
	return out


static func all(kind: String = "") -> Array:
	var act := []
	var done := []
	for id in store().keys():
		var e := entry(id)
		if e.is_empty() or (kind != "" and e["kind"] != kind):
			continue
		if e["status"] == "active":
			act.append(e)
		else:
			done.append(e)
	return act + done


static func status(id: String) -> String:
	var s: Dictionary = store().get(id, {})
	return str(s.get("status", "")) if not s.is_empty() else ""


static func objective() -> String:
	var e := tracked_entry()
	if e.is_empty():
		return ""
	return e["step_text"] if e["step_text"] != "" else e["title"]


static func trackable() -> Array:
	var mains := []
	var sides := []
	for id in store().keys():
		if status(str(id)) != "active" or not defs().has(id):
			continue
		if str(defs()[id].get("kind", "side")) == "main":
			mains.append(str(id))
		else:
			sides.append(str(id))
	return mains + sides


static func default_tracked() -> String:
	var list := trackable()
	return str(list[0]) if not list.is_empty() else ""


static func track(id: String) -> bool:
	if Game.state.is_empty() or status(id) != "active":
		return false
	Game.state["tracked_quest"] = id
	return true


static func tracked() -> String:
	if Game.state.is_empty():
		return ""
	var id := str(Game.state.get("tracked_quest", ""))
	if id != "" and status(id) == "active":
		return id
	return default_tracked()


static func tracked_entry() -> Dictionary:
	var id := tracked()
	return entry(id) if id != "" else {}


static func cycle(dir: int = 1) -> String:
	var list := trackable()
	if list.is_empty():
		return ""
	var i := list.find(tracked())
	var nid := str(list[posmod(i + dir, list.size())]) if i >= 0 else str(list[0])
	track(nid)
	return nid


static func current_step(id: String) -> Dictionary:
	var q: Dictionary = defs().get(id, {})
	var s: Dictionary = store().get(id, {})
	if q.is_empty() or s.is_empty() or s.get("status") != "active":
		return {}
	var steps: Array = q.get("steps", []) if q.get("steps") is Array else []
	var si := int(s.get("step", 0))
	return steps[si] if si >= 0 and si < steps.size() and steps[si] is Dictionary else {}


static func step_marker(id: String) -> Dictionary:
	var m = current_step(id).get("marker")
	if not m is Dictionary or not Db.maps.has(str(m.get("map", ""))):
		return {}
	return {"map": str(m["map"]), "x": int(m.get("x", 0)), "y": int(m.get("y", 0)), "w": maxi(1, int(m.get("w", 1))), "h": maxi(1, int(m.get("h", 1)))}


static func pop_notice() -> Variant:
	if queue.is_empty():
		return null
	return queue.pop_front()


static func reset() -> void:
	queue.clear()
	busy = false
