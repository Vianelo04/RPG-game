class_name ScriptRunner
extends Node

signal finished
signal battle_done(result: String)

const DIALOG_SCENE := "res://scenes/world/Dialog.tscn"
const CINEMATIC_SCENE := "res://scenes/title/Cinematic.tscn"
const NAME_ENTRY_SCENE := "res://scenes/title/NameEntry.tscn"
const SHOP_SCENE := "res://scenes/menu/Shop.tscn"
const PAUSE_CMDS := ["towns", "legend", "wait", "emote", "fade", "move", "warp", "tutorial", "shop", "save", "battle", "cinematic", "name_entry", "title_card", "shake", "heal"]

static var active_count := 0

var world: Node
var dialog: Node
var running := false
var frames: Array = []
var _queue: Array = []
var _crowd_pending := false


static func resolve(script: Variant) -> Array:
	if script is Array:
		return script
	if script is String or script is StringName:
		return Db.script_cmds(str(script))
	if script is Dictionary:
		return [script]
	return []


static func eval_cond(c: Variant) -> bool:
	if c == null:
		return true
	if c is Array:
		for x in c:
			if not eval_cond(x):
				return false
		return true
	if not c is Dictionary:
		return true
	if c.has("flag"):
		var v = Game.get_flag(str(c["flag"]))
		var want = c.get("is", true)
		if want is bool:
			return Flags.truthy(v) == want
		return v == want
	if c.has("quest"):
		var st := Quests.status(str(c["quest"]))
		if c.has("step"):
			return st == "active" and int((Quests.store().get(str(c["quest"]), {}) as Dictionary).get("step", 0)) >= int(c["step"])
		var ws := str(c.get("status", "started"))
		if ws == "started":
			return st != ""
		if ws == "none":
			return st == ""
		return st == ws
	if c.has("item"):
		return Inventory.count(str(c["item"])) >= int(c.get("count", 1))
	if c.has("gold"):
		return Game.gold() >= int(c["gold"])
	if c.has("fame"):
		return Game.fame() >= int(c["fame"])
	if c.has("party"):
		return (Game.state.get("party", []) as Array).has(c["party"])
	if c.has("roster"):
		return (Game.state.get("roster", []) as Array).has(c["roster"])
	if c.has("not"):
		return not eval_cond(c["not"])
	if c.has("all"):
		return eval_cond(c["all"])
	if c.has("any"):
		for x in c["any"]:
			if eval_cond(x):
				return true
		return false
	if c.has("period"):
		return Towns.period_is(c["period"])
	if c.has("stage"):
		return Towns.stage() == str(c["stage"])
	if c.has("legend"):
		return Legend.owned()
	if c.has("ash"):
		return Towns.ash_given() >= int(c["ash"])
	return true


static func is_busy() -> bool:
	return active_count > 0


func run(script: Variant) -> void:
	var cmds := resolve(script)
	if cmds.is_empty():
		return
	if running:
		_queue.append(cmds)
		return
	running = true
	active_count += 1
	frames = [{"cmds": cmds, "i": 0}]
	while true:
		while not frames.is_empty():
			var f: Dictionary = frames.back()
			var list: Array = f["cmds"]
			if int(f["i"]) >= list.size():
				frames.pop_back()
				continue
			var cmd = list[f["i"]]
			f["i"] = int(f["i"]) + 1
			if cmd is Array:
				_push(cmd)
				continue
			if not cmd is Dictionary:
				continue
			await _exec(cmd, _peek_choice())
			Quests.recheck()
		if _queue.is_empty():
			break
		frames = [{"cmds": _queue.pop_front(), "i": 0}]
	_close_dialog()
	running = false
	active_count = maxi(0, active_count - 1)
	finished.emit()


func _peek_choice() -> bool:
	if frames.is_empty():
		return false
	var f: Dictionary = frames.back()
	var list: Array = f["cmds"]
	var i := int(f["i"])
	return i < list.size() and list[i] is Dictionary and list[i].has("choice")


