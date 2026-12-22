class_name Inventory
extends RefCounted

const TIER_RANK := {"common": 1, "rare": 2, "superrare": 3, "legendary": 4, "divine": 5}
const KIND_ORDER := {"consumable": 1, "weapon": 2, "armor": 3, "clothes": 4, "griffin": 5, "accessory": 6, "relic": 7, "key": 8}
const FAST_TRAVEL_SCENE := "res://scenes/world/FastTravel.tscn"
const CATEGORIES := ["cura", "batalha", "exploracao", "bonus", "equipamento", "chave"]
const EQUIP_KINDS := ["weapon", "armor", "clothes", "griffin", "accessory"]
const BATTLE_CATEGORIES := ["cura", "batalha"]
const SORTS := ["recent", "type", "rarity", "name"]

const MSG := {
	"used": {"pt": "{item} usado.", "en": "Used {item}.", "it": "{item} usato.", "es": "Usaste {item}.", "ja": "{item}を使った。"},
	"no_effect": {"pt": "Não teve efeito.", "en": "It had no effect.", "it": "Non ha avuto effetto.", "es": "No tuvo efecto.", "ja": "効果がなかった。"},
	"no_item": {"pt": "Você não tem esse item.", "en": "You don't have that item.", "it": "Non hai questo oggetto.", "es": "No tienes ese objeto.", "ja": "そのアイテムを持っていない。"},
	"not_field": {"pt": "Não pode ser usado aqui.", "en": "It can't be used here.", "it": "Non si può usare qui.", "es": "No se puede usar aquí.", "ja": "ここでは使えない。"},
	"camp": {"pt": "O grupo acampou e recuperou todas as forças.", "en": "The party made camp and fully recovered.", "it": "Il gruppo si è accampato e ha recuperato tutte le forze.", "es": "El grupo acampó y recuperó todas sus fuerzas.", "ja": "野営して仲間全員が全回復した。"},
	"repel": {"pt": "Os monstros vão evitar você por {steps} passos.", "en": "Monsters will avoid you for {steps} steps.", "it": "I mostri ti eviteranno per {steps} passi.", "es": "Los monstruos te evitarán durante {steps} pasos.", "ja": "{steps}歩の間、魔物が寄りつかない。"},
	"no_griffin": {"pt": "Você ainda não tem um grifo para voar.", "en": "You don't have a griffin to fly yet.", "it": "Non hai ancora un grifone per volare.", "es": "Aún no tienes un grifo para volar.", "ja": "まだ乗れるグリフォンがいない。"},
	"fly": {"pt": "Seu grifo atende ao chamado!", "en": "Your griffin answers the call!", "it": "Il tuo grifone risponde al richiamo!", "es": "¡Tu grifo acude a la llamada!", "ja": "グリフォンが呼びかけに応えた！"},
	"equipped": {"pt": "{item} equipado.", "en": "{item} equipped.", "it": "{item} equipaggiato.", "es": "{item} equipado.", "ja": "{item}を装備した。"},
	"removed": {"pt": "{item} removido.", "en": "{item} removed.", "it": "{item} rimosso.", "es": "{item} quitado.", "ja": "{item}を外した。"},
}


static func say(key: String, params: Dictionary = {}) -> String:
	return I18n.tr_obj(MSG.get(key, key), params)


static func bag() -> Dictionary:
	var st: Dictionary = Game.state
	if st.is_empty():
		return {}
	if not st.get("inventory") is Dictionary:
		st["inventory"] = {}
	return st["inventory"]


static func add(id: String, n: int = 1) -> int:
	if id == "" or n <= 0:
		return 0
	var b := bag()
	b[id] = int(b.get(id, 0)) + n
	var md := meta()
	md["tick"] = int(md.get("tick", 0)) + 1
	md["order"][id] = md["tick"]
	Quests.recheck()
	return b[id]


static func remove(id: String, n: int = 1) -> bool:
	var b := bag()
	if id == "" or n <= 0 or int(b.get(id, 0)) < n:
		return false
	b[id] = int(b[id]) - n
	if b[id] <= 0:
		b.erase(id)
	return true


static func count(id: String) -> int:
	return int(bag().get(id, 0))


