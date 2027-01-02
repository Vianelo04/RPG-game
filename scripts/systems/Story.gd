class_name Story
extends RefCounted

const ABILITY := {"push": "brann", "lock": "sef", "seal": "mira", "switch": "kael", "crack": "tova"}
const LOCKED_AT_START := ["ult_brann", "ult_sef", "ult_mira", "ult_kael", "ult_tova", "combo_muralha_em_brasa", "combo_emboscada", "combo_aco_sagrado", "combo_forja_da_aurora", "combo_lamina_sombra", "combo_luz_guia", "combo_flecha_forjada", "combo_martelo_aurora", "ult_varrick", "combo_ordem_recusada"]
const FRAGMENTS := ["frag_costa", "frag_vale", "frag_ermo"]


const ABILITY_MAP := {"cut": "aren", "gap": "sef"}


static func in_party(id: String) -> bool:
	if Game.state.is_empty():
		return false
	return (Game.state.get("party", []) as Array).has(id)


static func ability_member(kind: String) -> String:
	return str(ABILITY.get(kind, ABILITY_MAP.get(kind, "")))


static func can(kind: String) -> bool:
	var m := ability_member(kind)
	return m != "" and lead() == m


static func lead() -> String:
	var hero := str(Game.state.get("hero", "aren"))
	var id := str(Game.state.get("lead", hero))
	return id if in_party(id) else hero


static func change_outfit() -> bool:
	if str(Game.state.get("outfit", "")) != "aren_vila" or Quests.status("mq01_cinzas_vila") != "done":
		return false
	Game.state["outfit"] = ""
	return true


static func next_lead() -> String:
	var ids: Array = Game.state.get("party", [])
	if ids.size() < 2:
		return lead()
	return str(ids[(ids.find(lead()) + 1) % ids.size()])


static func lock_story_flags() -> void:
	for f in LOCKED_AT_START:
		if not Flags.store().has(f):
			Game.set_flag(f, false)


static func fragments() -> int:
	var n := 0
	for f in FRAGMENTS:
		if Game.has_flag(f):
			n += 1
	return n


static func field_objects(def: Dictionary) -> Array:
	var out := []
	for o in def.get("field", []):
		if o is Dictionary:
			out.append(o)
	return out


static func field_flag(map_id: String, o: Dictionary) -> String:
	var f := str(o.get("flag", ""))
	return f if f != "" else "fo_%s_%s" % [map_id, str(o.get("id", "%d_%d" % [int(o.get("x", 0)), int(o.get("y", 0))]))]


static func field_done(map_id: String, o: Dictionary) -> bool:
	return Game.has_flag(field_flag(map_id, o))


static func field_at(def: Dictionary, map_id: String, c: Vector2i) -> Dictionary:
	for o in field_objects(def):
		if int(o.get("x", -1)) == c.x and int(o.get("y", -1)) == c.y and not field_done(map_id, o) and ScriptRunner.eval_cond(o.get("cond")):
			return o
	return {}


static func field_script(map_id: String, o: Dictionary) -> Array:
	var kind := str(o.get("kind", "push"))
	var who := ability_member(kind)
	if not can(kind):
		var hint = o.get("hint")
		var txt := I18n.tr_obj(hint) if hint != null else I18n.t("field_%s_hint" % kind, {"name": Db.char_name(who)})
		var known := (Game.state.get("roster", []) as Array).has(who) or Party.is_guest(who)
		if in_party(who):
			txt += "\n" + I18n.t("field_need_lead", {"name": Db.char_name(who)})
		elif known:
			txt += "\n" + I18n.t("field_need_active", {"name": Db.char_name(who)})
		return [{"narrate": txt}]
	var out: Array = []
	var line = o.get("line")
	out.append({"say": who, "expr": "determined", "text": line if line != null else "field_%s_do" % kind})
	out.append({"sfx": str(o.get("sfx", {"push": "hit", "lock": "open", "seal": "magic", "switch": "crit", "crack": "crit", "cut": "hit"}.get(kind, "confirm")))})
	if kind != "lock":
		out.append({"shake": 0.3})
	out.append({"flag": field_flag(map_id, o)})
	var extra = o.get("then")
	if extra is Array:
		out.append_array(extra)
	elif extra is String and str(extra) != "":
		out.append({"script": str(extra)})
	return out


static func bonds_state() -> Dictionary:
	if Game.state.is_empty():
		return {}
	if not Game.state.get("bonds") is Dictionary:
		Game.state["bonds"] = {}
	return Game.state["bonds"]


static func bond_level(member: String) -> int:
	return int(Stats.num(bonds_state().get(member, 0), 0.0))


static func bond_defs(member: String) -> Array:
	var out := []
	for k in Db.bonds:
		var b = Db.bonds[k]
		if b is Dictionary and str(b.get("member", "")) == member:
			out.append(b)
	out.sort_custom(func(a, b): return int(a.get("index", 0)) < int(b.get("index", 0)))
	return out


static func bond_ready(b: Dictionary) -> bool:
	var member := str(b.get("member", ""))
	if not (Game.state.get("roster", []) as Array).has(member):
		return false
	if bond_level(member) != int(b.get("index", 1)) - 1:
		return false
	var req = b.get("requires")
	if req is String and str(req) != "" and Quests.status(str(req)) != "done":
		return false
	return ScriptRunner.eval_cond(b.get("cond"))


static func available_bonds() -> Array:
	var out := []
	for k in Db.bonds:
		var b = Db.bonds[k]
		if b is Dictionary and bond_ready(b):
			out.append(b)
	out.sort_custom(func(a, b): return str(a.get("member", "")) < str(b.get("member", "")))
	return out


static func finish_bond(b: Dictionary) -> void:
	var member := str(b.get("member", ""))
	var idx := int(b.get("index", 1))
	var st := bonds_state()
	st[member] = maxi(bond_level(member), idx)
	Game.set_flag("bond_%s_%d" % [member, idx], true)
	var q = b.get("starts")
	if q is String and Db.quests.has(str(q)):
		Quests.start(str(q))
	Game.party_changed.emit()


static func bond_entries(member: String) -> Array:
	var out := []
	var lv := bond_level(member)
	for b in bond_defs(member):
		var idx := int(b.get("index", 1))
		var state := "done" if idx <= lv else ("ready" if bond_ready(b) else "locked")
		out.append({"index": idx, "title": I18n.tr_obj(b.get("title", "")), "state": state, "quest": str(b.get("starts", ""))})
	return out
