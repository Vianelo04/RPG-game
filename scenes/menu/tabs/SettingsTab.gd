extends "res://scenes/menu/tabs/TabBase.gd"

const SCREEN := preload("res://scenes/menu/SettingsScreen.tscn")

var screen: Control


func _ensure() -> void:
	if screen != null and is_instance_valid(screen):
		return
	screen = SCREEN.instantiate()
	screen.setup({"embedded": true})
	screen.asker = func(msg: String, cb: Callable): menu.ask(msg, cb)
	add_child(screen)


func refresh() -> void:
	_ensure()
	screen.focused = focused
	screen.refresh()


func handle(ev: InputEvent) -> bool:
	_ensure()
	return screen.handle(ev)


func leave() -> void:
	if screen and is_instance_valid(screen):
		screen.view = "rows"
	super.leave()


func hints() -> Array:
	_ensure()
	return screen.hints()
