extends "res://scenes/world/WorldMap.gd"


func _init() -> void:
	travel = true


func setup(p: Dictionary) -> void:
	params = p
	travel = true
