extends Node

var tree: SceneTree
var battle: Node
var shot := "ataque"


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func mark(s: String) -> void:
	print("SHOWCASE_MARK %s %d" % [s, Engine.get_frames_drawn()])


func run(t: SceneTree) -> void:
	tree = t
	var fast := false
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--shot="):
			shot = str(a).substr(7)
		if str(a) == "--fast":
			fast = true
	await tree.process_frame
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1
	Settings.battle_anim = "fast" if fast else "full"
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 20)
	var third := "mira"
	if shot in ["kael", "lyra", "tova"]:
		third = shot
	elif shot == "vitoria":
		third = "kael"
	elif shot == "herois_b":
		third = "lyra"
	var crew := ["aren", "brann", third]
	if shot == "herois_a":
		crew = ["aren", "brann", "mira", "kael"]
	elif shot == "sef":
		crew = ["aren", "brann", "sef"]
	elif shot == "herois_b":
		crew = ["tova", "lyra", "sef"]
	for c in crew:
		if c != "aren":
			Party.recruit(c, 20)
	if not "mira" in crew:
		Party.recruit("mira", 20)
	if shot == "queda_a":
		crew = ["aren", "brann", "mira", "kael"]
	elif shot == "queda_b":
		crew = ["tova", "lyra", "sef"]
	for c in crew:
		if c != "aren" and Party.member(c).is_empty():
			Party.recruit(c, 20)
	Party.set_active(crew)
	for m in Party.active():
		Stats.heal_full(m)
	for tid in Db.tutorials:
		Tutorial.mark_seen(str(tid))
	_tutorial_watch()
	var foes := ["soldado_rubro", "besteiro_rubro", "soldado_rubro"]
	var bg := "field"
	if shot == "dano" or shot == "aren_dano":
		foes = ["lobo_cinzento", "lobo_cinzento"]
		bg = "forest"
	elif shot.begins_with("queda_"):
		foes = ["lobo_cinzento"]
	elif shot == "derrota":
		foes = ["soldado_rubro"]
	elif shot == "derrota_lobo":
		foes = ["lobo_cinzento"]
		bg = "forest"
	elif shot == "derrota_grupo":
		foes = ["besteiro_rubro", "morcego_vaga", "limo_orvalho"]
	elif shot == "derrota_chefe":
		foes = ["golem_cristal"]
		bg = "cave"
	elif shot.begins_with("debuff_"):
		foes = ["bandido_trilha"]
	elif shot == "veneno":
		foes = ["bandido_trilha"]
	elif shot == "mira":
		bg = "ruins"
	elif shot == "brann":
		bg = "cave"
	elif shot == "skill2":
		bg = "desert"
	elif shot == "skill3":
		bg = "castle"
	elif shot in ["kael", "inimigo", "herois_a"]:
		foes = ["lobo_cinzento", "bandido_trilha", "lobo_cinzento"]
		bg = "forest"
	elif shot == "tova":
		foes = ["javali_cinza", "capanga_mao", "contrabandista"]
		bg = "field"
	elif shot == "lyra":
		foes = ["esqueleto_mineiro", "cavaleiro_ossos", "afogado"]
		bg = "cave"
	elif shot == "brann_atk" or shot == "brann_axe":
		foes = ["desertor_rubro", "mago_rubro", "saqueador_ambar"]
		bg = "desert"
	elif shot == "mira3" or shot == "lunge3":
		foes = ["escorpiao_ambar", "cavaleiro_veu", "serpe_areia"]
		bg = "desert"
	elif shot == "sef":
		foes = ["eco_sombrio", "cavaleiro_primevo", "serpe_cinzas"]
		bg = "ruins"
	elif shot == "chefe5":
		foes = ["fera_branca"]
		bg = "snow"
	elif shot == "boss_a":
		foes = ["lobo_alfa", "lobo_cinzento", "lobo_cinzento"]
		bg = "forest"
	elif shot == "boss_b":
		foes = ["devorador_auroras"]
		bg = "castle"
	elif shot == "boss_c":
		foes = ["golem_cristal", "esqueleto_mineiro", "morcego_vaga", "limo_orvalho"]
		bg = "cave"
	elif shot == "herois_b":
		foes = ["mago_rubro", "sacerdote_rubro", "acolito_veu", "morcego_vaga"]
		bg = "ruins"
	Game.start_battle({"enemies": foes, "bg": bg, "keep_bg": true, "can_flee": false})
	var n := 0
	while n < 100:
		await sleep(0.1)
		n += 1
		var cs := tree.current_scene
		if cs != null and cs.has_signal("menu_opened") and cs.started:
			break
	battle = tree.current_scene
	if battle == null or not battle.has_signal("menu_opened"):
		printerr("SHOWCASE no battle")
		tree.quit(1)
		return
	battle.auto_defense = "fail"
	var seen := [false]
	battle.menu_opened.connect(func(_a): seen[0] = true)
	n = 0
	while not seen[0] and n < 150:
		await sleep(0.1)
		n += 1
	battle.hud.visible = false
	await sleep(0.3)
	var aren: Dictionary = battle.allies[0]
	var brann: Dictionary = battle.allies[1]
	var mira: Dictionary = battle.allies[2]
	for e in battle.enemies:
		e["stats"]["hp"] = 9999
		e["hp"] = 9999
	mark("start")
	await sleep(0.4)
	match shot:
		"ataque":
			await battle._do_skill(aren, {"info": Combat.basic_attack(aren), "targets": [battle.enemies[0]]})
		"espadas":
			for wid in ["espada_ferro", "espada_cristal", "vigilia_5", "espada_alvorada"]:
				_arm(aren, wid)
				mark(wid)
				await sleep(0.5)
				await battle._do_skill(aren, {"info": Combat.basic_attack(aren), "targets": [battle.enemies[0]]})
				await sleep(0.4)
		"espadas_todas":
			for wid in ["vigilia_1", "vigilia_2", "vigilia_3", "vigilia_4", "vigilia_5", "vigilia_6", "espada_treino", "espada_ferro", "espada_aco", "espada_cristal", "espada_alvorada", "lamina_rubra"]:
				_arm(aren, wid)
				battle.view(aren).frame("guard", 0)
				await sleep(0.2)
				get_viewport().get_texture().get_image().save_png("/tmp/bsw/esp_%s.png" % wid)
		"queda_a", "queda_b":
			for h in battle.allies.duplicate():
				h["hp"] = 1
				mark(str(h.get("member_id", "")))
				await battle._do_skill(battle.enemies[0], {"info": Combat.basic_attack(battle.enemies[0]), "targets": [h]})
				await battle._death_check()
				await sleep(0.3)
			await sleep(0.4)
			mark("some")
			await battle.clear_fallen()
			await sleep(0.5)
		"revive":
			brann["hp"] = 0
			brann["alive"] = false
			battle._fell(brann)
			await sleep(1.3)
			brann["hp"] = 100
			brann["alive"] = true
			battle.view(brann).revive()
			await sleep(0.8)
		"derrota_grupo":
			for e in battle.enemies:
				e["hp"] = 1
			await battle._do_skill(aren, {"info": Combat.skill_info(aren, "aren_onda_brasas", 1), "targets": battle.enemies.duplicate()})
			await battle._death_check()
			await sleep(0.4)
		"derrota", "derrota_lobo", "derrota_chefe":
			battle.enemies[0]["hp"] = 1
			await battle._do_skill(aren, {"info": Combat.basic_attack(aren), "targets": [battle.enemies[0]]})
			await battle._death_check()
			await sleep(0.4)
		"veneno":
			for u in [battle.enemies[0], aren]:
				u["dots"].append({"amount": 12, "turns": 3})
				battle._effect_fx([{"unit": u, "kind": "dot"}])
			await sleep(3.6)
			await battle._end_round()
			await sleep(2.2)
			for u in [battle.enemies[0], aren]:
				u["dots"] = []
			await sleep(1.0)
		"skill1":
			var t0: Dictionary = battle.enemies[0]
			t0["hp"] = 40
			await battle._do_skill(aren, {"info": Combat.skill_info(aren, "aren_lamina_rubra", 1), "targets": [t0]})
			await battle._death_check()
		"skill2":
			await battle._do_skill(aren, {"info": Combat.skill_info(aren, "aren_onda_brasas", 1), "targets": battle.enemies.duplicate()})
		"skill3":
			var info := Combat.skill_info(aren, "aren_chama_aurora", 1)
			info["ultimate"] = true
			info["spends_fulgor"] = true
			info["power"] = float(info["power"]) * 1.25
			await battle._do_skill(aren, {"info": info, "targets": battle.enemies.duplicate()})
		"mira":
			await battle._do_skill(mira, {"info": Combat.skill_info(mira, "mira_raio_arcano", 1), "targets": [battle.enemies[1]]})
		"brann":
			await battle._do_skill(brann, {"info": Combat.skill_info(brann, "brann_golpe_escudo", 1), "targets": [battle.enemies[0]]})
		"dano":
			var w0: Dictionary = battle.enemies[0]
			var w1: Dictionary = battle.enemies[1]
			await battle._do_skill(w0, {"info": Combat.basic_attack(w0), "targets": [brann]})
			await sleep(0.2)
			mira["hp"] = 1
			await battle._do_skill(w1, {"info": Combat.basic_attack(w1), "targets": [mira]})
			await battle._death_check()
		"aren_dano":
			var a0: Dictionary = battle.enemies[0]
			var a1: Dictionary = battle.enemies[1]
			await battle._do_skill(a0, {"info": Combat.basic_attack(a0), "targets": [aren]})
			await sleep(0.3)
			aren["hp"] = 1
			brann["hp"] = int(float(brann["stats"]["hp"]) * 0.2)
			await battle._do_skill(a1, {"info": Combat.basic_attack(a1), "targets": [aren]})
			await battle._death_check()
			await sleep(0.4)
		"kael":
			await battle._do_skill(mira, {"info": Combat.basic_attack(mira), "targets": [battle.enemies[1]]})
			await sleep(0.3)
			await battle._do_skill(mira, {"info": Combat.skill_info(mira, "kael_chuva_flechas", 1), "targets": battle.enemies.duplicate()})
		"tova":
			await battle._do_skill(mira, {"info": Combat.basic_attack(mira), "targets": [battle.enemies[0]]})
		"brann_atk":
			await battle._do_skill(brann, {"info": Combat.basic_attack(brann), "targets": [battle.enemies[0]]})
		"brann_axe":
			await battle._do_skill(brann, {"info": Combat.skill_info(brann, "brann_quebra_armadura", 1), "targets": [battle.enemies[0]]})
		"lyra":
			await battle._do_skill(mira, {"info": Combat.skill_info(mira, "lyra_lanca_aurora", 1), "targets": [battle.enemies[1]]})
		"mira3":
			await battle._do_skill(mira, {"info": Combat.basic_attack(mira), "targets": [battle.enemies[0]]})
			await sleep(0.3)
			brann["hp"] = int(float(brann["stats"]["hp"]) * 0.4)
			await battle._do_skill(mira, {"info": Combat.skill_info(mira, "mira_cura", 1), "targets": [brann]})
			await sleep(0.3)
			await battle._do_skill(mira, {"info": Combat.skill_info(mira, "mira_golpe_cajado", 1), "targets": [battle.enemies[1]]})
		"lunge3":
			await battle._do_skill(battle.enemies[0], {"info": Combat.basic_attack(battle.enemies[0]), "targets": [brann]})
			await sleep(0.2)
			await battle._do_skill(battle.enemies[1], {"info": Combat.basic_attack(battle.enemies[1]), "targets": [aren]})
		"sef":
			await battle._do_skill(mira, {"info": Combat.basic_attack(mira), "targets": [battle.enemies[1]]})
			await sleep(0.3)
			await battle._do_skill(mira, {"info": Combat.skill_info(mira, "sef_rajada", 1), "targets": [battle.enemies[0]]})
			await sleep(0.3)
			await battle._do_skill(mira, {"info": Combat.skill_info(mira, "sef_lamina_sombria", 1), "targets": [battle.enemies[1]]})
		"chefe5":
			await battle._do_skill(battle.enemies[0], {"info": Combat.basic_attack(battle.enemies[0]), "targets": [brann]})
			await sleep(0.3)
		"inimigo":
			await battle._do_skill(battle.enemies[0], {"info": Combat.basic_attack(battle.enemies[0]), "targets": [brann]})
			await sleep(0.2)
			await battle._do_skill(battle.enemies[1], {"info": Combat.basic_attack(battle.enemies[1]), "targets": [aren]})
		"herois_a", "herois_b", "boss_a", "boss_b", "boss_c":
			await sleep(1.2)
			var img := get_viewport().get_texture().get_image()
			img.save_png("/tmp/bsw/%s.png" % shot)
		"vitoria":
			for e in battle.enemies:
				e["alive"] = false
				battle.view(e).die(battle.fx_root)
			await sleep(0.9)
			for a in battle.allies:
				if a["alive"]:
					battle.view(a).pose("victory")
			await sleep(1.2)
	if shot.begins_with("debuff_"):
		for st in shot.trim_prefix("debuff_").split("-"):
			mark(st)
			for u in [battle.enemies[0], aren]:
				_apply_status(u, st)
			battle.hud.refresh_all()
			if st in ["burn", "bleed", "poison"]:
				await sleep(2.0)
				await battle._end_round()
				await sleep(0.6)
			else:
				await sleep(2.9)
			for u in [battle.enemies[0], aren]:
				u["dots"] = []
				u["buffs"] = []
				u["stun"] = 0
			await sleep(0.6)
	await sleep(0.6)
	mark("end")
	await sleep(0.1)
	tree.quit(0)


func _arm(u: Dictionary, wid: String) -> void:
	var m := Party.member(str(u.get("member_id", "")))
	m["equip"]["weapon"] = wid
	if u.get("member") is Dictionary:
		u["member"]["equip"]["weapon"] = wid
	battle.view(u).refresh_weapon()


func _apply_status(u: Dictionary, st: String) -> void:
	for s in st.split("+"):
		var kind := "debuff"
		if s in ["burn", "bleed", "poison"]:
			kind = "dot"
			u["dots"].append({"amount": 12, "turns": 3, "flavor": s})
		elif s == "stun":
			kind = "stun"
			u["stun"] = 2
		else:
			Combat.add_buff(u, s, -20, 3)
		battle._effect_fx([{"unit": u, "kind": kind, "stat": s}])


func _tutorial_watch() -> void:
	while true:
		await sleep(0.1)
		if Tutorial.is_open():
			Tutorial.close_now()
