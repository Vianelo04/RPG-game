class_name BattleHud
extends Control

signal action_chosen(act: Dictionary)
signal victory_closed
signal confirm_done(res: String)

const CMDS := ["attack", "skills", "items", "guard", "swap", "flee", "fulgor"]
const CMD_ICONS := {"attack": "attack", "skills": "skills", "items": "bag", "guard": "guard", "swap": "swap", "flee": "flee", "fulgor": "star"}
const CMD_KEYS := {"attack": "battle_attack", "skills": "battle_skills", "items": "battle_items", "guard": "battle_guard", "swap": "battle_swap", "flee": "battle_flee", "fulgor": "b2_cmd_fulgor"}
const HUD_Y := 272.0
const HUD_H := 84.0
const CMD_W := 232.0
const FACE_HD := Rect2i(52, 16, 152, 152)
const FACE_PX := Rect2i(20, 14, 56, 56)

static var _faces: Dictionary = {}

var battle: Node
var root_cards: Control
var cmd_panel: PanelContainer
var sub_panel: PanelContainer
var info_panel: PanelContainer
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
var victory_root: Control
var victory_open := false
var _victory_ready := false
var _line_wait := false
var _banner_id := 0
var can_back := false
var confirm_panel: PanelContainer
var combo_panel: PanelContainer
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
	cmd_panel = UiKit.panel_at(Rect2(4, HUD_Y, CMD_W, HUD_H))
	add_child(cmd_panel)
	combo_panel = UiKit.panel_at(Rect2(4, HUD_Y - 24, CMD_W, 20), 0.94)
	combo_panel.visible = false
	add_child(combo_panel)
	root_cards = Control.new()
	root_cards.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root_cards)
	bonus_chip = UiKit.panel(Vector2.ZERO, 0.92)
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
		var sf := Art.battler(id)
		if sf.has_animation("idle") and sf.get_frame_count("idle") > 0:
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
	var area := 640.0 - 4.0 - CMD_W - 4.0 - 4.0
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
	var lab := UiKit.label(title, UiKit.FONT_SIZE, UiKit.GOLD_DIM)
	var tw := maxf(48.0, lab.get_minimum_size().x + 10.0)
	var w := tw + 26.0 + maxf(0.0, float(n - 1)) * 22.0
	var x := floorf((640.0 - w) * 0.5)
	var bg := UiKit.panel_at(Rect2(x, 2, w, 30), 0.88)
	timeline.add_child(bg)
	lab.position = Vector2(x + 6, 9)
	timeline.add_child(lab)
	var xx := x + tw
	for i in n:
		var en: Dictionary = entries[i]
		var u: Dictionary = en["u"]
		var big: bool = en["cur"]
		var s := 24 if big else 18
		var col: Color = Color("#5aa0ff") if u["side"] == "ally" else Color("#ff5a5a")
		if en["charged"]:
			col = Color("#ff9a3a")
		if big:
			col = UiKit.GOLD
		var fr := face_rect(face_of(u, s), s, col, u["side"] == "ally")
		fr.position = Vector2(xx, 5 if big else 8)
		if battle.phase == "command" and u["side"] == "ally" and battle.command_choices.has(int(u["uid"])) and not big:
			fr.modulate = Color(0.6, 0.6, 0.7)
		timeline.add_child(fr)
		var pri: float = en["pri"]
		if battle.phase == "resolve" and absf(pri) > 0.01:
			var pl := UiKit.label(("+%d" % int(ceilf(pri))) if pri > 0.0 else str(int(pri)), UiKit.FONT_SIZE, Color("#8affa0") if pri > 0.0 else Color("#ff9a6a"), true)
			pl.add_theme_font_size_override("font_size", 8)
			pl.position = Vector2(xx + s - 10, 22 if big else 22)
			timeline.add_child(pl)
		xx += (s + 2 + (6 if big else 2))


