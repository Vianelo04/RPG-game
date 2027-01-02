extends Node

const MANIFEST_PATH := "res://assets/manifest.json"
const HD_DIR := "res://assets/portraits_hd"
const CG_DIR := "res://assets/cg"
const DIRS := ["down", "left", "right", "up"]
const POSES := ["idle", "attack", "cast", "hurt", "dead", "guard", "victory"]
const FALLBACK_CHAR := "aldeao"
const FALLBACK_BATTLER := "limo_tutorial"
const BATTLE128_DIR := "res://assets/battle128"
const MAP_BATTLER_ALIAS := {
	"chefe_contrabando": "mao_torta", "capitao_varrick": "varrick", "caelum_arauto": "caelum_herald",
	"lyra_corrompida": "lyra_ash", "cavaleiro_aldren": "cavaleiro_aldren", "kael_rival": "kael",
	"bandido_trilha": "orlo", "mao_torta": "mao_torta", "caelum": "caelum", "soldado_rubro": "guarda", "besteiro_rubro": "ruy",
}
const MAP_BATTLER_FOOT := 124
const ENEMY_ART := {
	"eco_lobo_alfa": "lobo_alfa", "eco_golem": "golem_cristal", "sombra_devorador": "devorador_auroras",
	"capitao_varrick": "varrick", "eco_varrick": "varrick", "chefe_contrabando": "mao_torta", "mao_torta": "mao_torta",
	"caelum": "caelum", "eco_caelum": "caelum", "caelum_arauto": "caelum_herald", "lyra_corrompida": "lyra_ash", "eco_lyra": "lyra_ash",
}
const ENEMY_TINT := {
	"eco_lobo_alfa": "eco", "eco_golem": "eco", "sombra_devorador": "sombra",
	"eco_varrick": "eco", "eco_caelum": "eco", "eco_lyra": "eco",
}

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


const WALK64_DIR := "res://assets/walk64"
const WALK128_DIR := "res://assets/walk128"
const PASSO128_DIR := "res://assets/passo128"

var _walk_info: Dictionary = {}


func has_walk(char_id: String) -> bool:
	return _walk128_path(char_id) != "" or _walk64_path(char_id) != "" or _m("walk").get("files", {}).has(char_id)


func _walk128_path(char_id: String) -> String:
	for base in [PASSO128_DIR, WALK128_DIR]:
		var p := "%s/%s.png" % [base, char_id]
		if ResourceLoader.exists(p) or FileAccess.file_exists(p):
			return p
	var files: Dictionary = _m("walk128").get("files", {})
	return str(files.get(char_id, ""))


func _walk64_path(char_id: String) -> String:
	var p := "%s/%s.png" % [WALK64_DIR, char_id]
	if ResourceLoader.exists(p) or FileAccess.file_exists(p):
		return p
	var files: Dictionary = _m("walk64").get("files", {})
	return str(files.get(char_id, ""))


func _num(d: Dictionary, keys: Array, def: int) -> int:
	for k in keys:
		var v = d.get(k)
		if v is float or v is int:
			return int(v)
		if v is String and str(v).is_valid_int():
			return int(v)
	return def


func _walk_meta(png: String, big: bool) -> Dictionary:
	var meta: Dictionary = {}
	var jp := png.get_basename() + ".json"
	if FileAccess.file_exists(jp):
		var parsed = JSON.parse_string(FileAccess.get_file_as_string(jp))
		if parsed is Dictionary:
			meta = parsed
	var base: Dictionary = _m("walk128") if big else _m("walk64")
	var fw := 128 if big else 64
	var fh := fw
	for key in ["frame", "frame_size", "frameSize", "size", "tile_size"]:
		var v = meta.get(key)
		if v is Array and (v as Array).size() >= 2:
			fw = int(v[0])
			fh = int(v[1])
		elif v is Dictionary:
			fw = _num(v, ["w", "width", "x"], fw)
			fh = _num(v, ["h", "height", "y"], fh)
		elif v is float or v is int:
			fw = int(v)
			fh = int(v)
	fw = _num(meta, ["frame_w", "frame_width", "frameWidth", "fw", "width_per_frame"], fw)
	fh = _num(meta, ["frame_h", "frame_height", "frameHeight", "fh", "height_per_frame"], fh)
	var n := _num(meta, ["walk_frames", "frames_per_row", "frame_count", "frameCount", "frames", "count"], int(base.get("walk_frames", 8)))
	var rows: Array = []
	for key in ["rows", "row_order", "rowOrder", "directions", "dirs", "order"]:
		var r = meta.get(key)
		if r is Array and not (r as Array).is_empty():
			for e in r:
				if e is Dictionary:
					rows.append(str(e.get("dir", e.get("direction", e.get("name", "")))).to_lower())
				else:
					rows.append(str(e).to_lower())
			break
		if r is Dictionary and not (r as Dictionary).is_empty():
			var tmp := {}
			for k in r:
				tmp[int(r[k])] = str(k).to_lower()
			var ks := tmp.keys()
			ks.sort()
			for k in ks:
				rows.append(tmp[k])
			break
	if rows.is_empty():
		rows = DIRS.duplicate()
	var idle := _num(meta, ["idle_col", "idle_column", "idleCol", "idle_frame", "idle"], -1)
	var first := _num(meta, ["walk_col", "walk_start", "first_walk_col", "walkStart"], -1)
	var fps := float(meta.get("fps", base.get("fps", 10)))
	var anchor := _num(meta, ["foot_y", "anchor_y", "baseline", "feet_y"], -1)
	var sc := float(meta.get("scale", 64.0 / float(maxi(fw, 1))))
	return {"fw": fw, "fh": fh, "n": n, "rows": rows, "idle": idle, "first": first, "fps": fps, "anchor": anchor, "scale": sc}


