class_name BattleText
extends RefCounted

const STR := {
	"guarding": ["{name} se defende", "{name} guards", "{name} si difende", "{name} se defiende", "{name}は身を守っている"],
	"stunned": ["{name} está atordoado!", "{name} is stunned!", "{name} è stordito!", "¡{name} está aturdido!", "{name}は動けない！"],
	"swap_in": ["{name} entra na luta!", "{name} joins the fight!", "{name} entra in battaglia!", "¡{name} entra en combate!", "{name}が戦いに加わった！"],
	"reserve_in": ["A reserva entra na luta!", "The reserve joins the fight!", "La riserva entra in battaglia!", "¡La reserva entra en combate!", "控えの仲間が戦いに加わった！"],
	"row_front": ["{name} avança para a frente!", "{name} moves to the front!", "{name} passa davanti!", "¡{name} pasa al frente!", "{name}は前に出た！"],
	"row_back": ["{name} recua para trás!", "{name} falls back!", "{name} passa dietro!", "¡{name} retrocede!", "{name}は後ろに下がった！"],
	"crit": ["CRÍTICO!", "CRITICAL!", "CRITICO!", "¡CRÍTICO!", "クリティカル！"],
	"weak": ["FRAQUEZA!", "WEAK!", "DEBOLE!", "¡DEBILIDAD!", "弱点！"],
	"resist": ["RESISTE", "RESIST", "RESISTE", "RESISTE", "耐性"],
	"revived": ["REVIVEU!", "REVIVED!", "RIANIMATO!", "¡REVIVIDO!", "復活！"],
	"cleansed": ["PURIFICADO", "CLEANSED", "PURIFICATO", "PURIFICADO", "浄化"],
	"regen": ["REGEN", "REGEN", "RIGEN", "REGEN", "リジェネ"],
	"dot": ["VENENO", "POISON", "VELENO", "VENENO", "毒"],
	"burn": ["QUEIMADURA", "BURN", "USTIONE", "QUEMADURA", "火傷"],
	"bleed": ["SANGRAMENTO", "BLEEDING", "EMORRAGIA", "SANGRADO", "出血"],
	"stun": ["ATORDOADO", "STUNNED", "STORDITO", "ATURDIDO", "スタン"],
	"taunt": ["PROVOCAÇÃO", "TAUNT", "PROVOCAZIONE", "PROVOCACIÓN", "挑発"],
	"immune": ["RESISTIU", "RESISTED", "RESISTITO", "RESISTIÓ", "無効"],
	"ko": ["NOCAUTE", "K.O.", "K.O.", "K.O.", "戦闘不能"],
	"miss": ["ERROU", "MISS", "MANCATO", "FALLO", "ミス"],
	"self": ["Si mesmo", "Self", "Se stesso", "Uno mismo", "自分"],
	"victory": ["VITÓRIA!", "VICTORY!", "VITTORIA!", "¡VICTORIA!", "勝利！"],
	"defeat": ["DERROTA", "DEFEAT", "SCONFITTA", "DERROTA", "敗北"],
	"level_up": ["SUBIU DE NÍVEL!", "LEVEL UP!", "LIVELLO SU!", "¡SUBE DE NIVEL!", "レベルアップ！"],
	"new_skill": ["Nova habilidade: {name}", "New skill: {name}", "Nuova abilità: {name}", "Nueva habilidad: {name}", "新スキル：{name}"],
	"points_gain": ["+{a} atributo  +{s} habilidade", "+{a} stat  +{s} skill pts", "+{a} stat  +{s} abilità", "+{a} atributo  +{s} habilidad", "ステP+{a}  スキルP+{s}"],
	"exp": ["EXP", "EXP", "EXP", "EXP", "EXP"],
	"gold": ["Ouro", "Gold", "Oro", "Oro", "ゴールド"],
	"drops": ["Espólios", "Spoils", "Bottino", "Botín", "戦利品"],
	"none": ["Nenhum", "None", "Nessuno", "Ninguno", "なし"],
	"bonus": ["Bônus de batalha", "Battle bonus", "Bonus battaglia", "Bonificación", "戦闘ボーナス"],
	"bonus_gold": ["Ouro +{p}%", "Gold +{p}%", "Oro +{p}%", "Oro +{p}%", "ゴールド+{p}%"],
	"bonus_xp": ["EXP +{p}%", "EXP +{p}%", "EXP +{p}%", "EXP +{p}%", "EXP+{p}%"],
	"bonus_skill": ["Pts. habilidade +{n}", "Skill pts +{n}", "Punti abilità +{n}", "Pts. habilidad +{n}", "スキルP+{n}"],
	"bonus_stat": ["Pts. atributo +{n}", "Stat pts +{n}", "Punti stat +{n}", "Pts. atributo +{n}", "ステータスP+{n}"],
	"continue": ["Continuar", "Continue", "Continua", "Continuar", "次へ"],
	"boss": ["CHEFE", "BOSS", "BOSS", "JEFE", "ボス"],
	"appears": ["{name} apareceu!", "{name} appears!", "Appare {name}!", "¡Aparece {name}!", "{name}が現れた！"],
	"enemies_appear": ["Inimigos à vista!", "Enemies approach!", "Nemici in vista!", "¡Enemigos a la vista!", "敵が現れた！"],
	"weak_to": ["Fraco", "Weak", "Debole", "Débil", "弱点"],
	"resists": ["Resiste", "Resists", "Resiste", "Resiste", "耐性"],
	"order": ["Ordem", "Order", "Turni", "Turnos", "行動順"],
	"turn_of": ["Vez de {name}", "{name}'s turn", "Turno di {name}", "Turno de {name}", "{name}のターン"],
	"not_enough": ["Recursos insuficientes", "Not enough resources", "Risorse insufficienti", "Recursos insuficientes", "コストが足りない"],
	"ends": ["fim", "ends", "fine", "fin", "終了"],
	"free": ["Grátis", "Free", "Gratis", "Gratis", "無料"],
	"unknown": ["???", "???", "???", "???", "？？？"],
	"hint_cmd": ["Z confirmar  X voltar", "Z confirm  X back", "Z conferma  X indietro", "Z confirmar  X volver", "Z 決定  X 戻る"],
	"hint_target": ["←→ alvo  Z confirmar  X voltar", "←→ target  Z confirm  X back", "←→ bersaglio  Z conferma  X indietro", "←→ objetivo  Z confirmar  X volver", "←→ 対象  Z 決定  X 戻る"],
}

const LANGS := ["pt", "en", "it", "es", "ja"]


static func tx(key: String, params: Dictionary = {}) -> String:
	var ik := "bt_" + key
	if I18n.has(ik):
		return I18n.t(ik, params)
	var arr: Array = STR.get(key, [])
	if arr.is_empty():
		return I18n.fill(key, params)
	var i := LANGS.find(I18n.lang)
	if i < 0:
		i = 1
	return I18n.fill(str(arr[mini(i, arr.size() - 1)]), params)


static func stat_short(stat: String) -> String:
	var k := "stat_%s_abbr" % stat
	if I18n.has(k):
		return I18n.t(k)
	return stat.to_upper()