func banner(text: String, col: Color = Color("#ffe9a8"), life: float = 1.2, who: Dictionary = {}, icon_name: String = "") -> void:
	_banner_id += 1
	UiKit.clear(banner_box)
	if text == "":
		return
	var p := UiKit.panel(Vector2.ZERO, 0.9)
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
	var tw := p.create_tween()
	tw.tween_property(p, "modulate:a", 1.0, 0.1)
	tw.parallel().tween_property(p, "position:y", by, 0.1).from(by - 6.0)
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
			return not swap_ids().is_empty() and not Party.is_guest(str(actor.get("member_id", "")))
		"flee":
			return battle.can_flee
		"fulgor":
			return not fulgor_rows().is_empty()
	return true


func _draw_cmd() -> void:
	UiKit.clear(cmd_panel)
	var has_fulgor: bool = state != "closed" and state != "confirm" and not actor.is_empty() and _cmd_enabled("fulgor")
	var extra := 20.0 if has_fulgor else 0.0
	cmd_panel.position = Vector2(4, HUD_Y - extra)
	cmd_panel.size = Vector2(CMD_W, HUD_H + extra)
	cmd_panel.custom_minimum_size = Vector2(CMD_W, HUD_H + extra)
	var v := UiKit.vbox(2)
	cmd_panel.add_child(v)
	var cur: Dictionary = actor if state != "closed" and state != "confirm" else battle.current
	if state == "confirm":
		var hc := UiKit.label(I18n.t("b2_confirm_title"), UiKit.FONT_SIZE, UiKit.GOLD)
		v.add_child(hc)
		v.add_child(UiKit.separator())
		v.add_child(UiKit.label(I18n.t("b2_confirm_hint"), UiKit.FONT_SIZE, UiKit.GOLD_DIM))
		return
	if cur.is_empty():
		if battle.phase == "resolve" or battle.phase == "command":
			v.add_child(UiKit.label(I18n.t("b2_round", {"n": battle.round_n}), UiKit.FONT_SIZE, UiKit.GOLD_DIM))
		else:
			v.add_child(UiKit.label("", UiKit.FONT_SIZE))
		if state == "closed":
			_draw_log(v)
		return
	var head := UiKit.hbox(4)
	head.add_child(UiKit.label(BattleText.tx("turn_of", {"name": cur.get("name", "")}), UiKit.FONT_SIZE, UiKit.GOLD if cur.get("side") == "ally" else Color("#ff8a8a")))
	if state != "closed" and can_back:
		var bl := UiKit.label(I18n.t("b2_cmd_hint_back"), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
		bl.add_theme_font_size_override("font_size", 8)
		head.add_child(bl)
	v.add_child(head)
	v.add_child(UiKit.separator())
	if state == "closed":
		_draw_log(v)
		return
	if has_fulgor:
		var fsel: bool = state == "command" and cmd_index == 6
		var frow := UiKit.list_row(fsel)
		frow.custom_minimum_size = Vector2(CMD_W - 12, 18)
		var fh := UiKit.hbox(4)
		fh.add_child(UiKit.icon_rect("star", 16))
		var rows := fulgor_rows()
		var names := []
		for r in rows:
			names.append(str(r["info"].get("name", "")))
		var fl := UiKit.label("%s: %s" % [I18n.t("b2_cmd_fulgor"), ", ".join(names)], UiKit.FONT_SIZE, UiKit.GOLD if fsel else Color("#ffd86a"))
		fl.clip_text = true
		fl.custom_minimum_size = Vector2(CMD_W - 40, 0)
		fh.add_child(fl)
		frow.add_child(fh)
		v.add_child(frow)
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 2)
	grid.add_theme_constant_override("v_separation", 1)
	v.add_child(grid)
	var order := [0, 3, 1, 4, 2, 5]
	for k in order:
		var c: String = CMDS[k]
		var en := _cmd_enabled(c)
		var sel: bool = state == "command" and cmd_index == k
		var row := UiKit.list_row(sel)
		row.custom_minimum_size = Vector2(118 if k < 3 else 94, 18)
		var h := UiKit.hbox(4)
		var ic := UiKit.icon_rect(CMD_ICONS[c], 16)
		ic.modulate = Color.WHITE if en else Color(1, 1, 1, 0.4)
		h.add_child(ic)
		h.add_child(UiKit.label(I18n.t(CMD_KEYS[c]), UiKit.FONT_SIZE, (UiKit.GOLD if sel else UiKit.TEXT) if en else UiKit.TEXT_DISABLED))
		row.add_child(h)
		grid.add_child(row)


