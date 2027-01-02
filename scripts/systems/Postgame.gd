class_name Postgame
extends RefCounted

const TRIALS := ["forja", "corredor", "escalada"]
const TIERS := ["silver", "gold"]
const SPARK := "centelha_aurora"
const WISH_COST := 3
const OPEN_FLAG := "aurora_rekindled"
const SEALS_FLAG := "pg_seis_selos"
const SEALS_PANEL := "res://scenes/postgame/SealsPanel.gd"
const WORLD_KEYS := ["npcs", "triggers", "signs", "warps", "chests", "patches"]

static var _cfg: Dictionary = {}
static var rng := RandomNumberGenerator.new()


static func cfg() -> Dictionary:
	if _cfg.is_empty():
		var d = _read("res://data/postgame.json")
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


static func register(maps: Dictionary, trees: Dictionary, ftp: Array) -> void:
	var c := cfg()
	var inj = c.get("inject", {})
	if inj is Dictionary:
		for mid in inj:
			if not maps.has(mid) or not maps[mid] is Dictionary or not inj[mid] is Dictionary:
				continue
			_inject_map(maps[mid], inj[mid])
	var br = c.get("branches", {})
	if br is Dictionary and not br.is_empty():
		if not trees.get("branches") is Dictionary:
			trees["branches"] = {}
		for sid in br:
			if not (trees["branches"] as Dictionary).has(sid):
				trees["branches"][sid] = br[sid]
	var pts = c.get("fastTravel", [])
	if pts is Array:
		for p in pts:
			if not p is Dictionary:
				continue
			var dup := false
			for q in ftp:
				if q is Dictionary and str(q.get("map", "")) == str(p.get("map", "")):
					dup = true
			if not dup:
				ftp.append(p.duplicate(true))


static func _inject_map(m: Dictionary, add: Dictionary) -> void:
	for key in WORLD_KEYS:
		if add.get(key) is Array:
			if not m.get(key) is Array:
				m[key] = []
			for e in add[key]:
				m[key].append(e.duplicate(true) if e is Dictionary else e)
	var oe = add.get("onEnterIfAbsent")
	if oe is Dictionary and m.get("onEnter") == null:
		for k in oe:
			m[k] = oe[k]
	var wrap = add.get("wrapNpcs")
	if wrap is Dictionary:
		for n in m.get("npcs", []):
			if n is Dictionary and wrap.has(str(n.get("id", ""))):
				var wd: Dictionary = wrap[str(n.get("id", ""))]
				var orig = n.get("script", "")
				n["script"] = [{"if": wd.get("when"), "then": [{"script": wd.get("script", "")}], "else": [{"script": orig}]}]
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


static func st() -> Dictionary:
	if Game.state.is_empty():
		return {}
	if not Game.state.get("postgame") is Dictionary:
		Game.state["postgame"] = {}
	var s: Dictionary = Game.state["postgame"]
	for k in ["seals", "clears", "run"]:
		if not s.get(k) is Dictionary:
			s[k] = {}
	for k in ["wishes", "ngplus", "sparks_total"]:
		if not s.has(k):
			s[k] = 0
	return s


static func is_open() -> bool:
	return Game.has_flag(OPEN_FLAG)


static func ngplus() -> int:
	var p = Game.state.get("postgame") if not Game.state.is_empty() else null
	if p is Dictionary:
		return int(p.get("ngplus", 0))
	return 0


static func ng_mult(enemy_id: String, kind: String) -> float:
	var n := ngplus()
	if n <= 0:
		return 1.0
	var e: Dictionary = Db.enemies.get(enemy_id, {})
	if e.is_empty():
		return 1.0
	if bool(e.get("pg", false)):
		return 1.0 + 0.2 * float(n)
	var ng: Dictionary = cfg().get("ngplus", {})
	var l := int(e.get("level", 1))
	var t := mini(int(ng.get("cap", 58)), l + int(ng.get("levels", 26)) + int(ng.get("perCycle", 4)) * (n - 1))
	if kind == "hp":
		return (30.0 * t + 60.0) / (30.0 * l + 60.0)
	return (2.2 * t + 4.0) / (2.2 * l + 4.0)


static func trial_name(id: String) -> String:
	return I18n.t("pg_trial_" + id)


static func tier_name(tier: String) -> String:
	return I18n.t("pg_tier_" + tier)


static func seal(trial: String) -> String:
	if Game.state.is_empty():
		return ""
	return str(st()["seals"].get(trial, ""))


