class_name BattleHud
extends Control

signal action_chosen(act: Dictionary)
signal victory_closed
signal confirm_done(res: String)

const CMDS := ["attack", "skills", "items", "guard", "swap", "flee", "fulgor"]
const CMD_ICONS := {"attack": "attack", "skills": "skills", "items": "bag", "guard": "guard", "swap": "swap", "flee": "flee", "fulgor": "star"}
const CMD_KEYS := {"attack": "battle_attack", "skills": "battle_skills", "items": "battle_items", "guard": "battle_guard", "swap": "battle_swap", "flee": "battle_flee", "fulgor": "b2_cmd_fulgor"}
const HUD_Y := 270.0
const HUD_H := 86.0
const PORT_W := 76.0
const CMD_X := 82.0
const CMD_W := 190.0
const LOG_W := 268.0
const CHIP := Vector2(87, 22)
const LIST_RECT := Rect2(4, 46, 234, 206)
const SIDE_RECT := Rect2(240, 46, 184, 206)
const LIST_VIS := 9
const LIST_ROW_H := 21.0
const FACE_HD := Rect2i(52, 16, 152, 152)
const FACE_PX := Rect2i(20, 14, 56, 56)

static var _faces: Dictionary = {}

var battle: Node
var root_cards: Control
var cmd_panel: Control
var sub_panel: Control
var info_panel: Control
var timeline: Control
var banner_box: Control
var bonus_chip: PanelContainer
var cursor_layer: Cursors
var cards: Dictionary = {}
var state := "closed"
var actor: Dictionary = {}
var cmd_index := 0
var list_index := 0
var list_rows: Array = []
var pending: Dictionary = {}
var target_list: Array = []
var target_index := 0
var target_all := false
var back_state := "command"
var move_row := "front"
var move_lane := 1
var victory_root: Control
var victory_open := false
var _victory_ready := false
var _line_wait := false
var _banner_id := 0
var can_back := false
var confirm_panel: Control
var combo_panel: Control
var confirm_members: Array = []
var confirm_choices: Dictionary = {}
var boss_bar: Control
var intro_on := false


func _ready() -> void:
	UiKit.full_rect(self)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	theme = UiKit.make_theme()
	cursor_layer = Cursors.new()
	cursor_layer.hud = self
	add_child(cursor_layer)
	timeline = Control.new()
	timeline.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(timeline)
	var bb := BossBar.new()
	bb.hud = self
	bb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bb)
	boss_bar = bb
	banner_box = Control.new()
	banner_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(banner_box)
	cmd_panel = Control.new()
	cmd_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(cmd_panel)
	combo_panel = Control.new()
	combo_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	combo_panel.visible = false
	add_child(combo_panel)
	root_cards = Control.new()
	root_cards.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root_cards)
	bonus_chip = DsKit.window(Vector2.ZERO, DsKit.DEEP, 7)
	bonus_chip.visible = false
	add_child(bonus_chip)
	rebuild_cards()
	_draw_cmd()


static func face(id: String, is_enemy: bool, size: int) -> Texture2D:
	var key := "%s|%s|%d" % [id, "e" if is_enemy else "a", size]
	if _faces.has(key):
		return _faces[key]
	var out: Texture2D = null
	var img: Image = null
	if is_enemy:
		var wid := Art.map_battler_id(id, false) if BattleUnit.map_sprites else ""
		if wid != "":
			var wt := Art.map_face(wid)
			if wt:
				img = wt.get_image()
				if img and not img.is_empty():
					if img.is_compressed():
						img.decompress()
					var ur := img.get_used_rect()
					img = img.get_region(Rect2i(ur.position.x, ur.position.y, ur.size.x, mini(ur.size.y, ur.size.x)))
		var sf := Art.battler(id)
		if img == null and sf.has_animation("idle") and sf.get_frame_count("idle") > 0:
			var tex := sf.get_frame_texture("idle", 0)
			if tex:
				img = tex.get_image()
		if img and not img.is_empty():
			var used := img.get_used_rect()
			if used.size.x > 0:
				var side := mini(used.size.x, used.size.y)
				var rx := used.end.x - side
				var r := Rect2i(rx, used.position.y, side, side)
				img = img.get_region(r)
				img.resize(size, size, Image.INTERPOLATE_NEAREST if side <= size * 2 else Image.INTERPOLATE_LANCZOS)
	else:
		var tex2 := Art.portrait(id)
		if tex2:
			img = tex2.get_image()
		if img and not img.is_empty():
			if img.get_width() >= 200:
				img = img.get_region(FACE_HD)
				img.resize(size, size, Image.INTERPOLATE_LANCZOS)
			else:
				img = img.get_region(FACE_PX)
				img.resize(size, size, Image.INTERPOLATE_NEAREST if size >= 56 else Image.INTERPOLATE_LANCZOS)
	if img and not img.is_empty():
		if img.is_compressed():
			img.decompress()
		out = ImageTexture.create_from_image(img)
	_faces[key] = out
	return out


static func face_of(u: Dictionary, size: int) -> Texture2D:
	if u.get("side") == "ally":
		return face(str(u.get("member_id", u.get("id", ""))), false, size)
	return face(str(u.get("id", "")), true, size)


static func portrait_id_for(u: Dictionary) -> String:
	var id := str(u.get("id", ""))
	var d: Dictionary = u.get("def", {}) if u.get("def") is Dictionary else {}
	if d.get("portrait") is String and Art.has_hd_portrait(str(d["portrait"])):
		return str(d["portrait"])
	if Art.has_hd_portrait(id):
		return id
	var best := ""
	for cid in Db.characters.keys():
		var c := str(cid)
		if c.length() > best.length() and id.contains(c) and Art.has_hd_portrait(c):
			best = c
	return best


func face_rect(tex: Texture2D, size: int, border: Color, hd: bool = true) -> PanelContainer:
	var p := UiKit.portrait_frame(tex, size, border)
	var tr: TextureRect = p.get_node("Portrait")
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR if hd else CanvasItem.TEXTURE_FILTER_NEAREST
	return p


func refresh_all() -> void:
	_draw_timeline()
	_update_cards()
	_update_bonus()
	_draw_combos()
	if state == "target":
		_draw_info(_cur_target())
	if state == "closed":
		_draw_cmd()


func rebuild_cards() -> void:
	UiKit.clear(root_cards)
	cards.clear()
	var allies: Array = battle.allies
	var n := maxi(1, allies.size())
	var x_start := CMD_X + CMD_W + 4.0
	var area := 640.0 - 4.0 - x_start
	var w := floorf(minf(150.0, (area - float(n - 1) * 2.0) / float(n)))
	var x0 := 640.0 - 4.0 - (w * n + 2.0 * (n - 1))
	for i in allies.size():
		var u: Dictionary = allies[i]
		var c := PartyCard.new()
		c.hud = self
		c.u = u
		c.position = Vector2(x0 + i * (w + 2.0), HUD_Y)
		c.size = Vector2(w, HUD_H)
		root_cards.add_child(c)
		c.build()
		cards[int(u["uid"])] = c


func _update_cards() -> void:
	for c in cards.values():
		c.refresh()


func _update_bonus() -> void:
	var b: Dictionary = battle.bonus
	var parts := []
	if float(b["gold"]) > 0.0:
		parts.append(BattleText.tx("bonus_gold", {"p": int(round(float(b["gold"]) * 100.0))}))
	if float(b["xp"]) > 0.0:
		parts.append(BattleText.tx("bonus_xp", {"p": int(round(float(b["xp"]) * 100.0))}))
	if int(b["skill_pts"]) > 0:
		parts.append(BattleText.tx("bonus_skill", {"n": int(b["skill_pts"])}))
	if int(b["stat_pts"]) > 0:
		parts.append(BattleText.tx("bonus_stat", {"n": int(b["stat_pts"])}))
	if parts.is_empty() or victory_open:
		bonus_chip.visible = false
		return
	UiKit.clear(bonus_chip)
	var v := UiKit.vbox(0)
	bonus_chip.add_child(v)
	var h := UiKit.hbox(4)
	h.add_child(UiKit.icon_rect("coin", 16))
	h.add_child(UiKit.label(BattleText.tx("bonus"), UiKit.FONT_SIZE, UiKit.GOLD))
	v.add_child(h)
	for ptxt in parts:
		v.add_child(UiKit.label(str(ptxt), UiKit.FONT_SIZE, UiKit.TEXT))
	bonus_chip.visible = true
	bonus_chip.reset_size()
	await get_tree().process_frame
	if is_instance_valid(bonus_chip):
		bonus_chip.position = Vector2(640 - 4 - bonus_chip.size.x, 34)


func pulse_bonus() -> void:
	_update_bonus()
	await get_tree().process_frame
	await get_tree().process_frame
	if not is_instance_valid(bonus_chip):
		return
	bonus_chip.pivot_offset = bonus_chip.size * 0.5
	var tw := bonus_chip.create_tween()
	bonus_chip.modulate = Color(1.6, 1.4, 0.6)
	tw.tween_property(bonus_chip, "modulate", Color.WHITE, 0.6)


func _draw_timeline() -> void:
	UiKit.clear(timeline)
	if not battle.started or victory_open:
		return
	var entries: Array = []
	var title := I18n.t("b2_round", {"n": battle.round_n})
	if battle.phase == "resolve":
		var q: Array = battle.queue
		for i in range(maxi(0, battle.queue_index), q.size()):
			var e: Dictionary = q[i]
			if e["actor"]["alive"] or i == battle.queue_index:
				entries.append({"u": e["actor"], "cur": i == battle.queue_index, "pri": float(e.get("pri", 0.0)), "kind": str(e.get("kind", "")), "charged": bool(e.get("info", {}).get("charged", false))})
			if entries.size() >= 10:
				break
	elif battle.phase == "command":
		for a in battle.allies:
			if a["alive"]:
				entries.append({"u": a, "cur": a == battle.current, "pri": 0.0, "kind": "", "charged": false})
		for e in battle.charged_plans():
			entries.append({"u": e["actor"], "cur": false, "pri": -3.0, "kind": "", "charged": true})
	var n := entries.size()
	var tw := maxf(48.0, UiKit.font().get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x + 30.0)
	var w := tw + 30.0 + maxf(0.0, float(n - 1)) * 22.0
	var x := floorf((640.0 - w) * 0.5)
	timeline.add_child(DsKit.panel_rect(Rect2(x, 2, w, 32), DsKit.DEEP))
	var rb := DsKit.ribbon(title, DsKit.GOLDEN, "", tw - 4)
	rb.position = Vector2(x + 5, 9)
	timeline.add_child(rb)
	var xx := x + tw + 4.0
	for i in n:
		var en: Dictionary = entries[i]
		var u: Dictionary = en["u"]
		var big: bool = en["cur"]
		var s := 22 if big else 16
		var col: Color = Color("#5aa0ff") if u["side"] == "ally" else Color("#ff5a5a")
		if en["charged"]:
			col = Color("#ff9a3a")
		if big:
			col = Color("#ffe27a")
		var fr := face_rect(face_of(u, s), s, col, u["side"] == "ally")
		fr.position = Vector2(xx, 6 if big else 10)
		if battle.phase == "command" and u["side"] == "ally" and battle.command_choices.has(int(u["uid"])) and not big:
			fr.modulate = Color(0.6, 0.6, 0.7)
		timeline.add_child(fr)
		if big:
			var pt := DsKit.pointer(Vector2(xx + 7, 30), Color("#ffe27a"))
			pt.rotation = PI * 0.5
			pt.position = Vector2(xx + 17, 27)
			timeline.add_child(pt)
		var pri: float = en["pri"]
		if battle.phase == "resolve" and absf(pri) > 0.01:
			var pl := UiKit.label(("+%d" % int(ceilf(pri))) if pri > 0.0 else str(int(pri)), UiKit.FONT_SIZE, Color("#8affa0") if pri > 0.0 else Color("#ff9a6a"), true)
			pl.add_theme_font_size_override("font_size", 8)
			pl.position = Vector2(xx + s - 10, 22)
			timeline.add_child(pl)
		xx += (s + 2 + (6 if big else 2))


