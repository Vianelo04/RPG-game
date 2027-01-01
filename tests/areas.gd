extends Node

const MAPA := "veios_prisma"
const PASSOS := [
	["foto", "1_acampamento"], ["fala", 30, 8], ["fala", 37, 8], ["quest", "sq_luz_veios"], ["quest", "sq_bichos_prisma"],
	["usa", 33, 15], ["barrado", 33, 28], ["usa", 23, 17], ["usa", 43, 17], ["espera", 2.0], ["foto", "2_salao"], ["usa", 43, 23], ["espera", 3.0], ["flag", "vp_passagem"],
	["usa", 8, 19], ["flag", "vp_lamp1"], ["bau", 6, 20], ["bau", 61, 20],
	["perto", 33, 39], ["foto", "3_lago"], ["bau", 21, 37], ["bau", 48, 47], ["usa", 33, 54], ["barrado", 33, 56],
	["usa", 5, 36], ["usa", 12, 36], ["usa", 12, 44], ["usa", 9, 44], ["espera", 2.5], ["naoflag", "vp_geodo_carmim"], ["usa", 8, 36], ["espera", 3.0], ["foto", "4_carmim"], ["flag", "vp_geodo_carmim"], ["usa", 9, 40], ["flag", "vp_lente_carmim"],
	["barrado", 57, 41], ["usa", 57, 45], ["espera", 3.0], ["flag", "vp_chapeus"], ["usa", 57, 40], ["usa", 61, 40], ["espera", 3.0], ["foto", "5_anil"], ["flag", "vp_geodo_anil"], ["usa", 61, 35], ["flag", "vp_lente_anil"],
	["usa", 57, 40], ["usa", 53, 40], ["espera", 3.0], ["flag", "vp_geodo_violeta"], ["usa", 53, 35], ["flag", "vp_gema_violeta"],
	["barrado", 9, 56], ["usa", 9, 51], ["usa", 5, 59], ["flag", "vp_lamp2"], ["bau", 18, 61], ["usa", 9, 60], ["espera", 1.0], ["usa", 9, 60], ["espera", 1.0], ["usa", 11, 62], ["usa", 11, 57], ["espera", 3.0], ["foto", "6_ambar"], ["flag", "vp_geodo_ambar"], ["usa", 17, 57], ["flag", "vp_lente_ambar"],
	["barrado", 57, 56], ["usa", 57, 51], ["usa", 60, 57], ["flag", "vp_lamp3"], ["foto", "7_jardim"], ["barrado", 60, 69], ["barrado", 53, 61],
	["usa", 36, 59], ["foto", "a_portao"], ["lente", 29, 62, 2], ["lente", 33, 64, 0], ["lente", 37, 62, 1], ["usa", 25, 62], ["usa", 41, 62], ["espera", 3.5], ["foto", "8_tres_cores"], ["flag", "vp_salao"], ["bau", 43, 63],
	["perto", 33, 72], ["foto", "9_ninho"], ["marca", "vp_tecela"], ["espera", 0.5], ["usa", 26, 78], ["espera", 3.5], ["foto", "10_filhotes"], ["flag", "vp_ninho"], ["tem", "no_de_luz"],
	["usa", 43, 76], ["espera", 2.5], ["flag", "vp_elevador"], ["em", 40, 8], ["fala", 30, 8], ["fala", 30, 8], ["feita", "sq_luz_veios"], ["feita", "sq_turno_noite"], ["foto", "11_fim"],
	["recruta", "kael"], ["usa_de", 57, 61, "left"], ["flag", "vp_pedras"], ["bau", 52, 61], ["recruta", "tova"], ["usa", 60, 66], ["bau", 60, 71],
]

var tree: SceneTree
var w: Node
var falhas := 0
var drv: Node


func wait(s: float) -> void:
	await tree.create_timer(s, true, false, true).timeout


func falha(t: String) -> void:
	falhas += 1
	print("FALHA ", t)


func alcance() -> Dictionary:
	var visto := {w.hero.cell: true}
	var fila := [w.hero.cell]
	while not fila.is_empty():
		var c: Vector2i = fila.pop_back()
		for d in w.DIRS.values():
			var n: Vector2i = c + d
			if not visto.has(n) and w.passable(n):
				visto[n] = true
				fila.append(n)
	return visto


func quieta() -> void:
	var a := AreaViva.de(w)
	for r in a.rondas if a != null else []:
		r.tonto = 9999.0
		r.cell = r.casa
		r.from = r.casa
		r.prog = 1.0


func encosta(a: Vector2i) -> bool:
	quieta()
	var v := alcance()
	for d in ["up", "down", "left", "right"]:
		var c: Vector2i = a - w.DIRS[d]
		if v.has(c):
			w.hero.place(c, d)
			w.update_camera(true)
			return true
	falha("sem acesso a %s a partir de %s" % [a, w.hero.cell])
	return false