static func seal_count() -> int:
	var n := 0
	for t in TRIALS:
		var s := seal(t)
		if s == "silver":
			n += 1
		elif s == "gold":
			n += 2
	return n


static func clears(trial: String, tier: String) -> int:
	return int(st()["clears"].get("%s_%s" % [trial, tier], 0))


static func tiers_open(trial: String) -> Array:
	var out := ["silver"]
	if seal(trial) != "":
		out.append("gold")
	return out


static func trial_cfg(trial: String, tier: String) -> Dictionary:
	var t = cfg().get("trials", {}).get(trial, {})
	if not t is Dictionary:
		return {}
	var d = t.get(tier, {})
	return d if d is Dictionary else {}


static func add_sparks(n: int) -> void:
	if n <= 0:
		return
	Inventory.add(SPARK, n)
	st()["sparks_total"] = int(st().get("sparks_total", 0)) + n
	Quests.notify({"type": "collect", "item": SPARK})


static func award(trial: String, tier: String) -> Dictionary:
	var s := st()
	var before := seal(trial)
	var key := "%s_%s" % [trial, tier]
	var first := int(s["clears"].get(key, 0)) == 0
	s["clears"][key] = int(s["clears"].get(key, 0)) + 1
	var got := ""
	if tier == "gold" and before != "gold":
		s["seals"][trial] = "gold"
		got = "gold"
	elif tier == "silver" and before == "":
		s["seals"][trial] = "silver"
		got = "silver"
	if seal(trial) != "":
		_flag("pg_prata_" + trial)
	if seal(trial) == "gold":
		_flag("pg_ouro_" + trial)
	var sparks := 1
	if first:
		sparks = 2 if tier == "gold" else 1
	add_sparks(sparks)
	var tc := trial_cfg(trial, tier)
	var gold := int(tc.get("gold", 0))
	if gold > 0:
		Game.add_gold(gold)
	if first and tc.get("firstItem") is String and Db.items.has(str(tc["firstItem"])):
		Inventory.add(str(tc["firstItem"]), 1)
	if seal_count() >= 6:
		_flag(SEALS_FLAG)
	return {"seal": got, "first": first, "sparks": sparks, "gold": gold, "item": str(tc.get("firstItem", "")) if first else ""}


static func _flag(k: String) -> void:
	if Game.has_flag(k):
		return
	Game.set_flag(k, true)
	Quests.notify({"type": "flag", "flag": k})


static func run_state() -> Dictionary:
	if Game.state.is_empty():
		return {}
	return st()["run"]


static func active() -> bool:
	return not run_state().is_empty()


static func begin(trial: String, tier: String, seed_v: int = -1) -> Dictionary:
	if active():
		finish(false)
	var tc := trial_cfg(trial, tier)
	rng.seed = seed_v if seed_v >= 0 else int(Time.get_ticks_usec())
	var run := {"trial": trial, "tier": tier, "step": 0, "battles": []}
	match trial:
		"forja":
			run["snapshot"] = _snapshot()
			run["battles"] = (tc.get("battles", []) as Array).duplicate(true)
			_apply_preset(tc)
		"escalada":
			run["stash"] = _stash_consumables()
			var floors := int(tc.get("floors", 6))
			var pool: Array = tc.get("pool", [])
			var bl := []
			for i in floors - 1:
				bl.append((pool[rng.randi() % pool.size()] as Array).duplicate() if not pool.is_empty() else [])
			bl.append((tc.get("guardian", []) as Array).duplicate())
			run["battles"] = bl
		"corredor":
			run["room"] = 1
			run["rooms"] = int(tc.get("rooms", 10))
			run["doors"] = roll_doors(tc)
			run["hint"] = rng.randi() % 3
	st()["run"] = run
	Party.heal_all()
	return run


static func current_battle() -> Array:
	var r := run_state()
	if r.is_empty():
		return []
	if r.has("pending"):
		return r["pending"]
	var bl: Array = r.get("battles", [])
	var i := int(r.get("step", 0))
	return bl[i] if i < bl.size() else []


static func battle_won() -> String:
	var r := run_state()
	if r.is_empty():
		return ""
	var trial := str(r.get("trial", ""))
	if trial == "corredor":
		r.erase("pending")
		if bool(r.get("pending_boss", false)):
			r.erase("pending_boss")
			return "clear"
		return room_done()
	r["step"] = int(r.get("step", 0)) + 1
	if int(r["step"]) >= (r.get("battles", []) as Array).size():
		return "clear"
	var tc := trial_cfg(trial, str(r.get("tier", "silver")))
	_restore_pct(float(tc.get("between", 0.1)))
	return "next"


