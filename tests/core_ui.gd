extends Node

const SHOTS := "/home/user/spec/godot_shots"


func shot(n: int) -> void:
	if DisplayServer.get_name() == "headless":
		return
	DirAccess.make_dir_recursive_absolute(SHOTS)
	get_viewport().get_texture().get_image().save_png("%s/core_ui_%d.png" % [SHOTS, n])


func run(tree: SceneTree) -> void:
	await tree.process_frame
	Game.new_game("Aren")
	I18n.set_lang("pt")
	Settings.show_fps = true
	Settings.speed = 2
	Settings.apply()
	var root := Control.new()
	UiKit.full_rect(root)
	Game.push_overlay(root)
	var bg := ColorRect.new()
	bg.color = Color("#2b3a2f")
	UiKit.full_rect(bg)
	root.add_child(bg)
	var p := UiKit.panel_at(Rect2(16, 24, 288, 160))
	root.add_child(p)
	var v := UiKit.vbox(4)
	p.add_child(v)
	v.add_child(UiKit.title_bar(I18n.t("menu_status"), "ring"))
	v.add_child(UiKit.separator())
	var h := UiKit.hbox(8)
	v.add_child(h)
	h.add_child(UiKit.portrait_of("aren", 64))
	var info := UiKit.vbox(2)
	h.add_child(info)
	var m := Party.member("aren")
	var s := Stats.get_stats(m)
	info.add_child(UiKit.label("%s  %s %d" % [Game.hero_name(), I18n.t("ui_lv_short"), m["level"]], UiKit.FONT_SIZE, UiKit.GOLD))
	info.add_child(UiKit.stat_bar("hp", int(m["hp"]) - 30, s["hp"], 160))
	info.add_child(UiKit.stat_bar("mp", m["mp"], s["mp"], 160))
	info.add_child(UiKit.stat_bar("sp", m["sp"], s["sp"], 160))
	var p2 := UiKit.panel_at(Rect2(320, 24, 304, 160))
	root.add_child(p2)
	var list := UiKit.vbox(0)
	p2.add_child(list)
	var i := 0
	for id in ["pocao_menor", "eter", "elixir", "megalixir", "espada_treino", "pena_fenix"]:
		if Db.items.has(id):
			list.add_child(UiKit.item_row(id, 2 + i, i == 1))
			i += 1
	var p3 := UiKit.panel_at(Rect2(16, 196, 608, 48))
	root.add_child(p3)
	p3.add_child(UiKit.rich("[color=#d8b25a]Vó Edda:[/color] Bom dia, {hero}! Acorde, há trabalho antes do anoitecer. 日本語テキスト".replace("{hero}", Game.hero_name())))
	Toast.push("Nova missão: Cinzas sobre a Vila", Color(0.6, 1.0, 0.65))
	await tree.create_timer(0.6, true, false, true).timeout
	shot(1)
	Tutorial.trigger("menu")
	await tree.create_timer(0.5, true, false, true).timeout
	shot(2)
	Tutorial.close_now()
	await tree.create_timer(0.3, true, false, true).timeout
	Settings.show_fps = false
	Settings.speed = 1
	Settings.apply()
	Settings.save_settings()
	await tree.create_timer(0.5, true, false, true).timeout
	tree.quit(0)
