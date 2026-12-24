extends Node

const SHOTS := "/tmp/bsshots"
const OUT := "/mnt/project-files/prints-r3"

var tree: SceneTree
var battle: Node
var menu_seen := false
var tag := ""


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func save(path: String) -> void:
	var img := get_viewport().get_texture().get_image()
	img.save_png(path)


func run(t: SceneTree) -> void:
	tree = t
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--tag="):
			tag = str(a).substr(6)
	if tag == "old":
		BattleUnit.map_sprites = false
	await tree.process_frame
	DirAccess.make_dir_recursive_absolute(SHOTS)
	DirAccess.make_dir_recursive_absolute(OUT)
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1
	Settings.battle_anim = "full"
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 5)
	Party.recruit("brann", 5)
	Party.recruit("mira", 5)
	Party.set_active(["aren", "brann", "mira"])
	for m in Party.active():
		Stats.heal_full(m)
	for tid in Db.tutorials:
		Tutorial.mark_seen(str(tid))
	_tutorial_watch()
	Game.start_battle({"enemies": ["soldado_rubro", "besteiro_rubro", "soldado_rubro"], "bg": "field", "keep_bg": true, "can_flee": false})
	var n := 0
	while n < 80:
		await sleep(0.1)
		n += 1
		var cs := tree.current_scene
		if cs != null and cs.has_signal("menu_opened") and cs.started:
			break
	battle = tree.current_scene
	if battle == null or not battle.has_signal("menu_opened"):
		printerr("BATTLE_SPRITES no battle")
		tree.quit(1)
		return
	battle.auto_defense = "fail"
	battle.menu_opened.connect(func(_a): menu_seen = true)
	n = 0
	while not menu_seen and n < 100:
		await sleep(0.1)
		n += 1
	await sleep(1.2)
	var pre := "" if tag == "" else tag + "_"
	save("%s/%smenu.png" % [SHOTS, pre])
	if tag == "":
		save("%s/batalha_sprites_mapa.png" % OUT)
	var aren: Dictionary = battle.allies[0]
	var target: Dictionary = battle.enemies[0]
	target["stats"]["hp"] = 9999
	target["hp"] = 9999
	var info := Combat.basic_attack(aren)
	battle.hud.visible = false
	var frames := 0
	for k in 10:
		await sleep(1.0 / 24.0)
		frames += 1
		save("%s/%sseq_%03d.png" % [SHOTS, pre, frames])
	var running := true
	var runner := func():
		await battle._do_skill(aren, {"info": info, "targets": [target]})
		running = false
	runner.call()
	var golpe_saved := false
	while running and frames < 100:
		await sleep(1.0 / 24.0)
		frames += 1
		save("%s/%sseq_%03d.png" % [SHOTS, pre, frames])
		var v: BattleUnit = battle.view(aren)
		if not golpe_saved and v and v.spr.animation == "attack" and v.spr.frame == 3:
			golpe_saved = true
			await sleep(0.04)
			save("%s/%sgolpe.png" % [SHOTS, pre])
			if tag == "":
				save("%s/batalha_sprites_golpe.png" % OUT)
	for k in 8:
		await sleep(1.0 / 24.0)
		frames += 1
		save("%s/%sseq_%03d.png" % [SHOTS, pre, frames])
	var foe: Dictionary = battle.enemies[1]
	var brann: Dictionary = battle.allies[1]
	running = true
	var runner2 := func():
		await battle._do_skill(foe, {"info": Combat.basic_attack(foe), "targets": [brann]})
		running = false
	runner2.call()
	var en := 0
	while running and en < 60:
		await sleep(1.0 / 12.0)
		en += 1
		save("%s/%seseq_%03d.png" % [SHOTS, pre, en])
	var mira: Dictionary = battle.allies[2]
	mira["hp"] = 0
	mira["alive"] = false
	battle.view(mira).die(battle.fx_root)
	battle.view(battle.allies[0]).pose("victory")
	battle.view(battle.allies[1]).pose("guard")
	battle.view(battle.enemies[2]).pose("cast")
	await sleep(0.8)
	save("%s/%sposes.png" % [SHOTS, pre])
	print("BATTLE_SPRITES frames=%d golpe=%s" % [frames, golpe_saved])
	tree.quit(0)


func _tutorial_watch() -> void:
	while true:
		await sleep(0.1)
		if Tutorial.is_open():
			Tutorial.close_now()