func _push(list: Variant) -> void:
	var l := resolve(list)
	if not l.is_empty():
		frames.append({"cmds": l, "i": 0})


func _goto(label: String) -> void:
	for fi in range(frames.size() - 1, -1, -1):
		var cmds: Array = frames[fi]["cmds"]
		for i in cmds.size():
			if cmds[i] is Dictionary and str(cmds[i].get("label", "")) == label:
				frames.resize(fi + 1)
				frames[fi]["i"] = i + 1
				return


func _ensure_dialog() -> Node:
	if dialog == null or not is_instance_valid(dialog) or dialog.is_queued_for_deletion():
		dialog = Game.push_overlay(DIALOG_SCENE)
	return dialog


func _close_dialog() -> void:
	if dialog != null and is_instance_valid(dialog):
		var d := dialog
		dialog = null
		if d.has_method("close"):
			await d.close()
		if is_instance_valid(d):
			Game.pop_overlay(d)


func _hide_box() -> void:
	if dialog != null and is_instance_valid(dialog):
		dialog.hide_box()


func _w() -> Node:
	return world if world != null and is_instance_valid(world) else null


func _wait(t: float) -> void:
	if t <= 0.0 or not is_inside_tree():
		return
	await get_tree().create_timer(t, false).timeout


func _text(v: Variant) -> String:
	return I18n.tr_obj(v, {"gold": Game.gold()})