static func finish(won: bool) -> Dictionary:
	var r := run_state()
	if r.is_empty():
		return {}
	var trial := str(r.get("trial", ""))
	var tier := str(r.get("tier", "silver"))
	if r.has("snapshot"):
		_restore(r["snapshot"])
	if r.has("stash"):
		for id in r["stash"]:
			Inventory.add(str(id), int(r["stash"][id]))
	st()["run"] = {}
	for m in Party.all_members():
		if int(m.get("hp", 0)) <= 0:
			m["hp"] = 1
	Party.heal_all()
	Game.party_changed.emit()
	if won:
		return award(trial, tier)
	return {}


static func recover() -> void:
	if active() and not ScriptRunner.is_busy():
		finish(false)


static func roll_doors(tc: Dictionary) -> Array:
	var w: Dictionary = tc.get("weights", {"fight": 5, "heal": 2, "trap": 3})
	var out := []
	var total := 0
	for k in w:
		total += int(w[k])
	for i in 3:
		var r := rng.randi() % maxi(1, total)
		var pick := "fight"
		for k in w:
			r -= int(w[k])
			if r < 0:
				pick = str(k)
				break
		out.append(pick)
	if not out.has("fight"):
		out[rng.randi() % 3] = "fight"
	return out


static func door_hint(i: int) -> String:
	var r := run_state()
	if r.is_empty() or str(r.get("trial", "")) != "corredor":
		return I18n.t("pg_door_hint_none")
	if int(r.get("hint", 0)) != i:
		return I18n.t("pg_door_hint_silent")
	return I18n.t("pg_door_hint_" + str((r.get("doors", []) as Array)[i]))


static func open_door(i: int) -> Dictionary:
	var r := run_state()
	if r.is_empty() or str(r.get("trial", "")) != "corredor":
		return {}
	var tc := trial_cfg("corredor", str(r.get("tier", "silver")))
	var kind := str((r.get("doors", ["fight", "fight", "fight"]) as Array)[clampi(i, 0, 2)])
	var out := {"kind": kind}
	match kind:
		"fight":
			var pool: Array = tc.get("pool", [])
			var g: Array = (pool[rng.randi() % pool.size()] as Array).duplicate() if not pool.is_empty() else []
			r["pending"] = g
			out["enemies"] = g
		"heal":
			_restore_pct(float(tc.get("heal", 0.4)))
		"trap":
			var traps: Array = tc.get("traps", ["spikes", "drain", "ambush"])
			var t := str(traps[rng.randi() % traps.size()])
			out["trap"] = t
			match t:
				"spikes":
					_hurt_pct(float(tc.get("spikes", 0.2)))
				"drain":
					_drain_pct(float(tc.get("drain", 0.35)))
				_:
					var amb: Array = tc.get("ambush", [])
					var ga: Array = (amb[rng.randi() % amb.size()] as Array).duplicate() if not amb.is_empty() else []
					r["pending"] = ga
					out["enemies"] = ga
	return out


static func room_done() -> String:
	var r := run_state()
	r["room"] = int(r.get("room", 1)) + 1
	if int(r["room"]) >= int(r.get("rooms", 10)):
		var tc := trial_cfg("corredor", str(r.get("tier", "silver")))
		r["pending"] = (tc.get("guardian", []) as Array).duplicate()
		r["pending_boss"] = true
		return "guardian"
	r["doors"] = roll_doors(trial_cfg("corredor", str(r.get("tier", "silver"))))
	r["hint"] = rng.randi() % 3
	return "next"


static func _snapshot() -> Dictionary:
	var s := Game.state
	return {
		"members": (s.get("members", {}) as Dictionary).duplicate(true),
		"party": (s.get("party", []) as Array).duplicate(),
		"roster": (s.get("roster", []) as Array).duplicate(),
		"inventory": (s.get("inventory", {}) as Dictionary).duplicate(true),
		"relics": (s.get("relics", {}) as Dictionary).duplicate(true) if s.get("relics") is Dictionary else {},
	}


static func _restore(snap: Dictionary) -> void:
	var s := Game.state
	for k in ["members", "party", "roster", "inventory", "relics"]:
		if snap.has(k):
			s[k] = snap[k]


