class_name BattleAnim
extends RefCounted

const FAST_TEMPO := 0.6
const MAX_DEPTH := 6

static var _db: Dictionary = {}

var b: Node2D
var _root: BattleAnim = null
var actor: Dictionary = {}
var v: BattleUnit
var info: Dictionary = {}
var targets: Array = []
var members: Array = []
var el := "none"
var fast := false
var tempo := 1.0
var vars: Dictionary = {}
var plan: Array = []
var hit_i := 0
var real_done := 0
var held: Dictionary = {}
var last_r: Dictionary = {}
var children: Array = []
var depth := 0
var ops_run := 0
var _running := false


static func db() -> Dictionary:
	if _db.is_empty():
		var out := {}
		var dir := DirAccess.open("res://data/anims")
		if dir:
			var files := Array(dir.get_files())
			files.sort()
			for f in files:
				if not str(f).ends_with(".json"):
					continue
				var d = Db.read_json("res://data/anims/%s" % f)
				if not (d is Dictionary):
					continue
				for k in d:
					if d[k] is Dictionary:
						if not out.has(k):
							out[k] = {}
						for kk in d[k]:
							if out[k].has(kk) and out[k][kk] is Dictionary and d[k][kk] is Dictionary and k in ["families", "enemies"]:
								(out[k][kk] as Dictionary).merge(d[k][kk], true)
							else:
								out[k][kk] = d[k][kk]
					else:
						out[k] = d[k]
		_db = out
	return _db


static func reload() -> void:
	_db = {}


static func category(info: Dictionary) -> String:
	if bool(info.get("basic", false)):
		return "basic"
	var typ := str(info.get("type", ""))
	if typ in ["heal", "buff", "debuff"]:
		return typ
	var e := str(info.get("element", "none"))
	if typ == "magical":
		return "magic_" + (e if e != "" else "none")
	return "phys" if e in ["", "none"] else "phys_" + e


static func _entry(v) -> Dictionary:
	if v is Array:
		return {"seq": v, "vars": {}}
	if v is String:
		var p = db().get("presets", {}).get(v)
		if p == null:
			return {}
		var r := _entry(p)
		return r
	if v is Dictionary:
		if v.has("use"):
			var base := _entry(str(v["use"]))
			if base.is_empty():
				return {}
			var vv: Dictionary = (base["vars"] as Dictionary).duplicate()
			for k in v:
				if k != "use":
					vv[k] = v[k]
			return {"seq": base["seq"], "vars": vv}
		if v.has("seq"):
			var r2 := _entry(v["seq"])
			if r2.is_empty():
				return {}
			var vv2: Dictionary = (r2["vars"] as Dictionary).duplicate()
			for k in v.get("vars", {}):
				vv2[k] = v["vars"][k]
			return {"seq": r2["seq"], "vars": vv2}
	return {}


static func lookup(actor: Dictionary, info: Dictionary) -> Dictionary:
	var D := db()
	var sid := str(info.get("id", ""))
	var cat := category(info)
	if bool(info.get("combo", false)):
		return _entry(D.get("combos", {}).get(sid))
	if actor.get("side") == "ally":
		var mid := str(actor.get("member_id", actor.get("id", "")))
		if bool(info.get("ultimate", false)) and D.get("ultimates", {}).has(sid):
			return _entry(D["ultimates"][sid])
		if cat == "basic":
			var bb = D.get("basic", {}).get(mid)
			if bb != null:
				return _entry(bb)
		if D.get("skills", {}).has(sid):
			return _entry(D["skills"][sid])
		return _entry(D.get("defaults", {}).get(cat, D.get("defaults", {}).get(cat.split("_")[0], null)))
	var eid := str(actor.get("id", ""))
	var fam := Combat.sprite_type(actor)
	var en: Dictionary = D.get("enemies", {}).get(eid, {})
	if en.has(sid):
		return _entry(en[sid])
	if cat == "basic" and en.has("basic"):
		return _entry(en["basic"])
	var fa: Dictionary = D.get("families", {}).get(fam, {})
	if fa.has(sid):
		return _entry(fa[sid])
	for k in [cat, cat.split("_")[0]]:
		if fa.has(k):
			return _entry(fa[k])
	if D.get("skills", {}).has(sid):
		return _entry(D["skills"][sid])
	var dd: Dictionary = D.get("defaults", {})
	return _entry(dd.get(cat, dd.get(cat.split("_")[0], null)))


static func charge_spec(actor: Dictionary) -> Dictionary:
	var D := db()
	var c = D.get("charge", {}).get(str(actor.get("id", "")))
	if c == null:
		c = D.get("charge", {}).get("default")
	return _entry(c)


static func phase_spec(actor: Dictionary) -> Dictionary:
	var D := db()
	var c = D.get("phases", {}).get(str(actor.get("id", "")))
	if c == null:
		c = D.get("phases", {}).get("default")
	return _entry(c)


func _init(battle: Node2D = null) -> void:
	b = battle
	fast = str(Settings.get("battle_anim")) == "fast"
	tempo = FAST_TEMPO if fast else 1.0


func setup(a: Dictionary, i: Dictionary, t: Array) -> void:
	actor = a
	info = i
	targets = t
	v = b.view(a)
	el = b.elem_of(i) if not i.is_empty() else "none"
	if el == "none" and str(i.get("type", "")) in ["heal"]:
		el = "heal"


func builtin(key: String):
	match key:
		"el":
			return el
		"aura":
			return BattleFx.by_el(BattleFx.AURA_BY_EL, el, "aura_blue")
		"orb":
			return BattleFx.by_el(BattleFx.ORB_BY_EL, el, "orb_crystal")
		"slash":
			return BattleFx.by_el(BattleFx.SLASH_BY_EL, el, "slash")
		"boom":
			return BattleFx.by_el(BattleFx.BOOM_BY_EL, el, "hit_big")
		"circle":
			return BattleFx.by_el(BattleFx.CIRCLE_BY_EL, el, "circle_arcane")
		"pillar":
			return BattleFx.by_el(BattleFx.PILLAR_BY_EL, el, "pillar_holy")
		"col":
			return "#" + (BattleFx.colors(el)[0] as Color).to_html(false)
		"col2":
			return "#" + (BattleFx.colors(el)[1] as Color).to_html(false)
		"tint":
			var sp = actor.get("sprite", {})
			if sp is Dictionary and sp.get("colors") is Array and not (sp["colors"] as Array).is_empty():
				return str(sp["colors"][0])
			return "#a8e0ff"
	return null


func sv(val):
	if val is String and val.begins_with("$"):
		var k: String = val.substr(1)
		if vars.has(k):
			return sv(vars[k])
		var bi = builtin(k)
		return bi if bi != null else val
	return val


