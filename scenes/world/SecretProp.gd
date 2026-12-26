class_name SecretProp
extends Node2D

const UNIT := 16.0
const COLORS := [Color("#ff7a6a"), Color("#ffd24a"), Color("#6ae08a"), Color("#6ab8ff"), Color("#c890ff")]
const STONE := Color("#6c6a80")
const STONE_HI := Color("#9a98ae")
const STONE_LO := Color("#3c3a50")
const INK := Color("#1a1828")
const GLOW := Color("#8ff0e0")
const GOLD := Color("#ffe9a0")
const SYMBOLS := {
	"raposa": ["#.....#", "##...##", "#######", "#.###.#", ".#####.", "..###..", "...#..."],
	"coruja": ["#.....#", "#######", "#..#..#", "#..#..#", "###.###", ".#####.", "..#.#.."],
	"lobo": ["#....#.", "##..##.", "######.", "#.##.##", "#######", ".####..", "..##..."],
	"cervo": ["#.#.#.#", ".##.##.", "...#...", "..###..", ".#.#.#.", "..###..", "...#..."],
}

var field: SecretField
var def: Dictionary = {}
var kind := ""
var gid := ""
var idx := 0
var cell := Vector2i.ZERO
var active := true
var lit := false
var glow := 0.0
var t := 0.0
var ts := UNIT
var _from := Vector2.ZERO
var _prog := 1.0


func setup(f: SecretField, d: Dictionary) -> void:
	field = f
	def = d
	kind = str(d.get("kind", "note"))
	gid = str(d.get("puzzle", ""))
	idx = int(d.get("idx", 0))
	ts = float(f.world.TS)
	scale = Vector2.ONE * (ts / UNIT)
	t = float(absi(hash(str(d.get("x", 0), ",", d.get("y", 0)))) % 100) / 10.0
	jump(Vector2i(int(d.get("x", 0)), int(d.get("y", 0))))


func jump(c: Vector2i) -> void:
	cell = c
	_prog = 1.0
	position = _spot(c)


func slide_to(c: Vector2i) -> void:
	_from = _spot(cell)
	cell = c
	_prog = 0.0


func _spot(c: Vector2i) -> Vector2:
	return Vector2((c.x + 0.5) * ts, (c.y + 1) * ts)


func _process(delta: float) -> void:
	t += delta
	glow = maxf(0.0, glow - delta * 2.0)
	if _prog < 1.0:
		_prog = minf(1.0, _prog + delta * 4.6)
		position = _from.lerp(_spot(cell), _prog)
	if not visible:
		return
	if kind == "music" and fmod(t, 1.6) < delta:
		field.world.fx.spawn("rune", position + Vector2(0, -ts * 0.6))
	queue_redraw()


func _px(x: float, y: float, w: float, h: float, c: Color) -> void:
	draw_rect(Rect2(x, y, w, h), c)


func _tile(nm: String, tint: Color = Color.WHITE) -> void:
	var tall := Art.tile_tall(str(field.world.artset), nm)
	if tall != null:
		var k := UNIT / Art.tile_px(str(field.world.artset))
		var size := tall.get_size() * k
		draw_texture_rect(tall, Rect2(Vector2(-size.x / 2.0, -size.y), size), false, tint)
		return
	var tex := Art.tile(str(field.world.artset), nm, 0)
	if tex != null:
		draw_texture_rect(tex, Rect2(-8, -16, 16, 16), false, tint)


func _halo(c: Color, a: float, y: float = -8.0) -> void:
	for i in 3:
		draw_circle(Vector2(0, y), 5.0 + i * 3.0, Color(c, a * (0.3 - i * 0.08)))


func _symbol(rows: Array, at: Vector2, c: Color) -> void:
	for y in rows.size():
		for x in str(rows[y]).length():
			if str(rows[y])[x] == "#":
				_px(at.x + x, at.y + y, 1, 1, c)


func _spark(at: Vector2, a: float, c: Color = GOLD) -> void:
	_px(at.x, at.y - 2, 1, 5, Color(c, a * 0.7))
	_px(at.x - 2, at.y, 5, 1, Color(c, a * 0.7))
	_px(at.x, at.y, 1, 1, Color(1, 1, 1, a))


func _draw() -> void:
	match kind:
		"note":
			_draw_note(str(def.get("art", "tablet")))
		"rune":
			_draw_rune()
		"singer":
			_halo(GLOW, 0.5 + 0.5 * sin(t * 2.0), -12.0)
			_stone(-5, -14, 10, 14)
			PixelGlyph.draw_glyph(self, "♪", Vector2(-2, -11), 1.0, GLOW)
		"crystal":
			var c: Color = COLORS[idx % COLORS.size()]
			var k := maxf(glow, 0.45 if lit else 0.0)
			_halo(c, k * 1.6)
			_tile("crystal", c.lerp(Color.WHITE, k * 0.6))
		"lantern":
			_draw_lantern()
		"block":
			_px(-7, -2, 14, 3, Color(0, 0, 0, 0.3))
			_tile(str(def.get("tile", "crate")))
			if lit:
				_spark(Vector2(4, -12), 0.6 + 0.4 * sin(t * 4.0))
		"plate":
			_px(-6, -13, 12, 11, STONE_LO)
			_px(-5, -12, 10, 9, GOLD if lit else STONE)
			_px(-3, -10, 6, 5, Color("#c89a3a") if lit else STONE_HI)
		"slab":
			_px(-8, -16, 16, 16, INK)
			_px(-7, -15, 14, 14, Color("#5ad0c8") if lit else Color("#3a3860"))
			_px(-7, -15, 14, 1, Color("#c0fff4") if lit else Color("#5a5890"))
			_spark(Vector2(0, -8), 0.9 if lit else 0.25)
		"cache":
			_draw_cache()
		"altar":
			_draw_altar()
		"shadow":
			var n := int(def.get("len", 4))
			draw_colored_polygon(PackedVector2Array([Vector2(-8, -9), Vector2(n * 16 - 14, -11), Vector2(n * 16 - 6, -7), Vector2(n * 16 - 14, -3), Vector2(-8, -3)]), Color(0.05, 0.03, 0.15, 0.38))
		"scrape":
			for i in 3:
				_px(-6 + i, -12 + i * 4, 10, 1, Color(0.1, 0.06, 0.04, 0.4))
		"glimmer":
			var g := sin(t * 1.4)
			if g > 0.7:
				_spark(Vector2(0, -8), (g - 0.7) * 2.4, GLOW)
		"dig":
			_draw_dig()


