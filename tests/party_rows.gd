extends Node

var tree: SceneTree
var fails := 0
var checks := 0
var shots := ""


func check(ok: bool, what: String) -> void:
	checks += 1
	if not ok:
		fails += 1
	print("PARTY_ROWS %s %s @%d" % ["ok" if ok else "FAIL", what, Engine.get_frames_drawn()])


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func shot(tag: String) -> void:
	if shots == "":
		return
	RenderingServer.render_loop_enabled = true
	for i in 5:
		await tree.process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%s.png" % [shots, tag])
	RenderingServer.render_loop_enabled = false


func names(list: Array) -> Array:
	return list.map(func(u): return str(u["member_id"]))


func drive(b: Node) -> void:
	if b.hud.state == "command":
		b.hud.choose_command("guard")
	elif b.hud.state == "confirm":
		b.hud.confirm_round(true)


func begin(foes: Array, bg: String) -> Node:
	Game.start_battle({"enemies": foes, "bg": bg, "keep_bg": true, "can_flee": false})
	for i in 200:
		await sleep(0.1)
		var cs := tree.current_scene
		if cs != null and cs.has_signal("menu_opened") and cs.started and cs.hud.state == "command":
			return cs
	return null


func run(t: SceneTree) -> void:
	tree = t
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--shots="):
			shots = str(a).substr(8)
			DirAccess.make_dir_recursive_absolute(shots)
	await tree.process_frame
	if shots != "":
		RenderingServer.render_loop_enabled = false
	Tutorial.enabled = false
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 12)
	for id in ["brann", "mira", "kael", "sef", "tova", "lyra"]:
		Party.recruit(id, 12)
	for tid in Db.tutorials:
		Tutorial.mark_seen(str(tid))
	rules()
	menu_order()
	await formation()
	await fight()
	print("PARTY_ROWS done checks=%d fails=%d" % [checks, fails])
	tree.quit(0 if fails == 0 else 1)


func rules() -> void:
	check(Party.row_of("aren") == "front" and Party.row_of("brann") == "front", "melee roles start in front")
	check(Party.row_of("mira") == "back" and Party.row_of("kael") == "back", "support and ranger start in back")
	Party.toggle_row("aren")
	check(Party.row_of("aren") == "back" and Combat.make_ally("aren")["row"] == "back", "row choice is stored")
	Party.toggle_row("aren")
	var a := Combat.make_ally("aren", 0)
	var m := Combat.make_ally("mira", 1)
	var e := Combat.make_enemy("lobo_cinzento", 0)
	var pair := [a, m]
	Combat.update_rows(pair)
	var phys := {"type": "physical", "anim": "slash"}
	var arrow := {"type": "physical", "anim": "arrow"}
	var magic := {"type": "magical", "anim": "fire"}
	check(is_equal_approx(Combat.row_mult(e, m, phys), 0.8) and Combat.row_mult(e, a, phys) == 1.0, "back takes 20% less physical")
	check(Combat.row_mult(e, m, magic) == 1.0, "magic ignores rows")
	check(is_equal_approx(Combat.row_mult(m, e, phys), 0.75) and Combat.row_mult(m, e, arrow) == 1.0 and Combat.row_mult(m, e, magic) == 1.0, "back melee is weaker, bow and magic are not")
	var hits := 0
	for i in 2000:
		if Combat.pick_target(pair, "random") == a:
			hits += 1
	check(hits > 1400 and hits < 1600, "front is targeted about 75%% (%d/2000)" % hits)
	a["alive"] = false
	Combat.update_rows(pair)
	check(Combat.row_mult(e, m, phys) == 1.0 and Combat.row_mult(m, e, phys) == 1.0, "back is exposed without a front")


func menu_order() -> void:
	Party.set_active(["aren", "brann", "mira", "kael"])
	var ids := Party.reserve().map(func(m): return str(m["id"]))
	check(ids == ["sef", "tova", "lyra"], "reserve follows roster order")
	Party.swap_order("sef", "lyra")
	ids = Party.reserve().map(func(m): return str(m["id"]))
	check(ids == ["lyra", "tova", "sef"], "reserve order can change")
	Party.swap_order("sef", "lyra")


