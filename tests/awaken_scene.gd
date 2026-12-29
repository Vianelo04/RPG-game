extends Node


func run(t: SceneTree) -> void:
	await t.process_frame
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1
	Settings.apply()
	var form := 6
	var from := ""
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--form="):
			form = int(str(a).substr(7))
		if str(a).begins_with("--from="):
			from = str(a).substr(7)
		if str(a) == "--battle":
			await _battle(t)
			return
	var layer := CanvasLayer.new()
	t.root.add_child(layer)
	var data := {
		"form": form, "friends": ["brann", "mira", "sef"], "hero": "aren", "hero_name": "Aren", "friend_name": Db.char_name("brann"),
		"line1": I18n.t("lg_awake_1"), "line2": I18n.t("lg_awake_2"), "vow": I18n.t("lg_awake_vow"),
		"title": I18n.t("lg_awake_title"), "sword_name": Db.item_name(Legend.awakened_id()),
	}
	print("AWAKEN start %d" % Engine.get_frames_drawn())
	if from != "":
		var c := AwakenScene.new()
		c.form = form
		c.friends = data["friends"]
		c.lines = data
		layer.add_child(c)
		while c.shot_name() != from:
			c._next()
		await c.finished
	else:
		await AwakenScene.play(layer, data)
	print("AWAKEN done %d" % Engine.get_frames_drawn())
	t.quit(0)


func _battle(t: SceneTree) -> void:
	Tutorial.enabled = false
	Game.state["members"]["aren"] = Party.make_member("aren", 34)
	for id in ["brann", "mira", "sef"]:
		Party.recruit(id, 34)
	Party.recruit("tova", 34)
	Party.set_active(["aren", "brann", "mira", "sef"])
	Legend.grant()
	for f in Legend.forms().slice(1):
		Legend._put(str(f["item"]), true)
	for m in Party.active():
		Stats.heal_full(m)
	Game.start_battle({"enemies": ["caelum_arauto"], "boss": true, "bg": "void", "can_flee": false})
	var b: Node = null
	while b == null or not b.started:
		await t.create_timer(0.1).timeout
		b = t.current_scene if t.current_scene and t.current_scene.has_signal("menu_opened") else null
	await t.create_timer(1.0).timeout
	b.enemies[0]["veil"] = true
	for a in b.allies:
		a["hp"] = 0
		a["alive"] = false
		b._fell(a)
	if "--reserve" in OS.get_cmdline_user_args():
		await t.create_timer(1.4).timeout
		b.current = {}
		await b._reserve_enter()
		print("AWAKEN reserve %s" % str(b.allies.map(func(a): return a["member_id"])))
	await t.create_timer(1.6).timeout
	print("AWAKEN start %d" % Engine.get_frames_drawn())
	await b._legend_awaken()
	print("AWAKEN done %d" % Engine.get_frames_drawn())
	var hero: Array = b.allies.filter(func(a): return a["member_id"] == "aren")
	print("AWAKEN field %s" % str(b.allies.map(func(a): return a["member_id"])))
	var ok: bool = Legend.is_awake() and hero.size() == 1 and b.view(hero[0]).visible and b.allies.all(func(a): return a["alive"])
	print("AWAKEN state ok=%s" % ok)
	await t.create_timer(0.6).timeout
	t.quit(0 if ok else 1)
