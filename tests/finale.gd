extends Node

var b: Node
var skill_n := 0


func run(t: SceneTree) -> void:
	await t.process_frame
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1
	Settings.apply()
	Tutorial.enabled = false
	Progression.set_difficulty("normal")
	var stage := 1
	var rounds := 1
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--stage="):
			stage = int(str(a).substr(8))
		if str(a).begins_with("--rounds="):
			rounds = int(str(a).substr(9))
		if str(a).begins_with("--lang="):
			I18n.set_lang(str(a).substr(7))
	Game.state["members"]["aren"] = Party.make_member("aren", 34)
	for id in ["brann", "mira", "sef", "tova"]:
		Party.recruit(id, 34)
	Party.set_active(["aren", "brann", "mira", "sef"])
	Legend.grant()
	for f in Legend.forms().slice(1):
		Legend._put(str(f["item"]), true)
	for m in Party.all_members():
		Stats.heal_full(m)
	Game.start_battle({"enemies": ["caelum"], "boss": true, "bg": "ruins", "can_flee": false, "finale": true, "finale_stage": stage})
	while b == null:
		await t.process_frame
		if t.current_scene and t.current_scene.has_signal("menu_opened"):
			b = t.current_scene
	b.auto_defense = "perfect"
	b.menu_opened.connect(func(a):
		await t.create_timer(0.5).timeout
		if b.finale.stage == 2 and rounds <= 1:
			b.enemies[0]["hp"] = 40
		if b.finale.stage == 3 and b.round_n > rounds + 3:
			b.enemies[0]["hp"] = 40
		b.hud.action_chosen.emit(_act(a)))
	b.confirm_opened.connect(func():
		await t.process_frame
		b.hud.confirm_round(true))
	print("FINALE start %d" % Engine.get_frames_drawn())
	var last := 0
	var ph := ""
	while is_instance_valid(b):
		await t.process_frame
		if not is_instance_valid(b):
			break
		if b.finale.stage != last or b.phase != ph:
			last = b.finale.stage
			ph = b.phase
			print("FINALE stage=%d phase=%s round=%d frame=%d boss=%d hero=%d" % [last, ph, b.round_n, Engine.get_frames_drawn(), int(b.enemies[0]["hp"]), int(b.finale.hero().get("hp", 0))])
		if b.hud.victory_open and b.hud._victory_ready:
			await t.create_timer(1.0).timeout
			break
	print("FINALE done %d" % Engine.get_frames_drawn())
	t.quit(0)


func _act(a: Dictionary) -> Dictionary:
	var foe: Dictionary = b.enemies[0]
	if bool(a.get("dawn", false)):
		skill_n += 1
		if skill_n % 3 == 0 and Combat.fulgor_full(a):
			return {"kind": "ultimate", "info": Combat.ultimate_info(a), "targets": [foe]}
		var w := Combat.skill_info(a, "aren_asas_alvorada")
		if Combat.can_pay(a, w):
			return {"kind": "skill", "info": w, "targets": [foe]}
	return {"kind": "attack", "info": Combat.basic_attack(a), "targets": [foe]}