static func _apply_preset(tc: Dictionary) -> void:
	var s := Game.state
	var lv := int(tc.get("level", 45))
	var tier := str(tc.get("gearTier", "legendary"))
	var ids := []
	for e in tc.get("party", []):
		var id := str(e)
		var m := Party.make_member(id, lv)
		_auto_alloc(m)
		_auto_learn(m, 99)
		_gear(m, tier)
		Stats.heal_full(m)
		s["members"][id] = m
		ids.append(id)
	s["party"] = ids
	var inv: Dictionary = (tc.get("items", {}) as Dictionary).duplicate()
	for id in (s.get("inventory", {}) as Dictionary).keys():
		var it: Dictionary = Db.items.get(str(id), {})
		if str(it.get("kind", "")) in ["key", "weapon", "armor", "clothes", "griffin", "accessory", "relic"]:
			inv[id] = s["inventory"][id]
	s["inventory"] = inv
	s["relics"] = {"main": "", "support": ["", ""]}
	Game.party_changed.emit()


static func _auto_alloc(m: Dictionary) -> void:
	var role := Combat.role_of(str(m.get("classId", "")))
	var order: Array = ["mag", "hp", "res"] if role in ["support", "mage", "summoner"] else ["atk", "hp", "def"]
	var i := 0
	var guard := 0
	while int(m.get("statPoints", 0)) > 0 and guard < 400:
		guard += 1
		Stats.allocate(m, str(order[i % order.size()]), 1)
		i += 1


static func _auto_learn(m: Dictionary, max_rank: int) -> void:
	var guard := 0
	var changed := true
	while changed and guard < 60:
		guard += 1
		changed = false
		for n in Stats.tree(m):
			var sid := str(n.get("skill", ""))
			if Progression.skill_level(m, sid) >= max_rank:
				continue
			if Stats.can_learn(m, sid).get("ok", false):
				var r := Stats.learn(m, sid)
				var bl := int(r.get("branch", 0))
				if bl > 0:
					Progression.choose_branch(m, sid, bl, 0)
				changed = true
	m.erase("equipped")
	Progression.equipped(m)


static func _gear(m: Dictionary, tier: String) -> void:
	var ids := Db.items.keys()
	ids.sort()
	for slot in ["weapon", "armor", "clothes", "accessory"]:
		var best := ""
		var bs := -1.0
		for iid in ids:
			var it: Dictionary = Db.items[iid]
			if str(it.get("tier", "")) != tier or Stats.slot_of(it) != slot:
				continue
			if not Stats.can_equip(m, str(iid)).get("ok", false):
				continue
			var sc := 0.0
			var stt: Dictionary = it.get("stats", {}) if it.get("stats") is Dictionary else {}
			for k in stt:
				sc += absf(float(stt[k])) if not str(k).ends_with("Regen") else 20.0
			if sc > bs:
				bs = sc
				best = str(iid)
		if best != "":
			m["equip"][slot] = best


static func _stash_consumables() -> Dictionary:
	var out := {}
	var inv: Dictionary = Game.state.get("inventory", {})
	for id in inv.keys():
		var it: Dictionary = Db.items.get(str(id), {})
		if str(it.get("kind", "")) == "consumable":
			out[id] = int(inv[id])
	for id in out:
		Inventory.remove(str(id), int(out[id]))
	return out


static func _restore_pct(p: float) -> void:
	for m in Party.active():
		var s := Stats.get_stats(m)
		for k in ["hp", "mp", "sp"]:
			var mx := int(s.get(k, 0))
			if k == "hp" and int(m.get("hp", 0)) <= 0:
				m["hp"] = maxi(1, int(mx * p * 0.5))
				continue
			m[k] = mini(mx, int(m.get(k, 0)) + int(round(mx * p)))


static func _hurt_pct(p: float) -> void:
	for m in Party.active():
		var mx := int(Stats.get_stats(m).get("hp", 1))
		if int(m.get("hp", 0)) > 0:
			m["hp"] = maxi(1, int(m.get("hp", 0)) - int(round(mx * p)))


static func _drain_pct(p: float) -> void:
	for m in Party.active():
		var s := Stats.get_stats(m)
		for k in ["mp", "sp"]:
			m[k] = maxi(0, int(m.get(k, 0)) - int(round(int(s.get(k, 0)) * p)))


static func setup_lyra() -> void:
	var m := Party.member("lyra")
	if m.is_empty():
		m = Party.recruit("lyra")
	if m.is_empty():
		return
	var s := Game.state
	if not (s["party"] as Array).has("lyra"):
		if (s["party"] as Array).size() >= Party.MAX_ACTIVE:
			s["party"][s["party"].size() - 1] = "lyra"
		else:
			s["party"].append("lyra")
	_auto_alloc(m)
	_auto_learn(m, 2)
	var wpn := str(cfg().get("lyraWeapon", ""))
	if Db.items.has(wpn):
		m["equip"]["weapon"] = wpn
	Stats.heal_full(m)
	Game.party_changed.emit()


