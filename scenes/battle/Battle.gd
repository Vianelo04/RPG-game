extends Node2D

signal menu_opened(actor: Dictionary)
signal turn_started(actor: Dictionary)
signal battle_ended(result: String)
signal round_started(n: int)
signal action_started(entry: Dictionary)
signal defense_prompt(ally: Dictionary)
signal confirm_opened

const ROW_FRONT_X := 436.0
const ROW_BACK_X := 604.0
const ROW_STEP := 47.0
const ROW_FULL_STEP := 55.0
const ROW_YS := [232.0, 250.0]
const ENEMY_SLOTS := {
	1: [Vector2(196, 252)],
	2: [Vector2(266, 242), Vector2(112, 262)],
	3: [Vector2(278, 234), Vector2(172, 262), Vector2(68, 238)],
	4: [Vector2(286, 232), Vector2(208, 262), Vector2(124, 234), Vector2(48, 262)],
	5: [Vector2(288, 236), Vector2(226, 262), Vector2(160, 236), Vector2(96, 262), Vector2(38, 236)],
	6: [Vector2(290, 236), Vector2(236, 262), Vector2(180, 236), Vector2(124, 262), Vector2(70, 236), Vector2(24, 262)],
}
const MAP_ROWS := [236.0, 250.0, 228.0, 246.0, 232.0, 250.0]
const MAP_FRONT := 238.0
const MAP_LEFT := 14.0
const BOSS_SLOT := Vector2(148, 262)
const BOSS_ESCORTS := [Vector2(296, 234), Vector2(334, 262), Vector2(276, 270), Vector2(36, 238)]
const AMBIENT := {
	"field": {"colors": [Color("#fff6c8"), Color("#e8f0a0")], "gravity": Vector2(6, -4), "amount": 14},
	"forest": {"colors": [Color("#e8ff9a"), Color("#a8f06a")], "gravity": Vector2(0, -3), "amount": 18, "add": true},
	"cave": {"colors": [Color("#b8f0ff"), Color("#7ac8ff")], "gravity": Vector2(0, 4), "amount": 16, "add": true},
	"town": {"colors": [Color("#ffe8c8"), Color("#f0c890")], "gravity": Vector2(5, 2), "amount": 10},
	"snow": {"colors": [Color("#ffffff"), Color("#dfefff")], "gravity": Vector2(-6, 26), "amount": 40},
	"desert": {"colors": [Color("#f0d8a0"), Color("#d8b070")], "gravity": Vector2(30, 2), "amount": 26},
	"castle": {"colors": [Color("#ffb070"), Color("#ff6a3a")], "gravity": Vector2(0, -14), "amount": 16, "add": true},
	"ruins": {"colors": [Color("#c8c0d8"), Color("#8a8098")], "gravity": Vector2(4, 8), "amount": 20},
	"void": {"colors": [Color("#d8a8ff"), Color("#8a5aff")], "gravity": Vector2(0, -10), "amount": 24, "add": true},
	"coast": {"colors": [Color("#ffffff"), Color("#c8e8ff")], "gravity": Vector2(14, -2), "amount": 14},
	"vale": {"colors": [Color("#ffb070"), Color("#ff6a3a")], "gravity": Vector2(6, -10), "amount": 18, "add": true},
	"amber": {"colors": [Color("#ffd890"), Color("#f0a850")], "gravity": Vector2(34, 2), "amount": 28},
	"grotto": {"colors": [Color("#c8f8ff"), Color("#7fe7ff")], "gravity": Vector2(0, -5), "amount": 18, "add": true},
	"quarry": {"colors": [Color("#ffc060"), Color("#ff6a2a")], "gravity": Vector2(2, -16), "amount": 22, "add": true},
	"windtower": {"colors": [Color("#ffffff"), Color("#e0ecff")], "gravity": Vector2(60, 0), "amount": 22},
	"north": {"colors": [Color("#e8f4ff"), Color("#b6fff2")], "gravity": Vector2(-3, 8), "amount": 20, "add": true},
	"ashwell": {"colors": [Color("#9a909a"), Color("#6a606a")], "gravity": Vector2(3, 10), "amount": 34},
	"abyss": {"colors": [Color("#8ff0e0"), Color("#ff7ab8")], "gravity": Vector2(0, -8), "amount": 26, "add": true},
	"auratower": {"colors": [Color("#b6fff2"), Color("#ffffff")], "gravity": Vector2(0, -12), "amount": 20, "add": true},
}

var opts: Dictionary = {}
var allies: Array = []
var enemies: Array = []
var benched: Array = []
var views: Dictionary = {}
var bonus: Dictionary = Combat.new_bonus()
var can_flee := true
var is_boss := false
var bg_name := "field"
var current: Dictionary = {}
var outcome_result := ""
var victory_data: Dictionary = {}
var started := false
var finished := false
var log_lines: Array = []

var stage: Node2D
var bg_root: Node2D
var bg_layers: Array = []
var units_root: Node2D
var fx_root: Node2D
var pop_root: Node2D
var darken: ColorRect
var hud_layer: CanvasLayer
var hud: BattleHud
var shake_t := 0.0
var shake_amp := 0.0
var time := 0.0
var _popup_stack: Dictionary = {}
var phase := ""
var round_n := 0
var queue: Array = []
var queue_index := -1
var enemy_plan: Array = []
var command_choices: Dictionary = {}
var reserved_items: Dictionary = {}
var reserved_swaps: Dictionary = {}
var reserved_fulgor: Dictionary = {}
var auto_defense := ""
var defense_open := false
var defense_armed := false
var defense_pressed := false
var defense_early := false
var defense_target: Dictionary = {}
var defense_count := 0
var ultimates_used := 0
var combos_used := 0
var hitstop_until := 0
var cam_z := 1.0
var cam_focus := Vector2(320, 200)
var last_anim: BattleAnim
var hit_mod: Dictionary = {}
var _punch_tw: Tween


func setup(params: Dictionary) -> void:
	opts = params.duplicate()


func _ready() -> void:
	if opts.is_empty():
		opts = Game.scene_params.duplicate() if not Game.scene_params.is_empty() else Game.battle_ctx.get("opts", {})
	if Game.state.is_empty():
		Game.new_game()
	bg_name = str(opts.get("bg", "field"))
	var here := str(Game.battle_ctx.get("map", Game.state.get("map", "")))
	if WorldInfo.BG_BY_MAP.has(here) and WorldInfo.BASE_BGS.has(bg_name) and not bool(opts.get("keep_bg", false)):
		bg_name = str(WorldInfo.BG_BY_MAP[here])
	_build_stage()
	_build_units()
	is_boss = bool(opts.get("boss", false)) or enemies.any(func(e): return e.get("boss", false))
	can_flee = bool(opts.get("can_flee", not is_boss))
	hud_layer = CanvasLayer.new()
	hud_layer.layer = 10
	add_child(hud_layer)
	hud = BattleHud.new()
	hud.battle = self
	hud_layer.add_child(hud)
	Music.play("boss" if is_boss else "battle")
	_run.call_deferred()


func _exit_tree() -> void:
	BattleFx.clear_cache()


func all_units() -> Array:
	return allies + enemies


func view(u: Dictionary) -> BattleUnit:
	return views.get(int(u.get("uid", -1)))


func _process(delta: float) -> void:
	time += delta
	var sh := Vector2.ZERO
	if shake_t > 0.0:
		shake_t -= delta
		var a := shake_amp * clampf(shake_t / 0.3, 0.0, 1.0)
		sh = Vector2(randf_range(-a, a), randf_range(-a, a))
	stage.scale = Vector2(cam_z, cam_z)
	stage.position = (cam_focus * (1.0 - cam_z) + sh).round()
	for i in range(1, bg_layers.size() - 1):
		var par: Array = Art.battle_bg_parallax()
		var f: float = float(par[i]) if i < par.size() else 0.5
		var spr: Sprite2D = bg_layers[i]
		spr.position.x = round(fposmod(time * 14.0 * f, 640.0))


func shake(amp: float, dur: float) -> void:
	if not Settings.screen_shake:
		return
	shake_amp = maxf(amp, shake_amp if shake_t > 0.0 else 0.0)
	shake_t = maxf(shake_t, dur)


func wait(t: float) -> void:
	if t <= 0.0:
		await get_tree().process_frame
		return
	await get_tree().create_timer(t, false).timeout


func tut(id: String) -> void:
	if Tutorial.trigger(id):
		await Tutorial.wait_closed()


func _build_stage() -> void:
	stage = Node2D.new()
	stage.name = "Stage"
	add_child(stage)
	bg_root = Node2D.new()
	bg_root.name = "Bg"
	bg_root.z_index = -100
	stage.add_child(bg_root)
	var back := ColorRect.new()
	back.color = UiKit.NAVY_DARK
	back.position = Vector2(-40, -40)
	back.size = Vector2(720, 440)
	bg_root.add_child(back)
	var layers := Art.battle_bg_layers(bg_name)
	for i in layers.size():
		var spr := Sprite2D.new()
		spr.texture = layers[i]
		spr.centered = false
		spr.position = Vector2.ZERO
		spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		bg_root.add_child(spr)
		if i > 0 and i < layers.size() - 1:
			var spr2 := Sprite2D.new()
			spr2.texture = layers[i]
			spr2.centered = false
			spr2.position = Vector2(-640, 0)
			spr2.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			spr.add_child(spr2)
			var spr3 := Sprite2D.new()
			spr3.texture = layers[i]
			spr3.centered = false
			spr3.position = Vector2(640, 0)
			spr3.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			spr.add_child(spr3)
		bg_layers.append(spr)
	if layers.is_empty():
		var ground := ColorRect.new()
		ground.color = Color("#2a4a2a")
		ground.position = Vector2(-40, 228)
		ground.size = Vector2(720, 200)
		bg_root.add_child(ground)
	var amb: Dictionary = AMBIENT.get(bg_name, AMBIENT["field"])
	BattleFx.spawn_particles(bg_root, Vector2(320, 160), {"amount": int(amb["amount"]), "one_shot": false, "explosive": 0.0, "colors": amb["colors"], "vmin": 2, "vmax": 10, "gravity": amb["gravity"], "life": 6.0, "box": Vector2(340, 130), "smin": 1, "smax": 1, "add": amb.get("add", false)})
	var grad := Gradient.new()
	grad.set_color(0, Color(0.0, 0.02, 0.06, 0.0))
	grad.set_color(1, Color(0.0, 0.02, 0.06, 0.26))
	var gtex := GradientTexture2D.new()
	gtex.gradient = grad
	gtex.fill_from = Vector2(0, 0)
	gtex.fill_to = Vector2(0, 1)
	gtex.width = 8
	gtex.height = 64
	var floor_shade := TextureRect.new()
	floor_shade.texture = gtex
	floor_shade.stretch_mode = TextureRect.STRETCH_SCALE
	floor_shade.position = Vector2(-40, 244)
	floor_shade.size = Vector2(720, 156)
	floor_shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bg_root.add_child(floor_shade)
	units_root = Node2D.new()
	units_root.name = "Units"
	units_root.y_sort_enabled = true
	stage.add_child(units_root)
	fx_root = Node2D.new()
	fx_root.name = "Fx"
	fx_root.z_index = 20
	stage.add_child(fx_root)
	darken = ColorRect.new()
	darken.color = Color(0.01, 0.0, 0.04, 0.0)
	darken.position = Vector2(-40, -40)
	darken.size = Vector2(720, 440)
	darken.z_index = 10
	darken.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stage.add_child(darken)
	pop_root = Node2D.new()
	pop_root.name = "Popups"
	pop_root.z_index = 40
	stage.add_child(pop_root)


func _build_units() -> void:
	var ids: Array = []
	for m in Party.active():
		ids.append(str(m.get("id", "")))
	if opts.get("party") is Array and not (opts["party"] as Array).is_empty():
		ids = (opts["party"] as Array).duplicate()
	for i in ids.size():
		if allies.size() >= 4:
			break
		var a := Combat.make_ally(str(ids[i]), allies.size())
		if not a.is_empty():
			allies.append(a)
	var e_ids: Array = opts.get("enemies", ["limo_orvalho"])
	if e_ids.is_empty():
		e_ids = ["limo_orvalho"]
	var counts := {}
	for id in e_ids:
		counts[id] = int(counts.get(id, 0)) + 1
	var seen := {}
	for i in mini(6, e_ids.size()):
		var id := str(e_ids[i])
		var e := Combat.make_enemy(id, i)
		if int(counts[id]) > 1:
			seen[id] = int(seen.get(id, 0)) + 1
			e["name"] = "%s %s" % [e["name"], char(64 + int(seen[id]))]
		enemies.append(e)
	for u in all_units():
		_make_view(u)
	layout()


func _make_view(u: Dictionary) -> BattleUnit:
	var v := BattleUnit.new()
	v.fx_host = fx_root
	v.setup(u, unit_scale(u))
	units_root.add_child(v)
	views[int(u["uid"])] = v
	return v