func _exec(cmd: Dictionary, before_choice: bool) -> void:
	for k in PAUSE_CMDS:
		if cmd.has(k):
			_hide_box()
			break
	if cmd.has("say") or (cmd.has("text") and not cmd.has("narrate") and not cmd.has("choice") and not cmd.has("sign")):
		var d := _ensure_dialog()
		var who := str(cmd.get("say", "")) if cmd.get("say") != null else ""
		if who == "hero" or who == "player":
			who = str(Game.state.get("hero", "aren"))
		await d.say(who, str(cmd.get("expr", "neutral")), _text(cmd.get("text", "")), str(cmd.get("side", "")), not before_choice)
		if _crowd_pending and not before_choice:
			_crowd_pending = false
			d.hide_crowd()
		return
	if cmd.has("choice"):
		var opts := []
		for o in cmd["choice"]:
			if o is Dictionary and eval_cond(o.get("cond")):
				opts.append(o)
		if opts.is_empty():
			return
		var labels := []
		for o in opts:
			labels.append(_text(o.get("text", "")))
		var d := _ensure_dialog()
		var idx: int = await d.choose(labels)
		if _crowd_pending:
			_crowd_pending = false
			d.hide_crowd()
		var pick: Dictionary = opts[clampi(idx, 0, opts.size() - 1)]
		if pick.has("goto"):
			_goto(str(pick["goto"]))
		elif pick.has("then"):
			_push(pick["then"])
		elif pick.has("script"):
			_push(pick["script"])
		return
	if cmd.has("guideHint"):
		var qid := Quests.tracked()
		var htxt := WorldInfo.hint_text(qid) if qid != "" else I18n.t("guide_hint_nothing")
		var gd := _ensure_dialog()
		await gd.say(str(cmd["guideHint"]), "happy", htxt, "", not before_choice)
		if world and world.has_method("refresh_state"):
			world.refresh_state()
		return
	if cmd.has("narrate"):
		var d := _ensure_dialog()
		await d.narrate(_text(cmd["narrate"]))
		if _crowd_pending:
			_crowd_pending = false
			d.hide_crowd()
		return
	if cmd.has("label"):
		return
	if cmd.has("goto"):
		_goto(str(cmd["goto"]))
		return
	if cmd.has("if"):
		if eval_cond(cmd["if"]):
			_push(cmd.get("then", []))
		else:
			_push(cmd.get("else", []))
		return
	if cmd.has("end"):
		frames.clear()
		return
	if cmd.has("script") and cmd.size() == 1:
		_push(cmd["script"])
		return
	if cmd.has("title_card"):
		var tc = cmd["title_card"]
		var d := _ensure_dialog()
		await d.title_card(_text(tc.get("text", "") if tc is Dictionary else tc), float(tc.get("hold", 2.0)) if tc is Dictionary else 2.0)
		return
	if cmd.has("crowd"):
		var c = cmd["crowd"]
		var d := _ensure_dialog()
		d.show_crowd(c.get("chars", []) if c is Dictionary else c, str(c.get("expr", "happy")) if c is Dictionary else "happy")
		_crowd_pending = true
		return
	if cmd.has("fame"):
		var n := int(cmd["fame"])
		Game.add_fame(n)
		if n > 0:
			Sfx.play("buff")
			Toast.push(I18n.t("fame_up", {"n": n}), UiKit.GOLD, "star")
		return
	if cmd.has("flag"):
		var key := str(cmd["flag"])
		Game.set_flag(key, cmd.get("value", true))
		Quests.notify({"type": "flag", "flag": key})
		_refresh_world()
		return
	if cmd.has("give"):
		var g: Dictionary = cmd["give"]
		var n := int(g.get("count", 1))
		var id := str(g.get("item", ""))
		Inventory.add(id, n)
		if not cmd.get("silent", false):
			Sfx.play("open")
			Toast.push(I18n.t("got_item", {"item": Db.item_name(id), "n": n}), Db.tier_color(str(Db.item(id).get("tier", "common"))), str(Db.item(id).get("icon", "bag")))
		Quests.notify({"type": "collect", "item": id})
		return
	if cmd.has("take"):
		var tk: Dictionary = cmd["take"]
		Inventory.remove(str(tk.get("item", "")), int(tk.get("count", 1)))
		return
	if cmd.has("gold") and not cmd.has("if"):
		var n := int(cmd["gold"])
		Game.add_gold(n)
		if n > 0:
			Sfx.play("coin")
			Toast.push(I18n.t("got_gold", {"n": n}), UiKit.GOLD, "coin")
		return
	if cmd.has("xp"):
		var n := int(cmd["xp"])
		var ups := false
		for m in Party.all_members():
			if not Stats.gain_xp(m, n).is_empty():
				ups = true
		Toast.push(I18n.t("got_xp", {"n": n}), UiKit.XP)
		if ups:
			Sfx.play("levelup")
			if Tutorial.trigger("levelup"):
				await Tutorial.wait_closed()
		return
	if cmd.has("join"):
		var id := str(cmd["join"])
		Party.recruit(id)
		Sfx.play("levelup")
		Toast.push(I18n.t("joined_party", {"name": Db.char_name(id)}), Db.char_color(id), "party")
		if _w():
			_w().rebuild_followers(true)
		if Tutorial.trigger("party_join"):
			await Tutorial.wait_closed()
		return
	if cmd.has("guest"):
		var gid := str(cmd["guest"])
		Party.add_guest(gid)
		Sfx.play("buff")
		Toast.push(I18n.t("guest_joined", {"name": Db.char_name(gid)}), Db.char_color(gid), "party")
		if _w():
			_w().rebuild_followers(true)
		if Tutorial.trigger("party_guest"):
			await Tutorial.wait_closed()
		return
	if cmd.has("unguest"):
		var uid := str(cmd["unguest"])
		if Party.remove_guest(uid):
			Toast.push(I18n.t("guest_left", {"name": Db.char_name(uid)}), UiKit.TEXT_DIM, "party")
			if _w():
				_w().rebuild_followers(false)
		return
	if cmd.has("bondFinish"):
		var bd: Dictionary = Db.bonds.get(str(cmd["bondFinish"]), {})
		if not bd.is_empty():
			Story.finish_bond(bd)
			Sfx.play("buff")
			Toast.push(I18n.t("bond_up", {"name": Db.char_name(str(bd.get("member", "")))}), Db.char_color(str(bd.get("member", ""))), "heart")
			_refresh_world()
		return
	if cmd.has("storyLocks"):
		Story.lock_story_flags()
		return
	if cmd.has("bondTalk"):
		await _bond_talk()
		return
	if cmd.has("leave"):
		var id := str(cmd["leave"])
		Party.leave(id)
		Toast.push(I18n.t("left_party", {"name": Db.char_name(id)}), UiKit.TEXT_DIM, "party")
		if _w():
			_w().rebuild_followers(false)
		return
	if cmd.has("quest"):
		Quests.start(str(cmd["quest"]))
		_refresh_world()
		return
	if cmd.has("questNotify"):
		Quests.notify(cmd["questNotify"] if cmd["questNotify"] is Dictionary else {})
		_refresh_world()
		return
	if cmd.has("journal"):
		var jid := str(cmd["journal"])
		if not Game.state.get("journal") is Array:
			Game.state["journal"] = []
		if not (Game.state["journal"] as Array).has(jid):
			Game.state["journal"].append(jid)
		var j: Dictionary = Db.journal.get(jid, {})
		Sfx.play("buff")
		Toast.push(I18n.t("journal_new", {"title": I18n.tr_obj(j.get("title", jid))}), Color("#c8a8ff"), "journal")
		return
	if cmd.has("unlockFastTravel"):
		if not Game.state.get("fastTravel") is Dictionary:
			Game.state["fastTravel"] = {"unlocked": false, "points": []}
		Game.state["fastTravel"]["unlocked"] = true
		if _w():
			_w().register_waystone(true)
		Sfx.play("levelup")
		Toast.push(I18n.t("fasttravel_unlocked"), Color("#8ff0e0"), "waystone")
		return
	if cmd.has("sfx"):
		Sfx.play(str(cmd["sfx"]))
		return
	if cmd.has("music"):
		var mu = cmd["music"]
		if mu == null or str(mu) == "" or mu is bool:
			Music.stop()
		else:
			Music.play(str(mu))
		return
	if cmd.has("shake"):
		var dur := float(cmd["shake"]) if (cmd["shake"] is float or cmd["shake"] is int) else 0.4
		if _w():
			_w().shake(dur)
		return
	if cmd.has("face"):
		var fc: Dictionary = cmd["face"]
		if _w():
			_w().face_actor(str(fc.get("npc", "hero")), str(fc.get("dir", "down")))
		return
	if cmd.has("npcHide") or cmd.has("npcShow"):
		var hide := cmd.has("npcHide")
		var nid := str(cmd["npcHide"] if hide else cmd["npcShow"])
		Game.set_flag("npcHidden_" + nid, hide)
		if _w():
			_w().set_npc_hidden(nid, hide)
		return
	if cmd.has("heal"):
		Party.heal_all()
		Sfx.play("heal")
		if _w():
			_w().sparkle_hero()
		Toast.push(I18n.t("party_healed"), UiKit.GOOD, "heart")
		return
	if cmd.has("wait"):
		await _wait(float(cmd["wait"]))
		return
	if cmd.has("emote"):
		var e: Dictionary = cmd["emote"]
		var icon := str(e.get("icon", "!"))
		if _w():
			_w().emote(str(e.get("npc", "hero")), icon)
		Sfx.play("encounter" if icon == "!" else "cursor")
		await _wait(float(e.get("wait", 0.75)))
		return
	if cmd.has("fade"):
		var fd := float(cmd["fade"]) if (cmd["fade"] is float or cmd["fade"] is int) else 0.45
		await Game.fade_out(fd * 0.5)
		await _wait(0.1)
		await Game.fade_in(fd * 0.5)
		return
	if cmd.has("move"):
		var mv: Dictionary = cmd["move"]
		if _w():
			if mv.get("async", false):
				_w().move_actor(str(mv.get("npc", "hero")), str(mv.get("path", "")), float(mv.get("speed", 0.0)))
			else:
				await _w().move_actor(str(mv.get("npc", "hero")), str(mv.get("path", "")), float(mv.get("speed", 0.0)))
		return
	if cmd.has("warp"):
		var wp: Dictionary = cmd["warp"]
		if _w():
			await _w().warp_to(str(wp.get("map", "")), int(wp.get("x", -1)), int(wp.get("y", -1)), str(wp.get("dir", "down")), true, wp.get("fade", true) != false)
		else:
			Game.state["map"] = str(wp.get("map", Game.state.get("map", "")))
			Game.state["x"] = int(wp.get("x", 0))
			Game.state["y"] = int(wp.get("y", 0))
			Game.state["dir"] = str(wp.get("dir", "down"))
		return
	if cmd.has("difficulty"):
		Progression.set_difficulty(str(cmd["difficulty"]))
		Toast.push(I18n.t("diff_set", {"name": Progression.diff_name()}), UiKit.GOLD)
		return
	if cmd.has("respec"):
		var rr := Progression.respec_party()
		if rr.get("ok", false):
			Sfx.play("coin")
			Toast.push(I18n.t("respec_done", {"n": int(rr["cost"])}), UiKit.GOOD)
		elif str(rr.get("reason", "")) == "gold":
			Sfx.play("error")
			Toast.push(I18n.t("respec_no_gold", {"n": int(rr["cost"])}), UiKit.BAD)
		else:
			Sfx.play("error")
			Toast.push(I18n.t("respec_nothing"), UiKit.BAD)
		return
	if cmd.has("tutorial"):
		if Tutorial.trigger(str(cmd["tutorial"])):
			await Tutorial.wait_closed()
		return
	if cmd.has("shop"):
		if ResourceLoader.exists(SHOP_SCENE):
			var node := Game.push_overlay(SHOP_SCENE, {"shop_id": str(cmd["shop"]), "shop": str(cmd["shop"])})
			await _wait_node(node)
		return
	if cmd.has("save"):
		await _save_prompt()
		return
	if cmd.has("battle"):
		await _battle(cmd)
		return
	if cmd.has("cinematic"):
		var cname := str(cmd["cinematic"])
		Game.set_flag("cinematic_" + cname, true)
		if ResourceLoader.exists(CINEMATIC_SCENE):
			var node := Game.push_overlay(CINEMATIC_SCENE, {"name": cname, "overlay": true})
			await _wait_node(node)
		return
	if cmd.has("towns"):
		await Towns.run(cmd, self)
		_refresh_world()
		return
	if cmd.has("legend"):
		await Legend.run(cmd, self)
		_refresh_world()
		return
	if cmd.has("postgame"):
		await Postgame.run(cmd, self)
		_refresh_world()
		return
	if cmd.has("name_entry"):
		if ResourceLoader.exists(NAME_ENTRY_SCENE):
			var node := Game.push_overlay(NAME_ENTRY_SCENE, {"from_script": true, "overlay": true})
			await _wait_node(node)
		return


