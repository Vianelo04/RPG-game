class_name Towns
extends RefCounted

const PERIODS := ["dia", "entardecer", "noite"]
const UPGRADE_KINDS := ["weapon", "armor", "clothes", "accessory"]
const LANGS := ["pt", "en", "it", "es", "ja"]
const PAGE := 6

static var _cfg: Dictionary = {}
static var _scan_cache: Dictionary = {}


static func cfg() -> Dictionary:
	if _cfg.is_empty():
		var d = Db.read_json("res://data/towns.json")
		_cfg = d if d is Dictionary else {"loaded": true}
	return _cfg


static func st() -> Dictionary:
	if Game.state.is_empty():
		return {}
	if not Game.state.get("towns") is Dictionary:
		Game.state["towns"] = {}
	var s: Dictionary = Game.state["towns"]
	var defaults := {"period": "dia", "steps": 0, "ash": 0, "ash_given": 0, "ash_total": 0, "seen": {}, "storage": {}, "pages_read": 0, "pages_known": 0}
	for k in defaults:
		if not s.has(k):
			s[k] = defaults[k] if not (defaults[k] is Dictionary) else {}
	return s


static func period() -> String:
	var s := st()
	var p := str(s.get("period", "dia"))
	return p if PERIODS.has(p) else "dia"


static func period_name(p: String = "") -> String:
	return I18n.t("tw_period_" + (p if p != "" else period()))


static func period_is(v: Variant) -> bool:
	if v is Array:
		return (v as Array).has(period())
	return str(v) == period()


static func periods_active() -> bool:
	return not Game.state.is_empty() and ScriptRunner.eval_cond(cfg().get("periodsCond"))


static func set_period(p: String) -> void:
	if not PERIODS.has(p) or Game.state.is_empty():
		return
	var s := st()
	s["period"] = p
	s["steps"] = 0
	var w := _world()
	if w and w.has_method("apply_period"):
		w.apply_period()


static func next_period() -> String:
	return PERIODS[(PERIODS.find(period()) + 1) % PERIODS.size()]


static func on_step(world: Node) -> bool:
	if Game.state.is_empty() or str(world.get("tileset")) == "interior" or not periods_active():
		return false
	var s := st()
	s["steps"] = int(s.get("steps", 0)) + 1
	if int(s["steps"]) < int(cfg().get("stepsPerPeriod", 180)):
		return false
	set_period(next_period())
	Toast.push(I18n.t("tw_period_now", {"period": period_name()}), period_color(), "star")
	return Tutorial.trigger("towns_periods")


static func period_color() -> Color:
	match period():
		"entardecer":
			return Color("#ffb070")
		"noite":
			return Color("#9fb0ff")
	return Color("#ffe9a0")


static func tint(tileset: String) -> Color:
	var c: Dictionary = cfg()
	var key := "outdoor"
	if tileset == "interior":
		key = "interior"
	elif not (c.get("outdoorSets", ["town", "grass", "forest", "snow", "desert"]) as Array).has(tileset):
		return Color(1, 1, 1)
	var table: Dictionary = c.get("tints", {}).get(key, {})
	var v = table.get(period())
	if v is Array and (v as Array).size() >= 3:
		return Color(float(v[0]), float(v[1]), float(v[2]))
	return Color(1, 1, 1)


static func stage() -> String:
	for e in cfg().get("stages", []):
		if e is Dictionary and ScriptRunner.eval_cond(e.get("cond")):
			return str(e.get("id", ""))
	return ""


static func schedule_slot(d: Dictionary) -> Variant:
	var sc = d.get("schedule")
	if not sc is Dictionary:
		return true
	if not sc.has(period()):
		return false
	var v = sc[period()]
	if v == null:
		return false
	return v


static func npc_script(d: Dictionary) -> Variant:
	var base = d.get("script", "")
	if deferred(d):
		return base
	var pl = d.get("lines_by_period")
	if pl is Dictionary and pl.has(period()):
		return pl[period()]
	var lf = d.get("lines_by_flag")
	if lf is Array:
		for e in lf:
			if e is Dictionary and ScriptRunner.eval_cond(e.get("cond")):
				return e.get("script", base)
	return base


