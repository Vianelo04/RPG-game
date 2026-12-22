extends Node

const MANIFEST_PATH := "res://assets/manifest.json"
const HD_DIR := "res://assets/portraits_hd"
const CG_DIR := "res://assets/cg"
const DIRS := ["down", "left", "right", "up"]
const POSES := ["idle", "attack", "cast", "hurt", "dead", "guard", "victory"]
const FALLBACK_CHAR := "aldeao"
const FALLBACK_BATTLER := "limo_tutorial"

var manifest: Dictionary = {}
var _sheets: Dictionary = {}
var _atlas: Dictionary = {}
var _frames: Dictionary = {}
var _hd: Dictionary = {}


func _ready() -> void:
	_load_manifest()


func _load_manifest() -> void:
	if not manifest.is_empty():
		return
	if not FileAccess.file_exists(MANIFEST_PATH):
		push_warning("Art manifest missing")
		return
	var txt := FileAccess.get_file_as_string(MANIFEST_PATH)
	var parsed = JSON.parse_string(txt)
	if parsed is Dictionary:
		manifest = parsed


func _m(key: String) -> Dictionary:
	_load_manifest()
	var v = manifest.get(key, {})
	return v if v is Dictionary else {}


func _sheet(path: String) -> Texture2D:
	if path == "":
		return null
	if _sheets.has(path):
		return _sheets[path]
	var tex: Texture2D = null
	if ResourceLoader.exists(path):
		tex = load(path) as Texture2D
	if tex == null and FileAccess.file_exists(path):
		var img := Image.load_from_file(ProjectSettings.globalize_path(path))
		if img != null and not img.is_empty():
			tex = ImageTexture.create_from_image(img)
	_sheets[path] = tex
	return tex


func _region(path: String, rect: Rect2i) -> AtlasTexture:
	var key := "%s|%d|%d|%d|%d" % [path, rect.position.x, rect.position.y, rect.size.x, rect.size.y]
	if _atlas.has(key):
		return _atlas[key]
	var sheet := _sheet(path)
	if sheet == null:
		return null
	var at := AtlasTexture.new()
	at.atlas = sheet
	at.region = Rect2(rect)
	at.filter_clip = true
	_atlas[key] = at
	return at


func has_walk(char_id: String) -> bool:
	return _m("walk").get("files", {}).has(char_id)


func has_battler(id: String) -> bool:
	return _m("battler").get("files", {}).has(id)


func walk(char_id: String) -> SpriteFrames:
	var key := "walk|" + char_id
	if _frames.has(key):
		return _frames[key]
	var w := _m("walk")
	var files: Dictionary = w.get("files", {})
	var id := char_id if files.has(char_id) else FALLBACK_CHAR
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	var path: String = files.get(id, "")
	var fs: Array = w.get("frame", [16, 24])
	var fw := int(fs[0])
	var fh := int(fs[1])
	var fps := float(w.get("fps", 8))
	var dirs: Array = w.get("dirs", DIRS)
	for r in dirs.size():
		var d: String = dirs[r]
		var wa := "walk_" + d
		var ia := "idle_" + d
		sf.add_animation(wa)
		sf.set_animation_loop(wa, true)
		sf.set_animation_speed(wa, fps)
		sf.add_animation(ia)
		sf.set_animation_loop(ia, true)
		sf.set_animation_speed(ia, 1.0)
		var idle_tex := _region(path, Rect2i(0, r * fh, fw, fh))
		if idle_tex != null:
			sf.add_frame(ia, idle_tex)
		for f in 4:
			var t := _region(path, Rect2i((f + 1) * fw, r * fh, fw, fh))
			if t != null:
				sf.add_frame(wa, t)
	_frames[key] = sf
	return sf


func walk_frame(char_id: String, dir: String = "down", frame: int = -1) -> Texture2D:
	var sf := walk(char_id)
	var anim := ("idle_" if frame < 0 else "walk_") + dir
	if not sf.has_animation(anim) or sf.get_frame_count(anim) == 0:
		return null
	return sf.get_frame_texture(anim, maxi(frame, 0) % sf.get_frame_count(anim))


func battler_size(id: String) -> Vector2i:
	var files: Dictionary = _m("battler").get("files", {})
	var e: Dictionary = files.get(id, files.get(FALLBACK_BATTLER, {}))
	var fr: Array = e.get("frame", [48, 48])
	return Vector2i(int(fr[0]), int(fr[1]))


func battler_res(id: String) -> float:
	var files: Dictionary = _m("battler").get("files", {})
	var e: Dictionary = files.get(id, files.get(FALLBACK_BATTLER, {}))
	return 2.0 if bool(e.get("hd", false)) else 1.0


func battler(id: String) -> SpriteFrames:
	var key := "battler|" + id
	if _frames.has(key):
		return _frames[key]
	var b := _m("battler")
	var files: Dictionary = b.get("files", {})
	var real := id if files.has(id) else FALLBACK_BATTLER
	var e: Dictionary = files.get(real, {})
	var path: String = e.get("file", "")
	var fr: Array = e.get("frame", [48, 48])
	var fw := int(fr[0])
	var fh := int(fr[1])
	var poses: Dictionary = b.get("poses", {})
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	for i in POSES.size():
		var p: String = POSES[i]
		var info: Dictionary = poses.get(p, {"row": i, "frames": 1, "fps": 4, "loop": false})
		sf.add_animation(p)
		sf.set_animation_loop(p, bool(info.get("loop", false)))
		sf.set_animation_speed(p, float(info.get("fps", 4)))
		var row := int(info.get("row", i))
		for f in int(info.get("frames", 1)):
			var t := _region(path, Rect2i(f * fw, row * fh, fw, fh))
			if t != null:
				sf.add_frame(p, t)
	_frames[key] = sf
	return sf