func _bond_talk() -> void:
	var list := Story.available_bonds()
	var d := _ensure_dialog()
	if list.is_empty():
		await d.narrate(I18n.t("bond_none_ready"))
		return
	var labels := []
	for b in list:
		labels.append("%s: %s" % [Db.char_name(str(b.get("member", ""))), I18n.tr_obj(b.get("title", ""))])
	labels.append(I18n.t("bond_later"))
	await d.narrate(I18n.t("bond_prompt"))
	var idx: int = await d.choose(labels)
	if idx < 0 or idx >= list.size():
		return
	var b: Dictionary = list[idx]
	if Tutorial.trigger("bond_talk"):
		await Tutorial.wait_closed()
	_push([{"bondFinish": str(b.get("id", ""))}])
	_push(b.get("script", []))


func _refresh_world() -> void:
	if _w() and _w().has_method("refresh_state"):
		_w().refresh_state()


func _wait_node(node: Node) -> void:
	if node == null:
		return
	var done := [false]
	if node.has_signal("finished"):
		var argc := 0
		for sg in node.get_signal_list():
			if str(sg.get("name", "")) == "finished":
				argc = (sg.get("args", []) as Array).size()
		var cb := func():
			done[0] = true
			if is_instance_valid(node) and not node.is_queued_for_deletion() and node.get_parent() == Game.overlay_layer:
				Game.pop_overlay(node)
		node.connect("finished", cb.unbind(argc) if argc > 0 else cb, CONNECT_ONE_SHOT)
	while is_instance_valid(node) and node.is_inside_tree() and not node.is_queued_for_deletion() and not done[0]:
		await get_tree().process_frame
	await get_tree().process_frame


