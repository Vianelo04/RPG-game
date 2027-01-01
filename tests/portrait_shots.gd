extends Node

var tree: SceneTree

const LINES := [
	["brann", "laugh", "Eu disse que a sopa ia ficar boa!"],
	["aren", "disgust", "Brann... isso aí dentro é uma bota?"],
	["mira", "fear", "G-gente... a bota se mexeu."],
	["sef", "anger", "Quem foi que cozinhou a MINHA bota?!"],
	["ivone", "surprised", "Minha nossa, e eu comprei dois pratos!"],
]


func wait(s: float) -> void:
	await tree.create_timer(s).timeout


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	for f in ["intro_started", "tutorial_battle_done", "oswin_talked", "edda_bencao"]:
		Game.set_flag(f, true)
	Game.goto(Game.WORLD_SCENE, {"map": "vila_aurora", "x": 10, "y": 12, "dir": "down"})
	await wait(2.5)
	var layer := CanvasLayer.new()
	layer.layer = 90
	tree.root.add_child(layer)
	var d = load("res://scenes/world/Dialog.tscn").instantiate()
	layer.add_child(d)
	for l in LINES:
		d.say(l[0], l[1], l[2], "", false)
		await wait(2.6)
	tree.quit()
