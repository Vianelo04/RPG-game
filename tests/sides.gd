extends Node

const LANGS := ["pt", "en", "it", "es", "ja"]
const ORIGINAL := ["sq_galinhas_dario", "sq_heroi_tito", "sq_flores_edda", "sq_sardinhas", "sq_contas_rosa", "sq_rainha_cogumelo", "sq_farol_bento", "sq_divida_gaspar", "sq_receita_zeferina", "sq_aco_durval", "sq_fera_branca", "sq_grifo_negro", "sq_lembrancas_vulto", "sq_nona_vida"]
const NEW_FAVORS := ["sq_redes_salina", "sq_poco_vale", "sq_agua_caravana", "sq_cha_doentes"]

var failures: Array = []
var passes := 0
var tree: SceneTree


func check(cond: bool, label: String) -> void:
	if cond:
		passes += 1
	else:
		failures.append(label)
		printerr("SIDES FAIL: ", label)


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	Tutorial.enabled = false
	I18n.set_lang("pt")
	Game.new_game("Lucas")
	test_types()
	test_steps()
	test_gating()
	test_consequences()
	test_rewards()
	test_master()
	test_log()
	await test_world()
	Tutorial.enabled = true
	print("SIDES passes=%d failures=%d" % [passes, failures.size()])
	for f in failures:
		print("  - ", f)
	tree.quit(0 if failures.is_empty() else 1)


func _all_text(v: Variant) -> bool:
	if not v is Dictionary:
		return false
	for l in LANGS:
		if str(v.get(l, "")).strip_edges() == "":
			return false
	return true


func test_types() -> void:
	var favors := 0
	var regions := {}
	for qid in Db.quests:
		var q: Dictionary = Db.quests[qid]
		if str(q.get("kind", "side")) == "main":
			check(Sides.sq_type(qid) == "", "main quest %s has no sqType" % qid)
			continue
		var t := Sides.sq_type(qid)
		check(Sides.TYPES.has(t), "side quest %s has valid type" % qid)
		if t == "historia":
			check(Sides.companion(qid) != "" and not Db.character(Sides.companion(qid)).is_empty(), "historia %s tied to a companion" % qid)
	for qid in ORIGINAL + NEW_FAVORS:
		check(Db.quests.has(qid), "quest %s exists" % qid)
		check(Db.quests.get(qid, {}).has("sqType"), "quest %s declares sqType" % qid)
	for qid in NEW_FAVORS:
		var q: Dictionary = Db.quests.get(qid, {})
		if Sides.sq_type(qid) == "favor":
			favors += 1
		for st in q.get("steps", []):
			regions[str(st.get("marker", {}).get("map", ""))] = true
	check(favors >= 4, "at least four new favors")
	for r in ["costa_leste", "vale_fundo", "ermo_ambar"]:
		check(regions.has(r), "new favor in %s" % r)
	var kills := 0
	for qid in ORIGINAL:
		for st in Db.quests.get(qid, {}).get("steps", []):
			if str(st.get("type", "")) == "kill":
				kills += 1
	check(kills == 0, "no original side quest asks to defeat N monsters")
	for qid in ORIGINAL:
		if qid == "sq_nona_vida":
			continue
		var q: Dictionary = Db.quests[qid]
		check(int(q.get("chapter", 0)) >= 1 and int(q.get("chapter", 0)) <= 5, "%s opens in a story chapter" % qid)
		check(_all_text(q.get("changes")), "%s describes what changed" % qid)


func test_steps() -> void:
	for qid in ORIGINAL + NEW_FAVORS:
		var steps: Array = Db.quests.get(qid, {}).get("steps", [])
		check(not steps.is_empty(), "%s has steps" % qid)
		for i in steps.size():
			var st: Dictionary = steps[i]
			var mk = st.get("marker")
			check(mk is Dictionary and Db.maps.has(str(mk.get("map", ""))), "%s step %d has marker" % [qid, i])
			check(_all_text(st.get("text")), "%s step %d text in 5 languages" % [qid, i])
			var t: Dictionary = st.get("text", {}) if st.get("text") is Dictionary else {}
			check(str(t.get("pt", "")).find(":") > 0, "%s step %d names the place" % [qid, i])