func _save_prompt() -> void:
	var d := _ensure_dialog()
	await d.say("", "neutral", I18n.t("save_prompt"), "", false)
	var yn: int = await d.choose([I18n.t("ui_yes"), I18n.t("ui_no")])
	if yn != 0:
		return
	var slots := Save.list()
	var labels := []
	for s in slots:
		if s.get("exists", false):
			labels.append("%s  %s" % [I18n.t("save_slot", {"n": s["slot"]}), I18n.t("save_info", {"place": s.get("place", ""), "level": s.get("level", 1), "time": Save.format_playtime(float(s.get("playtime", 0.0)))})])
		else:
			labels.append("%s  %s" % [I18n.t("save_slot", {"n": s["slot"]}), I18n.t("save_empty")])
	labels.append(I18n.t("ui_cancel"))
	await d.say("", "neutral", I18n.t("save_title"), "", false)
	var pick: int = await d.choose(labels)
	if pick < 0 or pick >= slots.size():
		return
	var slot := int(slots[pick]["slot"])
	if Save.save(slot):
		Sfx.play("confirm")
		Toast.push(I18n.t("save_done", {"n": slot}), UiKit.GOOD, "save")
	else:
		Sfx.play("error")
		Toast.push(I18n.t("save_failed"), UiKit.BAD)


