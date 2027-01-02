class_name Illus
extends RefCounted

const MANIFEST := "res://assets/illus/manifest.json"

static var _man: Dictionary = {}
static var _tex: Dictionary = {}


static func manifest() -> Dictionary:
	if _man.is_empty():
		var d = Db.read_json(MANIFEST) if FileAccess.file_exists(MANIFEST) else {}
		_man = d if d is Dictionary else {}
		if _man.is_empty():
			_man = {"size": 64}
	return _man


static func _load(path: String) -> Texture2D:
	if path == "":
		return null
	if _tex.has(path):
		return _tex[path]
	var t: Texture2D = null
	if ResourceLoader.exists(path):
		t = load(path) as Texture2D
	if t == null and FileAccess.file_exists(path):
		var img := Image.load_from_file(path)
		if img != null and not img.is_empty():
			t = ImageTexture.create_from_image(img)
	_tex[path] = t
	return t


static func _pick(group: String, id: String) -> String:
	var g = manifest().get(group, {})
	if g is Dictionary and g.has(id):
		return str(g[id])
	return ""


static func skill(id: String, anim: String = "") -> Texture2D:
	var p := _pick("skills", id)
	if p == "":
		var a := anim
		if a == "":
			var sk: Dictionary = Db.skills.get(id, {})
			a = str(sk.get("anim", "slash"))
		p = _pick("tpl_skill", a)
		if p == "":
			p = _pick("tpl_skill", "slash")
	return _load(p)


static func item(id: String) -> Texture2D:
	var art := str(Db.items.get(id, {}).get("upgradeOf", id))
	var p := _pick("items", art)
	if p == "" and ResourceLoader.exists("res://assets/illus/item_%s.png" % art):
		p = "res://assets/illus/item_%s.png" % art
	if p == "":
		var it: Dictionary = Db.items.get(id, {})
		var ic := str(it.get("icon", "potion"))
		if it.get("wtype") is String:
			ic = str(it["wtype"])
		p = _pick("tpl_item", ic)
		if p == "":
			p = _pick("tpl_item", "potion")
	return _load(p)


static func combo(id: String) -> Texture2D:
	var p := _pick("combos", id)
	if p == "":
		return cmd("fulgor")
	return _load(p)


static func cmd(kind: String) -> Texture2D:
	var p := _pick("cmds", kind)
	if p == "":
		p = _pick("cmds", "attack_sword")
	return _load(p)


static func attack_for(u: Dictionary) -> Texture2D:
	var w := str(u.get("wtype", ""))
	var k := "attack_sword"
	match w:
		"bow":
			k = "attack_bow"
		"dagger":
			k = "attack_dagger"
		"axe":
			k = "attack_axe"
		"staff":
			k = "attack_staff"
		"shield":
			k = "attack_hammer"
	return cmd(k)


static func for_info(info: Dictionary) -> Texture2D:
	if info.get("combo", false):
		return combo(str(info.get("id", "")))
	if info.get("basic", false):
		return cmd("attack_sword")
	return skill(str(info.get("id", "")), str(info.get("anim", "")))
