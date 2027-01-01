extends Node

signal language_changed

const LANGS := [
	{"code": "pt", "name": "Português"},
	{"code": "en", "name": "English"},
	{"code": "it", "name": "Italiano"},
	{"code": "es", "name": "Español"},
	{"code": "ja", "name": "日本語"},
]

var lang := "pt"
var strings: Dictionary = {}


func _enter_tree() -> void:
	if strings.is_empty():
		reload()


func reload() -> void:
	strings.clear()
	for l in LANGS:
		var code: String = l["code"]
		var d = Db.read_json("res://data/lang/%s.json" % code)
		var merged: Dictionary = d if d is Dictionary else {}
		var dir := DirAccess.open("res://data/lang/%s" % code)
		if dir:
			var files := Array(dir.get_files())
			files.sort()
			for f in files:
				if f.ends_with(".json"):
					var extra = Db.read_json("res://data/lang/%s/%s" % [code, f])
					if extra is Dictionary:
						merged.merge(extra, true)
		strings[code] = merged


func is_supported(code: String) -> bool:
	for l in LANGS:
		if l["code"] == code:
			return true
	return false


func set_lang(code: String) -> bool:
	if not is_supported(code):
		return false
	var changed := code != lang
	lang = code
	if changed:
		language_changed.emit()
	return true


func next_lang(dir: int = 1) -> String:
	var idx := 0
	for i in LANGS.size():
		if LANGS[i]["code"] == lang:
			idx = i
	var n: String = LANGS[posmod(idx + (1 if dir >= 0 else -1), LANGS.size())]["code"]
	set_lang(n)
	return n


func lang_name(code: String = "") -> String:
	var c := code if code != "" else lang
	for l in LANGS:
		if l["code"] == c:
			return l["name"]
	return c


func has(key: String) -> bool:
	var cur: Dictionary = strings.get(lang, {})
	var en: Dictionary = strings.get("en", {})
	return cur.has(key) or en.has(key)


func t(key: Variant, params: Dictionary = {}) -> String:
	if key == null:
		return ""
	var k := str(key)
	var cur: Dictionary = strings.get(lang, {})
	if Touch.active and cur.has("touch_" + k):
		k = "touch_" + k
	var s: String
	if cur.get(k) is String:
		s = cur[k]
	else:
		var en: Dictionary = strings.get("en", {})
		if en.get(k) is String:
			s = en[k]
		else:
			var pt: Dictionary = strings.get("pt", {})
			s = pt[k] if pt.get(k) is String else k
	return fill(s, params)


func tr_obj(obj: Variant, params: Dictionary = {}) -> String:
	if obj == null:
		return ""
	if obj is String or obj is StringName:
		return t(str(obj), params)
	if obj is int or obj is float or obj is bool:
		return str(obj)
	if not obj is Dictionary:
		return ""
	var s = obj.get(lang)
	if not (s is String) or s == "":
		s = obj.get("en")
	if not (s is String) or s == "":
		s = obj.get("pt")
	if not (s is String) or s == "":
		s = ""
		for k in obj:
			if obj[k] is String and obj[k] != "":
				s = obj[k]
				break
	return fill(s, params)


func fill(s: String, params: Dictionary = {}) -> String:
	var out := s
	if out.find("{") < 0:
		return out
	for k in params:
		if params[k] != null:
			out = out.replace("{" + str(k) + "}", str(params[k]))
	if out.find("{hero}") >= 0:
		out = out.replace("{hero}", Game.hero_name())
	return out
