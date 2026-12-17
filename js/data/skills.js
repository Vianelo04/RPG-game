(function () {
  const G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  const skills = {};

  const sk = (id, def, name, desc) => {
    skills[id] = Object.assign({
      id,
      name,
      desc,
      type: 'physical',
      cost: { sp: 0 },
      power: 1,
      target: 'enemy',
      hits: 1,
      effects: [],
      anim: 'slash',
      element: 'none',
      maxLevel: 5
    }, def);
  };

  const buff = (stat, pct, turns) => ({ kind: 'buff', stat, pct, turns });
  const debuff = (stat, pct, turns, chance) => ({ kind: 'debuff', stat, pct, turns, chance: chance === undefined ? 100 : chance });
  const regen = (stat, pct, turns) => ({ kind: 'regen', stat, pct, turns });
  const dot = (pct, turns, chance) => ({ kind: 'dot', pct, turns, chance: chance === undefined ? 100 : chance });
  const stun = (turns, chance) => ({ kind: 'stun', turns, chance });
  const taunt = (turns) => ({ kind: 'taunt', turns });
  const cleanse = () => ({ kind: 'cleanse' });

  sk('aren_corte_firme', { type: 'physical', cost: { sp: 0 }, power: 1.2, anim: 'slash' },
    L('Corte Firme', 'Steady Cut', 'Taglio Fermo', 'Corte Firme', '確かな斬撃'),
    L('Um golpe de espada limpo, aprendido na forja. Sem custo.', 'A clean sword stroke learned at the forge. No cost.', 'Un colpo di spada pulito, appreso alla forgia. Senza costo.', 'Un tajo limpio aprendido en la forja. Sin coste.', '鍛冶場で身につけた素直な一太刀。消費なし。'));
  sk('aren_faisca', { type: 'magical', cost: { mp: 0 }, power: 1.0, anim: 'fire', element: 'fire' },
    L('Faísca', 'Spark', 'Scintilla', 'Chispa', 'スパーク'),
    L('Uma centelha de fogo da bigorna lançada contra um inimigo. Sem custo.', 'An anvil spark flung at one enemy. No cost.', 'Una scintilla d\'incudine scagliata contro un nemico. Senza costo.', 'Una chispa de yunque lanzada a un enemigo. Sin coste.', '金床の火花を敵1体に放つ。消費なし。'));
  sk('aren_lamina_rubra', { type: 'physical', cost: { sp: 8 }, power: 1.7, anim: 'slash', element: 'fire', effects: [dot(5, 3, 40)] },
    L('Lâmina Rubra', 'Crimson Blade', 'Lama Cremisi', 'Hoja Carmesí', '紅蓮の刃'),
    L('Golpe com a espada em brasa. Pode queimar o alvo.', 'A strike with a red-hot blade. May burn the target.', 'Un colpo con la lama rovente. Può ustionare il bersaglio.', 'Golpe con la hoja al rojo vivo. Puede quemar al objetivo.', '赤熱した刃で斬る。敵を火傷させることがある。'));
  sk('aren_lampejo', { type: 'magical', cost: { mp: 10 }, power: 1.8, anim: 'holy', element: 'holy' },
    L('Lampejo', 'Glimmer', 'Barlume', 'Destello', 'きらめき'),
    L('Um raio de luz pura que fere criaturas das Cinzas.', 'A ray of pure light that wounds Ash creatures.', 'Un raggio di luce pura che ferisce le creature della Cenere.', 'Un rayo de luz pura que hiere a las criaturas de la Ceniza.', '灰の魔物を傷つける純粋な光線。'));
  sk('aren_coragem', { type: 'buff', cost: { sp: 6 }, power: 0, target: 'self', anim: 'buff', effects: [buff('atk', 25, 3), buff('mag', 25, 3)] },
    L('Coragem', 'Courage', 'Coraggio', 'Valor', '勇気'),
    L('Aren respira fundo e enfrenta o medo: +25% de ataque e magia por 3 turnos.', 'Aren breathes deep and faces his fear: +25% attack and magic for 3 turns.', 'Aren respira a fondo e affronta la paura: +25% attacco e magia per 3 turni.', 'Aren respira hondo y afronta el miedo: +25% de ataque y magia durante 3 turnos.', '深呼吸して恐怖に向き合う。3ターンの間、攻撃と魔力+25%。'));
  sk('aren_marca_solar', { type: 'debuff', cost: { mp: 8 }, power: 0, anim: 'debuff', element: 'holy', effects: [debuff('res', 25, 3), debuff('def', 15, 3)] },
    L('Marca Solar', 'Sun Brand', 'Marchio Solare', 'Marca Solar', '太陽の刻印'),
    L('Marca um inimigo com luz: -25% de resistência e -15% de defesa.', 'Brands one enemy with light: -25% resistance and -15% defense.', 'Marchia un nemico con la luce: -25% resistenza e -15% difesa.', 'Marca a un enemigo con luz: -25% de resistencia y -15% de defensa.', '敵1体に光の印を刻む。魔防-25%、防御-15%。'));
  sk('aren_promessa', { type: 'buff', cost: { mp: 14 }, power: 0, target: 'allAllies', anim: 'buff', effects: [buff('atk', 15, 3), buff('def', 15, 3)] },
    L('Promessa Compartilhada', 'Shared Promise', 'Promessa Condivisa', 'Promesa Compartida', '分かち合う誓い'),
    L('Aren inspira o grupo: +15% de ataque e defesa para todos por 3 turnos.', 'Aren inspires the party: +15% attack and defense for all for 3 turns.', 'Aren ispira il gruppo: +15% attacco e difesa a tutti per 3 turni.', 'Aren inspira al grupo: +15% de ataque y defensa para todos durante 3 turnos.', '仲間を鼓舞する。3ターンの間、全員の攻撃と防御+15%。'));
  sk('aren_clarao', { type: 'debuff', cost: { mp: 16 }, power: 0, target: 'allEnemies', anim: 'holy', element: 'holy', effects: [debuff('spd', 20, 3), debuff('atk', 15, 3)] },
    L('Clarão Ofuscante', 'Blinding Flash', 'Lampo Accecante', 'Destello Cegador', '目くらましの閃光'),
    L('Luz intensa cega os inimigos: -20% de velocidade e -15% de ataque em todos.', 'Intense light blinds foes: -20% speed and -15% attack on all.', 'Una luce intensa acceca i nemici: -20% velocità e -15% attacco a tutti.', 'Una luz intensa ciega a los enemigos: -20% de velocidad y -15% de ataque a todos.', '強烈な光で敵全体の素早さ-20%、攻撃-15%。'));
  sk('aren_onda_brasas', { type: 'magical', cost: { mp: 18 }, power: 1.4, target: 'allEnemies', anim: 'fire', element: 'fire' },
    L('Onda de Brasas', 'Ember Wave', 'Onda di Braci', 'Ola de Brasas', '残り火の波'),
    L('Uma onda de fogo da forja varre todos os inimigos.', 'A wave of forge-fire sweeps over all enemies.', 'Un\'onda di fuoco di forgia travolge tutti i nemici.', 'Una ola de fuego de forja barre a todos los enemigos.', '鍛冶の炎の波が敵全体を薙ぎ払う。'));
  sk('aren_chama_aurora', { type: 'magical', cost: { mp: 40 }, power: 3.2, target: 'allEnemies', anim: 'holy', element: 'holy', effects: [debuff('res', 20, 3, 60)], signature: true },
    L('Chama da Aurora', 'Aurora Flame', 'Fiamma dell\'Aurora', 'Llama de la Aurora', 'オーロラの炎'),
    L('A técnica de Aren: a luz da aurora arde na lâmina e explode sobre todos os inimigos.', 'Aren\'s signature: aurora light blazes in his blade and bursts over all enemies.', 'La tecnica di Aren: la luce dell\'aurora arde nella lama ed esplode su tutti i nemici.', 'La técnica de Aren: la luz de la aurora arde en su hoja y estalla sobre todos los enemigos.', 'アレンの奥義。刃に宿るオーロラの光が敵全体に炸裂する。'));

  sk('brann_golpe_escudo', { type: 'physical', cost: { sp: 0 }, power: 1.1, anim: 'heavy', effects: [stun(1, 15)] },
    L('Golpe de Escudo', 'Shield Bash', 'Colpo di Scudo', 'Golpe de Escudo', 'シールドバッシュ'),
    L('Pancada seca com o escudo. Pode atordoar. Sem custo.', 'A blunt slam with the shield. May stun. No cost.', 'Un colpo secco con lo scudo. Può stordire. Senza costo.', 'Un golpe seco con el escudo. Puede aturdir. Sin coste.', '盾で殴りつける。気絶させることがある。消費なし。'));
  sk('brann_provocar', { type: 'buff', cost: { sp: 0 }, power: 0, target: 'self', anim: 'shield', effects: [taunt(2), buff('def', 20, 2)] },
    L('Provocar', 'Taunt', 'Provocare', 'Provocar', '挑発'),
    L('"Ei, feioso! Aqui!" Atrai os ataques e ganha +20% de defesa. Sem custo.', '"Oi, ugly! Over here!" Draws attacks and gains +20% defense. No cost.', '"Ehi, bruttone! Qui!" Attira gli attacchi e ottiene +20% difesa. Senza costo.', '"¡Eh, feo! ¡Aquí!" Atrae los ataques y gana +20% de defensa. Sin coste.', '「おい、こっちだ！」敵の攻撃を引きつけ、防御+20%。消費なし。'));
  sk('brann_muralha', { type: 'buff', cost: { sp: 8 }, power: 0, target: 'self', anim: 'shield', effects: [buff('def', 40, 3), buff('res', 20, 3)] },
    L('Muralha', 'Bulwark Stance', 'Muraglia', 'Muralla', '城壁の構え'),
    L('Finca os pés no chão: +40% de defesa e +20% de resistência.', 'Plants his feet: +40% defense and +20% resistance.', 'Pianta i piedi a terra: +40% difesa e +20% resistenza.', 'Planta los pies: +40% de defensa y +20% de resistencia.', '踏ん張って防御+40%、魔防+20%。'));
  sk('brann_baluarte', { type: 'buff', cost: { sp: 14 }, power: 0, target: 'allAllies', anim: 'shield', effects: [buff('def', 20, 3), buff('res', 20, 3)] },
    L('Baluarte', 'Rampart', 'Baluardo', 'Baluarte', '守護陣'),
    L('Ergue o escudo pelo grupo: +20% de defesa e resistência para todos.', 'Raises his shield for the party: +20% defense and resistance for all.', 'Alza lo scudo per il gruppo: +20% difesa e resistenza a tutti.', 'Alza el escudo por el grupo: +20% de defensa y resistencia para todos.', '仲間のために盾を掲げる。全員の防御・魔防+20%。'));
  sk('brann_quebra_armadura', { type: 'physical', cost: { sp: 10 }, power: 1.4, anim: 'heavy', effects: [debuff('def', 25, 3)] },
    L('Quebra-Armadura', 'Armor Breaker', 'Spezzarmatura', 'Rompearmaduras', 'アーマーブレイク'),
    L('Golpe pesado que amassa a armadura: -25% de defesa no alvo.', 'A heavy blow that dents armor: -25% defense on the target.', 'Un colpo pesante che ammacca l\'armatura: -25% difesa al bersaglio.', 'Un golpe pesado que abolla la armadura: -25% de defensa al objetivo.', '鎧をへこませる重撃。対象の防御-25%。'));
  sk('brann_rugido', { type: 'debuff', cost: { sp: 12 }, power: 0, target: 'allEnemies', anim: 'debuff', effects: [debuff('atk', 20, 3), debuff('mag', 10, 3)] },
    L('Rugido de Sargento', 'Sergeant\'s Roar', 'Ruggito del Sergente', 'Rugido de Sargento', '軍曹の咆哮'),
    L('Um berro de quartel que intimida todos: -20% de ataque e -10% de magia.', 'A barracks bellow that cows all foes: -20% attack and -10% magic.', 'Un urlo da caserma che intimidisce tutti: -20% attacco e -10% magia.', 'Un bramido de cuartel que intimida a todos: -20% de ataque y -10% de magia.', '兵舎仕込みの怒号で敵全体の攻撃-20%、魔力-10%。'));
  sk('brann_segundo_folego', { type: 'buff', cost: { sp: 10 }, power: 0, target: 'self', anim: 'heal', effects: [regen('hp', 8, 4)] },
    L('Segundo Fôlego', 'Second Wind', 'Secondo Fiato', 'Segundo Aliento', '踏ん張り'),
    L('Recupera 8% da vida máxima por turno durante 4 turnos.', 'Recovers 8% max HP per turn for 4 turns.', 'Recupera l\'8% dei PV massimi per turno per 4 turni.', 'Recupera el 8% de la vida máxima por turno durante 4 turnos.', '4ターンの間、毎ターン最大HPの8%を回復。'));
  sk('brann_martelo_sagrado', { type: 'magical', cost: { mp: 8 }, power: 1.4, anim: 'holy', element: 'holy' },
    L('Martelo Sagrado', 'Holy Hammer', 'Martello Sacro', 'Martillo Sagrado', '聖なる鉄槌'),
    L('Uma velha oração de soldado que desce como um martelo de luz.', 'An old soldier\'s prayer that falls like a hammer of light.', 'Una vecchia preghiera da soldato che cala come un martello di luce.', 'Una vieja plegaria de soldado que cae como un martillo de luz.', '古い兵士の祈りが光の鉄槌となって落ちる。'));
  sk('brann_terremoto', { type: 'physical', cost: { sp: 18 }, power: 1.3, target: 'allEnemies', anim: 'heavy', effects: [stun(1, 20)] },
    L('Terremoto', 'Earthshaker', 'Terremoto', 'Terremoto', 'アースシェイカー'),
    L('Bate o escudo no chão e abala todos os inimigos. Pode atordoar.', 'Slams his shield into the ground, shaking all enemies. May stun.', 'Sbatte lo scudo a terra scuotendo tutti i nemici. Può stordire.', 'Golpea el suelo con el escudo y sacude a todos los enemigos. Puede aturdir.', '盾を地面に叩きつけ敵全体を揺らす。気絶させることがある。'));
  sk('brann_juramento', { type: 'physical', cost: { sp: 30 }, power: 2.8, anim: 'heavy', effects: [taunt(3), buff('def', 30, 3)] },
    L('Juramento de Ferro', 'Iron Oath', 'Giuramento di Ferro', 'Juramento de Hierro', '鉄の誓い'),
    L('"Ninguém passa." Golpe devastador; Brann atrai os ataques e endurece.', '"No one gets through." A crushing blow; Brann draws attacks and hardens.', '"Nessuno passa." Colpo devastante; Brann attira gli attacchi e si indurisce.', '"Nadie pasa." Golpe devastador; Brann atrae los ataques y se endurece.', '「誰も通さん」強烈な一撃。敵を引きつけ、守りを固める。'));

  sk('sef_punhalada', { type: 'physical', cost: { sp: 0 }, power: 1.15, anim: 'thrust' },
    L('Punhalada', 'Stab', 'Pugnalata', 'Puñalada', '刺突'),
    L('Rápida e traiçoeira. Sem custo.', 'Quick and sneaky. No cost.', 'Rapida e subdola. Senza costo.', 'Rápida y traicionera. Sin coste.', '素早く卑怯な一突き。消費なし。'));
  sk('sef_areia_olhos', { type: 'debuff', cost: { sp: 0 }, power: 0, anim: 'debuff', effects: [debuff('atk', 15, 2), debuff('crit', 30, 2)] },
    L('Areia nos Olhos', 'Sand in the Eyes', 'Sabbia negli Occhi', 'Arena en los Ojos', '目つぶし'),
    L('Truque das ruas: -15% de ataque e menos críticos no alvo. Sem custo.', 'A street trick: -15% attack and fewer criticals on the target. No cost.', 'Trucco di strada: -15% attacco e meno critici al bersaglio. Senza costo.', 'Truco callejero: -15% de ataque y menos críticos al objetivo. Sin coste.', '路地裏の小技。対象の攻撃-15%、会心率低下。消費なし。'));
  sk('sef_lamina_venenosa', { type: 'physical', cost: { sp: 8 }, power: 1.2, anim: 'poison', effects: [dot(7, 3, 80)] },
    L('Lâmina Venenosa', 'Venom Blade', 'Lama Velenosa', 'Hoja Venenosa', '毒刃'),
    L('Corte com veneno que corrói a vida por 3 turnos.', 'A poisoned cut that eats away HP for 3 turns.', 'Un taglio avvelenato che consuma i PV per 3 turni.', 'Un corte envenenado que consume vida durante 3 turnos.', '毒を塗った斬撃。3ターンの間HPを蝕む。'));
  sk('sef_rajada', { type: 'physical', cost: { sp: 12 }, power: 0.65, hits: 3, anim: 'multi' },
    L('Rajada de Lâminas', 'Blade Flurry', 'Raffica di Lame', 'Ráfaga de Hojas', '乱れ斬り'),
    L('Três golpes rápidos no mesmo alvo.', 'Three quick strikes on one target.', 'Tre colpi rapidi sullo stesso bersaglio.', 'Tres golpes rápidos al mismo objetivo.', '同じ敵に素早く3回斬りつける。'));
  sk('sef_foco_letal', { type: 'buff', cost: { sp: 8 }, power: 0, target: 'self', anim: 'buff', effects: [buff('crit', 60, 3), buff('atk', 15, 3)] },
    L('Foco Letal', 'Lethal Focus', 'Concentrazione Letale', 'Foco Letal', '必殺の集中'),
    L('Sef estreita o olhar: muito mais críticos e +15% de ataque.', 'Sef narrows her eyes: far more criticals and +15% attack.', 'Sef socchiude gli occhi: molti più critici e +15% attacco.', 'Sef entrecierra los ojos: muchos más críticos y +15% de ataque.', '目を細めて集中。会心率大幅上昇、攻撃+15%。'));
  sk('sef_bomba_fumaca', { type: 'buff', cost: { sp: 14 }, power: 0, target: 'allAllies', anim: 'wind', element: 'wind', effects: [buff('spd', 20, 3), buff('crit', 30, 3)] },
    L('Bomba de Fumaça', 'Smoke Bomb', 'Bomba Fumogena', 'Bomba de Humo', '煙玉'),
    L('Cortina de fumaça para o grupo: +20% de velocidade e mais críticos.', 'A smokescreen for the party: +20% speed and more criticals.', 'Una cortina fumogena per il gruppo: +20% velocità e più critici.', 'Cortina de humo para el grupo: +20% de velocidad y más críticos.', '仲間を煙で包む。全員の素早さ+20%、会心率上昇。'));
  sk('sef_nuvem_toxica', { type: 'debuff', cost: { mp: 12 }, power: 0, target: 'allEnemies', anim: 'poison', effects: [dot(5, 3, 70), debuff('def', 15, 3)] },
    L('Nuvem Tóxica', 'Toxic Cloud', 'Nube Tossica', 'Nube Tóxica', '毒霧'),
    L('Frasco de veneno estilhaçado: envenena e reduz a defesa de todos.', 'A shattered vial of poison: poisons all foes and lowers their defense.', 'Una fiala di veleno infranta: avvelena tutti e ne riduce la difesa.', 'Un frasco de veneno roto: envenena a todos y reduce su defensa.', '毒瓶を叩き割る。敵全体を毒にし、防御を下げる。'));
  sk('sef_lamina_sombria', { type: 'magical', cost: { mp: 10 }, power: 1.6, anim: 'dark', element: 'dark' },
    L('Lâmina Sombria', 'Shadow Edge', 'Filo d\'Ombra', 'Filo Sombrío', '影の刃'),
    L('Um corte feito de sombra que ignora armaduras.', 'A cut made of shadow that slips past armor.', 'Un taglio d\'ombra che scivola oltre le armature.', 'Un corte de sombra que atraviesa armaduras.', '鎧をすり抜ける影の斬撃。'));
  sk('sef_execucao', { type: 'physical', cost: { sp: 28 }, power: 3.0, anim: 'thrust', effects: [debuff('def', 20, 2)] },
    L('Execução Silenciosa', 'Silent Execution', 'Esecuzione Silenziosa', 'Ejecución Silenciosa', 'サイレントキル'),
    L('Sef some e reaparece nas costas do alvo. Golpe devastador.', 'Sef vanishes and reappears behind the target. A devastating blow.', 'Sef svanisce e ricompare alle spalle del bersaglio. Colpo devastante.', 'Sef desaparece y reaparece tras el objetivo. Golpe devastador.', '姿を消し背後から現れる。致命的な一撃。'));

  sk('mira_raio_arcano', { type: 'magical', cost: { mp: 0 }, power: 1.0, anim: 'thunder', element: 'thunder' },
    L('Raio Arcano', 'Arcane Bolt', 'Dardo Arcano', 'Rayo Arcano', 'アーケインボルト'),
    L('Um feitiço básico dos livros da academia. Sem custo.', 'A basic spell from academy textbooks. No cost.', 'Un incantesimo base dei libri dell\'accademia. Senza costo.', 'Un hechizo básico de los libros de la academia. Sin coste.', '学院の教本に載る基礎魔法。消費なし。'));
  sk('mira_toque_cura', { type: 'heal', cost: { mp: 0 }, power: 0.5, target: 'ally', anim: 'heal', element: 'holy' },
    L('Toque Curativo', 'Healing Touch', 'Tocco Curativo', 'Toque Curativo', '癒しの手'),
    L('Uma cura suave em um aliado. Sem custo.', 'A gentle heal on one ally. No cost.', 'Una cura delicata su un alleato. Senza costo.', 'Una curación suave a un aliado. Sin coste.', '味方1人を優しく癒す。消費なし。'));
  sk('mira_golpe_cajado', { type: 'physical', cost: { sp: 6 }, power: 1.1, anim: 'heavy', effects: [stun(1, 25)] },
    L('Golpe de Cajado', 'Staff Whack', 'Colpo di Bastone', 'Golpe de Bastón', '杖の一撃'),
    L('"Desculpa!" Uma pancada nervosa que pode atordoar.', '"Sorry!" A nervous whack that may stun.', '"Scusa!" Una botta nervosa che può stordire.', '"¡Perdón!" Un golpe nervioso que puede aturdir.', '「ごめんなさい！」慌てた一撃。気絶させることがある。'));
  sk('mira_cura', { type: 'heal', cost: { mp: 8 }, power: 1.3, target: 'ally', anim: 'heal', element: 'holy', effects: [cleanse()] },
    L('Cura', 'Cure', 'Cura', 'Cura', 'キュア'),
    L('Cura um aliado e remove venenos e enfraquecimentos.', 'Heals one ally and removes poison and debuffs.', 'Cura un alleato e rimuove veleni e indebolimenti.', 'Cura a un aliado y elimina venenos y debilitaciones.', '味方1人を回復し、毒と弱体化を治す。'));
  sk('mira_cura_coletiva', { type: 'heal', cost: { mp: 20 }, power: 0.9, target: 'allAllies', anim: 'heal', element: 'holy' },
    L('Cura Coletiva', 'Mass Cure', 'Cura di Gruppo', 'Cura Colectiva', 'キュアオール'),
    L('Luz morna que cura todo o grupo.', 'A warm light that heals the whole party.', 'Una luce tiepida che cura tutto il gruppo.', 'Una luz cálida que cura a todo el grupo.', '温かな光で仲間全員を回復する。'));
  sk('mira_escudo_luz', { type: 'buff', cost: { mp: 10 }, power: 0, target: 'ally', anim: 'shield', element: 'holy', effects: [buff('def', 30, 3), buff('res', 30, 3)] },
    L('Escudo de Luz', 'Light Ward', 'Scudo di Luce', 'Escudo de Luz', '光の盾'),
    L('Protege um aliado: +30% de defesa e resistência.', 'Shields one ally: +30% defense and resistance.', 'Protegge un alleato: +30% difesa e resistenza.', 'Protege a un aliado: +30% de defensa y resistencia.', '味方1人を守る。防御・魔防+30%。'));
  sk('mira_bencao', { type: 'buff', cost: { mp: 16 }, power: 0, target: 'allAllies', anim: 'buff', element: 'holy', effects: [buff('mag', 20, 3), buff('res', 15, 3), regen('hp', 4, 3)] },
    L('Bênção da Biblioteca', 'Scholar\'s Blessing', 'Benedizione dello Studioso', 'Bendición del Erudito', '学者の祝福'),
    L('Todo o grupo ganha +20% de magia, +15% de resistência e regenera vida.', 'The party gains +20% magic, +15% resistance and regenerates HP.', 'Il gruppo ottiene +20% magia, +15% resistenza e rigenera PV.', 'El grupo gana +20% de magia, +15% de resistencia y regenera vida.', '仲間全員の魔力+20%、魔防+15%、HP徐々に回復。'));
  sk('mira_maldicao', { type: 'debuff', cost: { mp: 10 }, power: 0, anim: 'dark', element: 'dark', effects: [debuff('mag', 25, 3), debuff('res', 25, 3)] },
    L('Nota de Rodapé Maldita', 'Cursed Footnote', 'Nota Maledetta', 'Nota al Pie Maldita', '呪いの注釈'),
    L('Uma runa proibida: -25% de magia e resistência no alvo.', 'A forbidden rune: -25% magic and resistance on the target.', 'Una runa proibita: -25% magia e resistenza al bersaglio.', 'Una runa prohibida: -25% de magia y resistencia al objetivo.', '禁じられたルーン。対象の魔力・魔防-25%。'));
  sk('mira_nevoa_gelida', { type: 'debuff', cost: { mp: 14 }, power: 0, target: 'allEnemies', anim: 'ice', element: 'ice', effects: [debuff('spd', 25, 3), debuff('atk', 10, 3)] },
    L('Névoa Gélida', 'Frost Mist', 'Nebbia Gelida', 'Niebla Gélida', '凍てつく霧'),
    L('Névoa congelante sobre todos os inimigos: -25% de velocidade e -10% de ataque.', 'Freezing mist over all enemies: -25% speed and -10% attack.', 'Nebbia gelida su tutti i nemici: -25% velocità e -10% attacco.', 'Niebla helada sobre todos los enemigos: -25% de velocidad y -10% de ataque.', '敵全体を凍える霧で包む。素早さ-25%、攻撃-10%。'));
  sk('mira_julgamento', { type: 'magical', cost: { mp: 32 }, power: 2.9, anim: 'holy', element: 'holy' },
    L('Julgamento', 'Judgement', 'Giudizio', 'Juicio', 'ジャッジメント'),
    L('Mira deixa o medo de lado: um pilar de luz sagrada fulmina o alvo.', 'Mira sets her fear aside: a pillar of holy light smites the target.', 'Mira mette da parte la paura: un pilastro di luce sacra fulmina il bersaglio.', 'Mira deja el miedo a un lado: un pilar de luz sagrada fulmina al objetivo.', '恐れを捨てたミラの聖光の柱が敵を撃つ。'));

  sk('kael_tiro_rapido', { type: 'physical', cost: { sp: 0 }, power: 1.1, anim: 'arrow' },
    L('Tiro Rápido', 'Quick Shot', 'Tiro Rapido', 'Disparo Rápido', '速射'),
    L('Uma flecha disparada sem nem mirar direito. Sem custo.', 'An arrow loosed without even aiming properly. No cost.', 'Una freccia scoccata senza nemmeno mirare. Senza costo.', 'Una flecha disparada sin apenas apuntar. Sin coste.', 'ろくに狙わずとも当たる一矢。消費なし。'));
  sk('kael_olho_aguia', { type: 'buff', cost: { sp: 0 }, power: 0, target: 'self', anim: 'buff', effects: [buff('crit', 40, 2), buff('atk', 10, 2)] },
    L('Olho de Águia', 'Eagle Eye', 'Occhio d\'Aquila', 'Ojo de Águila', '鷹の目'),
    L('"Observe e aprenda." Mais críticos e +10% de ataque por 2 turnos. Sem custo.', '"Watch and learn." More criticals and +10% attack for 2 turns. No cost.', '"Guarda e impara." Più critici e +10% attacco per 2 turni. Senza costo.', '"Mira y aprende." Más críticos y +10% de ataque durante 2 turnos. Sin coste.', '「よく見てな」2ターンの間、会心率上昇、攻撃+10%。消費なし。'));
  sk('kael_marcar_presa', { type: 'debuff', cost: { sp: 6 }, power: 0, anim: 'debuff', effects: [debuff('def', 30, 3), debuff('spd', 10, 3)] },
    L('Marcar Presa', 'Mark Prey', 'Marcare la Preda', 'Marcar Presa', '獲物の印'),
    L('Marca o ponto fraco do alvo: -30% de defesa e -10% de velocidade.', 'Marks the target\'s weak spot: -30% defense and -10% speed.', 'Segna il punto debole del bersaglio: -30% difesa e -10% velocità.', 'Marca el punto débil del objetivo: -30% de defensa y -10% de velocidad.', '急所に印をつける。防御-30%、素早さ-10%。'));
  sk('kael_flecha_perfurante', { type: 'physical', cost: { sp: 10 }, power: 1.8, anim: 'arrow' },
    L('Flecha Perfurante', 'Piercing Arrow', 'Freccia Perforante', 'Flecha Perforante', '貫通の矢'),
    L('Um disparo tenso que atravessa escudos.', 'A taut shot that punches through shields.', 'Un tiro teso che trapassa gli scudi.', 'Un disparo tenso que atraviesa escudos.', '盾をも貫く渾身の一射。'));
  sk('kael_chuva_flechas', { type: 'physical', cost: { sp: 16 }, power: 1.1, target: 'allEnemies', anim: 'rain' },
    L('Chuva de Flechas', 'Arrow Rain', 'Pioggia di Frecce', 'Lluvia de Flechas', 'アローレイン'),
    L('Dezenas de flechas caem sobre todos os inimigos.', 'Dozens of arrows fall on all enemies.', 'Decine di frecce piovono su tutti i nemici.', 'Decenas de flechas caen sobre todos los enemigos.', '無数の矢が敵全体に降り注ぐ。'));
  sk('kael_flecha_vento', { type: 'magical', cost: { mp: 8 }, power: 1.5, anim: 'wind', element: 'wind' },
    L('Flecha do Vento', 'Gale Arrow', 'Freccia del Vento', 'Flecha del Viento', '疾風の矢'),
    L('Uma flecha envolta em vento cortante.', 'An arrow wrapped in cutting wind.', 'Una freccia avvolta da vento tagliente.', 'Una flecha envuelta en viento cortante.', '鋭い風をまとった矢。'));
  sk('kael_grito_cacada', { type: 'buff', cost: { sp: 12 }, power: 0, target: 'allAllies', anim: 'buff', effects: [buff('spd', 15, 3), buff('crit', 30, 3)] },
    L('Grito de Caçada', 'Hunting Call', 'Richiamo di Caccia', 'Grito de Caza', '狩りの号令'),
    L('Toque de trompa nobre: o grupo ganha +15% de velocidade e mais críticos.', 'A noble horn call: the party gains +15% speed and more criticals.', 'Un nobile squillo di corno: il gruppo ottiene +15% velocità e più critici.', 'Un noble toque de cuerno: el grupo gana +15% de velocidad y más críticos.', '貴族の角笛。仲間全員の素早さ+15%、会心率上昇。'));
  sk('kael_flechas_enredantes', { type: 'debuff', cost: { sp: 12 }, power: 0, target: 'allEnemies', anim: 'rain', effects: [debuff('spd', 25, 3), debuff('def', 10, 3)] },
    L('Flechas Enredantes', 'Snaring Volley', 'Raffica Intrappolante', 'Andanada Enredante', '絡め矢'),
    L('Flechas com cordas prendem todos: -25% de velocidade e -10% de defesa.', 'Roped arrows snare all foes: -25% speed and -10% defense.', 'Frecce con corde intrappolano tutti: -25% velocità e -10% difesa.', 'Flechas con cuerdas atrapan a todos: -25% de velocidad y -10% de defensa.', '縄付きの矢で敵全体を絡め取る。素早さ-25%、防御-10%。'));
  sk('kael_flecha_trovao', { type: 'magical', cost: { mp: 16 }, power: 2.0, anim: 'thunder', element: 'thunder', effects: [stun(1, 20)] },
    L('Flecha Trovão', 'Thunder Arrow', 'Freccia Tuono', 'Flecha Trueno', '雷の矢'),
    L('Atrai um raio com a ponta da flecha. Pode atordoar.', 'Draws lightning down onto the arrowhead. May stun.', 'Attira un fulmine sulla punta della freccia. Può stordire.', 'Atrae un rayo a la punta de la flecha. Puede aturdir.', '矢じりに雷を呼ぶ。気絶させることがある。'));
  sk('kael_tiro_nobre', { type: 'physical', cost: { sp: 30 }, power: 3.2, anim: 'arrow', effects: [debuff('def', 20, 2)] },
    L('Tiro do Herdeiro', 'Heir\'s Shot', 'Colpo dell\'Erede', 'Disparo del Heredero', '継承者の一矢'),
    L('O disparo que Kael jurou nunca usar para o pai. Agora é pelo grupo.', 'The shot Kael swore he\'d never fire for his father. Now it\'s for his friends.', 'Il colpo che Kael giurò di non usare mai per suo padre. Ora è per gli amici.', 'El disparo que Kael juró no usar jamás por su padre. Ahora es por sus amigos.', '父のためには撃たぬと誓った一矢。今は仲間のために。'));

  sk('tova_martelada', { type: 'physical', cost: { sp: 0 }, power: 1.25, anim: 'heavy' },
    L('Martelada', 'Hammer Swing', 'Martellata', 'Martillazo', 'ハンマースイング'),
    L('Como bater ferro na bigorna, só que num monstro. Sem custo.', 'Like striking iron on an anvil, just on a monster. No cost.', 'Come battere il ferro sull\'incudine, ma su un mostro. Senza costo.', 'Como golpear hierro en el yunque, pero en un monstruo. Sin coste.', '金床で鉄を打つように魔物を叩く。消費なし。'));
  sk('tova_gargalhada', { type: 'buff', cost: { sp: 0 }, power: 0, target: 'self', anim: 'buff', effects: [buff('atk', 20, 2)] },
    L('Gargalhada', 'Big Laugh', 'Risata', 'Carcajada', '大笑い'),
    L('Tova ri alto e se anima: +20% de ataque por 2 turnos. Sem custo.', 'Tova laughs out loud and fires up: +20% attack for 2 turns. No cost.', 'Tova ride forte e si carica: +20% attacco per 2 turni. Senza costo.', 'Tova se ríe fuerte y se anima: +20% de ataque durante 2 turnos. Sin coste.', '豪快に笑って気合を入れる。2ターンの間、攻撃+20%。消費なし。'));
  sk('tova_esmagar', { type: 'physical', cost: { sp: 10 }, power: 1.8, anim: 'heavy', effects: [debuff('def', 20, 3)] },
    L('Esmagar', 'Crush', 'Schiacciare', 'Aplastar', '粉砕'),
    L('Golpe brutal que amassa armaduras: -20% de defesa.', 'A brutal blow that crumples armor: -20% defense.', 'Un colpo brutale che accartoccia le armature: -20% difesa.', 'Un golpe brutal que arruga armaduras: -20% de defensa.', '鎧ごと叩き潰す。防御-20%。'));
  sk('tova_quebra_ossos', { type: 'debuff', cost: { sp: 8 }, power: 0, anim: 'debuff', effects: [debuff('spd', 30, 3), debuff('atk', 15, 3)] },
    L('Quebra-Ossos', 'Bone Rattler', 'Spaccaossa', 'Rompehuesos', '骨砕き'),
    L('Uma pancada nas pernas: -30% de velocidade e -15% de ataque no alvo.', 'A whack to the legs: -30% speed and -15% attack on the target.', 'Una botta alle gambe: -30% velocità e -15% attacco al bersaglio.', 'Un golpe en las piernas: -30% de velocidad y -15% de ataque al objetivo.', '脚を狙う一撃。素早さ-30%、攻撃-15%。'));
  sk('tova_redemoinho', { type: 'physical', cost: { sp: 16 }, power: 1.3, target: 'allEnemies', anim: 'multi' },
    L('Redemoinho de Aço', 'Steel Whirlwind', 'Turbine d\'Acciaio', 'Torbellino de Acero', '鋼の旋風'),
    L('Gira o machado e atinge todos os inimigos.', 'Spins her axe and hits every enemy.', 'Fa roteare l\'ascia e colpisce tutti i nemici.', 'Gira el hacha y golpea a todos los enemigos.', '斧を振り回し敵全体を斬る。'));
  sk('tova_brado_forja', { type: 'buff', cost: { sp: 14 }, power: 0, target: 'allAllies', anim: 'buff', element: 'fire', effects: [buff('atk', 20, 3), buff('spd', 10, 3)] },
    L('Brado da Forja', 'Forge Cry', 'Grido della Forgia', 'Grito de la Forja', '鍛冶場の雄叫び'),
    L('"Malhar enquanto o ferro está quente!" +20% de ataque e +10% de velocidade ao grupo.', '"Strike while the iron\'s hot!" +20% attack and +10% speed for the party.', '"Batti il ferro finché è caldo!" +20% attacco e +10% velocità al gruppo.', '"¡Al hierro mientras está caliente!" +20% de ataque y +10% de velocidad al grupo.', '「鉄は熱いうちに打て！」仲間全員の攻撃+20%、素早さ+10%。'));
  sk('tova_intimidar', { type: 'debuff', cost: { sp: 10 }, power: 0, target: 'allEnemies', anim: 'debuff', effects: [debuff('atk', 20, 3), debuff('def', 10, 3)] },
    L('Intimidar', 'Intimidate', 'Intimidire', 'Intimidar', '威圧'),
    L('Tova estala os dedos e sorri: -20% de ataque e -10% de defesa em todos.', 'Tova cracks her knuckles and grins: -20% attack and -10% defense on all.', 'Tova schiocca le nocche e sorride: -20% attacco e -10% difesa a tutti.', 'Tova truena los nudillos y sonríe: -20% de ataque y -10% de defensa a todos.', '指を鳴らしてにやり。敵全体の攻撃-20%、防御-10%。'));
  sk('tova_forja_ardente', { type: 'magical', cost: { mp: 6 }, power: 1.5, anim: 'fire', element: 'fire', effects: [dot(5, 2, 50)] },
    L('Forja Ardente', 'Blazing Forge', 'Forgia Ardente', 'Forja Ardiente', '灼熱の鍛冶'),
    L('Brasas da forja portátil de Tova. Pode queimar.', 'Embers from Tova\'s portable forge. May burn.', 'Braci dalla forgia portatile di Tova. Può ustionare.', 'Brasas de la forja portátil de Tova. Puede quemar.', '携帯炉の火の粉を浴びせる。火傷させることがある。'));
  sk('tova_golpe_titanico', { type: 'physical', cost: { sp: 32 }, power: 3.4, anim: 'heavy', effects: [stun(1, 30)] },
    L('Golpe Titânico', 'Titan Blow', 'Colpo Titanico', 'Golpe Titánico', 'タイタンブロー'),
    L('Toda a força de uma gigante num só golpe. Pode atordoar.', 'All of a giant\'s strength in one blow. May stun.', 'Tutta la forza di una gigante in un solo colpo. Può stordire.', 'Toda la fuerza de una gigante en un solo golpe. Puede aturdir.', '巨人の怪力を込めた一撃。気絶させることがある。'));

  const ek = (id, def, name, desc) => sk(id, Object.assign({ enemy: true, maxLevel: 5 }, def), name, desc);

  ek('e_mordida', { cost: { sp: 0 }, power: 1.1, anim: 'slash' },
    L('Mordida', 'Bite', 'Morso', 'Mordisco', 'かみつき'),
    L('Presas afiadas cravam no alvo.', 'Sharp fangs sink into the target.', 'Zanne affilate affondano nel bersaglio.', 'Colmillos afilados se clavan en el objetivo.', '鋭い牙で噛みつく。'));
  ek('e_garra_feroz', { cost: { sp: 6 }, power: 1.5, anim: 'slash', effects: [dot(5, 3, 40)] },
    L('Garra Feroz', 'Savage Claw', 'Artiglio Feroce', 'Garra Feroz', '獰猛な爪'),
    L('Um rasgo profundo que pode sangrar.', 'A deep rake that may cause bleeding.', 'Uno squarcio profondo che può far sanguinare.', 'Un zarpazo profundo que puede sangrar.', '深く引き裂き、出血させることがある。'));
  ek('e_uivo', { type: 'buff', cost: { sp: 6 }, power: 0, target: 'allAllies', anim: 'buff', effects: [buff('atk', 20, 3)] },
    L('Uivo', 'Howl', 'Ululato', 'Aullido', '遠吠え'),
    L('A matilha se agita: +20% de ataque.', 'The pack stirs: +20% attack.', 'Il branco si agita: +20% attacco.', 'La manada se agita: +20% de ataque.', '群れが猛る。攻撃+20%。'));
  ek('e_golpe_lodo', { cost: { sp: 0 }, power: 1.0, anim: 'heavy', effects: [debuff('spd', 15, 2, 40)] },
    L('Golpe de Lodo', 'Sludge Slam', 'Colpo di Melma', 'Golpe de Lodo', 'ヘドロアタック'),
    L('Gosma pegajosa que pode deixar o alvo lento.', 'Sticky goo that may slow the target.', 'Melma appiccicosa che può rallentare il bersaglio.', 'Lodo pegajoso que puede ralentizar al objetivo.', '粘つく泥で鈍らせることがある。'));
  ek('e_acido', { type: 'magical', cost: { mp: 6 }, power: 1.1, anim: 'poison', effects: [dot(6, 3, 70)] },
    L('Cuspe Ácido', 'Acid Spit', 'Sputo Acido', 'Escupitajo Ácido', '酸の唾'),
    L('Ácido corrosivo que envenena.', 'Corrosive acid that poisons.', 'Acido corrosivo che avvelena.', 'Ácido corrosivo que envenena.', '毒性の酸を吐きかける。'));
  ek('e_corte_bandido', { cost: { sp: 4 }, power: 1.3, anim: 'slash' },
    L('Corte Baixo', 'Low Cut', 'Taglio Basso', 'Corte Bajo', '卑怯な斬撃'),
    L('Um golpe sujo de quem vive na estrada.', 'A dirty strike from a life on the road.', 'Un colpo scorretto di chi vive sulla strada.', 'Un golpe sucio de quien vive en el camino.', '街道暮らしの汚い一撃。'));
  ek('e_faca_envenenada', { cost: { sp: 6 }, power: 1.0, anim: 'thrust', effects: [dot(6, 3, 70)] },
    L('Faca Envenenada', 'Poisoned Knife', 'Coltello Avvelenato', 'Cuchillo Envenenado', '毒ナイフ'),
    L('Uma faca suja de veneno.', 'A knife smeared with poison.', 'Un coltello sporco di veleno.', 'Un cuchillo untado de veneno.', '毒を塗ったナイフ。'));
  ek('e_osso_lancado', { cost: { sp: 4 }, power: 1.2, anim: 'arrow' },
    L('Osso Arremessado', 'Bone Toss', 'Osso Lanciato', 'Hueso Arrojado', '骨投げ'),
    L('Arremessa um osso afiado à distância.', 'Hurls a sharpened bone from afar.', 'Scaglia un osso affilato da lontano.', 'Arroja un hueso afilado a distancia.', '尖った骨を投げつける。'));
  ek('e_lamento_morto', { type: 'debuff', cost: { mp: 6 }, power: 0, target: 'allEnemies', anim: 'dark', element: 'dark', effects: [debuff('atk', 15, 3), debuff('mag', 15, 3)] },
    L('Lamento dos Mortos', 'Dirge of the Dead', 'Lamento dei Morti', 'Lamento de los Muertos', '死者の哀歌'),
    L('Um gemido gelado que enfraquece todos.', 'A chilling moan that weakens everyone.', 'Un gemito gelido che indebolisce tutti.', 'Un gemido helado que debilita a todos.', '凍える呻きで全員を弱らせる。'));
  ek('e_pancada_pedra', { cost: { sp: 6 }, power: 1.6, anim: 'heavy', effects: [stun(1, 15)] },
    L('Punho de Pedra', 'Stone Fist', 'Pugno di Pietra', 'Puño de Piedra', '岩の拳'),
    L('Um punho de rocha que pode atordoar.', 'A fist of rock that may stun.', 'Un pugno di roccia che può stordire.', 'Un puño de roca que puede aturdir.', '岩の拳。気絶させることがある。'));
  ek('e_endurecer', { type: 'buff', cost: { sp: 6 }, power: 0, target: 'self', anim: 'shield', effects: [buff('def', 40, 3)] },
    L('Endurecer', 'Harden', 'Indurire', 'Endurecer', '硬化'),
    L('A carapaça se fecha: +40% de defesa.', 'Its shell closes up: +40% defense.', 'Il guscio si chiude: +40% difesa.', 'Su caparazón se cierra: +40% de defensa.', '殻を固める。防御+40%。'));
  ek('e_drenar', { type: 'magical', cost: { mp: 5 }, power: 1.2, anim: 'dark', element: 'dark', effects: [regen('hp', 5, 2)] },
    L('Drenar', 'Drain', 'Prosciugare', 'Drenar', 'ドレイン'),
    L('Suga a força do alvo e se recupera.', 'Sucks the target\'s strength and recovers.', 'Succhia la forza del bersaglio e si rigenera.', 'Absorbe la fuerza del objetivo y se recupera.', '相手の力を吸い取り回復する。'));
  ek('e_guincho', { type: 'debuff', cost: { sp: 5 }, power: 0, target: 'allEnemies', anim: 'wind', effects: [debuff('spd', 20, 2)] },
    L('Guincho', 'Screech', 'Stridio', 'Chillido', '金切り声'),
    L('Um som agudo que atordoa os sentidos: -20% de velocidade em todos.', 'A shrill sound that rattles the senses: -20% speed on all.', 'Un suono acuto che stordisce i sensi: -20% velocità a tutti.', 'Un sonido agudo que aturde: -20% de velocidad a todos.', '甲高い声で全員の素早さ-20%。'));
  ek('e_bola_fogo', { type: 'magical', cost: { mp: 8 }, power: 1.6, anim: 'fire', element: 'fire' },
    L('Bola de Fogo', 'Fireball', 'Palla di Fuoco', 'Bola de Fuego', 'ファイアボール'),
    L('Uma esfera de chamas.', 'A sphere of flame.', 'Una sfera di fiamme.', 'Una esfera de llamas.', '炎の球。'));
  ek('e_raio', { type: 'magical', cost: { mp: 10 }, power: 1.7, anim: 'thunder', element: 'thunder' },
    L('Relâmpago', 'Lightning', 'Fulmine', 'Relámpago', 'ライトニング'),
    L('Um raio que cai do nada.', 'A bolt from nowhere.', 'Un fulmine dal nulla.', 'Un rayo que cae de la nada.', 'どこからともなく落ちる雷。'));
  ek('e_lanca_gelo', { type: 'magical', cost: { mp: 8 }, power: 1.5, anim: 'ice', element: 'ice', effects: [debuff('spd', 15, 2, 40)] },
    L('Lança de Gelo', 'Ice Lance', 'Lancia di Ghiaccio', 'Lanza de Hielo', 'アイスランス'),
    L('Uma lança de gelo que pode deixar o alvo lento.', 'A spear of ice that may slow the target.', 'Una lancia di ghiaccio che può rallentare il bersaglio.', 'Una lanza de hielo que puede ralentizar.', '鈍らせることがある氷の槍。'));
  ek('e_cura_sombria', { type: 'heal', cost: { mp: 10 }, power: 1.0, target: 'ally', anim: 'heal', element: 'dark' },
    L('Cura Sombria', 'Dark Mend', 'Cura Oscura', 'Cura Sombría', '闇の癒し'),
    L('Cinzas fecham as feridas de um aliado.', 'Ash seals an ally\'s wounds.', 'La cenere chiude le ferite di un alleato.', 'La ceniza cierra las heridas de un aliado.', '灰が味方の傷を塞ぐ。'));
  ek('e_veu_cinzas', { type: 'buff', cost: { mp: 10 }, power: 0, target: 'allAllies', anim: 'shield', element: 'dark', effects: [buff('res', 25, 3), buff('def', 15, 3)] },
    L('Véu de Cinzas', 'Ash Veil', 'Velo di Cenere', 'Velo de Ceniza', '灰のヴェール'),
    L('Um véu cinza protege o bando.', 'A grey veil shields the pack.', 'Un velo grigio protegge il gruppo.', 'Un velo gris protege al grupo.', '灰色の膜が仲間を守る。'));
  ek('e_espinhos', { cost: { sp: 4 }, power: 1.2, anim: 'thrust', effects: [dot(5, 2, 50)] },
    L('Chicote de Espinhos', 'Thorn Lash', 'Frusta di Spine', 'Látigo de Espinas', 'いばらの鞭'),
    L('Vinhas com espinhos que ferem e sangram.', 'Thorny vines that cut and bleed.', 'Viticci spinosi che feriscono e fanno sanguinare.', 'Enredaderas espinosas que hieren y sangran.', '棘の蔓で打ち、出血させる。'));
  ek('e_esporos', { type: 'debuff', cost: { mp: 8 }, power: 0, target: 'allEnemies', anim: 'poison', effects: [stun(1, 20), dot(4, 3, 50)] },
    L('Esporos', 'Spores', 'Spore', 'Esporas', '胞子'),
    L('Nuvem de esporos que envenena e pode atordoar.', 'A cloud of spores that poisons and may stun.', 'Una nube di spore che avvelena e può stordire.', 'Una nube de esporas que envenena y puede aturdir.', '毒と気絶をもたらす胞子の雲。'));
  ek('e_toque_espectral', { type: 'magical', cost: { mp: 6 }, power: 1.3, anim: 'dark', element: 'dark', effects: [debuff('res', 15, 2, 50)] },
    L('Toque Espectral', 'Spectral Touch', 'Tocco Spettrale', 'Toque Espectral', '霊の手'),
    L('Mãos frias atravessam a armadura.', 'Cold hands pass through armor.', 'Mani fredde attraversano l\'armatura.', 'Manos frías atraviesan la armadura.', '冷たい手が鎧をすり抜ける。'));
  ek('e_sopro_fogo', { type: 'magical', cost: { mp: 14 }, power: 1.3, target: 'allEnemies', anim: 'fire', element: 'fire' },
    L('Sopro de Fogo', 'Fire Breath', 'Soffio di Fuoco', 'Aliento de Fuego', 'ファイアブレス'),
    L('Chamas varrem todo o grupo.', 'Flames sweep the whole party.', 'Le fiamme travolgono tutto il gruppo.', 'Las llamas barren a todo el grupo.', '炎が全員を薙ぎ払う。'));
  ek('e_investida', { cost: { sp: 8 }, power: 1.7, anim: 'heavy' },
    L('Investida', 'Charge', 'Carica', 'Embestida', '突進'),
    L('Avança com toda a força.', 'Rushes in with full force.', 'Si lancia con tutta la forza.', 'Arremete con toda su fuerza.', '全力で突っ込む。'));
  ek('e_postura_guarda', { type: 'buff', cost: { sp: 6 }, power: 0, target: 'self', anim: 'shield', effects: [taunt(2), buff('def', 30, 2)] },
    L('Postura de Guarda', 'Guard Stance', 'Postura di Guardia', 'Postura de Guardia', '守りの構え'),
    L('Atrai os ataques e ergue a guarda.', 'Draws attacks and raises its guard.', 'Attira gli attacchi e alza la guardia.', 'Atrae los ataques y alza la guardia.', '攻撃を引きつけ、構えを固める。'));
  ek('e_flecha_sombria', { cost: { sp: 6 }, power: 1.4, anim: 'arrow', element: 'dark' },
    L('Flecha Sombria', 'Shadow Arrow', 'Freccia d\'Ombra', 'Flecha Sombría', '影の矢'),
    L('Uma flecha negra disparada das sombras.', 'A black arrow shot from the shadows.', 'Una freccia nera scoccata dall\'ombra.', 'Una flecha negra disparada desde las sombras.', '闇から放たれる黒い矢。'));

  ek('e_alfa_dilacerar', { cost: { sp: 10 }, power: 0.7, hits: 3, anim: 'multi', effects: [dot(5, 3, 50)] },
    L('Dilacerar', 'Rend', 'Dilaniare', 'Desgarrar', '引き裂き'),
    L('O Lobo-Cinzento Alfa ataca três vezes com fúria.', 'The Grey Alpha Wolf strikes three times in a frenzy.', 'Il Lupo Grigio Alfa colpisce tre volte con furia.', 'El Lobo Gris Alfa ataca tres veces con furia.', '灰色狼アルファが怒涛の三連撃を放つ。'));
  ek('e_alfa_uivo_cinzas', { type: 'debuff', cost: { sp: 10 }, power: 0, target: 'allEnemies', anim: 'dark', element: 'dark', effects: [debuff('def', 20, 3), debuff('spd', 15, 3)] },
    L('Uivo das Cinzas', 'Ashen Howl', 'Ululato di Cenere', 'Aullido de Ceniza', '灰の遠吠え'),
    L('Um uivo carregado de Cinzas: -20% de defesa e -15% de velocidade em todos.', 'A howl laden with Ash: -20% defense and -15% speed on all.', 'Un ululato carico di Cenere: -20% difesa e -15% velocità a tutti.', 'Un aullido cargado de Ceniza: -20% de defensa y -15% de velocidad a todos.', '灰をはらんだ遠吠え。全員の防御-20%、素早さ-15%。'));
  ek('e_alfa_frenesi', { type: 'buff', cost: { sp: 8 }, power: 0, target: 'self', anim: 'buff', effects: [buff('atk', 35, 3), buff('spd', 20, 3)] },
    L('Frenesi', 'Frenzy', 'Frenesia', 'Frenesí', '狂乱'),
    L('Os olhos ardem em cinza: +35% de ataque e +20% de velocidade.', 'Its eyes burn grey: +35% attack and +20% speed.', 'Gli occhi ardono di grigio: +35% attacco e +20% velocità.', 'Sus ojos arden en gris: +35% de ataque y +20% de velocidad.', '瞳が灰色に燃える。攻撃+35%、素早さ+20%。'));
  ek('e_golem_prisma', { type: 'magical', cost: { mp: 14 }, power: 1.4, target: 'allEnemies', anim: 'holy', element: 'holy' },
    L('Feixe Prismático', 'Prism Beam', 'Raggio Prismatico', 'Haz Prismático', 'プリズムビーム'),
    L('O cristal refrata a luz em feixes sobre todo o grupo.', 'The crystal splits light into beams over the whole party.', 'Il cristallo rifrange la luce in raggi su tutto il gruppo.', 'El cristal refracta la luz en haces sobre todo el grupo.', '水晶が光を屈折させ、全員を貫く。'));
  ek('e_golem_couraca', { type: 'buff', cost: { mp: 10 }, power: 0, target: 'self', anim: 'shield', effects: [buff('def', 50, 3), buff('res', 30, 3)] },
    L('Couraça de Cristal', 'Crystal Carapace', 'Corazza di Cristallo', 'Coraza de Cristal', '水晶の甲殻'),
    L('Cristais crescem pelo corpo: +50% de defesa e +30% de resistência.', 'Crystals grow over its body: +50% defense and +30% resistance.', 'Cristalli crescono sul corpo: +50% difesa e +30% resistenza.', 'Crecen cristales en su cuerpo: +50% de defensa y +30% de resistencia.', '体に水晶が生える。防御+50%、魔防+30%。'));
  ek('e_golem_estilhacos', { cost: { sp: 14 }, power: 1.2, target: 'allEnemies', anim: 'rain', effects: [stun(1, 15)] },
    L('Chuva de Estilhaços', 'Shard Storm', 'Tempesta di Schegge', 'Tormenta de Esquirlas', '破片の嵐'),
    L('Estilhaços de cristal voam contra todos.', 'Crystal shards fly at everyone.', 'Schegge di cristallo volano contro tutti.', 'Esquirlas de cristal vuelan contra todos.', '水晶の破片が全員に飛び散る。'));
  ek('e_varrick_corte_rubro', { cost: { sp: 10 }, power: 1.8, anim: 'slash', effects: [dot(6, 3, 60)] },
    L('Corte Rubro', 'Crimson Cut', 'Taglio Cremisi', 'Corte Carmesí', '紅の斬撃'),
    L('A espada do capitão deixa feridas que não fecham.', 'The captain\'s sword leaves wounds that will not close.', 'La spada del capitano lascia ferite che non si chiudono.', 'La espada del capitán deja heridas que no cierran.', '隊長の剣は塞がらぬ傷を残す。'));
  ek('e_varrick_ordem', { type: 'buff', cost: { sp: 10 }, power: 0, target: 'allAllies', anim: 'buff', effects: [buff('atk', 25, 3), buff('def', 15, 3)] },
    L('Ordem de Comando', 'Command Order', 'Ordine di Comando', 'Orden de Mando', '号令'),
    L('"Formação!" Os soldados ganham +25% de ataque e +15% de defesa.', '"Formation!" Soldiers gain +25% attack and +15% defense.', '"In formazione!" I soldati ottengono +25% attacco e +15% difesa.', '"¡Formación!" Los soldados ganan +25% de ataque y +15% de defensa.', '「陣を組め！」兵の攻撃+25%、防御+15%。'));
  ek('e_varrick_execucao', { cost: { sp: 20 }, power: 2.6, anim: 'heavy', effects: [debuff('def', 25, 3)] },
    L('Sentença do Capitão', 'Captain\'s Sentence', 'Sentenza del Capitano', 'Sentencia del Capitán', '隊長の宣告'),
    L('Um golpe executor que esmaga a guarda do alvo.', 'An executioner\'s blow that shatters the target\'s guard.', 'Un colpo da boia che spezza la guardia del bersaglio.', 'Un golpe de verdugo que rompe la guardia del objetivo.', '処刑人の一撃。相手の守りを砕く。'));
  ek('e_lyra_luz_partida', { type: 'magical', cost: { mp: 16 }, power: 1.5, target: 'allEnemies', anim: 'dark', element: 'dark' },
    L('Luz Partida', 'Broken Light', 'Luce Spezzata', 'Luz Rota', '砕けた光'),
    L('Uma aurora rachada e escura cai sobre todos.', 'A cracked, darkened aurora falls on everyone.', 'Un\'aurora incrinata e oscura cala su tutti.', 'Una aurora agrietada y oscura cae sobre todos.', 'ひび割れた暗いオーロラが全員に降り注ぐ。'));
  ek('e_lyra_lamento', { type: 'debuff', cost: { mp: 12 }, power: 0, target: 'allEnemies', anim: 'debuff', effects: [debuff('atk', 20, 3), debuff('mag', 20, 3), debuff('spd', 10, 3)] },
    L('Lamento de Lyra', 'Lyra\'s Lament', 'Lamento di Lyra', 'Lamento de Lyra', 'リラの嘆き'),
    L('"Por que você não veio, Aren?" A tristeza enfraquece todos.', '"Why didn\'t you come, Aren?" Sorrow weakens everyone.', '"Perché non sei venuto, Aren?" Il dolore indebolisce tutti.', '"¿Por qué no viniste, Aren?" La tristeza debilita a todos.', '「どうして来てくれなかったの、アレン？」悲しみが全員を弱らせる。'));
  ek('e_lyra_lagrimas', { type: 'heal', cost: { mp: 14 }, power: 1.2, target: 'self', anim: 'heal', element: 'dark', effects: [regen('hp', 5, 3)] },
    L('Lágrimas de Cinza', 'Ashen Tears', 'Lacrime di Cenere', 'Lágrimas de Ceniza', '灰の涙'),
    L('Lágrimas cinzentas curam as feridas de Lyra.', 'Grey tears mend Lyra\'s wounds.', 'Lacrime grigie curano le ferite di Lyra.', 'Lágrimas grises curan las heridas de Lyra.', '灰色の涙がリラの傷を癒す。'));
  ek('e_lyra_eco_irmao', { type: 'magical', cost: { mp: 18 }, power: 2.2, anim: 'holy', element: 'holy', effects: [stun(1, 25)] },
    L('Eco da Irmã', 'Sister\'s Echo', 'Eco della Sorella', 'Eco de la Hermana', '姉のこだま'),
    L('Uma lembrança luminosa que fere e paralisa.', 'A luminous memory that wounds and paralyzes.', 'Un ricordo luminoso che ferisce e paralizza.', 'Un recuerdo luminoso que hiere y paraliza.', '光る記憶が傷つけ、身をすくませる。'));
  ek('e_caelum_bencao', { type: 'heal', cost: { mp: 16 }, power: 1.4, target: 'self', anim: 'holy', element: 'holy', effects: [regen('hp', 4, 3), cleanse()] },
    L('Bênção Fingida', 'Feigned Blessing', 'Benedizione Finta', 'Bendición Fingida', '偽りの祝福'),
    L('A mesma prece que um dia curou Aren, agora usada contra ele.', 'The same prayer that once healed Aren, now turned against him.', 'La stessa preghiera che un tempo curò Aren, ora rivolta contro di lui.', 'La misma plegaria que un día curó a Aren, ahora usada en su contra.', 'かつてアレンを癒した祈りが、今は彼に牙をむく。'));
  ek('e_caelum_sermao', { type: 'debuff', cost: { mp: 14 }, power: 0, target: 'allEnemies', anim: 'debuff', element: 'dark', effects: [debuff('atk', 20, 3), debuff('res', 20, 3)] },
    L('Sermão do Crepúsculo', 'Dusk Sermon', 'Sermone del Crepuscolo', 'Sermón del Ocaso', '黄昏の説法'),
    L('Palavras calmas que pesam como chumbo: -20% de ataque e resistência.', 'Calm words that weigh like lead: -20% attack and resistance.', 'Parole calme che pesano come piombo: -20% attacco e resistenza.', 'Palabras serenas que pesan como plomo: -20% de ataque y resistencia.', '鉛のように重い穏やかな言葉。攻撃・魔防-20%。'));
  ek('e_caelum_cinza_sagrada', { type: 'magical', cost: { mp: 18 }, power: 1.6, target: 'allEnemies', anim: 'dark', element: 'dark' },
    L('Cinza Sagrada', 'Sacred Ash', 'Cenere Sacra', 'Ceniza Sagrada', '聖灰'),
    L('Cinzas brancas caem como neve e queimam.', 'White ash falls like snow, and burns.', 'Cenere bianca cade come neve, e brucia.', 'Ceniza blanca cae como nieve, y quema.', '雪のように降る白い灰が肌を焼く。'));
  ek('e_caelum_noite_cinzenta', { type: 'magical', cost: { mp: 30 }, power: 2.2, target: 'allEnemies', anim: 'dark', element: 'dark', effects: [debuff('spd', 20, 3)] },
    L('Noite Cinzenta', 'Grey Night', 'Notte Grigia', 'Noche Gris', '灰色の夜'),
    L('Caelum recria a noite em que Lyra desapareceu.', 'Caelum recreates the night Lyra vanished.', 'Caelum ricrea la notte in cui Lyra scomparve.', 'Caelum recrea la noche en que Lyra desapareció.', 'リラが消えたあの夜をカエルムが再現する。'));
  ek('e_caelum_eclipse', { type: 'debuff', cost: { mp: 20 }, power: 0, target: 'allEnemies', anim: 'dark', element: 'dark', effects: [stun(1, 30), debuff('def', 20, 3)] },
    L('Eclipse', 'Eclipse', 'Eclissi', 'Eclipse', '日蝕'),
    L('A luz se apaga. Todos podem ficar atordoados.', 'The light goes out. Everyone may be stunned.', 'La luce si spegne. Tutti possono restare storditi.', 'La luz se apaga. Todos pueden quedar aturdidos.', '光が消える。全員が気絶することがある。'));
  ek('e_caelum_veu', { type: 'buff', cost: { mp: 16 }, power: 0, target: 'self', anim: 'shield', element: 'dark', effects: [buff('def', 40, 3), buff('res', 40, 3), cleanse()] },
    L('Véu do Arauto', 'Herald\'s Veil', 'Velo dell\'Araldo', 'Velo del Heraldo', '先触れのヴェール'),
    L('Um manto de cinzas envolve o Arauto e apaga suas fraquezas.', 'A mantle of ash wraps the Herald and erases its weaknesses.', 'Un manto di cenere avvolge l\'Araldo e ne cancella le debolezze.', 'Un manto de ceniza envuelve al Heraldo y borra sus debilidades.', '灰の外套が先触れを包み、弱体を消し去る。'));
  ek('e_caelum_arauto', { type: 'magical', cost: { mp: 40 }, power: 3.0, target: 'allEnemies', anim: 'dark', element: 'dark', effects: [dot(6, 3, 60)] },
    L('Fim da Aurora', 'Aurora\'s End', 'Fine dell\'Aurora', 'Fin de la Aurora', 'オーロラの終焉'),
    L('A verdadeira forma do Arauto devora a luz do céu.', 'The Herald\'s true form devours the light of the sky.', 'La vera forma dell\'Araldo divora la luce del cielo.', 'La verdadera forma del Heraldo devora la luz del cielo.', '先触れの真の姿が空の光を喰らう。'));
  ek('e_caelum_lanca_vazio', { type: 'magical', cost: { mp: 20 }, power: 2.6, anim: 'dark', element: 'dark', effects: [debuff('res', 25, 3)] },
    L('Lança do Vazio', 'Void Lance', 'Lancia del Vuoto', 'Lanza del Vacío', '虚無の槍'),
    L('Uma lança de nada que perfura a alma.', 'A spear of nothing that pierces the soul.', 'Una lancia di nulla che trafigge l\'anima.', 'Una lanza de nada que atraviesa el alma.', '魂を貫く虚無の槍。'));

  G.DATA.skills = skills;

  const tree = (list) => list.map((e) => ({
    skill: e[0],
    req: { level: e[1], skills: e[2] || [] },
    cost: e[3] === undefined ? 1 : e[3],
    starter: e[3] === 0
  }));

  G.DATA.skillTrees = {
    aren: tree([
      ['aren_corte_firme', 1, [], 0],
      ['aren_faisca', 1, [], 0],
      ['aren_lamina_rubra', 2, ['aren_corte_firme']],
      ['aren_coragem', 3],
      ['aren_lampejo', 4, ['aren_faisca']],
      ['aren_marca_solar', 6, ['aren_lampejo']],
      ['aren_promessa', 9, ['aren_coragem']],
      ['aren_clarao', 12, ['aren_marca_solar']],
      ['aren_onda_brasas', 15, ['aren_lamina_rubra', 'aren_lampejo']],
      ['aren_chama_aurora', 22, ['aren_onda_brasas', 'aren_promessa']]
    ]),
    brann: tree([
      ['brann_golpe_escudo', 1, [], 0],
      ['brann_provocar', 1, [], 0],
      ['brann_muralha', 2],
      ['brann_quebra_armadura', 4, ['brann_golpe_escudo']],
      ['brann_segundo_folego', 6, ['brann_muralha']],
      ['brann_martelo_sagrado', 7],
      ['brann_rugido', 9, ['brann_provocar']],
      ['brann_baluarte', 11, ['brann_muralha']],
      ['brann_terremoto', 15, ['brann_quebra_armadura']],
      ['brann_juramento', 22, ['brann_baluarte', 'brann_terremoto']]
    ]),
    sef: tree([
      ['sef_punhalada', 1, [], 0],
      ['sef_areia_olhos', 1, [], 0],
      ['sef_lamina_venenosa', 2, ['sef_punhalada']],
      ['sef_foco_letal', 4],
      ['sef_rajada', 6, ['sef_punhalada']],
      ['sef_lamina_sombria', 8],
      ['sef_bomba_fumaca', 10, ['sef_areia_olhos']],
      ['sef_nuvem_toxica', 13, ['sef_lamina_venenosa']],
      ['sef_execucao', 20, ['sef_rajada', 'sef_foco_letal']]
    ]),
    mira: tree([
      ['mira_raio_arcano', 1, [], 0],
      ['mira_toque_cura', 1, [], 0],
      ['mira_cura', 2, ['mira_toque_cura']],
      ['mira_golpe_cajado', 3],
      ['mira_escudo_luz', 5],
      ['mira_maldicao', 7, ['mira_raio_arcano']],
      ['mira_cura_coletiva', 10, ['mira_cura']],
      ['mira_nevoa_gelida', 12, ['mira_maldicao']],
      ['mira_bencao', 14, ['mira_escudo_luz']],
      ['mira_julgamento', 20, ['mira_nevoa_gelida', 'mira_bencao']]
    ]),
    kael: tree([
      ['kael_tiro_rapido', 1, [], 0],
      ['kael_olho_aguia', 1, [], 0],
      ['kael_marcar_presa', 3],
      ['kael_flecha_perfurante', 4, ['kael_tiro_rapido']],
      ['kael_flecha_vento', 6],
      ['kael_grito_cacada', 9, ['kael_olho_aguia']],
      ['kael_chuva_flechas', 11, ['kael_flecha_perfurante']],
      ['kael_flechas_enredantes', 13, ['kael_marcar_presa']],
      ['kael_flecha_trovao', 16, ['kael_flecha_vento']],
      ['kael_tiro_nobre', 22, ['kael_chuva_flechas', 'kael_grito_cacada']]
    ]),
    tova: tree([
      ['tova_martelada', 1, [], 0],
      ['tova_gargalhada', 1, [], 0],
      ['tova_esmagar', 2, ['tova_martelada']],
      ['tova_quebra_ossos', 4],
      ['tova_forja_ardente', 6],
      ['tova_brado_forja', 9, ['tova_gargalhada']],
      ['tova_intimidar', 11, ['tova_quebra_ossos']],
      ['tova_redemoinho', 14, ['tova_esmagar']],
      ['tova_golpe_titanico', 22, ['tova_redemoinho', 'tova_brado_forja']]
    ])
  };
})();
