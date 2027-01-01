extends Node

const SHOTS := "/home/user/spec/godot_shots"
const MEMBERS := ["aren", "brann", "sef", "mira", "kael", "tova", "lyra", "varrick"]
const SETS := [["aren", "brann", "mira", "sef"], ["aren", "kael", "tova", "lyra"], ["sef", "kael", "mira", "tova"], ["aren", "mira", "tova", "brann"]]
const BUDGET := 7.0
const BUDGET_BIG := 12.0
const SHOT_KEYS := {
	"aren_lamina_rubra": "aren_lamina", "ult_aren_chama_aurora": "aren_ultimate",
	"brann_golpe_escudo": "brann_escudo", "brann_terremoto": "brann_terremoto",
	"sef_rajada": "sef_rajada", "sef_lamina_sombria": "sef_sombria",
	"mira_cura_coletiva": "mira_cura", "mira_raio_arcano": "mira_raio",
	"kael_chuva_flechas": "kael_chuva", "kael_flecha_perfurante": "kael_perfurante",
	"tova_esmagar": "tova_esmagar", "tova_redemoinho": "tova_redemoinho",
	"lyra_chuva_estelar": "lyra_estelar", "lyra_luz_boreal": "lyra_boreal",
	"combo_forja_da_aurora": "combo_forja",
	"lobo_cinzento:e_mordida": "wolf_bite", "limo_orvalho:e_golpe_lodo": "slime_bounce",
	"golem_seixo:e_pancada_pedra": "golem_slam", "harpia_menor:e_mergulho": "harpy_dive",
	"esqueleto_mineiro:e_corte_bandido": "undead_slash", "caranguejo_cinza:e_pinca": "crab_pincer",
	"mago_rubro:e_bola_fogo": "mage_fireball",
	"lobo_alfa:e_alfa_dilacerar": "boss_alfa", "golem_cristal:e_golem_estilhacos": "boss_golem",
	"caelum_arauto:e_caelum_noite_cinzenta": "boss_caelum", "phase:caelum_arauto": "boss_caelum_phase",
}

var tree: SceneTree
var battle: Node
var shots := false
var only := ""
var part := 0
var parts := 1
var ok := 0
var fails: Array = []
var slow: Array = []
var missing: Array = []
var worst := 0.0
var fps_min := 999.0
var capturing := ""
var cap_n := 0
var done_flag := false


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	shots = DisplayServer.get_name() != "headless"
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--only="):
			only = str(a).substr(7)
		if str(a).begins_with("--part="):
			var pt := str(a).substr(7).split("/")
			part = int(pt[0]) - 1
			parts = maxi(1, int(pt[1]))
	await tree.process_frame
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1 if shots else 4
	Settings.battle_anim = "full"
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 20)
	for m in MEMBERS:
		if m != "aren":
			Party.recruit(m, 20)
	for m in MEMBERS:
		var mm: Dictionary = Party.member(m)
		if mm.is_empty():
			continue
		for sid in Db.skills:
			if str(sid).begins_with(m + "_"):
				mm["skills"][sid] = 1
	_tutorial_watch()
	_fps_watch()
	check_data()
	if only == "" or only == "party":
		for i in SETS.size():
			if i % parts != part:
				continue
			await party_set(SETS[i], i)
	if only == "" or only == "enemies":
		await enemy_pass()
	if not shots:
		Settings.speed = 1
		Settings.battle_anim = "fast"
		Settings.apply()
		if part == 0:
			await fast_pass()
		Settings.battle_anim = "full"
	print("BATTLE_ANIMS ok=%d fails=%d slow=%d missing=%d worst=%.2fs fps_min=%.0f" % [ok, fails.size(), slow.size(), missing.size(), worst, fps_min if fps_min < 999.0 else -1.0])
	if not fails.is_empty():
		print("BATTLE_ANIMS fails: ", fails)
	if not slow.is_empty():
		print("BATTLE_ANIMS slow: ", slow)
	if not missing.is_empty():
		print("BATTLE_ANIMS missing: ", missing)
	tree.quit(0 if fails.is_empty() and slow.is_empty() and missing.is_empty() else 1)


func is_ultimate(sid: String) -> bool:
	var sk: Dictionary = Db.skills[sid]
	return str(sk.get("ultimate_of", "")) != "" or str(sk.get("ultimate_for", "")) != ""