func g(st: Dictionary, key: String, def = null):
	if not st.has(key):
		return def
	return sv(st[key])


func gf(st: Dictionary, key: String, def: float) -> float:
	var x = g(st, key, def)
	if x is float or x is int:
		return float(x)
	return def


func gs(st: Dictionary, key: String, def: String) -> String:
	var x = g(st, key, def)
	return str(x) if x != null else def


func gv(st: Dictionary, key: String, def: Vector2) -> Vector2:
	var x = g(st, key, null)
	if x is Array and x.size() >= 2:
		return Vector2(float(x[0]), float(x[1]))
	if x is Vector2:
		return x
	return def


func gc(st: Dictionary, key: String, def: Color) -> Color:
	var x = g(st, key, null)
	if x == null:
		return def
	var s := str(x)
	if s.begins_with("#"):
		return Color(s)
	if BattleFx.ELEMENT_COLORS.has(s):
		return BattleFx.colors(s)[0]
	if s.begins_with("el"):
		var c := BattleFx.colors(el)
		return c[clampi(int(s.substr(2)) if s.length() > 2 else 0, 0, 2)]
	return def


func pause(t: float) -> void:
	if t <= 0.0:
		return
	await b.wait(t * tempo)


func fx_parent() -> Node2D:
	return b.fx_root


func live_targets() -> Array:
	var out := []
	for t in targets:
		var tv: BattleUnit = b.view(t)
		if tv != null and not tv.gone:
			out.append(t)
	return out


func tviews() -> Array:
	var out := []
	for t in live_targets():
		out.append(b.view(t))
	return out


func mid_of(feet: bool) -> Vector2:
	var p := Vector2.ZERO
	var n := 0
	for tv in tviews():
		p += (tv.feet() + Vector2(tv.cx(), 0)) if feet else tv.center()
		n += 1
	if n == 0:
		return v.center() + Vector2(v.facing * 160.0, 0)
	return p / float(n)


func pos(at: String, tv: BattleUnit, st: Dictionary) -> Vector2:
	var p := Vector2.ZERO
	var t: BattleUnit = tv
	if t == null:
		var tl := tviews()
		t = tl[0] if not tl.is_empty() else v
	match at:
		"self", "center":
			p = v.center()
		"hand":
			p = v.hand()
		"feet":
			p = v.feet() + Vector2(v.cx(), 0)
		"top":
			p = v.top()
		"front":
			p = v.center() + Vector2(v.facing * v.width() * 0.6, 0)
		"target":
			p = t.center()
		"tfeet":
			p = t.feet() + Vector2(t.cx(), 0)
		"ttop":
			p = t.top()
		"tfront":
			p = t.center() - Vector2(v.facing * t.width() * 0.45, 0)
		"tsky":
			p = Vector2(t.center().x, -30)
		"mid":
			p = mid_of(false)
		"midfeet":
			p = mid_of(true)
		"sky":
			p = Vector2(mid_of(false).x, -30)
		"stage":
			p = Vector2(320, 200)
		"between":
			p = v.center().lerp(mid_of(false), 0.5)
		_:
			p = v.center()
	p += Vector2(gf(st, "dx", 0.0) * v.facing, gf(st, "dy", 0.0))
	return p


func piercing() -> bool:
	return str(info.get("shape", "")) == "line" and str(info.get("target", "")) == "enemy"


func lane_end(from: Vector2) -> Vector2:
	return Vector2(700.0 if v.facing > 0.0 else -60.0, from.y)


func each_list(st: Dictionary, at: String) -> Array:
	var each_d: bool = at.begins_with("t")
	if bool(g(st, "each", each_d)):
		var tl := tviews()
		return tl if not tl.is_empty() else [null]
	return [null]


func count_hits(seq: Array, d: int = 0) -> int:
	var n := 0
	if d > MAX_DEPTH:
		return 0
	for st in seq:
		if not (st is Dictionary):
			continue
		if fast and bool(st.get("full", false)):
			continue
		if not fast and bool(st.get("fast_only", false)):
			continue
		var op := str(st.get("op", ""))
		if op == "hit":
			n += 1
		elif op == "repeat":
			var rn := _repeat_n(st)
			n += rn * count_hits(st.get("do", []), d + 1)
		elif op == "with":
			n += count_hits(st.get("do", []), d + 1)
		elif op == "use":
			var e := _entry(str(st.get("n", "")))
			if not e.is_empty():
				n += count_hits(e["seq"], d + 1)
	return n


func _repeat_n(st: Dictionary) -> int:
	var x = sv(st.get("n", 1))
	if str(x) == "hits":
		return maxi(1, int(info.get("hits", 1)))
	return maxi(0, int(x))


func make_plan(h: int, r: int) -> void:
	plan = []
	for i in h:
		plan.append({"real": 0, "parts": 1, "sub": false})
	if h <= 0:
		return
	if h >= r:
		for j in r:
			var s0 := int(floor(float(j) * h / r))
			var s1 := int(floor(float(j + 1) * h / r))
			plan[s0] = {"real": 1, "parts": maxi(1, s1 - s0), "sub": false}
			for k in range(s0 + 1, s1):
				plan[k] = {"real": 0, "parts": 1, "sub": true}
	else:
		for i in h:
			plan[i] = {"real": int(floor(float(i + 1) * r / h)) - int(floor(float(i) * r / h)), "parts": 1, "sub": false}


func run(a: Dictionary, i: Dictionary, t: Array, spec: Dictionary) -> void:
	setup(a, i, t)
	if v == null:
		return
	vars = (spec.get("vars", {}) as Dictionary).duplicate()
	var seq: Array = spec.get("seq", [])
	var damaging: bool = str(info.get("type", "")) in ["physical", "magical", "heal"]
	var h := count_hits(seq) if damaging else 0
	make_plan(h, maxi(1, int(info.get("hits", 1))) if damaging else 0)
	await run_seq(seq)
	await finish()


func finish() -> void:
	if not is_instance_valid(b):
		return
	var damaging: bool = str(info.get("type", "")) in ["physical", "magical", "heal"]
	if _root == null and damaging:
		var r := maxi(1, int(info.get("hits", 1)))
		while real_done < r and not b.finished:
			var any := false
			for t in targets:
				if t["alive"] or str(info.get("type", "")) == "heal":
					b._hit(actor, info, t, "")
					any = true
			real_done += 1
			if any:
				await b.wait(0.18)
	for k in held:
		var tv: BattleUnit = held[k]["view"]
		if is_instance_valid(tv):
			tv.hp_hold = 0.0
	held.clear()
	for c in children:
		if c is BattleAnim:
			await c.wait_done()
	children.clear()
	if is_instance_valid(v):
		v.tilt = 0.0
		v.z_index = 0
		for t in targets:
			var ttv: BattleUnit = b.view(t)
			if ttv:
				ttv.z_index = 0
				if ttv.air > 0.5 and not ttv.dead_done:
					ttv.land(0.14, 1.0)
		v.aura_off(0.25)
		v.face_flip(false)
		v.set_alpha(1.0)
		if v.off.length() > 0.5 or v.lift > 0.5:
			v.lift = 0.0
			await b._retreat(actor, 0.25 * tempo, 12.0)
		v.sq = Vector2.ONE
		v.rest_pose()