func unit_scale(u: Dictionary) -> float:
	var id := str(u.get("member_id", u.get("id", ""))) if u.get("side") == "ally" else str(u.get("id", ""))
	var sz := Art.battler_size(id)
	if BattleUnit.map_sprites:
		return map_scale(u, id, sz)
	if Art.battler_px(id):
		return 1.0
	if Art.battler_res(id) > 1.0:
		if u.get("side") != "ally" and not u.get("boss", false) and enemies.size() >= 4:
			return 0.75
		return 1.0
	if u.get("side") == "ally":
		return 2.5 if sz.y <= 48 else 2.0
	var crowded: bool = enemies.size() > 4 or enemies.any(func(e): return e.get("boss", false))
	if sz.y <= 64 and not crowded:
		return 2.5
	return 2.0


func map_scale(u: Dictionary, id: String, sz: Vector2i) -> float:
	if Art.map_battler_id(id, u.get("side") == "ally") != "":
		return BattleUnit.MAP_SCALE
	var boss: bool = u.get("boss", false)
	if Art.battler_res(id) > 1.0:
		return 1.0 if boss else 0.5
	if boss:
		return 2.0 if sz.y <= 64 else 1.5
	return 1.5 if sz.y <= 64 else 1.0


func layout() -> void:
	if BattleUnit.map_sprites:
		_map_layout()
		return
	_ally_layout()
	var boss_i := -1
	for i in enemies.size():
		if enemies[i].get("boss", false):
			boss_i = i
			break
	if boss_i >= 0 and enemies.size() <= 5:
		var k := 0
		for i in enemies.size():
			var v2 := view(enemies[i])
			if v2 == null:
				continue
			if i == boss_i:
				v2.home = BOSS_SLOT
			else:
				v2.home = BOSS_ESCORTS[mini(k, BOSS_ESCORTS.size() - 1)]
				k += 1
	else:
		var slots: Array = ENEMY_SLOTS.get(clampi(enemies.size(), 1, 6))
		for i in enemies.size():
			var v3 := view(enemies[i])
			if v3:
				v3.home = slots[i]
				var big := v3.width() > 90.0
				if big and enemies.size() <= 2:
					v3.home.x -= 20.0
	for v in views.values():
		v._apply()


func ally_homes() -> Dictionary:
	var front: Array = allies.filter(func(u): return str(u.get("row", "front")) == "front")
	var back: Array = allies.filter(func(u): return str(u.get("row", "front")) != "front")
	var out := {}
	var step := ROW_STEP if not front.is_empty() and not back.is_empty() else ROW_FULL_STEP
	for i in front.size():
		out[int(front[i]["uid"])] = Vector2(ROW_FRONT_X + step * i, ROW_YS[i % 2])
	for i in back.size():
		out[int(back[i]["uid"])] = Vector2(ROW_BACK_X - step * (back.size() - 1 - i), ROW_YS[(i + front.size()) % 2])
	return out


func _ally_layout() -> void:
	var homes := ally_homes()
	for a in allies:
		var v := view(a)
		if v:
			v.home = homes[int(a["uid"])]


func _slide_homes(before: Dictionary, skip: Array = []) -> void:
	for a in allies:
		var v := view(a)
		var uid := int(a["uid"])
		if v == null or skip.has(uid) or not before.has(uid) or v.home.is_equal_approx(before[uid]):
			continue
		v.off = before[uid] - v.home
		v._apply()
		v.move_to(Vector2.ZERO, 0.35, 0.0, Tween.TRANS_QUAD, Tween.EASE_IN_OUT)


func _homes_now() -> Dictionary:
	var out := {}
	for a in allies:
		var v := view(a)
		if v:
			out[int(a["uid"])] = v.home
	return out


func _map_layout() -> void:
	_ally_layout()
	var list: Array = []
	var boss_v: BattleUnit = null
	for e in enemies:
		var ev := view(e)
		if ev == null:
			continue
		if e.get("boss", false) and boss_v == null:
			boss_v = ev
		else:
			list.append(ev)
	var front := MAP_FRONT
	var left := MAP_LEFT
	if boss_v != null:
		var bw := boss_v.width()
		if bw > 110.0 and not list.is_empty():
			var bxl := MAP_LEFT + bw * 0.5 + 6.0
			boss_v.home = Vector2(roundf(bxl - boss_v.cx()), 244.0)
			_map_line(list, MAP_FRONT + 36.0 + float(maxi(list.size() - 2, 0)) * 10.0, bxl + bw * 0.5 - bw * 0.36, [252.0, 238.0, 258.0, 242.0])
			for v0 in views.values():
				v0._apply()
			return
		var bx := clampf(MAP_FRONT - 84.0 - bw * 0.5, 30.0 + bw * 0.5, 180.0) if not list.is_empty() else clampf(MAP_FRONT - 50.0 - bw * 0.5, 30.0 + bw * 0.5, 210.0)
		boss_v.home = Vector2(bx - boss_v.cx(), 246.0)
		var bl := bx - bw * 0.5
		var br := bx + bw * 0.5
		var fwd: Array = []
		var back: Array = []
		for i in list.size():
			if i % 2 == 0 or bl < 90.0:
				fwd.append(list[i])
			else:
				back.append(list[i])
		_map_line(fwd, MAP_FRONT + float(maxi(fwd.size() - 2, 0)) * 12.0, maxf(br - 24.0, 150.0), [232.0, 250.0])
		_map_line(back, maxf(bl + 24.0, 70.0), left, [228.0, 248.0])
	else:
		_map_line(list, front + float(maxi(list.size() - 3, 0)) * 12.0, left, MAP_ROWS)
	for v in views.values():
		v._apply()


func _map_line(list: Array, right: float, left: float, rows: Array) -> void:
	var n := list.size()
	if n == 0:
		return
	var xs: Array = []
	var x := 0.0
	var prev_w := 0.0
	for i in n:
		var v: BattleUnit = list[i]
		var w := v.width()
		if i > 0:
			x -= maxf(46.0, (prev_w + w) * 0.5 * 0.92)
		xs.append(x)
		prev_w = w
	var w0: float = (list[0] as BattleUnit).width()
	var wl: float = (list[n - 1] as BattleUnit).width()
	var span: float = -float(xs[n - 1])
	var room := (right - w0 * 0.5) - (left + wl * 0.5)
	var k := 1.0
	if span > room and span > 0.0:
		k = room / span
	var x0 := right - w0 * 0.5
	if n == 1:
		x0 = minf(x0, (right + left) * 0.5 + 10.0)
	for i in n:
		var v2: BattleUnit = list[i]
		var cxp := x0 + float(xs[i]) * k
		var ry: float = rows[i % rows.size()] if n > 1 else 244.0
		v2.home = Vector2(roundf(cxp - v2.cx()), ry)


func outcome() -> String:
	if not enemies.any(func(u): return u["alive"]):
		return "win"
	if not allies.any(func(u): return u["alive"]) and reserve_ids().is_empty():
		return "lose"
	return ""


func _run() -> void:
	await wait(0.05)
	await _intro()
	started = true
	var start_fx := Combat.battle_start(allies, enemies)
	if not start_fx.is_empty():
		_effect_fx(start_fx.filter(func(r): return str(r["kind"]) != "fulgor"))
		for r in start_fx:
			if str(r["kind"]) == "fulgor":
				popup(r["unit"], "+%d %s" % [int(r["n"]), I18n.t("b2_cmd_fulgor")], UiKit.GOLD, false, 0.1)
		await wait(0.5)
	hud.refresh_all()
	while true:
		if Legend.due(allies, enemies):
			await _legend_awaken()
		var end := outcome()
		if end != "":
			await _finish(end)
			return
		if field_down():
			await _reserve_enter()
		round_n += 1
		Combat.begin_round(all_units())
		queue = []
		queue_index = -1
		phase = "command"
		round_started.emit(round_n)
		_plan_enemies()
		hud.refresh_all()
		await _show_telegraphs()
		var plan: Array = await _command_phase()
		if finished:
			return
		phase = "resolve"
		hud.close_menu()
		await _resolve_round(plan + enemy_plan)
		if finished:
			return
		if outcome() != "":
			continue
		if field_down():
			for e in enemies:
				_clear_telegraph(e)
			if Legend.due(allies, enemies):
				continue
			await _reserve_enter()
		await _end_round()
		phase = ""
		current = {}
		hud.refresh_all()
		await wait(0.1)


func _plan_enemies() -> void:
	enemy_plan = []
	if opts.get("preemptive", false) and round_n == 1:
		return
	for e in enemies:
		enemy_plan.append_array(Combat.enemy_actions(e, enemies, allies))
	for act in enemy_plan:
		if bool(act["info"].get("charged", false)):
			var v := view(act["actor"])
			if v:
				v.telegraph_dock = _telegraph_dock(act["actor"])
				v.telegraph(str(act["info"].get("name", "")))


func _telegraph_dock(u: Dictionary) -> Vector2:
	if not u.get("boss", false):
		return Vector2(-1, -1)
	var k := 0
	for e in enemies:
		if e == u:
			break
		if e.get("boss", false) and e.get("alive", false):
			k += 1
	return Vector2(628, 82 + k * 30)


func charged_plans() -> Array:
	return enemy_plan.filter(func(a): return bool(a["info"].get("charged", false)) and a["actor"]["alive"])


func _show_telegraphs() -> void:
	var list := charged_plans()
	if list.is_empty():
		return
	for act in list:
		var u: Dictionary = act["actor"]
		var v := view(u)
		hud.banner(I18n.t("b2_charging", {"name": u["name"], "skill": act["info"].get("name", "")}), Color("#ff6a6a"), 1.4, u)
		if v:
			BattleFx.ring(fx_root, v.feet() + Vector2(v.cx(), 0), Color("#ff4a5a"), 8, maxf(60.0, v.width() * 0.7), 0.7, 0.3, 2)
			v.flash(Color("#ff4a5a"), 0.5, 0.7)
			if v.auras.is_empty():
				v.aura_on("aura_red", 1.1)
		Sfx.play("debuff")
		shake(2.0, 0.3)
		await wait(0.7)


func _prev_index(members: Array, choices: Dictionary, i: int) -> int:
	var j := i - 1
	while j >= 0:
		var ch: Dictionary = choices.get(int(members[j]["uid"]), {})
		if not str(ch.get("kind", "")) in ["combo_part", "stunned"]:
			return j
		j -= 1
	return -1


func _reserve(act: Dictionary, sign_v: int) -> void:
	match str(act.get("kind", "")):
		"item":
			var id := str(act.get("item_id", ""))
			reserved_items[id] = maxi(0, int(reserved_items.get(id, 0)) + sign_v)
		"swap":
			if sign_v > 0:
				reserved_swaps[str(act.get("member_id", ""))] = true
			else:
				reserved_swaps.erase(str(act.get("member_id", "")))
		"ultimate":
			var a: Dictionary = act.get("actor", {})
			if sign_v > 0:
				reserved_fulgor[int(a.get("uid", -1))] = true
			else:
				reserved_fulgor.erase(int(a.get("uid", -1)))
		"combo":
			for u in act.get("members", []):
				if sign_v > 0:
					reserved_fulgor[int(u["uid"])] = true
				else:
					reserved_fulgor.erase(int(u["uid"]))


func _clear_choice(members: Array, choices: Dictionary, j: int) -> int:
	var uid := int(members[j]["uid"])
	var act: Dictionary = choices.get(uid, {})
	var low := j
	_reserve(act, -1)
	choices.erase(uid)
	if str(act.get("kind", "")) == "combo":
		for u in act.get("members", []):
			var k := members.find(u)
			if k >= 0 and k != j:
				choices.erase(int(u["uid"]))
				low = mini(low, k)
	if str(act.get("kind", "")) == "flee":
		for k in range(j + 1, members.size()):
			if str(choices.get(int(members[k]["uid"]), {}).get("kind", "")) == "none":
				choices.erase(int(members[k]["uid"]))
	return low


func _command_phase() -> Array:
	var members: Array = allies.filter(func(u): return u["alive"])
	var choices: Dictionary = {}
	reserved_items.clear()
	reserved_swaps.clear()
	reserved_fulgor.clear()
	for a in members:
		if int(a["stun"]) > 0:
			choices[int(a["uid"])] = {"kind": "stunned"}
	await tut("battle")
	await tut("battle_rounds")
	var i := 0
	var guard := 0
	while guard < 400:
		guard += 1
		if finished:
			return []
		if i >= members.size():
			current = {}
			command_choices = choices
			hud.refresh_all()
			var res: String = await hud.ask_confirm(members, choices)
			if res == "ok":
				break
			var pj := _prev_index(members, choices, members.size())
			if pj < 0:
				break
			i = _clear_choice(members, choices, pj)
			continue
		var a: Dictionary = members[i]
		var uid := int(a["uid"])
		if choices.has(uid):
			i += 1
			continue
		current = a
		command_choices = choices
		hud.refresh_all()
		var act: Dictionary = await _ask(a, _prev_index(members, choices, i) >= 0)
		if str(act.get("kind", "")) == "back":
			var pi := _prev_index(members, choices, i)
			if pi >= 0:
				i = _clear_choice(members, choices, pi)
			continue
		act["actor"] = a
		choices[uid] = act
		_reserve(act, 1)
		if str(act.get("kind", "")) == "combo":
			for u in act.get("members", []):
				if u == a:
					continue
				var old: Dictionary = choices.get(int(u["uid"]), {})
				_reserve(old, -1)
				choices[int(u["uid"])] = {"kind": "combo_part", "lead": a}
		if str(act.get("kind", "")) == "flee":
			for k in range(i + 1, members.size()):
				if not choices.has(int(members[k]["uid"])):
					choices[int(members[k]["uid"])] = {"kind": "none"}
		i += 1
	current = {}
	command_choices = choices
	var plan := []
	for a in members:
		var ch: Dictionary = choices.get(int(a["uid"]), {})
		if ch.is_empty() or str(ch.get("kind", "")) in ["combo_part", "stunned", "none"]:
			continue
		var e := ch.duplicate()
		e["actor"] = a
		e["slot"] = 0
		plan.append(e)
	return plan


