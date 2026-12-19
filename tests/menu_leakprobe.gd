extends Node


func run(t: SceneTree) -> void:
	await t.process_frame
	Game.new_game("Aren")
	var nm := OS.get_environment("TABN")
	if nm != "":
		var scr = load("res://scenes/menu/tabs/%s.gd" % nm)
		var node: Control = scr.new()
		node.setup_tab(self, "x")
		t.root.add_child(node)
		node.refresh()
		await t.process_frame
		node.queue_free()
		await t.process_frame
	t.quit(0)