func wait_done() -> void:
	var guard := 0
	while _running and guard < 600:
		guard += 1
		await b.get_tree().process_frame


func run_seq(seq: Array) -> void:
	_running = true
	depth += 1
	for st in seq:
		if not is_instance_valid(b) or b.finished:
			break
		if not (st is Dictionary):
			continue
		if fast and bool(st.get("full", false)):
			continue
		if not fast and bool(st.get("fast_only", false)):
			continue
		ops_run += 1
		await step(st)
		var w := gf(st, "w", 0.0)
		if w > 0.0:
			await pause(w)
	depth -= 1
	if depth <= 0:
		_running = false


func step(st: Dictionary) -> void:
	var op := str(st.get("op", ""))
	match op:
		"wait":
			await pause(gf(st, "t", 0.1))
		"pose":
			var p := gs(st, "p", "idle")
			if st.has("f"):
				v.frame(p, int(gf(st, "f", 0)))
			else:
				v.pose(p)
		"face":
			v.face_flip(bool(g(st, "flip", false)))
		"shine":
			v.blade_shine()
		"squash":
			v.squash(gf(st, "x", 1.1), gf(st, "y", 0.9), gf(st, "d", 0.15) * tempo)
		"move":
			await op_move(st)
		"blink":
			await op_blink(st)
		"hover":
			var tw := v.create_tween()
			tw.tween_property(v, "lift", gf(st, "h", 30.0), gf(st, "dur", 0.25) * tempo).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
			if not bool(g(st, "async", false)):
				await tw.finished
		"back":
			if gf(st, "hop", 0.0) > 0.0:
				await op_back_hop(st)
				return
			v.pose("idle")
			var tw2 := v.move_to(Vector2.ZERO, gf(st, "dur", 0.28) * tempo, gf(st, "arc", 14.0), Tween.TRANS_QUAD, Tween.EASE_OUT)
			if bool(g(st, "ghosts", false)):
				ghosts(gf(st, "dur", 0.28) * tempo, gc(st, "gc", Color(0.6, 0.85, 1.0, 0.45)))
			if not bool(g(st, "async", false)):
				await tw2.finished
				BattleFx.burst(fx_parent(), v.feet(), "dust", 5, 0.5)
				v.lift = 0.0
				v.rest_pose()
		"spin":
			await op_spin(st)
		"tilt":
			var twt := v.create_tween()
			twt.tween_property(v, "tilt", deg_to_rad(gf(st, "a", 0.0)), maxf(0.01, gf(st, "d", 0.08) * tempo))
		"dust":
			BattleFx.dust_puff(fx_parent(), v.feet() + Vector2(v.cx(), 0), v.facing * gf(st, "dir", 1.0), int(gf(st, "n", 6)), gf(st, "p", 1.0))
		"arc":
			var ata := gs(st, "at", "front")
			for tv in each_list(st, ata):
				var ac := gc(st, "c", Color("#bfe6ff"))
				var o := {"r": gf(st, "r", 34.0), "w": gf(st, "wd", 9.0), "a0": deg_to_rad(gf(st, "a0", -140.0)), "a1": deg_to_rad(gf(st, "a1", 60.0)), "flat": gf(st, "flat", 1.0), "rot": deg_to_rad(gf(st, "rot", 0.0)), "col": ac, "core": gc(st, "core", Color.WHITE), "life": gf(st, "life", 0.26) * tempo, "z": int(gf(st, "z", 4))}
				BattleFx.arc(fx_parent(), pos(ata, tv, st), v.facing * (-1.0 if bool(g(st, "back", false)) else 1.0), o)
		"spikes":
			var ats := gs(st, "at", "target")
			for tv in each_list(st, ats):
				BattleFx.spikes(fx_parent(), pos(ats, tv, st), gc(st, "c", Color.WHITE), gf(st, "r", 40.0), gf(st, "life", 0.18), int(gf(st, "n", 14)))
		"punch":
			var pf := v.center() if gs(st, "on", "target") == "self" else mid_of(false)
			b.cam_punch(pf, gf(st, "z", 1.08), gf(st, "d", 0.22) * tempo)
		"spot":
			var son := bool(g(st, "on", true))
			v.z_index = 12 if son else 0
			if bool(g(st, "targets", true)):
				for tv in tviews():
					tv.z_index = 11 if son else 0
		"launch":
			for tv in tviews():
				tv.set_air(gf(st, "h", 60.0), gf(st, "dur", 0.22) * tempo, Tween.EASE_OUT)
				if gf(st, "kb", 0.0) != 0.0:
					tv.knock(v.facing * gf(st, "kb", 0.0), gf(st, "dur", 0.22) * tempo, 0.0, 0.0)
			if not bool(g(st, "async", true)):
				await pause(gf(st, "dur", 0.22))
		"drop":
			var last: BattleUnit = null
			for tv in tviews():
				tv.land(gf(st, "dur", 0.14) * tempo, gf(st, "p", 1.6))
				last = tv
			await pause(gf(st, "dur", 0.14))
			for tv in tviews():
				BattleFx.sprite(fx_parent(), "crack", tv.feet() + Vector2(tv.cx(), 2), {"s": 0.8, "z": -1})
				tv.flash(Color.WHITE, 0.12, 0.8)
				tv.jit = 3.0
			b.shake(gf(st, "shake", 6.0), 0.25)
			if bool(g(st, "home", true)):
				for tv in tviews():
					tv.knock(0.0, 0.01, 0.2, 0.3)
		"kb":
			for tv in tviews():
				tv.knock(v.facing * gf(st, "d", 20.0), gf(st, "out", 0.1) * tempo, gf(st, "hold", 0.1) * tempo, gf(st, "back", 0.3) * tempo)
		"charge":
			await op_charge(st)
		"aura":
			if bool(g(st, "on", true)):
				v.aura_on(gs(st, "n", builtin("aura")), gf(st, "s", 1.0))
			else:
				v.aura_off(gf(st, "d", 0.2))
		"circle":
			var at := gs(st, "at", "feet")
			for tv in each_list(st, at):
				var sz := gf(st, "s", 1.0) * (clampf(((tv if tv else v) as BattleUnit).width() / 70.0, 0.7, 1.8) if bool(g(st, "fit", true)) else 1.0)
				var sp := BattleFx.sprite(fx_parent(), gs(st, "n", builtin("circle")), pos(at, tv, st), {"s": sz, "life": gf(st, "dur", 0.8) * tempo, "fade": 0.2, "z": int(gf(st, "z", -1))})
				if sp:
					sp.scale.y = sz
		"fx":
			op_fx(st)
		"pfx":
			op_pfx(st)
		"burst":
			var at2 := gs(st, "at", "target")
			for tv in each_list(st, at2):
				BattleFx.burst(fx_parent(), pos(at2, tv, st), gs(st, "k", el), int(gf(st, "n", 16)), gf(st, "p", 1.0))
		"ring":
			var at3 := gs(st, "at", "feet")
			for tv in each_list(st, at3):
				BattleFx.ring(fx_parent(), pos(at3, tv, st), gc(st, "c", Color.WHITE), gf(st, "r0", 4), gf(st, "r1", 40), gf(st, "life", 0.4) * tempo, gf(st, "flat", 0.35), gf(st, "wd", 2.0))
		"hit":
			await op_hit(st)
		"stream":
			await op_stream(st)
		"proj":
			await op_proj(st)
		"beam":
			await op_beam(st)
		"pillar":
			var at4 := gs(st, "at", "tfeet")
			for tv in each_list(st, at4):
				var pp := pos(at4, tv, st)
				BattleFx.sprite(fx_parent(), gs(st, "n", builtin("pillar")), pp + Vector2(0, 6), {"anchor": "bottom", "s": Vector2(gf(st, "sx", 1.0), gf(st, "sy", 1.2)), "speed": 1.0 / tempo, "z": 3})
				BattleFx.ring(fx_parent(), pp, gc(st, "c", BattleFx.colors(el)[1]), 6, gf(st, "r", 46), 0.5 * tempo, 0.3, 2)
			Sfx.play(gs(st, "sfx", "magic"), gf(st, "pitch", 1.2))
			await pause(gf(st, "t", 0.22))
		"bolt":
			var at5 := gs(st, "at", "tfeet")
			for tv in each_list(st, at5):
				BattleFx.sprite(fx_parent(), gs(st, "n", "bolt"), pos(at5, tv, st) + Vector2(0, 4), {"anchor": "bottom", "s": Vector2(gf(st, "sx", 1.0), gf(st, "sy", 1.3)), "life": 0.32 * tempo, "z": 3})
			BattleFx.flash_rect(fx_parent(), Color(1, 1, 0.85, gf(st, "fa", 0.4)), 0.14)
			Sfx.play("crit", 1.4)
		"shock":
			var at6 := gs(st, "at", "feet")
			for tv in each_list(st, at6):
				BattleFx.sprite(fx_parent(), gs(st, "n", "shock"), pos(at6, tv, st), {"s": gf(st, "s", 1.0), "mod": gc(st, "c", Color("#e8dcc0")), "speed": 1.0 / tempo, "z": -1})
		"lines":
			var l := BattleFx.FxLines.new()
			l.life = gf(st, "dur", 0.6) * tempo
			l.col = gc(st, "c", Color(1, 1, 1, 0.8))
			l.col.a = gf(st, "a", 0.8)
			l.mode = gs(st, "mode", "radial")
			l.center = pos(gs(st, "at", "self"), null, st)
			l.z_index = int(gf(st, "z", 1))
			fx_parent().add_child(l)
		"screen":
			BattleFx.flash_rect(fx_parent(), Color(gc(st, "c", Color.WHITE), gf(st, "a", 0.5)), gf(st, "d", 0.16) * tempo)
		"shake":
			b.shake(gf(st, "a", 3.0), gf(st, "d", 0.2) * tempo)
		"stop":
			b.hitstop(gf(st, "t", 0.06))
		"zoom":
			var on := gs(st, "on", "self")
			var f := v.center() if on == "self" else (mid_of(false) if on in ["targets", "mid"] else (v.center().lerp(mid_of(false), 0.5)))
			if bool(g(st, "wait", false)):
				await b.cam_zoom(f, gf(st, "z", 1.2), gf(st, "d", 0.25) * tempo)
			else:
				b.cam_zoom(f, gf(st, "z", 1.2), gf(st, "d", 0.25) * tempo)
		"unzoom":
			b.cam_reset(gf(st, "d", 0.25) * tempo)
		"dark":
			var twd: Tween = b.create_tween()
			twd.tween_property(b.darken, "color:a", gf(st, "a", 0.4), gf(st, "d", 0.2) * tempo)
		"flash":
			var who := gs(st, "who", "self")
			if who == "self":
				v.flash(gc(st, "c", Color.WHITE), gf(st, "d", 0.2) * tempo, gf(st, "s", 0.7))
			else:
				for tv in tviews():
					tv.flash(gc(st, "c", Color.WHITE), gf(st, "d", 0.2) * tempo, gf(st, "s", 0.7))
		"ghosts":
			ghosts(gf(st, "dur", 0.3) * tempo, gc(st, "c", Color(0.6, 0.85, 1.0, 0.45)))
		"sfx":
			Sfx.play(gs(st, "n", "hit"), gf(st, "p", 1.0))
		"repeat":
			var n := _repeat_n(st)
			for k in n:
				if b.finished:
					break
				if bool(g(st, "until_dead", true)) and str(info.get("type", "")) in ["physical", "magical"] and k > 0 and not targets.any(func(tt): return tt["alive"]) and plan_left() == 0:
					break
				await run_seq(st.get("do", []))
		"with":
			await op_with(st)
		"use":
			var e := _entry(gs(st, "n", ""))
			if not e.is_empty():
				var saved := vars
				vars = vars.duplicate()
				for k2 in e["vars"]:
					if not vars.has(k2):
						vars[k2] = e["vars"][k2]
				for k3 in st:
					if not (k3 in ["op", "n", "w"]):
						vars[k3] = st[k3]
				await run_seq(e["seq"])
				vars = saved
		_:
			pass