func press(act: String) -> void:
	var ev := InputEventAction.new()
	ev.action = act
	ev.pressed = true
	Input.parse_input_event(ev)
	await sleep(0.05)
	var up := InputEventAction.new()
	up.action = act
	Input.parse_input_event(up)
	await sleep(0.35)


func formation() -> void:
	var menu: Node = Game.push_overlay("res://scenes/menu/Menu.tscn")
	await sleep(0.4)
	await press("confirm")
	var r: Node = menu.current().roster()
	for k in 4:
		if r.row == 2:
			break
		await press("move_down")
	await press("confirm")
	check(r.swap, "formation mode opens")
	await press("confirm")
	await shot("0_formacao")
	await press("confirm")
	check(Party.row_of("aren") == "back", "same card twice changes the row")
	await press("confirm")
	await press("confirm")
	check(Party.row_of("aren") == "front", "and back again")
	await press("move_down")
	await press("confirm")
	await press("move_right")
	await press("confirm")
	check(str(Party.reserve()[0]["id"]) == "tova", "reserve reordered in the menu")
	await press("confirm")
	await press("move_left")
	await press("confirm")
	check(str(Party.reserve()[0]["id"]) == "sef", "and restored")
	for k in 4:
		if not is_instance_valid(menu) or menu.is_queued_for_deletion():
			break
		await press("cancel")
	await sleep(0.3)


func fight() -> void:
	Game.state["members"]["tova"]["hp"] = 0
	var b := await begin(["lobo_cinzento", "bandido_trilha"], "forest")
	check(b != null, "battle opens")
	if b == null:
		return
	await sleep(0.5)
	await shot("1_inicio")
	var xf := func(id: String) -> float:
		for u in b.allies:
			if u["member_id"] == id:
				return b.view(u).home.x
		return -1.0
	check(xf.call("aren") < xf.call("mira") and xf.call("brann") < xf.call("kael"), "front stands closer to enemies")
	b.hud.choose_command("swap")
	await sleep(0.3)
	var last: int = b.hud.list_rows.size() - 1
	check(b.hud.list_rows[last]["kind"] == "row", "row option in the swap list")
	b.hud.list_index = last
	b.hud._draw_list()
	await shot("2_posicao")
	b.hud.choose_row(last)
	var aren: Dictionary = b.allies[0]
	for i in 200:
		drive(b)
		await sleep(0.05)
		if b.phase == "resolve" and str(aren["row"]) == "back":
			break
	check(str(aren["row"]) == "back", "aren moved to the back row")
	await sleep(0.8)
	await shot("3_recuou")
	while b.phase != "command" or b.hud.state != "command":
		await sleep(0.05)
	check(Party.row_of("aren") == "front", "battle move does not change the saved formation")
	for u in b.allies:
		u["hp"] = 1
		u["guard"] = false
	for u in b.enemies:
		u["stats"]["atk"] = 900.0
		u["stats"]["hp"] = 99999
		u["hp"] = 99999
	var seen_fallen := false
	for i in 1500:
		drive(b)
		await sleep(0.05)
		if b.field_down() and not seen_fallen:
			seen_fallen = true
			check(b.outcome() == "", "not lost while the reserve can fight")
			await sleep(0.5)
			await shot("4_caidos")
		if names(b.allies)[0] == "sef":
			break
	check(names(b.allies) == ["sef", "lyra"], "living reserve enters in order, tova at 0 hp stays out: %s" % str(names(b.allies)))
	check(b.benched.size() == 4, "fallen are kept for rewards")
	await sleep(1.0)
	await shot("5_reserva")
	for u in b.enemies:
		u["stats"]["atk"] = 0.0
	while b.hud.state != "command":
		await sleep(0.05)
	check(b.allies.all(func(u): return u["alive"]), "newcomers are safe until the next round")
	await sleep(0.4)
	await shot("6_nova_rodada")
	for u in b.enemies:
		u["stats"]["atk"] = 9000.0
	var res := [""]
	b.battle_ended.connect(func(r): res[0] = r)
	for i in 2000:
		if not is_instance_valid(b) or b.finished:
			break
		drive(b)
		await sleep(0.05)
	check(is_instance_valid(b) and b.outcome_result == "lose", "battle is lost when the reserve falls too")