static func wish_options() -> Array:
	var out := []
	for o in cfg().get("wish", {}).get("options", []):
		var id := str(o)
		if id == "area" and Game.has_flag("pg_jardim_aberto"):
			continue
		out.append(id)
	return out


static func grant_wish(id: String, pick_seed: int = -1) -> Dictionary:
	var w: Dictionary = cfg().get("wish", {})
	if Inventory.count(SPARK) < WISH_COST:
		return {"ok": false}
	if not wish_options().has(id):
		return {"ok": false}
	Inventory.remove(SPARK, WISH_COST)
	st()["wishes"] = int(st().get("wishes", 0)) + 1
	var out := {"ok": true, "id": id}
	match id:
		"xp":
			for m in Party.all_members():
				var amt := int(round(Stats.xp_to_next(int(m.get("level", 1))) * float(w.get("xpLevels", 1.2))))
				Stats.gain_xp(m, amt)
				out["n"] = amt
		"ap":
			for m in Party.all_members():
				m["ap"] = int(m.get("ap", 0)) + int(w.get("ap", 400))
			out["n"] = int(w.get("ap", 400))
		"relic":
			var pool := []
			for r in w.get("relics", []):
				if Db.items.has(str(r)) and Inventory.count(str(r)) <= 0 and not _relic_equipped(str(r)):
					pool.append(str(r))
			if pool.is_empty():
				Game.add_gold(int(w.get("relicGold", 6000)))
				out["gold"] = int(w.get("relicGold", 6000))
			else:
				if pick_seed >= 0:
					rng.seed = pick_seed
				var r2 := str(pool[rng.randi() % pool.size()])
				Inventory.add(r2, 1)
				out["item"] = r2
		"area":
			Game.set_flag("pg_jardim_aberto", true)
			Quests.notify({"type": "flag", "flag": "pg_jardim_aberto"})
		"challenge":
			out["enemies"] = (w.get("challenge", []) as Array).duplicate()
	_flag("pg_primeiro_desejo")
	Game.party_changed.emit()
	return out


static func _relic_equipped(id: String) -> bool:
	for e in Progression.equipped_relics():
		if str(e[0]) == id:
			return true
	return false


static func can_ngplus() -> bool:
	return Game.has_flag("devorador_verdadeiro_derrotado")


static func start_ngplus() -> void:
	var old: Dictionary = Game.state
	var keep_members: Dictionary = (old.get("members", {}) as Dictionary).duplicate(true)
	var inv := {}
	for id in (old.get("inventory", {}) as Dictionary):
		var it: Dictionary = Db.items.get(str(id), {})
		if it.is_empty() or str(it.get("kind", "")) == "key":
			continue
		inv[id] = int(old["inventory"][id])
	var cycle := ngplus() + 1
	var gold := int(old.get("gold", 0))
	var diff := str(old.get("difficulty", "normal"))
	var relics = (old.get("relics", {}) as Dictionary).duplicate(true) if old.get("relics") is Dictionary else null
	var playtime := float(old.get("playtime", 0.0))
	var hname := Game.hero_name()
	Game.new_game(hname)
	var s: Dictionary = Game.state
	var hero := str(s.get("hero", "aren"))
	for id in keep_members:
		Stats.heal_full(keep_members[id])
	if keep_members.has(hero):
		s["members"] = keep_members
	s["inventory"] = inv
	s["gold"] = gold
	s["difficulty"] = diff
	s["playtime"] = playtime
	if relics is Dictionary:
		s["relics"] = relics
	s["postgame"] = {"ngplus": cycle}
	st()
	s["flags"]["ngplus"] = cycle
	Game.party_changed.emit()