func rt() -> BattleAnim:
	return _root if _root != null else self


func plan_left() -> int:
	var n := 0
	for i in range(rt().hit_i, rt().plan.size()):
		n += int(rt().plan[i]["real"])
	return n


func dust_trail(dur: float) -> void:
	var n := maxi(1, int(dur / 0.04))
	for k in n:
		if not is_instance_valid(v) or v.lift > 10.0:
			return
		BattleFx.dust_puff(fx_parent(), v.feet() + Vector2(v.cx(), 0), v.facing, 2, 0.7)
		await b.wait(0.04)


func ghosts(dur: float, col: Color) -> void:
	var n := maxi(1, int(dur / 0.045))
	for k in n:
		if not is_instance_valid(v):
			return
		v.afterimage(b.units_root, col)
		await b.wait(0.045)


func move_targets() -> Array:
	var l := live_targets() if not live_targets().is_empty() else targets
	return l.slice(0, 1) if str(info.get("shape", "")) == "blast" else l


func move_dest(st: Dictionary) -> Vector2:
	var to := gs(st, "to", "target")
	var gap := gf(st, "gap", 0.3)
	var d := Vector2.ZERO
	if piercing() and to == "target":
		var last: BattleUnit = tviews()[-1] if not tviews().is_empty() else null
		if last:
			var lx := last.home.x + last.cx() + v.facing * (last.width() * 0.5 + v.width() * 0.4)
			return Vector2(clampf(lx, 24.0, 616.0) - v.home.x - v.cx(), last.home.y - v.home.y + 1.0)
	match to:
		"target":
			d = b.approach_offset(actor, move_targets(), gap)
		"mid":
			d = b.approach_offset(actor, move_targets(), gap) * gf(st, "k", 0.5)
		"behind":
			var tv: BattleUnit = tviews()[0] if not tviews().is_empty() else null
			if tv:
				var x := tv.home.x + tv.cx() + v.facing * (tv.width() * 0.5 + v.width() * gap + v.reach())
				d = Vector2(x - v.home.x - v.cx(), tv.home.y - v.home.y + 2.0)
		"above":
			var mp := mid_of(true)
			d = Vector2(mp.x - v.home.x - v.cx() - v.facing * gf(st, "ax", 10.0), mp.y - v.home.y)
		"fwd":
			d = Vector2(v.facing * gf(st, "dist", 30.0), 0)
		"backoff":
			d = Vector2(-v.facing * gf(st, "dist", 20.0), 0)
		"stage":
			d = Vector2(320.0 - v.home.x - v.cx(), 0.0)
		"home":
			d = Vector2.ZERO
		"here":
			d = v.off
	d += Vector2(gf(st, "ox", 0.0) * v.facing, gf(st, "oy", 0.0))
	return d