func _resolve_round(entries: Array) -> void:
	queue = Combat.order_actions(entries)
	queue_index = -1
	hud.refresh_all()
	await wait(0.15)
	for qi in queue.size():
		if finished:
			return
		queue_index = qi
		if outcome() != "" or field_down():
			break
		var e: Dictionary = queue[qi]
		var actor: Dictionary = e["actor"]
		var on_field: bool = allies.has(actor) or enemies.has(actor)
		if not actor["alive"] or not on_field:
			continue
		var kind := str(e.get("kind", "attack"))
		var charged := bool(e.get("info", {}).get("charged", false))
		if int(actor["stun"]) > 0:
			actor["acted"] = true
			_clear_telegraph(actor)
			hud.refresh_all()
			hud.banner(I18n.t("b2_charge_broken", {"name": actor["name"]}) if charged else I18n.t("b2_stunned_skip", {"name": actor["name"]}), Color("#ffe14a"), 1.0)
			_stars(view(actor))
			await wait(0.8)
			continue
		if charged and Combat.charge_broken(actor):
			actor["acted"] = true
			_clear_telegraph(actor)
			var bv := view(actor)
			if bv:
				bv.hurt(-bv.facing, 0.6)
				BattleFx.burst(fx_root, bv.center(), "hit", 14, 1.2)
			hud.banner(I18n.t("b2_charge_broken", {"name": actor["name"]}), Color("#ffe14a"), 1.2)
			Sfx.play("crit")
			await wait(0.8)
			continue
		current = actor
		hud.refresh_all()
		turn_started.emit(actor)
		action_started.emit(e)
		var friends: Array = allies if actor["side"] == "ally" else enemies
		var foes: Array = enemies if actor["side"] == "ally" else allies
		match kind:
			"guard":
				await _do_guard(actor)
			"item":
				var it_act := e.duplicate()
				it_act["targets"] = Combat.retarget(actor, e, friends, foes)
				await _do_item(actor, it_act)
			"swap":
				var nu: Dictionary = await _do_swap(actor, e)
				if not nu.is_empty():
					nu["acted"] = true
			"row":
				await _do_row(actor)
			"flee":
				var fled: bool = await _do_flee()
				if fled:
					await _finish("flee")
					return
			"combo":
				await _do_combo(actor, e)
			"ultimate":
				await _do_ultimate(actor, e)
			_:
				var sk_act := e.duplicate()
				sk_act["targets"] = Combat.retarget(actor, e, friends, foes)
				if not sk_act["targets"].is_empty() or str(e.get("info", {}).get("target", "")) == "self":
					await _do_skill(actor, sk_act)
		actor["acted"] = true
		if charged:
			_clear_telegraph(actor)
		await _death_check()
		await _phase_check()
		current = {}
		hud.refresh_all()
		await wait(0.08)
	queue_index = queue.size()


func _clear_telegraph(u: Dictionary) -> void:
	var v := view(u)
	if v:
		v.telegraph("")
		v.aura_off(0.3)


func _end_round() -> void:
	var any := false
	for u in all_units():
		if not u["alive"]:
			Combat.end_round(u)
			continue
		var flavors := Combat.dot_flavors(u)
		var ev := Combat.end_round(u)
		var v := view(u)
		var i := 0
		if int(ev["hp"]) > 0:
			popup(u, "+%d" % int(ev["hp"]), UiKit.GOOD, false, 0.08 * i)
			i += 1
		if int(ev["mp"]) > 0 and u["side"] == "ally":
			popup(u, "+%d MP" % int(ev["mp"]), Color("#8cc8ff"), false, 0.08 * i)
			i += 1
		if int(ev["sp"]) > 0 and u["side"] == "ally":
			popup(u, "+%d SP" % int(ev["sp"]), Color("#b8f07a"), false, 0.08 * i)
			i += 1
		if int(ev["dot"]) > 0 and v:
			for fl in flavors:
				StatusFx.burst(fx_root, v.center(), fl, 14)
			v.hurt(-v.facing, 0.5)
			v.flash(StatusFx.dot_color(flavors[0]).darkened(0.12), 0.3)
			v.status_fx.pulse(flavors)
			popup(u, str(int(ev["dot"])), StatusFx.dot_color(flavors[0]), false, 0.05)
			_fell(u)
			Sfx.play("debuff")
			any = true
		for b in ev["expired"]:
			popup(u, "%s %s %s" % [BattleText.stat_short(str(b["stat"])), "▲" if int(b["pct"]) > 0 else "▼", BattleText.tx("ends")], Color("#a69cc4"), false, 0.1 * (i + 1))
			i += 1
		if i > 0:
			any = true
	for e in enemies:
		_clear_telegraph(e)
	hud.refresh_all()
	if any:
		await wait(0.5)
	await _death_check()


func _ask(actor: Dictionary, can_back: bool = false) -> Dictionary:
	var v := view(actor)
	if v:
		v.pose("idle")
	hud.open_menu(actor, can_back)
	menu_opened.emit(actor)
	var act: Dictionary = await hud.action_chosen
	return act


func _unhandled_input(event: InputEvent) -> void:
	if not event.is_action_pressed("confirm"):
		return
	if defense_open:
		defense_pressed = true
		get_viewport().set_input_as_handled()
	elif defense_armed:
		defense_early = true
		get_viewport().set_input_as_handled()


func press_defense() -> bool:
	if defense_open:
		defense_pressed = true
		return true
	return false


func _defense_window(t: Dictionary) -> bool:
	var tv := view(t)
	if tv == null or not t["alive"]:
		return false
	defense_pressed = false
	defense_early = false
	defense_armed = true
	defense_target = t
	await wait(randf_range(0.1, 0.25))
	defense_armed = false
	if defense_early and auto_defense != "perfect":
		defense_target = {}
		return false
	defense_open = true
	tv.defense_prompt(true)
	Sfx.play("cursor", 1.6)
	defense_prompt.emit(t)
	if auto_defense == "perfect":
		defense_pressed = true
	var win := Settings.defense_window_secs()
	var t0 := Time.get_ticks_msec()
	while not defense_pressed and float(Time.get_ticks_msec() - t0) / 1000.0 < win and not finished:
		await get_tree().process_frame
	defense_open = false
	tv.defense_prompt(false)
	var ok := defense_pressed and auto_defense != "fail"
	defense_target = {}
	if ok:
		defense_count += 1
		popup(t, I18n.t("b2_perfect"), Color("#8ae8ff"), true)
		BattleFx.bubble(fx_root, tv.feet() + Vector2(tv.cx(), 0), BattleFx.colors("shield")[0], maxf(20.0, tv.height() * 0.45), 0.6)
		tv.flash(Color("#bfe8ff"), 0.25, 0.7)
		Sfx.play("buff")
		Combat.add_fulgor(t, 12)
		hud.refresh_all()
	return ok