static func list(filter: Callable = Callable()) -> Array:
	var out := []
	var b := bag()
	for id in b:
		var it: Dictionary = Db.items.get(id, {})
		if it.is_empty() or int(b[id]) <= 0:
			continue
		if filter.is_valid() and not filter.call(it, id):
			continue
		out.append({"id": id, "count": int(b[id]), "item": it})
	out.sort_custom(_sort_entries)
	return out


static func _sort_entries(a: Dictionary, b: Dictionary) -> bool:
	var ka: int = KIND_ORDER.get(a["item"].get("kind", ""), 9)
	var kb: int = KIND_ORDER.get(b["item"].get("kind", ""), 9)
	if ka != kb:
		return ka < kb
	var ta: int = TIER_RANK.get(a["item"].get("tier", ""), 0)
	var tb: int = TIER_RANK.get(b["item"].get("tier", ""), 0)
	if ta != tb:
		return ta < tb
	var pa := Stats.num(a["item"].get("price"), 0.0)
	var pb := Stats.num(b["item"].get("price"), 0.0)
	if pa != pb:
		return pa < pb
	return str(a["id"]) < str(b["id"])


static func meta() -> Dictionary:
	var st: Dictionary = Game.state
	if st.is_empty():
		return {"seen": {}, "order": {}, "used": {}, "tick": 0, "sort": "recent"}
	if not st.get("itemMeta") is Dictionary:
		var seen := {}
		var inv = st.get("inventory")
		if inv is Dictionary:
			for id in inv:
				seen[str(id)] = true
		st["itemMeta"] = {"seen": seen, "order": {}, "used": {}, "tick": 0, "sort": "recent"}
	var md: Dictionary = st["itemMeta"]
	for k in ["seen", "order", "used"]:
		if not md.get(k) is Dictionary:
			md[k] = {}
	if not md.has("tick"):
		md["tick"] = 0
	if not SORTS.has(str(md.get("sort", ""))):
		md["sort"] = "recent"
	return md


static func category_of(it: Dictionary) -> String:
	var c := str(it.get("category", ""))
	if CATEGORIES.has(c):
		return c
	var kind := str(it.get("kind", ""))
	if EQUIP_KINDS.has(kind):
		return "equipamento"
	if kind == "key":
		return "chave"
	var eff: Dictionary = it.get("effect", {}) if it.get("effect") is Dictionary else {}
	if eff.has("bonus"):
		return "bonus"
	if str(it.get("use", "")) == "field":
		return "exploracao"
	if eff.has("damage") or eff.has("buff") or eff.has("debuff"):
		return "batalha"
	return "cura"


static func by_category(cat: String, sub: String = "") -> Array:
	return list(func(it, _id):
		if category_of(it) != cat:
			return false
		return sub == "" or str(it.get("kind", "")) == sub)


static func is_new(id: String) -> bool:
	return count(id) > 0 and not meta()["seen"].has(id)


static func mark_seen(id: String) -> void:
	if id == "" or Game.state.is_empty():
		return
	meta()["seen"][id] = true


static func new_count(cat: String = "") -> int:
	var n := 0
	for id in bag():
		if not is_new(str(id)):
			continue
		if cat == "" or category_of(Db.items.get(id, {})) == cat:
			n += 1
	return n


static func sort_mode() -> String:
	return str(meta()["sort"])


static func set_sort_mode(mode: String) -> void:
	if SORTS.has(mode):
		meta()["sort"] = mode


static func sorted(entries: Array, mode: String = "") -> Array:
	var m := mode if mode != "" else sort_mode()
	var out := entries.duplicate()
	var md := meta()
	var names := {}
	for e in out:
		names[str(e["id"])] = Db.item_name(str(e["id"])).to_lower()
	match m:
		"recent":
			out.sort_custom(func(a, b):
				var oa := int(md["order"].get(str(a["id"]), 0))
				var ob := int(md["order"].get(str(b["id"]), 0))
				if oa != ob:
					return oa > ob
				return _sort_entries(a, b))
		"rarity":
			out.sort_custom(func(a, b):
				var ta: int = TIER_RANK.get(a["item"].get("tier", ""), 0)
				var tb: int = TIER_RANK.get(b["item"].get("tier", ""), 0)
				if ta != tb:
					return ta > tb
				return str(names[str(a["id"])]) < str(names[str(b["id"])]))
		"name":
			out.sort_custom(func(a, b):
				var na := str(names[str(a["id"])])
				var nb := str(names[str(b["id"])])
				if na != nb:
					return na < nb
				return str(a["id"]) < str(b["id"]))
		_:
			out.sort_custom(func(a, b):
				var ca := CATEGORIES.find(category_of(a["item"]))
				var cb := CATEGORIES.find(category_of(b["item"]))
				if ca != cb:
					return ca < cb
				return _sort_entries(a, b))
	return out