func op_move(st: Dictionary) -> void:
	var dest := move_dest(st)
	var dur := gf(st, "dur", 0.24) * tempo
	var ease_s := gs(st, "ease", "in")
	var e := Tween.EASE_IN if ease_s == "in" else (Tween.EASE_OUT if ease_s == "out" else Tween.EASE_IN_OUT)
	var tr := Tween.TRANS_LINEAR if ease_s == "linear" else (Tween.TRANS_BACK if ease_s == "back" else Tween.TRANS_QUAD)
	if st.has("p"):
		if st.has("f"):
			v.frame(gs(st, "p", "attack"), int(gf(st, "f", 0)))
		else:
			v.pose(gs(st, "p", "idle"))
	if bool(g(st, "dust", true)):
		BattleFx.dust_puff(fx_parent(), v.feet() + Vector2(v.cx(), 0), v.facing, 6, 1.0)
	if st.has("tilt"):
		v.tilt = deg_to_rad(gf(st, "tilt", 0.0))
	var tw := v.move_to(dest, dur, gf(st, "arc", 0.0), tr, e, gf(st, "lift", 0.0))
	if bool(g(st, "ghosts", false)):
		ghosts(dur, gc(st, "gc", Color(0.6, 0.85, 1.0, 0.45)))
	if bool(g(st, "trail", false)):
		dust_trail(dur)
	if bool(g(st, "async", false)):
		return
	await tw.finished
	if st.has("tilt") and not bool(g(st, "keep_tilt", false)):
		v.tilt = 0.0


func op_back_hop(st: Dictionary) -> void:
	v.tilt = 0.0
	v.pose("idle")
	var hop := gf(st, "hop", 0.5)
	v.squash(1.15, 0.85, 0.1 * tempo)
	BattleFx.dust_puff(fx_parent(), v.feet() + Vector2(v.cx(), 0), -v.facing, 5, 1.0)
	var mid := v.off * (1.0 - hop)
	var tw := v.move_to(mid, gf(st, "hop_t", 0.2) * tempo, gf(st, "arc", 22.0), Tween.TRANS_QUAD, Tween.EASE_OUT)
	var twt := v.create_tween()
	twt.tween_property(v, "tilt", deg_to_rad(-14.0), 0.08 * tempo)
	twt.tween_property(v, "tilt", 0.0, 0.12 * tempo)
	await tw.finished
	v.lift = 0.0
	v.squash(1.2, 0.82, 0.14 * tempo)
	BattleFx.dust_puff(fx_parent(), v.feet() + Vector2(v.cx(), 0), v.facing, 5, 0.9)
	if v.off.length() > 2.0:
		await b.wait(0.05 * tempo)
		var tw2 := v.move_to(Vector2.ZERO, gf(st, "walk_t", 0.32) * tempo, 0.0, Tween.TRANS_LINEAR, Tween.EASE_IN_OUT)
		await tw2.finished
	v.off = Vector2.ZERO
	v.rest_pose()


func op_blink(st: Dictionary) -> void:
	var col := gc(st, "c", Color(0.7, 0.9, 1.0))
	v.afterimage(b.units_root, Color(col, 0.6))
	var tw := v.create_tween()
	tw.tween_method(v.set_alpha, 1.0, 0.0, 0.06 * tempo)
	BattleFx.sprite(fx_parent(), gs(st, "puff", "smoke"), v.center(), {"s": 0.8, "mod": Color(1, 1, 1, 0.8)})
	Sfx.play("cursor", 1.8)
	await tw.finished
	await pause(gf(st, "gap_t", 0.06))
	var dest := move_dest(st)
	v.off = dest
	v.lift = gf(st, "lift", 0.0)
	if st.has("p"):
		v.frame(gs(st, "p", "attack"), int(gf(st, "f", 0)))
	BattleFx.sprite(fx_parent(), "glint", v.center(), {"s": 2.0})
	var tw2 := v.create_tween()
	tw2.tween_method(v.set_alpha, 0.0, 1.0, 0.05 * tempo)
	v.afterimage(b.units_root, Color(col, 0.5))
	await tw2.finished


func op_spin(st: Dictionary) -> void:
	var n := int(gf(st, "n", 4))
	var dur := gf(st, "dur", 0.4) * tempo
	for k in n:
		v.face_flip(k % 2 == 0)
		v.afterimage(b.units_root, gc(st, "c", Color(1, 1, 1, 0.5)))
		if bool(g(st, "slash", false)):
			BattleFx.sprite(fx_parent(), gs(st, "sn", builtin("slash")), v.center(), {"flip": k % 2 == 1, "s": gf(st, "s", 1.0), "speed": 1.6})
		await b.wait(dur / float(maxi(1, n)))
	v.face_flip(false)