func check_data() -> void:
	var D := BattleAnim.db()
	for sid in Db.skills:
		var s := str(sid)
		var owner := s.split("_")[0]
		if is_ultimate(s) and D.get("ultimates", {}).has(s):
			continue
		if owner in MEMBERS and not D.get("skills", {}).has(s) and s != "sef_recibo_falso":
			missing.append(s)
	for cid in Db.combos:
		if not D.get("combos", {}).has(str(cid)):
			missing.append("combo:" + str(cid))
	var fams := {}
	for eid in Db.enemies:
		fams[Combat.sprite_type(Db.enemies[eid])] = true
	for f in fams:
		if not D.get("families", {}).has(str(f)):
			missing.append("family:" + str(f))
	for eid in Db.enemies:
		var e: Dictionary = Db.enemies[eid]
		if not bool(e.get("boss", false)):
			continue
		for sid in boss_skills(e):
			var sk: Dictionary = Db.skills.get(sid, {})
			if bool(sk.get("charged", false)) and not D.get("skills", {}).has(sid) and not D.get("enemies", {}).get(str(eid), {}).has(sid):
				missing.append("boss:%s:%s" % [eid, sid])
	for m in MEMBERS:
		var mm: Dictionary = Party.member(m)
		if not mm.is_empty() and not D.get("basic", {}).has(m):
			missing.append("basic:" + m)


func boss_skills(e: Dictionary) -> Array:
	var out: Array = (e.get("skills", []) as Array).duplicate()
	for ph in e.get("phases", []):
		if ph is Dictionary:
			for s in ph.get("addSkills", []):
				if not out.has(s):
					out.append(s)
	return out


func start(enemies: Array, party: Array) -> bool:
	Party.set_active(party)
	for m in Party.active():
		Stats.heal_full(m)
	var old := tree.current_scene
	Game.start_battle({"enemies": enemies, "bg": "field", "can_flee": false, "keep_bg": true})
	var n := 0
	while n < 80:
		await sleep(0.1)
		n += 1
		var cs := tree.current_scene
		if cs != null and cs != old and cs.has_signal("menu_opened") and cs.started:
			break
	battle = tree.current_scene
	if battle == null or not battle.has_signal("menu_opened"):
		fails.append("battle_start:" + str(enemies))
		return false
	battle.auto_defense = "fail"
	await sleep(0.4)
	if old != null and is_instance_valid(old) and old.has_signal("menu_opened"):
		old.queue_free()
	return true


func refill() -> void:
	for u in battle.all_units():
		u["hp"] = u["stats"]["hp"]
		u["mp"] = u["stats"].get("mp", 0)
		u["sp"] = u["stats"].get("sp", 0)
		u["alive"] = true
		u["stun"] = 0
		u["guard"] = false
		var v: BattleUnit = battle.view(u)
		if v:
			if v.dead_done or v.gone:
				v.revive()
			v.off = Vector2.ZERO
			v.lift = 0.0
			v.hp_hold = 0.0
			v.set_alpha(1.0)
			v.rest_pose()
	battle.darken.color.a = 0.0
	battle.cam_z = 1.0


func capture(key: String) -> void:
	if not shots or not SHOT_KEYS.has(key):
		return
	var tag: String = SHOT_KEYS[key]
	DirAccess.make_dir_recursive_absolute(SHOTS)
	var i := 0
	while capturing == key and i < 40:
		await sleep(0.13 if i > 0 else 0.25)
		if capturing != key:
			break
		i += 1
		var img := get_viewport().get_texture().get_image()
		img.save_png("%s/anim3_%s_%02d.png" % [SHOTS, tag, i])


func timed(key: String, big: bool, c: Callable) -> void:
	if shots and not SHOT_KEYS.has(key):
		return
	refill()
	await sleep(0.05)
	done_flag = false
	capturing = key
	capture(key)
	var t0 := Time.get_ticks_msec()
	_runner(c)
	var limit := (BUDGET_BIG if big else BUDGET) * 3.0
	while not done_flag:
		await tree.process_frame
		if float(Time.get_ticks_msec() - t0) / 1000.0 * Engine.time_scale > limit:
			break
	var el := float(Time.get_ticks_msec() - t0) / 1000.0 * Engine.time_scale
	capturing = ""
	if not done_flag:
		fails.append("timeout:" + key)
		return
	worst = maxf(worst, el)
	if el > (BUDGET_BIG if big else BUDGET):
		slow.append("%s=%.1f" % [key, el])
	ok += 1
	print("BATTLE_ANIMS item %s %.1f" % [key, el])
	await sleep(0.15)


func _runner(c: Callable) -> void:
	await c.call()
	done_flag = true


func unit_of(mid: String) -> Dictionary:
	for u in battle.allies:
		if str(u.get("member_id", "")) == mid:
			return u
	return {}