func _trigger(map_id: String, script: String) -> Dictionary:
	for t in Db.maps.get(map_id, {}).get("triggers", []):
		if t is Dictionary and str(t.get("script", "")) == script:
			return t
	return {}


func _npc(map_id: String, id: String) -> Dictionary:
	for n in Db.maps.get(map_id, {}).get("npcs", []):
		if n is Dictionary and str(n.get("id", "")) == id:
			return n
	return {}


func test_gating() -> void:
	Game.new_game("Lucas")
	var t := _trigger("cavernas_cristal", "sd_farol_gel")
	check(not t.is_empty(), "lake gel trigger injected")
	check(not ScriptRunner.eval_cond(t.get("cond")), "gel trigger closed before quest")
	Quests.start("sq_farol_bento")
	check(not ScriptRunner.eval_cond(t.get("cond")), "gel trigger waits for Marisa's answer")
	Game.set_flag("sd_farol_resposta", true)
	check(ScriptRunner.eval_cond(t.get("cond")), "gel trigger opens after the answer")
	var fera := _trigger("picos_gelidos", "ev_fera")
	check(JSON.stringify(fera.get("cond")).find("sd_fera_galhos") >= 0, "beast den requires tracking")
	var grifo := _trigger("picos_gelidos", "ev_grifo_negro")
	check(JSON.stringify(grifo.get("cond")).find("sd_grifo_vento") >= 0, "griffin nest requires scent approach")
	var rainha := _trigger("bosque_sussurrante", "ev_rainha")
	check(JSON.stringify(rainha.get("cond")).find("sd_fungo_luzes") >= 0, "queen requires following the spores")
	var contra := _trigger("cavernas_cristal", "ev_contrabando")
	check(JSON.stringify(contra.get("cond")).find("sd_gaspar_exposto") >= 0, "smuggler hideout requires exposing the scam")
	check(JSON.stringify(Db.scripts.get("npc_zeferina")).find("middle_open") >= 0, "recipe opens in chapter 3")
	check(JSON.stringify(Db.scripts.get("npc_ilsa")).find("mq07_picos") >= 0, "griffin story opens before the Fortress")
	check(JSON.stringify(Db.scripts.get("npc_gaspar")).find("sef_joined") >= 0, "debt story waits for Sef")
	check(JSON.stringify(Db.scripts.get("sd_gaspar_segue")).find("noite") >= 0, "collector is followed at night")
	check(JSON.stringify(Db.scripts.get("npc_dario")).find("noite") >= 0, "hen tracks read at night")
	check(str(_npc("costa_leste", "pescador").get("script", "")) == "sd_npc_pescador", "fisherman offers the favor")
	check(str(_npc("vale_fundo", "jonas").get("script", "")) == "sd_npc_jonas", "Jonas offers the favor")
	check(str(_npc("ermo_ambar", "caravaneiro").get("script", "")) == "sd_npc_caravaneiro", "caravaneer offers the favor")
	var lyra: Array = Db.scripts.get("ev_lyra", [])
	var mem := -1
	var bat := -1
	for i in lyra.size():
		var c = lyra[i]
		if c is Dictionary and mem < 0 and JSON.stringify(c).find("sd_lembr_escolha") >= 0:
			mem = i
		if c is Dictionary and bat < 0 and c.has("battle"):
			bat = i
	check(mem >= 0 and bat > mem, "memory choice changes the Lyra scene before the fight")


func _patch(map_id: String, flag: String) -> bool:
	for p in Db.maps.get(map_id, {}).get("patches", []):
		if p is Dictionary and JSON.stringify(p.get("cond")).find(flag) >= 0:
			return true
	return false


func _warp(map_id: String, to: String, flag: String) -> bool:
	for w in Db.maps.get(map_id, {}).get("warps", []):
		if w is Dictionary and str(w.get("to", "")) == to and JSON.stringify(w.get("cond")).find(flag) >= 0:
			return true
	return false


func _done(qid: String) -> void:
	Quests.store()[qid] = {"status": "done", "progress": [], "step": 99}