static func battle_items() -> Array:
	var out := list(func(it, _id):
		if str(it.get("kind", "")) != "consumable":
			return false
		if not BATTLE_CATEGORIES.has(category_of(it)):
			return false
		var use := str(it.get("use", "battle"))
		return use == "battle" or use == "both")
	var used: Dictionary = meta()["used"]
	out.sort_custom(func(a, b):
		var ua := int(used.get(str(a["id"]), 0))
		var ub := int(used.get(str(b["id"]), 0))
		if ua != ub:
			return ua > ub
		var ca := BATTLE_CATEGORIES.find(category_of(a["item"]))
		var cb := BATTLE_CATEGORIES.find(category_of(b["item"]))
		if ca != cb:
			return ca < cb
		return _sort_entries(a, b))
	return out


static func mark_used(id: String) -> void:
	if id == "" or Game.state.is_empty():
		return
	var md := meta()
	md["tick"] = int(md.get("tick", 0)) + 1
	md["used"][id] = md["tick"]
	md["seen"][id] = true


static func equip(member_id: String, item_id: String) -> Dictionary:
	var m := Party.member(member_id)
	var it: Dictionary = Db.items.get(item_id, {})
	if m.is_empty() or it.is_empty():
		return {"ok": false, "reason": Stats.can_equip(m, item_id)["reason"]}
	if count(item_id) <= 0:
		return {"ok": false, "reason": say("no_item")}
	var check := Stats.can_equip(m, item_id)
	if not check["ok"]:
		return check
	var slot := Stats.slot_of(it)
	if not m.get("equip") is Dictionary:
		m["equip"] = {}
	var old = m["equip"].get(slot)
	remove(item_id, 1)
	if old != null and str(old) != "":
		add(str(old), 1)
	m["equip"][slot] = item_id
	Party.clamp_vitals(m)
	Game.party_changed.emit()
	return {"ok": true, "reason": "", "slot": slot, "previous": old, "msg": say("equipped", {"item": Db.item_name(item_id)})}


static func unequip(member_id: String, slot: String) -> Dictionary:
	var m := Party.member(member_id)
	if m.is_empty() or not m.get("equip") is Dictionary or m["equip"].get(slot) == null or str(m["equip"].get(slot)) == "":
		return {"ok": false, "reason": ""}
	var old := str(m["equip"][slot])
	m["equip"][slot] = null
	add(old, 1)
	Party.clamp_vitals(m)
	Game.party_changed.emit()
	return {"ok": true, "reason": "", "item": old, "msg": say("removed", {"item": Db.item_name(old)})}


static func _pct(v: float) -> float:
	return v if absf(v) <= 1.5 else v / 100.0