func _draw_combos() -> void:
	if combo_panel == null:
		return
	UiKit.clear(combo_panel)
	var show: bool = state in ["command", "fulgor"] and not victory_open
	var list: Array = Combat.combos_available(battle.allies, battle.reserved_fulgor) if show else []
	if list.is_empty():
		combo_panel.visible = false
		return
	var v := UiKit.vbox(0)
	combo_panel.add_child(v)
	var cw := 380.0
	for c in list:
		var h := UiKit.hbox(4)
		h.add_child(UiKit.icon_rect("star", 16))
		var l := UiKit.label("%s: %s" % [I18n.t("b2_combo"), I18n.tr_obj(c["def"].get("name", c["id"]))], UiKit.FONT_SIZE, UiKit.GOLD)
		l.clip_text = true
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(l)
		for cu in c["units"]:
			var cid := str(cu.get("member_id", ""))
			h.add_child(face_rect(face(cid, false, 16), 16, Db.char_color(cid)))
		var nl := UiKit.label(Combat.combo_names(c["def"]), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
		h.add_child(nl)
		l.custom_minimum_size = Vector2(maxf(60.0, cw - 44.0 - 20.0 * float((c["units"] as Array).size()) - nl.get_minimum_size().x), 0)
		h.custom_minimum_size = Vector2(cw - 12, 0)
		v.add_child(h)
	var hh := 4 + 18 * list.size()
	var top := cmd_panel.position.y - hh - 2
	combo_panel.position = Vector2(4, top)
	combo_panel.size = Vector2(cw, hh)
	combo_panel.custom_minimum_size = Vector2(cw, hh)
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


func _draw_log(v: VBoxContainer) -> void:
	var lines: Array = battle.log_lines
	var n := lines.size()
	var rows: Array = []
	var i := n - 1
	while i >= 0 and rows.size() < 3:
		var wl: PackedStringArray = preload("res://scenes/menu/MenuKit.gd").wrap_text(str(lines[i]), CMD_W - 16)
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
	for r in rows:
		var ll := UiKit.label(str(r[0]), UiKit.FONT_SIZE, UiKit.TEXT if r[1] else UiKit.TEXT_DIM)
		ll.clip_text = true
		ll.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		ll.custom_minimum_size = Vector2(CMD_W - 16, 0)
		v.add_child(ll)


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
		"flee":
			return I18n.t("b2_act_flee")
		"stunned":
			return BattleText.tx("stun")
	return I18n.t("b2_act_none")


func _draw_confirm() -> void:
	_close_confirm()
	var n := confirm_members.size()
	var cw := CMD_W + 64.0
	var title_txt := I18n.t("b2_confirm_title")
	var two := UiKit.font().get_string_size(title_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, UiKit.FONT_SIZE).x > cw - 40.0
	var h_all := 30.0 + 20.0 * n + 20.0 + (18.0 if two else 0.0)
	confirm_panel = UiKit.panel_at(Rect2(4, 356.0 - h_all, cw, h_all), 0.98)
	add_child(confirm_panel)
	var v := UiKit.vbox(2)
	confirm_panel.add_child(v)
	var tb := UiKit.title_bar(I18n.t("b2_confirm_title"), "skills")
	var tl := tb.get_child(tb.get_child_count() - 1) as Label
	tl.custom_minimum_size = Vector2(cw - 40.0, 0)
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
		var dl := UiKit.label(describe_choice(u, confirm_choices.get(int(u["uid"]), {})), UiKit.FONT_SIZE, UiKit.GOLD)
		dl.clip_text = true
		dl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		dl.custom_minimum_size = Vector2(cw - 120.0, 0)
		dl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(dl)
		v.add_child(h)
	v.add_child(UiKit.label(I18n.t("b2_confirm_hint"), UiKit.FONT_SIZE, UiKit.GOLD_DIM))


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
		for id in swap_ids():
			list_rows.append({"kind": "swap", "id": id, "enabled": true})
	elif kind == "fulgor":
		list_rows = fulgor_rows()
	_draw_list()


func _draw_list() -> void:
	_close_sub()
	sub_panel = UiKit.panel_at(Rect2(4, 104, 320, 164), 0.97)
	add_child(sub_panel)
	var v := UiKit.vbox(2)
	sub_panel.add_child(v)
	var title_key := {"skills": "battle_choose_skill", "items": "battle_choose_item", "swap": "battle_choose_swap", "fulgor": "b2_choose_fulgor"}
	var icon_key := {"skills": "skills", "items": "bag", "swap": "swap", "fulgor": "star"}
	var tb := UiKit.title_bar(I18n.t(title_key.get(state, "")), icon_key.get(state, ""))
	v.add_child(tb)
	if list_rows.size() > 5:
		var fill := Control.new()
		fill.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tb.add_child(fill)
		tb.add_child(UiKit.label("%d/%d" % [list_index + 1, list_rows.size()], UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	v.add_child(UiKit.separator())
	if list_rows.is_empty():
		var empty_key := {"skills": "battle_no_skills", "items": "battle_no_items", "swap": "battle_no_reserve", "fulgor": "b2_act_none"}
		v.add_child(UiKit.label(I18n.t(empty_key.get(state, "")), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		return
	var vis := 5
	var start := clampi(list_index - 2, 0, maxi(0, list_rows.size() - vis))
	var lst := UiKit.vbox(0)
	lst.custom_minimum_size = Vector2(0, vis * 18)
	v.add_child(lst)
	for i in range(start, mini(list_rows.size(), start + vis)):
		lst.add_child(_list_row(list_rows[i], i == list_index))
	v.add_child(UiKit.separator())
	var cur: Dictionary = list_rows[list_index]
	var desc := ""
	match str(cur["kind"]):
		"skill", "ultimate":
			var info: Dictionary = cur["info"]
			desc = "[color=#98a0b8]%s · %s[/color]  %s" % [I18n.t("skill_type_" + str(info["type"])), I18n.t("target_" + str(info["target"])), str(info["desc"])]
		"combo":
			var cinfo: Dictionary = cur["info"]
			desc = "[color=#ffd86a]%s[/color]  [color=#98a0b8]%s[/color]  %s" % [Combat.combo_names(cur["def"]), I18n.t("target_" + str(cinfo["target"])), str(cinfo["desc"])]
		"item":
			var it: Dictionary = cur["item"]
			desc = I18n.tr_obj(it.get("desc", ""))
		"swap":
			var m := Party.member(str(cur["id"]))
			var s := Stats.get_stats(m)
			var role := Combat.role_of(str(m.get("classId", "")))
			desc = "[color=#d8b25a]%s[/color]\n[color=#e0484e]HP[/color] %d/%d   [color=#4a8cf0]MP[/color] %d/%d   [color=#4ccf6a]SP[/color] %d/%d" % [I18n.t("role_" + role) if I18n.has("role_" + role) else role, int(m.get("hp", 0)), int(s["hp"]), int(m.get("mp", 0)), int(s["mp"]), int(m.get("sp", 0)), int(s["sp"])]
	var rd := UiKit.rich(desc)
	rd.custom_minimum_size = Vector2(304, 0)
	v.add_child(rd)


func _list_row(r: Dictionary, sel: bool) -> PanelContainer:
	var en: bool = r["enabled"]
	var row := UiKit.list_row(sel)
	row.custom_minimum_size = Vector2(0, 18)
	var h := UiKit.hbox(4)
	row.add_child(h)
	match str(r["kind"]):
		"ultimate", "combo":
			var finfo: Dictionary = r["info"]
			h.add_child(UiKit.icon_rect("star", 16))
			var fnm := UiKit.label("%s: %s" % [I18n.t("b2_ultimate") if r["kind"] == "ultimate" else I18n.t("b2_combo"), str(finfo["name"])], UiKit.FONT_SIZE, UiKit.GOLD if sel else Color("#ffd86a"))
			fnm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			fnm.clip_text = true
			h.add_child(fnm)
			if r["kind"] == "combo":
				for cu in r["units"]:
					var cid := str(cu.get("member_id", ""))
					h.add_child(face_rect(face(cid, false, 16), 16, Db.char_color(cid)))
		"skill":
			var info: Dictionary = r["info"]
			var el: String = battle.elem_of(info)
			var ic := "attack"
			if info["type"] == "heal":
				ic = "heart"
			elif info["type"] == "buff":
				ic = "buff"
			elif info["type"] == "debuff":
				ic = "debuff"
			elif el != "none":
				ic = el
			elif str(info.get("anim", "")) in ["arrow", "rain"]:
				ic = "bow"
			h.add_child(UiKit.icon_rect(ic, 16))
			var nm := UiKit.label(str(info["name"]), UiKit.FONT_SIZE, (UiKit.GOLD if sel else UiKit.TEXT) if en else UiKit.TEXT_DISABLED)
			nm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			nm.clip_text = true
			h.add_child(nm)
			if ["allEnemies", "allAllies"].has(str(info["target"])):
				h.add_child(UiKit.icon_rect("party", 16))
			var mp := int(info["cost"]["mp"])
			var sp := int(info["cost"]["sp"])
			var cost := UiKit.label(BattleText.tx("free") if mp == 0 and sp == 0 else ("%d MP" % mp if mp > 0 else "%d SP" % sp), UiKit.FONT_SIZE, UiKit.TEXT_DIM if (mp == 0 and sp == 0) else (UiKit.MP if mp > 0 else UiKit.SP))
			if not en:
				cost.add_theme_color_override("font_color", UiKit.BAD)
			cost.custom_minimum_size = Vector2(56, 0)
			cost.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			h.add_child(cost)
		"item":
			var it: Dictionary = r["item"]
			h.add_child(UiKit.icon_rect(str(it.get("icon", "potion")), 16))
			var nm2 := UiKit.label(Db.item_name(str(r["id"])), UiKit.FONT_SIZE, UiKit.GOLD if sel else Db.tier_color(str(it.get("tier", "common"))))
			nm2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			nm2.clip_text = true
			h.add_child(nm2)
			var eff: Dictionary = it.get("effect", {}) if it.get("effect") is Dictionary else {}
			if eff.has("bonus"):
				h.add_child(UiKit.icon_rect("coin", 16))
			h.add_child(UiKit.label("x%d" % int(r["count"]), UiKit.FONT_SIZE, UiKit.TEXT_DIM))
		"swap":
			var id := str(r["id"])
			h.add_child(face_rect(face(id, false, 16), 16, Db.char_color(id)))
			var nm3 := UiKit.label(Db.char_name(id), UiKit.FONT_SIZE, UiKit.GOLD if sel else UiKit.TEXT)
			nm3.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			h.add_child(nm3)
			var m := Party.member(id)
			h.add_child(UiKit.label("%s %d" % [I18n.t("ui_lv_short"), int(m.get("level", 1))], UiKit.FONT_SIZE, UiKit.TEXT_DIM))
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
	info_panel = UiKit.panel_at(Rect2(4, 34, 216, 0), 0.94)
	add_child(info_panel)
	var v := UiKit.vbox(2)
	info_panel.add_child(v)
	var head := UiKit.hbox(6)
	v.add_child(head)
	var ally: bool = u["side"] == "ally"
	head.add_child(face_rect(face_of(u, 32), 32, Db.char_color(str(u.get("member_id", ""))) if ally else Color("#ff5a5a"), ally))
	var col := UiKit.vbox(0)
	head.add_child(col)
	var nm := UiKit.label(str(u["name"]), UiKit.FONT_SIZE, UiKit.GOLD if not u.get("boss", false) else Color("#ff8a6a"))
	nm.clip_text = true
	nm.custom_minimum_size = Vector2(160, 0)
	col.add_child(nm)
	var role := Combat.role_of(str(u.get("class_id", "")))
	var rh := UiKit.hbox(4)
	rh.add_child(UiKit.label("%s %d" % [I18n.t("ui_lv_short"), int(u.get("level", 1))], UiKit.FONT_SIZE, UiKit.TEXT_DIM))
	rh.add_child(UiKit.icon_rect(Combat.ROLE_ICONS.get(role, "sword"), 16))
	rh.add_child(UiKit.label(I18n.t("role_" + role) if I18n.has("role_" + role) else role, UiKit.FONT_SIZE, UiKit.TEXT))
	if u.get("boss", false):
		rh.add_child(UiKit.label(BattleText.tx("boss"), UiKit.FONT_SIZE, Color("#ff6a6a")))
	col.add_child(rh)
	var hp := UiKit.stat_bar("hp", int(u["hp"]), int(u["stats"]["hp"]), 200)
	v.add_child(hp)
	if ally:
		var h2 := UiKit.hbox(8)
		h2.add_child(UiKit.stat_bar("mp", int(u["mp"]), int(u["stats"]["mp"]), 96))
		h2.add_child(UiKit.stat_bar("sp", int(u["sp"]), int(u["stats"]["sp"]), 96))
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
	if not Combat.buff_summary(u).is_empty():
		var st := StatusStrip.new()
		st.u = u
		st.custom_minimum_size = Vector2(200, 18)
		v.add_child(st)
	if target_all:
		v.add_child(UiKit.label(I18n.t("battle_all_enemies") if u["side"] == "enemy" else I18n.t("battle_all_allies"), UiKit.FONT_SIZE, UiKit.GOLD))
	v.add_child(UiKit.label(BattleText.tx("hint_target"), UiKit.FONT_SIZE, UiKit.GOLD_DIM))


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
		target_index = posmod(target_index + d, target_list.size())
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
	var sub := UiKit.label(I18n.t("battle_start_boss", {"name": boss["name"]}), UiKit.FONT_SIZE, UiKit.TEXT_DIM)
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
	if pid != "":
		h.add_child(face_rect(face(pid, false, 64), 64, Color("#ff4a5a")))
	else:
		h.add_child(face_rect(face(str(u["id"]), true, 64), 64, Color("#ff4a5a"), false))
	var v := UiKit.vbox(2)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(v)
	v.add_child(UiKit.label(str(u["name"]), UiKit.FONT_SIZE, Color("#ff8a6a")))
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
		if hud and hud.state in ["target", "command", "skills", "items", "swap", "fulgor", "confirm"]:
			queue_redraw()

	func _draw() -> void:
		if hud == null or hud.battle == null:
			return
		var b = hud.battle
		var bob: float = roundf(sin(t * 8.0) * 2.0)
		var off: Vector2 = b.stage.position
		if hud.state == "target":
			var list: Array = hud.target_list if hud.target_all else [hud._cur_target()]
			for u in list:
				if u.is_empty():
					continue
				var v: BattleUnit = b.view(u)
				if v == null:
					continue
				var p: Vector2 = (v.top() + off + Vector2(0, -24 + bob)).round()
				if u["side"] == "enemy":
					p.y -= 18
				_arrow(p, UiKit.GOLD)
				var fp: Vector2 = (v.feet() + off + Vector2(v.cx(), 0)).round()
				draw_set_transform(fp, 0.0, Vector2(1.0, 0.3))
				draw_arc(Vector2.ZERO, maxf(14.0, v.width() * 0.45), 0.0, TAU, 32, Color(UiKit.GOLD.r, UiKit.GOLD.g, UiKit.GOLD.b, 0.8), 3.0, false)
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
	var panel: PanelContainer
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

	func build() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		var w := size.x
		panel = UiKit.panel_at(Rect2(0, 0, w, size.y), 0.95)
		add_child(panel)
		var hd := Art.has_hd_portrait(str(u.get("member_id", "")))
		var mid := str(u.get("member_id", ""))
		face_tr = hud.face_rect(BattleHud.face(mid, false, 32), 32, Db.char_color(mid), hd)
		face_tr.position = Vector2(4, 4)
		add_child(face_tr)
		name_l = UiKit.label(str(u["name"]), UiKit.FONT_SIZE, UiKit.TEXT)
		name_l.position = Vector2(42, 2)
		name_l.size = Vector2(w - 46, 16)
		name_l.clip_text = true
		add_child(name_l)
		status = StatusStrip.new()
		status.u = u
		status.position = Vector2(42, 20)
		status.size = Vector2(w - 46, 16)
		add_child(status)
		var lv := UiKit.label("%s%d" % [I18n.t("ui_lv_short"), int(u.get("level", 1))], UiKit.FONT_SIZE, UiKit.TEXT_DIM)
		lv.position = Vector2(42, 19)
		lv.name = "Lv"
		add_child(lv)
		var hpk := UiKit.label(BattleText.stat_short("hp"), UiKit.FONT_SIZE, UiKit.HP)
		hpk.position = Vector2(4, 38)
		add_child(hpk)
		hp_l = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT)
		hp_l.position = Vector2(20, 38)
		hp_l.size = Vector2(w - 24, 16)
		hp_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		add_child(hp_l)
		hp_b = UiKit.bar("hp", 1, 1, int(w - 8), 5)
		hp_b.position = Vector2(4, 55)
		add_child(hp_b)
		var half := floorf((w - 12) * 0.5)
		var mpk := UiKit.label(BattleText.stat_short("mp"), UiKit.FONT_SIZE, UiKit.MP)
		mpk.position = Vector2(4, 61)
		add_child(mpk)
		mp_l = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT)
		mp_l.position = Vector2(4, 61)
		mp_l.size = Vector2(half, 16)
		mp_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		add_child(mp_l)
		mp_b = UiKit.bar("mp", 1, 1, int(half), 3)
		mp_b.position = Vector2(4, 78)
		add_child(mp_b)
		var spk := UiKit.label(BattleText.stat_short("sp"), UiKit.FONT_SIZE, UiKit.SP)
		spk.position = Vector2(8 + half, 61)
		add_child(spk)
		sp_l = UiKit.label("", UiKit.FONT_SIZE, UiKit.TEXT)
		sp_l.position = Vector2(8 + half, 61)
		sp_l.size = Vector2(half, 16)
		sp_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		add_child(sp_l)
		sp_b = UiKit.bar("sp", 1, 1, int(half), 3)
		sp_b.position = Vector2(8 + half, 78)
		add_child(sp_b)
		ko_l = UiKit.label(BattleText.tx("ko"), UiKit.FONT_SIZE, Color("#ff6b6b"), true)
		ko_l.position = Vector2(42, 19)
		ko_l.visible = false
		add_child(ko_l)
		var fb := FulgorBar.new()
		fb.u = u
		fb.position = Vector2(42, 36)
		fb.size = Vector2(w - 46, 3)
		add_child(fb)
		refresh(false)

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
		hp_l.add_theme_color_override("font_color", Color("#ff8a5a") if low and u["alive"] else UiKit.TEXT)
		var is_cur: bool = hud.battle.current == u
		var lvn: Label = get_node_or_null("Lv")
		var has_status := not BattleFx.status_entries(u).is_empty()
		var dead: bool = not u["alive"]
		if lvn:
			lvn.visible = not has_status and not dead
		status.visible = not dead
		ko_l.visible = dead
		face_tr.modulate = Color(0.35, 0.32, 0.4, 0.85) if dead else Color.WHITE
		var sb: StyleBoxFlat = UiKit.panel_style(0.95, UiKit.GOLD if is_cur else UiKit.GOLD_DIM, UiKit.NAVY_LIGHT if is_cur else UiKit.NAVY)
		if is_cur:
			sb.set_border_width_all(2)
		panel.add_theme_stylebox_override("panel", sb)
		var target_y := -4.0 if is_cur else 0.0
		if absf(raise - target_y) > 0.1:
			raise = target_y
			var tw := create_tween()
			tw.tween_property(self, "position:y", 272.0 + target_y, 0.12)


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
		draw_rect(Rect2(-1, -1, size.x + 2, size.y + 2), Color(0.02, 0.02, 0.05))
		draw_rect(Rect2(0, 0, size.x, size.y), Color(0.2, 0.16, 0.08))
		var col := Color("#ffb83a")
		if f >= 1.0:
			col = Color("#ffe27a").lerp(Color.WHITE, 0.5 + 0.5 * sin(t * 8.0))
		if f > 0.0:
			draw_rect(Rect2(0, 0, floorf(size.x * f), size.y), col)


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
		gain_l.size = Vector2(192, 16)
		gain_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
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
			extra.position = Vector2(40, 28)
			extra.size = Vector2(388, 34 if not news.is_empty() else 16)
			extra.clip_text = true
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
			y += 30.0
