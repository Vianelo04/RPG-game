extends Node

const SHOTS := "/tmp/bsshots"
const CASES := [
	["f1", ["lobo_cinzento"], "field"],
	["f2", ["limo_orvalho", "broto_espinho"], "forest"],
	["f4", ["lobo_cinzento", "lobinho_cinza", "limo_orvalho", "cogumelo_sussurro"], "field"],
	["f5", ["caranguejo_cinza", "capanga_mao", "caranguejo_cinza", "gaivota_cinza", "capanga_mao"], "coast"],
	["b1", ["lobo_alfa", "lobinho_cinza", "lobinho_cinza"], "forest"],
	["b2", ["golem_cristal"], "cave"],
	["b3", ["capitao_varrick", "soldado_rubro", "besteiro_rubro", "soldado_rubro"], "castle"],
]

var tree: SceneTree


func sleep(t: float) -> void:
	await tree.create_timer(t, true, false, true).timeout


func run(t: SceneTree) -> void:
	tree = t
	await tree.process_frame
	DirAccess.make_dir_recursive_absolute(SHOTS)
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.speed = 1
	Settings.apply()
	Game.state["members"]["aren"] = Party.make_member("aren", 5)
	Party.recruit("brann", 5)
	Party.recruit("mira", 5)
	Party.set_active(["aren", "brann", "mira"])
	for tid in Db.tutorials:
		Tutorial.mark_seen(str(tid))
	for c in CASES:
		var boss := false
		for id in c[1]:
			if bool(Db.enemies.get(id, {}).get("boss", false)):
				boss = true
		Game.start_battle({"enemies": c[1], "bg": c[2], "keep_bg": true, "can_flee": false, "boss": boss})
		var n := 0
		var b: Node = null
		while n < 120:
			await sleep(0.1)
			n += 1
			var cs := tree.current_scene
			if Tutorial.is_open():
				Tutorial.close_now()
			if cs != null and cs.has_signal("menu_opened") and cs.started and cs.hud.visible:
				b = cs
				if n > 30:
					break
		await sleep(1.5)
		if Tutorial.is_open():
			Tutorial.close_now()
		await sleep(0.3)
		get_viewport().get_texture().get_image().save_png("%s/form_%s.png" % [SHOTS, c[0]])
		print("FORMATION %s ok=%s" % [c[0], b != null])
	tree.quit(0)