static func deferred(d: Dictionary) -> bool:
	if d.get("defer") != null and ScriptRunner.eval_cond(d["defer"]):
		return true
	var base = d.get("script")
	if base == null or not (base is String):
		return false
	var info := _scan(str(base))
	for q in info["quests"]:
		var qd: Dictionary = Db.quests.get(q, {})
		if qd.is_empty():
			continue
		var stt := Quests.status(q)
		if stt == "active":
			return true
		if stt == "" and (info["starts"] as Dictionary).has(q):
			return true
	for f in info["once"]:
		if not Flags.truthy(Game.get_flag(f)):
			return true
	return false


static func _scan(id: String) -> Dictionary:
	if _scan_cache.has(id):
		return _scan_cache[id]
	var info := {"quests": {}, "starts": {}, "neg": {}, "sets": {}, "once": []}
	_scan_cmds(Db.script_cmds(id), info, 0)
	for f in info["neg"]:
		if (info["sets"] as Dictionary).has(f) and str(f).ends_with("_agradecido"):
			info["once"].append(f)
	var qs: Array = (info["quests"] as Dictionary).keys()
	info["quests"] = qs
	_scan_cache[id] = info
	return info


static func _scan_cond(c: Variant, info: Dictionary) -> void:
	if c is Array:
		for x in c:
			_scan_cond(x, info)
	elif c is Dictionary:
		if c.has("quest"):
			info["quests"][str(c["quest"])] = true
		if c.has("flag") and c.get("is", true) is bool and c.get("is", true) == false:
			info["neg"][str(c["flag"])] = true
		for k in ["not", "all", "any"]:
			if c.has(k):
				_scan_cond(c[k], info)


static func _scan_cmds(cmds: Variant, info: Dictionary, depth: int) -> void:
	if depth > 6:
		return
	if cmds is String:
		_scan_cmds(Db.script_cmds(str(cmds)), info, depth + 1)
		return
	if not cmds is Array:
		return
	for c in cmds:
		if c is Array:
			_scan_cmds(c, info, depth)
			continue
		if not c is Dictionary:
			continue
		if c.has("if"):
			_scan_cond(c["if"], info)
			_scan_cmds(c.get("then", []), info, depth)
			_scan_cmds(c.get("else", []), info, depth)
		elif c.has("choice"):
			for o in c["choice"]:
				if o is Dictionary:
					_scan_cond(o.get("cond"), info)
					_scan_cmds(o.get("then", []), info, depth)
		elif c.has("quest") and c.size() == 1:
			info["quests"][str(c["quest"])] = true
			info["starts"][str(c["quest"])] = true
		elif c.has("flag") and not c.has("say"):
			if c.get("value", true) is bool and c.get("value", true) == true:
				info["sets"][str(c["flag"])] = true
		elif c.has("script") and c.size() == 1:
			_scan_cmds(c["script"], info, depth + 1)


static func ash() -> int:
	return int(st().get("ash", 0))


static func ash_given() -> int:
	return int(st().get("ash_given", 0)) if not Game.state.is_empty() else 0


static func milestones() -> Array:
	return cfg().get("milestones", [])


static func milestone_count() -> int:
	var n := 0
	for m in milestones():
		if ash_given() >= int(m.get("at", 0)):
			n += 1
	return n


static func next_milestone() -> int:
	for m in milestones():
		if ash_given() < int(m.get("at", 0)):
			return int(m.get("at", 0))
	return -1


static func on_battle_won(opts: Dictionary) -> void:
	if Game.state.is_empty():
		return
	var s := st()
	var ac: Dictionary = cfg().get("ash", {})
	var n := 0
	var top_level := 0
	var boss := false
	for id in opts.get("enemies", []):
		var e: Dictionary = Db.enemies.get(str(id), {})
		if e.is_empty():
			continue
		var seen: Dictionary = s["seen"]
		seen[str(id)] = int(seen.get(str(id), 0)) + 1
		if bool(e.get("boss", false)):
			boss = true
			n += int(ac.get("boss", 5))
		else:
			n += int(ac.get("perEnemy", 1))
		top_level = maxi(top_level, int(e.get("level", 1)))
	if n <= 0:
		return
	s["ash"] = int(s.get("ash", 0)) + n
	s["ash_total"] = int(s.get("ash_total", 0)) + n
	Toast.push(I18n.t("tw_ash_got", {"n": n, "total": s["ash"]}), Color("#d8d0f0"), "orb")
	_drop_materials(top_level, boss)