func party_set(party: Array, idx: int) -> void:
	var foes := ["golem_seixo", "lobo_cinzento", "limo_orvalho"] if idx % 2 == 0 else ["sentinela_celeste", "javali_cinza"]
	if not await start(foes, party):
		return
	for m in party:
		if idx > 0 and SETS.slice(0, idx).any(func(s): return s.has(m)):
			continue
		var u := unit_of(m)
		if u.is_empty():
			fails.append("member_missing:" + m)
			continue
		await timed("basic_" + m, false, func(): await battle._do_skill(u, {"info": Combat.basic_attack(u), "targets": []}))
		for sid in Db.skills:
			if not str(sid).begins_with(m + "_"):
				continue
			var info := Combat.skill_info(u, str(sid), 1)
			if info.is_empty():
				continue
			var big := is_ultimate(str(sid))
			await timed(str(sid), big, func(): await battle._do_skill(u, {"info": info, "targets": []}))
			if big:
				var uinfo := info.duplicate()
				uinfo["ultimate"] = true
				uinfo["spends_fulgor"] = true
				u["fulgor"] = Combat.FULGOR_MAX
				await timed("ult_" + str(sid), true, func(): await battle._do_ultimate(u, {"info": uinfo, "targets": []}))
	for cid in Db.combos:
		var c: Dictionary = Db.combos[cid]
		var mem: Array = c.get("members", [])
		if not mem.all(func(x): return party.has(x)):
			continue
		if idx > 0 and SETS.slice(0, idx).any(func(s): return mem.all(func(x): return s.has(x))):
			continue
		var units: Array = []
		for x in mem:
			units.append(unit_of(str(x)))
		await timed("combo_" + str(cid), true, func(): await battle._do_combo(units[0], {"members": units, "combo_id": str(cid), "targets": []}))


func enemy_groups() -> Array:
	var seen := {}
	var groups: Array = []
	var cur: Array = []
	for eid in Db.enemies:
		var e: Dictionary = Db.enemies[eid]
		var boss := bool(e.get("boss", false))
		var fam := Combat.sprite_type(e)
		var sk := boss_skills(e) if boss else (e.get("skills", []) as Array)
		var need := boss
		for s in sk:
			if not seen.has(fam + ":" + str(s)):
				need = true
		if not seen.has(fam + ":basic"):
			need = true
		for key in SHOT_KEYS:
			if str(key).begins_with(str(eid) + ":") or str(key) == "phase:" + str(eid):
				need = true
		if not need:
			continue
		for s in sk:
			seen[fam + ":" + str(s)] = true
		seen[fam + ":basic"] = true
		if boss:
			groups.append([eid])
		else:
			cur.append(eid)
			if cur.size() >= 3:
				groups.append(cur)
				cur = []
	if not cur.is_empty():
		groups.append(cur)
	return groups


func enemy_pass() -> void:
	var groups := enemy_groups()
	print("BATTLE_ANIMS groups=%d" % groups.size())
	for gi in groups.size():
		if gi % parts != part:
			continue
		var grp: Array = groups[gi]
		if shots and not grp.any(func(x): return SHOT_KEYS.keys().any(func(k): return str(k).begins_with(str(x) + ":") or str(k) == "phase:" + str(x))):
			continue
		if not await start(grp, ["aren", "brann", "mira", "sef"]):
			continue
		for e in battle.enemies.duplicate():
			var def: Dictionary = Db.enemies.get(str(e["id"]), {})
			if str(e["id"]) not in grp:
				continue
			var eid := str(e["id"])
			await timed(eid + ":basic", false, func(): await battle._do_skill(e, {"info": Combat.basic_attack(e), "targets": []}))
			var sk := boss_skills(def) if bool(def.get("boss", false)) else (def.get("skills", []) as Array)
			for sid in sk:
				var info := Combat.skill_info(e, str(sid), 1)
				if info.is_empty():
					continue
				var big := bool(info.get("charged", false))
				await timed(eid + ":" + str(sid), big, func(): await battle._do_skill(e, {"info": info, "targets": []}))
			if bool(def.get("boss", false)) and not (def.get("phases", []) as Array).is_empty():
				var ps := BattleAnim.phase_spec(e)
				await timed("phase:" + eid, true, func():
					var pa := BattleAnim.new(battle)
					pa.setup(e, {}, [])
					pa.vars = (ps.get("vars", {}) as Dictionary).duplicate()
					await pa.run_seq(ps.get("seq", []))
					await pa.finish())


func fast_pass() -> void:
	if not await start(["lobo_alfa", "limo_orvalho"], ["aren", "kael", "tova", "sef"]):
		return
	var u := unit_of("aren")
	var info := Combat.skill_info(u, "aren_chama_aurora", 1)
	var full_t := 0.0
	var fast_t := 0.0
	for mode in ["full", "fast"]:
		Settings.battle_anim = mode
		refill()
		var t0 := Time.get_ticks_msec()
		await battle._do_skill(u, {"info": info, "targets": []})
		var el := float(Time.get_ticks_msec() - t0) / 1000.0
		if mode == "full":
			full_t = el
		else:
			fast_t = el
	print("BATTLE_ANIMS tempo full=%.2fs fast=%.2fs" % [full_t, fast_t])
	if fast_t >= full_t * 0.85:
		fails.append("fast_mode_not_faster")
	ok += 1


func _fps_watch() -> void:
	var frames := 0
	while true:
		await sleep(0.5)
		frames += 1
		if shots and frames > 6 and capturing != "":
			fps_min = minf(fps_min, Engine.get_frames_per_second())


func _tutorial_watch() -> void:
	while true:
		await sleep(0.1)
		if Tutorial.is_open():
			Tutorial.close_now()
