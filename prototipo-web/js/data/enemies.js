(function () {
  const G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  const ARCH = {
    tank: { hp: 1.4, mp: 0.8, sp: 1.2, atk: 0.85, mag: 0.6, def: 1.5, res: 1.1, spd: 0.75, crit: 3 },
    assassin: { hp: 0.8, mp: 0.8, sp: 1.2, atk: 1.15, mag: 0.6, def: 0.8, res: 0.8, spd: 1.35, crit: 12 },
    bruiser: { hp: 1.15, mp: 0.7, sp: 1.3, atk: 1.15, mag: 0.5, def: 1.05, res: 0.85, spd: 0.9, crit: 6 },
    mage: { hp: 0.8, mp: 1.6, sp: 0.6, atk: 0.6, mag: 1.25, def: 0.75, res: 1.3, spd: 1, crit: 4 },
    ranger: { hp: 0.9, mp: 0.9, sp: 1.2, atk: 1.1, mag: 0.8, def: 0.85, res: 0.9, spd: 1.15, crit: 9 },
    cleric: { hp: 0.95, mp: 1.6, sp: 0.7, atk: 0.6, mag: 1.05, def: 0.9, res: 1.25, spd: 0.95, crit: 3 },
    beast: { hp: 1, mp: 0.6, sp: 1.3, atk: 1.1, mag: 0.6, def: 0.9, res: 0.7, spd: 1.2, crit: 8 }
  };

  const EARLY_POWER = [0.5, 0.5, 0.5, 0.55, 0.55, 0.55, 0.6, 0.7, 0.8];

  const xpFor = (lv) => Math.round((20 * Math.pow(lv, 1.6) + 15 * lv) / 6);
  const goldFor = (lv) => Math.round(5 + lv * 4.2);

  const statsFor = (lv, classId, tweak) => {
    const a = ARCH[classId] || ARCH.bruiser;
    const t = tweak || {};
    const m = (k) => a[k] * (t[k] || 1);
    return {
      hp: Math.round((32 + lv * 16) * m('hp')),
      mp: Math.round((14 + lv * 4) * m('mp')),
      sp: Math.round((14 + lv * 3) * m('sp')),
      atk: Math.round((6 + lv * 2.6) * m('atk')),
      mag: Math.round((6 + lv * 2.6) * m('mag')),
      def: Math.round((3 + lv * 1.6) * m('def')),
      res: Math.round((3 + lv * 1.6) * m('res')),
      spd: Math.round((6 + lv * 1.1) * m('spd')),
      crit: Math.round(a.crit * (t.crit || 1))
    };
  };

  const mob = (id, def) => {
    const lv = def.level;
    const out = Object.assign({
      id,
      boss: false,
      weak: [],
      resist: [],
      drops: [],
      xp: Math.round(xpFor(lv) * (def.xpMult || 1)),
      gold: Math.round(goldFor(lv) * (def.goldMult || 1))
    }, def);
    out.stats = Object.assign({}, def.stats || statsFor(lv, def.classId, def.tweak));
    const early = lv < EARLY_POWER.length ? EARLY_POWER[Math.max(0, lv)] : 1;
    if (early < 1) {
      out.stats.atk = Math.max(1, Math.round(out.stats.atk * early));
      out.stats.mag = Math.max(1, Math.round(out.stats.mag * early));
    }
    delete out.tweak;
    delete out.xpMult;
    delete out.goldMult;
    return out;
  };

  const boss = (id, def) => mob(id, Object.assign({ boss: true }, def));

  G.DATA.enemies = {
    limo_tutorial: mob('limo_tutorial', {
      name: L('Limo Sonolento', 'Drowsy Slime', 'Melma Assonnata', 'Limo Somnoliento', 'ねむたいスライム'),
      desc: L('Um limo tão preguiçoso que boceja entre os golpes. Perfeito para treinar.', 'A slime so lazy it yawns between blows. Perfect for practice.', 'Una melma così pigra che sbadiglia tra un colpo e l\'altro. Perfetta per allenarsi.', 'Un limo tan perezoso que bosteza entre golpes. Perfecto para entrenar.', '攻撃の合間にあくびをするほど怠けたスライム。練習相手にぴったり。'),
      classId: 'bruiser', level: 1, ai: 'random',
      stats: { hp: 130, mp: 0, sp: 10, atk: 8, mag: 2, def: 2, res: 2, spd: 4, crit: 0 },
      skills: ['e_golpe_lodo'],
      sprite: { type: 'slime', colors: ['#9fe8a8', '#2f5a3a', '#ffffff'], size: 1 },
      xp: 18, gold: 10, drops: [{ item: 'pocao_menor', chance: 1 }],
      region: 'vila_aurora', weak: ['fire']
    }),

    limo_orvalho: mob('limo_orvalho', {
      name: L('Limo de Orvalho', 'Dew Slime', 'Melma di Rugiada', 'Limo de Rocío', '露スライム'),
      desc: L('Gotas de orvalho que ganharam vontade própria ao tocar as cinzas.', 'Dew drops that gained a will of their own after touching the ash.', 'Gocce di rugiada che hanno preso vita toccando la cenere.', 'Gotas de rocío que cobraron voluntad propia al tocar la ceniza.', '灰に触れて意志を持った朝露のしずく。'),
      classId: 'bruiser', level: 1, ai: 'random',
      skills: ['e_golpe_lodo', 'e_acido'],
      sprite: { type: 'slime', colors: ['#7fd8ff', '#24406a', '#ffffff'], size: 1 },
      drops: [{ item: 'pocao_menor', chance: 0.25 }, { item: 'panaceia', chance: 0.06 }],
      region: 'trilha_vagalumes', weak: ['fire', 'thunder'], resist: ['ice']
    }),
    morcego_vaga: mob('morcego_vaga', {
      name: L('Morcego Vagante', 'Drifting Bat', 'Pipistrello Errante', 'Murciélago Errante', 'さまよいコウモリ'),
      desc: L('Voa em zigue-zague e rouba o fôlego de quem passa.', 'Flies in zigzags and steals the breath of passersby.', 'Vola a zigzag e ruba il fiato ai passanti.', 'Vuela en zigzag y roba el aliento a quien pasa.', 'ジグザグに飛び、通りがかる者の息を奪う。'),
      classId: 'assassin', level: 2, ai: 'aggressive',
      skills: ['e_mordida', 'e_guincho'],
      sprite: { type: 'bat', colors: ['#5b3a8c', '#ffd66b', '#d4607a'], size: 1 },
      drops: [{ item: 'eter_menor', chance: 0.12 }],
      region: 'trilha_vagalumes', weak: ['wind']
    }),
    broto_espinho: mob('broto_espinho', {
      name: L('Broto Espinhento', 'Thorny Sprout', 'Germoglio Spinoso', 'Brote Espinoso', 'トゲの芽'),
      desc: L('Uma planta que aprendeu a se defender cedo demais.', 'A plant that learned to defend itself far too early.', 'Una pianta che ha imparato a difendersi troppo presto.', 'Una planta que aprendió a defenderse demasiado pronto.', '早すぎるうちに身を守ることを覚えた植物。'),
      classId: 'tank', level: 2, ai: 'tank',
      skills: ['e_espinhos', 'e_esporos'],
      sprite: { type: 'plant', colors: ['#5fb35a', '#ff8fb0', '#ffd66b'], size: 1 },
      drops: [{ item: 'erva_regenerante', chance: 0.18 }],
      region: 'trilha_vagalumes', weak: ['fire'], resist: ['wind']
    }),
    lobinho_cinza: mob('lobinho_cinza', {
      name: L('Lobinho Cinzento', 'Grey Pup', 'Lupacchiotto Grigio', 'Lobezno Gris', '灰色の子狼'),
      desc: L('Filhote da alcateia do bosque. Morde mais do que aparenta.', 'A cub from the forest pack. Bites harder than it looks.', 'Cucciolo del branco del bosco. Morde più di quanto sembri.', 'Cachorro de la manada del bosque. Muerde más de lo que aparenta.', '森の群れの子狼。見た目より噛む力が強い。'),
      classId: 'assassin', level: 3, ai: 'aggressive',
      skills: ['e_mordida', 'e_uivo'],
      sprite: { type: 'wolf', colors: ['#a49cb8', '#ffb347', '#f0e8f8'], size: 1 },
      drops: [{ item: 'tonico', chance: 0.14 }],
      region: 'trilha_vagalumes', weak: ['fire']
    }),
    vagalume_cinza: mob('vagalume_cinza', {
      name: L('Vagalume Apagado', 'Dimmed Firefly', 'Lucciola Spenta', 'Luciérnaga Apagada', '消えかけの蛍'),
      desc: L('Um espírito de luz que as cinzas quase apagaram. Brilha com tristeza.', 'A spirit of light the ash nearly snuffed out. It glows with sorrow.', 'Uno spirito di luce che la cenere ha quasi spento. Brilla di tristezza.', 'Un espíritu de luz que la ceniza casi apagó. Brilla con tristeza.', '灰にほとんど消された光の精。悲しげに瞬く。'),
      classId: 'mage', level: 3, ai: 'caster',
      skills: ['e_toque_espectral', 'e_drenar'],
      sprite: { type: 'spirit', colors: ['#d8ff8a', '#ffffff', '#5b3a8c'], size: 1 },
      drops: [{ item: 'eter_menor', chance: 0.15 }],
      region: 'trilha_vagalumes', weak: ['holy'], resist: ['dark']
    }),

    lobo_cinzento: mob('lobo_cinzento', {
      name: L('Lobo-Cinzento', 'Ashen Wolf', 'Lupo Cenerino', 'Lobo Ceniciento', '灰狼'),
      desc: L('Os olhos ardem como brasa. A alcateia segue o Alfa sem questionar.', 'Its eyes burn like embers. The pack follows the Alpha without question.', 'Gli occhi ardono come braci. Il branco segue l\'Alfa senza esitare.', 'Sus ojos arden como brasas. La manada sigue al Alfa sin dudar.', '目は熾火のように燃える。群れはアルファに黙って従う。'),
      classId: 'assassin', level: 5, ai: 'aggressive',
      skills: ['e_mordida', 'e_garra_feroz', 'e_uivo'],
      sprite: { type: 'wolf', colors: ['#7a7393', '#ff7a3d', '#e8e0f0'], size: 1 },
      drops: [{ item: 'tonico', chance: 0.15 }, { item: 'pocao_menor', chance: 0.2 }],
      region: 'bosque_sussurrante', weak: ['fire']
    }),
    cogumelo_sussurro: mob('cogumelo_sussurro', {
      name: L('Cogumelo Sussurrante', 'Whispering Shroom', 'Fungo Sussurrante', 'Hongo Susurrante', 'ささやきキノコ'),
      desc: L('Dizem que repete segredos de quem dormiu no bosque.', 'They say it repeats the secrets of those who slept in the forest.', 'Dicono che ripeta i segreti di chi ha dormito nel bosco.', 'Dicen que repite los secretos de quien durmió en el bosque.', '森で眠った者の秘密を繰り返すという。'),
      classId: 'cleric', level: 4, ai: 'support',
      skills: ['e_esporos', 'e_cura_sombria', 'e_espinhos'],
      sprite: { type: 'plant', colors: ['#b45cff', '#ffd6f0', '#ffd66b'], size: 1 },
      drops: [{ item: 'panaceia', chance: 0.18 }, { item: 'erva_regenerante', chance: 0.12 }],
      region: 'bosque_sussurrante', weak: ['fire'], resist: ['dark']
    }),
    bandido_trilha: mob('bandido_trilha', {
      name: L('Bandido da Trilha', 'Trail Bandit', 'Bandito del Sentiero', 'Bandido del Sendero', '街道の盗賊'),
      desc: L('Vive de assaltar viajantes que fogem das cinzas.', 'Lives off robbing travelers who flee the ash.', 'Vive derubando i viaggiatori in fuga dalla cenere.', 'Vive de asaltar a viajeros que huyen de la ceniza.', '灰から逃れる旅人を襲って暮らしている。'),
      classId: 'assassin', level: 5, ai: 'aggressive', goldMult: 1.6,
      skills: ['e_corte_bandido', 'e_faca_envenenada'],
      sprite: { type: 'bandit', colors: ['#6b3a3a', '#2f2a3a', '#c9a24a'], size: 1 },
      drops: [{ item: 'pocao', chance: 0.1 }, { item: 'bomba_fogo', chance: 0.08 }],
      region: 'bosque_sussurrante'
    }),
    espirito_folha: mob('espirito_folha', {
      name: L('Espírito das Folhas', 'Leaf Spirit', 'Spirito delle Foglie', 'Espíritu de las Hojas', '木の葉の精'),
      desc: L('O vento do bosque com raiva. Murmura nomes esquecidos.', 'The forest wind, angry. It murmurs forgotten names.', 'Il vento del bosco, adirato. Mormora nomi dimenticati.', 'El viento del bosque, enfadado. Murmura nombres olvidados.', '怒れる森の風。忘れられた名を呟く。'),
      classId: 'mage', level: 6, ai: 'caster',
      skills: ['e_toque_espectral', 'e_drenar', 'e_veu_cinzas'],
      sprite: { type: 'spirit', colors: ['#8affc1', '#ffffff', '#2f6a4a'], size: 1 },
      drops: [{ item: 'eter_menor', chance: 0.2 }],
      region: 'bosque_sussurrante', weak: ['holy', 'fire'], resist: ['dark', 'wind']
    }),
    javali_cinza: mob('javali_cinza', {
      name: L('Javali de Cinzas', 'Ash Boar', 'Cinghiale di Cenere', 'Jabalí de Ceniza', '灰の猪'),
      desc: L('Investe contra tudo que se move. E contra o que não se move também.', 'Charges at anything that moves. And at what does not, too.', 'Carica tutto ciò che si muove. E anche ciò che non si muove.', 'Embiste contra todo lo que se mueve. Y contra lo que no, también.', '動くものに突進する。動かないものにも。'),
      classId: 'bruiser', level: 6, ai: 'aggressive',
      skills: ['e_investida', 'e_mordida'],
      sprite: { type: 'beast', colors: ['#6a5a5a', '#f0e6d0', '#ff7a3d'], size: 1 },
      drops: [{ item: 'cha_vigor', chance: 0.15 }],
      region: 'bosque_sussurrante', weak: ['ice']
    }),

    morcego_cristal: mob('morcego_cristal', {
      name: L('Morcego de Cristal', 'Crystal Bat', 'Pipistrello di Cristallo', 'Murciélago de Cristal', '水晶コウモリ'),
      desc: L('Suas asas refletem a luz como mil espelhos quebrados.', 'Its wings reflect light like a thousand broken mirrors.', 'Le sue ali riflettono la luce come mille specchi rotti.', 'Sus alas reflejan la luz como mil espejos rotos.', '翼は千の割れた鏡のように光を映す。'),
      classId: 'assassin', level: 8, ai: 'aggressive',
      skills: ['e_mordida', 'e_guincho', 'e_drenar'],
      sprite: { type: 'bat', colors: ['#6fe3ff', '#ff4f6d', '#b6fff2'], size: 1 },
      drops: [{ item: 'eter_menor', chance: 0.2 }],
      region: 'cavernas_cristal', weak: ['thunder'], resist: ['holy']
    }),
    limo_cristal: mob('limo_cristal', {
      name: L('Limo Cristalino', 'Crystalline Slime', 'Melma Cristallina', 'Limo Cristalino', '結晶スライム'),
      desc: L('Engoliu tanto cristal que ficou duro por fora e brilhante por dentro.', 'It swallowed so much crystal it turned hard outside and bright inside.', 'Ha ingoiato tanto cristallo da diventare duro fuori e luminoso dentro.', 'Tragó tanto cristal que se volvió duro por fuera y brillante por dentro.', '水晶を飲み込みすぎて、外は硬く中は輝く。'),
      classId: 'tank', level: 8, ai: 'tank',
      skills: ['e_golpe_lodo', 'e_endurecer', 'e_acido'],
      sprite: { type: 'slime', colors: ['#b6fff2', '#3a6a8a', '#ffffff'], size: 1 },
      drops: [{ item: 'pocao', chance: 0.18 }],
      region: 'cavernas_cristal', weak: ['thunder'], resist: ['ice']
    }),
    golem_seixo: mob('golem_seixo', {
      name: L('Golem de Seixo', 'Pebble Golem', 'Golem di Ciottoli', 'Gólem de Guijarro', '小石のゴーレム'),
      desc: L('Pequeno, teimoso e feito de pedras que caíram do teto.', 'Small, stubborn and made of stones that fell from the ceiling.', 'Piccolo, testardo e fatto di sassi caduti dal soffitto.', 'Pequeño, terco y hecho de piedras caídas del techo.', '小さく頑固で、天井から落ちた石でできている。'),
      classId: 'tank', level: 10, ai: 'tank', xpMult: 1.2,
      skills: ['e_pancada_pedra', 'e_endurecer'],
      sprite: { type: 'golem', colors: ['#8a8299', '#5ef2c9', '#4f8a5a'], size: 1 },
      drops: [{ item: 'extrato_ferro', chance: 0.1 }],
      region: 'cavernas_cristal', weak: ['thunder', 'ice'], resist: ['fire']
    }),
    esqueleto_mineiro: mob('esqueleto_mineiro', {
      name: L('Mineiro Esquecido', 'Forgotten Miner', 'Minatore Dimenticato', 'Minero Olvidado', '忘れられた坑夫'),
      desc: L('Ainda procura o veio de prata que prometeu à família.', 'Still searching for the silver vein he promised his family.', 'Cerca ancora la vena d\'argento promessa alla famiglia.', 'Aún busca la veta de plata que prometió a su familia.', '家族に約束した銀の鉱脈を今も探している。'),
      classId: 'bruiser', level: 9, ai: 'aggressive',
      skills: ['e_osso_lancado', 'e_corte_bandido', 'e_lamento_morto'],
      sprite: { type: 'skeleton', colors: ['#e8dcc0', '#5a4a3a', '#5ef2c9'], size: 1 },
      drops: [{ item: 'pocao', chance: 0.15 }, { item: 'tonico_forte', chance: 0.05 }],
      region: 'cavernas_cristal', weak: ['holy', 'fire'], resist: ['dark', 'ice']
    }),
    escaravelho_cristal: mob('escaravelho_cristal', {
      name: L('Escaravelho Prismático', 'Prismatic Beetle', 'Scarabeo Prismatico', 'Escarabajo Prismático', 'プリズム甲虫'),
      desc: L('Sua carapaça vale uma fortuna. Ele sabe disso.', 'Its shell is worth a fortune. It knows it.', 'Il suo carapace vale una fortuna. Lui lo sa.', 'Su caparazón vale una fortuna. Él lo sabe.', 'その甲殻は大金に値する。本人も承知している。'),
      classId: 'tank', level: 10, ai: 'tank', goldMult: 1.8,
      skills: ['e_mordida', 'e_endurecer', 'e_investida'],
      sprite: { type: 'beast', colors: ['#4aa3ff', '#b6fff2', '#ffd66b'], size: 1 },
      drops: [{ item: 'acido_corrosivo', chance: 0.08 }],
      region: 'cavernas_cristal', weak: ['thunder'], resist: ['holy', 'ice']
    }),
    contrabandista: mob('contrabandista', {
      name: L('Contrabandista', 'Smuggler', 'Contrabbandiere', 'Contrabandista', '密輸人'),
      desc: L('Leva cristais roubados para os navios de Varrick.', 'Hauls stolen crystals to Varrick\'s ships.', 'Porta cristalli rubati alle navi di Varrick.', 'Lleva cristales robados a los barcos de Varrick.', '盗んだ水晶をヴァリックの船へ運んでいる。'),
      classId: 'ranger', level: 11, ai: 'random', goldMult: 1.5,
      skills: ['e_corte_bandido', 'e_faca_envenenada', 'e_flecha_sombria'],
      sprite: { type: 'bandit', colors: ['#3a4a6a', '#2a2a3a', '#ffb347'], size: 1, weapon: 'bow' },
      drops: [{ item: 'bomba_fogo', chance: 0.12 }, { item: 'moeda_sorte', chance: 0.03 }],
      region: 'cavernas_cristal', weak: ['holy']
    }),

    lobo_neve: mob('lobo_neve', {
      name: L('Lobo das Neves', 'Snow Wolf', 'Lupo delle Nevi', 'Lobo de las Nieves', '雪狼'),
      desc: L('Caça em silêncio absoluto. Só se ouve a neve rangendo.', 'Hunts in absolute silence. Only the creak of snow is heard.', 'Caccia in silenzio assoluto. Si sente solo la neve scricchiolare.', 'Caza en silencio absoluto. Solo se oye crujir la nieve.', '完全な静寂の中で狩る。聞こえるのは雪のきしみだけ。'),
      classId: 'assassin', level: 13, ai: 'aggressive',
      skills: ['e_mordida', 'e_garra_feroz', 'e_uivo'],
      sprite: { type: 'wolf', colors: ['#e8f0ff', '#4ad0ff', '#ffffff'], size: 1 },
      drops: [{ item: 'tonico_forte', chance: 0.1 }],
      region: 'picos_gelidos', weak: ['fire'], resist: ['ice']
    }),
    espirito_geada: mob('espirito_geada', {
      name: L('Espírito da Geada', 'Frost Spirit', 'Spirito del Gelo', 'Espíritu de la Escarcha', '霜の精'),
      desc: L('A última respiração de um viajante que não chegou ao topo.', 'The last breath of a traveler who never reached the summit.', 'L\'ultimo respiro di un viaggiatore che non raggiunse la vetta.', 'El último aliento de un viajero que no llegó a la cima.', '頂に辿り着けなかった旅人の最後の吐息。'),
      classId: 'mage', level: 13, ai: 'caster',
      skills: ['e_lanca_gelo', 'e_toque_espectral', 'e_veu_cinzas'],
      sprite: { type: 'spirit', colors: ['#bfe8ff', '#ffffff', '#3a5a9a'], size: 1 },
      drops: [{ item: 'eter', chance: 0.08 }, { item: 'bomba_gelo', chance: 0.06 }],
      region: 'picos_gelidos', weak: ['fire', 'holy'], resist: ['ice', 'dark']
    }),
    urso_gelido: mob('urso_gelido', {
      name: L('Urso Gélido', 'Glacial Bear', 'Orso Glaciale', 'Oso Gélido', '氷河熊'),
      desc: L('Hibernou durante a Noite Cinzenta e acordou com fome de cinco anos.', 'It hibernated through the Grey Night and woke with five years of hunger.', 'Ha ibernato durante la Notte Grigia e si è svegliato con cinque anni di fame.', 'Hibernó durante la Noche Gris y despertó con cinco años de hambre.', '灰色の夜を冬眠で過ごし、五年分の空腹で目覚めた。'),
      classId: 'bruiser', level: 15, ai: 'aggressive', tweak: { hp: 1.2 },
      skills: ['e_garra_feroz', 'e_investida', 'e_endurecer'],
      sprite: { type: 'beast', colors: ['#f0f4ff', '#8ab4d8', '#4ad0ff'], size: 1.5 },
      drops: [{ item: 'pocao_maior', chance: 0.08 }, { item: 'cha_vigor', chance: 0.2 }],
      region: 'picos_gelidos', weak: ['fire'], resist: ['ice']
    }),
    serpe_gelo: mob('serpe_gelo', {
      name: L('Serpe de Gelo', 'Frost Wyvern', 'Viverna di Ghiaccio', 'Sierpe de Hielo', '氷の飛竜'),
      desc: L('Plana entre os picos e congela o que toca com a sombra.', 'Glides between the peaks and freezes what its shadow touches.', 'Plana tra le vette e congela ciò che tocca con l\'ombra.', 'Planea entre los picos y congela lo que toca su sombra.', '峰の間を滑空し、影が触れたものを凍らせる。'),
      classId: 'mage', level: 15, ai: 'caster',
      skills: ['e_lanca_gelo', 'e_mordida', 'e_guincho'],
      sprite: { type: 'drake', colors: ['#8ad8ff', '#e8f8ff', '#3a6aaa'], size: 1.5 },
      drops: [{ item: 'eter', chance: 0.1 }],
      region: 'picos_gelidos', weak: ['fire', 'thunder'], resist: ['ice']
    }),
    cacador_cinza: mob('cacador_cinza', {
      name: L('Caçador Acinzentado', 'Ashen Hunter', 'Cacciatore Cenerino', 'Cazador Ceniciento', '灰の狩人'),
      desc: L('Um caçador que respirou cinzas demais e esqueceu o próprio nome.', 'A hunter who breathed too much ash and forgot his own name.', 'Un cacciatore che ha respirato troppa cenere e ha dimenticato il suo nome.', 'Un cazador que respiró demasiada ceniza y olvidó su propio nombre.', '灰を吸いすぎて自分の名を忘れた狩人。'),
      classId: 'ranger', level: 14, ai: 'random',
      skills: ['e_flecha_sombria', 'e_faca_envenenada', 'e_postura_guarda'],
      sprite: { type: 'humanoid', colors: ['#6a6a7a', '#3a3a4a', '#ff7a3d'], size: 1, weapon: 'bow' },
      drops: [{ item: 'extrato_vento', chance: 0.08 }],
      region: 'picos_gelidos', weak: ['holy']
    }),

    soldado_rubro: mob('soldado_rubro', {
      name: L('Soldado Rubro', 'Red Soldier', 'Soldato Rosso', 'Soldado Rojo', '紅衛兵'),
      desc: L('Elmo vermelho, olhar vazio. Obedece antes de pensar.', 'Red helmet, empty eyes. Obeys before thinking.', 'Elmo rosso, sguardo vuoto. Obbedisce prima di pensare.', 'Yelmo rojo, mirada vacía. Obedece antes de pensar.', '赤い兜に虚ろな目。考える前に従う。'),
      classId: 'tank', level: 16, ai: 'tank',
      skills: ['e_investida', 'e_postura_guarda', 'e_corte_bandido'],
      sprite: { type: 'knight', colors: ['#8b1a1a', '#ffd700', '#b8b8c8'], size: 1 },
      drops: [{ item: 'pocao_maior', chance: 0.08 }, { item: 'extrato_ferro', chance: 0.1 }],
      region: 'fortaleza_rubra', weak: ['thunder']
    }),
    besteiro_rubro: mob('besteiro_rubro', {
      name: L('Besteiro Rubro', 'Red Crossbowman', 'Balestriere Rosso', 'Ballestero Rojo', '紅の弩兵'),
      desc: L('Atira das ameias e nunca erra duas vezes.', 'Shoots from the battlements and never misses twice.', 'Tira dai merli e non sbaglia mai due volte.', 'Dispara desde las almenas y nunca falla dos veces.', '城壁から射ち、二度は外さない。'),
      classId: 'ranger', level: 17, ai: 'aggressive',
      skills: ['e_flecha_sombria', 'e_corte_bandido'],
      sprite: { type: 'humanoid', colors: ['#8b1a1a', '#3a2a2a', '#ffd700'], size: 1, weapon: 'bow' },
      drops: [{ item: 'tonico_forte', chance: 0.12 }],
      region: 'fortaleza_rubra', weak: ['wind']
    }),
    mago_rubro: mob('mago_rubro', {
      name: L('Feiticeiro Rubro', 'Red Sorcerer', 'Stregone Rosso', 'Hechicero Rojo', '紅の魔術師'),
      desc: L('Estudou na Academia de Lumen. Foi expulso por queimar a biblioteca.', 'Studied at the Lumen Academy. Was expelled for burning the library.', 'Ha studiato all\'Accademia di Lumen. Espulso per aver bruciato la biblioteca.', 'Estudió en la Academia de Lumen. Lo expulsaron por quemar la biblioteca.', 'ルーメン学院で学んだが、図書館を燃やして追放された。'),
      classId: 'mage', level: 18, ai: 'caster',
      skills: ['e_bola_fogo', 'e_raio', 'e_veu_cinzas'],
      sprite: { type: 'mage', colors: ['#7a1a2a', '#ff7a3d', '#ffd66b'], size: 1 },
      drops: [{ item: 'eter', chance: 0.12 }, { item: 'extrato_arcano', chance: 0.08 }],
      region: 'fortaleza_rubra', weak: ['ice'], resist: ['fire']
    }),
    cao_guerra: mob('cao_guerra', {
      name: L('Cão de Guerra', 'War Hound', 'Mastino da Guerra', 'Perro de Guerra', '軍用犬'),
      desc: L('Treinado para não soltar. Brann não consegue olhar para ele sem suspirar.', 'Trained never to let go. Brann cannot look at it without sighing.', 'Addestrato a non mollare mai. Brann non riesce a guardarlo senza sospirare.', 'Entrenado para no soltar nunca. Brann no puede mirarlo sin suspirar.', '決して離さぬよう訓練されている。ブランはため息なしに見られない。'),
      classId: 'bruiser', level: 16, ai: 'aggressive',
      skills: ['e_mordida', 'e_garra_feroz', 'e_uivo'],
      sprite: { type: 'wolf', colors: ['#5a3a2a', '#ff4f4f', '#c8a080'], size: 1 },
      drops: [{ item: 'cha_vigor', chance: 0.2 }],
      region: 'fortaleza_rubra', weak: ['fire']
    }),
    sacerdote_rubro: mob('sacerdote_rubro', {
      name: L('Capelão Rubro', 'Red Chaplain', 'Cappellano Rosso', 'Capellán Rojo', '紅の従軍司祭'),
      desc: L('Abençoa as espadas antes de cada massacre.', 'Blesses the swords before every massacre.', 'Benedice le spade prima di ogni massacro.', 'Bendice las espadas antes de cada masacre.', '虐殺の前に剣を祝福する。'),
      classId: 'cleric', level: 18, ai: 'support',
      skills: ['e_cura_sombria', 'e_veu_cinzas', 'e_drenar'],
      sprite: { type: 'mage', colors: ['#5a1a2a', '#ffd66b', '#ffffff'], size: 1, weapon: 'staff' },
      drops: [{ item: 'panaceia', chance: 0.25 }, { item: 'incenso_mana', chance: 0.08 }],
      region: 'fortaleza_rubra', weak: ['holy'], resist: ['dark']
    }),

    sentinela_celeste: mob('sentinela_celeste', {
      name: L('Sentinela Celeste', 'Celestial Sentinel', 'Sentinella Celeste', 'Centinela Celeste', '天空の番兵'),
      desc: L('Guarda ruínas que ninguém mais lembra de proteger.', 'Guards ruins that no one else remembers to protect.', 'Sorveglia rovine che nessuno ricorda più di proteggere.', 'Custodia ruinas que nadie más recuerda proteger.', '誰も守ることを覚えていない遺跡を守り続ける。'),
      classId: 'tank', level: 22, ai: 'tank',
      skills: ['e_pancada_pedra', 'e_endurecer', 'e_raio'],
      sprite: { type: 'golem', colors: ['#d8d0b8', '#7fe7ff', '#ffd66b'], size: 1.5 },
      drops: [{ item: 'pergaminho_egide', chance: 0.05 }, { item: 'pocao_maior', chance: 0.12 }],
      region: 'ruinas_celestes', weak: ['thunder', 'dark'], resist: ['holy']
    }),
    espectro_ruina: mob('espectro_ruina', {
      name: L('Espectro das Ruínas', 'Ruin Specter', 'Spettro delle Rovine', 'Espectro de las Ruinas', '遺跡の亡霊'),
      desc: L('Um guardião antigo da aurora, preso entre o dever e o esquecimento.', 'An ancient keeper of the aurora, caught between duty and oblivion.', 'Un antico custode dell\'aurora, sospeso tra dovere e oblio.', 'Un antiguo guardián de la aurora, atrapado entre el deber y el olvido.', '義務と忘却の狭間に囚われた、古きオーロラの守り手。'),
      classId: 'mage', level: 21, ai: 'caster',
      skills: ['e_toque_espectral', 'e_lamento_morto', 'e_drenar'],
      sprite: { type: 'spirit', colors: ['#c4b5fd', '#ffffff', '#3a2a5a'], size: 1 },
      drops: [{ item: 'eter', chance: 0.15 }],
      region: 'ruinas_celestes', weak: ['holy'], resist: ['dark', 'ice']
    }),
    draco_cinza: mob('draco_cinza', {
      name: L('Draco de Cinzas', 'Ash Drake', 'Draco di Cenere', 'Draco de Ceniza', '灰竜'),
      desc: L('Nasceu de um ovo enterrado nas cinzas da Noite Cinzenta.', 'Hatched from an egg buried in the ashes of the Grey Night.', 'Nato da un uovo sepolto nelle ceneri della Notte Grigia.', 'Nació de un huevo enterrado en las cenizas de la Noche Gris.', '灰色の夜の灰に埋もれた卵から孵った。'),
      classId: 'bruiser', level: 24, ai: 'aggressive', xpMult: 1.2,
      skills: ['e_sopro_fogo', 'e_mordida', 'e_garra_feroz'],
      sprite: { type: 'drake', colors: ['#5a5a6a', '#ff6a3d', '#d8d0c8'], size: 1.5 },
      drops: [{ item: 'bomba_trovao', chance: 0.05 }, { item: 'tonico_forte', chance: 0.15 }],
      region: 'ruinas_celestes', weak: ['ice'], resist: ['fire']
    }),
    cavaleiro_ossos: mob('cavaleiro_ossos', {
      name: L('Cavaleiro de Ossos', 'Bone Knight', 'Cavaliere d\'Ossa', 'Caballero de Huesos', '骨の騎士'),
      desc: L('Ainda faz a ronda que lhe ordenaram há trezentos anos.', 'Still walks the patrol he was ordered to three hundred years ago.', 'Fa ancora la ronda ordinata trecento anni fa.', 'Aún hace la ronda que le ordenaron hace trescientos años.', '三百年前に命じられた巡回を今も続けている。'),
      classId: 'tank', level: 23, ai: 'tank',
      skills: ['e_investida', 'e_postura_guarda', 'e_lamento_morto'],
      sprite: { type: 'skeleton', colors: ['#d8ccb0', '#3a3a5a', '#7fe7ff'], size: 1, weapon: 'shield' },
      drops: [{ item: 'extrato_ferro', chance: 0.15 }],
      region: 'ruinas_celestes', weak: ['holy'], resist: ['dark']
    }),
    harpia_cinza: mob('harpia_cinza', {
      name: L('Harpia Cinzenta', 'Grey Harpy', 'Arpia Grigia', 'Arpía Gris', '灰のハーピー'),
      desc: L('Canta a melodia de Lyra, desafinada. Isso dói mais que as garras.', 'Sings Lyra\'s melody, out of tune. That hurts more than the claws.', 'Canta la melodia di Lyra, stonata. Fa più male degli artigli.', 'Canta la melodía de Lyra, desafinada. Duele más que las garras.', 'リラの旋律を調子外れに歌う。爪よりもそれが痛い。'),
      classId: 'ranger', level: 22, ai: 'random',
      skills: ['e_garra_feroz', 'e_guincho', 'e_flecha_sombria'],
      sprite: { type: 'bat', colors: ['#7a7393', '#ff9b4a', '#c4b5fd'], size: 1.5 },
      drops: [{ item: 'pena_fenix', chance: 0.06 }],
      region: 'ruinas_celestes', weak: ['thunder'], resist: ['wind']
    }),

    acolito_veu: mob('acolito_veu', {
      name: L('Acólito do Véu', 'Veil Acolyte', 'Accolito del Velo', 'Acólito del Velo', 'ヴェールの侍祭'),
      desc: L('Acredita que a escuridão é misericórdia. Reza baixinho enquanto luta.', 'Believes darkness is mercy. Prays softly while fighting.', 'Crede che l\'oscurità sia misericordia. Prega piano mentre combatte.', 'Cree que la oscuridad es misericordia. Reza en voz baja mientras lucha.', '闇こそ慈悲だと信じ、戦いながら小声で祈る。'),
      classId: 'cleric', level: 28, ai: 'support',
      skills: ['e_cura_sombria', 'e_veu_cinzas', 'e_toque_espectral'],
      sprite: { type: 'mage', colors: ['#4a4752', '#c4b5fd', '#ff6a3d'], size: 1, weapon: 'staff' },
      drops: [{ item: 'eter', chance: 0.2 }, { item: 'orvalho_santo', chance: 0.04 }],
      region: 'santuario_veu', weak: ['holy'], resist: ['dark']
    }),
    cavaleiro_veu: mob('cavaleiro_veu', {
      name: L('Cavaleiro do Véu', 'Veil Knight', 'Cavaliere del Velo', 'Caballero del Velo', 'ヴェールの騎士'),
      desc: L('Armadura vazia movida por uma promessa feita ao Arauto.', 'Empty armor moved by a promise made to the Herald.', 'Armatura vuota mossa da una promessa fatta all\'Araldo.', 'Armadura vacía movida por una promesa hecha al Heraldo.', '使者への誓いだけで動く空の鎧。'),
      classId: 'tank', level: 30, ai: 'tank',
      skills: ['e_investida', 'e_postura_guarda', 'e_drenar'],
      sprite: { type: 'knight', colors: ['#2a2433', '#ff6a3d', '#7d7a86'], size: 1.5 },
      drops: [{ item: 'pocao_suprema', chance: 0.06 }, { item: 'extrato_ferro', chance: 0.2 }],
      region: 'santuario_veu', weak: ['holy'], resist: ['dark']
    }),
    devorador_cinzas: mob('devorador_cinzas', {
      name: L('Devorador de Cinzas', 'Ash Devourer', 'Divoratore di Cenere', 'Devorador de Cenizas', '灰喰らい'),
      desc: L('Alimenta-se do que restou da aurora. Nunca está satisfeito.', 'Feeds on what is left of the aurora. It is never satisfied.', 'Si nutre di ciò che resta dell\'aurora. Non è mai sazio.', 'Se alimenta de lo que queda de la aurora. Nunca está saciado.', 'オーロラの残り火を喰らう。決して満たされない。'),
      classId: 'bruiser', level: 31, ai: 'aggressive',
      skills: ['e_garra_feroz', 'e_investida', 'e_uivo'],
      sprite: { type: 'beast', colors: ['#2a2433', '#ff6a3d', '#7d7a86'], size: 1.5 },
      drops: [{ item: 'tonico_forte', chance: 0.25 }, { item: 'estandarte_guerra', chance: 0.04 }],
      region: 'santuario_veu', weak: ['holy'], resist: ['dark', 'fire']
    }),
    eco_sombrio: mob('eco_sombrio', {
      name: L('Eco Sombrio', 'Dark Echo', 'Eco Oscuro', 'Eco Sombrío', '闇の残響'),
      desc: L('Fala com a voz de quem você mais teme decepcionar.', 'Speaks with the voice of the one you most fear disappointing.', 'Parla con la voce di chi temi di più deludere.', 'Habla con la voz de quien más temes decepcionar.', '最も失望させたくない人の声で語りかける。'),
      classId: 'mage', level: 30, ai: 'caster',
      skills: ['e_lamento_morto', 'e_toque_espectral', 'e_raio'],
      sprite: { type: 'spirit', colors: ['#3a2a5a', '#ff9b4a', '#1f1a28'], size: 1 },
      drops: [{ item: 'eter_supremo', chance: 0.04 }, { item: 'eter', chance: 0.2 }],
      region: 'santuario_veu', weak: ['holy'], resist: ['dark']
    }),
    serpe_cinzas: mob('serpe_cinzas', {
      name: L('Serpe do Crepúsculo', 'Dusk Wyvern', 'Viverna del Crepuscolo', 'Sierpe del Crepúsculo', '黄昏の飛竜'),
      desc: L('Suas escamas guardam as cores de uma aurora roubada.', 'Its scales hold the colors of a stolen aurora.', 'Le sue scaglie custodiscono i colori di un\'aurora rubata.', 'Sus escamas guardan los colores de una aurora robada.', '鱗に盗まれたオーロラの色を宿す。'),
      classId: 'mage', level: 32, ai: 'caster', xpMult: 1.2,
      skills: ['e_sopro_fogo', 'e_lanca_gelo', 'e_raio'],
      sprite: { type: 'drake', colors: ['#3a2a5a', '#b6fff2', '#ff6a3d'], size: 1.5 },
      drops: [{ item: 'bomba_trovao', chance: 0.1 }, { item: 'pocao_suprema', chance: 0.05 }],
      region: 'santuario_veu', weak: ['holy'], resist: ['fire', 'dark']
    }),

    lobo_alfa: boss('lobo_alfa', {
      name: L('Lobo-Cinzento Alfa', 'Ashen Alpha Wolf', 'Lupo Cenerino Alfa', 'Lobo Ceniciento Alfa', '灰狼アルファ'),
      desc: L('O líder da alcateia, com a juba coberta de cinzas incandescentes.', 'The pack leader, its mane covered in glowing ash.', 'Il capobranco, con la criniera coperta di cenere incandescente.', 'El líder de la manada, con la melena cubierta de ceniza incandescente.', '灼熱の灰をたてがみにまとう群れの長。'),
      classId: 'beast', level: 7, ai: 'aggressive',
      stats: { hp: 520, mp: 40, sp: 90, atk: 26, mag: 10, def: 14, res: 10, spd: 17, crit: 10 },
      skills: ['e_mordida', 'e_uivo', 'e_alfa_dilacerar'],
      sprite: { type: 'wolf', colors: ['#4a4560', '#ff6a3d', '#ffd66b'], size: 2 },
      xp: 420, gold: 260,
      drops: [{ item: 'anel_vigor', chance: 1 }, { item: 'pocao', chance: 0.6 }],
      region: 'bosque_sussurrante', weak: ['fire'], resist: ['dark'],
      phases: [
        {
          hpBelow: 0.5,
          say: L('AUUUUUU! As cinzas queimam... e eu queimo com elas!', 'AWOOOOO! The ash burns... and I burn with it!', 'AUUUUUU! La cenere brucia... e io brucio con lei!', '¡AUUUUUU! La ceniza arde... ¡y yo ardo con ella!', 'アオォォォン！灰が燃える……我もまた燃える！'),
          addSkills: ['e_alfa_uivo_cinzas', 'e_alfa_frenesi'],
          buff: [{ stat: 'atk', pct: 20, turns: 99 }]
        }
      ]
    }),
    golem_cristal: boss('golem_cristal', {
      name: L('Golem de Cristal', 'Crystal Golem', 'Golem di Cristallo', 'Gólem de Cristal', 'クリスタルゴーレム'),
      desc: L('O coração das cavernas, pulsando com um fragmento da aurora.', 'The heart of the caverns, pulsing with a fragment of the aurora.', 'Il cuore delle caverne, che pulsa con un frammento dell\'aurora.', 'El corazón de las cavernas, latiendo con un fragmento de la aurora.', 'オーロラの欠片で脈打つ、洞窟の心臓。'),
      classId: 'tank', level: 12, ai: 'tank',
      stats: { hp: 1250, mp: 120, sp: 100, atk: 34, mag: 34, def: 32, res: 22, spd: 12, crit: 4 },
      skills: ['e_pancada_pedra', 'e_golem_prisma', 'e_golem_couraca'],
      sprite: { type: 'golem', colors: ['#7fe7ff', '#b45cff', '#b6fff2'], size: 2 },
      xp: 1100, gold: 600,
      drops: [{ item: 'anel_safira', chance: 1 }, { item: 'eter', chance: 0.6 }],
      region: 'cavernas_cristal', weak: ['thunder'], resist: ['ice', 'holy'],
      phases: [
        {
          hpBelow: 0.5,
          say: L('...RESSOAR... ESTILHAÇAR... PROTEGER O FRAGMENTO...', '...RESONATE... SHATTER... PROTECT THE FRAGMENT...', '...RISUONARE... FRANTUMARE... PROTEGGERE IL FRAMMENTO...', '...RESONAR... ESTALLAR... PROTEGER EL FRAGMENTO...', '……共鳴……粉砕……欠片ヲ、守ル……'),
          addSkills: ['e_golem_estilhacos'],
          buff: [{ stat: 'mag', pct: 20, turns: 99 }]
        }
      ]
    }),
    capitao_varrick: boss('capitao_varrick', {
      name: L('Capitão Varrick', 'Captain Varrick', 'Capitano Varrick', 'Capitán Varrick', 'ヴァリック隊長'),
      desc: L('Comandante da Guarda Rubra. Promete ordem e cobra em medo.', 'Commander of the Red Guard. Promises order and collects in fear.', 'Comandante della Guardia Rossa. Promette ordine e riscuote in paura.', 'Comandante de la Guardia Roja. Promete orden y cobra en miedo.', '紅衛兵の司令官。秩序を約束し、恐怖で取り立てる。'),
      classId: 'knight', level: 20, ai: 'aggressive',
      stats: { hp: 2600, mp: 80, sp: 220, atk: 62, mag: 24, def: 44, res: 32, spd: 24, crit: 12 },
      skills: ['e_varrick_corte_rubro', 'e_investida', 'e_postura_guarda', 'e_varrick_ordem'],
      sprite: {
        type: 'knight', colors: ['#8b0000', '#ffd700', '#2f2f2f'], size: 1.5, weapon: 'sword',
        look: { skin: '#e0b090', hair: '#1a1a1a', hairStyle: 'short', eyes: '#b22222', outfit: '#8b0000', outfit2: '#2f2f2f', accent: '#ffd700', build: 'broad', extra: ['scar', 'eyepatch'] }
      },
      xp: 2600, gold: 1500,
      drops: [{ item: 'lamina_rubra', chance: 1 }, { item: 'armadura_rubra', chance: 0.35 }],
      region: 'fortaleza_rubra', weak: ['thunder'], resist: ['fire'],
      phases: [
        {
          hpBelow: 0.5,
          say: L('Ordem exige sacrifício, garoto. E eu nunca hesitei em sacrificar os outros!', 'Order demands sacrifice, boy. And I never hesitated to sacrifice others!', 'L\'ordine esige sacrifici, ragazzo. E io non ho mai esitato a sacrificare gli altri!', 'El orden exige sacrificio, chico. ¡Y yo nunca dudé en sacrificar a los demás!', '秩序には犠牲が要る、小僧。俺は他人を犠牲にすることを一度も迷わなかった！'),
          addSkills: ['e_varrick_execucao'],
          buff: [{ stat: 'atk', pct: 25, turns: 99 }]
        },
        {
          hpBelow: 0.2,
          say: L('Não... A Guarda Rubra não cai! Eu não caio!', 'No... The Red Guard does not fall! I do not fall!', 'No... La Guardia Rossa non cade! Io non cado!', 'No... ¡La Guardia Roja no cae! ¡Yo no caigo!', 'ありえん……紅衛兵は倒れん！この俺も倒れん！'),
          buff: [{ stat: 'spd', pct: 30, turns: 99 }]
        }
      ]
    }),
    lyra_corrompida: boss('lyra_corrompida', {
      name: L('Lyra Corrompida', 'Corrupted Lyra', 'Lyra Corrotta', 'Lyra Corrompida', '堕ちたリラ'),
      desc: L('A irmã de Aren, presa num casulo de cinzas. Ainda canta, mas a melodia sangra.', 'Aren\'s sister, trapped in a cocoon of ash. She still sings, but the melody bleeds.', 'La sorella di Aren, prigioniera di un bozzolo di cenere. Canta ancora, ma la melodia sanguina.', 'La hermana de Aren, atrapada en un capullo de ceniza. Aún canta, pero la melodía sangra.', '灰の繭に囚われたアレンの姉。今も歌うが、その旋律は血を流している。'),
      classId: 'mage', level: 26, ai: 'caster',
      stats: { hp: 3800, mp: 600, sp: 120, atk: 40, mag: 88, def: 40, res: 62, spd: 34, crit: 8 },
      skills: ['e_lyra_luz_partida', 'e_lyra_lamento', 'e_lyra_lagrimas'],
      sprite: {
        type: 'boss', colors: ['#3a3346', '#ff4f6d', '#ff7a59'], size: 1.5, weapon: 'staff',
        look: { skin: '#b9b2c4', hair: '#6e6a7a', hairStyle: 'long', eyes: '#ff4f6d', outfit: '#3a3346', outfit2: '#1f1a28', accent: '#ff7a59', build: 'slim', extra: ['mask'] }
      },
      xp: 4200, gold: 0,
      drops: [{ item: 'amuleto_coruja', chance: 1 }],
      region: 'ruinas_celestes', weak: ['holy'], resist: ['dark'],
      phases: [
        {
          hpBelow: 0.6,
          say: L('Aren...? Não. Vá embora. Esconda-se... como naquela noite.', 'Aren...? No. Go away. Hide... like that night.', 'Aren...? No. Vattene. Nasconditi... come quella notte.', '¿Aren...? No. Vete. Escóndete... como aquella noche.', 'アレン……？だめ。行って。隠れて……あの夜みたいに。'),
          addSkills: ['e_lyra_eco_irmao'],
          buff: [{ stat: 'mag', pct: 20, turns: 99 }]
        },
        {
          hpBelow: 0.25,
          say: L('Por que você não fugiu desta vez? Por que... está segurando minha mão?', 'Why did you not run this time? Why... are you holding my hand?', 'Perché questa volta non sei scappato? Perché... mi stai tenendo la mano?', '¿Por qué no huiste esta vez? ¿Por qué... me sostienes la mano?', 'どうして今度は逃げないの？どうして……私の手を握ってるの？'),
          buff: [{ stat: 'res', pct: -20, turns: 99 }]
        }
      ]
    }),
    caelum: boss('caelum', {
      name: L('Irmão Caelum', 'Brother Caelum', 'Fratello Caelum', 'Hermano Caelum', 'カエルム修道士'),
      desc: L('O monge gentil que curou Aren no começo da jornada. O sorriso continua o mesmo.', 'The gentle monk who healed Aren at the start of the journey. The smile is still the same.', 'Il monaco gentile che curò Aren all\'inizio del viaggio. Il sorriso è sempre lo stesso.', 'El monje amable que curó a Aren al comienzo del viaje. La sonrisa sigue siendo la misma.', '旅の始まりにアレンを癒やした優しい修道士。その微笑みは今も変わらない。'),
      classId: 'cleric', level: 33, ai: 'caster',
      stats: { hp: 6200, mp: 900, sp: 200, atk: 60, mag: 112, def: 60, res: 80, spd: 40, crit: 8 },
      skills: ['e_caelum_bencao', 'e_caelum_sermao', 'e_caelum_cinza_sagrada'],
      sprite: {
        type: 'boss', colors: ['#7d7a86', '#c4b5fd', '#ffd66b'], size: 1.5, weapon: 'staff',
        look: { skin: '#e6cfb8', hair: '#d9d9e3', hairStyle: 'hood', eyes: '#8fa3b8', outfit: '#7d7a86', outfit2: '#4a4752', accent: '#c4b5fd', build: 'medium', extra: ['beard'] }
      },
      xp: 6000, gold: 3000,
      drops: [{ item: 'elixir', chance: 1 }],
      region: 'santuario_veu', weak: ['holy'], resist: ['dark'],
      phases: [
        {
          hpBelow: 0.5,
          say: L('Eu te dei chá, Aren. Curei suas feridas. Achou mesmo que era bondade? Era paciência.', 'I gave you tea, Aren. I healed your wounds. Did you truly think it was kindness? It was patience.', 'Ti ho dato del tè, Aren. Ho curato le tue ferite. Credevi davvero fosse gentilezza? Era pazienza.', 'Te di té, Aren. Curé tus heridas. ¿De verdad creíste que era bondad? Era paciencia.', 'お茶を淹れ、傷を癒やしてやったな、アレン。本当に優しさだと思ったか？あれは忍耐だ。'),
          addSkills: ['e_caelum_noite_cinzenta', 'e_caelum_eclipse'],
          buff: [{ stat: 'mag', pct: 25, turns: 99 }]
        }
      ]
    }),
    caelum_arauto: boss('caelum_arauto', {
      name: L('Caelum, o Arauto das Cinzas', 'Caelum, Herald of Ash', 'Caelum, Araldo della Cenere', 'Caelum, Heraldo de las Cenizas', '灰の使者カエルム'),
      desc: L('A verdadeira forma do antigo guardião da aurora, que apagou o céu acreditando libertar o mundo.', 'The true form of the ancient keeper of the aurora, who darkened the sky believing he freed the world.', 'La vera forma dell\'antico custode dell\'aurora, che oscurò il cielo credendo di liberare il mondo.', 'La verdadera forma del antiguo guardián de la aurora, que apagó el cielo creyendo liberar el mundo.', '世界を解き放つと信じて空を闇に沈めた、古きオーロラの守り手の真の姿。'),
      classId: 'mage', level: 35, ai: 'caster',
      stats: { hp: 9800, mp: 1400, sp: 260, atk: 72, mag: 132, def: 70, res: 92, spd: 46, crit: 10 },
      skills: ['e_caelum_veu', 'e_caelum_lanca_vazio', 'e_caelum_cinza_sagrada', 'e_caelum_eclipse'],
      sprite: {
        type: 'boss', colors: ['#2a2433', '#ff6a3d', '#ffd66b'], size: 2, weapon: 'staff',
        look: { skin: '#cfc6d6', hair: '#f0f0ff', hairStyle: 'long', eyes: '#ff9b4a', outfit: '#2a2433', outfit2: '#7d7a86', accent: '#ff6a3d', build: 'medium', extra: ['crown', 'beard', 'horns'] }
      },
      xp: 12000, gold: 8000,
      drops: [{ item: 'megalixir', chance: 1 }, { item: 'pingente_aurora', chance: 1 }],
      region: 'santuario_veu', weak: ['holy'], resist: ['dark', 'fire', 'ice'],
      phases: [
        {
          hpBelow: 0.66,
          say: L('A aurora prende Valdoria num sonho bonito. Eu só quis que vocês acordassem.', 'The aurora binds Valdoria in a beautiful dream. I only wanted you all to wake up.', 'L\'aurora imprigiona Valdoria in un bel sogno. Volevo solo che vi svegliaste.', 'La aurora ata Valdoria a un sueño hermoso. Solo quería que despertarais.', 'オーロラはヴァルドリアを美しい夢に縛る。私はただ、皆に目覚めてほしかった。'),
          addSkills: ['e_caelum_noite_cinzenta'],
          buff: [{ stat: 'mag', pct: 20, turns: 99 }]
        },
        {
          hpBelow: 0.33,
          say: L('Você ainda segura esse pingente partido... Então que o fim da aurora comece por ele!', 'You still clutch that broken pendant... Then let the end of the aurora begin with it!', 'Stringi ancora quel ciondolo spezzato... Allora che la fine dell\'aurora cominci da lì!', 'Aún aprietas ese colgante roto... ¡Entonces que el fin de la aurora empiece por él!', 'まだその割れたペンダントを握っているのか……ならば、オーロラの終わりはそこから始めよう！'),
          addSkills: ['e_caelum_arauto'],
          buff: [{ stat: 'spd', pct: 20, turns: 99 }, { stat: 'res', pct: 15, turns: 99 }]
        },
        {
          hpBelow: 0.1,
          say: L('Por que... a luz volta... para quem tinha tanto medo?', 'Why... does the light return... to one who was so afraid?', 'Perché... la luce torna... da chi aveva tanta paura?', '¿Por qué... vuelve la luz... a quien tenía tanto miedo?', 'なぜ……光は戻るのだ……あれほど怯えていた者のもとに？'),
          buff: [{ stat: 'def', pct: -25, turns: 99 }]
        }
      ]
    }),

    rainha_cogumelo: boss('rainha_cogumelo', {
      name: L('Rainha dos Cogumelos', 'Mushroom Queen', 'Regina dei Funghi', 'Reina de los Hongos', 'キノコの女王'),
      desc: L('Reina sobre o círculo de fungos onde Ivone jura ter visto luzes dançando.', 'Rules the fungal ring where Ivone swears she saw dancing lights.', 'Regna sul cerchio di funghi dove Ivone giura di aver visto luci danzare.', 'Reina sobre el círculo de hongos donde Ivone jura haber visto luces bailando.', 'イヴォネが踊る光を見たと言い張る、キノコの輪の女王。'),
      classId: 'cleric', level: 8, ai: 'support',
      stats: { hp: 760, mp: 160, sp: 60, atk: 22, mag: 30, def: 16, res: 22, spd: 12, crit: 4 },
      skills: ['e_esporos', 'e_espinhos', 'e_cura_sombria'],
      sprite: { type: 'plant', colors: ['#d4607a', '#fff0b8', '#b45cff'], size: 2 },
      xp: 520, gold: 380,
      drops: [{ item: 'extrato_arcano', chance: 1 }, { item: 'punhal_sombra', chance: 0.3 }],
      region: 'bosque_sussurrante', weak: ['fire'], resist: ['dark', 'wind'],
      phases: [
        {
          hpBelow: 0.5,
          say: L('Minhas filhas! Cubram o reino com esporos!', 'My daughters! Cover the realm in spores!', 'Figlie mie! Coprite il regno di spore!', '¡Hijas mías! ¡Cubrid el reino de esporas!', '娘たちよ！王国を胞子で覆いなさい！'),
          addSkills: ['e_veu_cinzas'],
          heal: 15
        }
      ]
    }),
    chefe_contrabando: boss('chefe_contrabando', {
      name: L('Mão-Torta, o Contrabandista', 'Crookhand the Smuggler', 'Manostorta il Contrabbandiere', 'Manotuerta el Contrabandista', '密輸頭ねじれ手'),
      desc: L('Cobra as dívidas de Pino com juros e facas.', 'Collects Pino\'s debts with interest and knives.', 'Riscuote i debiti di Pino con interessi e coltelli.', 'Cobra las deudas de Pino con intereses y cuchillos.', 'ピノの借金を利子とナイフで取り立てる。'),
      classId: 'assassin', level: 13, ai: 'aggressive',
      stats: { hp: 1300, mp: 60, sp: 160, atk: 44, mag: 16, def: 24, res: 20, spd: 26, crit: 18 },
      skills: ['e_corte_bandido', 'e_faca_envenenada', 'e_postura_guarda', 'e_flecha_sombria'],
      sprite: { type: 'bandit', colors: ['#2a3a5a', '#1a1a2a', '#ffd700'], size: 1.5, weapon: 'dagger' },
      xp: 1250, gold: 1200,
      drops: [{ item: 'bolsa_mercador', chance: 1 }, { item: 'adaga_vibora', chance: 0.25 }],
      region: 'cavernas_cristal', weak: ['holy', 'thunder'],
      phases: [
        {
          hpBelow: 0.4,
          say: L('Tá bom, tá bom! Mas a dívida do Gaspar só some se eu sumir junto!', 'Fine, fine! But Gaspar\'s debt only vanishes if I vanish too!', 'Va bene, va bene! Ma il debito di Gaspar sparisce solo se sparisco anch\'io!', '¡Vale, vale! ¡Pero la deuda de Gaspar solo desaparece si yo desaparezco también!', 'わかった、わかった！だがガスパールの借金は、俺ごと消えなきゃ消えねえぞ！'),
          buff: [{ stat: 'crit', pct: 30, turns: 99 }, { stat: 'spd', pct: 15, turns: 99 }]
        }
      ]
    }),
    fera_branca: boss('fera_branca', {
      name: L('A Fera Branca', 'The White Beast', 'La Bestia Bianca', 'La Bestia Blanca', '白き獣'),
      desc: L('A criatura antiga que levou o irmão de Hakon. Seu rugido derruba avalanches.', 'The ancient creature that took Hakon\'s brother. Its roar brings down avalanches.', 'L\'antica creatura che portò via il fratello di Hakon. Il suo ruggito provoca valanghe.', 'La antigua criatura que se llevó al hermano de Hakon. Su rugido provoca avalanchas.', 'ハーコンの兄弟を奪った古の獣。その咆哮は雪崩を呼ぶ。'),
      classId: 'beast', level: 18, ai: 'aggressive',
      stats: { hp: 2400, mp: 120, sp: 220, atk: 60, mag: 36, def: 34, res: 28, spd: 28, crit: 12 },
      skills: ['e_garra_feroz', 'e_investida', 'e_uivo', 'e_lanca_gelo'],
      sprite: { type: 'beast', colors: ['#f8f8ff', '#9ad8ff', '#4ad0ff'], size: 2 },
      xp: 2200, gold: 1100,
      drops: [{ item: 'pocao_maior', chance: 1 }, { item: 'anel_sombra', chance: 0.3 }],
      region: 'picos_gelidos', weak: ['fire'], resist: ['ice'],
      phases: [
        {
          hpBelow: 0.5,
          say: L('GRRRAAAHHH!', 'GRRRAAAHHH!', 'GRRRAAAHHH!', '¡GRRRAAAHHH!', 'グルルァァァッ！'),
          addSkills: ['e_alfa_dilacerar'],
          buff: [{ stat: 'atk', pct: 25, turns: 99 }]
        }
      ]
    }),
    grifo_negro: boss('grifo_negro', {
      name: L('Grifo Negro', 'Black Griffin', 'Grifone Nero', 'Grifo Negro', '黒きグリフォン'),
      desc: L('Um grifo selvagem tomado pelas cinzas. Ilsa acredita que ainda pode ser salvo.', 'A wild griffin overtaken by ash. Ilsa believes it can still be saved.', 'Un grifone selvatico sopraffatto dalla cenere. Ilsa crede che possa ancora essere salvato.', 'Un grifo salvaje dominado por la ceniza. Ilsa cree que aún puede salvarse.', '灰に呑まれた野生のグリフォン。イルサはまだ救えると信じている。'),
      classId: 'ranger', level: 22, ai: 'aggressive',
      stats: { hp: 3200, mp: 220, sp: 240, atk: 70, mag: 54, def: 38, res: 36, spd: 40, crit: 14 },
      skills: ['e_garra_feroz', 'e_raio', 'e_guincho'],
      sprite: { type: 'drake', colors: ['#1f1a28', '#ffd66b', '#5a4a7a'], size: 2 },
      xp: 3200, gold: 1600,
      drops: [{ item: 'pena_grifo', chance: 1 }, { item: 'tonico_forte', chance: 0.6 }],
      region: 'picos_gelidos', weak: ['holy'], resist: ['wind', 'thunder'],
      phases: [
        {
          hpBelow: 0.5,
          say: L('KRRIIIIII!', 'KRRIIIIII!', 'KRRIIIIII!', '¡KRRIIIIII!', 'キィィィィッ！'),
          addSkills: ['e_investida'],
          buff: [{ stat: 'spd', pct: 25, turns: 99 }]
        }
      ]
    }),
    devorador_auroras: boss('devorador_auroras', {
      name: L('Devorador de Auroras', 'Aurora Eater', 'Divoratore di Aurore', 'Devorador de Auroras', 'オーロラを喰らうもの'),
      desc: L('A fome que nasceu quando a primeira aurora se apagou. Bartolomeu diz que já o encontrou oito vezes.', 'The hunger born when the first aurora went out. Bartolomeu says he has met it eight times.', 'La fame nata quando si spense la prima aurora. Bartolomeu dice di averla incontrata otto volte.', 'El hambre que nació cuando se apagó la primera aurora. Bartolomeu dice que lo ha encontrado ocho veces.', '最初のオーロラが消えた時に生まれた飢え。バルトロメウは八度会ったと言う。'),
      classId: 'mage', level: 40, ai: 'caster',
      stats: { hp: 16000, mp: 2000, sp: 400, atk: 110, mag: 150, def: 90, res: 100, spd: 52, crit: 12 },
      skills: ['e_sopro_fogo', 'e_raio', 'e_lanca_gelo', 'e_guincho', 'e_drenar'],
      sprite: { type: 'drake', colors: ['#0f0c18', '#fff36a', '#b45cff'], size: 2 },
      xp: 20000, gold: 12000,
      drops: [{ item: 'estrela_cadente', chance: 1 }, { item: 'megalixir', chance: 0.5 }],
      region: 'santuario_veu', resist: ['fire', 'ice', 'thunder', 'dark'],
      phases: [
        {
          hpBelow: 0.6,
          say: L('...Luz... mais luz... dêem-me a luz de vocês...', '...Light... more light... give me your light...', '...Luce... più luce... datemi la vostra luce...', '...Luz... más luz... dadme vuestra luz...', '……光……もっと光を……お前たちの光をよこせ……'),
          addSkills: ['e_golem_estilhacos', 'e_alfa_frenesi'],
          buff: [{ stat: 'atk', pct: 20, turns: 99 }]
        },
        {
          hpBelow: 0.25,
          say: L('O CÉU INTEIRO SERÁ MEU!', 'THE WHOLE SKY WILL BE MINE!', 'L\'INTERO CIELO SARÀ MIO!', '¡EL CIELO ENTERO SERÁ MÍO!', '空の全てを我がものに！'),
          addSkills: ['e_caelum_noite_cinzenta'],
          buff: [{ stat: 'mag', pct: 30, turns: 99 }]
        }
      ]
    })
  };

  G.DATA.encounters = {
    vila_aurora: [
      { enemies: ['limo_tutorial'], weight: 1 }
    ],
    trilha_vagalumes: [
      { enemies: ['limo_orvalho'], weight: 6 },
      { enemies: ['limo_orvalho', 'limo_orvalho'], weight: 5 },
      { enemies: ['morcego_vaga'], weight: 4 },
      { enemies: ['broto_espinho', 'limo_orvalho'], weight: 4 },
      { enemies: ['lobinho_cinza'], weight: 4 },
      { enemies: ['vagalume_cinza', 'morcego_vaga'], weight: 3 },
      { enemies: ['lobinho_cinza', 'lobinho_cinza'], weight: 2 }
    ],
    bosque_sussurrante: [
      { enemies: ['lobo_cinzento', 'lobo_cinzento'], weight: 6 },
      { enemies: ['cogumelo_sussurro', 'javali_cinza'], weight: 4 },
      { enemies: ['bandido_trilha', 'bandido_trilha'], weight: 4 },
      { enemies: ['espirito_folha', 'cogumelo_sussurro'], weight: 4 },
      { enemies: ['javali_cinza'], weight: 3 },
      { enemies: ['lobo_cinzento', 'espirito_folha', 'lobinho_cinza'], weight: 3 },
      { enemies: ['cogumelo_sussurro', 'cogumelo_sussurro', 'cogumelo_sussurro'], weight: 2 }
    ],
    cavernas_cristal: [
      { enemies: ['morcego_cristal', 'morcego_cristal'], weight: 5 },
      { enemies: ['limo_cristal', 'esqueleto_mineiro'], weight: 5 },
      { enemies: ['golem_seixo'], weight: 4 },
      { enemies: ['escaravelho_cristal', 'morcego_cristal'], weight: 3 },
      { enemies: ['contrabandista', 'contrabandista'], weight: 3 },
      { enemies: ['esqueleto_mineiro', 'esqueleto_mineiro', 'limo_cristal'], weight: 3 },
      { enemies: ['golem_seixo', 'limo_cristal'], weight: 2 }
    ],
    picos_gelidos: [
      { enemies: ['lobo_neve', 'lobo_neve'], weight: 6 },
      { enemies: ['espirito_geada', 'lobo_neve'], weight: 4 },
      { enemies: ['urso_gelido'], weight: 4 },
      { enemies: ['serpe_gelo'], weight: 3 },
      { enemies: ['cacador_cinza', 'cacador_cinza'], weight: 3 },
      { enemies: ['espirito_geada', 'espirito_geada', 'serpe_gelo'], weight: 2 },
      { enemies: ['lobo_neve', 'lobo_neve', 'lobo_neve'], weight: 2 }
    ],
    fortaleza_rubra: [
      { enemies: ['soldado_rubro', 'besteiro_rubro'], weight: 6 },
      { enemies: ['cao_guerra', 'cao_guerra'], weight: 4 },
      { enemies: ['mago_rubro', 'soldado_rubro'], weight: 4 },
      { enemies: ['sacerdote_rubro', 'soldado_rubro', 'soldado_rubro'], weight: 3 },
      { enemies: ['besteiro_rubro', 'besteiro_rubro', 'mago_rubro'], weight: 2 },
      { enemies: ['cao_guerra', 'soldado_rubro', 'sacerdote_rubro'], weight: 2 }
    ],
    ruinas_celestes: [
      { enemies: ['espectro_ruina', 'espectro_ruina'], weight: 5 },
      { enemies: ['sentinela_celeste'], weight: 4 },
      { enemies: ['cavaleiro_ossos', 'espectro_ruina'], weight: 4 },
      { enemies: ['harpia_cinza', 'harpia_cinza'], weight: 4 },
      { enemies: ['draco_cinza'], weight: 3 },
      { enemies: ['cavaleiro_ossos', 'cavaleiro_ossos', 'harpia_cinza'], weight: 2 },
      { enemies: ['sentinela_celeste', 'espectro_ruina'], weight: 2 }
    ],
    santuario_veu: [
      { enemies: ['acolito_veu', 'cavaleiro_veu'], weight: 5 },
      { enemies: ['eco_sombrio', 'eco_sombrio'], weight: 4 },
      { enemies: ['devorador_cinzas'], weight: 4 },
      { enemies: ['serpe_cinzas'], weight: 3 },
      { enemies: ['cavaleiro_veu', 'acolito_veu', 'eco_sombrio'], weight: 3 },
      { enemies: ['devorador_cinzas', 'acolito_veu'], weight: 2 }
    ]
  };
})();
