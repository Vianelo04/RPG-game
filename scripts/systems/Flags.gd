class_name Flags
extends RefCounted


static func store() -> Dictionary:
	var st: Dictionary = Game.state
	if st.is_empty():
		return {}
	if not st.get("flags") is Dictionary:
		st["flags"] = {}
	return st["flags"]


static func set_flag(key: String, value: Variant = true) -> void:
	if key == "":
		return
	var f := store()
	var before = f.get(key)
	f[key] = value
	if not (typeof(before) == typeof(value) and before == value):
		Game.flag_changed.emit(key, value)
		Quests.recheck()


static func get_flag(key: String, fallback: Variant = null) -> Variant:
	var f := store()
	return f[key] if f.has(key) else fallback


static func has(key: String) -> bool:
	return truthy(store().get(key))


static func truthy(v: Variant) -> bool:
	if v == null:
		return false
	if v is bool:
		return v
	if v is int or v is float:
		return v != 0
	if v is String or v is StringName:
		return str(v) != ""
	return true


static func clear(key: String) -> void:
	store().erase(key)


static func toggle(key: String) -> bool:
	set_flag(key, not has(key))
	return has(key)