static func _drop_materials(level: int, boss: bool) -> void:
	for d in cfg().get("drops", []):
		if not d is Dictionary or level < int(d.get("minLevel", 0)):
			continue
		if bool(d.get("bossOnly", false)) and not boss:
			continue
		if randf() < float(d.get("chance", 0.0)) or (boss and bool(d.get("bossSure", false))):
			var id := str(d.get("item", ""))
			if Db.items.has(id):
				Inventory.add(id, 1)
				Toast.push(I18n.t("got_item", {"item": Db.item_name(id), "n": 1}), Db.tier_color(str(Db.item(id).get("tier", "common"))), str(Db.item(id).get("icon", "gem")))


static func register_upgrades(items: Dictionary) -> void:
	var base_ids := []
	for id in items:
		var it = items[id]
		if it is Dictionary and UPGRADE_KINDS.has(str(it.get("kind", ""))) and not it.has("upgradeOf") and not bool(it.get("legend", false)):
			base_ids.append(id)
	for id in base_ids:
		var it: Dictionary = items[id]
		for lv in range(1, 4):
			var vid := upgrade_id(id, lv)
			if items.has(vid):
				continue
			var v: Dictionary = it.duplicate(true)
			v["id"] = vid
			v["upgradeOf"] = id
			v["upgradeLevel"] = lv
			var nm = it.get("name", id)
			var nn := {}
			for l in LANGS:
				nn[l] = "%s +%d" % [str(nm.get(l, nm.get("pt", id))) if nm is Dictionary else str(nm), lv]
			v["name"] = nn
			if it.get("stats") is Dictionary:
				var stv := {}
				for k in it["stats"]:
					var x = it["stats"][k]
					if (x is int or x is float) and float(x) > 0.0:
						if float(x) < 1.0:
							stv[k] = snappedf(float(x) * (1.0 + 0.15 * lv), 0.001)
						else:
							stv[k] = int(x) + maxi(lv, int(round(float(x) * 0.12 * lv)))
					else:
						stv[k] = x
				v["stats"] = stv
			v["price"] = int(int(it.get("price", 0)) * (1.0 + 0.5 * lv))
			v["sell"] = int(int(it.get("sell", int(it.get("price", 0)) / 2)) * (1.0 + 0.5 * lv))
			items[vid] = v


static func upgrade_id(base: String, lv: int) -> String:
	return "%s_up%d" % [base, lv]


static func base_of(id: String) -> String:
	var it: Dictionary = Db.items.get(id, {})
	return str(it.get("upgradeOf", id))


static func level_of(id: String) -> int:
	return int(Db.items.get(id, {}).get("upgradeLevel", 0))


static func upgrade_cost(id: String) -> Dictionary:
	var lv := level_of(id) + 1
	var tiers: Array = cfg().get("upgrade", [])
	if lv == tiers.size() + 1:
		return Sides.master_cost(id, base_of(id))
	if lv < 1 or lv > tiers.size() or not UPGRADE_KINDS.has(str(Db.items.get(id, {}).get("kind", ""))) or bool(Db.items.get(id, {}).get("legend", false)):
		return {}
	var t: Dictionary = tiers[lv - 1]
	var base: Dictionary = Db.items.get(base_of(id), {})
	var gold := maxi(int(t.get("minGold", 50)), int(float(base.get("price", 100)) * float(t.get("goldFactor", 0.5))))
	return {"level": lv, "gold": gold, "mats": (t.get("mats", {}) as Dictionary).duplicate(), "to": upgrade_id(base_of(id), lv)}


static func can_afford(cost: Dictionary) -> bool:
	if cost.is_empty() or Game.gold() < int(cost["gold"]):
		return false
	for m in cost["mats"]:
		if Inventory.count(str(m)) < int(cost["mats"][m]):
			return false
	return true