func op_charge(st: Dictionary) -> void:
	var dur := gf(st, "dur", 0.7) * tempo
	var aura := gs(st, "n", builtin("aura"))
	if st.has("p"):
		if st.has("f"):
			v.frame(gs(st, "p", "cast"), int(gf(st, "f", 0)))
		else:
			v.pose(gs(st, "p", "cast"))
	else:
		v.pose("cast")
	v.aura_on(aura, gf(st, "s", 1.0))
	var c := gc(st, "c", BattleFx.colors(el if el != "none" else "buff")[0])
	if bool(g(st, "lines", true)):
		var l := BattleFx.FxLines.new()
		l.life = dur
		l.col = Color(c.lightened(0.4), 0.9)
		l.center = v.center()
		l.z_index = -2
		fx_parent().add_child(l)
	BattleFx.spawn_particles(fx_parent(), v.center(), {"amount": 26, "colors": [Color.WHITE, c, c.darkened(0.3)], "vmin": 0, "vmax": 10, "radial": -140.0, "gravity": Vector2(0, -20), "life": 0.5, "ring": maxf(30.0, v.width() * 0.8), "smin": 1, "smax": 2, "add": true, "explosive": 0.0, "one_shot": true})
	var rings := maxi(1, int(dur / 0.22))
	if gf(st, "dark", 0.0) > 0.0:
		var twd: Tween = b.create_tween()
		twd.tween_property(b.darken, "color:a", gf(st, "dark", 0.3), 0.15)
	Sfx.play("magic", gf(st, "pitch", 0.8))
	for k in rings:
		BattleFx.ring(fx_parent(), v.feet() + Vector2(v.cx(), 0), c, maxf(30.0, v.width() * 0.6), 4, 0.25, 0.3, 2)
		b.shake(gf(st, "shake", 1.2), 0.2)
		v.flash(c.lightened(0.5), 0.12, 0.35)
		await b.wait(dur / float(rings))
	BattleFx.sprite(fx_parent(), "glint", v.hand(), {"s": 2.0})
	if bool(g(st, "keep", false)) == false:
		v.aura_off(0.25)
	if gf(st, "dark", 0.0) > 0.0 and bool(g(st, "undark", true)):
		var twu: Tween = b.create_tween()
		twu.tween_property(b.darken, "color:a", 0.0, 0.2)


func op_fx(st: Dictionary) -> void:
	var at := gs(st, "at", "target")
	var name := gs(st, "n", "hit")
	for tv in each_list(st, at):
		var p := pos(at, tv, st)
		var j := gf(st, "jit", 0.0)
		if j > 0.0:
			p += Vector2(randf_range(-j, j), randf_range(-j, j))
		var flip := v.facing < 0.0
		var fl = g(st, "flip", "face")
		if fl is bool:
			flip = fl
		elif str(fl) == "back":
			flip = not flip
		var sc = g(st, "s", 1.0)
		var o := {"s": Vector2(float(sc[0]), float(sc[1])) if sc is Array else float(sc), "flip": flip, "rot": deg_to_rad(gf(st, "rot", 0.0)) * (v.facing if bool(g(st, "rotf", true)) else 1.0), "z": int(gf(st, "z", 2)), "speed": gf(st, "speed", 1.0) / tempo, "anchor": gs(st, "anchor", "center"), "fade": gf(st, "fade", 0.0)}
		if st.has("life"):
			o["life"] = gf(st, "life", 0.5) * tempo
		if st.has("mod"):
			o["mod"] = gc(st, "mod", Color.WHITE)
		if st.has("vel"):
			var vv := gv(st, "vel", Vector2.ZERO)
			o["vel"] = Vector2(vv.x * v.facing, vv.y)
		if st.has("grow"):
			o["grow"] = gf(st, "grow", 0.0)
		if st.has("spin"):
			o["spin"] = gf(st, "spin", 0.0)
		if st.has("add"):
			o["add"] = bool(g(st, "add", false))
		var sp := BattleFx.sprite(fx_parent(), name, p, o)
		if sp and bool(g(st, "follow", false)) and tv == null:
			sp.follow = v
			sp.follow_off = p - v.position


func op_pfx(st: Dictionary) -> void:
	var at := gs(st, "at", "target")
	for tv in each_list(st, at):
		var o := {"amount": int(gf(st, "amount", 12)), "life": gf(st, "life", 1.0) * tempo, "vmin": gf(st, "vmin", 20), "vmax": gf(st, "vmax", 70), "gravity": gv(st, "gravity", Vector2(0, 60)), "spread": gf(st, "spread", 180.0), "dir": gv(st, "dir", Vector2(0, -1)) * Vector2(v.facing, 1), "explosive": gf(st, "explosive", 0.8), "smin": gf(st, "smin", 1.0), "smax": gf(st, "smax", 1.0), "colors": [Color.WHITE, Color.WHITE, Color(1, 1, 1, 0.8)], "z": 3}
		if st.has("box"):
			o["box"] = gv(st, "box", Vector2(10, 10))
		if st.has("radius"):
			o["radius"] = gf(st, "radius", 10)
		if st.has("tangent"):
			o["tangent"] = gf(st, "tangent", 0)
		if st.has("radial"):
			o["radial"] = gf(st, "radial", 0)
		if st.has("damp"):
			o["damp"] = gf(st, "damp", 0)
		var p := BattleFx.spawn_particles(fx_parent(), pos(at, tv, st), o)
		var tex := BattleFx.fx_texture(gs(st, "n", "petal"))
		if tex:
			p.texture = tex
			p.angle_min = -180.0
			p.angle_max = 180.0
			p.angular_velocity_min = -gf(st, "rotv", 180.0)
			p.angular_velocity_max = gf(st, "rotv", 180.0)