func banner(text: String, col: Color = Color("#ffe9a8"), life: float = 1.2, who: Dictionary = {}, icon_name: String = "") -> void:
	_banner_id += 1
	UiKit.clear(banner_box)
	if text == "":
		return
	var p := DsKit.window(Vector2.ZERO, DsKit.WINDOW, 7)
	banner_box.add_child(p)
	var h := UiKit.hbox(6)
	p.add_child(h)
	if not who.is_empty():
		h.add_child(face_rect(face_of(who, 16), 16, Db.char_color(str(who.get("member_id", ""))) if who.get("side") == "ally" else Color("#ff5a5a"), who.get("side") == "ally"))
	if icon_name != "":
		h.add_child(UiKit.icon_rect(icon_name, 16))
	var l := UiKit.label(text, UiKit.FONT_SIZE, col, true)
	h.add_child(l)
	p.reset_size()
	await get_tree().process_frame
	if not is_instance_valid(p):
		return
	var boss_on: bool = battle != null and battle.enemies.any(func(e): return e.get("boss", false) and e.get("alive", false))
	var by := 68.0 if boss_on else 40.0
	var bx := floorf((640.0 - p.size.x) * 0.5)
	if boss_on and battle.charged_plans().size() > 0:
		bx = clampf(minf(bx, 462.0 - p.size.x), 8.0, bx)
	p.position = Vector2(bx, by - 2.0)
	p.modulate.a = 0.0
	p.pivot_offset = p.size * 0.5
	var tw := p.create_tween()
	tw.tween_property(p, "modulate:a", 1.0, 0.1)
	tw.parallel().tween_property(p, "position:y", by, 0.12).from(by - 8.0).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(p, "scale", Vector2.ONE, 0.12).from(Vector2(1.0, 0.6))
	tw.tween_interval(life)
	tw.tween_property(p, "modulate:a", 0.0, 0.25)
	tw.tween_callback(p.queue_free)


func open_menu(a: Dictionary, back_ok: bool = false) -> void:
	actor = a
	can_back = back_ok
	state = "command"
	cmd_index = 0
	list_index = 0
	pending = {}
	Sfx.play("cursor")
	_draw_cmd()
	_close_sub()
	_hide_info()
	refresh_all()


func close_menu() -> void:
	state = "closed"
	_close_sub()
	_hide_info()
	_close_confirm()
	_draw_cmd()
	_draw_combos()


func submit(act: Dictionary) -> void:
	state = "closed"
	_close_sub()
	_hide_info()
	_draw_cmd()
	_draw_combos()
	cursor_layer.queue_redraw()
	action_chosen.emit(act)


func _cmd_enabled(c: String) -> bool:
	match c:
		"skills":
			return not (actor.get("skills", []) as Array).is_empty()
		"items":
			return not item_rows().is_empty()
		"swap":
			return true
		"flee":
			return battle.can_flee
		"fulgor":
			return not fulgor_rows().is_empty()
	return true


