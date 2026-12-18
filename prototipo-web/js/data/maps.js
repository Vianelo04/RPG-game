(function () {
  const G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  G.DATA.maps = {
    vila_aurora: {
      id: 'vila_aurora',
      name: L('Vila Aurora', 'Aurora Village', 'Villa Aurora', 'Villa Aurora', 'オーロラ村'),
      type: 'town',
      music: 'town',
      bg: '#2b3a2f',
      tileset: 'town',
      rows: [
        '##########################################',
        '###..f.....######..........f.....#########',
        '##..RRRRRR..####.........RRRRRRRRR...#####',
        '##..RRRRRR...##....f.....RRRRRRRRR....####',
        '#...HHHDHH.........L.....HHHHDHHHH.....###',
        '#.f....=...........=.........=..........##',
        '#..L...========.......=======...L..f....##',
        '#.......f.....=.......=.........f.......##',
        '#..ff.........=...f...=..f.....L........##',
        '#.............==S======.................##',
        '#..RRRRR.......=....ff........RRRRRR.....#',
        '#..RRRRR...L...=..L....L......RRRRRR..L..#',
        '#..HHHHH..=....=..ff..........HHHHHH.....#',
        '#..........=====================.........=',
        '#.f...k.........=..............===========',
        '#..kkk..........=......f..............====',
        '#......L........=......FFFFFFFFF.........#',
        '##.........WWWWW=......F.TTTTT.F.....f...#',
        '#g.g.g.g..WWWWWWb......F.TTTTT.F.........#',
        '#.........WWWWWWb......F.TTTTT.F.....L...#',
        '#g..g..g..WWWWWbb......F.......F.........#',
        '#.........WWWW..=......FFFF.FFFF.....c...#',
        '#....S....WWW...=....f.....=.......ff....#',
        '##.........WW...=======.....=............#',
        '###..f...............=======...f.....r..##',
        '####......M......f..........r.......######',
        '######.................................###',
        '##########################################'
      ],
      spawn: { x: 10, y: 12 },
      fastTravel: true,
      waystone: { x: 26, y: 10 },
      weather: 'leaves',
      encounters: null,
      npcs: [
        { id: 'tito', char: 'tito', x: 10, y: 14, dir: 'down', script: 'npc_tito', wander: true },
        { id: 'ivone', char: 'ivone', x: 4, y: 14, dir: 'down', script: 'npc_ivone', shop: 'mercearia_ivone' },
        { id: 'dario', char: 'dario', x: 19, y: 19, dir: 'left', script: 'npc_dario' },
        { id: 'aldea_vila', char: 'aldea', x: 20, y: 14, dir: 'down', script: 'npc_aldea_vila', wander: true },
        { id: 'aldeao_vila', char: 'aldeao', x: 26, y: 14, dir: 'right', script: 'npc_aldeao_vila' },
        { id: 'menina_vila', char: 'aldea', x: 32, y: 23, dir: 'down', script: 'npc_menina_vila', wander: true },
        {
          id: 'caelum_vila',
          char: 'caelum',
          x: 8,
          y: 24,
          dir: 'up',
          script: 'npc_caelum_vila',
          cond: [{ flag: 'griffin_obtained' }, { flag: 'caelum_revealed', is: false }]
        },
        {
          id: 'lyra_vila',
          char: 'lyra',
          x: 14,
          y: 24,
          dir: 'left',
          script: 'npc_lyra_vila',
          cond: { flag: 'aurora_rekindled' }
        }
      ],
      chests: [{ x: 37, y: 21, id: 'c1', item: 'pocao_menor', count: 3 }],
      signs: [
        {
          x: 16,
          y: 9,
          text: L('Vila Aurora — onde o céu canta. Ferraria ao norte, mercearia a oeste, Trilha dos Vagalumes a leste.', 'Aurora Village — where the sky sings. Forge to the north, grocer to the west, Firefly Trail to the east.', 'Villa Aurora — dove il cielo canta. Fucina a nord, drogheria a ovest, Sentiero delle Lucciole a est.', 'Villa Aurora — donde el cielo canta. Herrería al norte, tienda al oeste, Sendero de las Luciérnagas al este.', 'オーロラ村――空が歌う場所。北に鍛冶場、西に雑貨屋、東に蛍の小径。')
        },
        {
          x: 5,
          y: 22,
          text: L('Aqui descansam os que a Noite Cinzenta levou. Que a aurora os encontre.', 'Here rest those the Grey Night took. May the aurora find them.', 'Qui riposano coloro che la Notte Grigia ha portato via. Che l\'aurora li ritrovi.', 'Aquí descansan los que se llevó la Noche Gris. Que la aurora los encuentre.', '灰色の夜に連れ去られた者たち、ここに眠る。オーロラが彼らを見つけますように。')
        },
        { x: 5, y: 18, script: 'ev_memorial_lyra' }
      ],
      triggers: [
        {
          x: 27,
          y: 21,
          w: 1,
          h: 1,
          script: 'ev_tutorial_batalha',
          cond: [{ flag: 'oswin_talked' }, { flag: 'tutorial_battle_done', is: false }]
        },
        {
          x: 40,
          y: 13,
          w: 1,
          h: 3,
          script: 'ev_vila_saida_bloqueio',
          block: true,
          cond: { quest: 'mq01_cinzas_vila', status: 'active' }
        }
      ],
      warps: [
        { x: 7, y: 4, to: 'casa_aren', tx: 12, ty: 14, dir: 'up' },
        { x: 29, y: 4, to: 'ferraria', tx: 13, ty: 11, dir: 'up' },
        { x: 41, y: 13, to: 'trilha_vagalumes', tx: 1, ty: 12, dir: 'right' },
        { x: 41, y: 14, to: 'trilha_vagalumes', tx: 1, ty: 13, dir: 'right' },
        { x: 41, y: 15, to: 'trilha_vagalumes', tx: 1, ty: 14, dir: 'right' }
      ]
    },
    casa_aren: {
      id: 'casa_aren',
      name: L('Casa dos Valcor', 'Valcor House', 'Casa Valcor', 'Casa de los Valcor', 'ヴァルコア家'),
      type: 'town',
      music: 'town',
      bg: '#2a1e18',
      tileset: 'interior',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwBBBoootoooBBwwwBoootBwwww',
        'wwwwwoooooooooooowwwoooooowwww',
        'wwwwwfoooooooooofwwwooScoowwww',
        'wwwwwooooooooooooooooooooowwww',
        'wwwwwoooooooooooowwwooooffwwww',
        'wwwwwwwwwoowwwwwwwwwwwwwwwwwww',
        'wwwwwBBtoooooottBwwwwwwwwwwwww',
        'wwwwwooooooooooooowwwwwwwwwwww',
        'wwwwwotttoooooooooLwwwwwwwwwww',
        'wwwwwotttoooooooooowwwwwwwwwww',
        'wwwwwoooooooooooooowwwwwwwwwww',
        'wwwwwfoooooooooooofwwwwwwwwwww',
        'wwwwwwwwwwwwDwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww'
      ],
      spawn: { x: 7, y: 5 },
      encounters: null,
      npcs: [
        { id: 'edda', char: 'edda', x: 13, y: 11, dir: 'down', script: 'npc_edda' },
        {
          id: 'lyra_casa',
          char: 'lyra',
          x: 13,
          y: 13,
          dir: 'up',
          script: 'npc_lyra_casa',
          cond: { flag: 'aurora_rekindled' }
        }
      ],
      chests: [{ x: 23, y: 5, id: 'c1', item: 'tonico', count: 2 }],
      signs: [{ x: 22, y: 5, script: 'ev_caixa_musica' }],
      triggers: [{ x: 19, y: 6, w: 1, h: 1, script: 'ev_quarto_lyra', once: true }],
      warps: [{ x: 12, y: 15, to: 'vila_aurora', tx: 7, ty: 5, dir: 'down' }]
    },
    ferraria: {
      id: 'ferraria',
      name: L('Ferraria de Oswin', 'Oswin\'s Forge', 'Fucina di Oswin', 'Herrería de Oswin', 'オズウィンの鍛冶場'),
      type: 'town',
      music: 'town',
      bg: '#2e1a12',
      tileset: 'interior',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwBBBwwXXXXwwrrooooBBwwwwww',
        'wwwwwoooowXXXXwooooooooowwwwww',
        'wwwwwoooooootoooooooooocwwwwww',
        'wwwwwooSooooooooootttoooowwwww',
        'wwwwwooooooooooooottttooowwwww',
        'wwwwwpoooooooooooooooooooowwww',
        'wwwwwoooooootttooooooooooowwww',
        'wwwwwooooooooooooooooooooowwww',
        'wwwwwrroooooooooooooooopppwwww',
        'wwwwwwwwwwwwwDwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww'
      ],
      spawn: { x: 13, y: 11 },
      encounters: null,
      weather: 'embers',
      npcs: [
        { id: 'oswin', char: 'oswin', x: 11, y: 6, dir: 'down', script: 'npc_oswin', shop: 'ferraria_oswin' },
        {
          id: 'tova_forja',
          char: 'tova',
          x: 23,
          y: 9,
          dir: 'left',
          script: 'npc_tova_forja',
          cond: { flag: 'aurora_rekindled' }
        }
      ],
      chests: [{ x: 23, y: 5, id: 'c1', item: 'anel_cobre', count: 1 }],
      signs: [
        {
          x: 7,
          y: 6,
          text: L('Um quadro de giz: "Aren — 3 pregos tortos. Tova — 0. Treine mais, garoto." A letra é de Oswin; a risada desenhada ao lado, de Tova.', 'A chalkboard: "Aren — 3 crooked nails. Tova — 0. Practice more, boy." Oswin\'s handwriting; the laughing doodle beside it is Tova\'s.', 'Una lavagna: "Aren — 3 chiodi storti. Tova — 0. Esercitati, ragazzo." La grafia è di Oswin; lo scarabocchio che ride accanto, di Tova.', 'Una pizarra: "Aren — 3 clavos torcidos. Tova — 0. Practica más, chico." La letra es de Oswin; el garabato riéndose al lado, de Tova.', '黒板の文字：「アレン――曲がった釘3本。トーヴァ――0本。もっと練習しろ、坊主」オズウィンの字だ。横の笑い顔の落書きはトーヴァのもの。')
        }
      ],
      warps: [{ x: 13, y: 12, to: 'vila_aurora', tx: 29, ty: 5, dir: 'down' }]
    },
    trilha_vagalumes: {
      id: 'trilha_vagalumes',
      name: L('Trilha dos Vagalumes', 'Firefly Trail', 'Sentiero delle Lucciole', 'Sendero de las Luciérnagas', '蛍の小径'),
      type: 'route',
      music: 'field',
      bg: '#1f3b2c',
      tileset: 'grass',
      rows: [
        '#########===#######################################',
        '######...===...####..TTTT.....###WW####....M.....##',
        '#####....=.=....##..TTTTTT....##WWW###...TTTT....##',
        '####..f..=..=.......TTTTTT.....WWW#.....TTTTTT..c##',
        '###.....==...==..........f....WWW......TTTTTT....##',
        '##..TTT.=......=====.........WWW...f.....TTT.....##',
        '##.TTTTT=..........=........WWWr.................##',
        '#..TTTTT=...r......=.......WWW.......####.......###',
        '#...TTT.=..........==......WW.......######..ff...##',
        '#.......=...TTTT....=.....WW.......###M###..fff..##',
        '#..c..S.=..TTTTTT...=....bbb........#####...fff..##',
        '#.......=...TTTT....=....WW..........###.........##',
        '=========...........=====WW.......L..............##',
        '======.....f....f.......bbb==========......TTTT..##',
        '=.......TTTT.....TTT....WW..........=.....TTTTTT.##',
        '#......TTTTTT...TTTTT...WW...TTTT...=....TTTTTTT.##',
        '#.......TTTT.....TTT....WWW.TTTTTT..=.....TTTTT..##',
        '#...r....................WW..TTTT...=..........S.##',
        '##.......f...ff..........WWW........===============',
        '##...MM.....fff..........WWW.......=.....=.......==',
        '###.........ff..........WWWW......=......=.......==',
        '####...TTTT............WWWWW.....=..TTTT.....r...##',
        '#####.TTTTTT....r.....WWWWWW....=..TTTTTT........##',
        '#####..TTTT..........WWWWWWW...=....TTTT....c....##',
        '######..............WWWWWWWW..=...........f.....###',
        '#######....f.......WWWWWWWWW.....##.....#######.###',
        '##########......##WWWWWWWWWW....#####..############',
        '###################################################'
      ],
      spawn: { x: 1, y: 12 },
      weather: 'fireflies',
      encounters: { region: 'trilha_vagalumes', rate: 0.09 },
      onEnter: 'ev_trilha_chegada',
      npcs: [
        {
          id: 'caelum',
          char: 'caelum',
          x: 32,
          y: 12,
          dir: 'left',
          script: 'npc_caelum_trilha',
          cond: { flag: 'alfa_defeated', is: false }
        },
        {
          id: 'guarda_trilha',
          char: 'guarda',
          x: 44,
          y: 18,
          dir: 'left',
          script: 'npc_guarda_trilha',
          cond: { flag: 'alfa_defeated', is: false }
        },
        { id: 'viajante', char: 'aldeao', x: 18, y: 17, dir: 'down', script: 'npc_viajante', wander: true }
      ],
      chests: [
        { x: 48, y: 3, id: 'c1', item: 'erva_regenerante', count: 2 },
        { x: 3, y: 10, id: 'c2', item: 'eter_menor', count: 2 },
        { x: 44, y: 23, id: 'c3', gold: 80 }
      ],
      signs: [
        {
          x: 6,
          y: 10,
          text: L('Trilha dos Vagalumes. Ao norte: Bosque Sussurrante. A leste: Porto Lumen. Cuidado com o capim alto ao anoitecer.', 'Firefly Trail. North: Whispering Woods. East: Port Lumen. Beware the tall grass at dusk.', 'Sentiero delle Lucciole. A nord: Bosco Sussurrante. A est: Porto Lumen. Attenzione all\'erba alta al tramonto.', 'Sendero de las Luciérnagas. Al norte: Bosque Susurrante. Al este: Puerto Lumen. Cuidado con la hierba alta al anochecer.', '蛍の小径。北：ささやきの森。東：ルーメン港。夕暮れの草むらに注意。')
        },
        {
          x: 47,
          y: 17,
          text: L('Porto Lumen — meio dia de caminhada. "A estrada está fechada por ordem da guarda até que os lobos sejam contidos."', 'Port Lumen — half a day\'s walk. "The road is closed by order of the guard until the wolves are dealt with."', 'Porto Lumen — mezza giornata di cammino. "La strada è chiusa per ordine della guardia finché i lupi non saranno fermati."', 'Puerto Lumen — medio día de camino. "El camino está cerrado por orden de la guardia hasta que se contenga a los lobos."', 'ルーメン港――徒歩で半日。「狼が片付くまで、衛兵の命によりこの道は封鎖する」')
        },
        { x: 45, y: 9, script: 'ev_flores' }
      ],
      triggers: [
        {
          x: 28,
          y: 11,
          w: 2,
          h: 3,
          script: 'ev_caelum_encontro',
          once: true,
          cond: { quest: 'mq02_trilha', status: 'active' }
        },
        {
          x: 49,
          y: 18,
          w: 1,
          h: 3,
          script: 'ev_trilha_bloqueio',
          block: true,
          cond: { flag: 'alfa_defeated', is: false }
        },
        {
          x: 9,
          y: 1,
          w: 3,
          h: 1,
          script: 'ev_trilha_norte_bloqueio',
          block: true,
          cond: { flag: 'caelum_conheceu', is: false }
        }
      ],
      warps: [
        { x: 0, y: 12, to: 'vila_aurora', tx: 40, ty: 13, dir: 'left' },
        { x: 0, y: 13, to: 'vila_aurora', tx: 40, ty: 14, dir: 'left' },
        { x: 0, y: 14, to: 'vila_aurora', tx: 40, ty: 15, dir: 'left' },
        { x: 9, y: 0, to: 'bosque_sussurrante', tx: 22, ty: 34, dir: 'up' },
        { x: 10, y: 0, to: 'bosque_sussurrante', tx: 23, ty: 34, dir: 'up' },
        { x: 11, y: 0, to: 'bosque_sussurrante', tx: 24, ty: 34, dir: 'up' },
        { x: 50, y: 18, to: 'porto_lumen', tx: 1, ty: 16, dir: 'right' },
        { x: 50, y: 19, to: 'porto_lumen', tx: 1, ty: 17, dir: 'right' },
        { x: 50, y: 20, to: 'porto_lumen', tx: 1, ty: 18, dir: 'right' }
      ]
    },
    bosque_sussurrante: {
      id: 'bosque_sussurrante',
      name: L('Bosque Sussurrante', 'Whispering Woods', 'Bosco Sussurrante', 'Bosque Susurrante', 'ささやきの森'),
      type: 'dungeon',
      music: 'dungeon',
      bg: '#12261b',
      tileset: 'forest',
      rows: [
        '#################################################',
        '#########..........##############################',
        '########..f......f..###########....MM...#########',
        '#######..............#########...M....M...#######',
        '########..........###########..M...c....M..######',
        '##########...r..#############....M....M...#######',
        '###########....##############......MMM....#######',
        '############..###############.......=.......#####',
        '#####....###..####....c..####.......=........####',
        '####......##..###..........##.....===.##.....####',
        '###..MM....#..##....####....#....==...###....####',
        '###..M.....=..==....#####....====.....####..#####',
        '####.......=...=....######.......######.....#####',
        '#####..c...=....=...######..r....#######...######',
        '######.....=.....=...####......########...#######',
        '#######...==......=........##########....########',
        '##WWW####..=.......=====....########....#########',
        '#WWWWW###..=..........=..............############',
        '#WWWWWW##..=.....##....=.....#######.....########',
        '##WWWW...=......####...=....#########......######',
        '###WW...=......######..=...###########.......####',
        '####...=......########.=...##########....S....###',
        '#####.=.......########.=....########...........##',
        '#####=.........######..=......####.....####....##',
        '####=...........####...=................######.##',
        '###.=..........##......=....M.......c..########.#',
        '###=..r.....####.......=...MMM..........######..#',
        '###=.......#####.......=....M...................#',
        '####=.....####.....S...=......####..............#',
        '#####=...........######=.....######.......##...##',
        '######=.........#######=....########.....####.###',
        '#######======........##=...##########...#########',
        '############=====......=..########...############',
        '################====...=.....######..############',
        '####################=..=.....####################',
        '######################===########################'
      ],
      spawn: { x: 23, y: 34 },
      weather: 'leaves',
      encounters: { region: 'bosque_sussurrante', rate: 0.1 },
      onEnter: 'ev_bosque_chegada',
      npcs: [
        {
          id: 'brann',
          char: 'brann',
          x: 10,
          y: 23,
          dir: 'down',
          script: 'ev_brann',
          cond: { flag: 'brann_joined', is: false }
        }
      ],
      chests: [
        { x: 35, y: 4, id: 'c1', item: 'pocao', count: 2 },
        { x: 22, y: 8, id: 'c2', item: 'couraca_couro', count: 1 },
        { x: 7, y: 13, id: 'c3', item: 'amuleto_peregrino', count: 1 },
        { x: 36, y: 25, id: 'c4', item: 'bomba_fogo', count: 3 }
      ],
      signs: [
        {
          x: 41,
          y: 21,
          text: L('Entalhado no tronco: "Se as árvores sussurrarem seu nome, não responda."', 'Carved into the trunk: "If the trees whisper your name, do not answer."', 'Inciso nel tronco: "Se gli alberi sussurrano il tuo nome, non rispondere."', 'Tallado en el tronco: "Si los árboles susurran tu nombre, no respondas."', '幹に刻まれた文字：「木々に名を囁かれても、答えるな」')
        },
        {
          x: 19,
          y: 28,
          text: L('Pegadas enormes, cinzentas, rumam ao norte. Algo grande caminha por aqui... e não está sozinho.', 'Huge grey pawprints lead north. Something big walks here... and it is not alone.', 'Enormi impronte grigie puntano a nord. Qualcosa di grosso cammina qui... e non è solo.', 'Enormes huellas grises van hacia el norte. Algo grande camina por aquí... y no está solo.', '巨大な灰色の足跡が北へ続いている。何か大きなものがここを歩いている……それも、群れで。')
        }
      ],
      triggers: [
        { x: 9, y: 22, w: 3, h: 3, script: 'ev_brann', once: false, cond: { flag: 'brann_joined', is: false } },
        {
          x: 11,
          y: 2,
          w: 6,
          h: 2,
          script: 'ev_alfa',
          cond: [{ flag: 'brann_joined' }, { flag: 'alfa_defeated', is: false }]
        },
        {
          x: 11,
          y: 2,
          w: 6,
          h: 2,
          script: 'ev_alfa_sozinho',
          block: true,
          cond: { flag: 'brann_joined', is: false }
        },
        {
          x: 35,
          y: 7,
          w: 3,
          h: 1,
          script: 'ev_rainha',
          cond: [{ quest: 'sq_rainha_cogumelo', status: 'active' }, { flag: 'rainha_derrotada', is: false }]
        }
      ],
      warps: [
        { x: 22, y: 35, to: 'trilha_vagalumes', tx: 9, ty: 1, dir: 'down' },
        { x: 23, y: 35, to: 'trilha_vagalumes', tx: 10, ty: 1, dir: 'down' },
        { x: 24, y: 35, to: 'trilha_vagalumes', tx: 11, ty: 1, dir: 'down' }
      ]
    },
    porto_lumen: {
      id: 'porto_lumen',
      name: L('Porto Lumen', 'Port Lumen', 'Porto Lumen', 'Puerto Lumen', 'ルーメン港'),
      type: 'town',
      music: 'town',
      bg: '#1c2b44',
      tileset: 'town',
      rows: [
        '###########################===###########################',
        '###########################===###########################',
        '##....f....######.........=.=.........FFFFFFFFFFFFFF..###',
        '#..RRRRRRR...##....RRRRRRR.===.....L..F.k..k..k..k.F..###',
        '#..RRRRRRR....S....RRRRRRR..=.........F............F...##',
        '#..RRRRRRR.........HHHHHHH..=....f....F............F...##',
        '#..HHHDHHH....L....HBBBBBH..=.........F............F.f.##',
        '#.....=....................=....L.....FFFFFF..FFFFFF...##',
        '#.f...=.......................=.............==.........##',
        '#.....=======================================.....L....##',
        '#..L.........=......f.....=..........=.................##',
        '#.....RRRRRRR=....L....L..=..ff......=...RRRRRRRR......##',
        '#.....RRRRRRR=.....f..f...=..........=...RRRRRRRR...f..##',
        '#.....HHHDHHH=............=....L.....=...HHHHHHHH......##',
        '#.........=..=..f.........=..........=.....S...........##',
        '#..f......=..=............=====================........##',
        '==========================................=........L...##',
        '==........L......kkk.....kkk.....kkk......=............##',
        '=..........c..............................=.....S......##',
        '#....RRRRR...........L.........X.........=.............##',
        '#....RRRRR..............................=......f.......##',
        '#....HHHHH...ff......===================...............##',
        '#.L..........ff......=.................=.......L.......##',
        '#....................=.................=...............##',
        'ssssssssssssssssssssss=sssssssssssssss=ssssssssss......##',
        'sssssssssssssssssssssbbbssssssssssssssbbbssssssssss.L...#',
        'WWWWWWWWWWWWWWWWWWWWWbbbWWWWWWWWWWWWWWbbbWWWWWWWWWWWss..#',
        'WWWWWWWWWWWWWWWWWWWWWbbbWWWWWWWWWWWWWWbbbWWWWWWWWWWWWss.#',
        'WWWWWWWWWWWWWWWWWWWWWbbbWWWWWWWWWWWWWWbbbWWWWWWWWWWWWWss#',
        'WWWWWWWWWWWWWWWWWWWWWbbbWWWWWWWWWWWWWWbbbbbbbbbbbWWWWWWW#',
        'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbbWWWWWWW#',
        'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWppbbppWWWWW#',
        'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWpc..ppWWWWW#',
        'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWppppppWWWWW#',
        'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW#',
        '#########################################################'
      ],
      spawn: { x: 1, y: 16 },
      fastTravel: true,
      waystone: { x: 33, y: 11 },
      encounters: null,
      onEnter: 'ev_porto_chegada',
      npcs: [
        { id: 'ilsa', char: 'ilsa', x: 46, y: 5, dir: 'down', script: 'npc_ilsa', shop: 'estabulo_ilsa' },
        { id: 'bento', char: 'bento', x: 48, y: 32, dir: 'up', script: 'npc_bento' },
        { id: 'marisa', char: 'marisa', x: 18, y: 18, dir: 'down', script: 'npc_marisa' },
        { id: 'durval', char: 'durval', x: 26, y: 18, dir: 'down', script: 'npc_durval', shop: 'ferraria_durval' },
        { id: 'gaspar', char: 'gaspar', x: 22, y: 28, dir: 'up', script: 'npc_gaspar' },
        { id: 'marinheiro', char: 'marinheiro', x: 29, y: 23, dir: 'down', script: 'npc_marinheiro', wander: true },
        { id: 'estudante', char: 'estudante', x: 15, y: 7, dir: 'right', script: 'npc_estudante' },
        {
          id: 'mira',
          char: 'mira',
          x: 17,
          y: 7,
          dir: 'down',
          script: 'npc_mira',
          cond: { flag: 'mira_joined', is: false }
        },
        {
          id: 'sef',
          char: 'sef',
          x: 34,
          y: 18,
          dir: 'down',
          script: 'npc_sef',
          cond: { flag: 'sef_joined', is: false }
        },
        {
          id: 'guarda_porto',
          char: 'guarda',
          x: 28,
          y: 1,
          dir: 'down',
          script: 'npc_guarda_porto',
          cond: { flag: 'mira_joined', is: false }
        },
        { id: 'crianca_porto', char: 'aldea', x: 20, y: 15, dir: 'down', script: 'npc_crianca_porto', wander: true },
        { id: 'aldeao_porto', char: 'aldeao', x: 46, y: 16, dir: 'down', script: 'npc_aldeao_porto', wander: true }
      ],
      chests: [
        { x: 11, y: 18, id: 'c1', item: 'tonico_forte', count: 2 },
        { x: 46, y: 32, id: 'c2', item: 'moeda_sorte', count: 1 }
      ],
      signs: [
        {
          x: 14,
          y: 4,
          text: L('Taverna da Âncora Dourada — "Rum, rumores e uma cama que não balança."', 'The Golden Anchor Tavern — "Rum, rumours and a bed that doesn\'t rock."', 'Taverna dell\'Ancora d\'Oro — "Rum, voci e un letto che non dondola."', 'Taberna del Ancla Dorada — "Ron, rumores y una cama que no se mece."', '金の錨亭――「ラム酒と噂話、そして揺れないベッド」')
        },
        {
          x: 43,
          y: 14,
          text: L('Empório do Pino — "Preços justos!" Alguém riscou "justos" e escreveu "pela hora da morte".', 'Pino\'s Emporium — "Fair prices!" Someone crossed out "fair" and wrote "daylight robbery".', 'Emporio di Pino — "Prezzi onesti!" Qualcuno ha cancellato "onesti" e scritto "da rapina".', 'Emporio de Pino — "¡Precios justos!" Alguien tachó "justos" y escribió "de atraco".', 'ピーノの雑貨店――「良心価格！」誰かが「良心」を消して「ぼったくり」と書き直している。')
        },
        {
          x: 48,
          y: 18,
          text: L('Estábulo dos Grifos de Ilsa. Não alimente os grifos com os dedos. Eles gostam demais.', 'Ilsa\'s Griffin Stable. Do not feed the griffins with your fingers. They like them too much.', 'Scuderia dei Grifoni di Ilsa. Non nutrite i grifoni con le dita. Gli piacciono troppo.', 'Establo de Grifos de Ilsa. No alimente a los grifos con los dedos. Les gustan demasiado.', 'イルサのグリフォン厩舎。指でエサをやらないこと。グリフォンは指が大好物です。')
        }
      ],
      triggers: [
        { x: 27, y: 1, w: 3, h: 1, script: 'ev_porto_portao', block: true, cond: { flag: 'mira_joined', is: false } }
      ],
      warps: [
        { x: 0, y: 16, to: 'trilha_vagalumes', tx: 49, ty: 18, dir: 'left' },
        { x: 0, y: 17, to: 'trilha_vagalumes', tx: 49, ty: 19, dir: 'left' },
        { x: 0, y: 18, to: 'trilha_vagalumes', tx: 49, ty: 20, dir: 'left' },
        { x: 6, y: 6, to: 'taverna', tx: 14, ty: 11, dir: 'up' },
        { x: 9, y: 13, to: 'loja_porto', tx: 14, ty: 9, dir: 'up' },
        { x: 27, y: 0, to: 'cavernas_cristal', tx: 23, ty: 31, dir: 'up' },
        { x: 28, y: 0, to: 'cavernas_cristal', tx: 24, ty: 31, dir: 'up' },
        { x: 29, y: 0, to: 'cavernas_cristal', tx: 24, ty: 31, dir: 'up' }
      ]
    },
    taverna: {
      id: 'taverna',
      name: L('Taverna da Âncora Dourada', 'The Golden Anchor Tavern', 'Taverna dell\'Ancora d\'Oro', 'Taberna del Ancla Dorada', '金の錨亭'),
      type: 'town',
      music: 'town',
      bg: '#2a1a10',
      tileset: 'interior',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwBBBkkkkkkkBBwwwBBBBooowwww',
        'wwwwooooooooooooowwoooooocwwww',
        'wwwwtttttttttoooowwoooooooowww',
        'wwwwooooooooooooooooooooooowww',
        'wwwwootoooootoooootooooootowww',
        'wwwwootoooootoooooooooooooowww',
        'wwwwoooooooooooooooootooooooww',
        'wwwwootoooootoooooooooooooowww',
        'wwwwootoooootoooootoooooooowww',
        'wwwwLoooooooooooooooooooooSLww',
        'wwwwwwwwwwwwwwDwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww'
      ],
      spawn: { x: 14, y: 11 },
      encounters: null,
      npcs: [
        { id: 'rosa', char: 'rosa', x: 10, y: 5, dir: 'down', script: 'npc_rosa' },
        { id: 'bartolomeu', char: 'bartolomeu', x: 21, y: 4, dir: 'down', script: 'npc_bartolomeu' },
        {
          id: 'caelum_taverna',
          char: 'caelum',
          x: 23,
          y: 6,
          dir: 'left',
          script: 'npc_caelum_taverna',
          cond: [{ flag: 'sef_joined' }, { flag: 'griffin_obtained', is: false }]
        },
        { id: 'marinheiro_taverna', char: 'marinheiro', x: 10, y: 8, dir: 'right', script: 'npc_marinheiro_taverna' },
        { id: 'aldea_taverna', char: 'aldea', x: 16, y: 8, dir: 'left', script: 'npc_aldea_taverna' }
      ],
      chests: [{ x: 25, y: 3, id: 'c1', item: 'tomo_sabedoria', count: 1 }],
      signs: [
        {
          x: 26,
          y: 11,
          text: L('Quadro de recados: "Procura-se: quem pagou a conta de Gaspar. Ninguém. Ninguém pagou." — Rosa', 'Notice board: "Wanted: whoever paid Gaspar\'s tab. Nobody. Nobody paid it." — Rosa', 'Bacheca: "Cercasi: chi ha pagato il conto di Gaspar. Nessuno. Nessuno l\'ha pagato." — Rosa', 'Tablón: "Se busca: quien pagó la cuenta de Gaspar. Nadie. Nadie la pagó." — Rosa', '掲示板：「探しています――ガスパールのツケを払った人。誰も。誰も払っていない」――ローザ')
        }
      ],
      warps: [{ x: 14, y: 12, to: 'porto_lumen', tx: 6, ty: 7, dir: 'down' }]
    },
    loja_porto: {
      id: 'loja_porto',
      name: L('Empório do Pino', 'Pino\'s Emporium', 'Emporio di Pino', 'Emporio de Pino', 'ピーノの雑貨店'),
      type: 'town',
      music: 'town',
      bg: '#2a2014',
      tileset: 'interior',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwBBBkkkkBBBwwwwBBBCBBBwwww',
        'wwwwwoooooooocwwwwwoooooooowww',
        'wwwwwtttttttooowwwwtttttooowww',
        'wwwwwoooooooooooooooooooooowww',
        'wwwwwkooookoooooooooooooCoowww',
        'wwwwwkooookoooooooooooooooowww',
        'wwwwwoooooooooooooooooSoooowww',
        'wwwwwLooooooooooooooooooooLwww',
        'wwwwwwwwwwwwwwDwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww'
      ],
      spawn: { x: 14, y: 9 },
      encounters: null,
      npcs: [
        { id: 'pino', char: 'pino', x: 9, y: 5, dir: 'down', script: 'npc_pino', shop: 'emporio_pino' },
        {
          id: 'zeferina',
          char: 'zeferina',
          x: 21,
          y: 5,
          dir: 'down',
          script: 'npc_zeferina',
          shop: 'botica_zeferina'
        },
        { id: 'estudante_loja', char: 'estudante', x: 17, y: 7, dir: 'up', script: 'npc_estudante_loja' }
      ],
      chests: [{ x: 13, y: 3, id: 'c1', gold: 120 }],
      signs: [
        {
          x: 22,
          y: 8,
          text: L('Botica Arcana de Zeferina. "Se borbulhar, não beba. Se cantar, chame-me."', 'Zeferina\'s Arcane Apothecary. "If it bubbles, don\'t drink it. If it sings, call me."', 'Spezieria Arcana di Zeferina. "Se gorgoglia, non berlo. Se canta, chiamami."', 'Botica Arcana de Zeferina. "Si burbujea, no lo bebas. Si canta, llámame."', 'ゼフェリーナの魔法薬店。「泡立ったら飲まないこと。歌い出したら呼ぶこと」')
        }
      ],
      warps: [{ x: 14, y: 10, to: 'porto_lumen', tx: 9, ty: 14, dir: 'down' }]
    },
    cavernas_cristal: {
      id: 'cavernas_cristal',
      name: L('Cavernas de Cristal', 'Crystal Caverns', 'Caverne di Cristallo', 'Cavernas de Cristal', '水晶洞窟'),
      type: 'dungeon',
      music: 'dungeon',
      bg: '#101a33',
      tileset: 'cave',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwoooowwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwCoooooooooooCwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwCooooooooooooCCwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwoooooooooooooooowwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwCooooooooooooooCwwwwwwwwwwwwcwwww',
        'wwwwwcoowwwwwwwwwwwCCoooooooooCCwwwwwwwwwwwwwoowwww',
        'wwwwwoooowwwwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwooooowww',
        'wwwwoooCoowwwwwwwwwwwwwwwoowwwwwwwwwwwwwwwoooCoowww',
        'wwwwooooooowwwwwwwwwwwwwoooowwwwwwwwwwwwoooooooowww',
        'wwwwwoooooooooooooooooooooooooooooooooooooowwooowww',
        'wwwwwwwoooowwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwwwooowww',
        'wwwwwwwwooowwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwwwwoowww',
        'wwwwWWWoooowwwwwwwrrwwwwoooowwwwwwwooowwwwwwwooowww',
        'wwwWWWWWooowwwwwrooorwwooooooowwwwooooowwwwwoooowww',
        'wwWWWWWWoooowwwroooooooooCooooooooooooooooooooowwww',
        'wwWWWWWoooooooooooCooooowwwoooooowwwooooowwwwwwwwww',
        'wwwWWWooooooowwwoooooooowwwwooooowwwwoooowwwwwwwwww',
        'wwwwwooooowwwwwwwoooowwwwwwwwoooowwwwwoooowwwwwwwww',
        'wwwwwooSoowwwwwwwwoowwwwwwwwwwooowwwwwwoooowwwwwwww',
        'wwwwwwooowwwwwwwwwoowwwwwwwwwoooowwwwwwwooooowwwwww',
        'wwwwwwwoowwwwwwwwwooooooooooooooowwwwwwwwwoooowwwww',
        'wwwwwwwooooooooooooooooooooooooowwwwwwwwwwwoooowwww',
        'wwwwwwwwwwwwwoooooooooooooooowwwwwwwwwwwwwwwooowwww',
        'wwwwwwwwwwwwwoooooooooooCoowwwwwwwwwwwwwwwwwoCcwwww',
        'wwwwwwwwwwwwwwooooooooooooowwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwoooooooooowwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwoooowwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwoooowwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww'
      ],
      spawn: { x: 24, y: 31 },
      encounters: { region: 'cavernas_cristal', rate: 0.09 },
      weather: 'dust',
      npcs: [{ id: 'mineiro', char: 'aldeao', x: 23, y: 23, dir: 'left', script: 'npc_mineiro' }],
      chests: [
        { x: 46, y: 6, id: 'c1', item: 'eter', count: 2 },
        { x: 5, y: 7, id: 'c2', item: 'cajado_safira', count: 1 },
        { x: 46, y: 25, id: 'c3', item: 'gema_potencial', count: 1 }
      ],
      signs: [
        {
          x: 7,
          y: 20,
          text: L('Placa de mineração: "Veio Norte — interditado. O cristal canta à noite e os homens não voltam."', 'Mining sign: "North Vein — closed. The crystal sings at night and men do not come back."', 'Cartello minerario: "Vena Nord — chiusa. Il cristallo canta di notte e gli uomini non tornano."', 'Cartel minero: "Veta Norte — cerrada. El cristal canta de noche y los hombres no vuelven."', '採掘場の看板：「北鉱脈――立入禁止。夜になると水晶が歌い、男たちは戻らない」')
        },
        { x: 45, y: 25, script: 'ev_eco' }
      ],
      triggers: [
        { x: 16, y: 25, w: 4, h: 2, script: 'ev_mira_cavernas', once: true, cond: { flag: 'mira_joined' } },
        { x: 21, y: 4, w: 8, h: 2, script: 'ev_golem', cond: { flag: 'golem_defeated', is: false } },
        {
          x: 35,
          y: 14,
          w: 3,
          h: 2,
          script: 'ev_contrabando',
          cond: [{ flag: 'pino_dica' }, { flag: 'contrabando_derrotado', is: false }]
        },
        {
          x: 24,
          y: 1,
          w: 3,
          h: 1,
          script: 'ev_cavernas_bloqueio',
          block: true,
          cond: { flag: 'golem_defeated', is: false }
        }
      ],
      warps: [
        { x: 23, y: 32, to: 'porto_lumen', tx: 27, ty: 1, dir: 'down' },
        { x: 24, y: 32, to: 'porto_lumen', tx: 28, ty: 1, dir: 'down' },
        { x: 25, y: 32, to: 'porto_lumen', tx: 29, ty: 1, dir: 'down' },
        { x: 24, y: 0, to: 'picos_gelidos', tx: 18, ty: 32, dir: 'up' },
        { x: 25, y: 0, to: 'picos_gelidos', tx: 19, ty: 32, dir: 'up' },
        { x: 26, y: 0, to: 'picos_gelidos', tx: 20, ty: 32, dir: 'up' }
      ]
    },
    picos_gelidos: {
      id: 'picos_gelidos',
      name: L('Picos Gélidos', 'Frostbitten Peaks', 'Picchi Gelidi', 'Picos Gélidos', '凍てつく峰'),
      type: 'route',
      music: 'field',
      bg: '#c8d8ec',
      tileset: 'snow',
      rows: [
        '#########################===########################',
        '####rrr#####nnnnnnn######=n=#####nnnnn##############',
        '###rnnnr###nnn#nnnnn####n=nn####nnnnnnnn############',
        '##rnnnnnr#nnnn#nnnnnnn##n=nnn##nnnnnnnnnn###nn######',
        '##nnnnnnnnnnnnnnnnnnnnnnnn=nnnnnnnnnnnnnnn#nnnnn####',
        '#nncnnnnn####nnnniiiinnnnn=nnnnnnnn####nnnnnncnn####',
        '#nnnnnnn######nnniiiiiinnn=nnnnnnn######nnnnnnnn####',
        '##nnnnn########nniiWWiinnn=nnnnnnnn####nnnnnnnnnn###',
        '###nnnnn######nnniiWWWiinn=nnnnnnnnnnnnnnn##nnnnnn##',
        '####nnnnnnnnnnnnniiiiiiinnn====nnnnnnnnnnn####nnnnn#',
        '#####nnnnnnnnnnnnnniiiinnnnnnnn=nnnnnnnnnnn##nnnnnn#',
        '####nn#nnnnnnnnSnnnnnnnnnnnnnnn===========nnnnnnnn==',
        '###nn###nnnnnnnnnnnnnnnnrnnnnnnnnnnnnnnnn=====n=====',
        '###nnn#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn==',
        '##nnnnnnnn#####nnnnnnnnnnnn#nnnnnnnnnnnn##nnnnnnn###',
        '#nnnnnnnn#######nnnnnnnn###nnnnn####nnn####nnnnn####',
        '#nnnnnnnnn#####nnnnn==========nnnnnnnnnnnnnnnnnn####',
        '##nnnnnnnnn###nnnnn=nnnnnnnnn=nnnnnnnnnnnnnnnnn#####',
        '###nnnnnnnnnnnnnnn=nnLnnnLnnnn=nnnnnnnnnnnnn########',
        '####nnnnnnnnnnnnnn=nnnnnnnnnnnn=nnnnnn##nnnnnn######',
        '#####nn#nnnnnnnnnn=nnnnnnnnnnnn=nnnnn####nnnnnnn####',
        '####nn###nnnnnnnnn=nnLnnnnnLnnn=nnnnnnn##nnnnnnnn###',
        '###nnnn#nnnnrnnnnnn===========n=nnnnnnnnnnnnnnnnn###',
        '##nnnnnnnnnnnnnnnnnnnnnnnn=nnnnnnnnnnnnnnrnnnnnn####',
        '#nnncnnnnnn###nnnnnnnnnnn=nnnnnnnnnnnnnnnnnnnnn#####',
        '##nnnnnnnn#####nnnnnnnnn=nnnnnnnnnnnnnnnnnnn########',
        '###nnnnnnn####nnnnnnnn==nnnnnnnnnnnnnnnnnnnnn#######',
        '####nnnnnnn##nnnnnnnn=nnnnnnnnnnnnnnnnnnnnSnnn######',
        '#####nnnnnnnnnnnnnnn=nnnn##nnnnnnnnn##nnnnnnnnn#####',
        '######nnnnnnnnnnnnn=nnnn####nnnnnnn####nnnnnnn######',
        '#######nnnnnnnnnnnn=nnnnn##nnnnnnnnnnnnnnnnn########',
        '#########nnnnnnnnnn=nnnnnnnnnnnnnn####nnnnnn########',
        '############nnnnnnn=nnnnnnn#########################',
        '##################===###############################',
        '####################################################'
      ],
      spawn: { x: 19, y: 32 },
      fastTravel: true,
      waystone: { x: 26, y: 19 },
      weather: 'snow',
      encounters: { region: 'picos_gelidos', rate: 0.07 },
      onEnter: 'ev_picos_chegada',
      npcs: [
        { id: 'hakon', char: 'hakon', x: 23, y: 19, dir: 'down', script: 'npc_hakon', shop: 'acampamento_hakon' },
        {
          id: 'kael',
          char: 'kael',
          x: 33,
          y: 25,
          dir: 'down',
          script: 'ev_kael',
          cond: { flag: 'kael_joined', is: false }
        },
        {
          id: 'caelum_picos',
          char: 'caelum',
          x: 29,
          y: 7,
          dir: 'down',
          script: 'npc_caelum_picos',
          cond: [{ flag: 'varrick_defeated' }, { flag: 'caelum_revealed', is: false }]
        },
        {
          id: 'guarda_picos',
          char: 'guarda',
          x: 46,
          y: 12,
          dir: 'left',
          script: 'npc_guarda_picos',
          cond: { flag: 'chave_obtida', is: false }
        }
      ],
      chests: [
        { x: 3, y: 5, id: 'c1', item: 'pocao_maior', count: 2 },
        { x: 45, y: 5, id: 'c2', item: 'tonico_forte', count: 3 },
        { x: 4, y: 24, id: 'c3', item: 'arco_composto', count: 1 }
      ],
      signs: [
        {
          x: 15,
          y: 11,
          text: L('Pedra de marco: "A leste, a Fortaleza Rubra. Ao norte, onde o céu se parte, as Ruínas Celestes."', 'Waymarker: "East, the Crimson Fortress. North, where the sky breaks, the Celestial Ruins."', 'Pietra miliare: "A est, la Fortezza Rossa. A nord, dove il cielo si spezza, le Rovine Celesti."', 'Mojón: "Al este, la Fortaleza Roja. Al norte, donde el cielo se quiebra, las Ruinas Celestes."', '道標：「東に紅の要塞。北、空が裂ける場所に天空の遺跡」')
        },
        {
          x: 42,
          y: 27,
          text: L('Um aviso pregado com uma flecha: "Área de caça de Hakon. Lobos-da-neve à solta. Se ouvir um uivo branco, corra."', 'A notice pinned by an arrow: "Hakon\'s hunting ground. Snow wolves about. If you hear a white howl, run."', 'Un avviso fissato con una freccia: "Riserva di Hakon. Lupi delle nevi in giro. Se senti un ululato bianco, scappa."', 'Un aviso clavado con una flecha: "Coto de caza de Hakon. Lobos de nieve sueltos. Si oyes un aullido blanco, corre."', '矢で留められた張り紙：「ハーコンの猟場。雪狼に注意。白い遠吠えが聞こえたら逃げろ」')
        }
      ],
      triggers: [
        { x: 32, y: 24, w: 4, h: 3, script: 'ev_kael', once: true, cond: { flag: 'kael_joined', is: false } },
        {
          x: 4,
          y: 15,
          w: 2,
          h: 2,
          script: 'ev_fera',
          cond: [{ quest: 'sq_fera_branca', status: 'active' }, { flag: 'fera_derrotada', is: false }]
        },
        {
          x: 35,
          y: 2,
          w: 2,
          h: 2,
          script: 'ev_grifo_negro',
          cond: [{ quest: 'sq_grifo_negro', status: 'active' }, { flag: 'grifo_negro_derrotado', is: false }]
        },
        {
          x: 50,
          y: 11,
          w: 1,
          h: 3,
          script: 'ev_picos_portao',
          block: true,
          cond: { not: { item: 'chave_fortaleza', count: 1 } }
        },
        {
          x: 25,
          y: 1,
          w: 3,
          h: 1,
          script: 'ev_picos_norte_bloqueio',
          block: true,
          cond: { flag: 'caelum_mentor', is: false }
        }
      ],
      warps: [
        { x: 18, y: 33, to: 'cavernas_cristal', tx: 24, ty: 1, dir: 'down' },
        { x: 19, y: 33, to: 'cavernas_cristal', tx: 25, ty: 1, dir: 'down' },
        { x: 20, y: 33, to: 'cavernas_cristal', tx: 26, ty: 1, dir: 'down' },
        { x: 51, y: 11, to: 'fortaleza_rubra', tx: 24, ty: 34, dir: 'up' },
        { x: 51, y: 12, to: 'fortaleza_rubra', tx: 25, ty: 34, dir: 'up' },
        { x: 51, y: 13, to: 'fortaleza_rubra', tx: 26, ty: 34, dir: 'up' },
        { x: 25, y: 0, to: 'ruinas_celestes', tx: 24, ty: 29, dir: 'up' },
        { x: 26, y: 0, to: 'ruinas_celestes', tx: 25, ty: 29, dir: 'up' },
        { x: 27, y: 0, to: 'ruinas_celestes', tx: 26, ty: 29, dir: 'up' }
      ]
    },
    fortaleza_rubra: {
      id: 'fortaleza_rubra',
      name: L('Fortaleza Rubra', 'Crimson Fortress', 'Fortezza Rossa', 'Fortaleza Rubra', '紅の要塞'),
      type: 'castle',
      music: 'dungeon',
      bg: '#2a0d10',
      tileset: 'castle',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwBooooooooBwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwpoooooooopwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwoooooooooowwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwpoooooooopwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwoooooooooowwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwpoooooooopwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwouowwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwoooowwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwXXXXXXXXXXbbbbXXXXXXXXXXwwwwwwwwwwwwwwww',
        'wwwwwcoootowwXXXXXXXXXXbbbbXXXXXXXXXXwwcooBBBoowwwwww',
        'wwwwwoooooowwwwwwwwwwwooooooowwwwwwwwwwoooooooowwwwww',
        'wwwwwooooooooooooopoooooooooooopooooooooooootoowwwwww',
        'wwwwwwwwowwwwwwwwwwooooooooooooowwwwwwwwwwwooooowwwww',
        'wwwwwwwwowwwwwwwwwwpooooooooooopwwwwwwwwwwwwwowwwwwww',
        'wowowowoowwwwwwwwwwooooooooooooowwwwwwwwwwwwoowwwwwww',
        'wowowowooooooooowwwpooooSooooopwwwwwwwwwwwwwowwwwwwww',
        'wooooooooooooooowwwwwwwooooowwwwwwwwwwwwwwwwowwwwwwww',
        'wwwwwwwwwwwwwwwowwwwwwwooooowwwwwwwwooooooooooowwwwww',
        'wcoooooSwwwwwwwowwwwwwwooooowwwwwwwwoXXXXXXXXXowwwwww',
        'wooooooowwwwwwwooooooooooooooooooooooXXXcXXXXXowwwwww',
        'wooooooooooooooowwwwwwwooooowwwwwwwwoXXXbXXXXXowwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwooooowwwwwwwwooooboooooowwwwww',
        'wwwwwwwwwwwwwwwwwwwXXXXbbbbbXXXXwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwXXXXbbbbbXXXXwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwooooowwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwpoooooooooooopwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwoooooooooooooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwpoooooooooooopwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwooooooooooooowwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwpoooooooooooopwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwoooooooooooooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwwwwwwww'
      ],
      spawn: { x: 25, y: 34 },
      weather: 'embers',
      encounters: { region: 'fortaleza_rubra', rate: 0.08 },
      npcs: [
        {
          id: 'tova',
          char: 'tova',
          x: 1,
          y: 15,
          dir: 'down',
          script: 'ev_tova',
          cond: { flag: 'tova_freed', is: false }
        },
        {
          id: 'varrick',
          char: 'varrick',
          x: 23,
          y: 1,
          dir: 'down',
          script: 'npc_varrick',
          cond: { flag: 'varrick_defeated', is: false }
        },
        {
          id: 'guarda_forte1',
          char: 'guarda',
          x: 21,
          y: 27,
          dir: 'right',
          script: 'npc_guarda_forte',
          cond: { flag: 'patio_limpo', is: false }
        },
        {
          id: 'guarda_forte2',
          char: 'guarda',
          x: 28,
          y: 27,
          dir: 'left',
          script: 'npc_guarda_forte',
          cond: { flag: 'patio_limpo', is: false }
        }
      ],
      chests: [
        { x: 5, y: 10, id: 'c1', item: 'elixir', count: 1 },
        { x: 39, y: 10, id: 'c2', item: 'armadura_ferro', count: 1 },
        { x: 1, y: 19, id: 'c3', item: 'pocao_maior', count: 3 },
        { x: 40, y: 20, id: 'c4', item: 'lamina_rubra', count: 1 }
      ],
      signs: [
        {
          x: 24,
          y: 16,
          text: L('Ordem do dia: "Toda forja deve produzir lâminas de cinza. Recusa = cela. — Cap. Varrick"', 'Order of the day: "Every forge shall produce ash blades. Refusal = cell. — Capt. Varrick"', 'Ordine del giorno: "Ogni fucina produca lame di cenere. Rifiuto = cella. — Cap. Varrick"', 'Orden del día: "Toda fragua producirá hojas de ceniza. Negarse = celda. — Cap. Varrick"', '本日の命令：「全ての炉は灰の刃を鍛えよ。拒否は投獄。――ヴァリック隊長」')
        },
        {
          x: 7,
          y: 19,
          text: L('Riscos na parede da cela, contando dias. Ao lado, alguém desenhou um martelo sorridente.', 'Scratches on the cell wall, counting days. Beside them, someone drew a smiling hammer.', 'Graffi sul muro della cella, a contare i giorni. Accanto, qualcuno ha disegnato un martello sorridente.', 'Rayas en la pared de la celda, contando días. Al lado, alguien dibujó un martillo sonriente.', '牢の壁に日数を数える傷。その横に、誰かが笑う金槌を描いている。')
        }
      ],
      triggers: [
        { x: 19, y: 30, w: 12, h: 1, script: 'ev_fortaleza_entrada', once: true },
        { x: 18, y: 27, w: 14, h: 1, script: 'ev_fortaleza_patio', cond: { flag: 'patio_limpo', is: false } },
        { x: 1, y: 17, w: 1, h: 1, script: 'ev_tova', once: true, cond: { flag: 'tova_freed', is: false } },
        {
          x: 21,
          y: 4,
          w: 6,
          h: 1,
          script: 'ev_varrick',
          cond: [{ flag: 'tova_freed' }, { flag: 'varrick_defeated', is: false }]
        },
        {
          x: 21,
          y: 4,
          w: 6,
          h: 1,
          script: 'ev_varrick_espera',
          block: true,
          cond: { flag: 'tova_freed', is: false }
        }
      ],
      warps: [
        { x: 24, y: 35, to: 'picos_gelidos', tx: 50, ty: 11, dir: 'left' },
        { x: 25, y: 35, to: 'picos_gelidos', tx: 50, ty: 12, dir: 'left' },
        { x: 26, y: 35, to: 'picos_gelidos', tx: 50, ty: 13, dir: 'left' }
      ]
    },
    ruinas_celestes: {
      id: 'ruinas_celestes',
      name: L('Ruínas Celestes', 'Celestial Ruins', 'Rovine Celesti', 'Ruinas Celestes', '天空の遺跡'),
      type: 'dungeon',
      music: 'dungeon',
      bg: '#2b2350',
      tileset: 'ruins',
      rows: [
        'WWWWWWWWWWWWWWWWWWWWWWWuuuWWWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWWWWoooWWWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWpoooooooooopWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWoooooooooooWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWpooooooooopWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWoooooooooooWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWpooooooooopWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWWWobbWWWWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWWWWbWWWWWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWpoopWWWWWWWWWWWWWWbWWWWWWWWWWWWWWWWpoocpWWWWW',
        'WWWWWoocoWWWWWWWWWWWWWobbWWWWWWWWWWWWWWWoooooWWWWW',
        'WWWWWoooobbbbbbbbbbooooooooobbbbbbbbbbbboooooWWWWW',
        'WWWWWpooopWWWWWWWWWogggogggoWWWWWWWWWWWWpooopWWWWW',
        'WWWWWWWbWWWWWWWWWWWooooooooooWWWWWWWWWWWWWbWWWWWWW',
        'WWWWWWWbWWWWWWWWWWWpoooCooooopWWWWWWWWWWWWbWWWWWWW',
        'WWWWWWWbWWWWWWWWWWWoooooooooooWWWWWWWWWWWWbWWWWWWW',
        'WWWpooobooopWWWWWWWWWWWbbbWWWWWWWWWWWpoooobooopWWW',
        'WWWoSoooooooWWWWWWWWWWWbbbWWWWWWWWWWWooooooooooWWW',
        'WWWooooMoooobbbbbbbbbbbbbbbbbbbbbbbbbooooMooooWWWW',
        'WWWpooooooopWWWWWWWWWWWbbbWWWWWWWWWWWpoooooooopWWW',
        'WWWWWWWbWWWWWWWWWWWWWWWbbbWWWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWbWWWWWWWWWWWWWWWbbbWWWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWbWWWWWWWWWWWWpoooooooopWWWWWWWWWWWWWWWWWWWW',
        'WWWWWpobopWWWWWWWWWWoooooooooooWWWWWWWWWWWWWWWWWWW',
        'WWWWWoocoWWWWWWWWWWWooooooooooWWWWWWWWWWWWWWWWWWWW',
        'WWWWWpooopWWWWWWWWWWoooooooooooWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWpoooSoooopWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWWWWWoooWWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWWWWW===WWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWWWWW===WWWWWWWWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWWWWWWWWW===WWWWWWWWWWWWWWWWWWWWWWW'
      ],
      spawn: { x: 25, y: 29 },
      fastTravel: true,
      waystone: { x: 24, y: 24 },
      weather: 'dust',
      encounters: { region: 'ruinas_celestes', rate: 0.08 },
      onEnter: 'ev_ruinas_chegada',
      npcs: [
        { id: 'vulto', char: 'vulto', x: 45, y: 17, dir: 'down', script: 'npc_vulto', shop: 'vulto_fantasma' },
        {
          id: 'lyra',
          char: 'lyra',
          x: 23,
          y: 3,
          dir: 'down',
          script: 'npc_lyra_ruinas',
          cond: [{ flag: 'lyra_freed' }, { flag: 'aurora_rekindled', is: false }]
        },
        {
          id: 'lyra_casulo',
          char: 'lyra_ash',
          x: 23,
          y: 3,
          dir: 'down',
          script: 'npc_lyra_casulo',
          cond: { flag: 'lyra_freed', is: false }
        }
      ],
      chests: [
        { x: 43, y: 9, id: 'c1', item: 'pocao_suprema', count: 1 },
        { x: 7, y: 10, id: 'c2', item: 'gema_talento', count: 1 },
        { x: 7, y: 24, id: 'c3', item: 'lagrima_aurora', count: 1 }
      ],
      signs: [
        {
          x: 4,
          y: 17,
          text: L('Inscrição antiga: "Quem guarda a chama não deve desejá-la."', 'Ancient inscription: "Whoever guards the flame must never covet it."', 'Iscrizione antica: "Chi custodisce la fiamma non deve desiderarla."', 'Inscripción antigua: "Quien guarda la llama no debe desearla."', '古い碑文：「炎を守る者は、炎を欲してはならない」')
        },
        {
          x: 24,
          y: 26,
          text: L('Um relevo gasto mostra sete guardiões de mãos dadas sob a aurora. O rosto de um deles foi arrancado da pedra.', 'A worn relief shows seven guardians holding hands beneath the aurora. One face has been chiselled away.', 'Un rilievo consunto mostra sette custodi mano nella mano sotto l\'aurora. Il volto di uno è stato scalpellato via.', 'Un relieve gastado muestra siete guardianes de la mano bajo la aurora. El rostro de uno fue arrancado de la piedra.', '擦り切れたレリーフ。オーロラの下で手を取り合う七人の守り手。そのうち一人の顔だけが削り取られている。')
        }
      ],
      triggers: [
        { x: 42, y: 11, w: 1, h: 1, script: 'ev_ruinas_eco', once: true },
        { x: 21, y: 5, w: 5, h: 1, script: 'ev_lyra', cond: { flag: 'lyra_freed', is: false } },
        {
          x: 23,
          y: 1,
          w: 3,
          h: 1,
          script: 'ev_ruinas_bloqueio',
          block: true,
          cond: { flag: 'caelum_revealed', is: false }
        }
      ],
      warps: [
        { x: 24, y: 30, to: 'picos_gelidos', tx: 25, ty: 1, dir: 'down' },
        { x: 25, y: 30, to: 'picos_gelidos', tx: 26, ty: 1, dir: 'down' },
        { x: 26, y: 30, to: 'picos_gelidos', tx: 27, ty: 1, dir: 'down' },
        { x: 23, y: 0, to: 'santuario_veu', tx: 22, ty: 30, dir: 'up' },
        { x: 24, y: 0, to: 'santuario_veu', tx: 23, ty: 30, dir: 'up' },
        { x: 25, y: 0, to: 'santuario_veu', tx: 24, ty: 30, dir: 'up' }
      ]
    },
    santuario_veu: {
      id: 'santuario_veu',
      name: L('Santuário do Véu', 'Sanctum of the Veil', 'Santuario del Velo', 'Santuario del Velo', 'ヴェールの聖域'),
      type: 'dungeon',
      music: 'final',
      bg: '#0c0716',
      tileset: 'ruins',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwCpoooooooopCwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwoooooooooooowwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwCooooooooooCwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwoooooooooooowwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwpoooooooooopwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwuuwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwXXXXXXXXXXXXXXbbXXXXXXXXXXXwwwwwwwww',
        'wwwwwwwwwwXXXXXXXXXXXXXXbbXXXXXXXXXXXwwwwwwwww',
        'wwwwwcoooooooooooooooooooooooooooooooocwwwwwww',
        'wwwwwoooCoooooooooooooooooooooooooCooowwwwwwww',
        'wwwwwoowwwwwwwwwwwwwwwooowwwwwwwwwwwwoowwwwwww',
        'wwwwwoowwwwwwwwwwwwwwwooowwwwwwwwwwwwoowwwwwww',
        'wwwwwoowwwwwpooooopwwwooowwwpoooooopwoowwwwwww',
        'wwwwwooooooooooooooooooooooooooooooooowwwwwwww',
        'wwwwwwwwwwwwpooooopwwwooowwwpoooooopwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwXXbbbXXwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwXXbbbXXwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwpoooooooopwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwoCoooooCoowwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwooooSooooowwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwpoooooooopwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwooowwwwwwwwwwwwwwwwwwwww'
      ],
      spawn: { x: 23, y: 30 },
      weather: 'embers',
      encounters: { region: 'santuario_veu', rate: 0.08 },
      npcs: [
        {
          id: 'caelum_final',
          char: 'caelum_herald',
          x: 24,
          y: 1,
          dir: 'down',
          script: 'ev_caelum_final',
          cond: { flag: 'aurora_rekindled', is: false }
        }
      ],
      chests: [
        { x: 5, y: 11, id: 'c1', item: 'megalixir', count: 1 },
        { x: 38, y: 11, id: 'c2', item: 'estrela_cadente', count: 1 }
      ],
      signs: [
        {
          x: 22,
          y: 24,
          text: L('No chão, centenas de pingentes partidos, como o de Aren. Cada um, uma luz que alguém deixou de esperar.', 'On the floor, hundreds of broken pendants, like Aren\'s. Each one, a light someone stopped waiting for.', 'Sul pavimento, centinaia di ciondoli spezzati, come quello di Aren. Ognuno, una luce che qualcuno ha smesso di attendere.', 'En el suelo, cientos de colgantes rotos, como el de Aren. Cada uno, una luz que alguien dejó de esperar.', '床には、アレンのものと同じ割れたペンダントが何百も。そのひとつひとつが、誰かが待つのをやめた光。')
        }
      ],
      triggers: [
        { x: 24, y: 10, w: 2, h: 1, script: 'ev_santuario_entrada', once: true },
        { x: 32, y: 16, w: 1, h: 1, script: 'ev_eco_santuario', once: true },
        { x: 21, y: 4, w: 8, h: 1, script: 'ev_caelum_final', cond: { flag: 'aurora_rekindled', is: false } },
        {
          x: 13,
          y: 16,
          w: 3,
          h: 1,
          script: 'ev_devorador',
          cond: [{ quest: 'sq_nona_vida', status: 'active' }, { flag: 'devorador_derrotado', is: false }]
        }
      ],
      warps: [
        { x: 22, y: 31, to: 'ruinas_celestes', tx: 23, ty: 1, dir: 'down' },
        { x: 23, y: 31, to: 'ruinas_celestes', tx: 24, ty: 1, dir: 'down' },
        { x: 24, y: 31, to: 'ruinas_celestes', tx: 25, ty: 1, dir: 'down' }
      ]
    }
  };
})();
