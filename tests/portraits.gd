extends Node

const DRAWN := ["aren", "brann", "sef", "mira"]
const EXPRS := ["laugh", "joy", "smirk", "determined", "anger", "disgust", "sad", "crying", "surprised", "fear", "embarrassed", "pain"]
const FOLK := ["aldea", "aldeao", "dario", "tito", "ivone", "bento", "gaspar", "marinheiro", "durval", "estudante", "rosa", "guarda"]

var tree: SceneTree
var errors := 0
var passes := 0


func check(cond: bool, msg: String) -> void:
	if cond:
		passes += 1
	else:
		errors += 1
		printerr("PORTRAITS FAIL: ", msg)


func run(t: SceneTree) -> void:
	tree = t
	for id in DRAWN:
		var seen := {}
		for e in EXPRS:
			var tex := Art.portrait(id, e)
			check(tex != null and tex != Art.portrait(id, "neutral"), "%s %s" % [id, e])
			seen[tex] = true
		check(seen.size() == EXPRS.size(), id + " faces differ")
		check(Art.portrait(id, "happy") == Art.portrait(id, "joy"), id + " happy")
		check(Art.portrait(id, "angry") == Art.portrait(id, "anger"), id + " angry")
		check(Art.portrait(id, "hurt") == Art.portrait(id, "pain"), id + " hurt")
	for id in FOLK:
		check(Art.has_hd_portrait(id), id + " hd")
		for e in EXPRS:
			check(Art.portrait(id, e) != null, "%s %s" % [id, e])
	for id in Db.characters.keys():
		for e in EXPRS:
			check(Art.portrait(id, e) != null, "%s %s" % [id, e])
	var pv := PortraitView.new(116.0)
	add_child(pv)
	for id in ["aren", "aldea", "nara"]:
		for e in EXPRS + ["neutral", "happy", "angry", "hurt"]:
			pv.set_character(id, e)
			pv.set_expr(e, true)
			for i in 40:
				pv._process(0.05)
				if pv.hd:
					var r := pv.hd_region(Vector2(256, 256))
					if not Rect2(Vector2(-0.01, -0.01), Vector2(256.02, 256.02)).encloses(r):
						check(false, "%s %s region %s" % [id, e, r])
						break
			await tree.process_frame
			check(pv.tex != null, "%s %s view" % [id, e])
	pv.set_character("aren", "fear")
	var a := pv.hd_region(Vector2(256, 256))
	pv._process(0.06)
	check(pv.hd_region(Vector2(256, 256)) != a, "fear trembles")
	pv.set_expr("neutral", true)
	a = pv.hd_region(Vector2(256, 256))
	pv._process(0.06)
	check(pv.hd_region(Vector2(256, 256)) == a, "neutral still")
	print("PORTRAITS passes=%d errors=%d" % [passes, errors])
	tree.quit(0 if errors == 0 else 1)