func impact_fx(st: Dictionary, tv: BattleUnit, crit: bool) -> void:
	var name := gs(st, "fx", "auto")
	var c := tv.center() + Vector2(gf(st, "dx", 0.0) * v.facing, gf(st, "dy", 0.0))
	var j := gf(st, "jit", 6.0)
	c += Vector2(randf_range(-j, j), randf_range(-j, j))
	if name == "auto":
		name = builtin("boom") if el != "none" else "hit"
	if name != "none":
		var sc := gf(st, "s", clampf(tv.height() / 70.0, 0.8, 1.6)) * (1.25 if crit else 1.0)
		BattleFx.sprite(fx_parent(), name, c, {"s": sc, "flip": v.facing < 0.0 if not bool(g(st, "rnd", false)) else randf() < 0.5, "rot": deg_to_rad(gf(st, "rot", 0.0)) * v.facing, "speed": 1.0 / tempo, "z": 3})
	var f2 := gs(st, "fx2", "")
	if f2 != "":
		BattleFx.sprite(fx_parent(), f2, c, {"s": gf(st, "s2", 1.0), "flip": v.facing < 0.0, "speed": 1.0 / tempo, "z": 4})
	if crit:
		BattleFx.sprite(fx_parent(), "hit_big", c, {"s": 1.0, "z": 4})
	var bk := gs(st, "burst", "hit" if el == "none" else el)
	if bk != "none":
		BattleFx.burst(fx_parent(), c, bk, int(gf(st, "bn", 10)), 1.0)


func op_hit(st: Dictionary) -> void:
	var R := rt()
	var idx := R.hit_i
	R.hit_i += 1
	var pe: Dictionary = R.plan[idx] if idx < R.plan.size() else {"real": 0, "parts": 1, "sub": false, "none": true}
	var typ := str(info.get("type", ""))
	var damaging := typ in ["physical", "magical", "heal"]
	var sfx := gs(st, "sfx", "")
	var mod := {}
	for mk in ["heavy", "noair", "power", "stop"]:
		if st.has(mk):
			mod[mk] = g(st, mk)
	b.hit_mod = mod
	var nth := 0
	for t in targets:
		var tv: BattleUnit = b.view(t)
		if tv == null or tv.gone:
			continue
		nth += 1
		if nth > 1 and piercing():
			await b.wait(0.09 * tempo)
		if not damaging or pe.has("none"):
			impact_fx(st, tv, false)
			tv.hurt(v.facing, 0.5, el)
			continue
		if bool(pe["sub"]):
			sub_hit(st, t, tv)
			continue
		for k in int(pe["real"]):
			if not t["alive"] and typ != "heal":
				break
			var r: Dictionary = b._hit(actor, info, t, gs(st, "kind", ""), int(pe["parts"]), typ != "heal")
			if r.is_empty() or str(r.get("kind", "")) == "none":
				continue
			if typ != "heal" and not bool(r.get("dodged", false)):
				impact_fx(st, tv, bool(r.get("crit", false)))
			if int(pe["parts"]) > 1 and not bool(r.get("dodged", false)):
				R.held[int(t["uid"])] = {"view": tv, "left": int(pe["parts"]) - 1, "remain": int(r.get("amount", 0)) - int(r.get("shown", 0)), "r": r}
			else:
				R.held.erase(int(t["uid"]))
	b.hit_mod = {}
	R.real_done += int(pe.get("real", 0))
	if idx >= R.plan.size() - 1:
		b._fell_all()
	if sfx != "":
		Sfx.play(sfx, gf(st, "p", 1.0))
	var sh := gf(st, "shake", 0.0)
	if sh > 0.0:
		b.shake(sh, 0.15 * tempo)
	if st.has("flash"):
		BattleFx.flash_rect(fx_parent(), Color(gc(st, "flash", Color.WHITE), gf(st, "fa", 0.3)), 0.1)
	if st.has("stop"):
		b.hitstop(gf(st, "stop", 0.06))


func sub_hit(st: Dictionary, t: Dictionary, tv: BattleUnit) -> void:
	var R := rt()
	var key := int(t["uid"])
	if not R.held.has(key):
		impact_fx(st, tv, false)
		return
	var h: Dictionary = R.held[key]
	var left := int(h["left"])
	var remain := int(h["remain"])
	var part := remain if left <= 1 else maxi(1, int(round(float(remain) / float(left))))
	part = mini(part, remain)
	h["left"] = left - 1
	h["remain"] = remain - part
	tv.hp_hold = maxf(0.0, tv.hp_hold - float(part))
	if int(h["left"]) <= 0:
		tv.hp_hold = 0.0
		R.held.erase(key)
	impact_fx(st, tv, false)
	tv.hurt(v.facing, float(g(st, "power", 0.7)), el, bool(g(st, "heavy", false)) and not bool(g(st, "noair", false)))
	var r: Dictionary = h["r"]
	if part > 0:
		b.popup(t, str(part), r.get("col", Color.WHITE), false)
	Sfx.play("hit", randf_range(0.95, 1.15))
	b.shake(1.5, 0.08)
	b.hitstop(gf(st, "stop", 0.04))


func path_pos(path: String, a: Vector2, z: Vector2, f: float, arc: float, ctrl: Vector2) -> Vector2:
	match path:
		"arc":
			var p := a.lerp(z, f)
			p.y -= arc * 4.0 * f * (1.0 - f)
			return p
		"home":
			var q0 := a.lerp(ctrl, f)
			var q1 := ctrl.lerp(z, f)
			return q0.lerp(q1, f)
		_:
			return a.lerp(z, f)


func op_proj(st: Dictionary) -> void:
	var path := gs(st, "path", "line")
	var name := gs(st, "n", builtin("orb"))
	var dur := gf(st, "dur", 0.3) * tempo
	var count := int(gf(st, "count", 1))
	var gap := gf(st, "gap", 0.06) * tempo
	var from_s := gs(st, "from", "hand")
	var to_s := gs(st, "to", "target")
	var tl := each_list(st, to_s)
	var pierce := piercing() and to_s == "target" and path in ["line", "arc"]
	if pierce:
		tl = tl.slice(0, 1)
		path = "line"
	elif str(info.get("shape", "")) == "blast" and to_s == "target":
		tl = tl.slice(0, 1)
	var total := 0.0
	for k in count:
		for tv in tl:
			var a := pos(from_s, tv, {"dx": gf(st, "fdx", 0.0), "dy": gf(st, "fdy", 0.0)})
			var z := pos(to_s, tv, {"dx": gf(st, "dx", 0.0), "dy": gf(st, "dy", 0.0)})
			var sp := gf(st, "spread", 0.0)
			if sp > 0.0:
				z += Vector2(randf_range(-sp, sp), randf_range(-sp, sp) * 0.7)
			if path == "rain":
				a = z + Vector2(-v.facing * gf(st, "slant", 30.0) + randf_range(-10, 10), -220.0)
			elif path == "drop":
				a = Vector2(z.x + randf_range(-6, 6), -40.0)
			elif path == "ground":
				a = v.feet() + Vector2(v.cx() + v.facing * 20.0, 0)
				z = (tv.feet() + Vector2(tv.cx(), 0)) if tv else mid_of(true)
			if pierce:
				var reach := maxf(20.0, absf(z.x - a.x))
				a.y = z.y
				var far := lane_end(a)
				launch(st, name, path, a, far, dur * absf(far.x - a.x) / reach, 0.0, a, k * gap)
				continue
			var ctrl := a.lerp(z, 0.5) + Vector2(randf_range(-40, 40), randf_range(-90, -30))
			launch(st, name, path, a, z, dur, gf(st, "arc", 20.0), ctrl, k * gap)
		total = k * gap + dur
	if not bool(g(st, "async", false)):
		await b.wait(total)