func _scan_rows(img: Image, rect: Rect2i) -> Vector2i:
	var top := -1
	var bottom := -1
	for y in range(rect.position.y, rect.end.y):
		for x in range(rect.position.x, rect.end.x):
			if img.get_pixel(x, y).a > 0.5:
				if top < 0:
					top = y - rect.position.y
				bottom = y - rect.position.y
				break
	return Vector2i(top, bottom)


func walk_info(char_id: String) -> Dictionary:
	walk(char_id)
	return _walk_info.get(char_id, {"size": Vector2(24, 32), "foot": 31, "top": 4, "hd": false, "scale": 1.0})


func walk(char_id: String) -> SpriteFrames:
	var key := "walk|" + char_id
	if _frames.has(key):
		return _frames[key]
	var p64 := _walk128_path(char_id)
	var big := p64 != ""
	if p64 == "":
		p64 = _walk64_path(char_id)
	if p64 == "" and not _m("walk").get("files", {}).has(char_id):
		p64 = _walk128_path(FALLBACK_CHAR)
		big = p64 != ""
		if p64 == "":
			p64 = _walk64_path(FALLBACK_CHAR)
	if p64 != "":
		var sf64 := _walk64(char_id, p64, big)
		if sf64 != null:
			_frames[key] = sf64
			return sf64
	var sf := walk_small(char_id)
	_walk_info[char_id] = {"size": Vector2(24, 32), "foot": 31, "top": 4, "hd": false, "scale": 1.0}
	_frames[key] = sf
	return sf


func _walk64(char_id: String, path: String, big: bool = false) -> SpriteFrames:
	var tex := _sheet(path)
	if tex == null:
		return null
	var m := _walk_meta(path, big)
	var fw: int = m["fw"]
	var fh: int = m["fh"]
	var cols := maxi(1, tex.get_width() / fw)
	var n: int = mini(m["n"], cols)
	var idle: int = m["idle"]
	var first: int = m["first"]
	if first < 0:
		first = 1 if (idle == 0 or (idle < 0 and cols > n)) else 0
	if idle < 0:
		idle = 0
	n = mini(n, cols - first)
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	var rows: Array = m["rows"]
	for dd in DIRS:
		var d: String = dd
		var r := rows.find(d)
		if r < 0:
			r = DIRS.find(d)
		var wa := "walk_" + d
		var ia := "idle_" + d
		sf.add_animation(wa)
		sf.set_animation_loop(wa, true)
		sf.set_animation_speed(wa, float(m["fps"]))
		sf.add_animation(ia)
		sf.set_animation_loop(ia, true)
		sf.set_animation_speed(ia, 1.0)
		var it := _region(path, Rect2i(idle * fw, r * fh, fw, fh))
		if it != null:
			sf.add_frame(ia, it)
		for f in n:
			var t := _region(path, Rect2i((first + f) * fw, r * fh, fw, fh))
			if t != null:
				sf.add_frame(wa, t)
	var foot := fh - 3
	var top := 4
	var img := tex.get_image()
	if img != null:
		if img.is_compressed():
			img.decompress()
		var down_row := maxi(0, rows.find("down"))
		var tb := _scan_rows(img, Rect2i(idle * fw, down_row * fh, fw, fh))
		if tb.y >= 0:
			foot = tb.y
			top = tb.x
	if int(m["anchor"]) >= 0:
		foot = int(m["anchor"])
	_walk_info[char_id] = {"size": Vector2(fw, fh), "foot": foot, "top": top, "hd": true, "scale": float(m["scale"])}
	return sf