static func apply_upgrade(member_id: String, slot: String) -> bool:
	var m := Party.member(member_id)
	if m.is_empty() or not m.get("equip") is Dictionary:
		return false
	var cur = m["equip"].get(slot)
	if cur == null or str(cur) == "":
		return false
	var cost := upgrade_cost(str(cur))
	if not can_afford(cost):
		return false
	Game.spend_gold(int(cost["gold"]))
	for k in cost["mats"]:
		Inventory.remove(str(k), int(cost["mats"][k]))
	m["equip"][slot] = cost["to"]
	Party.clamp_vitals(m)
	Game.set_flag("smith_upgraded", true)
	Game.party_changed.emit()
	return true


static func cost_text(cost: Dictionary) -> String:
	var parts := ["%d G" % int(cost["gold"])]
	for k in cost["mats"]:
		parts.append("%s ×%d" % [Db.item_name(str(k)), int(cost["mats"][k])])
	return ", ".join(parts)


static func notebook_pages() -> Array:
	var out := []
	for p in cfg().get("notebook", []):
		if p is Dictionary and Quests.status(str(p.get("quest", ""))) == "done":
			out.append(p)
	return out


static func check_pages() -> void:
	if Game.state.is_empty() or Inventory.count("caderno_heroi") <= 0:
		return
	var s := st()
	var n := notebook_pages().size()
	if n > int(s.get("pages_known", 0)):
		s["pages_known"] = n
		Toast.push(I18n.t("tw_nb_new"), Color("#ffd27a"), "journal")


static func _world() -> Node:
	var ml = Engine.get_main_loop()
	if ml is SceneTree and ml.current_scene and ml.current_scene.has_method("apply_period"):
		return ml.current_scene
	return null


static func run(cmd: Dictionary, runner: Node) -> void:
	var a := str(cmd.get("towns", ""))
	match a:
		"sleep":
			await _sleep(runner, cmd)
		"ash_deliver":
			await _deliver(runner)
		"smith":
			await _smith(runner, str(cmd.get("who", "durval")))
		"notebook":
			await _notebook(runner)
		"bestiary":
			await _bestiary(runner, str(cmd.get("who", "anselmo")))
		"storage":
			await _storage(runner)
		"period":
			set_period(str(cmd.get("value", "dia")))
		"reload":
			var w := _world()
			if w and w.has_method("reload_map"):
				await w.reload_map()


static func _sleep(runner: Node, cmd: Dictionary) -> void:
	var d: Node = runner._ensure_dialog()
	if Tutorial.trigger("towns_periods"):
		await Tutorial.wait_closed()
	await d.say("", "neutral", I18n.t("tw_sleep_ask"), "", false)
	var labels := []
	for p in PERIODS:
		labels.append(period_name(p))
	var idx: int = await d.choose(labels)
	var p: String = PERIODS[clampi(idx, 0, 2)]
	runner._hide_box()
	await Game.fade_out(0.4)
	if bool(cmd.get("heal", true)):
		Party.heal_all()
	st()["period"] = p
	st()["steps"] = 0
	var w := _world()
	if w:
		w.apply_period()
	await runner.get_tree().create_timer(0.3, false).timeout
	await Game.fade_in(0.4)
	Sfx.play("heal")
	Toast.push(I18n.t("tw_slept", {"period": period_name(p)}), period_color(), "heart")


static func _deliver(runner: Node) -> void:
	var d: Node = runner._ensure_dialog()
	if Tutorial.trigger("towns_ash"):
		await Tutorial.wait_closed()
	var s := st()
	var n := int(s.get("ash", 0))
	if n <= 0:
		await d.say("nilo", "neutral", I18n.t("tw_nilo_none", {"total": ash_given()}), "", true)
	else:
		var before := ash_given()
		s["ash"] = 0
		s["ash_given"] = before + n
		Sfx.play("magic")
		await d.say("nilo", "happy", I18n.t("tw_nilo_got", {"n": n, "total": s["ash_given"]}), "", true)
		var hits := []
		for i in milestones().size():
			var m: Dictionary = milestones()[i]
			var at := int(m.get("at", 0))
			if before < at and int(s["ash_given"]) >= at:
				Game.set_flag("ash_m%d" % (i + 1), true)
				hits.append(m.get("script", []))
		if not hits.is_empty():
			hits.reverse()
			for h in hits:
				runner._push(h)
			return
	var nx := next_milestone()
	if nx > 0:
		await d.say("nilo", "neutral", I18n.t("tw_nilo_next", {"need": nx - ash_given(), "at": nx}), "", true)
	else:
		await d.say("nilo", "happy", I18n.t("tw_nilo_all"), "", true)


