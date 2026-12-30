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
	var layer := CanvasLayer.new()
	t.root.add_child(layer)
	var data := {
		"form": form, "friends": ["brann", "mira", "sef"], "hero": "aren", "hero_name": "Aren", "song": I18n.t("lg_awake_song"), "song_name": Db.char_name("lyra"),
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