func walk_small(char_id: String) -> SpriteFrames:
	var key := "walk_small|" + char_id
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


func walk_frame_small(char_id: String, dir: String = "down", frame: int = -1) -> Texture2D:
	var sf := walk_small(char_id)
	var anim := ("idle_" if frame < 0 else "walk_") + dir
	if not sf.has_animation(anim) or sf.get_frame_count(anim) == 0:
		return null
	return sf.get_frame_texture(anim, maxi(frame, 0) % sf.get_frame_count(anim))


func battler_size(id: String) -> Vector2i:
	var files: Dictionary = _m("battler").get("files", {})
	var e: Dictionary = files.get(id, files.get(FALLBACK_BATTLER, {}))
	var fr: Array = e.get("frame", [48, 48])
	return Vector2i(int(fr[0]), int(fr[1]))


func battler_px(id: String) -> bool:
	var files: Dictionary = _m("battler").get("files", {})
	return bool(files.get(id, {}).get("px", false))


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


func enemy_art(id: String) -> String:
	var a := str(ENEMY_ART.get(id, id))
	return a if has_battle_pose(a, "parado") else ""


func map_face(wid: String) -> Texture2D:
	var a := enemy_art(wid)
	if a == "":
		return walk_frame(wid, "down")
	var sf := map_battler(wid, false)
	return sf.get_frame_texture("idle", 0)


func map_battler_id(id: String, ally: bool) -> String:
	if not ally and enemy_art(id) != "":
		return id
	var wid := id if ally else str(MAP_BATTLER_ALIAS.get(id, ""))
	if wid == "" or _walk128_path(wid) == "":
		return ""
	return wid


func has_battle_pose(walk_id: String, p: String) -> bool:
	var path := "%s/%s/%s.png" % [BATTLE128_DIR, walk_id, p]
	return ResourceLoader.exists(path) or FileAccess.file_exists(path)


func _img_of(tex: Texture2D) -> Image:
	if tex == null:
		return null
	var img := tex.get_image()
	if img == null or img.is_empty():
		return null
	if img.is_compressed():
		img.decompress()
	img.convert(Image.FORMAT_RGBA8)
	return img


func _breath(img: Image) -> Image:
	var used := img.get_used_rect()
	var out := img.duplicate() as Image
	if used.size.y < 8:
		return out
	var waist := used.position.y + int(used.size.y * 0.52)
	var top := used.position.y
	var part := img.get_region(Rect2i(0, top, img.get_width(), waist - top))
	out.fill_rect(Rect2i(0, top, img.get_width(), 1), Color(0, 0, 0, 0))
	out.blit_rect(part, Rect2i(Vector2i.ZERO, part.get_size()), Vector2i(0, top + 1))
	return out


const POSE_NAMES := {
	"guarda": ["guarda", "guard"], "golpe": ["golpe"], "cast": ["cast"],
	"c1": ["corte1", "golpe_1", "corte_1"], "c2": ["corte2", "golpe_2", "corte_2"], "c3": ["corte3", "golpe_3", "corte_3"],
	"m1": ["magia1", "cast_1", "magia_1"], "m2": ["magia2", "cast_2", "magia_2"], "m3": ["magia3", "cast_3", "magia_3"],
	"dano": ["dano", "hurt"], "derrota": ["derrota", "ko"], "vitoria": ["vitoria", "victory"],
	"salto": ["salto", "jump"], "giro": ["giro", "spin"], "p1": ["parado_1", "parado1"], "p2": ["parado_2", "parado2"],
	"parado": ["parado"], "ataque": ["ataque"],
}


func _pose_meta(walk_id: String) -> Dictionary:
	var out := {"facing": "right", "facing_of": {}, "foot_x": 64, "foot_of": {}, "seq": {}, "foot_y": MAP_BATTLER_FOOT - 1, "float": 0}
	var pj := "%s/%s/poses.json" % [BATTLE128_DIR, walk_id]
	if not FileAccess.file_exists(pj):
		return out
	var d = JSON.parse_string(FileAccess.get_file_as_string(pj))
	if not (d is Dictionary):
		return out
	var fc = d.get("facing")
	if fc is String:
		out["facing"] = fc
	elif fc is Dictionary:
		out["facing_of"] = (fc as Dictionary).duplicate()
	var fx = d.get("foot_x")
	if fx is float or fx is int:
		out["foot_x"] = int(fx)
	elif fx is Dictionary:
		out["foot_of"] = (fx as Dictionary).duplicate()
	var ps = d.get("poses")
	if ps is Dictionary:
		for k in ps:
			if ps[k] is Dictionary:
				if ps[k].has("foot_x"):
					out["foot_of"][k] = int(ps[k]["foot_x"])
				if ps[k].has("facing"):
					out["facing_of"][k] = str(ps[k]["facing"])
	if d.get("sequences") is Dictionary:
		out["seq"] = d["sequences"]
	if d.get("foot_y") is float or d.get("foot_y") is int:
		out["foot_y"] = int(d["foot_y"])
	if d.get("float") is float or d.get("float") is int:
		out["float"] = int(d["float"])
	if d.get("victory") is String:
		out["victory"] = str(d["victory"])
	if d.get("walk") is String:
		out["walk"] = str(d["walk"])
	if d.get("lunge") is float or d.get("lunge") is int:
		out["lunge"] = float(d["lunge"])
	if d.get("weapon") is Dictionary:
		out["weapon"] = d["weapon"]
	return out


