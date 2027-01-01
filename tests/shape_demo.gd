extends Node

var tree: SceneTree
var b: Node
var shots := ""


func sleep(t: float) -> void:
	await tree.create_timer(t).timeout


func shot(tag: String) -> void:
	print("SHAPE_DEMO mark %s %d" % [tag, Engine.get_frames_drawn()])
	if shots == "":
		return
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%s.png" % [shots, tag])


func who(list: Array, id: String) -> Dictionary:
	for u in list:
		if str(u.get("member_id", u.get("id", ""))) == id:
			return u
	return {}


func aim(id: String, skill: String, keys: Array, tag: String) -> void:
	var a := who(b.allies, id)
	b.current = a
	b.hud.open_menu(a)
	await sleep(0.4)
	b.hud._open_list("skills")
	for i in b.hud.list_rows.size():
		if b.hud.list_rows[i]["info"]["id"] == skill:
			b.hud.list_index = i
	b.hud._draw_list()
	await sleep(0.7)
	await shot(tag + "_lista")
	b.hud.choose_row(b.hud.list_index)
	await sleep(0.9)
	for k in keys:
		b.hud._input_target(k == "up", k == "down", k == "left", k == "right", false, false)
		await sleep(0.7)
	await shot(tag + "_mira")
	var act: Dictionary = b.hud.pending.duplicate()
	act["targets"] = [b.hud._cur_target()]
	b.hud.close_menu()
	b.log_add("%s: %s" % [a["name"], act["info"]["name"]])
	go(a, act)
	await sleep(0.75)
	await shot(tag + "_golpe")
	while busy:
		await sleep(0.05)
	await sleep(0.4)


var busy := false
var extra := false


func go(a: Dictionary, act: Dictionary) -> void:
	busy = true
	await b._do_skill(a, act)
	busy = false


func run(t: SceneTree) -> void:
	tree = t
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--shots="):
			shots = str(a).substr(8)
			DirAccess.make_dir_recursive_absolute(shots)
		if str(a) == "--set=2":
			extra = true
	await tree.process_frame
	Tutorial.enabled = false
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Game.state["members"]["aren"] = Party.make_member("aren", 20)
	for id in ["kael", "tova", "mira", "sef", "brann"]:
		Party.recruit(id, 20)
	Party.set_active(["aren", "tova", "kael", "mira"])
	Party.place("aren", "front", 0)
	Party.place("tova", "front", 2)
	Party.place("kael", "back", 0)
	Party.place("mira", "back", 1)
	Game.start_battle({"enemies": ["javali_cinza", "desertor_rubro", "bandido_trilha", "lobo_cinzento", "mago_rubro"], "bg": "forest", "keep_bg": true, "can_flee": false})
	for i in 200:
		await sleep(0.1)
		b = tree.current_scene
		if b != null and b.has_signal("menu_opened"):
			break
	var cells := ["f0", "f1", "f2", "b1", "b0"]
	for i in 5:
		Combat.set_cell(b.enemies[i], cells[i])
		b.enemies[i]["hp"] = 900
		b.enemies[i]["acted"] = true
		b.enemies[i]["stats"]["hp"] = 900
	for a in b.allies:
		a["acted"] = true
		for s in ["kael_flecha_perfurante", "tova_esmagar"]:
			if s.begins_with(str(a["member_id"])) and not a["skills"].any(func(x): return x["id"] == s):
				a["skills"].append({"id": s, "level": 1})
	b.layout()
	while b.hud.state != "command":
		await sleep(0.05)
	if extra:
		await sweep()
		return
	print("SHAPE_DEMO start @%d" % Engine.get_frames_drawn())
	await shot("0_campo")
	await aim("kael", "kael_flecha_perfurante", ["up"], "1_reta")
	await aim("tova", "tova_esmagar", ["down"], "2_area")
	var j: Dictionary = b.enemies[0]
	var info := Combat.skill_info(j, "e_investida", 1)
	b.log_add("%s: %s" % [j["name"], info["name"]])
	go(j, {"info": info, "targets": [who(b.allies, "aren")]})
	await sleep(0.8)
	await shot("3_investida")
	while busy:
		await sleep(0.05)
	await sleep(0.4)
	var k := who(b.allies, "kael")
	b.hud.open_menu(k)
	await sleep(0.4)
	b.hud._begin_move()
	await sleep(0.6)
	b.hud._input_move(false, true, false, false, false, false)
	await sleep(0.5)
	b.hud._input_move(false, true, false, false, false, false)
	await sleep(0.7)
	await shot("4_mover")
	b.hud.close_menu()
	await b._do_move(k, {"row": "back", "lane": 2})
	await sleep(0.5)
	go(j, {"info": info, "targets": [who(b.allies, "aren")]})
	while busy:
		await sleep(0.05)
	await sleep(0.8)
	await shot("5_fim")
	print("SHAPE_DEMO end @%d" % Engine.get_frames_drawn())
	tree.quit(0)


func sweep() -> void:
	b.hud.close_menu()
	for u in b.enemies + b.allies:
		u["stats"]["hp"] = 90000
		u["hp"] = 90000
		u["mp"] = 999
		u["sp"] = 999
	for id in ["sef_lamina_sombria", "kael_flecha_vento", "kael_tiro_nobre", "brann_martelo_sagrado", "mira_julgamento", "kael_flecha_trovao", "tova_forja_ardente", "tova_golpe_titanico"]:
		var who_id := str(id).get_slice("_", 0)
		var a := who(b.allies, who_id)
		if a.is_empty():
			var spare := who(b.allies, "aren")
			if spare.is_empty():
				spare = who(b.allies, "sef")
			await b._do_swap(spare, {"member_id": who_id})
			a = who(b.allies, who_id)
			a["mp"] = 999
			a["sp"] = 999
		await cast(a, str(id), b.enemies[1])
	for row in [["desertor_rubro", "e_flecha_sombria"], ["desertor_rubro", "e_lanca_aldren"], ["lobo_cinzento", "e_mergulho"], ["javali_cinza", "e_pg_chifrada"], ["mago_rubro", "e_raio"]]:
		await cast(who(b.enemies, row[0]), row[1], b.allies[0])
	tree.quit(0)


func cast(a: Dictionary, id: String, t: Dictionary) -> void:
	print("SHAPE_DEMO cast %s @%d" % [id, Engine.get_frames_drawn()])
	for u in b.enemies + b.allies:
		u["hp"] = 90000
	go(a, {"info": Combat.skill_info(a, id, 1), "targets": [t]})
	while busy:
		await sleep(0.05)
	print("SHAPE_DEMO hit %s %s" % [id, str((b.enemies + b.allies).filter(func(u): return u["hp"] < 90000).map(func(u): return "%s%d:%d" % [str(u["row"])[0], u["lane"], 90000 - u["hp"]]))])
	await sleep(0.3)