func _battle(cmd: Dictionary) -> void:
	var b: Dictionary = cmd["battle"] if cmd["battle"] is Dictionary else {}
	var w := _w()
	if w == null:
		if cmd.get("win") is Array:
			_push(cmd["win"])
		return
	var boss := bool(b.get("boss", false))
	var mod := Sides.battle_mod(b.get("enemies", []))
	for note in mod["notes"]:
		await _ensure_dialog().narrate(str(note))
	_hide_box()
	var result := [""]
	var lose = cmd.get("lose", "gameover")
	var opts := {
		"enemies": mod["enemies"],
		"boss": boss,
		"bg": str(b.get("bg", w.battle_bg())),
		"can_flee": bool(b.get("canFlee", b.get("can_flee", false))),
		"scripted": true,
		"on_win": func(_d): _battle_finish("win"),
		"on_flee": func(_d): _battle_finish("flee"),
	}
	if bool(b.get("finale", false)):
		opts["finale"] = true
	if b.has("music"):
		opts["music"] = b["music"]
	if lose is Array:
		opts["on_lose"] = func(_d): _battle_finish("lose")
	else:
		opts["on_lose"] = "gameover"
	await w.encounter_transition(boss)
	Game.start_battle(opts)
	var res: String = await battle_done
	if w and is_instance_valid(w):
		w.after_battle()
	if res == "win" and cmd.get("win") is Array:
		_push(cmd["win"])
	elif res == "lose" and lose is Array:
		_push(lose)


func _battle_finish(res: String) -> void:
	battle_done.emit.call_deferred(res)