func weapon_poses(walk_id: String) -> Dictionary:
	var w = _pose_meta(walk_id).get("weapon", {})
	return w if w is Dictionary else {}


var _weapon_db: Dictionary = {}


func _weapon_data() -> Dictionary:
	if _weapon_db.is_empty():
		var path := "res://data/weapon_art.json"
		var d = JSON.parse_string(FileAccess.get_file_as_string(path)) if FileAccess.file_exists(path) else null
		_weapon_db = d if d is Dictionary else {"textures": {}, "items": {}}
	return _weapon_db


func weapon_art(item_id: String, hero: String = "") -> Dictionary:
	var db := _weapon_data()
	var items: Dictionary = db.get("items", {})
	var id := item_id
	if not items.has(id):
		var it = Db.items.get(id, {})
		if it is Dictionary and it.has("upgradeOf"):
			id = str(it["upgradeOf"])
	if not items.has(id):
		var rx := RegEx.create_from_string("_up\\d+$")
		id = rx.sub(id, "")
	if not items.has(id):
		return {}
	var e: Dictionary = (items[id] as Dictionary).duplicate(true)
	var hs = e.get("heroes", [])
	if hero != "" and hs is Array and not hs.is_empty() and not hs.has(hero):
		return {}
	var texs: Dictionary = db.get("textures", {})
	for k in ["tex", "wings"]:
		if not e.has(k):
			continue
		var t: Dictionary = texs.get(str(e[k]), {})
		var tex := _sheet(str(t.get("file", ""))) if t.has("file") else null
		if tex == null:
			if k == "tex":
				return {}
			e.erase(k)
			continue
		e[k] = {"texture": tex, "guard": t.get("guard", [0, 0]), "ppu": float(t.get("ppu", 4)), "ink": t.get("ink", [38, 18, 40])}
	e["id"] = id
	return e


func _pose_key(fname: String) -> String:
	for k in POSE_NAMES:
		if (POSE_NAMES[k] as Array).has(fname):
			return k
	return ""


func _pose_file(walk_id: String, key: String) -> String:
	for n in POSE_NAMES.get(key, [key]):
		if has_battle_pose(walk_id, str(n)):
			return str(n)
	return ""


func _pose_frame(img: Image, foot_x: int, w: int, flip: bool, h: int = MAP_BATTLER_FOOT, pad: int = 0) -> Image:
	var src := img.get_region(Rect2i(0, 0, img.get_width(), mini(h, img.get_height())))
	var out := Image.create(w, h + pad, false, Image.FORMAT_RGBA8)
	out.blit_rect(src, Rect2i(Vector2i.ZERO, src.get_size()), Vector2i(w / 2 - foot_x, 0))
	if flip:
		out.flip_x()
	return out