static func _smith(runner: Node, who: String = "durval") -> void:
	var d: Node = runner._ensure_dialog()
	if Tutorial.trigger("towns_smith"):
		await Tutorial.wait_closed()
	while true:
		var members := Party.active()
		var labels := []
		for m in members:
			labels.append(Db.char_name(str(m.get("id", ""))))
		labels.append(I18n.t("ui_cancel"))
		await d.say(who, "neutral", I18n.t("tw_smith_who"), "", false)
		var mi: int = await d.choose(labels)
		if mi < 0 or mi >= members.size():
			return
		var mem: Dictionary = members[mi]
		var slots := []
		var opts := []
		var eq: Dictionary = mem.get("equip", {}) if mem.get("equip") is Dictionary else {}
		for slot in eq:
			var iid = eq[slot]
			if iid == null or str(iid) == "":
				continue
			var cost := upgrade_cost(str(iid))
			if cost.is_empty():
				continue
			slots.append([str(slot), cost])
			opts.append("%s → +%d  (%s)" % [Db.item_name(str(iid)), int(cost["level"]), cost_text(cost)])
		if slots.is_empty():
			await d.say(who, "neutral", I18n.t("tw_smith_nothing"), "", true)
			continue
		opts.append(I18n.t("ui_cancel"))
		await d.say(who, "neutral", I18n.t("tw_smith_what"), "", false)
		var si: int = await d.choose(opts)
		if si < 0 or si >= slots.size():
			continue
		var cost2: Dictionary = slots[si][1]
		if not can_afford(cost2):
			Sfx.play("error")
			await d.say(who, "angry", I18n.t("tw_smith_lack", {"cost": cost_text(cost2)}), "", true)
			continue
		await d.say(who, "neutral", I18n.t("tw_smith_confirm", {"item": Db.item_name(str(cost2["to"])), "cost": cost_text(cost2)}), "", false)
		var yn: int = await d.choose([I18n.t("ui_yes"), I18n.t("ui_no")])
		if yn != 0:
			continue
		if apply_upgrade(str(mem.get("id", "")), str(slots[si][0])):
			Sfx.play("levelup")
			var w := _world()
			if w and w.has_method("shake"):
				w.shake(0.25, 2.0)
			await d.say(who, "happy", I18n.t("tw_smith_done", {"item": Db.item_name(str(cost2["to"]))}), "", true)
		return


static func _notebook(runner: Node) -> void:
	var d: Node = runner._ensure_dialog()
	if Inventory.count("caderno_heroi") <= 0:
		Inventory.add("caderno_heroi", 1)
		Toast.push(I18n.t("got_item", {"item": Db.item_name("caderno_heroi"), "n": 1}), UiKit.GOLD, "journal")
	var pages := notebook_pages()
	var total: int = (cfg().get("notebook", []) as Array).size()
	var s := st()
	s["pages_known"] = maxi(int(s.get("pages_known", 0)), pages.size())
	if pages.is_empty():
		await d.narrate(I18n.t("tw_nb_empty"))
		return
	await d.narrate(I18n.t("tw_nb_title", {"n": pages.size(), "total": total}))
	var start := clampi(int(s.get("pages_read", 0)), 0, pages.size())
	if start >= pages.size():
		start = pages.size() - 1
	for i in range(start, pages.size()):
		await d.say("tito", "happy", I18n.t(str(pages[i].get("text", ""))), "", true)
	s["pages_read"] = pages.size()


