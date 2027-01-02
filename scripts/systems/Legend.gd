class_name Legend
extends RefCounted

const CFG_PATH := "res://data/legend.json"
const WEIGHTS := {"hp": 0.1, "mp": 0.1, "sp": 0.1, "hpRegen": 100.0, "mpRegen": 100.0, "spRegen": 100.0}

static var _cfg: Dictionary = {}


static func cfg() -> Dictionary:
	if _cfg.is_empty():
		var d = Db.read_json(CFG_PATH)
		_cfg = d if d is Dictionary else {"forms": []}
	return _cfg


static func forms() -> Array:
	return cfg().get("forms", [])


static func hero_id() -> String:
	return str(Game.state.get("hero", "aren"))


static func awakened_id() -> String:
	return str(cfg().get("awakened", "espada_alvorada"))


static func is_legend(id: String) -> bool:
	return bool(Db.items.get(id, {}).get("legend", false))


static func form_ids() -> Array:
	var out := forms().map(func(f): return str(f["item"]))
	out.append(awakened_id())
	return out


static func current() -> String:
	if Game.state.is_empty():
		return ""
	var ids := form_ids()
	ids.reverse()
	var held := {}
	var members: Dictionary = Game.state.get("members", {})
	for mid in members:
		var eq = members[mid].get("equip", {})
		if eq is Dictionary and eq.get("weapon") != null:
			held[str(eq["weapon"])] = true
	var tw = Game.state.get("towns")
	var box: Dictionary = tw.get("storage", {}) if tw is Dictionary and tw.get("storage") is Dictionary else {}
	for id in ids:
		if held.has(id) or Inventory.count(id) > 0 or int(box.get(id, 0)) > 0:
			return id
	return ""


static func owned() -> bool:
	return current() != ""


static func is_awake() -> bool:
	return current() == awakened_id()


static func form_index(id: String) -> int:
	return form_ids().find(id)


static func _put(id: String, force_equip: bool) -> void:
	var hero := Party.member(hero_id())
	var old := current()
	var was_equipped := false
	if not hero.is_empty() and old != "" and str(hero.get("equip", {}).get("weapon", "")) == old:
		was_equipped = true
		hero["equip"]["weapon"] = null
	elif old != "":
		if not Inventory.remove(old, 1):
			var tw = Game.state.get("towns")
			if tw is Dictionary and tw.get("storage") is Dictionary:
				(tw["storage"] as Dictionary).erase(old)
	if hero.is_empty() or not (was_equipped or force_equip):
		Inventory.add(id, 1)
		return
	var prev = hero["equip"].get("weapon")
	if prev != null and str(prev) != "":
		Inventory.add(str(prev), 1)
	hero["equip"]["weapon"] = id
	Party.clamp_vitals(hero)
	Game.party_changed.emit()


static func grant() -> bool:
	if owned() or forms().is_empty():
		return false
	var id := str(forms()[0]["item"])
	_put(id, true)
	_announce(id)
	return true


static func awaken() -> bool:
	var id := awakened_id()
	if current() != id:
		_put(id, true)
	else:
		var hero := Party.member(hero_id())
		if not hero.is_empty() and str(hero.get("equip", {}).get("weapon", "")) != id:
			if Inventory.count(id) <= 0:
				return false
			var prev = hero["equip"].get("weapon")
			Inventory.remove(id, 1)
			if prev != null and str(prev) != "":
				Inventory.add(str(prev), 1)
			hero["equip"]["weapon"] = id
	for f in forms():
		if f.get("flag") is String:
			Game.set_flag(str(f["flag"]), true)
	Game.set_flag("vigilia", true)
	Game.set_flag("alvorada", true)
	Quests.recheck()
	Game.party_changed.emit()
	return true


static func _announce(id: String) -> void:
	Sfx.play("levelup")
	Toast.push(I18n.t("lg_got", {"item": Db.item_name(id)}), Db.tier_color(str(Db.item(id).get("tier", "legendary"))), Db.item_icon(id, "sword"))


static func ensure_final_party() -> void:
	var hid := hero_id()
	var ids: Array = (Game.state.get("party", []) as Array).duplicate()
	if not ids.has(hid):
		ids.insert(0, hid)
		Party.set_active(ids)
	if not owned():
		grant()


static func sync_save(st: Dictionary) -> void:
	var flags: Dictionary = st.get("flags", {})
	if not flags.get("caelum_conheceu", false) or flags.get("vigilia", false):
		return
	if owned() or str(st.get("pending_script", "")) != "":
		return
	st["pending_script"] = "lg_resgate_final" if flags.get("aurora_rekindled", false) else "lg_resgate"