func test_consequences() -> void:
	Game.new_game("Lucas")
	check(_patch("bosque_sussurrante", "sd_atalho_bosque") and _warp("bosque_sussurrante", "porto_lumen", "sd_atalho_bosque"), "fungus ring opens a woods shortcut to the port")
	check(_warp("porto_lumen", "bosque_sussurrante", "sd_atalho_bosque"), "port shortcut back to the woods")
	check(_patch("costa_leste", "sd_gruta_costa") and not _trigger("costa_leste", "sd_gruta_costa").is_empty(), "lighthouse reveals a coastal grotto")
	check(_patch("porto_lumen", "sd_mercado_docas"), "dock market stalls appear")
	check(_patch("vila_aurora", "sd_galinhas_ok"), "Dario's pen gets a lantern")
	var g := _npc("porto_lumen", "gaspar")
	check(g.get("lines_by_flag") is Array and str(g["lines_by_flag"][0].get("script", "")) == "sd_gaspar_mercado", "Gaspar runs the dock market")
	var o := _npc("ferraria", "oswin")
	check(o.get("lines_by_flag") is Array and str(o["lines_by_flag"][0].get("script", "")) == "sd_oswin_forja", "Oswin offers master upgrades")
	check(Db.shops.has("mercado_docas"), "dock market shop exists")
	check(Sides.shop_extra("botica_zeferina").is_empty(), "apothecary unchanged before the recipe")
	_done("sq_receita_zeferina")
	var extra := Sides.shop_extra("botica_zeferina")
	check(extra.has("pocao_maior"), "apothecary sells better potions after the recipe")
	for id in extra:
		check(Db.items.has(id), "extra shop item %s exists" % id)
	var varrick := ["soldado_rubro", "capitao_varrick", "besteiro_rubro"]
	var m0 := Sides.battle_mod(varrick)
	check((m0["enemies"] as Array).size() == 3 and (m0["notes"] as Array).is_empty(), "Varrick untouched without help")
	Game.set_flag("sd_hakon_fortaleza", true)
	Game.set_flag("sd_voo_noturno", true)
	var m1 := Sides.battle_mod(varrick)
	check((m1["enemies"] as Array) == ["capitao_varrick"], "Hakon and the night flight weaken the Fortress guard")
	check((m1["notes"] as Array).size() == 2, "each help is announced")
	var patio := Sides.battle_mod(["soldado_rubro", "besteiro_rubro", "soldado_rubro"])
	check((patio["enemies"] as Array).size() == 2, "night flight thins the courtyard guard")
	check((Sides.battle_mod(["lobinho_cinza", "lobo_alfa", "lobinho_cinza"])["enemies"] as Array).size() == 3, "Alpha pack full before the fungus ring")
	_done("sq_rainha_cogumelo")
	check((Sides.battle_mod(["lobinho_cinza", "lobo_alfa", "lobinho_cinza"])["enemies"] as Array).size() == 2, "Alpha pack smaller after the fungus ring")
	Game.set_flag("farol_aceso", true)
	check(not (Sides.battle_mod(["capanga_mao", "mao_torta", "canhao_cinza"])["enemies"] as Array).has("canhao_cinza"), "lit lighthouse removes Mão-Torta's cannon")
	_done("sq_poco_vale")
	check((Sides.battle_mod(["brasa_viva", "colosso_brasa", "brasa_viva"])["enemies"] as Array).size() == 2, "clean well weakens the Colossus")
	_done("sq_agua_caravana")
	check((Sides.battle_mod(["harpia_menor", "harpia_ambar", "harpia_menor"])["enemies"] as Array).size() == 2, "caravan lookouts weaken the harpy fight")
	check((Sides.battle_mod(["harpia_ambar"])["enemies"] as Array) == ["harpia_ambar"], "boss is never removed")
	for qid in ORIGINAL + NEW_FAVORS:
		if Sides.sq_type(qid) == "historia" and qid != "sq_nona_vida":
			Quests.store()[qid] = {"status": "done", "progress": [], "step": 99}
			check(Sides.changes_text(qid) != "", "%s shows what changed" % qid)