static func run(cmd: Dictionary, runner: Node) -> void:
	var a := str(cmd.get("postgame", ""))
	match a:
		"trial":
			await _ui_trial(runner, str(cmd.get("id", "forja")))
		"won":
			await _ui_won(runner)
		"lost":
			await _ui_lost(runner)
		"door":
			await _ui_door(runner, int(cmd.get("i", 0)))
		"hint":
			var d: Node = runner._ensure_dialog()
			await d.say("", "neutral", door_hint(int(cmd.get("i", 0))), "", true)
		"leave":
			await _ui_leave(runner)
		"seals":
			await _ui_seals(runner)
		"wish":
			await _ui_wish(runner)
		"wish_won":
			add_sparks(int(cfg().get("wish", {}).get("challengeSparks", 2)))
			var rw := str(cfg().get("wish", {}).get("challengeItem", ""))
			if Db.items.has(rw):
				Inventory.add(rw, 1)
				Toast.push(I18n.t("got_item", {"item": Db.item_name(rw), "n": 1}), Db.tier_color(str(Db.item(rw).get("tier", "common"))), Db.item_icon(rw, "gem"))
			Toast.push(I18n.t("pg_sparks_got", {"n": int(cfg().get("wish", {}).get("challengeSparks", 2))}), Color("#ffe7a0"), "star")
		"ngplus":
			await _ui_ngplus(runner)
		"lyra":
			setup_lyra()
		"floor":
			await _ui_floor(runner, str(cmd.get("rule", "")))
		"recover":
			recover()
		"font":
			Party.heal_all()
			Sfx.play("heal")
			Toast.push(I18n.t("pg_font_healed"), UiKit.GOOD, "heart")


static func _battle_cmd(enemies: Array, boss: bool) -> Dictionary:
	return {"battle": {"enemies": enemies, "boss": boss, "bg": "ruins", "canFlee": false}, "win": [{"postgame": "won"}], "lose": [{"postgame": "lost"}]}


static func _progress_text() -> String:
	var r := run_state()
	var trial := str(r.get("trial", ""))
	if trial == "corredor":
		return I18n.t("pg_room_card", {"n": int(r.get("room", 1)), "max": int(r.get("rooms", 10))})
	var key := "pg_floor_card" if trial == "escalada" else "pg_bout_card"
	return I18n.t(key, {"n": int(r.get("step", 0)) + 1, "max": (r.get("battles", []) as Array).size()})


static func _push_battle(runner: Node) -> void:
	var boss := false
	for e in current_battle():
		if bool(Db.enemies.get(str(e), {}).get("boss", false)):
			boss = true
	runner._push([{"title_card": {"text": "%s — %s" % [trial_name(str(run_state().get("trial", ""))), _progress_text()]}}, _battle_cmd(current_battle(), boss)])


static func _ui_trial(runner: Node, id: String) -> void:
	var d: Node = runner._ensure_dialog()
	if Tutorial.trigger("pg_trials"):
		await Tutorial.wait_closed()
	await d.say("oriana", "neutral", I18n.t("pg_trial_desc_" + id), "", true)
	var sl := seal(id)
	await d.say("", "neutral", I18n.t("pg_trial_status", {"trial": trial_name(id), "seal": tier_name(sl) if sl != "" else I18n.t("pg_seal_none")}), "", false)
	var opts := tiers_open(id)
	var labels := []
	for t in opts:
		labels.append(I18n.t("pg_start_tier", {"tier": tier_name(t)}))
	labels.append(I18n.t("ui_cancel"))
	var k: int = await d.choose(labels)
	if k < 0 or k >= opts.size():
		return
	var tier := str(opts[k])
	begin(id, tier)
	runner._hide_box()
	Sfx.play("magic")
	match id:
		"forja":
			await d.say("oriana", "determined", I18n.t("pg_forja_go", {"lv": int(trial_cfg(id, tier).get("level", 45))}), "", true)
			_push_battle(runner)
		"escalada":
			await d.say("oriana", "determined", I18n.t("pg_escalada_go", {"n": (run_state().get("battles", []) as Array).size()}), "", true)
			_push_battle(runner)
		"corredor":
			await d.say("oriana", "determined", I18n.t("pg_corredor_go", {"n": int(run_state().get("rooms", 10))}), "", true)
			runner._push([{"warp": {"map": "torre_corredor", "x": 7, "y": 7, "dir": "up"}}, {"title_card": {"text": "%s — %s" % [trial_name(id), _progress_text()]}}])


static func _ui_won(runner: Node) -> void:
	if not active():
		return
	var trial := str(run_state().get("trial", ""))
	var res := battle_won()
	match res:
		"next":
			if trial == "corredor":
				runner._push([{"warp": {"map": "torre_corredor", "x": 7, "y": 7, "dir": "up"}}, {"title_card": {"text": "%s — %s" % [trial_name(trial), _progress_text()]}}])
			else:
				_push_battle(runner)
		"guardian":
			runner._push([{"warp": {"map": "torre_corredor", "x": 7, "y": 7, "dir": "up"}}, {"title_card": {"text": I18n.t("pg_guardian_card")}}, _battle_cmd(current_battle(), true)])
		"clear":
			await _ui_clear(runner, trial)


