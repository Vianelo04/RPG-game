extends "res://scenes/menu/tabs/TabBase.gd"

var host: Control
var pages: Array = []
var page := 0


func page_defs() -> Array:
	return []


func _ensure_pages() -> void:
	if host != null and is_instance_valid(host):
		return
	host = Control.new()
	host.mouse_filter = Control.MOUSE_FILTER_IGNORE
	host.size = Vector2(W, H)
	add_child(host)
	pages.clear()
	for d in page_defs():
		var n: Control = load(str(d["script"])).new()
		n.setup_tab(menu, str(d["id"]))
		n.visible = false
		host.add_child(n)
		pages.append(n)


func refresh() -> void:
	_ensure_pages()
	for c in get_children():
		if c != host:
			remove_child(c)
			c.queue_free()
	build()


func current_page() -> Control:
	_ensure_pages()
	return pages[clampi(page, 0, pages.size() - 1)]


func show_pages() -> void:
	for i in pages.size():
		var p: Control = pages[i]
		p.visible = i == page
		p.focused = focused and i == page
		if p.visible:
			p.refresh()


func build() -> void:
	show_pages()


func leave() -> void:
	for p in pages:
		if p.focused:
			p.leave()
	super.leave()


func pill_row(parent: Control, pos: Vector2, defs: Array, sel: int, active: bool = true) -> float:
	return K.pills(parent, pos, defs, sel, active)