func map_battler(walk_id: String, ally: bool, bare: bool = false) -> SpriteFrames:
	var key := "mapb|%s|%s%s" % [walk_id, "a" if ally else "e", "|b" if bare else ""]
	if _frames.has(key):
		return _frames[key]
	var art := walk_id
	var solo := false
	if not ally and enemy_art(walk_id) != "":
		art = enemy_art(walk_id)
		solo = true
	var side := "left" if ally else "right"
	var tex_of := func(im: Image) -> Texture2D:
		return ImageTexture.create_from_image(im)
	var meta := _pose_meta(art)
	var raw := {}
	var feet := {}
	var names := {}
	var mirrored := {}
	var bare_dir := str(meta.get("weapon", {}).get("bare", "")) if bare else ""
	var w := 128
	for k in POSE_NAMES:
		var fname := _pose_file(art, k)
		if fname == "":
			continue
		var ppath := "%s/%s/%s.png" % [BATTLE128_DIR, art, fname]
		if bare_dir != "":
			var bp := "%s/%s/%s/%s.png" % [BATTLE128_DIR, art, bare_dir, fname]
			if ResourceLoader.exists(bp) or FileAccess.file_exists(bp):
				ppath = bp
		var pi := _img_of(_sheet(ppath))
		if pi == null:
			continue
		if ENEMY_TINT.has(walk_id) and not ally:
			_tint(pi, str(ENEMY_TINT[walk_id]))
		var fx := int(meta["foot_of"].get(fname, meta["foot_x"]))
		var faces_left := str(meta["facing_of"].get(fname, meta["facing"])) == "left"
		mirrored[k] = ally != faces_left
		if ally != faces_left:
			fx = pi.get_width() - 1 - fx
			pi.flip_x()
		raw[k] = pi
		feet[k] = fx
		names[k] = fname
		w = maxi(w, 2 * maxi(fx, pi.get_width() - fx))
	w += w % 2
	if solo:
		var lg := clampf(float(meta.get("lunge", 0.0)), 0.0, 2.0)
		if lg > 0.0:
			w += 2 * ceili(12.0 * lg)
		var sfs := _solo_battler(raw, feet, w, int(meta["foot_y"]) + 1, maxi(0, int(meta["float"])), lg)
		_frames[key] = sfs
		return sfs
	var wf := walk(str(meta.get("walk", walk_id)))
	var h := maxi(MAP_BATTLER_FOOT, int(meta["foot_y"]) + 1)
	var norm := func(im: Image, fx: int) -> Image:
		if h == MAP_BATTLER_FOOT:
			return _pose_frame(im, fx, w, false)
		if im.get_height() >= h:
			return _pose_frame(im, fx, w, false, h)
		var small := _pose_frame(im, fx, w, false)
		var tall := Image.create(w, h, false, Image.FORMAT_RGBA8)
		tall.blit_rect(small, Rect2i(Vector2i.ZERO, small.get_size()), Vector2i(0, h - small.get_height()))
		return tall
	var idle_img: Image = norm.call(_img_of(wf.get_frame_texture("idle_" + side, 0)), 64)
	var walk_imgs: Array = []
	for i in wf.get_frame_count("walk_" + side):
		walk_imgs.append(norm.call(_img_of(wf.get_frame_texture("walk_" + side, i)), 64))
	if walk_imgs.is_empty():
		walk_imgs.append(idle_img)
	var front_img: Image = norm.call(_img_of(wf.get_frame_texture("idle_down", 0)), 64)
	var poses := {}
	for k in raw:
		poses[k] = norm.call(raw[k], int(feet[k]))
	var tag := func(tex: Texture2D, k: String, breath: bool) -> Texture2D:
		tex.set_meta("pose", str(names.get(k, "")))
		tex.set_meta("ox", w / 2 - int(feet.get(k, 64)))
		tex.set_meta("mir", bool(mirrored.get(k, false)))
		tex.set_meta("breath", breath)
		if breath and poses.has(k):
			var used: Rect2i = (poses[k] as Image).get_used_rect()
			tex.set_meta("waist", used.position.y + int(used.size.y * 0.52))
		return tex
	var pt := {}
	for k in poses:
		pt[k] = tag.call(tex_of.call(poses[k]), k, false)
	var stride: Image = walk_imgs[0]
	var best := 0
	for im in walk_imgs:
		var uw: int = (im as Image).get_used_rect().size.x
		if uw > best:
			best = uw
			stride = im
	var idle_t: Texture2D = tex_of.call(idle_img)
	var stride_t: Texture2D = tex_of.call(stride)
	var guard_t: Texture2D = pt.get("guarda", idle_t)
	var golpe_t: Texture2D = pt.get("golpe", null)
	var cast_t: Texture2D = pt.get("cast", guard_t)
	var full := pt.has("c1") and pt.has("golpe")
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	var down_path := "%s/%s/caido.png" % [BATTLE128_DIR, art]
	if ally and ResourceLoader.exists(down_path):
		sf.add_animation("fallen")
		sf.add_frame("fallen", tex_of.call(norm.call(_img_of(_sheet(down_path)), 64)))
	var lean := {}
	var add := func(anim: String, texs: Array, fps: float, loop: bool, leans: Array, durs: Array = []) -> void:
		sf.add_animation(anim)
		sf.set_animation_speed(anim, fps)
		sf.set_animation_loop(anim, loop)
		for i in texs.size():
			sf.add_frame(anim, texs[i], float(durs[i]) if i < durs.size() else 1.0)
		var ls: Array = leans.duplicate()
		while ls.size() < texs.size():
			ls.append(0.0)
		lean[anim] = ls
	var seq_of := func(names: Array, keys: Array) -> Array:
		var out: Array = []
		for n in names:
			for k in POSE_NAMES:
				if (POSE_NAMES[k] as Array).has(str(n)) and pt.has(k):
					out.append(pt[k])
					break
		if out.is_empty():
			for k in keys:
				if pt.has(k):
					out.append(pt[k])
		return out
	if pt.has("p1"):
		add.call("idle", [pt["p1"], pt.get("p2", tex_of.call(_breath(poses["p1"])))], 1.7, true, [])
	elif full and pt.has("guarda"):
		add.call("idle", [guard_t, tag.call(tex_of.call(_breath(poses["guarda"])), "guarda", true)], 1.7, true, [])
	else:
		add.call("idle", [idle_t, tex_of.call(_breath(idle_img))], 1.7, true, [0.0, 0.0])
	var wt: Array = []
	for im in walk_imgs:
		wt.append(tex_of.call(im))
	add.call("walk", wt, 12.0, true, [])
	var sq: Dictionary = meta["seq"]
	if full:
		var atk: Array = seq_of.call(sq.get("ataque", sq.get("attack", [])), ["guarda", "c1", "c2", "golpe", "c3"])
		add.call("attack", atk, 12.0, false, [])
	elif golpe_t != null:
		add.call("attack", [guard_t, golpe_t, golpe_t, golpe_t, guard_t], 12.0, false, [0.0, 0.0, 0.0, 0.0, 0.0])
	else:
		add.call("attack", [idle_t, stride_t, stride_t, stride_t, idle_t], 12.0, false, [-0.12, 0.22, 0.26, 0.14, 0.04])
	if pt.has("m1"):
		var mg: Array = seq_of.call(sq.get("magia", sq.get("magic", sq.get("cast", []))), ["guarda", "m1", "m2", "m3"])
		add.call("cast", mg, 10.0, false, [], [1.6, 1.4, 1.0, 1.0])
	else:
		var cast_lean := 0.0 if pt.has("cast") or pt.has("guarda") else -0.1
		add.call("cast", [cast_t, cast_t], 4.0, true, [cast_lean, cast_lean])
	add.call("hurt", [pt.get("dano", idle_t)], 1.0, false, [0.0 if pt.has("dano") else -0.28])
	add.call("dead", [pt.get("derrota", idle_t)], 1.0, false, [0.0])
	add.call("guard", [guard_t], 1.0, false, [0.0 if pt.has("guarda") else -0.08])
	var vjump := false
	var vk := _pose_key(str(meta.get("victory", "")))
	if vk == "" or not pt.has(vk):
		vk = "guarda"
	if pt.has("vitoria"):
		add.call("victory", [pt["vitoria"], tag.call(tex_of.call(_breath(poses["vitoria"])), "vitoria", true)], 2.0, true, [])
	elif full and pt.has(vk):
		add.call("victory", [pt[vk], tag.call(tex_of.call(_breath(poses[vk])), vk, true)], 2.0, true, [])
		vjump = true
	else:
		add.call("victory", [tex_of.call(front_img), tex_of.call(_breath(front_img))], 2.0, true, [0.0, 0.0])
	var dash := false
	if full and pt.has("c1"):
		add.call("dash", [pt["c1"]], 1.0, false, [])
		add.call("retreat", [guard_t], 1.0, false, [])
		dash = true
	for sk in sq:
		if str(sk) in ["ataque", "attack", "magia", "magic", "cast"] or sf.has_animation(str(sk)):
			continue
		var xs: Array = seq_of.call(sq[sk] if sq[sk] is Array else [], [])
		if not xs.is_empty():
			add.call(str(sk), xs, 12.0, false, [])
	if pt.has("salto"):
		add.call("jump", [pt["salto"]], 1.0, false, [])
	if pt.has("giro"):
		add.call("spin", [pt["giro"]], 1.0, false, [])
	sf.set_meta("lean", lean)
	sf.set_meta("golpe", golpe_t != null)
	sf.set_meta("fw", w)
	sf.set_meta("fh", h)
	sf.set_meta("dano", pt.has("dano"))
	sf.set_meta("derrota", pt.has("derrota"))
	sf.set_meta("full", full)
	sf.set_meta("dash", dash)
	sf.set_meta("vjump", vjump)
	_frames[key] = sf
	return sf