func test_rewards() -> void:
	Game.new_game("Lucas")
	Party.recruit("kael")
	Party.recruit("sef")
	for qid in ORIGINAL + NEW_FAVORS:
		if Sides.sq_type(qid) != "historia" or qid == "sq_nona_vida":
			continue
		var q: Dictionary = Db.quests[qid]
		var ex := Sides.extras(q)
		var useful: bool = not (ex["skills"] as Dictionary).is_empty() or not (ex["unlocks"] as Array).is_empty() or q.get("perk") != null
		for iid in q.get("rewards", {}).get("items", {}):
			if Progression.is_relic(str(iid)):
				useful = true
		check(useful, "%s gives a reward beyond gold and potions" % qid)
		check(not Sides.reward_lines(q).is_empty(), "%s lists its special reward" % qid)
	var fera: Dictionary = Db.quests["sq_fera_branca"]
	var r := Quests.reward_for(fera)
	check((r["skills"] as Dictionary).get("kael", "") == "kael_flecha_neve", "Hakon teaches Kael a skill")
	check(Db.skills.has("kael_flecha_neve") and Db.skills.has("sef_recibo_falso"), "new skills exist")
	Sides.grant(fera)
	check((Party.member("kael").get("skills", {}) as Dictionary).has("kael_flecha_neve"), "Kael learned the Snow Arrow")
	check(Game.has_flag("sd_hakon_fortaleza"), "Hakon will help at the Fortress")
	Sides.grant(Db.quests["sq_divida_gaspar"])
	check((Party.member("sef").get("skills", {}) as Dictionary).has("sef_recibo_falso"), "Sef learned Fake Receipt")
	check(Game.has_flag("sd_mercado_docas"), "dock market unlocked")
	Sides.grant(Db.quests["sq_galinhas_dario"])
	check(Game.has_flag("sd_rastros") and Game.has_flag("sd_galinhas_ok"), "hen favor sets its world flags")
	for id in ["reliquia_lente_farol", "reliquia_moeda_lembrancas"]:
		check(Progression.is_relic(id), "%s is a relic" % id)
		check(not Progression.relic_effect_lines(id).is_empty(), "%s has a visible effect" % id)
	Quests.start("sq_lembrancas_vulto")
	Quests.store()["sq_lembrancas_vulto"]["step"] = 99
	Quests.advance("sq_lembrancas_vulto")
	check(Quests.status("sq_lembrancas_vulto") == "done" and Inventory.count("reliquia_moeda_lembrancas") == 1, "memory story grants its relic")


func test_master() -> void:
	Game.new_game("Lucas")
	var wid := ""
	for id in Db.items:
		var it: Dictionary = Db.items[id]
		if str(it.get("kind", "")) == "weapon" and int(it.get("upgradeLevel", 0)) == 3:
			wid = str(id)
			break
	check(wid != "", "a +3 weapon exists")
	check(Towns.upgrade_cost(wid).is_empty(), "no +4 before the two masters")
	Game.set_flag("aco_mestres", true)
	var c := Towns.upgrade_cost(wid)
	check(int(c.get("level", 0)) == Sides.MASTER_LEVEL and Db.items.has(str(c.get("to", ""))), "+4 upgrade after the two masters")
	check(JSON.stringify(Db.scripts.get("npc_oswin")).find("\"who\":\"oswin\"") >= 0, "Oswin's forge offers upgrades")


func test_log() -> void:
	Game.new_game("Lucas")
	Quests.start("sq_farol_bento")
	Quests.start("sq_redes_salina")
	var e := Quests.entry("sq_farol_bento")
	check(str(e.get("sq_type", "")) == "historia", "log entry marks historia")
	check(str(Quests.entry("sq_redes_salina").get("sq_type", "")) == "favor", "log entry marks favor")
	for l in LANGS:
		I18n.set_lang(l)
		for k in ["sd_tag_favor", "sd_tag_historia", "sd_with", "sd_reward_skill"]:
			check(I18n.has(k), "%s has %s" % [l, k])
	I18n.set_lang("pt")


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func press(action: String) -> void:
	var ev := InputEventAction.new()
	ev.action = action
	ev.pressed = true
	Input.parse_input_event(ev)
	await wait(0.08)
	var up := InputEventAction.new()
	up.action = action
	up.pressed = false
	Input.parse_input_event(up)
	await wait(0.05)


