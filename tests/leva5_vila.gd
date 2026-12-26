extends Node

const OUT := "/tmp/l5shots"

var tree: SceneTree


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	Game.set_flag("intro_started", true)
	Game.set_flag("tutorial_battle_done", true)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 15, "y": 12, "dir": "down", "no_banner": true})
	await wait(1.4)
	var w: Node = tree.current_scene
	w.hud.visible = false
	Towns.st()["period"] = "dia"
	var guard := 0
	while w.runner.running and guard < 100:
		guard += 1
		var top = Game.top_overlay()
		if top != null and top.has_method("skip"):
			top.skip()
		await wait(0.1)
	w.hero.place(Vector2i(15, 12), "down")
	var row1 := ["nilo", "lia", "pino", "durval", "zeferina", "marisa", "bento", "gaspar", "rosa"]
	var row2 := ["estudante", "ilda", "anselmo", "ilsa", "hakon", "bartolomeu", "nara", "pescador", "dalva"]
	var row3 := ["orlo", "ruy", "yara", "ordo", "cavaleiro_aldren", "oriana", "vulto", "eco", "bartolomeu"]
	var dirs3 := ["down", "down", "down", "down", "down", "down", "down", "down", "left"]
	var row4 := ["aldea", "aldeao", "marinheiro", "tito", "caco", "jonas", "aldea", "tito", "caco"]
	var rows := [[row1, 13], [row2, 14], [row3, 15], [row4, 16]]
	for r in rows:
		var ids: Array = r[0]
		for i in ids.size():
			var a := WorldActor.new()
			var d := "down"
			if ids == row3:
				d = dirs3[i]
			if ids == row4 and i >= 6:
				d = "right"
			a.setup("l5_%s_%d" % [ids[i], int(r[1])], str(ids[i]), Vector2i(11 + i, int(r[1])), d)
			w.entities.add_child(a)
	w.update_camera(true)
	w.cam.position += Vector2(0, 60)
	w.cam.reset_smoothing()
	await wait(0.8)
	DirAccess.make_dir_recursive_absolute(OUT)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/leva5_vila.png" % OUT)
	print("LEVA5_VILA ok")
	tree.quit(0)
