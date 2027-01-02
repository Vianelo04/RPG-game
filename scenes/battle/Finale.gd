class_name Finale
extends RefCounted

const ROUNDS := 3
const NEXT := "caelum_arauto"
const CASTERS := ["mira", "lyra", "kael"]
const REST := [Vector2(560, 210), Vector2(584, 240), Vector2(392, 292), Vector2(300, 286)]
const PURPLE := Color("#a05aff")
const ASH := Color("#c8b8e0")

var b: Node
var stage := 1
var beaten: Array = []
var fallen: Array = []
var _bars: Control


func _init(battle: Node) -> void:
	b = battle
	stage = clampi(int(b.opts.get("finale_stage", 1)), 1, 3)


func prepare() -> void:
	var boss: Dictionary = b.enemies[0]
	if stage == 1:
		boss["veil"] = true
		boss["hold"] = true
		_hold(true)
	elif stage == 2:
		boss["hold"] = true
	else:
		beaten = [boss]
		b.set_bg("void")
		_swap_boss()
		Legend.awaken_hero(b.allies)
		_solo()


func hero() -> Dictionary:
	for a in b.allies:
		if str(a.get("member_id", "")) == Legend.hero_id():
			return a
	return {}


func friends() -> Array:
	var h := hero()
	return b.allies.filter(func(a): return a != h)


func due() -> bool:
	if stage == 1:
		return b.round_n >= ROUNDS and b.phase != "resolve"
	return stage == 2 and int(b.enemies[0]["hp"]) <= 1


func step() -> void:
	b.phase = "scene"
	b.hud.close_menu()
	for e in b.enemies:
		b._clear_telegraph(e)
	b.enemy_plan = []
	b.current = {}
	if stage == 1:
		await _to_second()
	else:
		await _to_third()
	b.phase = ""
	Game.battle_ctx.get("opts", {})["finale_stage"] = stage


func victory() -> void:
	b.enemies = beaten + b.enemies
	if fallen.is_empty():
		return
	for a in fallen:
		a["alive"] = true
		a["hp"] = maxi(1, int(a["stats"]["hp"] * 0.5))
		var v: BattleUnit = b.view(a)
		if v == null:
			continue
		v.base_tint = Color.WHITE
		v.revive()
		BattleFx.beam(b.fx_root, v.feet() + Vector2(v.cx(), 0), BattleFx.colors("holy"), 22, 180, 0.8)
		BattleFx.burst(b.fx_root, v.center(), "heal", 14)
	Sfx.play("heal")
	await b.wait(1.0)
	for a in fallen:
		if b.view(a):
			b.view(a).pose("victory")


func _hold(on: bool) -> void:
	for a in b.allies + b.benched:
		a["hold"] = on


func _say(u: Dictionary, key: String) -> void:
	await b.hud.boss_line(u, I18n.t(key))