static func next_form() -> Dictionary:
	var i := form_index(current())
	if i < 0 or i + 1 >= forms().size():
		return {}
	return forms()[i + 1]


static func form_ready(f: Dictionary) -> bool:
	return not f.is_empty() and ScriptRunner.eval_cond(f.get("cond"))


static func form_cost(f: Dictionary) -> Dictionary:
	return {"gold": int(f.get("gold", 0)), "mats": (f.get("mats", {}) as Dictionary).duplicate(), "to": str(f.get("item", ""))}


static func evolve_sword() -> bool:
	var f := next_form()
	if not form_ready(f):
		return false
	var cost := form_cost(f)
	if not Towns.can_afford(cost):
		return false
	_pay(cost)
	_put(str(cost["to"]), false)
	Game.set_flag(str(f["flag"]), true)
	Quests.notify({"type": "flag", "flag": str(f["flag"])})
	return true


static func _pay(cost: Dictionary) -> void:
	Game.spend_gold(int(cost["gold"]))
	for k in cost["mats"]:
		Inventory.remove(str(k), int(cost["mats"][k]))


static func score(id: String) -> float:
	var s := 0.0
	var st: Dictionary = Db.items.get(id, {}).get("stats", {})
	for k in st:
		s += float(st[k]) * float(WEIGHTS.get(k, 1.0))
	return s


static func gear_next(member: Dictionary, id: String) -> String:
	if is_legend(id) or Towns.level_of(id) < int(cfg().get("minLevel", 3)):
		return ""
	var cands = cfg().get("next", {}).get(Towns.base_of(id), [])
	var cls := str(member.get("classId", ""))
	for c in cands:
		var it: Dictionary = Db.items.get(str(c), {})
		if it.is_empty():
			continue
		var need = it.get("req", {}).get("classes", []) if it.get("req") is Dictionary else []
		if need is Array and not need.is_empty() and not need.has(cls):
			continue
		var best := str(c)
		for lv in range(0, 4):
			best = str(c) if lv == 0 else Towns.upgrade_id(str(c), lv)
			if score(best) > score(id):
				return best
	return ""


static func gear_cost(member: Dictionary, id: String) -> Dictionary:
	var to := gear_next(member, id)
	if to == "" or not Db.items.has(to):
		return {}
	var base: Dictionary = Db.items.get(Towns.base_of(to), {})
	var t: Dictionary = cfg().get("cost", {}).get(str(base.get("tier", "common")), {})
	var gold := maxi(int(t.get("minGold", 100)), int(float(base.get("price", 0)) * float(cfg().get("goldFactor", 0.5))))
	return {"gold": gold, "mats": (t.get("mats", {}) as Dictionary).duplicate(), "to": to}


static func evolve_gear(member_id: String, slot: String) -> bool:
	var m := Party.member(member_id)
	if m.is_empty() or m.get("equip", {}).get(slot) == null:
		return false
	var cost := gear_cost(m, str(m["equip"][slot]))
	if cost.is_empty() or not Towns.can_afford(cost) or not Stats.can_equip(m, str(cost["to"]))["ok"]:
		return false
	_pay(cost)
	m["equip"][slot] = cost["to"]
	Party.clamp_vitals(m)
	Game.party_changed.emit()
	return true


static func entries(m: Dictionary) -> Array:
	var out := []
	var eq: Dictionary = m.get("equip", {}) if m.get("equip") is Dictionary else {}
	if str(m.get("id", "")) == hero_id() and not next_form().is_empty():
		out.append({"kind": "sword", "id": current()})
	for slot in eq:
		if eq[slot] == null or str(eq[slot]) == "":
			continue
		var cost := gear_cost(m, str(eq[slot]))
		if not cost.is_empty():
			out.append({"kind": "gear", "slot": str(slot), "id": str(eq[slot]), "cost": cost})
	return out


static func run(cmd: Dictionary, runner: Node) -> void:
	match str(cmd.get("legend", "")):
		"grant":
			grant()
		"awaken":
			awaken()
			_announce(awakened_id())
		"final":
			ensure_final_party()
		"forge":
			await _forge(runner, str(cmd.get("who", "oswin")))


static func _shake() -> void:
	Sfx.play("levelup")
	var w := Towns._world()
	if w and w.has_method("shake"):
		w.shake(0.35, 2.0)


