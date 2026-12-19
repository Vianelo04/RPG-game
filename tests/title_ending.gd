extends Node

const SHOTS := "/home/user/spec/godot_shots"
const MARKS := [[0, 2.0, "1a"], [0, 6.0, "1b"], [1, 2.0, "2a"], [1, 6.0, "2b"], [2, 3.0, "3"], [3, 2.6, "4"], [4, 4.0, "5a"], [4, 12.0, "5b"], [4, 23.0, "5c"]]


func run(tree: SceneTree) -> void:
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Lucas")
	Engine.time_scale = 3.0
	var c := CinematicPlayer.play("ending")
	var done := [false]
	c.finished.connect(func() -> void: done[0] = true)
	for m in MARKS:
		while not done[0] and is_instance_valid(c) and (c.index < m[0] or (c.index == m[0] and c.t < m[1])):
			await tree.process_frame
		if done[0]:
			break
		await RenderingServer.frame_post_draw
		if DisplayServer.get_name() != "headless":
			DirAccess.make_dir_recursive_absolute(SHOTS)
			get_viewport().get_texture().get_image().save_png("%s/title_ending_%s.png" % [SHOTS, m[2]])
	while not done[0]:
		await tree.process_frame
	print("ENDING_DONE flag=", Game.get_flag("ending_seen"))
	await tree.create_timer(0.3, true, false, true).timeout
	tree.quit(0)
