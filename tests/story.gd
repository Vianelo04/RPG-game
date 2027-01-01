extends Node

const MEMBERS := ["brann", "sef", "mira", "kael", "tova"]
const LANGS := ["pt", "en", "it", "es", "ja"]
const BOND_TAB := "res://scenes/menu/tabs/BondTab.gd"

var tree: SceneTree
var passes := 0
var failures: Array = []


func check(cond: bool, label: String) -> void:
	if cond:
		passes += 1
	else:
		failures.append(label)
		printerr("STORY FAIL: ", label)


func wait(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func world() -> Node:
	var cs := tree.current_scene
	if cs != null and cs.has_method("load_map"):
		return cs
	return null


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Tutorial.enabled = false
	test_data()
	test_guests()
	test_story_locks()
	test_bonds()
	await test_bond_tab()
	await test_field_world()
	await test_guest_scripts()
	if DisplayServer.get_name() != "headless":
		await take_shots()
	print("STORY passes=%d failures=%d" % [passes, failures.size()])
	for f in failures:
		print("  - ", f)
	await wait(0.5)
	tree.quit(0 if failures.is_empty() else 1)


func _texts(v: Variant, out: Array) -> void:
	if v is Dictionary:
		if v.has("pt") and v.has("en"):
			out.append(v)
			return
		for k in v:
			_texts(v[k], out)
	elif v is Array:
		for e in v:
			_texts(e, out)


func _has_cmd(v: Variant, key: String, val: String) -> bool:
	if v is Dictionary:
		if v.has(key) and str(v[key]) == val:
			return true
		for k in v:
			if _has_cmd(v[k], key, val):
				return true
	elif v is Array:
		for e in v:
			if _has_cmd(e, key, val):
				return true
	return false


func test_data() -> void:
	for kind in ["maps", "scripts", "quests", "journal", "bonds", "combos", "tutorials", "enemies", "items"]:
		var p := "res://data/%s/story.json" % kind
		if not FileAccess.file_exists(p):
			continue
		var data = JSON.parse_string(FileAccess.get_file_as_string(p))
		check(data != null, "pack parses: " + kind)
		var txt: Array = []
		_texts(data, txt)
		var bad := 0
		for d in txt:
			for l in LANGS:
				if not d.has(l) or str(d[l]).strip_edges() == "":
					bad += 1
		check(bad == 0, "%s pack: all texts in 5 languages (%d missing)" % [kind, bad])
	for m in ["costa_leste", "gruta_farol", "vale_fundo", "pedreira_funda", "ermo_ambar", "torre_ventos"]:
		check(not Db.map(m).is_empty(), "region map " + m)
	for m in ["costa_leste", "vale_fundo", "ermo_ambar"]:
		check(Db.map(m).get("waystone") is Dictionary, "waystone in " + m)
		check(Db.map(m).get("worldPos") != null, "worldPos in " + m)
		var found := false
		var raw = JSON.parse_string(FileAccess.get_file_as_string("res://data/fastTravelPoints/story.json"))
		for fp in raw:
			if str(fp.get("map", "")) == m:
				found = true
		check(found, "fast travel point " + m)
	for q in ["mq13_costa", "mq14_vale", "mq15_ermo"]:
		check(Db.quests.has(q), "quest " + q)
		check((Db.quests[q].get("after", []) as Array).has("mq06_asas"), q + " opens after mq06")
	check((Db.quests["mq07_picos"].get("after", []) as Array).size() == 3, "mq07 waits for the three regions")
	for m in MEMBERS:
		var ult := Combat.ultimate_id(m)
		var defs := Story.bond_defs(m)
		check(defs.size() == 3, "3 bond talks for " + m)
		for i in 3:
			var qid := "sq_%s_%d" % [m, i + 1]
			check(Db.quests.has(qid), "personal quest " + qid)
			if Db.quests.has(qid):
				check(str(Db.quests[qid].get("type", "")) == "historia", qid + " is historia")
				check(str(defs[i].get("starts", "")) == qid, "bond %d starts %s" % [i + 1, qid])
		var found_g := false
		for sid in Db.scripts:
			if _has_cmd(Db.scripts[sid], "guest", m):
				found_g = true
				break
		check(found_g, m + " travels as guest in some script")
		var found_j := false
		for sid in Db.scripts:
			if _has_cmd(Db.scripts[sid], "join", m):
				found_j = true
				break
		check(found_j, m + " joins in some script")
		var sk_flag := ""
		for sid in Db.skills:
			if str(Db.skills[sid].get("ultimate_of", "")) == m:
				sk_flag = str(Db.skills[sid].get("unlock_flag", ""))
		check(sk_flag == "ult_" + m, m + " ultimate gated by ult flag")
		var last := "sq_%s_3" % m
		var sets_ult := false
		for sid in Db.scripts:
			if _has_cmd(Db.scripts[sid], "flag", "ult_" + m):
				sets_ult = true
		check(sets_ult, "some script unlocks ult_" + m)
		check(Db.quests.has(last), "final personal quest " + last)
	for cid in ["lamina_sombra", "luz_guia", "flecha_forjada", "martelo_aurora"]:
		check(Db.combos.has(cid) and (Db.combos[cid].get("members", []) as Array).has("aren"), "hero duo combo " + cid)


func test_guests() -> void:
	Game.new_game("Teo")
	check(Party.guests().is_empty(), "no guests at start")
	var gm := Party.add_guest("brann")
	check(not gm.is_empty(), "add_guest returns member")
	check(Party.is_guest("brann"), "brann is guest")
	check((Game.state["party"] as Array).has("brann"), "guest in active party")
	check(not (Game.state["roster"] as Array).has("brann"), "guest not in roster")
	check(Party.all_members().any(func(m): return str(m.get("id", "")) == "brann"), "guest counted for xp and healing")
	check(Story.in_party("brann") and not Story.can("push"), "guest must walk ahead to push")
	Game.state["lead"] = "brann"
	check(Story.can("push"), "guest grants push ability")
	check(Party.set_active(["aren"]) and (Game.state["party"] as Array).has("brann"), "set_active keeps guest")
	check(Party.remove_guest("brann"), "remove_guest ok")
	check(not Party.is_guest("brann") and not (Game.state["party"] as Array).has("brann"), "guest left party")
	check(not Story.can("push"), "push lost after guest leaves")
	Party.add_guest("brann")
	Party.recruit("brann")
	check(not Party.is_guest("brann") and (Game.state["roster"] as Array).has("brann"), "recruit turns guest into member")
	Party.recruit("mira")
	Party.recruit("sef")
	var before := (Game.state["party"] as Array).size()
	Party.add_guest("kael")
	check(Party.is_guest("kael") and (Game.state["party"] as Array).size() <= 4, "guest fits in full party")
	check((Game.state["party"] as Array).has("aren"), "hero kept when guest bumps a member")
	Party.remove_guest("kael")
	check((Game.state["party"] as Array).size() == before, "bumped member returns when guest leaves")


func test_story_locks() -> void:
	Game.new_game("Teo")
	Party.recruit("brann")
	Story.lock_story_flags()
	check(Combat.ultimate_id("brann") == "", "brann ultimate locked at start")
	Game.set_flag("ult_brann", true)
	check(Combat.ultimate_id("brann") != "", "ult flag unlocks brann ultimate")
	check(not Combat.combo_unlocked(Db.combos.get("lamina_sombra", {})), "duo combo locked at start")
	Game.set_flag("combo_lamina_sombra", true)
	check(Combat.combo_unlocked(Db.combos.get("lamina_sombra", {})), "duo combo unlocks with flag")


func test_bonds() -> void:
	Game.new_game("Teo")
	Story.lock_story_flags()
	check(Story.available_bonds().is_empty(), "no bonds without companions")
	Party.add_guest("brann")
	check(Story.available_bonds().is_empty(), "guests have no bond talks yet")
	Party.recruit("brann")
	var av := Story.available_bonds()
	check(av.size() == 1 and str(av[0].get("id", "")) == "bond_brann_1", "bond_brann_1 ready after joining")
	var e0 := Story.bond_entries("brann")
	check(e0.size() == 3 and e0[0]["state"] == "ready" and e0[1]["state"] == "locked", "bond entries ready/locked")
	Story.finish_bond(Db.bonds["bond_brann_1"])
	check(Story.bond_level("brann") == 1, "bond level 1")
	check(Quests.status("sq_brann_1") == "active", "bond 1 starts sq_brann_1")
	check(Story.available_bonds().is_empty(), "bond 2 waits for quest and story")
	var st: Dictionary = Quests.store()
	st["sq_brann_1"]["status"] = "done"
	check(Story.available_bonds().is_empty(), "bond 2 still gated by frag_vale")
	Game.set_flag("frag_vale", true)
	av = Story.available_bonds()
	check(av.size() == 1 and str(av[0].get("id", "")) == "bond_brann_2", "bond 2 ready after quest and frag_vale")
	Story.finish_bond(Db.bonds["bond_brann_2"])
	check(Quests.status("sq_brann_2") == "active", "bond 2 starts sq_brann_2")
	var e1 := Story.bond_entries("brann")
	check(e1[0]["state"] == "done" and e1[1]["state"] == "done" and e1[2]["state"] == "locked", "bond entries after two talks")
	Quests.store()["sq_brann_2"]["status"] = "done"
	Game.set_flag("varrick_defeated", true)
	Story.finish_bond(Db.bonds["bond_brann_3"])
	check(Story.bond_level("brann") == 3 and Quests.status("sq_brann_3") == "active", "third bond starts final quest")


func test_bond_tab() -> void:
	var scr = load(BOND_TAB)
	check(scr != null, "BondTab loads")
	if scr == null:
		return
	var tab: Control = scr.new()
	tab.setup_tab(null, "bond")
	tree.root.add_child(tab)
	var ids: Array = Game.state.get("party", [])
	tab.mi = ids.find("brann")
	tab.refresh()
	await tree.process_frame
	var all := ""
	var stack: Array = [tab]
	while not stack.is_empty():
		var n: Node = stack.pop_back()
		if n is Label:
			all += str(n.text) + "\n"
		elif n is RichTextLabel:
			all += str(n.text) + "\n"
		for c in n.get_children():
			stack.append(c)
	var t1 := I18n.tr_obj(Db.bonds["bond_brann_1"].get("title", ""))
	check(all.find(t1) >= 0, "BondTab lists finished bond title")
	check(all.find("♥") >= 0, "BondTab shows hearts")
	tab.queue_free()
	await tree.process_frame


func test_field_world() -> void:
	Game.new_game("Teo")
	Story.lock_story_flags()
	Game.set_flag("intro_started", true)
	Game.set_flag("middle_open", true)
	Party.recruit("mira")
	Game.goto(Game.WORLD_SCENE, {"map": "vale_fundo", "x": 22, "y": 6, "dir": "up"})
	await wait(1.4)
	var w := world()
	check(w != null and w.map_id == "vale_fundo", "world on vale_fundo")
	if w == null:
		return
	var log := {}
	for o in Story.field_objects(w.def):
		log[str(o.get("id", ""))] = o
	check(log.has("tronco") and log.has("selo") and log.has("rocha"), "vale field objects present")
	var tr: Dictionary = log["tronco"]
	var c := Vector2i(int(tr["x"]), int(tr["y"]))
	check(not w.passable(c), "log blocks before push")
	var no_brann := Story.field_script("vale_fundo", tr)
	check(no_brann.size() == 1 and no_brann[0].has("narrate"), "without brann the log only shows a hint")
	check(str(no_brann[0]["narrate"]) == I18n.t("field_push_hint"), "push hint shown")
	Party.add_guest("brann")
	check(str(Story.field_script("vale_fundo", tr)[0]["narrate"]).find("\n") >= 0, "brann in the group but not ahead gets a switch note")
	Game.state["lead"] = "brann"
	var with_b := Story.field_script("vale_fundo", tr)
	check(with_b.any(func(x): return x is Dictionary and str(x.get("flag", "")) == Story.field_flag("vale_fundo", tr)), "with brann the script sets the field flag")
	Game.set_flag(Story.field_flag("vale_fundo", tr), true)
	await w.reload_map()
	await wait(0.3)
	w = world()
	check(w.passable(c), "log cell open after push")
	check(not w.passable(Vector2i(int(tr["to"][0]), int(tr["to"][1]))), "log moved to target cell")
	var sl: Dictionary = log["selo"]
	check(not Story.can("seal"), "seal needs mira ahead")
	Game.state["lead"] = "mira"
	check(Story.can("seal"), "mira can read seals")
	var seal := Story.field_script("vale_fundo", sl)
	check(seal.any(func(x): return x is Dictionary and x.has("narrate")), "seal reveals lore")
	check(not Story.can("crack"), "crack needs tova")
	var rk: Dictionary = log["rocha"]
	var rs := Story.field_script("vale_fundo", rk)
	check(rs.size() == 1 and str(rs[0]["narrate"]) == I18n.t("field_crack_hint"), "crack hint shown")
	Party.recruit("sef")
	Party.recruit("kael")
	Party.set_active(["aren", "sef", "kael"])
	var rs2 := Story.field_script("vale_fundo", rk)
	check(rs2.size() == 1, "crack still blocked without tova")
	Party.recruit("tova")
	Party.set_active(["aren", "sef", "kael"])
	var rs3 := Story.field_script("vale_fundo", rk)
	check(str(rs3[0].get("narrate", "")).find("\n") >= 0, "benched member gets a 'needs to be active' note")


func test_guest_scripts() -> void:
	Game.new_game("Teo")
	Story.lock_story_flags()
	var r = ScriptRunner.new()
	tree.root.add_child(r)
	await r.run([{"guest": "sef"}])
	check(Party.is_guest("sef") and (Game.state["party"] as Array).has("sef"), "guest command adds sef as guest")
	await r.run([{"unguest": "sef"}])
	check(not Party.is_guest("sef") and not (Game.state["party"] as Array).has("sef"), "unguest command removes sef")
	Party.recruit("mira")
	await r.run([{"bondFinish": "bond_mira_1"}])
	check(Story.bond_level("mira") == 1 and Quests.status("sq_mira_1") == "active", "bondFinish command advances bond and starts quest")
	await r.run([{"if": {"party": "mira"}, "then": [{"flag": "story_test_party"}]}])
	check(Game.has_flag("story_test_party"), "party condition sees active member")
	r.queue_free()
	await tree.process_frame


func take_shots() -> void:
	Game.new_game("Teo")
	Story.lock_story_flags()
	for f in ["intro_started", "middle_open", "brann_joined", "mira_joined", "sef_joined"]:
		Game.set_flag(f, true)
	Party.recruit("brann")
	Party.recruit("sef")
	Party.recruit("mira")
	var spots := [["costa_leste", 18, 13], ["gruta_farol", 19, 26], ["vale_fundo", 24, 14], ["pedreira_funda", 20, 26], ["ermo_ambar", 20, 15], ["torre_ventos", 20, 26], ["casa_nara", 13, 10], ["armazem_salina", 13, 10], ["casa_dalva", 13, 10], ["celeiro_vale", 13, 10]]
	DirAccess.make_dir_recursive_absolute("/home/user/spec/godot_shots")
	for sp in spots:
		Game.goto(Game.WORLD_SCENE, {"map": sp[0], "x": sp[1], "y": sp[2], "dir": "down"})
		await wait(1.6)
		var w := world()
		check(w != null and w.map_id == sp[0], "shot map loaded " + str(sp[0]))
		var guard := 0
		while w != null and is_instance_valid(w) and w.runner.running and guard < 40:
			guard += 1
			var ev := InputEventAction.new()
			ev.action = "confirm"
			ev.pressed = true
			Input.parse_input_event(ev)
			await wait(0.08)
			var up := InputEventAction.new()
			up.action = "confirm"
			up.pressed = false
			Input.parse_input_event(up)
			await wait(0.2)
		await wait(0.4)
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png("/home/user/spec/godot_shots/story_%s.png" % sp[0])