func _tint(img: Image, mode: String) -> void:
	for y in img.get_height():
		for x in img.get_width():
			var c := img.get_pixel(x, y)
			if c.a <= 0.0:
				continue
			if mode == "eco":
				var l := c.get_luminance()
				var g := Color(0.5, 0.97, 0.9) * (0.28 + l * 1.15)
				c = Color(lerpf(c.r, g.r, 0.7), lerpf(c.g, g.g, 0.7), lerpf(c.b, g.b, 0.7), c.a * 0.84)
			else:
				var hv := 0.74 + 0.06 * sin(c.h * TAU)
				c = Color.from_hsv(hv, clampf(c.s * 0.7 + 0.18, 0.0, 1.0), clampf(c.v * 0.92 + 0.1, 0.0, 1.0), c.a)
			img.set_pixel(x, y, c)


func _solo_battler(raw: Dictionary, feet: Dictionary, w: int, h: int, flt: int, lg: float = 0.0) -> SpriteFrames:
	var norm := func(k: String, sh: int = 0) -> Image:
		return _pose_frame(raw[k], int(feet[k]) - sh, w, false, h, flt)
	var tex_of := func(im: Image) -> Texture2D:
		return ImageTexture.create_from_image(im)
	var pk := "parado" if raw.has("parado") else str(raw.keys()[0])
	var p_img: Image = norm.call(pk)
	var p_t: Texture2D = tex_of.call(p_img)
	var b_t: Texture2D = tex_of.call(_breath(p_img))
	var has_a := raw.has("ataque")
	var a_t: Texture2D = tex_of.call(norm.call("ataque")) if has_a else p_t
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	var lean := {}
	var add := func(anim: String, texs: Array, fps: float, loop: bool, leans: Array) -> void:
		sf.add_animation(anim)
		sf.set_animation_speed(anim, fps)
		sf.set_animation_loop(anim, loop)
		for t in texs:
			sf.add_frame(anim, t)
		var ls: Array = leans.duplicate()
		while ls.size() < texs.size():
			ls.append(0.0)
		lean[anim] = ls
	add.call("idle", [p_t, b_t], 1.7, true, [])
	add.call("walk", [p_t, b_t], 7.0, true, [0.04, 0.04])
	if has_a and lg > 0.0:
		var back_t: Texture2D = tex_of.call(norm.call(pk, -roundi(5.0 * lg)))
		var a1: Texture2D = tex_of.call(norm.call("ataque", roundi(8.0 * lg)))
		var a2: Texture2D = tex_of.call(norm.call("ataque", roundi(12.0 * lg)))
		var a3: Texture2D = tex_of.call(norm.call("ataque", roundi(5.0 * lg)))
		add.call("attack", [back_t, a1, a2, a3, p_t], 12.0, false, [-0.12 - 0.14 * lg, 0.08 + 0.16 * lg, 0.1 + 0.2 * lg, 0.04 + 0.08 * lg, 0.0])
		add.call("cast", [a_t, a_t], 4.0, true, [-0.04, -0.04])
	elif has_a:
		add.call("attack", [p_t, a_t, a_t, a_t, p_t], 12.0, false, [-0.12, 0.08, 0.1, 0.04, 0.0])
		add.call("cast", [a_t, a_t], 4.0, true, [-0.04, -0.04])
	else:
		add.call("attack", [p_t, p_t, p_t, p_t, p_t], 12.0, false, [-0.14, 0.2, 0.24, 0.12, 0.03])
		add.call("cast", [p_t, b_t], 4.0, true, [-0.08, -0.08])
	add.call("hurt", [p_t], 1.0, false, [-0.28])
	add.call("dead", [p_t], 1.0, false, [0.0])
	add.call("guard", [p_t], 1.0, false, [-0.08])
	add.call("victory", [p_t, b_t], 2.0, true, [])
	sf.set_meta("lean", lean)
	sf.set_meta("golpe", has_a)
	sf.set_meta("fw", w)
	sf.set_meta("fh", h + flt)
	sf.set_meta("dano", false)
	sf.set_meta("derrota", false)
	sf.set_meta("full", false)
	sf.set_meta("solo", true)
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


