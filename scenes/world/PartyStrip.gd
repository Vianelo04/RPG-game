class_name PartyStrip
extends Control

const BIG := 44.0
const SMALL := 28.0
const GAP := 4.0


func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	position = Vector2(8, 360 - 8 - BIG)
	size = Vector2(200, BIG)


func order() -> Array:
	var ids: Array = (Game.state.get("party", []) as Array).duplicate()
	var at := ids.find(Story.lead())
	return ids.slice(at) + ids.slice(0, at) if at > 0 else ids


func _draw() -> void:
	var ids := order()
	if ids.size() < 2:
		return
	var x := 0.0
	for i in ids.size():
		var s := BIG if i == 0 else SMALL
		var r := Rect2(x, BIG - s, s, s)
		draw_rect(r.grow(1.0), UiKit.OUTLINE)
		draw_rect(r, UiKit.NAVY)
		var tex := Art.portrait(str(ids[i]))
		if tex != null:
			var sz := tex.get_size()
			var side := sz.x * 0.62
			draw_texture_rect_region(tex, r.grow(-1.0), Rect2((sz.x - side) * 0.5, sz.y * 0.1, side, side), Color.WHITE if i == 0 else Color(0.66, 0.68, 0.8))
		draw_rect(r, UiKit.GOLD if i == 0 else UiKit.GOLD_DIM, false, 1.0)
		x += s + GAP
	var k := Rect2(x + 1.0, BIG - 17.0, 16, 16)
	draw_rect(k.grow(1.0), UiKit.OUTLINE)
	draw_rect(k, UiKit.NAVY_DARK)
	draw_rect(k, UiKit.GOLD_DIM, false, 1.0)
	draw_string(UiKit.font(), k.position + Vector2(0, 13), "E", HORIZONTAL_ALIGNMENT_CENTER, 16, UiKit.FONT_SIZE, UiKit.GOLD)
