(function () {
  const G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  const make = (id, def) => Object.assign({ id }, def);

  G.DATA.classes = {
    spellblade: make('spellblade', {
      name: L('Lâmina Arcana', 'Spellblade', 'Lama Arcana', 'Hoja Arcana', '魔法剣士'),
      desc: L(
        'Combina esgrima e magia de luz e fogo. Versátil, equilibrado e cheio de potencial.',
        'Blends swordplay with light and fire magic. Versatile, balanced and full of potential.',
        'Unisce scherma e magia di luce e fuoco. Versatile, equilibrato e pieno di potenziale.',
        'Combina esgrima con magia de luz y fuego. Versátil, equilibrado y lleno de potencial.',
        '剣技と光・炎の魔法を併せ持つ。万能でバランスがよく、大きな可能性を秘めている。'
      ),
      role: 'bruiser',
      weaponTypes: ['sword', 'staff'],
      base: { hp: 120, mp: 40, sp: 35, atk: 12, mag: 11, def: 9, res: 9, spd: 10, crit: 5 },
      growth: { hp: 14, mp: 4.5, sp: 3, atk: 2.4, mag: 2.3, def: 1.7, res: 1.7, spd: 1.2, crit: 0.15 },
      regen: { hp: 0.02, mp: 0.04, sp: 0.05 },
      starter: { weapon: 'espada_treino', clothes: 'roupa_aprendiz' },
      color: '#ffb84a',
      icon: 'orb'
    }),
    knight: make('knight', {
      name: L('Cavaleiro', 'Knight', 'Cavaliere', 'Caballero', 'ナイト'),
      desc: L(
        'Guerreiro disciplinado de espada e escudo. Resiste bem e golpeia com firmeza.',
        'A disciplined warrior of sword and shield. Endures well and strikes steadily.',
        'Guerriero disciplinato di spada e scudo. Resiste bene e colpisce con fermezza.',
        'Guerrero disciplinado de espada y escudo. Resiste bien y golpea con firmeza.',
        '剣と盾を操る規律正しい戦士。打たれ強く、確実に攻撃する。'
      ),
      role: 'tank',
      weaponTypes: ['sword', 'shield'],
      base: { hp: 140, mp: 20, sp: 40, atk: 13, mag: 5, def: 13, res: 9, spd: 8, crit: 4 },
      growth: { hp: 17, mp: 2, sp: 3.5, atk: 2.5, mag: 0.8, def: 2.3, res: 1.6, spd: 0.9, crit: 0.1 },
      regen: { hp: 0.03, mp: 0.02, sp: 0.05 },
      starter: { weapon: 'espada_ferro', armor: 'cota_malha' },
      color: '#8fb3d9',
      icon: 'shield'
    }),
    tank: make('tank', {
      name: L('Guardião', 'Guardian', 'Guardiano', 'Guardián', 'ガーディアン'),
      desc: L(
        'Muralha viva que atrai os inimigos e protege o grupo com o escudo.',
        'A living wall that draws enemies in and shields the party.',
        'Un muro vivente che attira i nemici e protegge il gruppo con lo scudo.',
        'Una muralla viviente que atrae a los enemigos y protege al grupo con su escudo.',
        '敵を引きつけ、盾で仲間を守る生きた城壁。'
      ),
      role: 'tank',
      weaponTypes: ['shield', 'axe', 'sword'],
      base: { hp: 170, mp: 15, sp: 45, atk: 10, mag: 4, def: 16, res: 12, spd: 6, crit: 3 },
      growth: { hp: 21, mp: 1.5, sp: 3.8, atk: 1.8, mag: 0.6, def: 2.9, res: 2.2, spd: 0.7, crit: 0.08 },
      regen: { hp: 0.04, mp: 0.02, sp: 0.05 },
      starter: { weapon: 'escudo_madeira', armor: 'couraca_couro' },
      color: '#7a8f5a',
      icon: 'shield'
    }),
    assassin: make('assassin', {
      name: L('Assassina', 'Assassin', 'Assassina', 'Asesina', 'アサシン'),
      desc: L(
        'Rápida e letal. Usa venenos, golpes múltiplos e críticos devastadores.',
        'Fast and lethal. Uses poisons, flurries of blows and devastating criticals.',
        'Rapida e letale. Usa veleni, colpi multipli e critici devastanti.',
        'Rápida y letal. Usa venenos, golpes múltiples y críticos devastadores.',
        '素早く致命的。毒と連撃、強烈な会心の一撃を操る。'
      ),
      role: 'assassin',
      weaponTypes: ['dagger', 'sword'],
      base: { hp: 95, mp: 20, sp: 45, atk: 14, mag: 6, def: 7, res: 7, spd: 15, crit: 12 },
      growth: { hp: 11, mp: 1.8, sp: 4, atk: 2.7, mag: 0.9, def: 1.2, res: 1.2, spd: 1.8, crit: 0.3 },
      regen: { hp: 0.02, mp: 0.03, sp: 0.07 },
      starter: { weapon: 'adaga_ferro', clothes: 'tunica_viajante' },
      color: '#9a5cc9',
      icon: 'dagger'
    }),
    bruiser: make('bruiser', {
      name: L('Brutamontes', 'Bruiser', 'Picchiatore', 'Rompedora', 'ブルーザー'),
      desc: L(
        'Força bruta em estado puro. Golpes pesados que custam vigor e quebram armaduras.',
        'Raw strength. Heavy blows that cost vigor and shatter armor.',
        'Forza bruta allo stato puro. Colpi pesanti che costano vigore e spezzano armature.',
        'Fuerza bruta en estado puro. Golpes pesados que cuestan vigor y rompen armaduras.',
        '純粋な怪力。気力を消費する重い一撃で鎧を砕く。'
      ),
      role: 'bruiser',
      weaponTypes: ['axe', 'sword'],
      base: { hp: 150, mp: 10, sp: 50, atk: 16, mag: 3, def: 10, res: 6, spd: 8, crit: 7 },
      growth: { hp: 18, mp: 1, sp: 4.5, atk: 3, mag: 0.4, def: 1.8, res: 1.1, spd: 1, crit: 0.18 },
      regen: { hp: 0.03, mp: 0.01, sp: 0.06 },
      starter: { weapon: 'machado_lenhador', armor: 'couraca_couro' },
      color: '#d9603b',
      icon: 'axe'
    }),
    mage: make('mage', {
      name: L('Maga', 'Mage', 'Maga', 'Maga', 'メイジ'),
      desc: L(
        'Estudiosa das artes arcanas. Domina os elementos e enfraquece inimigos.',
        'A scholar of the arcane arts. Commands the elements and weakens foes.',
        'Studiosa delle arti arcane. Domina gli elementi e indebolisce i nemici.',
        'Estudiosa de las artes arcanas. Domina los elementos y debilita a los enemigos.',
        '秘術を学ぶ者。元素を操り、敵を弱体化させる。'
      ),
      role: 'mage',
      weaponTypes: ['staff'],
      base: { hp: 85, mp: 70, sp: 20, atk: 5, mag: 16, def: 6, res: 12, spd: 9, crit: 5 },
      growth: { hp: 9.5, mp: 7, sp: 1.5, atk: 0.8, mag: 3.1, def: 1.1, res: 2.3, spd: 1.1, crit: 0.12 },
      regen: { hp: 0.02, mp: 0.06, sp: 0.03 },
      starter: { weapon: 'cajado_carvalho', clothes: 'roupa_aprendiz' },
      color: '#4aa3ff',
      icon: 'orb'
    }),
    ranger: make('ranger', {
      name: L('Patrulheiro', 'Ranger', 'Ramingo', 'Explorador', 'レンジャー'),
      desc: L(
        'Arqueiro preciso que marca alvos e cobre o campo com chuvas de flechas.',
        'A precise archer who marks targets and blankets the field with arrows.',
        'Arciere preciso che marca i bersagli e copre il campo con piogge di frecce.',
        'Arquero preciso que marca objetivos y cubre el campo con lluvias de flechas.',
        '標的に印をつけ、矢の雨で戦場を覆う精密な射手。'
      ),
      role: 'ranger',
      weaponTypes: ['bow', 'dagger'],
      base: { hp: 105, mp: 30, sp: 40, atk: 13, mag: 7, def: 8, res: 8, spd: 13, crit: 10 },
      growth: { hp: 12, mp: 2.5, sp: 3.6, atk: 2.6, mag: 1, def: 1.4, res: 1.4, spd: 1.6, crit: 0.25 },
      regen: { hp: 0.02, mp: 0.03, sp: 0.06 },
      starter: { weapon: 'arco_curto', clothes: 'tunica_viajante' },
      color: '#5fbf6a',
      icon: 'bow'
    }),
    cleric: make('cleric', {
      name: L('Clériga', 'Cleric', 'Chierica', 'Clériga', 'クレリック'),
      desc: L(
        'Canaliza a luz para curar, proteger e purificar aliados.',
        'Channels light to heal, protect and purify allies.',
        'Incanala la luce per curare, proteggere e purificare gli alleati.',
        'Canaliza la luz para curar, proteger y purificar a los aliados.',
        '光を導き、仲間を癒し、守り、浄化する。'
      ),
      role: 'support',
      weaponTypes: ['staff', 'shield'],
      base: { hp: 110, mp: 60, sp: 25, atk: 7, mag: 14, def: 9, res: 14, spd: 9, crit: 3 },
      growth: { hp: 13, mp: 6, sp: 2, atk: 1, mag: 2.7, def: 1.6, res: 2.5, spd: 1, crit: 0.08 },
      regen: { hp: 0.03, mp: 0.06, sp: 0.03 },
      starter: { weapon: 'cajado_carvalho', clothes: 'roupa_aprendiz' },
      color: '#f2e6a0',
      icon: 'cross'
    }),
    beast: make('beast', {
      name: L('Fera', 'Beast', 'Bestia', 'Bestia', '獣'),
      desc: L(
        'Criatura selvagem movida por instinto, garras e presas.',
        'A wild creature driven by instinct, claws and fangs.',
        'Creatura selvaggia mossa da istinto, artigli e zanne.',
        'Criatura salvaje movida por instinto, garras y colmillos.',
        '本能と爪と牙で戦う野生の獣。'
      ),
      role: 'assassin',
      weaponTypes: [],
      base: { hp: 130, mp: 10, sp: 40, atk: 14, mag: 3, def: 9, res: 6, spd: 12, crit: 8 },
      growth: { hp: 15, mp: 1, sp: 3.5, atk: 2.6, mag: 0.5, def: 1.5, res: 1, spd: 1.4, crit: 0.2 },
      regen: { hp: 0.03, mp: 0.01, sp: 0.06 },
      starter: {},
      color: '#8a6a4a',
      icon: 'dagger'
    }),
    summoner: make('summoner', {
      name: L('Invocador', 'Summoner', 'Evocatore', 'Invocador', '召喚士'),
      desc: L(
        'Conjura espíritos e sombras que lutam e fortalecem seus aliados.',
        'Calls forth spirits and shadows that fight and empower its allies.',
        'Evoca spiriti e ombre che combattono e potenziano i suoi alleati.',
        'Invoca espíritus y sombras que luchan y fortalecen a sus aliados.',
        '精霊や影を呼び出し、戦わせ、味方を強化する。'
      ),
      role: 'summoner',
      weaponTypes: ['staff'],
      base: { hp: 95, mp: 65, sp: 20, atk: 6, mag: 15, def: 7, res: 12, spd: 9, crit: 4 },
      growth: { hp: 11, mp: 6.5, sp: 1.5, atk: 0.9, mag: 2.9, def: 1.2, res: 2.1, spd: 1, crit: 0.1 },
      regen: { hp: 0.02, mp: 0.06, sp: 0.03 },
      starter: { weapon: 'cajado_carvalho' },
      color: '#5a3d8a',
      icon: 'orb'
    })
  };
})();