func skin(char_id: String) -> String:
	if Game.state.is_empty() or char_id != str(Game.state.get("hero", "aren")):
		return char_id
	var o := str(Game.state.get("outfit", ""))
	return o if o != "" and _walk128_path(o) != "" else char_id


func has_hd_portrait(char_id: String) -> bool:
	return _hd_portrait(char_id, "neutral") != null


func has_hd_expression(char_id: String, expr: String) -> bool:
	return has_hd_portrait(char_id) and (_hd_portrait(char_id, expr) != null or _hd_portrait(char_id, str(HD_ALIAS.get(expr, expr))) != null)


const HD_ALIAS := {"happy": "joy", "smirk": "joy", "angry": "anger", "hurt": "pain", "determined": "neutral", "scared": "fear", "worried": "fear", "shock": "surprised", "laugh": "joy", "disgust": "anger", "crying": "sad", "embarrassed": "joy"}
const PX_ALIAS := {"joy": "happy", "anger": "angry", "pain": "hurt", "scared": "fear", "worried": "fear", "shock": "surprised", "laugh": "happy", "disgust": "angry", "crying": "sad", "embarrassed": "smirk"}


func portrait(char_id: String, expr: String = "neutral", blink: bool = false) -> Texture2D:
	var p := _m("portrait")
	var worn := skin(char_id)
	if worn != char_id and _hd_portrait(worn, "neutral") != null:
		char_id = worn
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
	return _m(_tsect()).get("names", {}).keys()


