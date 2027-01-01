extends Node

var tree: SceneTree
var out := "/tmp/terr"


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	var spots := []
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--spots="):
			spots = Array(a.substr(8).split(";", false))
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.set_flag("middle_open", true)
	for pid in ["brann", "mira", "sef"]:
		Party.recruit(pid)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down", "no_banner": true})
	await wait(1.4)
	var g := 0
	while g < 400 and (tree.current_scene == null or not tree.current_scene.has_method("run_script")):
		g += 1
		await wait(0.1)
	var w: Node = tree.current_scene
	DirAccess.make_dir_recursive_absolute(out)
	for s in spots:
		var p: PackedStringArray = s.split(",")
		Towns.st()["period"] = p[5] if p.size() > 5 else "dia"
		w.load_map(p[0], int(p[1]), int(p[2]), p[3])
		w.pending_enter = false
		w.update_camera(true)
		w.hud.visible = false
		await wait(0.5)
		if DisplayServer.get_name() != "headless":
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_png("%s/%s.png" % [out, p[4]])
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--passeio="):
			var q := a.substr(10).split(",")
			await passeio(w, q[0], int(q[1]), int(q[2]), q[3], q[4] if q.size() > 4 else "dia")
	if OS.get_cmdline_user_args().has("--missoes"):
		await missoes(w)
	print("fps ", Engine.get_frames_per_second())
	tree.quit(0)


func passeio(w: Node, id: String, x: int, y: int, route: String, period: String = "dia") -> void:
	Towns.st()["period"] = period
	w.load_map(id, x, y, "up")
	w.pending_enter = false
	w.hud.visible = false
	w.update_camera(true)
	w.def["encounters"] = null
	for n in w.npcs:
		n.wander = false
	await wait(0.6)
	for step in route.split(" ", false):
		var d := str({"U": "move_up", "D": "move_down", "L": "move_left", "R": "move_right"}[step[0]])
		var goal: Vector2i = w.hero.cell + w.DIRS[d.substr(5)] * int(step.substr(1))
		Input.action_press(d)
		var g := 0
		while g < 900 and w.hero.cell != goal:
			g += 1
			await tree.process_frame
		Input.action_release(d)
		if g >= 900:
			print("PARADO em ", w.hero.cell, " indo para ", goal)
			return
		while w.hero.moving:
			await tree.process_frame
	print("PASSEIO ok ", w.hero.cell)
	await wait(1.0)


const MISSOES := {
	"cd_lavrador": [["cd_horta", "cd_careca"], "gema_talento"],
	"br_cerieira": [["br_l1", "br_l2", "br_l3", "br_l4"], "amuleto_coruja"],
	"ca_carteiro": [["ca_n1", "ca_n2", "ca_n3"], "gema_talento"],
	"vf_dona": [["vf_v1", "vf_v2", "vf_v3"], "seiva_antiga"],
	"sf_capataz": [["sf_t1", "sf_t2", "sf_t3"], "tomo_ancestral"],
	"gm_menina": [["gm_c1", "gm_c2", "gm_c3"], "incenso_mana"],
	"vd_sineira": [["vd_b1", "vd_b2", "vd_b3"], "elixir"],
	"vp_sentinela": [["vp_c1", "vp_c2", "vp_c3"], "gema_talento"],
}


func missoes(w: Node) -> void:
	var falhas := 0
	for dono in MISSOES:
		var item: String = MISSOES[dono][1]
		var antes := Inventory.count(item)
		await drive(w, dono)
		var cedo := Inventory.count(item)
		for passo in MISSOES[dono][0]:
			await drive(w, passo)
		await drive(w, dono)
		var ganho := Inventory.count(item)
		await drive(w, dono)
		var ok := cedo == antes and ganho > antes and Inventory.count(item) == ganho
		falhas += 0 if ok else 1
		print("MISSAO ", dono, " ", "ok" if ok else "FALHOU", " ", antes, " ", cedo, " ", ganho)
	print("MISSOES falhas=", falhas)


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