func foto(n: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	w.hud.visible = false
	RenderingServer.render_loop_enabled = true
	for i in 6:
		await tree.process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("/tmp/areas/%s.png" % n)
	RenderingServer.render_loop_enabled = false


func na_frente() -> void:
	var fo: Dictionary = w.field_target()
	if not fo.is_empty() and Story.in_party(Story.ability_member(str(fo.get("kind", "")))):
		Game.state["lead"] = Story.ability_member(str(fo["kind"]))
		w.show_lead(false)


func usa(a: Vector2i, picks: Array = []) -> void:
	if not encosta(a):
		return
	await drv.drive(w, [], picks)
	na_frente()
	w.interact()
	await wait(0.1)
	await drv.drive(w, [], picks)


func run(t: SceneTree) -> void:
	tree = t
	drv = load("res://tests/territorios.gd").new()
	drv.tree = tree
	add_child(drv)
	DirAccess.make_dir_recursive_absolute("/tmp/areas")
	await tree.process_frame
	RenderingServer.render_loop_enabled = " ".join(OS.get_cmdline_user_args()).contains("--filme=")
	I18n.set_lang("pt")
	Game.new_game("Aren")
	Tutorial.enabled = false
	for f in ["intro_started", "middle_open"]:
		Game.set_flag(f, true)
	for pid in ["brann", "mira", "sef"]:
		Party.recruit(pid)
	Game.state["repel"] = 999999
	Game.goto(Game.WORLD_SCENE, {"map": "gruta_micelia", "x": 50, "y": 58, "dir": "up", "no_banner": true})
	await wait(1.4)
	w = tree.current_scene
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--filme="):
			await drv.drive(w, [])
			await filme(a.substr(8))
			return
	await foto("0_boca")
	await usa(Vector2i(50, 56))
	await wait(1.5)
	if w.map_id != MAPA:
		falha("a boca nao leva aos veios: " + str(w.map_id))
		w.load_map(MAPA, 33, 6, "down")
	await drv.drive(w, [])
	for p in PASSOS:
		await drv.drive(w, [])
		await passo(p)
		if tree.current_scene != w or not w.can_control():
			print("PRESO apos ", p, " cena=", tree.current_scene, " busy=", w.busy, " run=", w.runner.running, " in=", Game.input_blocked(), " tr=", Game.transitioning, " ta=", w.trans.active)
			if tree.current_scene != w:
				break
	print("AREAS falhas=", falhas)
	tree.quit(0 if falhas == 0 else 1)


func passo(p: Array) -> void:
	var c := Vector2i(int(p[1]), int(p[2])) if p.size() > 2 and p[2] is int else Vector2i.ZERO
	match p[0]:
		"foto":
			await foto(p[1])
		"espera":
			await wait(p[1])
		"usa", "fala":
			await usa(c)
		"lente":
			await usa(c, [p[3]])
		"usa_de":
			if not alcance().has(c):
				falha("sem acesso a %s" % c)
			w.hero.place(c, p[3])
			na_frente()
			w.interact()
			await wait(0.2)
		"bau":
			var n: int = w.chests.filter(func(ch): return ch["opened"]).size() if not w.chests.is_empty() and w.chests[0].has("opened") else -1
			await usa(c)
			if not w.chest_at(c).is_empty() and n >= 0 and w.chests.filter(func(ch): return ch["opened"]).size() == n:
				falha("bau %s nao abriu" % c)
		"perto":
			quieta()
			if not alcance().has(c):
				falha("sem caminho ate %s" % c)
			w.hero.place(c, "down")
			w.update_camera(true)
			await wait(0.3)
		"barrado":
			if alcance().has(c):
				falha("deveria estar fechado: %s" % c)
		"flag":
			if not Game.has_flag(p[1]):
				falha("flag " + p[1])
				print(AreaViva.de(w).trechos.map(func(s): return "%s>%s %s" % [(s[0] / 32.0).floor(), (s[1] / 32.0).floor(), s[3]]))
		"naoflag":
			if Game.has_flag(p[1]):
				falha("flag cedo demais " + p[1])
		"marca":
			Game.set_flag(p[1], true)
			w.refresh_state()
		"quest":
			if Quests.status(p[1]) == "":
				falha("missao nao comecou " + p[1])
		"feita":
			if Quests.status(p[1]) != "done":
				falha("missao nao terminou " + p[1])
		"tem":
			if Inventory.count(p[1]) < 1:
				falha("item " + p[1])
		"em":
			if w.hero.cell != c:
				falha("deveria estar em %s, esta em %s" % [c, w.hero.cell])
		"recruta":
			Party.recruit(p[1])
			Game.state["party"] = ["aren", p[1]]


func rota(a: Vector2i) -> Array:
	var de := {w.hero.cell: w.hero.cell}
	var fila := [w.hero.cell]
	while not fila.is_empty():
		var c: Vector2i = fila.pop_front()
		if c == a:
			var r := []
			while c != w.hero.cell:
				r.push_front(c)
				c = de[c]
			return r
		for d in w.DIRS.values():
			var n: Vector2i = c + d
			if not de.has(n) and w.passable(n):
				de[n] = c
				fila.append(n)
	return []


func anda(a: Vector2i) -> void:
	for c in rota(a):
		var d := "right"
		for k in w.DIRS:
			if w.hero.cell + w.DIRS[k] == c:
				d = k
		var g := 0
		Input.action_press("move_" + d)
		while w.hero.cell != c and g < 240 and tree.current_scene == w:
			g += 1
			await tree.process_frame
		Input.action_release("move_" + d)
		if g >= 240:
			print("PARADO ", w.hero.cell, " ", c)
			return
	while w.hero.moving:
		await tree.process_frame


func toca(a: Vector2i) -> void:
	var melhor := []
	for d in ["down", "up", "left", "right"]:
		var c: Vector2i = a - w.DIRS[d]
		if c == w.hero.cell:
			melhor = [[], d]
			break
		var r := rota(c)
		if not r.is_empty() and (melhor.is_empty() or r.size() < melhor[0].size()):
			melhor = [r, d]
	if melhor.is_empty():
		print("SEM ROTA ", a)
		return
	if not melhor[0].is_empty():
		await anda(melhor[0].back())
	w.hero.dir = melhor[1]
	await wait(0.15)
	w.interact()
	await wait(0.2)


func le(s: float) -> void:
	await wait(s)
	var g := 0
	while w.runner.running and g < 40:
		g += 1
		await drv.press("confirm")
		await wait(0.1)
		if w.runner.dialog != null and w.runner.running:
			await wait(s)


const CENAS := {
	"entrada": [[33, 9, "down"], ["fx_veios_prisma_a1"], [["anda", 33, 16], ["espera", 0.5], ["toca", 43, 17], ["espera", 0.6], ["toca", 43, 23], ["le", 1.8], ["anda", 33, 32]]],
	"carmim": [[13, 41, "left"], ["vp_passagem", "fx_veios_prisma_b1", "fx_veios_prisma_b2", "fx_veios_prisma_b3", "fx_veios_prisma_b4"], [["anda", 9, 37], ["toca", 8, 36], ["le", 1.4], ["le", 1.6], ["toca", 9, 40], ["le", 1.8], ["anda", 15, 42], ["espera", 1.0]]],
	"anil": [[50, 43, "right"], ["vp_passagem", "vp_lente_carmim"], [["toca", 57, 45], ["espera", 0.8], ["le", 1.8], ["toca", 57, 40], ["toca", 61, 40], ["espera", 0.8], ["le", 1.4]]],
	"ambar": [[9, 54, "down"], ["vp_passagem", "fx_veios_prisma_d1"], [["toca", 9, 60], ["espera", 0.8], ["toca", 9, 60], ["espera", 1.0], ["toca", 11, 62], ["espera", 1.0], ["le", 1.4]]],
	"cores": [[34, 57, "down"], ["vp_passagem", "fx_veios_prisma_e1", "fx_veios_prisma_s1", "fx_veios_prisma_s2", "fx_veios_prisma_s3"], [["espera", 1.0], ["toca", 41, 62], ["espera", 1.6], ["le", 1.8], ["anda", 35, 66]]],
	"chefe": [[33, 68, "down"], ["vp_passagem", "vp_salao"], [["anda", 33, 76], ["luta", 6.0]]],
	"ninho": [[34, 76, "down"], ["vp_passagem", "vp_salao", "vp_tecela"], [["toca", 26, 78], ["espera", 1.0], ["le", 1.9], ["espera", 1.0]]],
}


func filme(nome: String) -> void:
	var q: Array = CENAS[nome]
	for f in q[1]:
		Game.set_flag(f, {"fx_veios_prisma_s1": "ambar", "fx_veios_prisma_s2": "anil", "fx_veios_prisma_s3": "carmim", "fx_veios_prisma_a1": 0, "fx_veios_prisma_b1": 0, "fx_veios_prisma_b3": 0, "fx_veios_prisma_d1": 0, "fx_veios_prisma_e1": 0}.get(f, 1))
	if nome in ["cores", "chefe", "ninho", "ambar"]:
		for c in ["carmim", "anil"] + ([] if nome == "ambar" else ["ambar"]):
			Game.set_flag("vp_geodo_" + c, true)
			Game.set_flag("vp_lente_" + c, true)
		Game.set_flag("fo_veios_prisma_cadeado", true)
	if nome == "chefe":
		for m in Party.all_members():
			Stats.gain_xp(m, 24000)
			Stats.heal_full(m)
	w.load_map(MAPA, q[0][0], q[0][1], q[0][2])
	w.pending_enter = false
	w.hud.visible = false
	w.update_camera(true)
	print("QUADRO ", Engine.get_process_frames())
	await wait(0.6)
	for p in q[2]:
		match p[0]:
			"anda":
				await anda(Vector2i(p[1], p[2]))
			"toca":
				await toca(Vector2i(p[1], p[2]))
			"espera":
				await wait(p[1])
			"le":
				await le(p[1])
			"luta":
				await le(2.2)
				for i in 12:
					await drv.press("confirm")
					await wait(0.35)
				await wait(p[1])
	print("FIM ", nome, " ", tree.current_scene.name)
	tree.quit(0)