static func _ui_clear(runner: Node, trial: String) -> void:
	var tier := str(run_state().get("tier", "silver"))
	var res := finish(true)
	if trial == "corredor":
		runner._push([{"warp": {"map": "torre_aurora", "x": 13, "y": 11, "dir": "up"}}, {"postgame": "seals"}])
	var d: Node = runner._ensure_dialog()
	Sfx.play("victory")
	await d.say("oriana", "happy", I18n.t("pg_clear", {"trial": trial_name(trial), "tier": tier_name(tier)}), "", true)
	if str(res.get("seal", "")) != "":
		Toast.push(I18n.t("pg_seal_got", {"tier": tier_name(str(res["seal"])), "trial": trial_name(trial)}), Color("#ffe7a0") if res["seal"] == "gold" else Color("#dfe6f0"), "star")
	Toast.push(I18n.t("pg_sparks_got", {"n": int(res.get("sparks", 0))}), Color("#ffe7a0"), "star")
	if str(res.get("item", "")) != "" and Db.items.has(str(res["item"])):
		Toast.push(I18n.t("got_item", {"item": Db.item_name(str(res["item"])), "n": 1}), Db.tier_color(str(Db.item(str(res["item"])).get("tier", "common"))), Db.item_icon(str(res["item"]), "gem"))
	if seal_count() >= 6 and not Game.has_flag("pg_selos_aviso"):
		Game.set_flag("pg_selos_aviso", true)
		await d.say("oriana", "surprised", I18n.t("pg_six_seals"), "", true)


static func _ui_lost(runner: Node) -> void:
	if not active():
		return
	var trial := str(run_state().get("trial", ""))
	finish(false)
	var d: Node = runner._ensure_dialog()
	if trial == "corredor":
		runner._push([{"warp": {"map": "torre_aurora", "x": 13, "y": 11, "dir": "up"}}, {"say": "oriana", "expr": "sad", "text": I18n.t("pg_failed", {"trial": trial_name(trial)})}])
		return
	await d.say("oriana", "sad", I18n.t("pg_failed", {"trial": trial_name(trial)}), "", true)


static func _ui_door(runner: Node, i: int) -> void:
	var d: Node = runner._ensure_dialog()
	if not active() or str(run_state().get("trial", "")) != "corredor":
		await d.say("", "neutral", I18n.t("pg_door_closed"), "", true)
		runner._push([{"warp": {"map": "torre_aurora", "x": 13, "y": 11, "dir": "up"}}])
		return
	var r := open_door(i)
	match str(r.get("kind", "")):
		"fight":
			Sfx.play("encounter")
			runner._push([{"narrate": I18n.t("pg_door_fight")}, _battle_cmd(r.get("enemies", []), false)])
		"heal":
			Sfx.play("heal")
			await d.say("", "neutral", I18n.t("pg_door_heal"), "", true)
			_ui_after_room(runner)
		"trap":
			Sfx.play("debuff")
			var t := str(r.get("trap", "spikes"))
			if r.has("enemies"):
				runner._push([{"narrate": I18n.t("pg_trap_" + t)}, _battle_cmd(r.get("enemies", []), false)])
				return
			var w = runner._w()
			if w and w.has_method("shake"):
				w.shake(0.3, 3.0)
			await d.say("", "neutral", I18n.t("pg_trap_" + t), "", true)
			_ui_after_room(runner)


static func _ui_after_room(runner: Node) -> void:
	var res := room_done()
	var trial := "corredor"
	if res == "guardian":
		runner._push([{"warp": {"map": "torre_corredor", "x": 7, "y": 7, "dir": "up"}}, {"title_card": {"text": I18n.t("pg_guardian_card")}}, _battle_cmd(current_battle(), true)])
	else:
		runner._push([{"warp": {"map": "torre_corredor", "x": 7, "y": 7, "dir": "up"}}, {"title_card": {"text": "%s — %s" % [trial_name(trial), _progress_text()]}}])


static func _ui_leave(runner: Node) -> void:
	var d: Node = runner._ensure_dialog()
	if active():
		await d.say("", "neutral", I18n.t("pg_leave_ask"), "", false)
		var k: int = await d.choose([I18n.t("ui_yes"), I18n.t("ui_no")])
		if k != 0:
			runner._push([{"warp": {"map": "torre_corredor", "x": 7, "y": 7, "dir": "up"}}])
			return
		finish(false)
	runner._push([{"warp": {"map": "torre_aurora", "x": 13, "y": 11, "dir": "up"}}])


