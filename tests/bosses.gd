extends Node

const LANGS := ["pt", "en", "it", "es", "ja"]
const BOSSES := ["lobo_alfa", "golem_cristal", "mao_torta", "colosso_brasa", "harpia_ambar", "capitao_varrick", "lyra_corrompida", "caelum", "rainha_cogumelo", "fera_branca", "grifo_negro"]
const SILENT := ["say", "narrate", "shake", "sfx", "music", "emote", "tutorial", "save", "choice", "battle", "warp"]

var tree: SceneTree
var passes := 0
var failures: Array = []
var scripts_backup: Dictionary = {}


func check(cond: bool, label: String) -> void:
	if cond:
		passes += 1
	else:
		failures.append(label)
		printerr("BOSSES FAIL: ", label)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Tutorial.enabled = false
	test_packs()
	test_boss_data()
	test_fulgor()
	test_gifts()
	await test_recruit()
	print("BOSSES passes=%d failures=%d" % [passes, failures.size()])
	for f in failures:
		print("  - ", f)
	await tree.create_timer(0.3).timeout
	tree.quit(0 if failures.is_empty() else 1)


func missing_texts(v: Variant) -> int:
	var n := 0
	if v is Dictionary:
		if v.has("pt"):
			for l in LANGS:
				if str(v.get(l, "")).strip_edges() == "":
					n += 1
			return n
		for k in v:
			n += missing_texts(v[k])
	elif v is Array:
		for x in v:
			n += missing_texts(x)
	return n


func test_packs() -> void:
	for kind in ["scripts", "journal", "skills", "characters", "combos"]:
		var data = JSON.parse_string(FileAccess.get_file_as_string("res://data/%s/bosses.json" % kind))
		check(data is Dictionary, "pack parses: " + kind)
		check(missing_texts(data) == 0, "%s pack has all texts in 5 languages" % kind)


func test_boss_data() -> void:
	for id in BOSSES:
		var e: Dictionary = Db.enemies.get(id, {})
		check(not (e.get("gifts", []) as Array).is_empty(), id + " has a gift")
		check(Db.skills.has(str(e.get("ultimate", ""))), id + " has an ultimate")
		check(missing_texts([e.get("desc"), e.get("gifts")]) == 0, id + " texts in 5 languages")


func test_fulgor() -> void:
	Game.new_game("Teo")
	Party.recruit("brann")
	for id in BOSSES:
		var ally := Combat.make_ally("aren", 0)
		var u := Combat.make_enemy(id, 0)
		Combat.add_fulgor(u, 10)
		check(int(u["fulgor"]) > 0, id + " gains fulgor")
		u["fulgor"] = Combat.FULGOR_MAX
		var ult: Dictionary = {}
		for a in Combat.enemy_actions(u, [u], [ally]):
			if str(a.get("kind", "")) == "ultimate":
				ult = a
		check(not ult.is_empty(), id + " plans the ultimate with full fulgor")
		if ult.is_empty():
			continue
		check(bool(ult["info"].get("charged", false)), id + " telegraphs the ultimate")
		var hp := float(u["stats"]["hp"])
		u["dmg_round"] = hp * 0.18
		check(Combat.charge_broken(u) and not Combat.charge_broken(u, ult["info"]), id + " ultimate is harder to break than a charge")
		u["dmg_round"] = hp * 0.23
		check(Combat.charge_broken(u, ult["info"]), id + " ultimate can be broken")
		Combat.break_charge(u, ult["info"])
		check(int(u["fulgor"]) == Combat.BOSS_FULGOR_BROKEN, id + " loses fulgor when broken")
	var mob := Combat.make_enemy("lobo_cinzento", 0)
	Combat.add_fulgor(mob, 50)
	check(int(mob["fulgor"]) == 0, "common enemies have no fulgor")


func test_gifts() -> void:
	var ally := Combat.make_ally("aren", 0)
	var wolf := Combat.make_enemy("lobo_alfa", 0)
	check(not (wolf.get("passives", {}) as Dictionary).is_empty(), "gift becomes a passive")
	var lyra := Combat.make_enemy("lyra_corrompida", 0)
	Combat.battle_start([ally], [lyra])
	check(int(lyra["fulgor"]) == 30, "corrupted lyra starts with fulgor")


func strip(v: Variant) -> Variant:
	if v is Array:
		var out := []
		for c in v:
			if c is Dictionary:
				if c.has("choice"):
					out.append_array(strip(c["choice"][0].get("then", [])))
					continue
				if c.has("battle"):
					out.append_array(strip(c.get("win", [])))
					continue
				if SILENT.any(func(k): return c.has(k)):
					continue
				var d: Dictionary = c.duplicate(true)
				for k in ["then", "else"]:
					if d.has(k):
						d[k] = strip(d[k])
				out.append(d)
		return out
	return v


func play(id: String) -> void:
	var r = ScriptRunner.new()
	tree.root.add_child(r)
	await r.run([{"script": id}])
	r.queue_free()
	await tree.process_frame


func test_recruit() -> void:
	scripts_backup = Db.scripts
	var quiet := {}
	for k in Db.scripts:
		quiet[k] = strip(Db.scripts[k])
	Db.scripts = quiet
	Game.new_game("Teo")
	Story.lock_story_flags()
	check(not Game.has_flag("ult_varrick"), "varrick ultimate starts locked")
	for m in ["brann", "mira", "tova"]:
		Party.recruit(m)
	await play("ev_ruinas_chegada")
	check(not Party.is_guest("varrick"), "varrick stays away before his defeat")
	Game.set_flag("varrick_defeated", true)
	await play("ev_ruinas_chegada")
	check(Party.is_guest("varrick") and Game.has_flag("varrick_guest"), "varrick arrives as guest in the ruins")
	await play("ev_lyra")
	check(Game.has_flag("varrick_joined") and (Game.state["roster"] as Array).has("varrick"), "varrick joins after lyra")
	check(not Party.is_guest("varrick"), "varrick is no longer a guest")
	check(Game.has_flag("ult_varrick") and Game.has_flag("combo_ordem_recusada"), "varrick ultimate and combo unlocked")
	var u := Combat.make_ally("varrick", 0)
	check(not u.is_empty() and float(u["stats"]["hp"]) > 0.0, "varrick can fight")
	Game.new_game("Teo")
	Story.lock_story_flags()
	Game.set_flag("varrick_defeated", true)
	await play("ev_santuario_entrada")
	check((Game.state["roster"] as Array).has("varrick"), "older saves meet varrick at the sanctuary")
	var n := (Game.state["roster"] as Array).size()
	await play("ev_santuario_entrada")
	check((Game.state["roster"] as Array).size() == n, "varrick joins only once")
	Db.scripts = scripts_backup
