class_name PixelGlyph
extends RefCounted

const GLYPHS := {
	"!": ["..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
	"?": [".###.", "#...#", "...#.", "..#..", ".....", "..#.."],
	"♪": ["..##.", "..#.#", "..#..", "..#..", "###..", "###.."],
	"...": [".....", ".....", ".....", ".....", ".....", "#.#.#"],
	"♥": [".#.#.", "#####", "#####", ".###.", "..#..", "....."],
	"anger": ["##.##", "#...#", ".....", "#...#", "##.##", "....."],
	"sweat": ["..#..", ".###.", "#####", "#####", ".###.", "....."],
	"z": ["#####", "...#.", "..#..", ".#...", "#####", "....."],
	"*": ["..#..", "#.#.#", ".###.", "#.#.#", "..#..", "....."],
}
const ALIASES := {"…": "...", "!!": "!", "?!": "?", "♫": "♪", "music": "♪", "heart": "♥", "love": "♥", "angry": "anger", "💢": "anger", "💧": "sweat", "zz": "z", "Zz": "z", "zZ": "z", "sparkle": "*", "!?": "?"}
const OUTLINE := Color("#05070f")


static func key(icon: String) -> String:
	if GLYPHS.has(icon):
		return icon
	if ALIASES.has(icon):
		return ALIASES[icon]
	return "!"


static func color_for(icon: String) -> Color:
	match key(icon):
		"!":
			return Color("#e8483c")
		"♥":
			return Color("#ff5a8a")
		"anger":
			return Color("#e03030")
		"sweat":
			return Color("#5ab0ff")
		"♪":
			return Color("#3a5ad0")
		"*":
			return Color("#e0a020")
	return Color("#20283c")


static func draw_glyph(ci: CanvasItem, icon: String, pos: Vector2, px: float, color: Color) -> void:
	var rows: Array = GLYPHS[key(icon)]
	for y in rows.size():
		var r: String = rows[y]
		for x in r.length():
			if r[x] == "#":
				ci.draw_rect(Rect2(pos + Vector2(x, y) * px, Vector2(px, px)), color)


static func draw_bubble(ci: CanvasItem, icon: String, bottom_center: Vector2, px: float = 1.0, pop: float = 1.0) -> void:
	var w := 9.0 * px
	var h := 9.0 * px
	var s := clampf(pop, 0.0, 1.0)
	var bw := maxf(px * 2.0, w * s)
	var bh := maxf(px * 2.0, h * s)
	var x := roundf(bottom_center.x - bw * 0.5)
	var y := roundf(bottom_center.y - bh - 2.0 * px)
	ci.draw_rect(Rect2(x - px, y, bw + 2.0 * px, bh), OUTLINE)
	ci.draw_rect(Rect2(x, y - px, bw, bh + 2.0 * px), OUTLINE)
	ci.draw_rect(Rect2(x, y, bw, bh), Color.WHITE)
	ci.draw_rect(Rect2(bottom_center.x - px, y + bh, 2.0 * px, px), OUTLINE)
	ci.draw_rect(Rect2(bottom_center.x - px, y + bh - px, px * 2.0, px), Color.WHITE)
	ci.draw_rect(Rect2(bottom_center.x - px * 0.5, y + bh + px, px, px), OUTLINE)
	if s >= 0.99:
		draw_glyph(ci, icon, Vector2(x + 2.0 * px, y + 1.5 * px).round(), px, color_for(icon))