static func _ui_seals(runner: Node) -> void:
	if Tutorial.trigger("pg_seals"):
		await Tutorial.wait_closed()
	runner._hide_box()
	if ResourceLoader.exists(SEALS_PANEL):
		var node := Game.push_overlay(SEALS_PANEL, {})
		await runner._wait_node(node)


static func _ui_wish(runner: Node) -> void:
	var d: Node = runner._ensure_dialog()
	if Tutorial.trigger("pg_wish"):
		await Tutorial.wait_closed()
	var have := Inventory.count(SPARK)
	if have < WISH_COST:
		await d.say("", "neutral", I18n.t("pg_wish_need", {"n": WISH_COST, "have": have}), "", true)
		return
	await d.say("", "neutral", I18n.t("pg_wish_ask", {"n": WISH_COST, "have": have}), "", false)
	var opts := wish_options()
	var labels := []
	for o in opts:
		labels.append(I18n.t("pg_wish_" + str(o)))
	labels.append(I18n.t("ui_cancel"))
	var k: int = await d.choose(labels)
	if k < 0 or k >= opts.size():
		return
	var res := grant_wish(str(opts[k]))
	if not res.get("ok", false):
		return
	Sfx.play("levelup")
	runner._hide_box()
	match str(res["id"]):
		"xp":
			await d.say("", "neutral", I18n.t("pg_wish_xp_done"), "", true)
		"ap":
			await d.say("", "neutral", I18n.t("pg_wish_ap_done", {"n": int(res.get("n", 0))}), "", true)
		"relic":
			if res.has("item"):
				await d.say("", "neutral", I18n.t("pg_wish_relic_done", {"item": Db.item_name(str(res["item"]))}), "", true)
			else:
				await d.say("", "neutral", I18n.t("pg_wish_relic_gold", {"n": int(res.get("gold", 0))}), "", true)
		"area":
			await d.say("", "neutral", I18n.t("pg_wish_area_done"), "", true)
		"challenge":
			await d.say("", "neutral", I18n.t("pg_wish_challenge_go"), "", true)
			runner._push([{"battle": {"enemies": res.get("enemies", []), "boss": true, "bg": "void", "canFlee": false}, "win": [{"postgame": "wish_won"}], "lose": [{"narrate": I18n.t("pg_wish_challenge_lost")}]}])


static func _ui_ngplus(runner: Node) -> void:
	var d: Node = runner._ensure_dialog()
	if not can_ngplus():
		await d.say("oriana", "neutral", I18n.t("pg_ng_locked"), "", true)
		return
	await d.say("oriana", "neutral", I18n.t("pg_ng_ask", {"n": ngplus() + 1}), "", false)
	var k: int = await d.choose([I18n.t("pg_ng_yes"), I18n.t("ui_cancel")])
	if k != 0:
		return
	await d.say("", "neutral", I18n.t("pg_ng_confirm"), "", false)
	var k2: int = await d.choose([I18n.t("ui_yes"), I18n.t("ui_no")])
	if k2 != 0:
		return
	runner._hide_box()
	runner.finished.connect(func(): _go_ngplus.call_deferred(), CONNECT_ONE_SHOT)


static func _go_ngplus() -> void:
	start_ngplus()
	Game.goto(Game.WORLD_SCENE, {"map": "casa_aren", "x": 8, "y": 5, "script": "pg_ngplus_inicio"}, 0.6)


static func _ui_floor(runner: Node, rule: String) -> void:
	var d: Node = runner._ensure_dialog()
	match rule:
		"dark":
			for m in Party.active():
				m["mp"] = int(int(m.get("mp", 0)) * 0.5)
			Sfx.play("debuff")
			await d.say("", "neutral", I18n.t("pg_floor_dark"), "", true)
		_:
			await d.say("", "neutral", I18n.t("pg_floor_" + rule), "", true)


static func sim_cmd(c: Dictionary) -> void:
	match str(c.get("postgame", "")):
		"trial":
			var id := str(c.get("id", "forja"))
			var tier := "gold" if seal(id) != "" else "silver"
			if seal(id) == "gold":
				return
			begin(id, tier, 7)
			finish(true)
		"lyra":
			setup_lyra()
		"wish":
			if Inventory.count(SPARK) >= WISH_COST:
				grant_wish("area" if wish_options().has("area") else "ap")