func _draw_cmd() -> void:
	UiKit.clear(cmd_panel)
	var choosing: bool = state != "closed" and state != "confirm" and not actor.is_empty()
	if not choosing:
		_draw_log_box()
		return
	var has_fulgor := _cmd_enabled("fulgor")
	var cid := str(actor.get("member_id", ""))
	var ccol := Db.char_color(cid)
	cmd_panel.add_child(DsKit.panel_rect(Rect2(4, HUD_Y - 16, PORT_W, HUD_H + 16), ccol.lerp(DsKit.DARK, 0.55)))
	var pb := DsKit.portrait_box(cid, 64, ccol, _actor_expr())
	pb.position = Vector2(7, HUD_Y - 13)
	cmd_panel.add_child(pb)
	var lv := UiKit.label("%s%d" % [I18n.t("ui_lv_short"), int(actor.get("level", 1))], UiKit.FONT_SIZE, Color.WHITE, true)
	lv.position = Vector2(11, HUD_Y - 12)
	cmd_panel.add_child(lv)
	var np := DsKit.ribbon(str(actor.get("name", "")), ccol.darkened(0.15), "", PORT_W - 8, false)
	np.position = Vector2(8, HUD_Y + 61)
	cmd_panel.add_child(np)
	var top := HUD_Y - (24.0 if has_fulgor else 0.0)
	cmd_panel.add_child(DsKit.panel_rect(Rect2(CMD_X, top, CMD_W, HUD_H + (HUD_Y - top)), DsKit.WINDOW))
	var head_txt := BattleText.tx("turn_of", {"name": actor.get("name", "")})
	var head := DsKit.ribbon(head_txt, DsKit.GOLDEN, "", minf(CMD_W - 12.0, UiKit.font().get_string_size(head_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x + 26.0))
	head.position = Vector2(CMD_X + 6, top - 9)
	cmd_panel.add_child(head)
	if can_back:
		var bk := DsKit.ribbon("X", Color("#5a6478"), "", 26, false)
		bk.position = Vector2(CMD_X + CMD_W - 32, top - 9)
		cmd_panel.add_child(bk)
	if has_fulgor:
		var fsel: bool = cmd_index == 6 and state in ["command", "fulgor"]
		var rows := fulgor_rows()
		var names := []
		for r in rows:
			names.append(str(r["info"].get("name", "")))
		var fpos := Vector2(CMD_X + 7, top + 10)
		var fc := DsKit.chip("%s: %s" % [I18n.t("u3_cmd_fulgor"), ", ".join(names)], DsKit.CMD_COLORS["fulgor"], "star", Vector2(CMD_W - 14, 20), fsel)
		fc.position = fpos
		cmd_panel.add_child(fc)
		if fsel and state == "command":
			cmd_panel.add_child(DsKit.pointer(fpos + Vector2(-9, 4)))
	for k in 6:
		var c: String = CMDS[k]
		var col := k / 3
		var row := k % 3
		var pos := Vector2(CMD_X + 7 + col * (CHIP.x + 2), HUD_Y + 11 + row * (CHIP.y + 2))
		var en := _cmd_enabled(c)
		var sel: bool = cmd_index == k
		var ch := DsKit.chip(I18n.t("u3_cmd_" + c), DsKit.CMD_COLORS[c], CMD_ICONS[c], CHIP, sel, en)
		ch.position = pos
		cmd_panel.add_child(ch)
		if sel and state == "command":
			cmd_panel.add_child(DsKit.pointer(pos + Vector2(-9, 5)))


func _draw_combos() -> void:
	if combo_panel == null:
		return
	UiKit.clear(combo_panel)
	var show: bool = state in ["command", "fulgor"] and not victory_open
	var list: Array = Combat.combos_available(battle.allies, battle.reserved_fulgor) if show else []
	if list.is_empty():
		combo_panel.visible = false
		return
	var cw := 380.0
	var hh := 12.0 + 18.0 * list.size()
	var has_fulgor := state in ["command", "fulgor"] and not actor.is_empty() and _cmd_enabled("fulgor")
	var base_top := HUD_Y - (24.0 if has_fulgor else 0.0) - 16.0
	var top := base_top - hh - 2.0
	combo_panel.add_child(DsKit.panel_rect(Rect2(4, top, cw, hh), DsKit.GOLDEN.darkened(0.35)))
	var y := top + 6.0
	for c in list:
		var h := UiKit.hbox(4)
		h.position = Vector2(12, y)
		h.add_child(UiKit.icon_rect("star", 16))
		var l := UiKit.label("%s: %s" % [I18n.t("b2_combo"), I18n.tr_obj(c["def"].get("name", c["id"]))], UiKit.FONT_SIZE, Color("#fff0b0"), true)
		l.clip_text = true
		h.add_child(l)
		for cu in c["units"]:
			var cid := str(cu.get("member_id", ""))
			h.add_child(face_rect(face(cid, false, 16), 16, Db.char_color(cid)))
		var nl := UiKit.label(Combat.combo_names(c["def"]), UiKit.FONT_SIZE, Color("#e8d8b0"))
		h.add_child(nl)
		l.custom_minimum_size = Vector2(maxf(60.0, cw - 44.0 - 20.0 * float((c["units"] as Array).size()) - nl.get_minimum_size().x), 0)
		combo_panel.add_child(h)
		y += 18.0
	combo_panel.visible = true


func item_rows() -> Array:
	var out := []
	for r in Combat.item_list():
		var left := int(r["count"]) - int(battle.reserved_items.get(str(r["id"]), 0))
		if left > 0:
			var rr: Dictionary = r.duplicate()
			rr["count"] = left
			out.append(rr)
	return out


func swap_ids() -> Array:
	return battle.reserve_ids().filter(func(id): return not battle.reserved_swaps.has(str(id)))


func aim_list() -> Array:
	if target_all:
		return target_list
	var cur := _cur_target()
	if cur.is_empty():
		return []
	if str(pending.get("info", {}).get("shape", "")) == "" or cur["side"] == actor.get("side", ""):
		return [cur]
	return Combat.shape_targets((pending["info"] as Dictionary).duplicate(), cur, battle.enemies)


func aim_shape() -> String:
	if state != "target" or target_all or _cur_target().is_empty() or _cur_target()["side"] == actor.get("side", ""):
		return ""
	return str(pending.get("info", {}).get("shape", ""))


func target_key(info: Dictionary) -> String:
	var tg := str(info.get("target", "enemy"))
	var shape := str(info.get("shape", ""))
	return shape if shape != "" and tg == "enemy" else tg


func move_occupant(row: String, lane: int) -> Dictionary:
	for a in battle.allies:
		if str(a["row"]) == row and int(a["lane"]) == lane:
			return a
	return {}


func _begin_move() -> void:
	move_row = str(actor.get("row", "front"))
	move_lane = int(actor.get("lane", 1))
	state = "move"
	_close_sub()
	_draw_cmd()
	_draw_move_info()


func _draw_move_info() -> void:
	_hide_info()
	var ip := DsKit.window_at(Rect2(4, 34, 216, 0), DsKit.DARK, 9)
	info_panel = ip
	add_child(ip)
	var v := UiKit.vbox(2)
	ip.add_child(v)
	v.add_child(UiKit.label("%s · %s" % [I18n.t("row_" + move_row), I18n.t("lane_%d" % move_lane)], UiKit.FONT_SIZE, UiKit.GOLD, true))
	var who := move_occupant(move_row, move_lane)
	var line := I18n.t("row_%s_desc" % move_row)
	var col := UiKit.TEXT
	if who == actor:
		line = I18n.t("move_here")
	elif not who.is_empty():
		line = I18n.t("move_swap", {"name": who["name"]}) if who["alive"] else I18n.t("move_blocked")
		col = UiKit.TEXT if who["alive"] else UiKit.BAD
	var d := UiKit.label(line, UiKit.FONT_SIZE, col)
	d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	d.custom_minimum_size = Vector2(196, 0)
	v.add_child(d)


func _input_move(up: bool, down: bool, left: bool, right: bool, ok: bool, back: bool) -> void:
	if back:
		Sfx.play("cancel")
		_hide_info()
		state = "swap"
		_draw_list()
		_draw_cmd()
		return
	if ok:
		var who := move_occupant(move_row, move_lane)
		if who == actor or (not who.is_empty() and not who["alive"]):
			Sfx.play("error")
			return
		Sfx.play("confirm")
		submit({"kind": "move", "row": move_row, "lane": move_lane})
		return
	if up:
		move_lane = posmod(move_lane - 1, 3)
	elif down:
		move_lane = posmod(move_lane + 1, 3)
	elif left or right:
		move_row = "back" if move_row == "front" else "front"
	Sfx.play("cursor")
	_draw_move_info()


func _aim_step(dir: Vector2) -> int:
	var here: Vector2 = battle.view(_cur_target()).feet() * Vector2(1.0, 4.0)
	var best := -1
	var score := 1.0e9
	for i in target_list.size():
		if i == target_index:
			continue
		var d: Vector2 = battle.view(target_list[i]).feet() * Vector2(1.0, 4.0) - here
		var along := d.dot(dir)
		if along < 12.0:
			continue
		var s := along + 1.6 * absf(d.dot(dir.orthogonal()))
		if s < score:
			score = s
			best = i
	return best


func fulgor_rows() -> Array:
	var out := []
	if actor.is_empty():
		return out
	if Combat.fulgor_full(actor) and not battle.reserved_fulgor.has(int(actor["uid"])):
		var ui := Combat.ultimate_info(actor)
		if not ui.is_empty():
			out.append({"kind": "ultimate", "info": ui, "enabled": true})
	for c in Combat.combos_available(battle.allies, battle.reserved_fulgor):
		if (c["units"] as Array).has(actor):
			out.append({"kind": "combo", "id": c["id"], "def": c["def"], "units": c["units"], "info": Combat.combo_info(str(c["id"]), c["units"]), "enabled": true})
	return out


func ask_confirm(members: Array, choices: Dictionary) -> String:
	confirm_members = members
	confirm_choices = choices
	actor = {}
	state = "confirm"
	_close_sub()
	_hide_info()
	_draw_cmd()
	_draw_combos()
	_draw_confirm()
	battle.confirm_opened.emit()
	var res: String = await confirm_done
	_close_confirm()
	return res


func confirm_round(ok: bool = true) -> void:
	if state != "confirm":
		return
	state = "closed"
	Sfx.play("confirm" if ok else "cancel")
	_close_confirm()
	_draw_cmd()
	confirm_done.emit("ok" if ok else "back")


func _close_confirm() -> void:
	if confirm_panel and is_instance_valid(confirm_panel):
		confirm_panel.queue_free()
	confirm_panel = null


func describe_choice(u: Dictionary, ch: Dictionary) -> String:
	match str(ch.get("kind", "")):
		"attack":
			var t: Array = ch.get("targets", [])
			return "%s → %s" % [I18n.t("b2_act_attack"), t[0]["name"] if t.size() == 1 else I18n.t("battle_all_enemies")]
		"skill", "ultimate":
			var t2: Array = ch.get("targets", [])
			var tn := ""
			if t2.size() == 1 and t2[0] != u:
				tn = " → " + str(t2[0]["name"])
			return str(ch.get("info", {}).get("name", "")) + tn
		"combo":
			return "%s: %s" % [I18n.t("b2_combo"), ch.get("info", {}).get("name", "")]
		"combo_part":
			return I18n.t("b2_combo_part", {"name": ch.get("lead", {}).get("name", "")})
		"item":
			return Db.item_name(str(ch.get("item_id", "")))
		"guard":
			return I18n.t("b2_act_guard")
		"swap":
			return I18n.t("b2_act_swap", {"name": Db.char_name(str(ch.get("member_id", "")))})
		"move":
			return "%s: %s · %s" % [I18n.t("act_move"), I18n.t("row_" + str(ch.get("row", "front"))), I18n.t("lane_%d" % int(ch.get("lane", 1)))]
		"flee":
			return I18n.t("b2_act_flee")
		"stunned":
			return BattleText.tx("stun")
	return I18n.t("b2_act_none")


func _draw_confirm() -> void:
	_close_confirm()
	var n := confirm_members.size()
	var cw := CMD_X + CMD_W - 4.0 + 64.0
	var title_txt := I18n.t("b2_confirm_title")
	var two := UiKit.font().get_string_size(title_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x > cw - 40.0
	var h_all := 34.0 + 20.0 * n + 20.0 + (18.0 if two else 0.0)
	var cp := DsKit.window_at(Rect2(4, 356.0 - h_all, cw, h_all), DsKit.WINDOW, 9)
	confirm_panel = cp
	add_child(cp)
	var v := UiKit.vbox(2)
	cp.add_child(v)
	var tb := UiKit.title_bar(title_txt, "skills")
	var tl := tb.get_child(tb.get_child_count() - 1) as Label
	tl.custom_minimum_size = Vector2(cw - 40.0, 0)
	tl.add_theme_color_override("font_color", Color("#ffe9a0"))
	tl.add_theme_color_override("font_outline_color", UiKit.OUTLINE)
	tl.add_theme_constant_override("outline_size", 2)
	if two:
		tl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(tb)
	for u in confirm_members:
		var h := UiKit.hbox(6)
		var mid := str(u.get("member_id", ""))
		h.add_child(face_rect(face(mid, false, 16), 16, Db.char_color(mid)))
		var nm := UiKit.label(str(u["name"]), UiKit.FONT_SIZE, UiKit.TEXT)
		nm.custom_minimum_size = Vector2(64, 0)
		nm.clip_text = true
		nm.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		h.add_child(nm)
		var ch: Dictionary = confirm_choices.get(int(u["uid"]), {})
		var ic := _choice_icon(ch)
		if ic != "":
			h.add_child(UiKit.icon_rect(ic, 16))
		var dl := UiKit.label(describe_choice(u, ch), UiKit.FONT_SIZE, Color("#ffe9a0"))
		dl.clip_text = true
		dl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		dl.custom_minimum_size = Vector2(cw - 140.0, 0)
		dl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(dl)
		v.add_child(h)
	v.add_child(UiKit.label(I18n.t("b2_confirm_hint"), UiKit.FONT_SIZE, Color("#c8d8ff")))


func _close_sub() -> void:
	if sub_panel and is_instance_valid(sub_panel):
		sub_panel.queue_free()
	sub_panel = null


func _hide_info() -> void:
	if info_panel and is_instance_valid(info_panel):
		info_panel.queue_free()
	info_panel = null
	cursor_layer.queue_redraw()


func _open_list(kind: String) -> void:
	state = kind
	list_index = 0
	list_rows = []
	if kind == "skills":
		for s in actor.get("skills", []):
			var info := Combat.skill_info(actor, str(s["id"]), int(s.get("level", 1)))
			if info.is_empty():
				continue
			list_rows.append({"kind": "skill", "info": info, "enabled": Combat.can_pay(actor, info)})
	elif kind == "items":
		for r in item_rows():
			list_rows.append({"kind": "item", "id": r["id"], "count": r["count"], "item": r["item"], "enabled": true})
	elif kind == "swap":
		if not Party.is_guest(str(actor.get("member_id", ""))):
			for id in swap_ids():
				list_rows.append({"kind": "swap", "id": id, "enabled": true})
		list_rows.append({"kind": "move", "id": "", "enabled": true})
	elif kind == "fulgor":
		list_rows = fulgor_rows()
	_draw_list()


func _draw_list() -> void:
	_close_sub()
	var sp := Control.new()
	sp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sub_panel = sp
	add_child(sp)
	var lr := LIST_RECT
	sp.add_child(DsKit.panel_rect(lr, DsKit.WINDOW))
	var title_key := {"skills": "u3_skills_title", "items": "u3_items_title", "swap": "u3_swap_title", "fulgor": "u3_fulgor_title"}
	var icon_key := {"skills": "skills", "items": "bag", "swap": "swap", "fulgor": "star"}
	var cmd_key := {"skills": "skills", "items": "items", "swap": "swap", "fulgor": "fulgor"}
	var tt := I18n.t(title_key.get(state, ""))
	var rb := DsKit.ribbon(tt, DsKit.CMD_COLORS.get(cmd_key.get(state, "skills"), DsKit.GOLDEN), icon_key.get(state, ""), minf(lr.size.x - 50.0, UiKit.font().get_string_size(tt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x + 44.0))
	rb.position = lr.position + Vector2(6, -9)
	sp.add_child(rb)
	if list_rows.is_empty():
		var empty_key := {"skills": "battle_no_skills", "items": "battle_no_items", "swap": "battle_no_reserve", "fulgor": "b2_act_none"}
		var el := UiKit.label(I18n.t(empty_key.get(state, "")), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
		el.position = lr.position + Vector2(12, 16)
		sp.add_child(el)
		return
	if list_rows.size() > LIST_VIS:
		var cnt := UiKit.label("%d/%d" % [list_index + 1, list_rows.size()], UiKit.FONT_SIZE, Color("#c8d8ff"), true)
		cnt.position = Vector2(lr.end.x - 50, lr.position.y - 9)
		cnt.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		cnt.size = Vector2(44, 16)
		sp.add_child(cnt)
	var start := clampi(list_index - LIST_VIS / 2, 0, maxi(0, list_rows.size() - LIST_VIS))
	var rw := lr.size.x - 18.0
	for k in range(start, mini(list_rows.size(), start + LIST_VIS)):
		var y := lr.position.y + 12.0 + float(k - start) * LIST_ROW_H
		var sel := k == list_index
		var row := _list_row(list_rows[k], sel, rw)
		row.position = Vector2(lr.position.x + 10, y)
		sp.add_child(row)
		if sel:
			sp.add_child(DsKit.pointer(Vector2(lr.position.x + 2, y + 4)))
	if start > 0:
		sp.add_child(_scroll_arrow(Vector2(lr.end.x - 14, lr.position.y + 8), true))
	if start + LIST_VIS < list_rows.size():
		sp.add_child(_scroll_arrow(Vector2(lr.end.x - 14, lr.end.y - 12), false))
	_draw_side(list_rows[list_index])


func _list_row(r: Dictionary, sel: bool, w: float = 214.0) -> Control:
	var en: bool = r["enabled"]
	var row := _row_bar(w, sel, en)
	var txt_col := Color.WHITE if sel else UiKit.TEXT
	var ty := 1.0
	match str(r["kind"]):
		"ultimate", "combo":
			var finfo: Dictionary = r["info"]
			var ic := UiKit.icon_rect("star", 16)
			ic.position = Vector2(3, 2)
			row.add_child(ic)
			var x_end := w - 4.0
			if r["kind"] == "combo":
				var units: Array = r["units"]
				for j in units.size():
					var cid := str(units[units.size() - 1 - j].get("member_id", ""))
					var fr := face_rect(face(cid, false, 16), 16, Db.char_color(cid))
					x_end -= 19.0
					fr.position = Vector2(x_end, 0)
					row.add_child(fr)
			var fnm := UiKit.label(str(finfo["name"]), UiKit.FONT_SIZE, Color("#fff0a0") if not sel else Color.WHITE, sel)
			fnm.clip_text = true
			fnm.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
			fnm.size = Vector2(x_end - 26.0, 16)
			fnm.position = Vector2(22, ty)
			row.add_child(fnm)
		"skill":
			var info: Dictionary = r["info"]
			var ic2 := UiKit.icon_rect(_skill_icon(info), 16)
			ic2.position = Vector2(3, 2)
			row.add_child(ic2)
			var mp := int(info["cost"]["mp"])
			var spc := int(info["cost"]["sp"])
			var cost_txt := BattleText.tx("free") if mp == 0 and spc == 0 else ("%d MP" % mp if mp > 0 else "%d SP" % spc)
			var cc := UiKit.TEXT_DIM if (mp == 0 and spc == 0) else (Color("#8ac0ff") if mp > 0 else Color("#8af0a0"))
			if not en:
				cc = UiKit.BAD
			var cl := UiKit.label(cost_txt, UiKit.FONT_SIZE, cc, sel)
			var cw2 := UiKit.font().get_string_size(cost_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x
			cl.position = Vector2(w - 4.0 - cw2, ty)
			row.add_child(cl)
			var nx_end := w - 8.0 - cw2
			if ["allEnemies", "allAllies"].has(str(info["target"])):
				var pi := UiKit.icon_rect("party", 16)
				nx_end -= 17.0
				pi.position = Vector2(nx_end, 2)
				row.add_child(pi)
			elif target_key(info) in ["line", "blast"]:
				var sg := ShapeGlyph.new()
				sg.shape = target_key(info)
				nx_end -= 19.0
				sg.position = Vector2(nx_end, 2)
				row.add_child(sg)
			var nm := UiKit.label(str(info["name"]), UiKit.FONT_SIZE, txt_col if en else UiKit.TEXT_DISABLED, sel and en)
			nm.clip_text = true
			nm.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
			nm.size = Vector2(nx_end - 24.0, 16)
			nm.position = Vector2(22, ty)
			row.add_child(nm)
		"item":
			var it: Dictionary = r["item"]
			var ic3 := UiKit.icon_rect(str(it.get("icon", "potion")), 16)
			ic3.position = Vector2(3, 2)
			row.add_child(ic3)
			var ct := "x%d" % int(r["count"])
			var ctw := UiKit.font().get_string_size(ct, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x
			var cl2 := UiKit.label(ct, UiKit.FONT_SIZE, Color("#c8d8ff"), sel)
			cl2.position = Vector2(w - 4.0 - ctw, ty)
			row.add_child(cl2)
			var nx2 := w - 8.0 - ctw
			var eff: Dictionary = it.get("effect", {}) if it.get("effect") is Dictionary else {}
			if eff.has("bonus"):
				var bi := UiKit.icon_rect("coin", 16)
				nx2 -= 17.0
				bi.position = Vector2(nx2, 2)
				row.add_child(bi)
			var nm2 := UiKit.label(Db.item_name(str(r["id"])), UiKit.FONT_SIZE, Color.WHITE if sel else Db.tier_color(str(it.get("tier", "common"))), sel)
			nm2.clip_text = true
			nm2.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
			nm2.size = Vector2(nx2 - 24.0, 16)
			nm2.position = Vector2(22, ty)
			row.add_child(nm2)
		"swap":
			var id := str(r["id"])
			var fr2 := face_rect(face(id, false, 16), 16, Db.char_color(id))
			fr2.position = Vector2(2, 0)
			row.add_child(fr2)
			var m := Party.member(id)
			var lt := "%s %d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))]
			var ltw := UiKit.font().get_string_size(lt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x
			var ll := UiKit.label(lt, UiKit.FONT_SIZE, Color("#c8d8ff"), sel)
			ll.position = Vector2(w - 4.0 - ltw, ty)
			row.add_child(ll)
			var nm3 := UiKit.label(Db.char_name(id), UiKit.FONT_SIZE, txt_col, sel)
			nm3.clip_text = true
			nm3.size = Vector2(w - 32.0 - ltw, 16)
			nm3.position = Vector2(24, ty)
			row.add_child(nm3)
		"move":
			var ri := UiKit.icon_rect("speed", 16)
			ri.position = Vector2(3, 2)
			row.add_child(ri)
			var rl := UiKit.label(I18n.t("act_move"), UiKit.FONT_SIZE, txt_col, sel)
			rl.clip_text = true
			rl.size = Vector2(w - 28.0, 16)
			rl.position = Vector2(24, ty)
			row.add_child(rl)
	return row


func _begin_target(mode: String, act: Dictionary, back: String, allow_dead: bool = false) -> void:
	pending = act
	back_state = back
	target_all = mode == "allEnemies" or mode == "allAllies"
	target_list = []
	if mode == "enemy" or mode == "allEnemies":
		target_list = battle.enemies.filter(func(u): return u["alive"])
	elif mode == "ally" or mode == "allAllies":
		target_list = battle.allies.filter(func(u): return u["alive"] or allow_dead)
	elif mode == "self":
		target_list = [actor]
	if target_list.is_empty():
		Sfx.play("error")
		return
	target_list.sort_custom(func(a, b): return battle.view(a).home.x < battle.view(b).home.x)
	target_index = 0
	if mode == "ally" and target_list.has(actor):
		target_index = target_list.find(actor)
	if allow_dead:
		for i in target_list.size():
			if not target_list[i]["alive"]:
				target_index = i
				break
	if mode == "enemy" or mode == "allEnemies":
		target_index = target_list.size() - 1
	state = "target"
	_close_sub()
	_draw_cmd()
	_draw_info(_cur_target())
	cursor_layer.queue_redraw()


func _cur_target() -> Dictionary:
	if target_list.is_empty():
		return {}
	return target_list[clampi(target_index, 0, target_list.size() - 1)]


func _confirm_target() -> void:
	var act := pending.duplicate()
	act["targets"] = target_list.duplicate() if target_all else [_cur_target()]
	Sfx.play("confirm")
	submit(act)


func _draw_info(u: Dictionary) -> void:
	if info_panel and is_instance_valid(info_panel):
		info_panel.queue_free()
	info_panel = null
	if u.is_empty():
		return
	var ip := DsKit.window_at(Rect2(4, 34, 216, 0), DsKit.DARK if u["side"] == "ally" else Color("#5a1a2a"), 9)
	info_panel = ip
	add_child(ip)
	var v := UiKit.vbox(2)
	ip.add_child(v)
	var head := UiKit.hbox(6)
	v.add_child(head)
	var ally: bool = u["side"] == "ally"
	head.add_child(face_rect(face_of(u, 32), 32, Db.char_color(str(u.get("member_id", ""))) if ally else Color("#ff5a5a"), ally))
	var col := UiKit.vbox(0)
	head.add_child(col)
	var nm := UiKit.label(str(u["name"]), UiKit.FONT_SIZE, Color("#ffe9a0") if not u.get("boss", false) else Color("#ff8a6a"), true)
	nm.clip_text = true
	nm.custom_minimum_size = Vector2(156, 0)
	col.add_child(nm)
	var role := Combat.role_of(str(u.get("class_id", "")))
	var rh := UiKit.hbox(4)
	rh.add_child(UiKit.label("%s %d" % [I18n.t("ui_lv_short"), int(u.get("level", 1))], UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	rh.add_child(UiKit.icon_rect(Combat.ROLE_ICONS.get(role, "sword"), 16))
	rh.add_child(UiKit.label(I18n.t("role_" + role) if I18n.has("role_" + role) else role, UiKit.FONT_SIZE, UiKit.TEXT))
	if u.get("boss", false):
		rh.add_child(UiKit.label(BattleText.tx("boss"), UiKit.FONT_SIZE, Color("#ff6a6a")))
	col.add_child(rh)
	var hp := UiKit.stat_bar("hp", int(u["hp"]), int(u["stats"]["hp"]), 196)
	v.add_child(hp)
	if ally:
		var h2 := UiKit.hbox(8)
		h2.add_child(UiKit.stat_bar("mp", int(u["mp"]), int(u["stats"]["mp"]), 94))
		h2.add_child(UiKit.stat_bar("sp", int(u["sp"]), int(u["stats"]["sp"]), 94))
		v.add_child(h2)
	else:
		var wr := UiKit.hbox(4)
		var known_w := []
		var hidden_w := 0
		for e in u.get("weak", []):
			if u["revealed"].has(e):
				known_w.append(e)
			else:
				hidden_w += 1
		var known_r := []
		var hidden_r := 0
		for e in u.get("resist", []):
			if u["revealed"].has(e):
				known_r.append(e)
			else:
				hidden_r += 1
		wr.add_child(UiKit.label(BattleText.tx("weak_to"), UiKit.FONT_SIZE, Color("#ff9a4a")))
		for e in known_w:
			wr.add_child(UiKit.icon_rect(str(e), 16))
		for i in hidden_w:
			wr.add_child(UiKit.label("?", UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		if known_w.is_empty() and hidden_w == 0:
			wr.add_child(UiKit.label("-", UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		wr.add_child(UiKit.label(BattleText.tx("resists"), UiKit.FONT_SIZE, Color("#a8c8ff")))
		for e in known_r:
			wr.add_child(UiKit.icon_rect(str(e), 16))
		for i in hidden_r:
			wr.add_child(UiKit.label("?", UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		if known_r.is_empty() and hidden_r == 0:
			wr.add_child(UiKit.label("-", UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		v.add_child(wr)
		for g in (u.get("passives", {}) as Dictionary).values():
			v.add_child(UiKit.label(I18n.t("boss_gift", {"name": I18n.tr_obj(g.get("name", ""))}), UiKit.FONT_SIZE, Color("#ffd27a")))
			var gd := UiKit.label(I18n.tr_obj(g.get("desc", "")), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
			gd.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			gd.custom_minimum_size = Vector2(196, 0)
			v.add_child(gd)
	if not Combat.buff_summary(u).is_empty():
		var st := StatusStrip.new()
		st.u = u
		st.custom_minimum_size = Vector2(196, 18)
		v.add_child(st)
	if target_all:
		v.add_child(UiKit.label(I18n.t("battle_all_enemies") if u["side"] == "enemy" else I18n.t("battle_all_allies"), UiKit.FONT_SIZE, UiKit.GOLD))
	v.add_child(UiKit.label(BattleText.tx("hint_target"), UiKit.FONT_SIZE, Color("#c8d8ff")))


func _actor_expr() -> String:
	if actor.is_empty():
		return "neutral"
	var st: Dictionary = actor.get("stats", {})
	var hp := float(actor.get("hp", 1)) / maxf(1.0, float(st.get("hp", 1)))
	if hp < 0.3:
		return "pain"
	if Combat.fulgor_full(actor):
		return "joy"
	return "neutral"


func _draw_log_box() -> void:
	var cur: Dictionary = battle.current if state != "confirm" else {}
	cmd_panel.add_child(DsKit.panel_rect(Rect2(4, HUD_Y, LOG_W, HUD_H), DsKit.DARK))
	var txt := ""
	var col := DsKit.GOLDEN
	if state == "confirm":
		txt = I18n.t("b2_confirm_title")
	elif not cur.is_empty():
		txt = BattleText.tx("turn_of", {"name": cur.get("name", "")})
		col = Db.char_color(str(cur.get("member_id", ""))).darkened(0.1) if cur.get("side") == "ally" else Color("#c83a3a")
	elif battle.phase == "resolve" or battle.phase == "command":
		txt = I18n.t("b2_round", {"n": battle.round_n})
	if txt != "":
		var rb := DsKit.ribbon(txt, col, "", minf(LOG_W - 12.0, UiKit.font().get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x + 26.0))
		rb.position = Vector2(10, HUD_Y - 9)
		cmd_panel.add_child(rb)
	if state == "confirm":
		var hl := UiKit.label(I18n.t("b2_confirm_hint"), UiKit.FONT_SIZE, UiKit.GOLD)
		hl.position = Vector2(14, HUD_Y + 14)
		cmd_panel.add_child(hl)
		return
	_draw_log_lines(Vector2(14, HUD_Y + 12), LOG_W - 24)


func _draw_log_lines(pos: Vector2, width: float) -> void:
	var lines: Array = battle.log_lines
	var n := lines.size()
	var rows: Array = []
	var i := n - 1
	while i >= 0 and rows.size() < 3:
		var wl: PackedStringArray = preload("res://scenes/menu/MenuKit.gd").wrap_text(str(lines[i]), width)
		var chunk: Array = []
		for t in wl:
			chunk.append([t, i == n - 1])
		while rows.size() + chunk.size() > 3 and chunk.size() > 1:
			chunk.pop_back()
			var lt: Array = chunk[chunk.size() - 1]
			lt[0] = str(lt[0]) + "…"
		if rows.size() + chunk.size() > 3:
			break
		rows = chunk + rows
		i -= 1
	for k in rows.size():
		var r: Array = rows[k]
		var ll := UiKit.label(str(r[0]), UiKit.FONT_SIZE, UiKit.TEXT if r[1] else UiKit.TEXT_DIM, r[1])
		ll.clip_text = true
		ll.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		ll.size = Vector2(width, 16)
		ll.position = pos + Vector2(0, k * 21)
		cmd_panel.add_child(ll)


func _choice_icon(ch: Dictionary) -> String:
	match str(ch.get("kind", "")):
		"attack":
			return "attack"
		"skill":
			return _skill_icon(ch.get("info", {}))
		"ultimate", "combo", "combo_part":
			return "star"
		"item":
			return str(Db.items.get(str(ch.get("item_id", "")), {}).get("icon", "bag"))
		"guard":
			return "guard"
		"swap", "move":
			return "swap"
		"flee":
			return "flee"
	return ""


func _skill_icon(info: Dictionary) -> String:
	if info.is_empty():
		return "skills"
	var el: String = battle.elem_of(info)
	var t := str(info.get("type", ""))
	if t == "heal":
		return "heart"
	if t == "buff":
		return "buff"
	if t == "debuff":
		return "debuff"
	if el != "none":
		return el
	if str(info.get("anim", "")) in ["arrow", "rain"]:
		return "bow"
	return "attack"


func _scroll_arrow(pos: Vector2, up: bool) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.position = pos
	c.size = Vector2(8, 5)
	c.draw.connect(func() -> void:
		var pts := PackedVector2Array([Vector2(0, 5), Vector2(8, 5), Vector2(4, 0)]) if up else PackedVector2Array([Vector2(0, 0), Vector2(8, 0), Vector2(4, 5)])
		c.draw_colored_polygon(pts, Color("#ffe9a0"))
	)
	return c


func _row_bar(w: float, sel: bool, en: bool) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size = Vector2(w, LIST_ROW_H - 1.0)
	if sel:
		var bar := DsKit.SelBar.new()
		bar.focused = true
		bar.size = c.size
		c.add_child(bar)
	return c


func _side_line(parent: Control, pos: Vector2, icon_name: String, text: String, col: Color, width: float) -> void:
	var x := pos.x
	if icon_name != "":
		var ic := UiKit.icon_rect(icon_name, 16)
		ic.position = Vector2(x, pos.y)
		parent.add_child(ic)
		x += 18.0
	var l := UiKit.label(text, UiKit.FONT_SIZE, col)
	l.clip_text = true
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l.size = Vector2(pos.x + width - x, 16)
	l.position = Vector2(x, pos.y)
	parent.add_child(l)


func _side_para(parent: Control, text: String, pos: Vector2, width: float, max_lines: int, col: Color = UiKit.TEXT) -> void:
	var p := preload("res://scenes/menu/MenuKit.gd").para(text, pos, width, col, max_lines)
	parent.add_child(p)


func _info_color(info: Dictionary) -> Color:
	var el: String = battle.elem_of(info)
	if el != "none":
		return DsKit.ELEMENT_COLORS.get(el, DsKit.WINDOW).darkened(0.25)
	return DsKit.TYPE_COLORS.get(str(info.get("type", "physical")), DsKit.WINDOW)


func _draw_side(cur: Dictionary) -> void:
	var r := SIDE_RECT
	var sp := sub_panel
	sp.add_child(DsKit.panel_rect(r, DsKit.DARK))
	var ix := r.position.x + 8.0
	var iy := r.position.y + 13.0
	var rx := ix + 76.0
	var rw := r.end.x - 8.0 - rx
	var fw := r.size.x - 16.0
	var bottom := r.end.y - 8.0
	var kind := str(cur["kind"])
	var title := ""
	var base := DsKit.WINDOW
	var tex: Texture2D = null
	match kind:
		"skill", "ultimate", "combo":
			var info: Dictionary = cur["info"]
			title = str(info.get("name", ""))
			base = _info_color(info)
			if kind != "skill":
				base = DsKit.GOLDEN
			tex = Illus.for_info(info)
		"item":
			title = Db.item_name(str(cur["id"]))
			base = Db.tier_color(str(cur["item"].get("tier", "common"))).darkened(0.3)
			tex = Illus.item(str(cur["id"]))
		"swap":
			title = Db.char_name(str(cur["id"]))
			base = Db.char_color(str(cur["id"])).darkened(0.2)
		"move":
			title = I18n.t("act_move")
			base = Db.char_color(str(actor.get("member_id", ""))).darkened(0.2)
	var rb := DsKit.ribbon(title, base, "", r.size.x - 12.0)
	rb.position = r.position + Vector2(6, -9)
	sp.add_child(rb)
	if kind == "swap" or kind == "move":
		var id := str(cur["id"]) if kind == "swap" else str(actor.get("member_id", ""))
		var pbx := DsKit.portrait_box(id, 64, Db.char_color(id))
		pbx.position = Vector2(ix, iy)
		sp.add_child(pbx)
	else:
		var fr := DsKit.illus_frame(tex, base, 64)
		fr.position = Vector2(ix, iy)
		sp.add_child(fr)
	var y := iy
	match kind:
		"skill", "ultimate", "combo":
			var info2: Dictionary = cur["info"]
			var el: String = battle.elem_of(info2)
			_side_line(sp, Vector2(rx, y), DsKit.element_icon(el), DsKit.element_name(el), DsKit.ELEMENT_COLORS.get(el, UiKit.TEXT), rw)
			y += 17.0
			if kind == "skill":
				var mp := int(info2["cost"]["mp"])
				var spc := int(info2["cost"]["sp"])
				var ctx := I18n.t("skill_cost_free")
				var ccol := UiKit.TEXT_DIM
				var cic := ""
				if mp > 0:
					ctx = I18n.t("skill_cost_mp", {"n": mp})
					ccol = Color("#8ac0ff") if int(actor.get("mp", 0)) >= mp else UiKit.BAD
					cic = "mp"
				elif spc > 0:
					ctx = I18n.t("skill_cost_sp", {"n": spc})
					ccol = Color("#8af0a0") if int(actor.get("sp", 0)) >= spc else UiKit.BAD
					cic = "sp"
				_side_line(sp, Vector2(rx, y), cic, ctx, ccol, rw)
			else:
				_side_line(sp, Vector2(rx, y), "star", "100%", Color("#ffd86a"), rw)
			y += 17.0
			var pv := float(info2.get("power", 0.0))
			var hits := int(info2.get("hits", 1))
			var ptxt := "%s %s" % [I18n.t("u3_power"), str(snappedf(pv, 0.01)) if pv > 0.0 else "—"]
			_side_line(sp, Vector2(rx, y), "attack", ptxt, UiKit.TEXT, rw)
			y += 17.0
			var pr := int(info2.get("priority", 0))
			var prt := ("+%d" % pr) if pr > 0 else str(pr)
			if hits > 1:
				prt += "  " + I18n.t("u3_hits", {"n": hits})
			_side_line(sp, Vector2(rx, y), "speed", prt, Color("#8affa0") if pr > 0 else (Color("#ff9a6a") if pr < 0 else UiKit.TEXT_DIM), rw)
			var by := iy + 74.0
			var tkey := "skill_type_" + str(info2.get("type", "physical"))
			var ttxt := I18n.t(tkey) if I18n.has(tkey) else str(info2.get("type", ""))
			if kind == "ultimate":
				ttxt = I18n.t("b2_ultimate")
			elif kind == "combo":
				ttxt = "%s · %s" % [I18n.t("b2_combo"), Combat.combo_names(cur["def"])]
			_side_line(sp, Vector2(ix, by), "skills", ttxt, DsKit.TYPE_COLORS.get(str(info2.get("type", "")), UiKit.GOLD).lerp(Color.WHITE, 0.35), fw)
			by += 17.0
			var tg := target_key(info2)
			_side_line(sp, Vector2(ix, by), "party" if tg.begins_with("all") or tg in ["line", "blast"] else "eye", I18n.t("target_" + tg) if I18n.has("target_" + tg) else tg, UiKit.TEXT, fw)
			by += 19.0
			sp.add_child(_sep(Vector2(ix, by - 2), fw))
			_side_para(sp, str(info2.get("desc", "")), Vector2(ix, by), fw, int((bottom - by) / 16.0))
		"item":
			var it: Dictionary = cur["item"]
			var tier := str(it.get("tier", "common"))
			_side_line(sp, Vector2(rx, y), "", Db.tier_name(tier), Db.tier_color(tier), rw)
			y += 17.0
			_side_line(sp, Vector2(rx, y), "bag", "x%d" % int(cur["count"]), Color("#c8d8ff"), rw)
			y += 17.0
			var lines: Array = preload("res://scenes/menu/MenuKit.gd").item_effect_lines(it)
			for k in mini(2, lines.size()):
				_side_line(sp, Vector2(rx, y), "", str(lines[k]), UiKit.GOOD, rw)
				y += 17.0
			var by2 := iy + 74.0
			var mode := Combat.item_target_mode(it)
			var tkey2 := "target_" + ("allAllies" if mode == "allAllies" else ("allEnemies" if mode == "allEnemies" else ("enemy" if mode == "enemy" else ("self" if mode == "none" else "ally"))))
			_side_line(sp, Vector2(ix, by2), "party" if mode.begins_with("all") else "eye", I18n.t(tkey2), UiKit.TEXT, fw)
			by2 += 17.0
			for k in range(2, lines.size()):
				if by2 > bottom - 32.0:
					break
				_side_line(sp, Vector2(ix, by2), "", str(lines[k]), UiKit.GOOD, fw)
				by2 += 17.0
			by2 += 2.0
			sp.add_child(_sep(Vector2(ix, by2 - 2), fw))
			_side_para(sp, I18n.tr_obj(it.get("desc", "")), Vector2(ix, by2), fw, int((bottom - by2) / 16.0))
		"swap":
			var m := Party.member(str(cur["id"]))
			var s := Stats.get_stats(m)
			var role := Combat.role_of(str(m.get("classId", "")))
			_side_line(sp, Vector2(rx, y), "", "%s %d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))], UiKit.GOLD, rw)
			y += 17.0
			_side_line(sp, Vector2(rx, y), Combat.ROLE_ICONS.get(role, "sword"), I18n.t("role_" + role) if I18n.has("role_" + role) else role, UiKit.TEXT, rw)
			var by3 := iy + 76.0
			for k in ["hp", "mp", "sp"]:
				var sb := UiKit.stat_bar(k, int(m.get(k, 0)), int(s[k]), int(fw))
				sb.position = Vector2(ix, by3)
				sp.add_child(sb)
				by3 += 24.0
		"move":
			_side_line(sp, Vector2(rx, y), "", I18n.t("row_" + str(actor.get("row", "front"))), UiKit.GOLD, rw)
			_side_line(sp, Vector2(rx, y + 17.0), "", I18n.t("lane_%d" % int(actor.get("lane", 1))), UiKit.TEXT, rw)
			_row_side(sp, Vector2(ix, iy + 76.0), fw, int((bottom - iy - 76.0) / 16.0))


func _row_side(sp: Control, pos: Vector2, w: float, lines: int) -> void:
	sp.add_child(_sep(pos + Vector2(0, -2), w))
	_side_para(sp, I18n.t("move_desc"), pos, w, lines)


func _sep(pos: Vector2, w: float) -> Control:
	var c := ColorRect.new()
	c.color = Color(0.55, 0.65, 1.0, 0.35)
	c.position = pos
	c.size = Vector2(w, 1)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


func tap_at(p: Vector2) -> bool:
	if victory_open:
		if _victory_ready:
			_close_victory()
			return true
		return false
	if _line_wait:
		_line_wait = false
		return true
	if battle.defense_open:
		return battle.press_defense()
	if battle.defense_armed:
		battle.defense_early = true
		return true
	if state == "closed" or Tutorial.is_open():
		return false
	match state:
		"command":
			return _tap_command(p)
		"skills", "items", "swap", "fulgor":
			var start := clampi(list_index - LIST_VIS / 2, 0, maxi(0, list_rows.size() - LIST_VIS))
			for k in range(start, mini(list_rows.size(), start + LIST_VIS)):
				var y := LIST_RECT.position.y + 12.0 + float(k - start) * LIST_ROW_H
				if Rect2(LIST_RECT.position.x, y, LIST_RECT.size.x - 18.0, LIST_ROW_H).has_point(p):
					if k == list_index:
						choose_row(k)
					else:
						list_index = k
						Sfx.play("cursor")
						_draw_list()
					return true
			return _tap_command(p)
		"target":
			return _tap_target(p)
	return false


func _tap_command(p: Vector2) -> bool:
	if _cmd_enabled("fulgor") and Rect2(CMD_X + 7, HUD_Y - 14, CMD_W - 14, 22).has_point(p):
		_tap_choose("fulgor")
		return true
	if can_back and state == "command" and Rect2(CMD_X + CMD_W - 36, HUD_Y - (38.0 if _cmd_enabled("fulgor") else 14.0), 36, 24).has_point(p):
		_input_command(false, false, false, false, false, true)
		return true
	for k in 6:
		var pos := Vector2(CMD_X + 7 + (k / 3) * (CHIP.x + 2), HUD_Y + 11 + (k % 3) * (CHIP.y + 2))
		if Rect2(pos, CHIP + Vector2(2, 2)).has_point(p):
			_tap_choose(CMDS[k])
			return true
	return false


func _tap_choose(c: String) -> void:
	if state != "command":
		_input_list(false, false, false, true)
	choose_command(c)


func _tap_target(p: Vector2) -> bool:
	if target_all:
		_confirm_target()
		return true
	var best := -1
	var near := 1.0e9
	for i in target_list.size():
		var v: BattleUnit = battle.view(target_list[i])
		if v == null:
			continue
		var feet: Vector2 = v.feet() + battle.stage.position
		var top: Vector2 = v.top() + battle.stage.position
		var w := maxf(30.0, v.width())
		var r := Rect2(feet.x + v.cx() - w * 0.5, top.y - 6.0, w, feet.y - top.y + 12.0)
		var d := p.distance_to(r.get_center())
		if r.grow(8.0).has_point(p) and d < near:
			near = d
			best = i
	if best < 0:
		return false
	if best == target_index:
		_confirm_target()
		return true
	target_index = best
	Sfx.play("cursor")
	_draw_info(_cur_target())
	cursor_layer.queue_redraw()
	return true


func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		if not Game.has_overlay() and not get_tree().paused and tap_at(event.position):
			get_viewport().set_input_as_handled()


func _unhandled_input(event: InputEvent) -> void:
	if victory_open:
		if _victory_ready and (event.is_action_pressed("confirm") or event.is_action_pressed("cancel")):
			get_viewport().set_input_as_handled()
			_close_victory()
		return
	if _line_wait:
		if event.is_action_pressed("confirm") or event.is_action_pressed("cancel"):
			get_viewport().set_input_as_handled()
			_line_wait = false
		return
	if state == "closed" or Tutorial.is_open():
		return
	var up := event.is_action_pressed("move_up", true)
	var down := event.is_action_pressed("move_down", true)
	var left := event.is_action_pressed("move_left", true)
	var right := event.is_action_pressed("move_right", true)
	var ok := event.is_action_pressed("confirm")
	var back := event.is_action_pressed("cancel")
	if not (up or down or left or right or ok or back):
		return
	get_viewport().set_input_as_handled()
	match state:
		"command":
			_input_command(up, down, left, right, ok, back)
		"skills", "items", "swap", "fulgor":
			_input_list(up, down, ok, back)
		"confirm":
			if ok:
				confirm_round(true)
			elif back:
				confirm_round(false)
		"target":
			_input_target(up, down, left, right, ok, back)
		"move":
			_input_move(up, down, left, right, ok, back)


func _input_command(up: bool, down: bool, left: bool, right: bool, ok: bool, back: bool) -> void:
	if back:
		if can_back:
			Sfx.play("cancel")
			submit({"kind": "back"})
		return
	var has_f := _cmd_enabled("fulgor")
	var ni := cmd_index
	if cmd_index == 6:
		if down or left or right:
			ni = 0
		elif up:
			ni = 2
	else:
		var col := 0 if cmd_index < 3 else 1
		var row := cmd_index % 3
		if up:
			if row == 0 and has_f:
				row = -1
			else:
				row = (row + 2) % 3
		if down:
			if row == 2 and has_f:
				row = -1
			else:
				row = (row + 1) % 3
		if left or right:
			col = 1 - col
		ni = 6 if row < 0 else col * 3 + row
	if ni != cmd_index:
		cmd_index = ni
		Sfx.play("cursor")
		_draw_cmd()
		return
	if ok:
		choose_command(CMDS[cmd_index])


func choose_command(c: String) -> void:
	cmd_index = CMDS.find(c)
	if not _cmd_enabled(c) and c != "flee":
		Sfx.play("error")
		var msg := {"skills": "battle_no_skills", "items": "battle_no_items", "swap": "battle_no_reserve", "fulgor": "b2_act_none"}
		banner(I18n.t(msg.get(c, "")), Color("#ff8a8a"), 1.0)
		return
	Sfx.play("confirm")
	match c:
		"attack":
			_begin_target("enemy", {"kind": "attack", "info": Combat.basic_attack(actor)}, "command")
		"skills":
			_open_list("skills")
			_draw_cmd()
		"items":
			_open_list("items")
			_draw_cmd()
		"swap":
			_open_list("swap")
			_draw_cmd()
		"fulgor":
			_open_list("fulgor")
			_draw_cmd()
		"guard":
			submit({"kind": "guard"})
		"flee":
			submit({"kind": "flee"})


func _input_list(up: bool, down: bool, ok: bool, back: bool) -> void:
	if back:
		Sfx.play("cancel")
		state = "command"
		_close_sub()
		_draw_cmd()
		return
	if list_rows.is_empty():
		if ok:
			Sfx.play("error")
		return
	if up or down:
		list_index = posmod(list_index + (1 if down else -1), list_rows.size())
		Sfx.play("cursor")
		_draw_list()
		return
	if ok:
		choose_row(list_index)


func choose_row(i: int) -> void:
	if i < 0 or i >= list_rows.size():
		return
	list_index = i
	var r: Dictionary = list_rows[i]
	var from := state
	match str(r["kind"]):
		"skill":
			var info: Dictionary = r["info"]
			if not r["enabled"]:
				Sfx.play("error")
				banner(I18n.t("battle_not_enough_mp") if int(info["cost"]["mp"]) > int(actor["mp"]) else I18n.t("battle_not_enough_sp"), Color("#ff8a8a"), 1.0)
				return
			Sfx.play("confirm")
			var tm := str(info["target"])
			if tm == "self":
				_begin_target("self", {"kind": "skill", "info": info}, from)
			else:
				_begin_target(tm, {"kind": "skill", "info": info}, from)
		"item":
			var it: Dictionary = r["item"]
			var mode := Combat.item_target_mode(it)
			var eff: Dictionary = it.get("effect", {}) if it.get("effect") is Dictionary else {}
			Sfx.play("confirm")
			if mode == "none":
				submit({"kind": "item", "item_id": r["id"], "targets": [actor]})
				return
			_begin_target(mode, {"kind": "item", "item_id": r["id"]}, from, eff.has("revive"))
		"swap":
			Sfx.play("confirm")
			submit({"kind": "swap", "member_id": r["id"]})
		"move":
			Sfx.play("confirm")
			_begin_move()
		"ultimate":
			Sfx.play("confirm")
			var uinfo: Dictionary = r["info"]
			_begin_target(str(uinfo["target"]), {"kind": "ultimate", "info": uinfo}, from)
		"combo":
			Sfx.play("confirm")
			var cinfo: Dictionary = r["info"]
			_begin_target(str(cinfo["target"]), {"kind": "combo", "combo_id": r["id"], "info": cinfo, "members": r["units"]}, from)


func _input_target(up: bool, down: bool, left: bool, right: bool, ok: bool, back: bool) -> void:
	if back:
		Sfx.play("cancel")
		_hide_info()
		if back_state == "command":
			state = "command"
			_draw_cmd()
		else:
			state = back_state
			_draw_list()
			_draw_cmd()
		cursor_layer.queue_redraw()
		return
	if ok:
		_confirm_target()
		return
	if target_all:
		return
	var d := 0
	if left or up:
		d = -1
	if right or down:
		d = 1
	if d != 0 and target_list.size() > 1:
		var near := _aim_step(Vector2(float(right) - float(left), float(down) - float(up)))
		target_index = near if near >= 0 else posmod(target_index + d, target_list.size())
		Sfx.play("cursor")
		_draw_info(_cur_target())
		cursor_layer.queue_redraw()


func set_intro(on: bool, full: bool = false) -> void:
	intro_on = on
	var nodes: Array = [cmd_panel, combo_panel]
	if full:
		nodes.append_array([root_cards, timeline, boss_bar])
	for n in nodes:
		if n == null or not is_instance_valid(n):
			continue
		var c := n as CanvasItem
		if on:
			c.modulate.a = 0.0
		else:
			var tw := c.create_tween()
			tw.tween_property(c, "modulate:a", 1.0, 0.25)


func boss_intro(boss: Dictionary) -> void:
	var root := Control.new()
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(root)
	add_child(root)
	var top := ColorRect.new()
	top.color = Color(0, 0, 0, 0.92)
	top.size = Vector2(640, 44)
	top.position = Vector2(0, -44)
	root.add_child(top)
	var bot := ColorRect.new()
	bot.color = Color(0, 0, 0, 0.92)
	bot.size = Vector2(640, 44)
	bot.position = Vector2(0, 360)
	root.add_child(bot)
	var band := ColorRect.new()
	band.color = Color(0.25, 0.02, 0.05, 0.85)
	band.size = Vector2(640, 84)
	band.position = Vector2(-48, 128)
	band.modulate.a = 0.0
	band.clip_contents = true
	root.add_child(band)
	var line1 := ColorRect.new()
	line1.color = Color("#ff4a5a")
	line1.size = Vector2(640, 1)
	band.add_child(line1)
	var line2 := ColorRect.new()
	line2.color = Color("#ff4a5a")
	line2.size = Vector2(640, 1)
	line2.position = Vector2(0, 83)
	band.add_child(line2)
	var pid := portrait_id_for(boss)
	var px := 180.0
	if pid != "":
		var fr := face_rect(face(pid, false, 72), 72, Color("#ff4a5a"))
		fr.position = Vector2(100, 5)
		band.add_child(fr)
	else:
		var fr2 := face_rect(face(str(boss["id"]), true, 72), 72, Color("#ff4a5a"), false)
		fr2.position = Vector2(100, 5)
		band.add_child(fr2)
	var tag := UiKit.label(BattleText.tx("boss"), UiKit.FONT_SIZE, Color("#ff6a6a"), true)
	tag.position = Vector2(px, 10)
	band.add_child(tag)
	var nm := UiKit.label(str(boss["name"]), UiKit.FONT_SIZE_BIG, UiKit.GOLD, true)
	nm.position = Vector2(px, 28)
	if nm.get_minimum_size().x > 640.0 - px - 12.0:
		nm.add_theme_font_size_override("font_size", UiKit.FONT_SIZE)
		nm.position.y = 34
	band.add_child(nm)
	var gifts: Array = (boss.get("passives", {}) as Dictionary).values()
	var sub_txt := I18n.t("battle_start_boss", {"name": boss["name"]}) if gifts.is_empty() else I18n.t("boss_gift", {"name": I18n.tr_obj(gifts[0].get("name", ""))})
	var sub := UiKit.label(sub_txt, UiKit.FONT_SIZE, UiKit.TEXT_DIM)
	sub.position = Vector2(px, 62)
	band.add_child(sub)
	var tw := root.create_tween()
	tw.tween_property(top, "position:y", 0.0, 0.25)
	tw.parallel().tween_property(bot, "position:y", 316.0, 0.25)
	tw.tween_property(band, "position:x", 0.0, 0.3).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(band, "modulate:a", 1.0, 0.2)
	await tw.finished
	await battle.wait(1.5)
	var tw2 := root.create_tween()
	tw2.tween_property(band, "position:x", 48.0, 0.25).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN)
	tw2.parallel().tween_property(band, "modulate:a", 0.0, 0.25)
	tw2.parallel().tween_property(top, "position:y", -44.0, 0.3)
	tw2.parallel().tween_property(bot, "position:y", 360.0, 0.3)
	await tw2.finished
	root.queue_free()


func boss_line(u: Dictionary, text: String) -> void:
	var p := UiKit.panel_at(Rect2(4, 268, 632, 88), 1.0)
	add_child(p)
	var h := UiKit.hbox(8)
	p.add_child(h)
	var pid := portrait_id_for(u)
	var foe: bool = u.get("side") != "ally"
	var edge := Color("#ff4a5a") if foe else UiKit.GOLD
	if pid != "":
		h.add_child(face_rect(face(pid, false, 64), 64, edge))
	else:
		h.add_child(face_rect(face(str(u["id"]), true, 64), 64, edge, false))
	var v := UiKit.vbox(2)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(v)
	v.add_child(UiKit.label(str(u["name"]), UiKit.FONT_SIZE, Color("#ff8a6a") if foe else UiKit.GOLD))
	var rd := UiKit.rich(text)
	rd.custom_minimum_size = Vector2(500, 0)
	rd.visible_characters = 0
	v.add_child(rd)
	_line_wait = true
	var total := text.length()
	var shown := 0
	var waited := 0.0
	while shown < total and _line_wait:
		shown += 1
		rd.visible_characters = shown
		if shown % 3 == 0:
			Sfx.blip("low")
		await battle.wait(0.025)
	rd.visible_characters = -1
	_line_wait = true
	while _line_wait and waited < 3.5:
		await battle.wait(0.05)
		waited += 0.05
	_line_wait = false
	p.queue_free()


func show_victory(res: Dictionary, bonus: Dictionary) -> void:
	victory_open = true
	_victory_ready = false
	close_menu()
	UiKit.clear(timeline)
	UiKit.clear(banner_box)
	bonus_chip.visible = false
	victory_root = Control.new()
	victory_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiKit.full_rect(victory_root)
	add_child(victory_root)
	var dimr := ColorRect.new()
	dimr.color = Color(0.01, 0.02, 0.06, 0.55)
	UiKit.full_rect(dimr)
	victory_root.add_child(dimr)
	var rows: Array = res.get("rows", [])
	var rw: Dictionary = res.get("rewards", {})
	var drops: Dictionary = rw.get("drops", {})
	var p := UiKit.panel_at(Rect2(96, 16, 448, 0), 0.97)
	victory_root.add_child(p)
	var v := UiKit.vbox(4)
	p.add_child(v)
	var title := UiKit.label(BattleText.tx("victory"), UiKit.FONT_SIZE_BIG, UiKit.GOLD, true)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(title)
	var line := UiKit.hbox(16)
	line.alignment = BoxContainer.ALIGNMENT_CENTER
	var g := UiKit.hbox(4)
	g.add_child(UiKit.icon_rect("coin", 16))
	var gtxt := "+%d %s" % [int(rw.get("gold", 0)), BattleText.tx("gold")]
	g.add_child(UiKit.label(gtxt, UiKit.FONT_SIZE, UiKit.GOLD))
	line.add_child(g)
	var xh := UiKit.hbox(4)
	xh.add_child(UiKit.icon_rect("star", 16))
	xh.add_child(UiKit.label("+%d %s" % [int(rw.get("xp", 0)), BattleText.tx("exp")], UiKit.FONT_SIZE, UiKit.XP))
	line.add_child(xh)
	v.add_child(line)
	var bparts := []
	var gb := float(rw.get("gold_bonus", bonus["gold"]))
	var xb := float(rw.get("xp_bonus", bonus["xp"]))
	if gb > 0.0:
		bparts.append(BattleText.tx("bonus_gold", {"p": int(round(gb * 100.0))}))
	if xb > 0.0:
		bparts.append(BattleText.tx("bonus_xp", {"p": int(round(xb * 100.0))}))
	if float(rw.get("ap_bonus", 0.0)) > 0.0:
		bparts.append(I18n.t("prog_bonus_ap_pct", {"p": int(round(float(rw["ap_bonus"]) * 100.0))}))
	if int(rw.get("skill_pts", 0)) > 0:
		bparts.append(I18n.t("prog_bonus_ap", {"n": int(rw["skill_pts"]) * Progression.STAT_BONUS_AP}))
	if int(rw.get("stat_pts", 0)) > 0:
		bparts.append(BattleText.tx("bonus_stat", {"n": int(rw["stat_pts"])}))
	if not bparts.is_empty():
		var bl := UiKit.label("%s: %s" % [BattleText.tx("bonus"), "  ".join(bparts)], UiKit.FONT_SIZE, Color("#ffd24a"))
		bl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(bl)
	v.add_child(UiKit.separator())
	var row_nodes := []
	for r in rows:
		var vr := VictoryRow.new()
		vr.hud = self
		vr.row = r
		var nh := 32
		if not (r["events"] as Array).is_empty():
			nh = 50
			for e in r["events"]:
				if not (e.get("new_skills", []) as Array).is_empty():
					nh = 66
		vr.custom_minimum_size = Vector2(428, nh)
		v.add_child(vr)
		vr.build()
		row_nodes.append(vr)
	v.add_child(UiKit.separator())
	var dh := UiKit.hbox(6)
	dh.add_child(UiKit.label(BattleText.tx("drops") + ":", UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	if drops.is_empty():
		dh.add_child(UiKit.label(BattleText.tx("none"), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	for id in drops:
		var it: Dictionary = Db.items.get(str(id), {})
		var hh := UiKit.hbox(2)
		hh.add_child(UiKit.icon_rect(str(it.get("icon", "bag")), 16))
		hh.add_child(UiKit.label("%s x%d" % [Db.item_name(str(id)), int(drops[id])], UiKit.FONT_SIZE, Db.tier_color(str(it.get("tier", "common")))))
		dh.add_child(hh)
	v.add_child(dh)
	var hint := UiKit.label(I18n.t("battle_continue"), UiKit.FONT_SIZE, UiKit.GOLD_DIM)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	hint.modulate.a = 0.0
	v.add_child(hint)
	p.modulate.a = 0.0
	await get_tree().process_frame
	p.reset_size()
	await get_tree().process_frame
	p.position = Vector2(96, floorf((360.0 - p.size.y) * 0.5))
	title.pivot_offset = Vector2(title.size.x * 0.5, 16)
	var tw := p.create_tween()
	tw.tween_property(p, "modulate:a", 1.0, 0.25)
	tw.parallel().tween_property(title, "scale", Vector2.ONE, 0.25).from(Vector2(1.3, 1.3))
	await tw.finished
	for vr in row_nodes:
		vr.animate()
	await battle.wait(1.4)
	var tw2 := hint.create_tween()
	tw2.tween_property(hint, "modulate:a", 1.0, 0.2)
	_victory_ready = true


func wait_victory_closed() -> void:
	if victory_open:
		await victory_closed


func _close_victory() -> void:
	if not victory_open:
		return
	victory_open = false
	Sfx.play("confirm")
	victory_closed.emit()


func show_defeat() -> void:
	close_menu()
	var root := Control.new()
	UiKit.full_rect(root)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)
	var t := UiKit.label(BattleText.tx("defeat"), UiKit.FONT_SIZE_BIG, Color("#ff6b6b"), true)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.size = Vector2(640, 40)
	t.position = Vector2(0, 140)
	root.add_child(t)
	var s := UiKit.label(I18n.t("gameover_text"), UiKit.FONT_SIZE, UiKit.TEXT_DIM, true)
	s.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	s.size = Vector2(640, 20)
	s.position = Vector2(0, 184)
	root.add_child(s)
	root.modulate.a = 0.0
	var tw := root.create_tween()
	tw.tween_property(root, "modulate:a", 1.0, 0.8)
	await battle.wait(2.2)


class Cursors extends Control:
	var hud: Node
	var t := 0.0

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		UiKit.full_rect(self)

	func _process(delta: float) -> void:
		t += delta
		if hud and hud.state in ["target", "command", "skills", "items", "swap", "fulgor", "confirm", "move"]:
			queue_redraw()

	func _draw() -> void:
		if hud == null or hud.battle == null:
			return
		var b = hud.battle
		var bob: float = roundf(sin(t * 8.0) * 2.0)
		var off: Vector2 = b.stage.position
		if hud.state == "target":
			var list: Array = hud.aim_list()
			var main: Dictionary = hud._cur_target()
			for u in list:
				if u.is_empty():
					continue
				var v: BattleUnit = b.view(u)
				if v == null:
					continue
				var p: Vector2 = (v.top() + off + Vector2(0, -24 + bob)).round()
				if u["side"] == "enemy":
					p.y -= 18
				var tone: Color = UiKit.GOLD if hud.target_all or u == main else Color("#ff9a5a")
				_arrow(p, tone)
				var fp: Vector2 = (v.feet() + off + Vector2(v.cx(), 0)).round()
				draw_set_transform(fp, 0.0, Vector2(1.0, 0.3))
				draw_arc(Vector2.ZERO, maxf(14.0, v.width() * 0.45), 0.0, TAU, 32, Color(tone.r, tone.g, tone.b, 0.8), 3.0, false)
				draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		elif hud.state != "closed" and not hud.actor.is_empty():
			var v2: BattleUnit = b.view(hud.actor)
			if v2:
				var p2: Vector2 = (v2.top() + off + Vector2(0, -14 + bob)).round()
				_arrow(p2, Color("#8ad8ff"))

	func _arrow(p: Vector2, col: Color) -> void:
		var o := Color(0.02, 0.03, 0.06)
		draw_colored_polygon(PackedVector2Array([p + Vector2(-6, -7), p + Vector2(6, -7), p + Vector2(0, 1)]), o)
		draw_colored_polygon(PackedVector2Array([p + Vector2(-4, -6), p + Vector2(4, -6), p + Vector2(0, -1)]), col)
		draw_rect(Rect2(p + Vector2(-3, -6), Vector2(2, 1)), col.lightened(0.5))


class ShapeGlyph extends Control:
	var shape := "line"

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		custom_minimum_size = Vector2(17, 16)

	func _draw() -> void:
		var on := {"line": [3, 4, 5], "blast": [1, 3, 4, 5, 7]}.get(shape, []) as Array
		for i in 9:
			var r := Rect2(1 + (i % 3) * 5, 1 + int(i / 3.0) * 5, 4, 4)
			var hot := on.has(i)
			var col := Color("#ffb060") if hot else Color(0.5, 0.6, 0.85, 0.35)
			if shape == "blast" and i == 4:
				col = Color("#fff0a0")
			draw_rect(r, col)


class GroundMarks extends Node2D:
	var hud: Node
	var t := 0.0
	var was := false

	func _process(delta: float) -> void:
		t += delta
		var on: bool = hud != null and is_instance_valid(hud) and (hud.state == "move" or hud.aim_shape() != "")
		if on or was:
			queue_redraw()
		was = on

	func _oval(p: Vector2, rad: float, fill: Color, edge: Color) -> void:
		draw_set_transform(p, 0.0, Vector2(1.0, 0.3))
		draw_circle(Vector2.ZERO, rad, fill)
		draw_arc(Vector2.ZERO, rad, 0.0, TAU, 36, edge, 2.5, false)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	func _draw() -> void:
		if hud == null or not is_instance_valid(hud) or hud.battle == null:
			return
		var pulse := 0.5 + 0.5 * sin(t * 6.0)
		var b = hud.battle
		if hud.state == "move":
			for row in Party.ROWS:
				for lane in 3:
					var p: Vector2 = b.cell_pos("ally", row, lane)
					var sel: bool = row == hud.move_row and lane == hud.move_lane
					var who: Dictionary = hud.move_occupant(row, lane)
					var c := Color("#ffd86a") if sel else Color("#8ac8ff")
					if not who.is_empty() and not who["alive"]:
						c = Color("#ff6a6a")
					_oval(p, 30.0, Color(c.r, c.g, c.b, (0.3 + 0.25 * pulse) if sel else 0.14), Color(c.r, c.g, c.b, 0.95 if sel else 0.5))
			return
		var shape: String = hud.aim_shape()
		if shape == "":
			return
		var hot := Color("#ff9a4a")
		var list: Array = hud.aim_list()
		if shape == "line":
			var y: float = b.lane_y("enemy", list)
			var from: float = b.view(hud.actor).feet().x - 30.0
			var col := Color(hot.r, hot.g, hot.b, 0.24 + 0.14 * pulse)
			draw_colored_polygon(PackedVector2Array([Vector2(from, y - 6), Vector2(from, y + 6), Vector2(-40, y + 6), Vector2(-40, y - 6)]), col)
			var k := fposmod(-t * 90.0, 36.0)
			while k < from:
				var x := k
				draw_polyline(PackedVector2Array([Vector2(x + 5, y - 5), Vector2(x, y), Vector2(x + 5, y + 5)]), Color(1.0, 0.9, 0.6, 0.6), 2.0)
				k += 36.0
			return
		for u in list:
			var v: BattleUnit = b.view(u)
			var f: Vector2 = v.feet() + Vector2(v.cx(), 0)
			var main: bool = u == hud._cur_target()
			_oval(f, maxf(30.0, v.width() * 0.6), Color(hot.r, hot.g, hot.b, (0.32 if main else 0.18) + 0.14 * pulse), Color(1.0, 0.8, 0.45, 0.8))


class StatusStrip extends Control:
	var u: Dictionary = {}

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _process(_d: float) -> void:
		queue_redraw()

	func _draw() -> void:
		BattleFx.draw_status(self, Vector2.ZERO, u, int(size.x / 18.0), 18)


class PartyCard extends Control:
	var hud: Node
	var u: Dictionary = {}
	var panel: Control
	var sel_frame: DsKit.SelFrame
	var face_tr: PanelContainer
	var name_l: Label
	var hp_l: Label
	var mp_l: Label
	var sp_l: Label
	var hp_b: UiKit.Bar
	var mp_b: UiKit.Bar
	var sp_b: UiKit.Bar
	var status: StatusStrip
	var ko_l: Label
	var raise := 0.0
	var cur_state := -1

	func build() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		var w := size.x
		panel = Control.new()
		panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		panel.size = size
		panel.draw.connect(_draw_panel)
		add_child(panel)
		var hd := Art.has_hd_portrait(str(u.get("member_id", "")))
		var mid := str(u.get("member_id", ""))
		face_tr = hud.face_rect(BattleHud.face(mid, false, 28), 28, Db.char_color(mid), hd)
		face_tr.position = Vector2(5, 5)
		add_child(face_tr)
		name_l = UiKit.label(str(u["name"]), UiKit.FONT_SIZE, Color.WHITE, true)
		name_l.clip_text = true
		name_l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		name_l.size = Vector2(w - 42, 16)
		name_l.position = Vector2(38, 3)
		add_child(name_l)
		status = StatusStrip.new()
		status.u = u
		status.position = Vector2(38, 18)
		status.size = Vector2(w - 42, 16)
		add_child(status)
		var lv := UiKit.label("%s%d" % [I18n.t("ui_lv_short"), int(u.get("level", 1))], UiKit.FONT_SIZE, Color("#c8d8ff"))
		lv.position = Vector2(38, 17)
		lv.name = "Lv"
		add_child(lv)
		var hpk := UiKit.label(BattleText.stat_short("hp"), UiKit.FONT_SIZE, Color("#ff8a8a"), true)
		hpk.position = Vector2(6, 37)
		add_child(hpk)
		hp_l = UiKit.label("", UiKit.FONT_SIZE, Color.WHITE, true)
		hp_l.position = Vector2(20, 37)
		hp_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		hp_l.size = Vector2(w - 26, 16)
		add_child(hp_l)
		hp_b = UiKit.bar("hp", 1, 1, int(w - 12), 6)
		hp_b.position = Vector2(6, 54)
		add_child(hp_b)
		var half := floorf((w - 16) * 0.5)
		var mpk := UiKit.label(BattleText.stat_short("mp"), UiKit.FONT_SIZE, Color("#8ac0ff"), true)
		mpk.position = Vector2(6, 60)
		add_child(mpk)
		mp_l = UiKit.label("", UiKit.FONT_SIZE, Color.WHITE)
		mp_l.position = Vector2(6, 60)
		mp_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		mp_l.size = Vector2(half, 16)
		add_child(mp_l)
		mp_b = UiKit.bar("mp", 1, 1, int(half), 4)
		mp_b.position = Vector2(6, 76)
		add_child(mp_b)
		var spk := UiKit.label(BattleText.stat_short("sp"), UiKit.FONT_SIZE, Color("#8af0a0"), true)
		spk.position = Vector2(10 + half, 60)
		add_child(spk)
		sp_l = UiKit.label("", UiKit.FONT_SIZE, Color.WHITE)
		sp_l.position = Vector2(10 + half, 60)
		sp_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		sp_l.size = Vector2(half, 16)
		add_child(sp_l)
		sp_b = UiKit.bar("sp", 1, 1, int(half), 4)
		sp_b.position = Vector2(10 + half, 76)
		add_child(sp_b)
		ko_l = UiKit.label(BattleText.tx("ko"), UiKit.FONT_SIZE, Color("#ff6b6b"), true)
		ko_l.position = Vector2(38, 17)
		ko_l.visible = false
		add_child(ko_l)
		var fb := FulgorBar.new()
		fb.u = u
		fb.position = Vector2(38, 34)
		fb.size = Vector2(w - 44, 4)
		add_child(fb)
		sel_frame = DsKit.SelFrame.new()
		sel_frame.size = size
		sel_frame.visible = false
		add_child(sel_frame)
		refresh(false)

	func _draw_panel() -> void:
		var is_cur: bool = hud != null and hud.battle != null and hud.battle.current == u
		var dead: bool = not u.get("alive", true)
		var base := DsKit.WINDOW if is_cur else (Color("#3a2030") if dead else DsKit.DARK)
		DsKit.draw_window(panel, Rect2(Vector2.ZERO, panel.size), base)
		var cc := Db.char_color(str(u.get("member_id", "")))
		panel.draw_rect(Rect2(4, panel.size.y - 6, panel.size.x - 8, 2), Color(cc.r, cc.g, cc.b, 0.85))

	func refresh(animate: bool = true) -> void:
		if u.is_empty():
			return
		var st: Dictionary = u["stats"]
		hp_l.text = "%d/%d" % [int(u["hp"]), int(st["hp"])]
		mp_l.text = str(int(u["mp"]))
		sp_l.text = str(int(u["sp"]))
		hp_b.set_values(float(u["hp"]), float(st["hp"]), animate)
		mp_b.set_values(float(u["mp"]), float(st["mp"]), animate)
		sp_b.set_values(float(u["sp"]), float(st["sp"]), animate)
		var low := float(u["hp"]) / maxf(1.0, float(st["hp"])) < 0.3
		hp_l.add_theme_color_override("font_color", Color("#ff9a5a") if low and u["alive"] else Color.WHITE)
		var is_cur: bool = hud.battle.current == u
		var lvn: Label = get_node_or_null("Lv")
		var has_status := not BattleFx.status_entries(u).is_empty()
		var dead: bool = not u["alive"]
		if lvn:
			lvn.visible = not has_status and not dead
		status.visible = not dead
		ko_l.visible = dead
		face_tr.modulate = Color(0.35, 0.32, 0.4, 0.85) if dead else Color.WHITE
		var cs := (1 if is_cur else 0) + (2 if dead else 0)
		if cs != cur_state:
			cur_state = cs
			panel.queue_redraw()
		sel_frame.visible = is_cur
		var target_y := -5.0 if is_cur else 0.0
		if absf(raise - target_y) > 0.1:
			raise = target_y
			var tw := create_tween()
			tw.tween_property(self, "position:y", BattleHud.HUD_Y + target_y, 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


class FulgorBar extends Control:
	var u: Dictionary = {}
	var t := 0.0

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _process(delta: float) -> void:
		t += delta
		queue_redraw()

	func _draw() -> void:
		if u.is_empty() or not u.get("alive", false):
			return
		var f := clampf(float(u.get("fulgor", 0)) / float(Combat.FULGOR_MAX), 0.0, 1.0)
		draw_rect(Rect2(-1, -1, size.x + 2, size.y + 2), DsKit.OUT)
		draw_rect(Rect2(0, 0, size.x, size.y), Color(0.22, 0.15, 0.05))
		var col := Color("#ffa82a")
		var hi := Color("#ffe27a")
		if f >= 1.0:
			var k := 0.5 + 0.5 * sin(t * 8.0)
			col = Color("#ffd23a").lerp(Color.WHITE, 0.35 * k)
			hi = Color.WHITE
		var fw := floorf(size.x * f)
		if fw > 0.0:
			draw_rect(Rect2(0, 0, fw, size.y), col)
			draw_rect(Rect2(0, 0, fw, 1), hi)
			if size.y >= 3.0:
				draw_rect(Rect2(0, size.y - 1, fw, 1), col.darkened(0.3))
		var seg := maxf(6.0, floorf(size.x / 5.0))
		var x := seg
		while x < size.x - 1.0:
			draw_rect(Rect2(floorf(x), 0, 1, size.y), Color(0, 0, 0, 0.45))
			x += seg
		if f >= 1.0:
			var sx := fmod(t * 60.0, size.x + 10.0) - 5.0
			draw_rect(Rect2(clampf(sx, 0.0, size.x - 2.0), 0, 2, size.y), Color(1, 1, 1, 0.8))


class VictoryRow extends Control:
	var hud: Node
	var row: Dictionary = {}
	var bar: UiKit.Bar
	var lv_l: Label
	var gain_l: Label
	var lvup_l: Label
	var extra: Label
	var p := 0.0
	var shown_level := 0

	func build() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		var m: Dictionary = row["member"]
		var mid := str(m.get("id", ""))
		var fr: PanelContainer = hud.face_rect(BattleHud.face(mid, false, 32), 32, Db.char_color(mid), Art.has_hd_portrait(mid))
		fr.position = Vector2(0, 0)
		add_child(fr)
		var nm := UiKit.label(Db.char_name(mid), UiKit.FONT_SIZE, UiKit.TEXT)
		nm.position = Vector2(40, 0)
		add_child(nm)
		shown_level = int(row["start_level"])
		lv_l = UiKit.label("", UiKit.FONT_SIZE, UiKit.GOLD)
		lv_l.position = Vector2(160, 0)
		add_child(lv_l)
		var gtx := "+%d %s" % [int(row["gain"]), BattleText.tx("exp")]
		if int(row.get("ap", 0)) > 0:
			gtx += "  +%d %s" % [int(row["ap"]), I18n.t("prog_ap")]
		gain_l = UiKit.label(gtx, UiKit.FONT_SIZE, UiKit.XP)
		gain_l.position = Vector2(236, 0)
		gain_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		gain_l.size = Vector2(192, 16)
		add_child(gain_l)
		bar = UiKit.bar("xp", 0, 1, 388, 5)
		bar.position = Vector2(40, 20)
		add_child(bar)
		lvup_l = UiKit.label(BattleText.tx("level_up"), UiKit.FONT_SIZE, Color("#7bff9a"), true)
		lvup_l.position = Vector2(220, 0)
		lvup_l.visible = false
		add_child(lvup_l)
		var ev: Array = row["events"]
		if not ev.is_empty():
			var sp := 0
			var sk := 0
			var news := []
			for e in ev:
				sp += int(e.get("gained_stat_points", 0))
				sk += int(e.get("gained_skill_points", 0))
				for s in e.get("new_skills", []):
					news.append(Db.skill_name(str(s)))
			var txt := I18n.t("prog_points_gain", {"a": sp})
			if not news.is_empty():
				txt += "\n" + BattleText.tx("new_skill", {"name": ", ".join(news)})
			extra = UiKit.label(txt, UiKit.FONT_SIZE, Color("#b8f0ff"))
			extra.clip_text = true
			extra.size = Vector2(388, 34 if not news.is_empty() else 16)
			extra.position = Vector2(40, 28)
			extra.modulate.a = 0.0
			add_child(extra)
		_apply_p(0.0)

	func _apply_p(f: float) -> void:
		p = f
		var lvl := int(row["start_level"])
		var xp := float(row["start_xp"]) + float(row["gain"]) * f
		var guard := 0
		while lvl < int(row["end_level"]) and xp >= float(Stats.xp_to_next(lvl)) and guard < 99:
			xp -= float(Stats.xp_to_next(lvl))
			lvl += 1
			guard += 1
		if lvl >= int(row["end_level"]):
			var m: Dictionary = row["member"]
			if f >= 1.0:
				xp = float(m.get("xp", 0))
		lv_l.text = "%s %d" % [I18n.t("ui_lv_short"), lvl]
		bar.set_values(xp, float(Stats.xp_to_next(lvl)))
		if lvl > shown_level:
			shown_level = lvl
			_level_up()

	func _level_up() -> void:
		Sfx.play("levelup")
		lvup_l.visible = true
		lvup_l.pivot_offset = Vector2(60, 8)
		var tw := create_tween()
		tw.tween_property(lvup_l, "scale", Vector2.ONE, 0.25).from(Vector2(1.5, 1.5))
		lv_l.modulate = Color(2, 2, 1)
		var tw2 := create_tween()
		tw2.tween_property(lv_l, "modulate", Color.WHITE, 0.5)
		if extra:
			var tw3 := create_tween()
			tw3.tween_property(extra, "modulate:a", 1.0, 0.3)
		var b = hud.battle
		for a in b.allies + b.benched:
			if a.get("member") == row["member"]:
				var v: BattleUnit = b.view(a)
				if v and v.visible:
					BattleFx.beam(b.fx_root, v.feet() + Vector2(v.cx(), 0), BattleFx.colors("buff"), 20, 140, 0.7)
					BattleFx.burst(b.fx_root, v.center(), "buff", 20)

	func animate() -> void:
		var tw := create_tween()
		tw.tween_method(_apply_p, 0.0, 1.0, 1.1).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)


class BossBar extends Control:
	var hud: Node
	var _font: Font

	static func fit(f: Font, text: String, room: float) -> String:
		var t := text
		while t.length() > 1 and f.get_string_size(t + "…", HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x > room:
			t = t.substr(0, t.length() - 1)
		return t.strip_edges() + "…"

	static func telegraph_y() -> float:
		return 70.0

	func _process(_d: float) -> void:
		queue_redraw()

	func _draw() -> void:
		if hud == null or hud.battle == null or not hud.battle.started or hud.victory_open:
			return
		var bosses: Array = []
		for e in hud.battle.enemies:
			if e.get("boss", false) and e.get("alive", false):
				bosses.append(e)
		if bosses.is_empty():
			return
		if _font == null:
			_font = UiKit.font()
		var w := 300.0
		for e in bosses:
			var nn := str(e.get("name", ""))
			var need := _font.get_string_size(nn, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x + 110.0
			w = clampf(need, w, 400.0)
		var y := 36.0
		for e in bosses:
			var v: BattleUnit = hud.battle.view(e)
			if v == null or v.gone:
				continue
			var x := 640.0 - 12.0 - w
			draw_rect(Rect2(x - 4, y - 2, w + 8, 26), Color(0.04, 0.03, 0.09, 0.85))
			draw_rect(Rect2(x - 4, y - 2, w + 8, 26), UiKit.GOLD_DIM, false, 1.0)
			var nm := str(e.get("name", ""))
			var st: Dictionary = e.get("stats", {})
			var hp_txt := "%d/%d" % [int(e.get("hp", 0)), int(st.get("hp", 1))]
			var hp_w := _font.get_string_size(hp_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x
			var nm_w := _font.get_string_size(nm, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x
			var room := w - hp_w - 10.0
			if nm_w > room:
				nm = BossBar.fit(_font, nm, room)
			draw_string_outline(_font, Vector2(x, y + 12), nm, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE, 2, UiKit.OUTLINE)
			draw_string(_font, Vector2(x, y + 12), nm, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE, Color("#ffcf6b"))
			draw_string(_font, Vector2(x, y + 12), hp_txt, HORIZONTAL_ALIGNMENT_RIGHT, w, UiKit.FONT_SIZE, UiKit.TEXT_DIM)
			var by := y + 16.0
			draw_rect(Rect2(x - 1, by - 1, w + 2, 7), Color(0.02, 0.02, 0.05))
			draw_rect(Rect2(x, by, w, 5), UiKit.HP_BACK)
			if v.bar_ghost > v.bar_shown:
				draw_rect(Rect2(x, by, floorf(w * v.bar_ghost), 5), Color(1, 1, 1, 0.7))
			var fill := floorf(w * v.bar_shown)
			if fill > 0:
				var col := Color("#e8484f") if v.bar_shown > 0.3 else Color("#ff8a3a")
				draw_rect(Rect2(x, by, fill, 5), col)
				draw_rect(Rect2(x, by, fill, 1), col.lightened(0.4))
			for k in range(1, 4):
				draw_rect(Rect2(x + floorf(w * k / 4.0), by, 1, 5), Color(0, 0, 0, 0.35))
			if str(e.get("ult_id", "")) != "":
				var ff := clampf(float(e.get("fulgor", 0)) / float(Combat.FULGOR_MAX), 0.0, 1.0)
				var fcol := Color("#ffa82a")
				if ff >= 1.0:
					fcol = Color("#ffd23a").lerp(Color.WHITE, 0.25 + 0.25 * sin(Time.get_ticks_msec() * 0.008))
				draw_rect(Rect2(x, by + 6, w, 2), Color(0.22, 0.15, 0.05))
				draw_rect(Rect2(x, by + 6, floorf(w * ff), 2), fcol)
			y += 30.0