func _draw_dig() -> void:
	var hero: Node = field.world.hero
	if hero == null:
		return
	var d: Vector2i = hero.cell - cell
	if maxi(absi(d.x), absi(d.y)) > int(def.get("near", 2)):
		return
	var g := absf(sin(t * 2.2))
	_px(-3, -6, 6, 1, Color(0.1, 0.06, 0.04, 0.35))
	_px(-1, -8, 4, 1, Color(0.1, 0.06, 0.04, 0.3))
	_spark(Vector2(0, -8), g)


func _stone(x: float, y: float, w: float, h: float) -> void:
	_px(x - 1, -2, w + 2, 3, Color(0, 0, 0, 0.3))
	_px(x - 1, y + 1, w + 2, h - 1, STONE_LO)
	_px(x + 1, y, w - 2, h, STONE_LO)
	_px(x, y + 1, w, h - 2, STONE)
	_px(x, y + 1, w, 1, STONE_HI)
	_px(x, y + 1, 1, h - 3, STONE_HI)


func _draw_rune() -> void:
	if lit:
		_halo(GLOW, 1.2)
	_stone(-6, -17, 12, 17)
	_symbol(SYMBOLS.get(str(def.get("symbol", "raposa")), []), Vector2(-3, -13), GLOW if lit else INK)


func _draw_lantern() -> void:
	if lit:
		_halo(Color("#ffb050"), 1.3 + 0.2 * sin(t * 6.0), -13.0)
	_px(-3, -2, 6, 2, Color(0, 0, 0, 0.3))
	_px(-1, -10, 2, 10, Color("#5a3a26"))
	_px(-4, -18, 8, 9, INK)
	_px(-3, -17, 6, 7, Color("#ffb050") if lit else Color("#3a4058"))
	if lit:
		_px(-1, -16, 2, 5, Color("#fff2c0"))
	_px(-3, -19, 6, 1, Color("#8a6a3a"))


func _draw_cache() -> void:
	var opened := Secrets.found(str(def.get("secret", "")))
	var sealed := gid != "" and not field.solved(gid)
	if not opened:
		_halo(GLOW if sealed else GOLD, 0.5 + 0.4 * sin(t * 2.0))
	_tile("chest_open" if opened else "chest", Color("#8fb8d8") if sealed else Color("#fff0b8"))
	if sealed:
		_px(-8, -9, 16, 1, GLOW)
		_px(-1, -16, 1, 16, GLOW)
	elif not opened:
		_spark(Vector2(5, -13), absf(sin(t * 2.0)))


func _draw_altar() -> void:
	var n := Secrets.found_count()
	var tot := maxi(1, Secrets.total())
	_stone(-7, -9, 14, 9)
	_stone(-4, -15, 8, 7)
	_halo(GOLD, 0.4 + float(n) / tot, -20.0)
	_symbol(["...#...", "..###..", "#######", ".#####.", ".##.##.", ".#...#."], Vector2(-3, -23 + roundf(sin(t * 1.8))), GOLD if n > 0 else STONE_HI)
	for i in tot:
		var a := TAU * i / tot - PI * 0.5
		_px(roundf(cos(a) * 11.0), roundf(-20.0 + sin(a) * 9.0), 1, 1, GOLD if i < n else Color(1, 1, 1, 0.25))


func _draw_note(art: String) -> void:
	match art:
		"bottle":
			_px(-5, -2, 10, 2, Color(0, 0, 0, 0.25))
			_px(-5, -7, 8, 5, Color("#2a6a5a"))
			_px(-4, -6, 6, 3, Color("#7ad8b8"))
			_px(-2, -6, 3, 3, Color("#f4e8c8"))
			_px(3, -6, 3, 3, Color("#2a6a5a"))
			_px(6, -6, 1, 3, Color("#b08050"))
		"paper":
			_px(-5, -10, 10, 9, INK)
			_px(-4, -9, 8, 7, Color("#f4e8c8"))
			for i in 3:
				_px(-3, -8 + i * 2, 6 - i, 1, Color("#8a6a4a"))
		"pick":
			_px(-6, -2, 12, 2, Color(0, 0, 0, 0.25))
			_px(-7, -5, 11, 2, Color("#8a5a36"))
			_px(3, -9, 3, 10, Color("#8a92a8"))
			_px(6, -8, 1, 2, Color("#c8d0e0"))
			_px(6, -1, 1, 2, Color("#c8d0e0"))
		_:
			_stone(-6, -13, 12, 13)
			for i in 3:
				_px(-4, -10 + i * 3, 8 - (i % 2) * 2, 1, INK)
	if fmod(t, 3.0) < 0.3:
		_spark(Vector2(4, -11), 0.8)