func _windup(actor: Dictionary, big: bool = false) -> void:
	var v := view(actor)
	if v == null:
		return
	v.frame("attack", 0)
	v.squash(0.9, 1.08, 0.2)
	BattleFx.burst(fx_root, v.feet(), "dust", 4, 0.5)
	await v.move_to(Vector2(-v.facing * (10.0 if big else 6.0), 0), 0.12 if not big else 0.2, 0.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	if big:
		v.flash(Color("#fff3c8"), 0.2, 0.5)
	await wait(0.06)


func hitstop(t: float = 0.06) -> void:
	hitstop_until += 1
	var token := hitstop_until
	stage.process_mode = Node.PROCESS_MODE_DISABLED
	await get_tree().create_timer(t, true, false, true).timeout
	if token == hitstop_until and is_instance_valid(stage):
		stage.process_mode = Node.PROCESS_MODE_INHERIT


func cam_zoom(focus: Vector2, z: float, dur: float = 0.3) -> void:
	if _punch_tw and _punch_tw.is_valid():
		_punch_tw.kill()
	cam_focus = focus
	var tw := create_tween()
	tw.tween_property(self, "cam_z", z, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	await tw.finished


func cam_punch(focus: Vector2, z: float = 1.08, dur: float = 0.22) -> void:
	if cam_z > 1.001:
		return
	cam_focus = focus
	var tw := create_tween()
	_punch_tw = tw
	tw.tween_property(self, "cam_z", z, dur * 0.25).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tw.tween_interval(dur * 0.25)
	tw.tween_property(self, "cam_z", 1.0, dur * 0.5).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN_OUT)


func cam_reset(dur: float = 0.3) -> void:
	if _punch_tw and _punch_tw.is_valid():
		_punch_tw.kill()
	var tw := create_tween()
	tw.tween_property(self, "cam_z", 1.0, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	await tw.finished


func _focus_of(units: Array) -> Vector2:
	var p := Vector2.ZERO
	var n := 0
	for u in units:
		var v := view(u)
		if v:
			p += v.center()
			n += 1
	return p / float(maxi(1, n)) if n > 0 else Vector2(320, 200)


func _do_ultimate(actor: Dictionary, e: Dictionary) -> void:
	var info: Dictionary = (e.get("info", {}) as Dictionary).duplicate()
	if info.is_empty() or not Combat.fulgor_full(actor):
		info = Combat.basic_attack(actor)
	var friends: Array = allies
	var act := e.duplicate()
	act["info"] = info
	act["targets"] = Combat.retarget(actor, e, friends, enemies)
	var v := view(actor)
	ultimates_used += 1
	if bool(info.get("ultimate", false)):
		await CutIn.play(hud, [str(actor.get("member_id", actor.get("id", "")))], I18n.t("b2_ultimate"), str(info.get("name", "")), UiKit.GOLD.lightened(0.2), "anger")
	var tw := create_tween()
	tw.tween_property(darken, "color:a", 0.45, 0.2)
	if v:
		v.aura_on("aura_gold", 1.2)
		BattleFx.ring(fx_root, v.feet() + Vector2(v.cx(), 0), UiKit.GOLD, 6, 70, 0.6, 0.3, 3)
		var ln := BattleFx.FxLines.new()
		ln.life = 0.7
		ln.col = Color(1.0, 0.9, 0.55, 0.85)
		ln.center = v.center()
		fx_root.add_child(ln)
	await cam_zoom(_focus_of([actor]), 1.25, 0.3)
	hud.banner("%s · %s" % [I18n.t("b2_ultimate"), info.get("name", "")], UiKit.GOLD, 1.4, actor)
	Sfx.play("magic")
	await wait(0.45 if Settings.battle_anim == "full" else 0.25)
	if v:
		v.aura_off(0.2)
	await cam_zoom(_focus_of(act["targets"]), 1.1, 0.25)
	await cam_reset(0.2)
	if bool(info.get("ultimate", false)):
		actor["fulgor"] = 0
	await _do_skill(actor, act)
	actor["fulgor"] = 0 if bool(info.get("ultimate", false)) else actor["fulgor"]
	await cam_reset(0.3)
	var tw2 := create_tween()
	tw2.tween_property(darken, "color:a", 0.0, 0.25)
	hud.refresh_all()


func _do_combo(lead: Dictionary, e: Dictionary) -> void:
	var units: Array = (e.get("members", []) as Array).filter(func(u): return u["alive"] and allies.has(u))
	if units.size() < (e.get("members", []) as Array).size() or not units.has(lead):
		var fb := {"kind": "attack", "info": Combat.basic_attack(lead), "targets": Combat.retarget(lead, {"info": Combat.basic_attack(lead), "targets": e.get("targets", [])}, allies, enemies)}
		if not fb["targets"].is_empty():
			await _do_skill(lead, fb)
		return
	var info := Combat.combo_info(str(e.get("combo_id", "")), units)
	if info.is_empty():
		return
	var targets := Combat.retarget(lead, {"info": info, "targets": e.get("targets", [])}, allies, enemies)
	if targets.is_empty():
		return
	info["n_targets"] = targets.size()
	combos_used += 1
	for u in units:
		u["fulgor"] = 0
	var cids: Array = []
	for u in units:
		cids.append(str(u.get("member_id", u.get("id", ""))))
	await CutIn.play(hud, cids, I18n.t("b2_combo"), str(info.get("name", "")), Color("#8ff0e0"), "joy")
	var tw := create_tween()
	tw.tween_property(darken, "color:a", 0.5, 0.2)
	hud.banner("%s · %s (%s)" % [I18n.t("b2_combo"), info.get("name", ""), Combat.combo_names(Db.combos.get(str(e.get("combo_id", "")), {}))], UiKit.GOLD, 1.8, lead)
	var cspec := BattleAnim.lookup(lead, info)
	if not cspec.is_empty():
		var ordered: Array = []
		for mid in (Db.combos.get(str(e.get("combo_id", "")), {}).get("members", []) as Array):
			for u in units:
				if str(u.get("member_id", u.get("id", ""))) == str(mid):
					ordered.append(u)
		for u in units:
			if not ordered.has(u):
				ordered.append(u)
		var ca := BattleAnim.new(self)
		ca.members = ordered
		last_anim = ca
		await ca.run(ordered[0], info, targets, cspec)
		var res0 := Combat.apply_effects(lead, info, targets)
		if not res0.is_empty():
			_effect_fx(res0)
			await wait(0.4)
		for u in units:
			u["fulgor"] = 0
			u["acted"] = true
			var uv0 := view(u)
			if uv0 and uv0.off.length() > 0.5:
				_retreat(u, 0.3, 14.0)
		await wait(0.2)
		await cam_reset(0.3)
		var twc := create_tween()
		twc.tween_property(darken, "color:a", 0.0, 0.25)
		hud.refresh_all()
		return
	await cam_zoom(_focus_of(units), 1.2, 0.3)
	Sfx.play("magic")
	var el := elem_of(info)
	for u in units:
		var uv := view(u)
		if uv == null:
			continue
		uv.frame("attack", 0)
		BattleFx.ring(fx_root, uv.feet() + Vector2(uv.cx(), 0), BattleFx.colors(el if el != "none" else "buff")[0], 4, 40, 0.4, 0.3, 2)
		BattleFx.burst(fx_root, uv.center(), el if el != "none" else "buff", 12)
		uv.flash(UiKit.GOLD, 0.3, 0.6)
		await wait(0.18)
	await cam_zoom(_focus_of(targets), 1.25, 0.25)
	for k in units.size():
		var u2: Dictionary = units[k]
		var uv2 := view(u2)
		if uv2 == null:
			continue
		uv2.move_to(approach_offset(u2, targets, 0.25 + 0.35 * k), 0.22, 18.0, Tween.TRANS_QUAD, Tween.EASE_IN)
	await wait(0.24)
	for h in int(info.get("hits", 1)):
		for u3 in units:
			var uv3 := view(u3)
			if uv3:
				uv3.frame("attack", 1 + (h % 2))
		if el != "none":
			for t in targets:
				var tv := view(t)
				if tv:
					BattleFx.burst(fx_root, tv.center(), el, 18)
					BattleFx.ring(fx_root, tv.center(), BattleFx.colors(el)[0], 4, 44, 0.35, 0.8, 3)
		_hit_all(lead, info, targets, "heavy" if h == 0 else "slash")
		shake(4.0, 0.2)
		await wait(0.2)
		if not targets.any(func(t): return t["alive"]):
			break
	var res := Combat.apply_effects(lead, info, targets)
	if not res.is_empty():
		_effect_fx(res)
		await wait(0.4)
	for u in units:
		u["fulgor"] = 0
		u["acted"] = true
		_retreat(u, 0.3, 14.0)
	await wait(0.35)
	await cam_reset(0.3)
	var tw2 := create_tween()
	tw2.tween_property(darken, "color:a", 0.0, 0.25)
	hud.refresh_all()


func _intro() -> void:
	hud.set_intro(true, is_boss)
	for i in allies.size():
		var v := view(allies[i])
		v.off = Vector2(200 + i * 24, 0)
		v.move_to(Vector2.ZERO, 0.55 + i * 0.06, 6.0, Tween.TRANS_CUBIC, Tween.EASE_OUT)
	for i in enemies.size():
		var v2 := view(enemies[i])
		v2.off = Vector2(-260 - i * 24, 0)
		v2.move_to(Vector2.ZERO, 0.6 + i * 0.06, 0.0, Tween.TRANS_CUBIC, Tween.EASE_OUT)
	await wait(0.75)
	for a in allies:
		BattleFx.burst(fx_root, view(a).feet(), "dust", 6, 0.6)
	var boss: Dictionary = {}
	for e in enemies:
		if e.get("boss", false):
			boss = e
			break
	if is_boss:
		if boss.is_empty():
			boss = enemies[0]
		shake(3.0, 0.5)
		Sfx.play("crit")
		var bv := view(boss)
		if bv:
			bv.flash(Color("#ff4a6a"), 0.6, 0.8)
			BattleFx.ring(fx_root, bv.feet(), Color("#ff4a6a"), 10, 120, 0.8, 0.3, 2)
		await hud.boss_intro(boss)
	else:
		var label := BattleText.tx("appears", {"name": enemies[0]["name"]}) if enemies.size() == 1 else BattleText.tx("enemies_appear")
		hud.banner(label, Color("#ffe9a8"), 1.1)
		await wait(0.6)
	hud.set_intro(false, is_boss)


func _stars(v: BattleUnit) -> void:
	var c := BattleFx.colors("thunder")
	BattleFx.spawn_particles(fx_root, v.top() + Vector2(0, -4), {"amount": 8, "colors": [c[1], c[0]], "vmin": 0, "vmax": 6, "tangent": 200.0, "gravity": Vector2.ZERO, "life": 0.9, "ring": 10.0, "smin": 2, "smax": 2, "explosive": 1.0})


func log_add(text: String) -> void:
	log_lines.append(text)
	while log_lines.size() > 6:
		log_lines.pop_front()
	if hud:
		hud.refresh_all()


func popup(u: Dictionary, text: String, col: Color, big: bool = false, delay: float = 0.0, tag: String = "", tag_col: Color = Color.WHITE) -> void:
	var v := view(u)
	if v == null:
		return
	var key := int(u["uid"])
	var n := int(_popup_stack.get(key, 0))
	_popup_stack[key] = n + 1
	var step := 22.0 if big or tag != "" else 18.0
	var base := v.top() + Vector2(randf_range(-6, 6) + (n % 2) * 10.0 - 5.0, -6 - n * step)
	if u["side"] == "ally" or v.height() < 60:
		base.y = minf(base.y, v.center().y - 20 - n * step)
	base.y = maxf(base.y, 96.0 + n * step)
	var holder := Node2D.new()
	holder.position = base.round()
	holder.visible = delay <= 0.0
	pop_root.add_child(holder)
	var l := UiKit.label(text, UiKit.FONT_SIZE_BIG if big else UiKit.FONT_SIZE, col, true)
	l.add_theme_constant_override("outline_size", 4 if big else 3)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.size = Vector2(160, 40)
	l.position = Vector2(-80, -(32 if big else 16))
	holder.add_child(l)
	if tag != "":
		var tl := UiKit.label(tag, UiKit.FONT_SIZE, tag_col, true)
		tl.add_theme_constant_override("outline_size", 3)
		tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		tl.size = Vector2(160, 20)
		tl.position = Vector2(-80, -(48 if big else 32))
		holder.add_child(tl)
	var tw := holder.create_tween()
	if delay > 0.0:
		tw.tween_interval(delay)
		tw.tween_callback(holder.show)
	var y0 := holder.position.y
	if big:
		var star := _PopStar.new()
		star.col = col
		star.position = Vector2(0, -16)
		star.z_index = -1
		holder.add_child(star)
		holder.move_child(star, 0)
	holder.scale = Vector2(1.7, 1.7) if big else Vector2(0.7, 1.3)
	tw.tween_property(holder, "position:y", y0 - (18.0 if big else 14.0), 0.14).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(holder, "scale", Vector2.ONE, 0.18 if big else 0.1).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(holder, "position:y", y0 - 4.0, 0.36).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.45 if not big else 0.6)
	tw.tween_property(holder, "position:y", y0 - 22.0, 0.35)
	tw.parallel().tween_property(holder, "modulate:a", 0.0, 0.35)
	tw.tween_callback(holder.queue_free)
	get_tree().create_timer(0.5 + delay, false).timeout.connect(func(): _popup_stack[key] = maxi(0, int(_popup_stack.get(key, 1)) - 1))


func elem_of(info: Dictionary) -> String:
	var el := str(info.get("element", "none"))
	if el != "" and el != "none":
		return el
	var an := str(info.get("anim", ""))
	if an in Combat.MAGIC_ANIMS:
		return an
	return "none"


func approach_offset(actor: Dictionary, targets: Array, gap: float = 0.3) -> Vector2:
	var av := view(actor)
	var live := targets.filter(func(t): return t["alive"])
	if live.is_empty():
		live = targets
	if live.is_empty():
		return Vector2.ZERO
	var px := 0.0
	var py := 0.0
	var edge := 0.0
	for t in live:
		var tv := view(t)
		px += tv.home.x + tv.cx()
		py += tv.home.y
		edge = maxf(edge, tv.width() * 0.5)
	px /= float(live.size())
	py /= float(live.size())
	var dest_x := px - av.facing * (edge + av.width() * gap + av.reach())
	return Vector2(dest_x - av.home.x - av.cx(), py - av.home.y + 2.0)


func _do_skill(actor: Dictionary, act: Dictionary) -> void:
	var info: Dictionary = act.get("info", {})
	var targets: Array = act.get("targets", [])
	if info.is_empty():
		info = Combat.basic_attack(actor)
	if targets.is_empty() and info.get("target") != "self":
		targets = Combat.targets_for(actor, info, allies if actor["side"] == "ally" else enemies, enemies if actor["side"] == "ally" else allies, "random")
	if targets.is_empty():
		targets = [actor]
	info = info.duplicate()
	var offensive: bool = str(info.get("type", "")) in ["physical", "magical"]
	if offensive:
		info["n_targets"] = targets.size()
	if actor["side"] == "ally":
		await tut("battle_attack" if info.get("basic", false) else "battle_skill")
	if info.get("basic", false):
		log_add(I18n.t("battle_log_attack", {"name": actor["name"], "target": targets[0]["name"] if targets.size() == 1 else I18n.t("battle_all_enemies")}))
	else:
		log_add(I18n.t("battle_log_skill", {"name": actor["name"], "skill": info.get("name", "")}))
	if not info.get("basic", false):
		Combat.pay(actor, info)
		hud.refresh_all()
		var col := Color("#ffe9a8")
		match str(info.get("type")):
			"heal":
				col = Color("#a8ffc0")
			"buff":
				col = Color("#ffe38a")
			"debuff":
				col = Color("#f0b0ff")
			_:
				var el := elem_of(info)
				if el != "none":
					col = (BattleFx.colors(el)[0] as Color).lightened(0.3)
		hud.banner(str(info.get("name", "")), col, 1.4, actor)
		await wait(0.2 if Settings.battle_anim == "full" else 0.08)
	var motion := Combat.motion_for(actor, info)
	var spec := BattleAnim.lookup(actor, info)
	if spec.is_empty() and offensive and motion in ["melee", "lunge", "leap", "slam", "bounce", "swoop", "whip"]:
		await _windup(actor, bool(info.get("ultimate", false)) or str(info.get("anim", "")) == "heavy")
	var def_target: Dictionary = {}
	if offensive and actor["side"] == "enemy":
		for t in targets:
			if t["side"] == "ally" and t["alive"]:
				def_target = t
				break
		if not def_target.is_empty():
			if await _defense_window(def_target):
				def_target["defend"] = true
	if bool(info.get("charged", false)) and actor["side"] == "enemy":
		var cs := BattleAnim.charge_spec(actor)
		if view(actor):
			view(actor).aura_off(0.1)
		if not cs.is_empty():
			var ca := BattleAnim.new(self)
			ca.setup(actor, info, targets)
			ca.vars = (cs.get("vars", {}) as Dictionary).duplicate()
			await ca.run_seq(cs["seq"])
	if not spec.is_empty():
		last_anim = BattleAnim.new(self)
		await last_anim.run(actor, info, targets, spec)
		motion = "spec"
	match motion:
		"spec":
			pass
		"shoot":
			await _m_shoot(actor, info, targets)
		"cast":
			await _m_cast(actor, info, targets)
		"lunge":
			await _m_lunge(actor, info, targets)
		"bounce":
			await _m_bounce(actor, info, targets)
		"swoop":
			await _m_swoop(actor, info, targets)
		"slam":
			await _m_slam(actor, info, targets)
		"leap":
			await _m_leap(actor, info, targets)
		"whip":
			await _m_whip(actor, info, targets)
		"breath":
			await _m_breath(actor, info, targets)
		"spit":
			await _m_spit(actor, info, targets)
		_:
			await _m_melee(actor, info, targets)
	var effs: Array = info.get("effects", [])
	if not effs.is_empty():
		var res := Combat.apply_effects(actor, info, targets)
		if not res.is_empty():
			_effect_fx(res)
			hud.refresh_all()
			await wait(0.5 if Settings.battle_anim == "full" else 0.28)
	if not def_target.is_empty():
		def_target["defend"] = false
	if info.get("basic", false) and actor["side"] == "ally" and actor["alive"]:
		var gain := Combat.restore(actor, "sp", maxf(2.0, round(float(actor["stats"]["sp"]) * 0.08)))
		if gain > 0:
			popup(actor, "+%d SP" % gain, Color("#b8f07a"))
	var av := view(actor)
	if av:
		av.rest_pose()
	hud.refresh_all()
	await wait(0.15 if Settings.battle_anim == "full" else 0.06)


func _hit(actor: Dictionary, info: Dictionary, t: Dictionary, fx_kind: String = "", parts: int = 1, quiet: bool = false) -> Dictionary:
	if not t["alive"] and info.get("type") != "heal":
		return {}
	var r := Combat.resolve_hit(actor, info, t, allies if t["side"] == "ally" else enemies)
	if r.get("kind") == "none":
		return r
	var tv := view(t)
	var av := view(actor)
	if r["kind"] == "heal" and r.get("def_up", false):
		popup(t, "%s ▲" % BattleText.stat_short("def"), UiKit.stat_color("def").lightened(0.2), false, 0.2)
	if r.get("veiled", false):
		popup(t, "0", Color("#a8a8b8"), false, 0.0, I18n.t("lg_veil_tag"), Color("#c8b8e0"))
		BattleFx.ring(fx_root, tv.center(), Color("#8a7a9a"), 6, 50, 0.4, 0.8, 3)
		Sfx.play("cursor", 0.7)
		hud.refresh_all()
		return r
	if r.get("veil_broken", false):
		_veil_break(t)
	if r.get("dodged", false):
		popup(t, I18n.t("prog_dodge"), Color("#b8f0ff"), true)
		tv.dodge(-1.0 if t["side"] == "ally" else 1.0)
		Sfx.play("cursor", 1.5)
		hud.refresh_all()
		return r
	if r.get("cover") is Dictionary:
		var cu: Dictionary = r["cover"]["unit"]
		var cv := view(cu)
		if cv:
			cv.hurt(-cv.facing, 0.8)
			BattleFx.bubble(fx_root, cv.feet() + Vector2(cv.cx(), 0), BattleFx.colors("shield")[0], maxf(20.0, cv.height() * 0.45), 0.5)
		popup(cu, str(int(r["cover"]["amount"])), Color("#ffb0b0"), false, 0.05, I18n.t("prog_cover"), Color("#8ae8ff"))
	if r.get("rally") is Array:
		for ru in r["rally"]:
			popup(ru, "%s ▲" % BattleText.stat_short("atk"), UiKit.stat_color("atk").lightened(0.2), false, 0.3)
	if int(r.get("drain", 0)) > 0:
		popup(actor, "+%d" % int(r["drain"]), UiKit.GOOD, false, 0.15)
	if r["kind"] == "heal":
		var amt := int(r["amount"])
		BattleFx.burst(fx_root, tv.center(), "heal", 14)
		BattleFx.ring(fx_root, tv.feet(), BattleFx.colors("heal")[0], 6, 30, 0.5, 0.35, 2)
		tv.flash(Color("#b8ffc8"), 0.3, 0.6)
		popup(t, "+%d" % amt if amt > 0 else "MAX", UiKit.GOOD)
		Sfx.play("heal")
		hud.refresh_all()
		return r
	var crit: bool = r.get("crit", false)
	var el := elem_of(info)
	var kind := fx_kind if fx_kind != "" else Combat.fx_for(info)
	var c := tv.center()
	var dir := av.facing if av else (1.0 if t["side"] == "ally" else -1.0)
	var ratio := clampf(float(r["amount"]) / maxf(1.0, float(t["stats"]["hp"])), 0.0, 1.0)
	var heavy: bool = bool(hit_mod.get("heavy", crit or ratio >= 0.22 or str(info.get("anim", "")) == "heavy"))
	if bool(hit_mod.get("noair", false)):
		heavy = false
	var pw := float(hit_mod.get("power", (1.8 if crit else 1.0) + ratio * 1.5))
	tv.hurt(dir, pw, el, heavy)
	if crit:
		cam_punch(tv.center(), 1.08)
	var isz := clampf(tv.height() * 0.42, 22.0, 64.0)
	if not quiet:
		if el != "none":
			BattleFx.impact(fx_root, c, el, isz, dir, crit)
		elif kind in ["slash", "heavy", "thrust", "slam", "bite", "arrow"]:
			BattleFx.impact(fx_root, c + Vector2(-dir * 4, 0), kind, isz * 0.9, dir, crit)
		else:
			BattleFx.impact(fx_root, c, "hit", isz * 0.8, dir, crit)
		if el != "none" and info.get("type") == "magical":
			BattleFx.burst(fx_root, c, el, 22 if crit else 16)
		else:
			BattleFx.burst(fx_root, c + Vector2(-dir * tv.width() * 0.2, 0), "hit", 12 if crit else 8, 1.3 if crit else 1.0)
			if kind in ["slash", "heavy", "thrust", "bite", "slam"]:
				var sk := "heavy" if kind in ["heavy", "slam"] else kind
				BattleFx.slash(fx_root, c, dir, Color.WHITE if el == "none" else BattleFx.colors(el)[1], maxf(18.0, minf(tv.height() * 0.45, 40.0)), sk, 0.24)
			if el != "none":
				BattleFx.burst(fx_root, c, el, 10)
		BattleFx.ring(fx_root, c, Color(1, 1, 1, 0.8), 2, 18 if not crit else 30, 0.25, 1.0, 1)
	var col := Color.WHITE
	var tag := ""
	var tag_col := Color.WHITE
	if crit:
		col = Color("#ffd24a")
		tag = BattleText.tx("crit")
		tag_col = Color("#ffe85a")
	if r.get("weak", false):
		col = Color("#ff9a4a") if not crit else col
		tag = BattleText.tx("weak")
		tag_col = Color("#ff9a4a")
	elif r.get("resist", false):
		col = Color("#a8a8b8")
		tag = BattleText.tx("resist")
		tag_col = Color("#a8a8b8")
	if t["side"] == "ally" and not crit:
		col = Color("#ffb0b0") if col == Color.WHITE else col
	if r.get("defended", false) and tag == "":
		tag = I18n.t("b2_act_guard")
		tag_col = Color("#8ae8ff")
	elif r.get("first", false) and tag == "":
		tag = I18n.t("b2_speed_bonus")
		tag_col = Color("#b8f0ff")
	if tag == "" and str(r.get("passive", "")) != "":
		tag = I18n.t("prog_ptag_" + str(r["passive"]))
		tag_col = Color("#ffd86a")
	var shown := int(r["amount"])
	if parts > 1 and shown > 1:
		shown = maxi(1, int(round(float(r["amount"]) / float(parts))))
		tv.hp_hold += float(int(r["amount"]) - shown)
	r["shown"] = shown
	r["col"] = col
	popup(t, str(shown), col, crit or r.get("weak", false), 0.0, tag, tag_col)
	Sfx.play("crit" if crit else "hit")
	var amp := 1.0 + ratio * 12.0 + (2.0 if crit else 0.0)
	if t["side"] == "enemy" and not crit and ratio < 0.08:
		amp *= 0.5
	shake(minf(amp, 9.0), 0.1 + ratio * 0.3)
	if crit:
		BattleFx.flash_rect(fx_root, Color(1, 1, 1, 0.25), 0.12)
	hitstop(float(hit_mod.get("stop", 0.07 + ratio * 0.08)) if not crit else 0.13)
	if not quiet and int(info.get("hits", 1)) <= 1:
		_fell(t)
	hud.refresh_all()
	return r


func _hit_all(actor: Dictionary, info: Dictionary, targets: Array, fx_kind: String = "") -> void:
	for t in targets:
		_hit(actor, info, t, fx_kind)


func _retreat(actor: Dictionary, dur: float = 0.28, arc: float = 14.0) -> void:
	var v := view(actor)
	_fell_all()
	if v == null:
		return
	if actor["alive"]:
		v.pose("idle")
	await v.move_to(Vector2.ZERO, dur, arc, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	BattleFx.burst(fx_root, v.feet(), "dust", 5, 0.5)
	v.rest_pose()


func _m_melee(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var p := approach_offset(actor, targets)
	var heavy: bool = str(info.get("anim", "")) == "heavy"
	v.frame("attack", 0)
	BattleFx.burst(fx_root, v.feet(), "dust", 6, 0.8)
	var dash := v.move_to(p, 0.24, 10.0 if not heavy else 26.0, Tween.TRANS_QUAD, Tween.EASE_IN)
	for k in 3:
		await wait(0.06)
		if is_instance_valid(v):
			v.afterimage(units_root)
	if dash.is_valid() and dash.is_running():
		await dash.finished
	var kind := Combat.fx_for(info)
	var el := elem_of(info)
	if el != "none" and info.get("type") == "physical":
		BattleFx.burst(fx_root, v.hand(), el, 10)
	for h in int(info.get("hits", 1)):
		v.frame("attack", 0)
		v.squash(0.9, 1.08, 0.1)
		await wait(0.06)
		v.frame("attack", 1)
		v.off.x += v.facing * 4.0
		Sfx.play("cursor", 0.6)
		await wait(0.04)
		v.frame("attack", 2)
		_hit_all(actor, info, targets, kind)
		if heavy:
			shake(2.5, 0.15)
		v.frame("attack", 3)
		await wait(0.08 if int(info.get("hits", 1)) > 1 else 0.11)
		v.frame("attack", 4)
		await wait(0.08 if int(info.get("hits", 1)) > 1 else 0.11)
		if not targets.any(func(t): return t["alive"]):
			break
	await _retreat(actor, 0.26, 14.0)


func _m_shoot(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var rain: bool = str(info.get("anim", "")) == "rain"
	v.frame("attack", 0)
	v.squash(1.05, 0.95, 0.3)
	var hp0 := v.hand()
	BattleFx.spawn_particles(fx_root, hp0, {"amount": 6, "colors": [Color.WHITE, Color("#fff3c8")], "vmin": 4, "vmax": 12, "radial": -60.0, "gravity": Vector2.ZERO, "life": 0.25, "ring": 8.0, "smin": 1, "smax": 1})
	await wait(0.22)
	v.frame("attack", 1)
	Sfx.play("cursor", 1.4)
	var el := elem_of(info)
	for h in int(info.get("hits", 1)):
		if rain:
			for i in 3:
				BattleFx.projectile(fx_root, v.hand(), v.hand() + Vector2(v.facing * (20 + i * 8), -140), "arrow", 0.2, 0.0)
			await wait(0.25)
			for t in targets:
				var tv := view(t)
				for i in 3:
					var dst := tv.center() + Vector2(randf_range(-12, 12), randf_range(-8, 8))
					BattleFx.projectile(fx_root, dst + Vector2(-v.facing * 30, -150), dst, "arrow", 0.18 + i * 0.03, 0.0)
			await wait(0.2)
			_hit_all(actor, info, targets, "hit")
		else:
			for t in targets:
				var tv2 := view(t)
				var kind := "arrow" if el == "none" else el
				BattleFx.projectile(fx_root, v.hand(), tv2.center(), kind, 0.2, 18.0)
			v.off.x -= v.facing * 3.0
			await wait(0.2)
			_hit_all(actor, info, targets, "thrust")
		v.frame("attack", 2)
		await wait(0.16)
		if not targets.any(func(t): return t["alive"]):
			break
	v.off = Vector2.ZERO
	await wait(0.1)
	v.rest_pose()


func _cast_intro(actor: Dictionary, kind: String, dur: float = 0.5) -> void:
	var v := view(actor)
	v.pose("cast")
	var c := BattleFx.colors(kind)
	BattleFx.circle(fx_root, v.feet() + Vector2(v.cx(), 0), kind, maxf(22.0, v.width() * 0.5), dur + 0.35)
	BattleFx.spawn_particles(fx_root, v.feet() + Vector2(v.cx(), -4), {"amount": 14, "colors": [c[1], c[0], c[2]], "vmin": 10, "vmax": 30, "gravity": Vector2(0, -80), "life": 0.6, "box": Vector2(v.width() * 0.4, 2), "smin": 1, "smax": 2, "add": true, "explosive": 0.2})
	v.flash(c[0], dur, 0.35)
	Sfx.play("magic")
	await wait(dur)


func _m_cast(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var typ := str(info.get("type", ""))
	var anim := str(info.get("anim", ""))
	var el := elem_of(info)
	if typ in ["heal", "buff", "debuff"] or anim in Combat.SUPPORT_ANIMS:
		var kind := "heal" if typ == "heal" or anim == "heal" else ("shield" if anim == "shield" else ("debuff" if typ == "debuff" else "buff"))
		if el != "none" and typ == "debuff":
			kind = el
		await _cast_intro(actor, "heal" if kind == "heal" else ("debuff" if typ == "debuff" else kind), 0.45)
		if typ == "heal":
			for h in int(info.get("hits", 1)):
				for t in targets:
					var tv := view(t)
					BattleFx.beam(fx_root, tv.feet() + Vector2(tv.cx(), 0), BattleFx.colors("heal"), 18, 120, 0.5)
				await wait(0.18)
				_hit_all(actor, info, targets)
				await wait(0.2)
		else:
			var others := targets.filter(func(t): return t != actor)
			var pk := "debuff" if typ == "debuff" else ("shield" if kind == "shield" else "buff")
			if typ == "debuff" and el != "none":
				pk = el
			if not others.is_empty():
				v.frame("attack", 1)
				for t in others:
					BattleFx.projectile(fx_root, v.hand(), view(t).center(), pk, 0.3, 24.0 if t["side"] != actor["side"] else 34.0)
				await wait(0.3)
			for t in targets:
				var tv2 := view(t)
				if typ == "debuff":
					BattleFx.burst(fx_root, tv2.center(), pk, 14)
					BattleFx.ring(fx_root, tv2.center(), BattleFx.colors(pk)[0], 30, 4, 0.35, 0.8, 2)
				else:
					BattleFx.burst(fx_root, tv2.center(), pk, 10)
			if typ == "debuff" and anim == "debuff":
				shake(2.0, 0.25)
				BattleFx.ring(fx_root, v.center(), BattleFx.colors("debuff")[0], 6, 80, 0.5, 0.7, 2)
			await wait(0.15)
		v.rest_pose()
		return
	await _cast_intro(actor, el if el != "none" else "none", 0.5)
	v.frame("attack", 1)
	for h in int(info.get("hits", 1)):
		await _deliver(actor, info, targets, el)
		_hit_all(actor, info, targets)
		await wait(0.2)
		if not targets.any(func(t): return t["alive"]):
			break
	await wait(0.15)
	v.rest_pose()


func _deliver(actor: Dictionary, info: Dictionary, targets: Array, el: String) -> void:
	var v := view(actor)
	match el:
		"fire":
			for t in targets:
				BattleFx.projectile(fx_root, v.hand(), view(t).center(), "fire", 0.32, 26.0)
			await wait(0.32)
			for t in targets:
				var tv := view(t)
				BattleFx.ring(fx_root, tv.center(), BattleFx.colors("fire")[0], 4, 34, 0.35, 0.8, 3)
				BattleFx.spawn_particles(fx_root, tv.center(), {"amount": 26, "colors": [Color("#fff3a0"), Color("#ff7a2a"), Color("#5a1a0a")], "vmin": 30, "vmax": 90, "gravity": Vector2(0, -120), "life": 0.7, "smin": 2, "smax": 3, "add": true, "radius": 8.0})
			shake(2.0, 0.15)
		"ice":
			for t in targets:
				var tv2 := view(t)
				for i in 3:
					var dst := tv2.center() + Vector2((i - 1) * 10, randf_range(-6, 6))
					BattleFx.projectile(fx_root, dst + Vector2(-v.facing * 14 + (i - 1) * 6, -110 - i * 14), dst, "ice", 0.26 + i * 0.05, 0.0)
			await wait(0.38)
			for t in targets:
				BattleFx.ring(fx_root, view(t).feet(), BattleFx.colors("ice")[1], 4, 30, 0.4, 0.35, 2)
		"thunder":
			darken.color.a = 0.35
			await wait(0.08)
			for t in targets:
				var tv3 := view(t)
				BattleFx.bolt(fx_root, Vector2(tv3.center().x + randf_range(-20, 20), -10), tv3.center(), BattleFx.colors("thunder")[0], 0.35, 2)
			BattleFx.flash_rect(fx_root, Color(1, 1, 0.85, 0.45), 0.15)
			shake(3.0, 0.2)
			Sfx.play("crit", 1.3)
			await wait(0.12)
			darken.color.a = 0.0
		"holy":
			for t in targets:
				var tv4 := view(t)
				BattleFx.beam(fx_root, tv4.feet() + Vector2(tv4.cx(), 0), BattleFx.colors("holy"), 26, 260, 0.55)
				BattleFx.ring(fx_root, tv4.feet() + Vector2(tv4.cx(), 0), BattleFx.colors("holy")[1], 6, 40, 0.5, 0.3, 2)
			await wait(0.28)
		"dark":
			for t in targets:
				var tv5 := view(t)
				BattleFx.projectile(fx_root, v.hand(), tv5.center(), "dark", 0.4, -20.0)
			await wait(0.4)
			for t in targets:
				var tv6 := view(t)
				BattleFx.ring(fx_root, tv6.center(), BattleFx.colors("dark")[0], 36, 2, 0.35, 0.9, 2)
				BattleFx.burst(fx_root, tv6.center(), "dark", 18)
			await wait(0.18)
		"wind":
			for t in targets:
				var tv7 := view(t)
				BattleFx.burst(fx_root, tv7.center(), "wind", 22)
				BattleFx.slash(fx_root, tv7.center() + Vector2(0, -6), 1.0, BattleFx.colors("wind")[1], 22, "slash", 0.3)
				BattleFx.slash(fx_root, tv7.center() + Vector2(0, 6), -1.0, BattleFx.colors("wind")[0], 18, "slash", 0.3)
			await wait(0.25)
		"poison":
			for t in targets:
				BattleFx.projectile(fx_root, v.hand(), view(t).center(), "glob", 0.34, 30.0)
			await wait(0.34)
		_:
			for t in targets:
				BattleFx.projectile(fx_root, v.hand(), view(t).center(), "none", 0.3, 16.0)
			await wait(0.3)


func _m_lunge(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var p := approach_offset(actor, targets, 0.15)
	v.frame("attack", 0)
	v.sq = Vector2(1.15, 0.8)
	await v.move_to(Vector2(-v.facing * 10, 2), 0.16, 0.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	v.sq = Vector2(1.3, 0.85)
	v.frame("attack", 1)
	BattleFx.burst(fx_root, v.feet(), "dust", 8, 1.0)
	await v.move_to(p, 0.18, 20.0, Tween.TRANS_QUAD, Tween.EASE_IN).finished
	v.sq = Vector2.ONE
	for h in int(info.get("hits", 1)):
		_hit_all(actor, info, targets, "bite" if info.get("basic", false) or str(info.get("anim")) == "slash" else "")
		await wait(0.14)
	v.frame("attack", 2)
	await wait(0.12)
	await _retreat(actor, 0.3, 16.0)


func _m_bounce(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var p := approach_offset(actor, targets, 0.1)
	for i in range(1, 4):
		v.sq = Vector2(1.25, 0.7)
		await wait(0.07)
		v.sq = Vector2(0.85, 1.2)
		v.frame("attack", mini(i - 1, 2))
		await v.move_to(p * float(i) / 3.0, 0.16, 34.0 if i == 3 else 14.0, Tween.TRANS_LINEAR, Tween.EASE_IN_OUT).finished
		v.sq = Vector2(1.3, 0.75)
		if i == 3:
			_hit_all(actor, info, targets, "hit" if info.get("basic", false) else "")
			shake(1.5, 0.12)
		else:
			BattleFx.burst(fx_root, v.feet(), "dust", 4, 0.4)
		await wait(0.06)
	v.sq = Vector2.ONE
	for h in range(1, int(info.get("hits", 1))):
		_hit_all(actor, info, targets)
		await wait(0.15)
	await wait(0.1)
	v.sq = Vector2(0.9, 1.15)
	await v.move_to(Vector2.ZERO, 0.3, 26.0).finished
	v.sq = Vector2(1.2, 0.8)
	await wait(0.06)
	v.sq = Vector2.ONE
	v.rest_pose()


func _m_swoop(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var p := approach_offset(actor, targets, 0.1)
	await v.move_to(Vector2(p.x * 0.4, -60), 0.22, 0.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	v.frame("attack", 1)
	await v.move_to(p + Vector2(0, -8), 0.16, 0.0, Tween.TRANS_QUAD, Tween.EASE_IN).finished
	for h in int(info.get("hits", 1)):
		_hit_all(actor, info, targets, "slash" if info.get("basic", false) else "")
		await wait(0.12)
	v.frame("attack", 2)
	await v.move_to(Vector2(p.x * 0.4, -50), 0.18, 0.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	await v.move_to(Vector2.ZERO, 0.22, 0.0).finished
	v.rest_pose()


func _m_slam(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var p := approach_offset(actor, targets, 0.2)
	await v.move_to(Vector2(p.x * 0.85, p.y), 0.4, 4.0).finished
	v.frame("attack", 0)
	v.sq = Vector2(0.94, 1.12)
	await v.move_to(Vector2(p.x * 0.85, p.y - 16), 0.3, 0.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	v.frame("attack", 1)
	v.sq = Vector2(1.12, 0.86)
	await v.move_to(Vector2(p.x * 0.85, p.y), 0.07, 0.0, Tween.TRANS_QUAD, Tween.EASE_IN).finished
	shake(7.0, 0.45)
	Sfx.play("crit", 0.7)
	var fl := v.feet() + Vector2(v.facing * v.width() * 0.5, 0)
	BattleFx.ring(fx_root, fl, Color("#d8c8a8"), 6, 90, 0.6, 0.25, 3)
	BattleFx.burst(fx_root, fl, "dust", 26, 1.6)
	_hit_all(actor, info, targets, "slam")
	for h in range(1, int(info.get("hits", 1))):
		await wait(0.16)
		_hit_all(actor, info, targets, "heavy")
	v.frame("attack", 2)
	await wait(0.35)
	v.sq = Vector2.ONE
	await _retreat(actor, 0.45, 4.0)


func _m_leap(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	var p := approach_offset(actor, targets, 0.2)
	v.frame("attack", 0)
	v.sq = Vector2(1.1, 0.85)
	await wait(0.14)
	v.sq = Vector2(0.92, 1.1)
	BattleFx.burst(fx_root, v.feet(), "dust", 10, 1.2)
	await v.move_to(p, 0.34, 50.0).finished
	v.sq = Vector2(1.15, 0.88)
	v.frame("attack", 1)
	shake(5.0, 0.3)
	Sfx.play("crit", 0.8)
	BattleFx.burst(fx_root, v.feet(), "dust", 16, 1.3)
	_hit_all(actor, info, targets, "heavy")
	for h in range(1, int(info.get("hits", 1))):
		await wait(0.15)
		v.frame("attack", 2)
		_hit_all(actor, info, targets, "slash")
	v.frame("attack", 2)
	await wait(0.3)
	v.sq = Vector2.ONE
	await _retreat(actor, 0.32, 20.0)


func _m_whip(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	v.frame("attack", 0)
	v.sq = Vector2(0.9, 1.0)
	await wait(0.15)
	v.sq = Vector2(1.2, 1.0)
	v.frame("attack", 1)
	for t in targets:
		var tv := view(t)
		var b := BattleFx.bolt(fx_root, v.hand(), tv.center(), Color("#6ac84a"), 0.3, 2)
		b.seed_i = 7
	await wait(0.12)
	for h in int(info.get("hits", 1)):
		_hit_all(actor, info, targets, "slash")
		await wait(0.16)
	v.sq = Vector2.ONE
	v.rest_pose()


func _m_breath(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	v.frame("attack", 0)
	v.sq = Vector2(0.95, 1.08)
	await wait(0.3)
	v.frame("attack", 1)
	v.sq = Vector2.ONE
	var el := elem_of(info)
	var c := BattleFx.colors(el if el != "none" else "fire")
	var aim := Vector2.ZERO
	for t in targets:
		aim += view(t).center()
	aim /= maxf(1.0, float(targets.size()))
	var d := (aim - v.hand()).normalized()
	var p := BattleFx.spawn_particles(fx_root, v.hand(), {"amount": 60, "one_shot": false, "explosive": 0.0, "colors": [c[1], c[0], c[2]], "dir": d, "spread": 14.0, "vmin": 160, "vmax": 230, "gravity": Vector2(0, -20), "life": 0.6, "smin": 2, "smax": 3, "add": true})
	shake(2.0, 0.6)
	await wait(0.45)
	for h in int(info.get("hits", 1)):
		_hit_all(actor, info, targets)
		await wait(0.15)
	p.emitting = false
	get_tree().create_timer(0.8, false).timeout.connect(p.queue_free)
	await wait(0.2)
	v.rest_pose()


func _m_spit(actor: Dictionary, info: Dictionary, targets: Array) -> void:
	var v := view(actor)
	v.frame("attack", 0)
	v.sq = Vector2(1.1, 0.9)
	await wait(0.2)
	v.frame("attack", 1)
	v.sq = Vector2(0.9, 1.1)
	for t in targets:
		BattleFx.projectile(fx_root, v.hand(), view(t).center(), "glob", 0.3, 30.0)
	await wait(0.3)
	v.sq = Vector2.ONE
	for h in int(info.get("hits", 1)):
		_hit_all(actor, info, targets)
		await wait(0.15)
	v.rest_pose()


func _effect_fx(res: Array) -> void:
	var by_unit := {}
	for r in res:
		var uid := int(r["unit"]["uid"])
		if not by_unit.has(uid):
			by_unit[uid] = []
		by_unit[uid].append(r)
	var any_buff := false
	var any_debuff := false
	for uid in by_unit:
		var list: Array = by_unit[uid]
		var u: Dictionary = list[0]["unit"]
		var v := view(u)
		if v == null:
			continue
		var i := 0
		var shown := {}
		for r in list:
			var kind := str(r["kind"])
			var stt := str(r.get("stat", ""))
			var key := kind + stt
			if shown.has(key):
				continue
			shown[key] = true
			match kind:
				"buff":
					any_buff = true
					popup(u, "%s ▲" % BattleText.stat_short(stt), UiKit.stat_color(stt).lightened(0.2), false, 0.1 * i)
					if not shown.has("_aura"):
						shown["_aura"] = true
						BattleFx.arrows(fx_root, v.feet() + Vector2(v.cx(), 0), true, BattleFx.colors("buff")[0], 0.9)
						BattleFx.burst(fx_root, v.center(), "buff", 12)
						BattleFx.ring(fx_root, v.feet() + Vector2(v.cx(), 0), BattleFx.colors("buff")[0], 6, 28, 0.5, 0.35, 2)
						if stt in ["def", "res"]:
							BattleFx.bubble(fx_root, v.feet() + Vector2(v.cx(), 0), BattleFx.colors("shield")[0], maxf(18.0, v.height() * 0.45), 0.8)
						v.flash(Color("#ffe38a"), 0.35, 0.5)
				"debuff":
					any_debuff = true
					popup(u, "%s ▼" % BattleText.stat_short(stt), Color("#e0a0ff"), false, 0.1 * i)
					if not shown.has("_aura"):
						shown["_aura"] = true
						BattleFx.arrows(fx_root, v.feet() + Vector2(v.cx(), 0), false, BattleFx.colors("debuff")[0], 0.9)
						BattleFx.burst(fx_root, v.center(), "debuff", 12)
						v.flash(Color("#a05aff"), 0.35, 0.5)
				"regen":
					any_buff = true
					popup(u, BattleText.tx("regen"), UiKit.GOOD, false, 0.1 * i)
					BattleFx.burst(fx_root, v.center(), "heal", 10)
				"dot":
					any_debuff = true
					popup(u, BattleText.tx("dot" if stt == "poison" else stt), StatusFx.dot_color(stt), false, 0.1 * i)
					StatusFx.burst(fx_root, v.center(), stt, 12)
				"stun":
					popup(u, BattleText.tx("stun"), Color("#ffe14a"), false, 0.1 * i)
					_stars(v)
				"resist_stun":
					popup(u, BattleText.tx("immune"), Color("#a8a8b8"), false, 0.1 * i)
				"taunt":
					popup(u, BattleText.tx("taunt"), Color("#ff9a6a"), false, 0.1 * i)
					BattleFx.ring(fx_root, v.center(), Color("#ff6a4a"), 6, 44, 0.5, 1.0, 2)
					shake(1.5, 0.15)
				"cleanse":
					popup(u, BattleText.tx("cleansed"), Color("#e8fff0"), false, 0.1 * i)
					BattleFx.burst(fx_root, v.center(), "holy", 12)
			i += 1
	if any_buff:
		Sfx.play("buff")
	if any_debuff:
		Sfx.play("debuff")


func _do_guard(actor: Dictionary) -> void:
	if actor["side"] == "ally":
		await tut("battle_guard")
	actor["guard"] = true
	var v := view(actor)
	v.pose("guard")
	BattleFx.bubble(fx_root, v.feet() + Vector2(v.cx(), 0), BattleFx.colors("shield")[0], maxf(20.0, v.height() * 0.42), 0.9)
	BattleFx.burst(fx_root, v.center(), "shield", 12)
	v.flash(Color("#bfe0ff"), 0.3, 0.5)
	Sfx.play("buff")
	hud.banner(BattleText.tx("guarding", {"name": actor["name"]}), Color("#bfe0ff"), 1.0)
	log_add(I18n.t("battle_log_guard", {"name": actor["name"]}))
	var hp := Combat.restore(actor, "hp", round(float(actor["stats"]["hp"]) * 0.05))
	var mp := Combat.restore(actor, "mp", round(float(actor["stats"]["mp"]) * 0.08))
	var sp := Combat.restore(actor, "sp", round(float(actor["stats"]["sp"]) * 0.12))
	if hp > 0:
		popup(actor, "+%d" % hp, UiKit.GOOD)
	if mp > 0 and actor["side"] == "ally":
		popup(actor, "+%d MP" % mp, Color("#8cc8ff"), false, 0.1)
	if sp > 0 and actor["side"] == "ally":
		popup(actor, "+%d SP" % sp, Color("#b8f07a"), false, 0.2)
	hud.refresh_all()
	await wait(0.75)


func _do_item(actor: Dictionary, act: Dictionary) -> void:
	await tut("battle_item")
	var item_id := str(act.get("item_id", ""))
	var item: Dictionary = Db.items.get(item_id, {})
	if item.is_empty() or not Inventory.remove(item_id, 1):
		return
	var targets: Array = act.get("targets", [])
	var eff: Dictionary = item.get("effect", {}) if item.get("effect") is Dictionary else {}
	log_add(I18n.t("battle_log_item", {"name": actor["name"], "item": Db.item_name(item_id)}))
	hud.banner(Db.item_name(item_id), Db.tier_color(str(item.get("tier", "common"))), 1.4, {}, str(item.get("icon", "potion")))
	var v := view(actor)
	v.pose("cast")
	var ic := Art.icon(str(item.get("icon", "potion")))
	if ic:
		var spr := Sprite2D.new()
		spr.texture = ic
		spr.position = v.top() + Vector2(0, -10)
		spr.z_index = 5
		fx_root.add_child(spr)
		var tw := spr.create_tween()
		tw.tween_property(spr, "position:y", spr.position.y - 12, 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.tween_interval(0.15)
		tw.tween_property(spr, "modulate:a", 0.0, 0.2)
		tw.tween_callback(spr.queue_free)
	Sfx.play("open")
	await wait(0.4)
	if eff.get("damage") is Dictionary:
		var el := str(eff["damage"].get("element", "fire"))
		for t in targets:
			BattleFx.projectile(fx_root, v.hand(), view(t).center(), el, 0.35, 40.0)
		await wait(0.35)
		for t in targets:
			var tv := view(t)
			BattleFx.burst(fx_root, tv.center(), el, 24)
			BattleFx.ring(fx_root, tv.center(), BattleFx.colors(el)[0], 4, 40, 0.4, 0.8, 3)
		shake(3.0, 0.25)
	var results := Combat.apply_item(actor, item, targets, bonus)
	var any_buff := false
	var any_debuff := false
	for r in results:
		var u: Dictionary = r["unit"]
		var tv2 := view(u)
		var i := 0
		if r["revived"]:
			tv2.revive()
			BattleFx.beam(fx_root, tv2.feet() + Vector2(tv2.cx(), 0), BattleFx.colors("holy"), 24, 200, 0.7)
			popup(u, BattleText.tx("revived"), Color("#fff3b0"), false, 0.0)
			i += 1
		if int(r["hp"]) > 0:
			popup(u, "+%d" % int(r["hp"]), UiKit.GOOD, false, 0.1 * i)
			BattleFx.burst(fx_root, tv2.center(), "heal", 16)
			BattleFx.ring(fx_root, tv2.feet() + Vector2(tv2.cx(), 0), BattleFx.colors("heal")[0], 6, 30, 0.5, 0.35, 2)
			tv2.flash(Color("#b8ffc8"), 0.3, 0.6)
			Sfx.play("heal")
			i += 1
		if int(r["mp"]) > 0:
			popup(u, "+%d MP" % int(r["mp"]), Color("#8cc8ff"), false, 0.1 * i)
			BattleFx.burst(fx_root, tv2.center(), "ice", 10)
			i += 1
		if int(r["sp"]) > 0:
			popup(u, "+%d SP" % int(r["sp"]), Color("#b8f07a"), false, 0.1 * i)
			BattleFx.burst(fx_root, tv2.center(), "wind", 10)
			i += 1
		if int(r["dmg"]) > 0:
			tv2.hurt(v.facing, 1.2)
			popup(u, str(int(r["dmg"])), Color.WHITE, false, 0.0)
			Sfx.play("hit")
		if r["regen"]:
			popup(u, BattleText.tx("regen"), UiKit.GOOD, false, 0.1 * i)
			BattleFx.burst(fx_root, tv2.center(), "heal", 10)
			i += 1
		if r["cleansed"]:
			popup(u, BattleText.tx("cleansed"), Color("#e8fff0"), false, 0.1 * i)
			i += 1
		if not (r["buffs"] as Array).is_empty():
			any_buff = true
			BattleFx.arrows(fx_root, tv2.feet() + Vector2(tv2.cx(), 0), true, BattleFx.colors("buff")[0], 0.9)
			BattleFx.burst(fx_root, tv2.center(), "buff", 12)
			BattleFx.ring(fx_root, tv2.feet() + Vector2(tv2.cx(), 0), BattleFx.colors("buff")[0], 6, 28, 0.5, 0.35, 2)
			for s in r["buffs"]:
				popup(u, "%s ▲" % BattleText.stat_short(str(s)), UiKit.stat_color(str(s)).lightened(0.2), false, 0.1 * i)
				i += 1
		if not (r["debuffs"] as Array).is_empty():
			any_debuff = true
			BattleFx.arrows(fx_root, tv2.feet() + Vector2(tv2.cx(), 0), false, BattleFx.colors("debuff")[0], 0.9)
			BattleFx.burst(fx_root, tv2.center(), "debuff", 12)
			tv2.flash(Color("#a05aff"), 0.35, 0.5)
			for s in r["debuffs"]:
				popup(u, "%s ▼" % BattleText.stat_short(str(s)), Color("#e0a0ff"), false, 0.1 * i)
				i += 1
	if any_buff:
		Sfx.play("buff")
	if any_debuff:
		Sfx.play("debuff")
	if eff.get("bonus") is Dictionary:
		BattleFx.burst(fx_root, v.top(), "coins", 20)
		BattleFx.ring(fx_root, v.center(), Color("#ffd24a"), 4, 40, 0.5, 1.0, 2)
		Sfx.play("coin")
		popup(actor, BattleText.tx("bonus"), Color("#ffd24a"))
		hud.pulse_bonus()
	hud.refresh_all()
	await wait(0.75)
	v.rest_pose()


func reserve_ids() -> Array:
	if str(current.get("member_id", "")) == Legend.hero_id() and Legend.sealed_battle(enemies):
		return []
	var active := {}
	for a in allies:
		active[str(a.get("member_id", ""))] = true
	var out := []
	for id in Game.state.get("roster", []):
		var sid := str(id)
		if active.has(sid):
			continue
		var m := Party.member(sid)
		if m.is_empty():
			continue
		var alive_b := true
		for b in benched:
			if str(b.get("member_id", "")) == sid:
				alive_b = b["alive"]
		if int(m.get("hp", 0)) > 0 and alive_b:
			out.append(sid)
	return out


func _do_swap(actor: Dictionary, act: Dictionary) -> Dictionary:
	await tut("battle_swap")
	var idx := allies.find(actor)
	var mid := str(act.get("member_id", ""))
	if idx < 0 or mid == "":
		return {}
	Combat.sync_members([actor])
	var nu := Combat.make_ally(mid, idx)
	for b in benched:
		if str(b.get("member_id", "")) == mid:
			nu = b
			benched.erase(b)
			break
	if nu.is_empty():
		return {}
	Sfx.play("confirm")
	var ov := view(actor)
	ov.pose("idle")
	await ov.move_to(Vector2(200, 0), 0.35, 6.0, Tween.TRANS_QUAD, Tween.EASE_IN).finished
	ov.visible = false
	benched.append(actor)
	nu["next"] = actor["next"]
	nu["slot"] = idx
	var before := _homes_now()
	allies[idx] = nu
	Combat.update_rows(allies)
	var nv := view(nu)
	if nv == null:
		nv = _make_view(nu)
	nv.visible = true
	layout()
	_slide_homes(before, [int(nu["uid"])])
	nv.off = Vector2(200, 0)
	await nv.move_to(Vector2.ZERO, 0.35, 8.0, Tween.TRANS_QUAD, Tween.EASE_OUT).finished
	BattleFx.burst(fx_root, nv.center(), "buff", 12)
	BattleFx.burst(fx_root, nv.feet(), "dust", 6)
	hud.banner(BattleText.tx("swap_in", {"name": nu["name"]}), Color("#bff4ff"), 1.1)
	hud.rebuild_cards()
	await wait(0.5)
	return nu


func field_down() -> bool:
	return not allies.any(func(u): return u["alive"])


func _reserve_enter() -> void:
	var ids := reserve_ids().slice(0, Party.MAX_ACTIVE)
	if ids.is_empty():
		return
	current = {}
	hud.refresh_all()
	await clear_fallen()
	benched.append_array(allies)
	allies = []
	for id in ids:
		var nu := {}
		for b in benched:
			if str(b.get("member_id", "")) == str(id) and b["alive"]:
				nu = b
				benched.erase(b)
				break
		if nu.is_empty():
			nu = Combat.make_ally(str(id), allies.size())
		nu["slot"] = allies.size()
		nu["acted"] = true
		allies.append(nu)
		if view(nu) == null:
			_make_view(nu)
	Combat.update_rows(allies)
	layout()
	for i in allies.size():
		var v := view(allies[i])
		v.visible = true
		v.pose("idle")
		v.off = Vector2(220 + i * 24, 0)
		v.move_to(Vector2.ZERO, 0.5 + i * 0.07, 6.0, Tween.TRANS_CUBIC, Tween.EASE_OUT)
	hud.rebuild_cards()
	Sfx.play("confirm")
	hud.banner(BattleText.tx("reserve_in"), Color("#bff4ff"), 1.4)
	log_add(BattleText.tx("reserve_in"))
	await wait(0.75)
	for a in allies:
		BattleFx.burst(fx_root, view(a).feet(), "dust", 6, 0.6)
		BattleFx.burst(fx_root, view(a).center(), "buff", 10)
	hud.refresh_all()
	await tut("battle_reserve")
	await wait(0.5)


func _do_row(actor: Dictionary) -> void:
	var before := _homes_now()
	actor["row"] = "back" if str(actor.get("row", "front")) == "front" else "front"
	Combat.update_rows(allies)
	Sfx.play("confirm")
	layout()
	_slide_homes(before)
	hud.banner(BattleText.tx("row_" + str(actor["row"]), {"name": actor["name"]}), Color("#bff4ff"), 1.0)
	hud.rebuild_cards()
	await wait(0.6)
	BattleFx.burst(fx_root, view(actor).feet(), "dust", 6)
	view(actor).rest_pose()


func _do_flee() -> bool:
	await tut("battle_flee")
	if not can_flee:
		hud.banner(I18n.t("battle_cant_flee"), Color("#ff8a8a"), 1.2)
		Sfx.play("error")
		await wait(0.9)
		return false
	var ok := randf() < Combat.flee_chance(allies, enemies)
	if ok:
		Sfx.play("confirm")
		hud.banner(I18n.t("battle_flee_ok"), Color("#bff4ff"), 1.4)
		for a in allies:
			if a["alive"]:
				var v := view(a)
				BattleFx.burst(fx_root, v.feet(), "dust", 8)
				v.move_to(Vector2(240, 0), 0.6, 4.0, Tween.TRANS_QUAD, Tween.EASE_IN)
		await wait(0.9)
		return true
	Sfx.play("error")
	for a in allies:
		if a["alive"]:
			view(a).move_to(Vector2(30, 0), 0.25, 0.0, Tween.TRANS_QUAD, Tween.EASE_OUT)
	await wait(0.3)
	hud.banner(I18n.t("battle_flee_fail"), Color("#ff8a8a"), 1.2)
	for a in allies:
		if a["alive"]:
			view(a).move_to(Vector2.ZERO, 0.3, 0.0)
	await wait(0.8)
	return false


func _fell(u: Dictionary) -> void:
	var v := view(u)
	if u["alive"] or v == null or v.dead_done:
		return
	u["guard"] = false
	u["buffs"] = []
	u["regens"] = []
	u["dots"] = []
	u["stun"] = 0
	u["taunt"] = 0
	u["fulgor"] = 0
	v.telegraph("")
	v.die(fx_root)
	log_add(I18n.t("battle_log_defeated" if u["side"] == "enemy" else "battle_log_ally_down", {"target": u["name"]}))
	if u["side"] == "enemy":
		Sfx.play("defeat", 1.4)
	else:
		popup(u, BattleText.tx("ko"), Color("#ff6b6b"), false, 0.95)
		shake(2.0, 0.2)


func _fell_all() -> void:
	for u in all_units():
		_fell(u)


func clear_fallen() -> void:
	var last: BattleUnit = null
	for u in allies:
		var v := view(u)
		if u["alive"] or v == null or v.gone:
			continue
		if last:
			await wait(0.12)
		v.fade_away(fx_root)
		last = v
	if last == null:
		return
	Sfx.play("heal", 0.7)
	while is_instance_valid(last) and not last.gone:
		await get_tree().process_frame
	await wait(0.35)


func _death_check() -> void:
	for u in all_units():
		if not u["alive"] and not view(u).dead_done:
			_fell(u)
	var left := 0.0
	for u in all_units():
		var v := view(u)
		if v:
			left = maxf(left, v.fall_left)
	if left <= 0.0:
		return
	hud.refresh_all()
	await wait(left)


func _phase_check() -> void:
	for u in enemies:
		var ph := Combat.check_phase(u)
		if not ph.is_empty():
			await _phase_banner(u, ph)
		if bool(u.get("veil", false)) and not bool(u.get("veil_told", false)):
			u["veil_told"] = true
			await _veil_rise(u)


func _veil_rise(u: Dictionary) -> void:
	var v := view(u)
	Sfx.play("debuff")
	shake(5.0, 0.6)
	v.aura_on("aura_purple", 1.4)
	BattleFx.ring(fx_root, v.center(), Color("#8a7a9a"), 10, 110, 1.0, 0.6, 4)
	BattleFx.burst(fx_root, v.center(), "dark", 30)
	v.flash(Color("#6a5a7a"), 0.9, 0.9)
	await hud.boss_line(u, I18n.t("lg_veil_say"))
	hud.banner(I18n.t("lg_veil"), Color("#c8b8e0"), 2.0, u)
	await wait(1.2)


func _veil_break(u: Dictionary) -> void:
	var v := view(u)
	v.aura_off(0.2)
	BattleFx.flash_rect(fx_root, Color(1.0, 0.95, 0.75, 0.8), 0.35)
	BattleFx.ring(fx_root, v.center(), UiKit.GOLD, 8, 140, 0.8, 0.8, 5)
	BattleFx.burst(fx_root, v.center(), "holy", 40, 1.6)
	shake(8.0, 0.5)
	Sfx.play("crit")
	hud.banner(I18n.t("lg_veil_broken"), UiKit.GOLD, 1.8, u)


func _legend_hero_back() -> void:
	var hid := Legend.hero_id()
	if allies.any(func(a): return str(a.get("member_id", "")) == hid):
		return
	var back: Array = benched.filter(func(b): return str(b.get("member_id", "")) == hid)
	if back.is_empty():
		return
	var hero: Dictionary = back[0]
	benched.erase(hero)
	if allies.size() >= Party.MAX_ACTIVE:
		var idx := allies.size() - 1
		for i in allies.size():
			if not allies[i]["alive"]:
				idx = i
		var out: Dictionary = allies[idx]
		Combat.sync_members([out])
		if view(out):
			view(out).visible = false
		benched.append(out)
		allies.remove_at(idx)
	allies.push_front(hero)
	for i in allies.size():
		allies[i]["slot"] = i
	Combat.update_rows(allies)
	if view(hero) == null:
		_make_view(hero)
	view(hero).visible = true
	layout()


func _legend_awaken() -> void:
	_legend_hero_back()
	var boss := Legend.veiled(enemies)
	var hid := Legend.hero_id()
	var hero: Dictionary = {}
	var friend: Dictionary = {}
	for a in allies:
		if str(a.get("member_id", "")) == hid:
			hero = a
		elif friend.is_empty() or (a["alive"] and not friend["alive"]):
			friend = a
	if hero.is_empty():
		return
	phase = "awaken"
	hud.close_menu()
	var form := Legend.form_index(Legend.current()) + 1
	Music.stop(0.8)
	var tw := create_tween()
	tw.tween_property(darken, "color:a", 1.0, 0.6)
	await wait(0.7)
	if friend.is_empty():
		friend = {"id": "lyra", "member_id": "lyra", "name": Db.char_name("lyra")}
	var others: Array = allies.filter(func(a): return a != hero).map(func(a): return str(a.get("member_id", "")))
	others.erase(str(friend["member_id"]))
	others.push_front(str(friend["member_id"]))
	var res := Legend.awaken_units(allies)
	for u in res["revived"]:
		view(u).revive()
	hud.rebuild_cards()
	hud.refresh_all()
	tw.kill()
	darken.color.a = 0.35
	await AwakenScene.play(hud, {
		"form": form, "friends": others, "hero": hid, "hero_name": hero["name"], "friend_name": friend["name"],
		"line1": I18n.t("lg_awake_1"), "line2": I18n.t("lg_awake_2"), "vow": I18n.t("lg_awake_vow"),
		"title": I18n.t("lg_awake_title"), "sword_name": Db.item_name(Legend.awakened_id()),
	})
	var hv := view(hero)
	hv.pose("victory")
	hv.aura_on("aura_gold", 1.4)
	for a in allies:
		var av := view(a)
		BattleFx.beam(fx_root, av.feet() + Vector2(av.cx(), 0), BattleFx.colors("holy"), 24, 200, 0.9)
		BattleFx.burst(fx_root, av.center(), "heal", 16)
	for u in res["revived"]:
		popup(u, BattleText.tx("revived"), Color("#fff3b0"))
	await wait(0.6)
	await hud.boss_line(boss, I18n.t("lg_awake_3"))
	var tw2 := create_tween()
	tw2.tween_property(darken, "color:a", 0.0, 0.4)
	hv.aura_off(0.6)
	hv.rest_pose()
	hud.banner(I18n.t("lg_awake_goal", {"name": hero["name"]}), UiKit.GOLD, 2.6, hero)
	await wait(1.4)


func _phase_banner(u: Dictionary, ph: Dictionary) -> void:
	var v := view(u)
	var ps := BattleAnim.phase_spec(u)
	if not ps.is_empty() and v:
		var pa := BattleAnim.new(self)
		pa.setup(u, {}, [])
		pa.vars = (ps.get("vars", {}) as Dictionary).duplicate()
		await pa.run_seq(ps["seq"])
	shake(4.0, 0.5)
	Sfx.play("debuff")
	var tw := create_tween()
	tw.tween_property(darken, "color:a", 0.45, 0.25)
	BattleFx.ring(fx_root, v.center(), Color("#ff4a6a"), 10, 90, 0.9, 0.6, 3)
	BattleFx.spawn_particles(fx_root, v.center(), {"amount": 36, "colors": [Color("#ffb0c0"), Color("#ff4a6a"), Color("#5a0a1a")], "vmin": 40, "vmax": 110, "gravity": Vector2(0, -50), "life": 1.1, "radius": 30.0, "smin": 1, "smax": 3, "add": true})
	v.flash(Color("#ff4a6a"), 0.8, 0.9)
	var say := I18n.tr_obj(ph.get("say", ""))
	if say == "":
		say = I18n.t("battle_boss_phase", {"name": u["name"]})
	await hud.boss_line(u, say)
	for b in ph.get("buff", []):
		if b is Dictionary:
			popup(u, "%s ▲" % BattleText.stat_short(str(b.get("stat", "atk"))), UiKit.stat_color(str(b.get("stat", "atk"))), false, 0.0)
	if ph.has("heal"):
		popup(u, "+", UiKit.GOOD, false, 0.1)
		BattleFx.burst(fx_root, v.center(), "heal", 16)
	if ph.get("weak") is Array and not (ph["weak"] as Array).is_empty():
		var wel := str(ph["weak"][0])
		var wcol: Color = BattleFx.colors(wel)[0] if wel in Combat.ELEMENTS else Color("#ffd86a")
		BattleFx.ring(fx_root, v.center(), wcol, 8, 70, 0.8, 0.5, 3)
		BattleFx.burst(fx_root, v.center(), wel if wel in Combat.ELEMENTS else "buff", 24)
		v.flash(wcol, 0.6, 0.8)
		var wtxt := I18n.t("prog_weak_shift_known", {"el": I18n.t("element_" + wel)}) if u["revealed"].has(wel) else I18n.t("prog_weak_shift")
		hud.banner(wtxt, wcol.lightened(0.3), 1.6, u)
		await wait(0.6)
	var tw2 := create_tween()
	tw2.tween_property(darken, "color:a", 0.0, 0.3)
	hud.refresh_all()
	await wait(0.4)


func _finish(result: String) -> void:
	if finished:
		return
	finished = true
	outcome_result = result
	phase = "end"
	defense_open = false
	defense_armed = false
	stage.process_mode = Node.PROCESS_MODE_INHERIT
	cam_z = 1.0
	hud.close_menu()
	await wait(0.3)
	if result == "win":
		await _victory()
		battle_ended.emit("win")
		Game.end_battle("win", victory_data)
	elif result == "flee":
		Combat.sync_members(allies + benched, true)
		battle_ended.emit("flee")
		Game.end_battle("flee", {})
	else:
		await _defeat()
		battle_ended.emit("lose")
		Game.end_battle("lose", {})


func _victory() -> void:
	Music.stop(0.3)
	Sfx.play("victory")
	for a in allies:
		if a["alive"]:
			view(a).pose("victory")
	await wait(0.6)
	var res := Combat.apply_victory(allies + benched, enemies, bonus, is_boss)
	victory_data = res
	await tut("victory")
	if int(res.get("rewards", {}).get("ap", 0)) > 0:
		await tut("prog_ap")
	await hud.show_victory(res, bonus)
	var leveled := false
	for row in res.get("rows", []):
		if int(row["end_level"]) > int(row["start_level"]):
			leveled = true
	if leveled:
		await tut("levelup")
	await hud.wait_victory_closed()


func _defeat() -> void:
	Music.stop(0.6)
	Sfx.play("defeat")
	var tw := create_tween()
	tw.tween_property(darken, "color:a", 0.6, 1.0)
	await hud.show_defeat()
	Combat.sync_members(allies + benched, false)


class _PopStar extends Node2D:
	var col := Color.WHITE
	var t := 0.0

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()

	func _draw() -> void:
		var k := clampf(t / 0.35, 0.0, 1.0)
		if k >= 1.0:
			return
		var pts := PackedVector2Array()
		var r1 := 18.0 + k * 16.0
		for i in 14:
			var an := TAU * float(i) / 14.0 + t * 2.0
			pts.append(Vector2(cos(an), sin(an) * 0.6) * (r1 if i % 2 == 0 else r1 * 0.5))
		draw_colored_polygon(pts, Color(col.r, col.g, col.b, 0.45 * (1.0 - k)))