static func apply_to_member(m: Dictionary, eff: Dictionary) -> bool:
	var s := Stats.get_stats(m)
	var before := {"hp": int(Stats.num(m.get("hp"), 0.0)), "mp": int(Stats.num(m.get("mp"), 0.0)), "sp": int(Stats.num(m.get("sp"), 0.0))}
	if before["hp"] <= 0:
		if not eff.get("revive"):
			return false
		var rv = eff["revive"]
		var r := 0.3
		if rv is int or rv is float:
			r = float(rv) if float(rv) <= 1.0 else float(rv) / 100.0
		m["hp"] = maxi(1, int(round(float(s["hp"]) * r)))
	var hp := Stats.num(eff.get("heal"), 0.0)
	if eff.has("healPct"):
		hp += float(s["hp"]) * _pct(Stats.num(eff["healPct"], 0.0))
	var mp := Stats.num(eff.get("mp"), 0.0)
	if eff.has("mpPct"):
		mp += float(s["mp"]) * _pct(Stats.num(eff["mpPct"], 0.0))
	var sp := Stats.num(eff.get("sp"), 0.0)
	if eff.has("spPct"):
		sp += float(s["sp"]) * _pct(Stats.num(eff["spPct"], 0.0))
	if eff.get("regen") is Dictionary:
		var rg: Dictionary = eff["regen"]
		var turns := maxf(1.0, Stats.num(rg.get("turns"), 3.0))
		var amt := func(k: String) -> float:
			var v := Stats.num(rg.get(k), 0.0)
			return (float(s[k]) * v if v <= 1.0 else v) * turns
		hp += amt.call("hp")
		mp += amt.call("mp")
		sp += amt.call("sp")
	m["hp"] = mini(int(s["hp"]), int(round(Stats.num(m.get("hp"), 0.0) + hp)))
	m["mp"] = mini(int(s["mp"]), int(round(Stats.num(m.get("mp"), 0.0) + mp)))
	m["sp"] = mini(int(s["sp"]), int(round(Stats.num(m.get("sp"), 0.0) + sp)))
	var cleanse: bool = bool(eff.get("cleanse", false))
	if cleanse and m.get("fieldBuffs") is Array:
		m["fieldBuffs"] = m["fieldBuffs"].filter(func(b): return Stats.num(b.get("pct"), 0.0) > 0.0)
	return m["hp"] != before["hp"] or m["mp"] != before["mp"] or m["sp"] != before["sp"] or (cleanse and before["hp"] > 0)


static func use_field(item_id: String, target_member_ids: Variant = []) -> Dictionary:
	var it: Dictionary = Db.items.get(item_id, {})
	var st: Dictionary = Game.state
	if it.is_empty() or st.is_empty():
		return {"ok": false, "msg": say("no_item")}
	if count(item_id) <= 0:
		return {"ok": false, "msg": say("no_item")}
	if it.get("kind") != "consumable" or not (it.get("use") == "field" or it.get("use") == "both"):
		return {"ok": false, "msg": say("not_field")}
	var eff: Dictionary = it.get("effect", {}) if it.get("effect") is Dictionary else {}
	if eff.get("fastTravel"):
		if not (st.get("fastTravel") is Dictionary and st["fastTravel"].get("unlocked")):
			return {"ok": false, "msg": say("no_griffin")}
		remove(item_id, 1)
		if ResourceLoader.exists(FAST_TRAVEL_SCENE):
			Game.push_overlay(FAST_TRAVEL_SCENE)
		return {"ok": true, "msg": say("fly"), "action": "fastTravel"}
	if eff.has("repel"):
		remove(item_id, 1)
		st["repel"] = maxi(int(Stats.num(st.get("repel"), 0.0)), int(round(Stats.num(eff["repel"], 100.0))))
		return {"ok": true, "msg": say("repel", {"steps": st["repel"]}), "action": "repel"}
	var all_targets: bool = it.get("target") == "party" or it.get("target") == "allAllies"
	var ids := []
	if all_targets:
		ids = (st.get("roster", []) as Array).duplicate()
	elif target_member_ids is Array:
		ids = target_member_ids.duplicate()
	else:
		ids = [target_member_ids]
	ids = ids.filter(func(id): return not Party.member(str(id)).is_empty())
	if eff.get("bonus") is Dictionary:
		var br := Progression.use_bonus_item(item_id, ids)
		if not br.get("ok", false):
			return {"ok": false, "msg": say("no_effect")}
		remove(item_id, 1)
		mark_used(item_id)
		Game.party_changed.emit()
		return {"ok": true, "msg": str(br.get("msg", say("used", {"item": Db.item_name(item_id)}))), "action": "bonus"}
	if ids.is_empty():
		return {"ok": false, "msg": say("no_effect")}
	var changed := false
	for id in ids:
		if apply_to_member(Party.member(str(id)), eff):
			changed = true
	if not changed:
		return {"ok": false, "msg": say("no_effect")}
	remove(item_id, 1)
	mark_used(item_id)
	Game.party_changed.emit()
	if eff.get("camp"):
		return {"ok": true, "msg": say("camp"), "action": "camp"}
	return {"ok": true, "msg": say("used", {"item": Db.item_name(item_id)})}