const ART_FALLBACK := {"valley": "grass", "coast": "grass", "north": "grass", "garden": "forest", "grotto": "cave", "quarry": "cave", "sanctuary": "ruins", "windtower": "ruins", "aurora": "ruins", "abyss": "void", "tavern": "interior", "forge": "interior", "academy": "interior"}


func tile_for_char(ch: String) -> String:
	return str(_m("tiles").get("legend", {}).get(ch, "grass"))


func is_solid(name: String) -> bool:
	return (_m("tiles").get("solid", []) as Array).has(name)


func _tsect() -> String:
	return "tiles64" if not (_m("tiles64").get("sets", {}) as Dictionary).is_empty() else "tiles"


func tile_frames(name: String) -> int:
	var info: Dictionary = _m(_tsect()).get("names", {}).get(name, {})
	return int(info.get("frames", 1))


func tile_size() -> int:
	return int(_m(_tsect()).get("size", 16))


func has_tiles64(tileset: String) -> bool:
	return (_m("tiles64").get("sets", {}) as Dictionary).has(tileset)


func tile_px(_tileset: String = "") -> int:
	return tile_size()


func _tile_from(sect: String, tileset: String, name: String, frame: int, variant: int) -> Texture2D:
	var t := _m(sect)
	var sets: Dictionary = t.get("sets", {})
	if sets.is_empty():
		return null
	var ts := tileset if sets.has(tileset) else str(ART_FALLBACK.get(tileset, "grass"))
	if not sets.has(ts):
		ts = str(sets.keys()[0])
	var names: Dictionary = t.get("names", {})
	var n := name if names.has(name) else "grass"
	var info: Dictionary = names.get(n, {"row": 0, "frames": 1})
	var frames := maxi(1, int(info.get("frames", 1)))
	var col := posmod(frame, frames)
	var vars := int(info.get("variants", 1))
	if vars > 1 and variant >= 0:
		col = posmod(variant, vars)
	var s := int(t.get("size", 16))
	return _region(sets.get(ts, ""), Rect2i(col * s, int(info.get("row", 0)) * s, s, s))


func tile(tileset: String, name: String, frame: int = 0) -> Texture2D:
	return _tile_from(_tsect(), tileset, name, frame, -1)


func tile_variant(tileset: String, name: String, variant: int) -> Texture2D:
	return _tile_from(_tsect(), tileset, name, 0, variant)


func tile_variants(name: String) -> int:
	var info: Dictionary = _m(_tsect()).get("names", {}).get(name, {})
	return maxi(1, int(info.get("variants", 1)))


func has_tile(name: String, _tileset: String = "") -> bool:
	return _m(_tsect()).get("names", {}).has(name)


func tile_small(tileset: String, name: String, frame: int = 0) -> Texture2D:
	var t := _tile_from("tiles16", tileset, name, frame, -1)
	return t if t != null else tile(tileset, name, frame)


func _tall_sect() -> Dictionary:
	var t := _m("tall64")
	return t if not (t.get("files", {}) as Dictionary).is_empty() else _m("tall")


func tall_variants(name: String) -> int:
	return maxi(1, int((_tall_sect().get("variants", {}) as Dictionary).get(name, 1)))


func tall_frames(name: String) -> int:
	return maxi(1, int((_tall_sect().get("frames", {}) as Dictionary).get(name, 1)))


func tall_fps() -> float:
	return float(_tall_sect().get("fps", 5))


func tile_tall(tileset: String, name: String, variant: int = 0, frame: int = 0) -> Texture2D:
	var t := _tall_sect()
	var files: Dictionary = t.get("files", {})
	var ts := tileset if files.has(tileset) else str(ART_FALLBACK.get(tileset, "grass"))
	if not files.has(ts):
		ts = "grass"
	var names: Array = t.get("names", [])
	var i := names.find(name)
	if i < 0:
		return null
	var nf := tall_frames(name)
	var row := posmod(variant, tall_variants(name)) * nf + posmod(frame, nf)
	var size: Array = t.get("size", [16, 32])
	return _region(files.get(ts, ""), Rect2i(i * int(size[0]), row * int(size[1]), int(size[0]), int(size[1])))


func icon(name: String) -> Texture2D:
	if name == "waystone":
		return load("res://assets/terr/fx/pedra_icone.png")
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