static func _forge(runner: Node, who: String) -> void:
	var d: Node = runner._ensure_dialog()
	while true:
		var members := Party.active().filter(func(m): return not entries(m).is_empty())
		if members.is_empty():
			await d.say(who, "neutral", I18n.t("lg_nothing"), "", true)
			return
		var labels := members.map(func(m): return Db.char_name(str(m.get("id", ""))))
		labels.append(I18n.t("ui_cancel"))
		await d.say(who, "neutral", I18n.t("lg_who"), "", false)
		var mi: int = await d.choose(labels)
		if mi < 0 or mi >= members.size():
			return
		var m: Dictionary = members[mi]
		var list := entries(m)
		var opts := []
		for e in list:
			if e["kind"] == "sword":
				opts.append("%s → ???" % Db.item_name(str(e["id"])))
			else:
				opts.append("%s → %s" % [Db.item_name(str(e["id"])), Db.item_name(str(e["cost"]["to"]))])
		opts.append(I18n.t("ui_cancel"))
		await d.say(who, "neutral", I18n.t("lg_what"), "", false)
		var si: int = await d.choose(opts)
		if si < 0 or si >= list.size():
			continue
		var pick: Dictionary = list[si]
		var cost: Dictionary = pick.get("cost", {})
		var f := {}
		if pick["kind"] == "sword":
			f = next_form()
			if not form_ready(f):
				await d.say(who, "neutral", I18n.tr_obj(f.get("hint", "")), "", true)
				continue
			cost = form_cost(f)
		else:
			var chk := Stats.can_equip(m, str(cost["to"]))
			if not chk["ok"]:
				Sfx.play("error")
				await d.say(who, "neutral", I18n.t("lg_not_yet", {"name": Db.char_name(str(m.get("id", ""))), "reason": chk["reason"]}), "", true)
				continue
		if not Towns.can_afford(cost):
			Sfx.play("error")
			await d.say(who, "neutral", I18n.t("tw_smith_lack", {"cost": Towns.cost_text(cost)}), "", true)
			continue
		var ask := I18n.t("lg_ask_sword", {"cost": Towns.cost_text(cost)}) if pick["kind"] == "sword" else I18n.t("lg_ask", {"item": Db.item_name(str(cost["to"])), "cost": Towns.cost_text(cost)})
		await d.say(who, "neutral", ask, "", false)
		var yn: int = await d.choose([I18n.t("ui_yes"), I18n.t("ui_no")])
		if yn != 0:
			continue
		if pick["kind"] == "sword":
			if not evolve_sword():
				continue
			_shake()
			_announce(str(cost["to"]))
			runner._push(f.get("scene", []))
			return
		if evolve_gear(str(m.get("id", "")), str(pick["slot"])):
			_shake()
			await d.say(who, "happy", I18n.t("lg_done", {"item": Db.item_name(str(cost["to"]))}), "", true)


static func veiled(enemies: Array) -> Dictionary:
	for e in enemies:
		if bool(e.get("veil", false)) and e["alive"]:
			return e
	return {}


static func sealed_battle(enemies: Array) -> bool:
	return enemies.any(func(e): return float(e.get("seal_at", 0.0)) > 0.0)


static func due(allies: Array, enemies: Array) -> bool:
	var e := veiled(enemies)
	if e.is_empty() or allies.any(func(a): return bool(a.get("dawn", false))):
		return false
	return int(e.get("veil_rounds", 0)) >= 2 or not allies.any(func(a): return a["alive"])


static func awaken_units(allies: Array) -> Dictionary:
	var hid := hero_id()
	var hero := {}
	var revived := []
	awaken()
	for a in allies:
		if not a["alive"]:
			a["alive"] = true
			a["hp"] = 0
			revived.append(a)
		a["stun"] = 0
		a["dots"] = []
		if str(a.get("member_id", "")) == hid:
			hero = a
			var fresh := Combat.make_ally(hid, int(a["slot"]))
			for k in ["stats", "regen", "wtype"]:
				a[k] = fresh[k]
			a["dawn"] = true
			a["hp"] = int(a["stats"]["hp"])
			a["mp"] = int(a["stats"]["mp"])
			a["sp"] = int(a["stats"]["sp"])
			a["fulgor"] = Combat.FULGOR_MAX
		else:
			a["hp"] = maxi(int(a["hp"]), int(round(float(a["stats"]["hp"]) * 0.6)))
	return {"hero": hero, "revived": revived}
