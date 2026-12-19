extends Node

const SHOTS := "/home/user/spec/godot_shots"
const MARKS := [[0, 1.0, "1a"], [0, 5.5, "1b"], [1, 2.6, "2a"], [1, 5.0, "2b"], [2, 4.0, "3"], [3, 2.5, "4a"], [3, 3.8, "4b"], [4, 2.0, "5a"], [4, 4.6, "5b"], [5, 2.6, "6a"], [5, 4.26, "6f"], [5, 6.8, "6b"], [6, 2.0, "7a"], [6, 4.8, "7b"], [7, 3.5, "8a"], [7, 7.0, "8b"], [8, 2.0, "9"]]


func shot(tag: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	get_viewport().get_texture().get_image().save_png("%s/title_flashback_%s.png" % [SHOTS, tag])


func run(tree: SceneTree) -> void:
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Lucas")
	var speed := 3.0
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--speed="):
			speed = float(a.substr(8))
	Engine.time_scale = speed
	var c := CinematicPlayer.play("flashback")
	var done := [false]
	c.finished.connect(func() -> void: done[0] = true)
	var start := Time.get_ticks_msec()
	for m in MARKS:
		var idx: int = m[0]
		var at: float = m[1]
		while not done[0] and is_instance_valid(c) and (c.index < idx or (c.index == idx and c.t < at)):
			await tree.process_frame
		if done[0]:
			break
		await RenderingServer.frame_post_draw
		shot(m[2])
	while not done[0]:
		await tree.process_frame
	print("FLASHBACK_DONE shots=", c.shots.size() if is_instance_valid(c) else -1, " real_s=", (Time.get_ticks_msec() - start) / 1000.0)
	await tree.create_timer(0.3, true, false, true).timeout
	tree.quit(0)