func _hd_portrait(char_id: String, file: String) -> Texture2D:
	var path := "%s/%s/%s.png" % [HD_DIR, char_id, file]
	if _hd.has(path):
		return _hd[path]
	var tex: Texture2D = null
	if ResourceLoader.exists(path) or FileAccess.file_exists(path):
		tex = _sheet(path)
	_hd[path] = tex
	return tex


var _pbg: Texture2D


func portrait_bg() -> Texture2D:
	if _pbg != null:
		return _pbg
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.35, 0.7, 1.0])
	g.colors = PackedColorArray([Color("#6b5a7c"), Color("#3f3356"), Color("#221b36"), Color("#120e1e")])
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.width = 128
	gt.height = 128
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.42)
	gt.fill_to = Vector2(1.05, 1.05)
	_pbg = gt
	return _pbg


func has_hd_portrait(char_id: String) -> bool:
	return _hd_portrait(char_id, "neutral") != null


const HD_ALIAS := {"happy": "joy", "smirk": "joy", "angry": "anger", "hurt": "pain", "determined": "neutral", "scared": "fear", "worried": "fear", "shock": "surprised"}
const PX_ALIAS := {"joy": "happy", "anger": "angry", "pain": "hurt", "scared": "fear", "worried": "fear", "shock": "surprised"}


func portrait(char_id: String, expr: String = "neutral", blink: bool = false) -> Texture2D:
	var p := _m("portrait")
	var exprs: Array = p.get("expressions", ["neutral"])
	if _hd_portrait(char_id, "neutral") != null:
		var cands: Array = [expr, str(HD_ALIAS.get(expr, expr))]
		for c in cands:
			if blink:
				var hb := _hd_portrait(char_id, str(c) + "_blink")
				if hb != null:
					return hb
			var hd := _hd_portrait(char_id, str(c))
			if hd != null:
				return hd
		return _hd_portrait(char_id, "neutral")
	var e := expr
	if not exprs.has(e):
		e = str(PX_ALIAS.get(e, "neutral"))
	if not exprs.has(e):
		e = "surprised" if e == "fear" and exprs.has("surprised") else "neutral"
	var files: Dictionary = p.get("files", {})
	var id := char_id if files.has(char_id) else FALLBACK_CHAR
	var size: Array = p.get("size", [96, 96])
	var sw := int(size[0])
	var sh := int(size[1])
	var col := exprs.find(e)
	return _region(files.get(id, ""), Rect2i(col * sw, (int(p.get("blink_row", 1)) * sh) if blink else 0, sw, sh))


func tile_names() -> Array:
	return _m("tiles").get("names", {}).keys()


func tile_for_char(ch: String) -> String:
	return str(_m("tiles").get("legend", {}).get(ch, "grass"))


func is_solid(name: String) -> bool:
	return (_m("tiles").get("solid", []) as Array).has(name)


func tile_frames(name: String) -> int:
	var info: Dictionary = _m("tiles").get("names", {}).get(name, {})
	return int(info.get("frames", 1))


func tile(tileset: String, name: String, frame: int = 0) -> Texture2D:
	var t := _m("tiles")
	var sets: Dictionary = t.get("sets", {})
	var ts := tileset if sets.has(tileset) else "grass"
	var names: Dictionary = t.get("names", {})
	var n := name if names.has(name) else "grass"
	var info: Dictionary = names.get(n, {"row": 0, "frames": 1})
	var frames := maxi(1, int(info.get("frames", 1)))
	var f := posmod(frame, frames)
	var s := int(t.get("size", 16))
	return _region(sets.get(ts, ""), Rect2i(f * s, int(info.get("row", 0)) * s, s, s))


func tile_tall(tileset: String, name: String) -> Texture2D:
	var t := _m("tall")
	var files: Dictionary = t.get("files", {})
	var ts := tileset if files.has(tileset) else "grass"
	var names: Array = t.get("names", [])
	var i := names.find(name)
	if i < 0:
		return null
	var size: Array = t.get("size", [16, 32])
	return _region(files.get(ts, ""), Rect2i(i * int(size[0]), 0, int(size[0]), int(size[1])))


func icon(name: String) -> Texture2D:
	var ic := _m("icons")
	var names: Dictionary = ic.get("names", {})
	var n := name if names.has(name) else ("gem" if names.has("gem") else "")
	if n == "":
		return null
	var pos: Array = names[n]
	var s := int(ic.get("size", 16))
	return _region(ic.get("file", ""), Rect2i(int(pos[0]) * s, int(pos[1]) * s, s, s))


func battle_bg_layers(name: String) -> Array[Texture2D]:
	var out: Array[Texture2D] = []
	var layers: Dictionary = _m("bg").get("layers", {})
	var arr: Array = layers.get(name, layers.get("field", []))
	for p in arr:
		var tex := _sheet(str(p))
		if tex != null:
			out.append(tex)
	return out


func battle_bg_parallax() -> Array:
	return _m("bg").get("parallax", [0.0, 0.15, 0.4, 1.0])


func logo() -> Texture2D:
	_load_manifest()
	return _sheet(str(manifest.get("logo", "res://assets/logo.png")))


func cg(name: String) -> Texture2D:
	var path := "%s/%s.png" % [CG_DIR, name]
	if ResourceLoader.exists(path) or FileAccess.file_exists(path):
		return _sheet(path)
	return null