func launch(st: Dictionary, name: String, path: String, a: Vector2, z: Vector2, dur: float, arc: float, ctrl: Vector2, delay: float) -> void:
	if delay > 0.0:
		await b.wait(delay)
	if not is_instance_valid(b):
		return
	var o := {"s": gf(st, "s", 1.0), "life": dur + 0.05, "z": 4}
	if st.has("mod"):
		o["mod"] = gc(st, "mod", Color.WHITE)
	var sp := BattleFx.sprite(fx_parent(), name, a, o)
	var node: Node2D = sp
	if sp == null:
		node = BattleFx.projectile(fx_parent(), a, z, el if el != "none" else "none", dur, arc)
		return
	var rot := gs(st, "rot", "dir")
	var trail := gs(st, "trail", "")
	var tp: CPUParticles2D = null
	if trail != "":
		var c := BattleFx.colors(trail)
		tp = BattleFx.spawn_particles(fx_parent(), a, {"amount": 20, "one_shot": false, "explosive": 0.0, "colors": [c[1], c[0], c[2]], "vmin": 4, "vmax": 14, "gravity": Vector2(0, -20), "life": 0.3, "smin": 1, "smax": 2, "add": true, "radius": 2.0})
	var spin_v := gf(st, "spin", 0.0)
	var step := func(f: float) -> void:
		if not is_instance_valid(node):
			return
		var p := path_pos(path, a, z, f, arc, ctrl)
		var d := p - node.position
		node.position = p.round()
		if is_instance_valid(tp):
			tp.position = node.position
		if spin_v != 0.0:
			node.rotation += spin_v * 0.016
		elif rot == "dir" and d.length() > 0.1:
			node.rotation = d.angle()
		elif rot != "dir" and d.x < -0.1:
			sp.flip_h = true
	var tw := node.create_tween()
	tw.tween_method(step, 0.0, 1.0, dur)
	await tw.finished
	if is_instance_valid(tp):
		tp.emitting = false
		tp.get_tree().create_timer(0.5, false).timeout.connect(tp.queue_free)
	var imp := gs(st, "impact", "")
	if imp != "" and is_instance_valid(b):
		BattleFx.sprite(fx_parent(), imp, z, {"s": gf(st, "is", 1.0), "flip": v.facing < 0.0, "z": 4})
		if gs(st, "ib", "") != "":
			BattleFx.burst(fx_parent(), z, gs(st, "ib", "hit"), 8)


func op_beam(st: Dictionary) -> void:
	var from_s := gs(st, "from", "hand")
	var dur := gf(st, "dur", 0.5) * tempo
	var blist := each_list(st, gs(st, "to", "target"))
	if piercing():
		blist = blist.slice(0, 1)
	for tv in blist:
		var bm := BattleFx.FxBeamH.new()
		bm.a = pos(from_s, tv, {"dx": gf(st, "fdx", 0.0), "dy": gf(st, "fdy", 0.0)})
		bm.b = pos(gs(st, "to", "target"), tv, {"dx": gf(st, "dx", 0.0), "dy": 0.0})
		if piercing():
			bm.a.y = bm.b.y
			bm.b = lane_end(bm.a)
		var ek := gs(st, "c", el if el != "none" else "ice")
		bm.cols = BattleFx.colors(ek)
		bm.width = gf(st, "wd", 10.0)
		bm.life = dur
		bm.grow_t = 0.1 * tempo
		bm.z_index = 3
		fx_parent().add_child(bm)
	Sfx.play("magic", 1.4)
	b.shake(gf(st, "shake", 2.0), dur)
	if not bool(g(st, "async", false)):
		await b.wait(gf(st, "t", 0.12) * tempo)


func op_with(st: Dictionary) -> void:
	var who = sv(st.get("who", 0))
	var m: Dictionary = {}
	if who is int or who is float:
		var i := int(who)
		if i >= 0 and i < rt().members.size():
			m = rt().members[i]
	else:
		for u in rt().members:
			if str(u.get("member_id", u.get("id", ""))) == str(who):
				m = u
	if m.is_empty() or b.view(m) == null:
		return
	var c := BattleAnim.new(b)
	c._root = rt()
	c.actor = m
	c.v = b.view(m)
	c.info = info
	c.targets = targets
	c.el = el
	c.vars = vars
	c.members = rt().members
	c.fast = fast
	c.tempo = tempo
	if bool(g(st, "async", false)):
		rt().children.append(c)
		c._with_run(st.get("do", []))
	else:
		await c._with_run(st.get("do", []))


func _with_run(seq: Array) -> void:
	await run_seq(seq)
	if is_instance_valid(v):
		v.aura_off(0.2)
		v.face_flip(false)
		v.set_alpha(1.0)
		if v.off.length() > 0.5 or v.lift > 0.5:
			v.lift = 0.0
			await b._retreat(actor, 0.25 * tempo, 12.0)
		v.rest_pose()
	_running = false


func op_stream(st: Dictionary) -> void:
	var c := BattleFx.colors(gs(st, "c", el if el != "none" else "fire"))
	var a := pos(gs(st, "from", "hand"), null, st)
	var aim := mid_of(false)
	var d := (aim - a).normalized()
	var dist := a.distance_to(aim)
	var p := BattleFx.spawn_particles(fx_parent(), a, {"amount": int(gf(st, "amount", 70)), "one_shot": false, "explosive": 0.0, "colors": [c[1], c[0], c[2]], "dir": d, "spread": gf(st, "spread", 12.0), "vmin": dist * 1.6, "vmax": dist * 2.2, "gravity": Vector2(0, -20), "life": 0.55, "smin": 2, "smax": 4, "add": true, "z": 3})
	var dur := gf(st, "dur", 0.7) * tempo
	var n := maxi(1, int(dur / 0.12))
	var name := gs(st, "n", "")
	for k in n:
		if name != "":
			for tv in tviews():
				BattleFx.sprite(fx_parent(), name, tv.center() + Vector2(randf_range(-10, 10), randf_range(-12, 8)), {"s": gf(st, "s", 0.7), "z": 3})
		b.shake(1.5, 0.1)
		await b.wait(dur / float(n))
	p.emitting = false
	p.get_tree().create_timer(0.8, false).timeout.connect(p.queue_free)