func _open() -> void:
	b.hud.set_intro(true, true)
	b.hud.banner("")
	_bars = Control.new()
	_bars.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.hud.add_child(_bars)
	b.hud.move_child(_bars, 0)
	for y in [-28.0, 360.0]:
		var r := ColorRect.new()
		r.color = Color("#05040a")
		r.size = Vector2(640, 28)
		r.position = Vector2(0, y)
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_bars.add_child(r)
		r.create_tween().tween_property(r, "position:y", 0.0 if y < 0.0 else 332.0, 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	await b.wait(0.45)


func _close() -> void:
	for r in _bars.get_children():
		r.create_tween().tween_property(r, "position:y", -28.0 if r.position.y < 100.0 else 360.0, 0.3)
	await b.wait(0.3)
	_bars.queue_free()
	b.hud.rebuild_cards()
	b.hud.refresh_all()
	b.hud.set_intro(false, true)


func _dark(a: float, d: float) -> void:
	b.create_tween().tween_property(b.darken, "color:a", a, d)


func _beside(v: BattleUnit, t: BattleUnit, gap: float = 46.0, side: float = 0.0) -> Vector2:
	var s := side if side != 0.0 else -v.facing
	return Vector2(t.position.x + t.cx() + s * gap - v.cx(), t.position.y) - v.home


func _gone(v: BattleUnit) -> void:
	v.afterimage(b.units_root, Color(0.7, 0.5, 1.0, 0.6))
	BattleFx.sprite(b.fx_root, "smoke", v.center(), {"s": 1.0, "mod": Color(0.75, 0.65, 0.9, 0.8)})
	Sfx.play("cursor", 1.7)
	var tw := v.create_tween()
	tw.tween_method(v.set_alpha, 1.0, 0.0, 0.07)
	await tw.finished


func _appear(v: BattleUnit, off: Vector2, flip: bool = false) -> void:
	v.off = off
	v.face_flip(flip)
	v._apply()
	v.afterimage(b.units_root, Color(0.7, 0.5, 1.0, 0.6))
	var tw := v.create_tween()
	tw.tween_method(v.set_alpha, 0.0, 1.0, 0.06)
	await tw.finished


func _strike(v: BattleUnit, t: BattleUnit, dir: float, power: float) -> void:
	v.frame("attack", 2)
	BattleFx.arc(b.fx_root, v.center() + Vector2(dir * 14.0, -4), dir, {"r": 46.0, "w": 14.0, "a0": -2.6, "a1": 1.3, "col": PURPLE, "core": Color.WHITE, "life": 0.28, "z": 4})
	BattleFx.impact(b.fx_root, t.center(), "dark", 44.0, dir, true)
	BattleFx.spikes(b.fx_root, t.center(), Color("#ffe9ff"), 52.0 * power, 0.22, 16)
	t.hurt(dir, 1.6 * power, "dark", true)
	b.shake(5.0 * power, 0.35)
	Sfx.play("crit", 0.8)
	await b.hitstop(0.09)


func _home(v: BattleUnit) -> void:
	v.face_flip(false)
	v.pose("idle")
	await v.move_to(Vector2.ZERO, 0.28, 10.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	v.lift = 0.0


func _to_second() -> void:
	var boss: Dictionary = b.enemies[0]
	var bv: BattleUnit = b.view(boss)
	var h := hero()
	var hv: BattleUnit = b.view(h)
	Music.stop(0.8)
	await _open()
	await _say(boss, "lg_fin_1a")
	await _say(h, "lg_fin_1b")
	Music.play("boss")
	var i := 0
	for f in friends():
		if str(f["member_id"]) in CASTERS:
			await _spell_fails(b.view(f), bv)
		else:
			await _rush_fails(b.view(f), bv, i)
		i += 1
	await _duel(hv, bv)
	await _say(boss, "lg_fin_1c")
	await _say(h, "lg_fin_1d")
	boss["veil"] = false
	for k in ["buffs", "dots"]:
		boss[k] = []
	_hold(false)
	for a in b.allies + b.benched:
		a["hp"] = int(a["stats"]["hp"])
		a["mp"] = int(a["stats"]["mp"])
		a["sp"] = int(a["stats"]["sp"])
		a["stun"] = 0
		a["dots"] = []
		a["buffs"] = a["buffs"].filter(func(x): return int(x["pct"]) > 0)
	for a in b.allies:
		BattleFx.burst(b.fx_root, b.view(a).center(), "heal", 14)
	Sfx.play("heal")
	stage = 2
	await _close()
	b.hud.banner(I18n.t("lg_fin_1e"), UiKit.GOLD, 2.2)
	await b.wait(1.0)


func _rush_fails(v: BattleUnit, bv: BattleUnit, i: int) -> void:
	v.frame("dash", 0)
	Sfx.play("cursor", 0.8)
	await v.move_to(_beside(v, bv, 48.0, 1.0), 0.24, 0.0, Tween.TRANS_QUAD, Tween.EASE_IN).finished
	v.frame("attack", 3)
	if i % 2 == 0:
		await _gone(bv)
		BattleFx.arc(b.fx_root, v.center() + Vector2(-16, -4), -1.0, {"r": 38.0, "w": 9.0, "a0": -2.4, "a1": 1.0, "col": Color("#bfe6ff"), "core": Color.WHITE, "life": 0.24, "z": 4})
		Sfx.play("cursor", 1.4)
		await b.wait(0.16)
		await _appear(bv, _beside(bv, v, 50.0, 1.0), true)
		await _strike(bv, v, -1.0, 0.8)
		await b.wait(0.25)
		await _gone(bv)
		bv.pose("idle")
		await _appear(bv, Vector2.ZERO)
	else:
		bv.pose("cast")
		BattleFx.bubble(b.fx_root, bv.feet() + Vector2(bv.cx(), 0), ASH, 52.0, 0.5)
		BattleFx.ring(b.fx_root, bv.center(), PURPLE, 10, 90, 0.4, 0.8, 4)
		b.popup(bv.u, "0", Color("#a8a8b8"), false, 0.0, I18n.t("lg_veil_tag"), ASH)
		Sfx.play("buff", 0.6)
		b.shake(3.0, 0.2)
		await b.wait(0.22)
		BattleFx.sprite(b.fx_root, "nova_dark", bv.center(), {"s": 1.2})
		v.hurt(1.0, 1.6, "dark", true)
		Sfx.play("hit", 0.7)
		await b.wait(0.25)
	await _home(v)
	bv.pose("idle")


func _spell_fails(v: BattleUnit, bv: BattleUnit) -> void:
	v.pose("cast")
	BattleFx.sprite(b.fx_root, "circle_arcane", v.feet() + Vector2(v.cx(), 0), {"s": 1.0, "life": 0.6})
	Sfx.play("magic")
	await b.wait(0.4)
	for k in 3:
		BattleFx.projectile(b.fx_root, v.center() + Vector2(-20, -10 + k * 8), bv.center() + Vector2(50, -16 + k * 16), "holy", 0.26, 10.0 - k * 10.0)
		await b.wait(0.12)
	bv.pose("cast")
	await b.wait(0.12)
	BattleFx.bubble(b.fx_root, bv.feet() + Vector2(bv.cx(), 0), ASH, 56.0, 0.6)
	BattleFx.burst(b.fx_root, bv.center() + Vector2(48, 0), "dark", 24)
	b.popup(bv.u, "0", Color("#a8a8b8"), false, 0.0, I18n.t("lg_veil_tag"), ASH)
	Sfx.play("debuff", 0.8)
	await b.wait(0.2)
	BattleFx.projectile(b.fx_root, bv.center() + Vector2(40, 0), v.center(), "dark", 0.22, 0.0)
	await b.wait(0.22)
	BattleFx.impact(b.fx_root, v.center(), "dark", 40.0, 1.0, true)
	v.hurt(1.0, 1.5, "dark", true)
	b.shake(4.0, 0.3)
	Sfx.play("crit", 0.8)
	await b.wait(0.4)
	v.pose("idle")
	bv.pose("idle")


func _duel(hv: BattleUnit, bv: BattleUnit) -> void:
	_dark(0.45, 0.3)
	hv.z_index = 12
	bv.z_index = 11
	var spots := [Vector2(320, 238), Vector2(210, 150), Vector2(430, 170), Vector2(300, 118), Vector2(330, 244)]
	for i in spots.size():
		var p: Vector2 = spots[i]
		var side := 1.0 if i % 2 == 0 else -1.0
		await _gone(bv)
		_gone(hv)
		await b.wait(0.05)
		var lift := maxf(0.0, 240.0 - p.y)
		for x in [[hv, side], [bv, -side]]:
			var v: BattleUnit = x[0]
			var s: float = x[1]
			v.lift = lift
			v.frame("attack", 1 + i % 3)
			_appear(v, Vector2(p.x + s * 30.0 - v.cx(), 240.0) - v.home, s == v.facing)
		await b.wait(0.07)
		var mid := Vector2(p.x, 240.0 - lift - hv.height() * 0.55)
		BattleFx.spikes(b.fx_root, mid, Color("#fff3c8"), 58.0, 0.22, 18)
		BattleFx.ring(b.fx_root, mid, PURPLE, 6, 84, 0.35, 0.8, 3)
		BattleFx.burst(b.fx_root, mid, "hit", 18, 1.5)
		b.shake(4.0 + i, 0.25)
		Sfx.play("crit", 0.9 + i * 0.12)
		await b.hitstop(0.07)
		await b.wait(0.13)
	bv.lift = 0.0
	hv.lift = 0.0
	hv.frame("attack", 1)
	BattleFx.sprite(b.fx_root, "glint", hv.hand(), {"s": 4.0})
	BattleFx.ring(b.fx_root, hv.hand(), Color("#7df5e6"), 4, 70, 0.7, 1.0, 3)
	hv.flash(Color("#7df5e6"), 0.6, 0.7)
	Sfx.play("magic", 1.5)
	await b.cam_zoom(hv.center(), 1.35, 0.35)
	await b.wait(0.45)
	hv.frame("attack", 3)
	BattleFx.arc(b.fx_root, hv.center() + Vector2(-20, 0), -1.0, {"r": 58.0, "w": 18.0, "a0": -2.7, "a1": 1.4, "col": Color("#7df5e6"), "core": Color.WHITE, "life": 0.4, "z": 5})
	bv.hurt(-1.0, 2.0, "holy", true)
	b._veil_break(bv.u)
	await b.hitstop(0.2)
	await b.cam_reset(0.3)
	_dark(0.0, 0.4)
	hv.z_index = 0
	bv.z_index = 0
	_home(hv)
	await _home(bv)


func _to_third() -> void:
	b._legend_hero_back()
	var old: Dictionary = b.enemies[0]
	var ov: BattleUnit = b.view(old)
	var h := hero()
	for a in b.allies:
		if not a["alive"]:
			a["alive"] = true
			a["hp"] = 1
			b.view(a).revive()
	Music.stop(0.8)
	ov.frame("hurt", 0)
	ov.squash(1.1, 0.9, 0.3)
	b.shake(5.0, 0.5)
	Sfx.play("hit", 0.6)
	await _open()
	await _say(h, "lg_fin_2a")
	await _say(old, "lg_fin_2b")
	await _ash_rise(ov)
	beaten = [old]
	var boss := _swap_boss()
	await b.hud.boss_intro(boss)
	Music.play("boss")
	var list := friends()
	for i in list.size():
		if i == list.size() - 1:
			_dark(0.3, 0.3)
			await _say(list[i], "lg_fin_2c")
		await _fell(list[i], b.view(boss), i)
	var hv: BattleUnit = b.view(h)
	Music.stop(1.0)
	await b.cam_zoom(hv.center(), 1.3, 0.4)
	await _say(h, "lg_fin_2d")
	await b.cam_reset(0.3)
	await _last_blow(h, hv, b.view(boss))
	await _say(boss, "lg_fin_2e")
	_dark(1.0, 0.7)
	await b.wait(0.8)
	var form := Legend.form_index(Legend.current()) + 1
	Legend.awaken_hero(b.allies)
	_solo()
	b.darken.color.a = 0.35
	await AwakenScene.play(b.hud, {
		"form": form, "friends": fallen.map(func(a): return str(a["member_id"])), "hero": Legend.hero_id(), "hero_name": h["name"],
		"line1": I18n.t("lg_awake_1"), "line2": I18n.t("lg_awake_2"), "vow": I18n.t("lg_awake_vow"),
		"song": I18n.t("lg_awake_song"), "song_name": Db.char_name("lyra"),
		"title": I18n.t("lg_awake_title"), "sword_name": Db.item_name(Legend.awakened_id()),
	})
	hv.pose("victory")
	hv.aura_on("aura_gold", 1.4)
	BattleFx.beam(b.fx_root, hv.feet() + Vector2(hv.cx(), 0), BattleFx.colors("holy"), 30, 220, 0.9)
	await b.wait(0.5)
	await _say(boss, "lg_awake_3")
	_dark(0.0, 0.4)
	hv.aura_off(0.6)
	hv.rest_pose()
	stage = 3
	await _close()
	b.hud.banner(I18n.t("lg_fin_3"), UiKit.GOLD, 3.0, h)
	await b.wait(1.4)


func _ash_rise(v: BattleUnit) -> void:
	_dark(0.55, 0.8)
	v.aura_on("aura_purple", 1.6)
	Sfx.play("encounter", 0.5)
	for i in 4:
		BattleFx.spawn_particles(b.fx_root, v.center(), {"amount": 60, "colors": [Color("#e8e0f0"), Color("#8a7a9a"), Color("#3a2f4a")], "vmin": 4, "vmax": 20, "ring": 150.0 - i * 24.0, "radial": -210.0, "tangent": 170.0, "gravity": Vector2(0, -30), "life": 1.1, "smin": 1, "smax": 3, "explosive": 0.3})
		b.shake(2.0 + i * 2.0, 0.5)
		Sfx.play("debuff", 0.6 + i * 0.1)
		await b.wait(0.42)
	BattleFx.sprite(b.fx_root, "pillar_dark", v.feet() + Vector2(v.cx(), 0), {"s": Vector2(2.2, 2.0), "anchor": "bottom"})
	b.shake(9.0, 0.7)
	Sfx.play("crit", 0.5)
	await b.wait(0.25)
	var w := ColorRect.new()
	w.color = Color(0.93, 0.9, 1.0, 0.0)
	w.size = Vector2(640, 360)
	w.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.hud.add_child(w)
	var tw := w.create_tween()
	tw.tween_property(w, "color:a", 1.0, 0.18)
	await tw.finished
	b.set_bg("void")
	b.darken.color.a = 0.0
	var out := w.create_tween()
	out.tween_interval(0.12)
	out.tween_property(w, "color:a", 0.0, 0.6)
	out.tween_callback(w.queue_free)


func _swap_boss() -> Dictionary:
	var old: Dictionary = b.enemies[0]
	old["alive"] = false
	old["hp"] = 0
	var nu := Legend.solo_boss(Combat.make_enemy(NEXT, 0))
	b.view(old).queue_free()
	b.views.erase(int(old["uid"]))
	b.enemies = [nu]
	Combat.place_enemies(b.enemies)
	b._make_view(nu)
	b.layout()
	return nu


func _fell(f: Dictionary, bv: BattleUnit, i: int) -> void:
	var v: BattleUnit = b.view(f)
	if i % 2 == 0:
		await _gone(bv)
		await _appear(bv, _beside(bv, v, 50.0, -1.0))
		bv.frame("attack", 0)
		v.pose("guard")
		await b.wait(0.14)
		await _strike(bv, v, 1.0, 1.2)
	else:
		bv.pose("cast")
		BattleFx.sprite(b.fx_root, "circle_dark", v.feet() + Vector2(v.cx(), 0), {"s": 1.1, "life": 0.6})
		Sfx.play("magic", 0.6)
		await b.wait(0.4)
		BattleFx.sprite(b.fx_root, "pillar_dark", v.feet() + Vector2(v.cx(), 0), {"s": Vector2(1.5, 1.7), "anchor": "bottom"})
		BattleFx.impact(b.fx_root, v.center(), "dark", 50.0, 1.0, true)
		b.shake(7.0, 0.4)
		Sfx.play("crit", 0.6)
	v.last_dir = 1.0
	f["hp"] = 0
	f["alive"] = false
	b._fell(f)
	await b.wait(0.4)
	if bv.off != Vector2.ZERO:
		await _gone(bv)
		bv.pose("idle")
		await _appear(bv, Vector2.ZERO)
	await b.wait(0.15)
	bv.pose("idle")


func _last_blow(h: Dictionary, hv: BattleUnit, bv: BattleUnit) -> void:
	hv.frame("dash", 0)
	Sfx.play("magic", 1.2)
	hv.afterimage(b.units_root)
	await hv.move_to(_beside(hv, bv, 52.0, 1.0), 0.26, 0.0, Tween.TRANS_QUAD, Tween.EASE_IN).finished
	hv.frame("attack", 3)
	bv.pose("cast")
	var mid := (hv.center() + bv.center()) * 0.5
	BattleFx.bubble(b.fx_root, bv.feet() + Vector2(bv.cx(), 0), ASH, 58.0, 1.0)
	BattleFx.spikes(b.fx_root, mid, Color("#fff3c8"), 60.0, 0.3, 18)
	b.shake(4.0, 0.6)
	Sfx.play("crit", 1.2)
	b.cam_zoom(mid, 1.35, 0.25)
	for k in 5:
		BattleFx.burst(b.fx_root, mid, "hit", 8, 1.2)
		await b.wait(0.12)
	bv.frame("attack", 2)
	BattleFx.sprite(b.fx_root, "nova_dark", mid, {"s": 1.8})
	BattleFx.flash_rect(b.fx_root, Color(0.8, 0.7, 1.0, 0.7), 0.3)
	b.shake(10.0, 0.6)
	Sfx.play("crit", 0.5)
	b.cam_reset(0.3)
	hv.last_dir = 1.0
	h["hp"] = 0
	h["alive"] = false
	b._fell(h)
	await hv.move_to(Vector2.ZERO, 0.4, 0.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	await b.wait(0.9)
	bv.pose("idle")


func _solo() -> void:
	var h := hero()
	fallen = b.benched + friends()
	b.benched = fallen.duplicate()
	b.allies = [h]
	h["slot"] = 0
	h["row"] = "front"
	h["lane"] = 1
	Combat.update_rows(b.allies)
	var i := 0
	for a in fallen:
		a["alive"] = false
		a["hp"] = 0
		var v: BattleUnit = b.view(a)
		if v == null or not v.visible or v.gone:
			continue
		if not v.dead_done:
			v.dead_done = true
			v._lie_now()
		v.base_tint = Color(0.55, 0.52, 0.68)
		v.set_tint(v.base_tint)
		var p: Vector2 = REST[i % REST.size()]
		v.home = Vector2(roundf(p.x - v.cx()), p.y)
		v.kb = Vector2.ZERO
		v._apply()
		i += 1
	b._ally_layout()
	var hv: BattleUnit = b.view(h)
	if hv.dead_done:
		hv.revive()
	hv.wear("aren_alvorada")
	hv._apply()
	b.hud.rebuild_cards()
	b.hud.refresh_all()