func drive(w: Node, script: Variant, picks: Array = []) -> void:
	w.run_script(script)
	var guard := 0
	var pi := 0
	await wait(0.3)
	while w.runner.running and guard < 300:
		guard += 1
		var d = w.runner.dialog
		var top = Game.top_overlay()
		if top != null and top != d:
			Game.pop_overlay(top)
			await wait(0.3)
			continue
		if d == null or not is_instance_valid(d) or d.mode == "":
			await wait(0.15)
			continue
		if d.mode == "choice":
			var n := int(picks[pi]) if pi < picks.size() else 0
			pi += 1
			for k in n:
				await press("move_down")
		await press("confirm")
		await wait(0.15)
	await wait(0.3)


func test_world() -> void:
	Game.new_game("Lucas")
	for f in ["intro_started", "tutorial_battle_done", "oswin_talked", "edda_bencao", "griffin_obtained", "mira_joined", "golem_defeated", "middle_open", "sef_joined"]:
		Game.set_flag(f, true)
	_done("mq01_cinzas_vila")
	Party.recruit("mira")
	Party.recruit("sef")
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 19, "y": 18, "dir": "down"})
	await wait(1.4)
	var w: Node = tree.current_scene
	check(w != null and w.has_method("run_script"), "world loaded")
	if w == null or not w.has_method("run_script"):
		return
	Towns.set_period("dia")
	Quests.start("sq_galinhas_dario")
	await drive(w, "npc_dario", [0])
	check(Towns.period() == "noite", "waiting for the tracks turns it to night")
	check(Game.has_flag("sd_gal_pegadas") and int(Quests.store()["sq_galinhas_dario"]["step"]) == 1, "night tracks advance the hen favor")
	Quests.start("sq_farol_bento")
	await drive(w, "npc_marisa")
	check(Game.has_flag("marisa_convidada"), "Marisa answers the message")
	Quests.notify({"type": "talk", "npc": "marisa"})
	Quests.notify({"type": "talk", "npc": "bento"})
	await drive(w, "npc_bento")
	check(Game.has_flag("sd_farol_resposta"), "Bento hears the answer")
	Game.set_flag("sd_farol_gel", true)
	Quests.recheck()
	await drive(w, "npc_bento")
	check(Quests.status("sq_farol_bento") == "done", "lighthouse story completes on the lighting scene")
	check(Game.has_flag("farol_aceso") and Game.has_flag("sd_gruta_costa"), "lighthouse reveals the grotto")
	Quests.start("sq_divida_gaspar")
	Game.set_flag("sd_gaspar_recibo", true)
	Game.set_flag("sd_gaspar_cobrador", true)
	Quests.notify({"type": "talk", "npc": "pino"})
	Quests.recheck()
	var fame := Game.fame()
	await drive(w, "npc_gaspar", [0])
	check(Game.has_flag("sd_gaspar_exposto") and Game.has_flag("sd_gaspar_praca") and Game.fame() > fame, "scam exposed in the square")
	check(int(Quests.store()["sq_divida_gaspar"]["step"]) == 3, "debt story moves to the hideout")
	Quests.start("sq_lembrancas_vulto")
	for k in ["sd_lembr_pao", "sd_lembr_festa", "sd_lembr_portao"]:
		Game.set_flag(k, true)
	Quests.recheck()
	await drive(w, "npc_vulto", [1])
	check(str(Game.get_flag("sd_lembr_escolha", "")) == "festa", "chosen memory recorded")
	check(Quests.status("sq_lembrancas_vulto") == "done" and Inventory.count("reliquia_moeda_lembrancas") == 1, "memory story done with relic")
	Game.set_flag("aco_mestres", true)
	await drive(w, "sd_oswin_forja", [2])
	check(Game.has_flag("sd_aco_veredito"), "Oswin gives his verdict once")