static func _bestiary(runner: Node, who: String) -> void:
	var d: Node = runner._ensure_dialog()
	var seen: Dictionary = st().get("seen", {})
	var ids := []
	for id in Db.enemies:
		if seen.has(id):
			ids.append(id)
	var total := 0
	for id in Db.enemies:
		if not bool(Db.enemies[id].get("hidden", false)):
			total += 1
	await d.say(who, "neutral", I18n.t("tw_best_count", {"n": ids.size(), "total": total}), "", true)
	if ids.is_empty():
		return
	var page := 0
	while true:
		var slice := ids.slice(page * PAGE, page * PAGE + PAGE)
		var labels := []
		for id in slice:
			labels.append(I18n.tr_obj(Db.enemies[id].get("name", id)))
		var more := ids.size() > (page + 1) * PAGE
		if more:
			labels.append(I18n.t("tw_more"))
		labels.append(I18n.t("ui_cancel"))
		await d.say(who, "neutral", I18n.t("tw_best_pick"), "", false)
		var k: int = await d.choose(labels)
		if k < slice.size():
			var e: Dictionary = Db.enemies[slice[k]]
			var weak := []
			for el in e.get("weak", []):
				weak.append(I18n.t("element_" + str(el)))
			var res := []
			for el in e.get("resist", []):
				res.append(I18n.t("element_" + str(el)))
			var info := I18n.t("tw_best_entry", {"name": I18n.tr_obj(e.get("name", "")), "n": int(seen.get(slice[k], 0)), "weak": ", ".join(weak) if not weak.is_empty() else "—", "resist": ", ".join(res) if not res.is_empty() else "—"})
			await d.say(who, "neutral", info, "", true)
			await d.narrate(I18n.tr_obj(e.get("desc", "")))
		elif more and k == slice.size():
			page += 1
			if page * PAGE >= ids.size():
				page = 0
		else:
			return


static func _storage(runner: Node) -> void:
	var d: Node = runner._ensure_dialog()
	var box: Dictionary = st()["storage"]
	while true:
		await d.say("", "neutral", I18n.t("tw_store_ask", {"n": box.size()}), "", false)
		var k: int = await d.choose([I18n.t("tw_store_put"), I18n.t("tw_store_take"), I18n.t("ui_cancel")])
		if k == 0:
			var bag := []
			for e in Inventory.list():
				var id := str(e.get("id", ""))
				var it: Dictionary = Db.items.get(id, {})
				if id != "" and str(it.get("kind", "")) != "key" and not bool(it.get("legend", false)):
					bag.append(id)
			var picked := await _pick_item(d, bag)
			if picked != "":
				var n := Inventory.count(picked)
				Inventory.remove(picked, n)
				box[picked] = int(box.get(picked, 0)) + n
				Sfx.play("confirm")
				Toast.push(I18n.t("tw_store_done", {"item": Db.item_name(picked), "n": n}), UiKit.TEXT, "chest")
		elif k == 1:
			var picked2 := await _pick_item(d, box.keys())
			if picked2 != "":
				var n2 := int(box.get(picked2, 0))
				box.erase(picked2)
				Inventory.add(picked2, n2)
				Sfx.play("confirm")
				Toast.push(I18n.t("got_item", {"item": Db.item_name(picked2), "n": n2}), UiKit.TEXT, "chest")
		else:
			return


static func _pick_item(d: Node, ids: Array) -> String:
	if ids.is_empty():
		await d.say("", "neutral", I18n.t("tw_store_empty"), "", true)
		return ""
	var page := 0
	while true:
		var slice := ids.slice(page * PAGE, page * PAGE + PAGE)
		var labels := []
		for id in slice:
			labels.append(Db.item_name(str(id)))
		var more := ids.size() > PAGE
		if more:
			labels.append(I18n.t("tw_more"))
		labels.append(I18n.t("ui_cancel"))
		await d.say("", "neutral", I18n.t("tw_store_which"), "", false)
		var k: int = await d.choose(labels)
		if k < slice.size():
			return str(slice[k])
		if more and k == slice.size():
			page += 1
			if page * PAGE >= ids.size():
				page = 0
			continue
		return ""
	return ""
