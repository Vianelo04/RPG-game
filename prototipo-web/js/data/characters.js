(function () {
  const G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  const make = (id, def) => Object.assign({ id, playable: false, voice: 'mid' }, def);

  G.DATA.characters = {
    aren: make('aren', {
      name: L('Aren', 'Aren', 'Aren', 'Aren', 'アレン'),
      title: L('Aprendiz de Ferreiro', 'Blacksmith Apprentice', 'Apprendista Fabbro', 'Aprendiz de Herrero', '鍛冶見習い'),
      playable: true,
      classId: 'spellblade',
      bio: L(
        'Aren Valcor, 19 anos, aprendiz de ferreiro em Vila Aurora. Há cinco anos, na Noite Cinzenta, sua irmã Lyra desapareceu enquanto ele se escondia, paralisado de medo. Carrega no peito o pingente partido dela e, nos olhos azuis, uma culpa que nunca aprendeu a nomear. Quer encontrá-la e reacender a aurora, mesmo que ainda não acredite que merece ser chamado de herói.',
        'Aren Valcor, 19, apprentice blacksmith in Aurora Village. Five years ago, on the Grey Night, his sister Lyra vanished while he hid, frozen with fear. He wears her broken pendant over his heart and, in his blue eyes, a guilt he never learned to name. He wants to find her and rekindle the aurora, even if he does not yet believe he deserves to be called a hero.',
        'Aren Valcor, 19 anni, apprendista fabbro a Villa Aurora. Cinque anni fa, nella Notte Grigia, sua sorella Lyra scomparve mentre lui si nascondeva, paralizzato dalla paura. Porta sul petto il suo ciondolo spezzato e, negli occhi azzurri, un senso di colpa che non ha mai saputo nominare. Vuole ritrovarla e riaccendere l\'aurora, anche se non crede ancora di meritare il nome di eroe.',
        'Aren Valcor, 19 años, aprendiz de herrero en Villa Aurora. Hace cinco años, en la Noche Gris, su hermana Lyra desapareció mientras él se escondía, paralizado de miedo. Lleva sobre el pecho el colgante roto de ella y, en sus ojos azules, una culpa que nunca aprendió a nombrar. Quiere encontrarla y reavivar la aurora, aunque todavía no crea merecer que lo llamen héroe.',
        'アレン・ヴァルコア、19歳。オーロラ村の鍛冶見習い。五年前の「灰色の夜」、恐怖で身動きできず隠れていた間に、姉のリラが姿を消した。胸には姉の割れたペンダント、青い瞳には名付けようのない罪悪感。英雄と呼ばれる資格などないと思いながらも、姉を見つけ、オーロラを再び灯すと誓う。'
      ),
      look: { skin: '#f1c9a5', hair: '#f2d16b', hairStyle: 'messy', eyes: '#3a8fe0', outfit: '#4f6a8f', outfit2: '#8b5a2b', accent: '#ffb347', build: 'medium', extra: [] },
      voice: 'mid',
      personality: L('Gentil, hesitante, teimoso quando importa', 'Gentle, hesitant, stubborn when it matters', 'Gentile, esitante, testardo quando conta', 'Amable, vacilante, terco cuando importa', '優しく迷いがちだが、大事な時には頑固')
    }),
    brann: make('brann', {
      name: L('Brann', 'Brann', 'Brann', 'Brann', 'ブラン'),
      title: L('Muralha Resmungona', 'The Grumbling Wall', 'Il Muro Brontolone', 'La Muralla Gruñona', 'ぼやく城壁'),
      playable: true,
      classId: 'tank',
      bio: L(
        'Ex-sargento da Guarda Rubra, baixo, largo como uma porta e de barba trançada. Desertou quando recebeu ordens de queimar uma aldeia doente. Fala pouco, resmunga muito e não consegue passar por um animal ferido sem parar. Carrega uma raposa de três patas chamada Faísca.',
        'Former Red Guard sergeant, short, broad as a door, with a braided beard. He deserted when ordered to burn a sick village. Speaks little, grumbles a lot, and cannot pass a wounded animal without stopping. He travels with a three-legged fox named Spark.',
        'Ex sergente della Guardia Rossa, basso, largo come una porta e con la barba intrecciata. Disertò quando gli ordinarono di bruciare un villaggio malato. Parla poco, brontola molto e non riesce a ignorare un animale ferito. Viaggia con una volpe a tre zampe di nome Favilla.',
        'Exsargento de la Guardia Roja, bajo, ancho como una puerta y de barba trenzada. Desertó cuando le ordenaron quemar una aldea enferma. Habla poco, gruñe mucho y no puede pasar junto a un animal herido sin detenerse. Viaja con una zorra de tres patas llamada Chispa.',
        '元紅衛兵の軍曹。背は低いが扉のように横幅があり、編んだ髭を蓄えている。病の村を焼けと命じられて脱走した。口数は少なく文句は多いが、傷ついた動物を見過ごせない。三本足の狐「ヒバナ」を連れている。'
      ),
      look: { skin: '#d9a77c', hair: '#8a4b2a', hairStyle: 'bald', eyes: '#5b3a1e', outfit: '#6b6f78', outfit2: '#7a2e2e', accent: '#c9a24a', build: 'broad', extra: ['beard', 'scar'] },
      voice: 'low',
      personality: L('Rabugento por fora, coração mole por dentro', 'Gruff outside, soft-hearted inside', 'Burbero fuori, tenero dentro', 'Gruñón por fuera, tierno por dentro', '外は無愛想、中は情に厚い'),
      joinsAt: 'brann_joined'
    }),
    sef: make('sef', {
      name: L('Sef', 'Sef', 'Sef', 'Sef', 'セフ'),
      title: L('Sombra das Docas', 'Shadow of the Docks', 'Ombra dei Moli', 'Sombra de los Muelles', '波止場の影'),
      playable: true,
      classId: 'assassin',
      bio: L(
        'Ladra de Porto Lumen, cresceu entre caixotes e redes de pesca. Rápida com a língua e mais rápida com as mãos. Ri de tudo para não admitir nada, principalmente o medo de que, cedo ou tarde, todo mundo vai embora.',
        'A thief from Port Lumen who grew up among crates and fishing nets. Quick with her tongue and quicker with her hands. She laughs at everything so she never has to admit anything, least of all her fear that sooner or later everyone leaves.',
        'Ladra di Porto Lumen, cresciuta tra casse e reti da pesca. Lingua svelta e mani ancora più svelte. Ride di tutto per non ammettere niente, soprattutto la paura che, prima o poi, tutti se ne vadano.',
        'Ladrona de Puerto Lumen, creció entre cajas y redes de pesca. Rápida con la lengua y más rápida con las manos. Se ríe de todo para no admitir nada, sobre todo el miedo a que, tarde o temprano, todos se marchen.',
        'ルーメン港の盗賊。木箱と漁網の間で育った。口は達者で、手はさらに速い。何でも笑い飛ばすのは、何も認めずに済むから。いつか皆いなくなる、という恐れだけは特に。'
      ),
      look: { skin: '#c68e62', hair: '#2b2238', hairStyle: 'bob', eyes: '#3fc9a0', outfit: '#2f3a4a', outfit2: '#5a3d6b', accent: '#e05a7a', build: 'slim', extra: ['earring', 'freckles'] },
      voice: 'high',
      personality: L('Sarcástica, leal sem admitir', 'Sarcastic, loyal without admitting it', 'Sarcastica, leale senza ammetterlo', 'Sarcástica, leal sin admitirlo', '皮肉屋だが、認めずとも誠実'),
      joinsAt: 'sef_joined'
    }),
    mira: make('mira', {
      name: L('Mira', 'Mira', 'Mira', 'Mira', 'ミラ'),
      title: L('Estudiosa da Aurora', 'Aurora Scholar', 'Studiosa dell\'Aurora', 'Erudita de la Aurora', 'オーロラ研究者'),
      playable: true,
      classId: 'cleric',
      bio: L(
        'A aluna mais brilhante da Academia de Porto Lumen e também a mais nervosa. Óculos redondos, dedos manchados de tinta, sempre com um livro a mais do que consegue carregar. Sabe mais sobre a aurora do que qualquer mestre, mas treme quando precisa falar em voz alta.',
        'The brightest student at the Port Lumen Academy, and the most nervous. Round glasses, ink-stained fingers, always carrying one more book than she can hold. She knows more about the aurora than any master, yet trembles whenever she must speak aloud.',
        'La studentessa più brillante dell\'Accademia di Porto Lumen, e la più nervosa. Occhiali tondi, dita macchiate d\'inchiostro, sempre con un libro in più di quanti ne possa portare. Sa dell\'aurora più di qualsiasi maestro, ma trema quando deve parlare ad alta voce.',
        'La alumna más brillante de la Academia de Puerto Lumen, y también la más nerviosa. Gafas redondas, dedos manchados de tinta, siempre con un libro más de los que puede cargar. Sabe más de la aurora que cualquier maestro, pero tiembla cuando tiene que hablar en voz alta.',
        'ルーメン港アカデミー一の秀才で、一番の心配性。丸眼鏡にインクの染みた指、いつも持ちきれないほどの本を抱えている。オーロラについては誰よりも詳しいのに、人前で話すと声が震えてしまう。'
      ),
      look: { skin: '#f4d6c0', hair: '#6b3fa0', hairStyle: 'braid', eyes: '#9b6bd8', outfit: '#e8e2d0', outfit2: '#3d5a8a', accent: '#7fd4ff', build: 'slim', extra: ['glasses', 'freckles'] },
      voice: 'high',
      personality: L('Ansiosa, brilhante, aprende a confiar em si', 'Anxious, brilliant, learning to trust herself', 'Ansiosa, brillante, impara a fidarsi di sé', 'Ansiosa, brillante, aprende a confiar en sí misma', '不安がりで聡明、自分を信じることを学ぶ'),
      joinsAt: 'mira_joined'
    }),
    kael: make('kael', {
      name: L('Kael', 'Kael', 'Kael', 'Kael', 'ケール'),
      title: L('Herdeiro Fugitivo', 'Runaway Heir', 'Erede in Fuga', 'Heredero Fugitivo', '逃げた跡取り'),
      playable: true,
      classId: 'ranger',
      bio: L(
        'Kael Aldren, terceiro filho de uma casa nobre do norte, fugiu na véspera do próprio noivado levando apenas um arco e um sorriso insuportável. Garante que nunca errou uma flecha. Erra várias. Por trás da pose, carrega o medo de ser apenas um sobrenome.',
        'Kael Aldren, third son of a northern noble house, ran away the night before his own betrothal with nothing but a bow and an unbearable grin. Swears he has never missed a shot. Misses several. Behind the pose hides the fear of being nothing more than a surname.',
        'Kael Aldren, terzo figlio di una casata nobile del nord, fuggì la notte prima del proprio fidanzamento con solo un arco e un sorriso insopportabile. Giura di non aver mai mancato un colpo. Ne manca parecchi. Dietro la posa, la paura di essere soltanto un cognome.',
        'Kael Aldren, tercer hijo de una casa noble del norte, huyó la víspera de su propio compromiso con solo un arco y una sonrisa insoportable. Jura que nunca ha fallado un tiro. Falla varios. Tras la pose, el miedo a no ser más que un apellido.',
        'ケール・アルドレン。北方貴族の三男で、自分の婚約式の前夜に弓一本と鼻につく笑顔だけを持って逃げ出した。「矢を外したことはない」と言い張るが、よく外す。気取った態度の裏には、家名だけの人間で終わる恐れがある。'
      ),
      look: { skin: '#f0cfb0', hair: '#c0392b', hairStyle: 'ponytail', eyes: '#2ecc71', outfit: '#2e5e3a', outfit2: '#d8c690', accent: '#f1c40f', build: 'slim', extra: ['earring', 'hat'] },
      voice: 'mid',
      personality: L('Convencido, charmoso, mais frágil do que parece', 'Cocky, charming, more fragile than he looks', 'Spavaldo, affascinante, più fragile di quanto sembri', 'Engreído, encantador, más frágil de lo que parece', '自信過剰で魅力的、見た目より脆い'),
      joinsAt: 'kael_joined'
    }),
    tova: make('tova', {
      name: L('Tova', 'Tova', 'Tova', 'Tova', 'トーヴァ'),
      title: L('Martelo Risonho', 'The Laughing Hammer', 'Il Martello Ridente', 'El Martillo Risueño', '笑う大槌'),
      playable: true,
      classId: 'bruiser',
      bio: L(
        'Ex-aprendiz de Mestre Oswin e eterna rival de Aren na forja. Tem quase dois metros, ombros de touro e a risada mais alta de Valdoria. Partiu para o norte para forjar com ferro estelar e acabou presa por se recusar a fazer armas de cinza para a Guarda Rubra.',
        'Former apprentice of Master Oswin and Aren\'s eternal rival at the forge. Nearly two meters tall, shoulders of a bull, and the loudest laugh in Valdoria. She went north to work star-iron and was imprisoned for refusing to forge ash weapons for the Red Guard.',
        'Ex apprendista di Mastro Oswin ed eterna rivale di Aren alla forgia. Quasi due metri, spalle da toro e la risata più forte di Valdoria. Andò a nord a forgiare il ferro stellare e fu imprigionata per essersi rifiutata di creare armi di cenere per la Guardia Rossa.',
        'Ex aprendiz del Maestro Oswin y eterna rival de Aren en la fragua. Casi dos metros, hombros de toro y la risa más fuerte de Valdoria. Se fue al norte a forjar hierro estelar y acabó presa por negarse a fabricar armas de ceniza para la Guardia Roja.',
        'オズウィン親方の元弟子で、鍛冶場でのアレンの永遠のライバル。身長は二メートル近く、牛のような肩、ヴァルドリア一の大笑い。星鉄を鍛えに北へ旅立ったが、紅衛兵のために灰の武器を作ることを拒み、囚われの身となった。'
      ),
      look: { skin: '#a86f4c', hair: '#ff7a2f', hairStyle: 'mohawk', eyes: '#f5a623', outfit: '#7a4a2a', outfit2: '#3b3b3b', accent: '#ffd24a', build: 'broad', extra: ['freckles', 'scar'] },
      voice: 'low',
      personality: L('Alegre, competitiva, protetora feroz', 'Cheerful, competitive, fiercely protective', 'Allegra, competitiva, protettiva feroce', 'Alegre, competitiva, protectora feroz', '陽気で負けず嫌い、仲間思いの猛者'),
      joinsAt: 'tova_freed'
    }),
    lyra: make('lyra', {
      name: L('Lyra', 'Lyra', 'Lyra', 'Lyra', 'リラ'),
      title: L('A Irmã Perdida', 'The Lost Sister', 'La Sorella Perduta', 'La Hermana Perdida', '失われた姉'),
      classId: 'mage',
      bio: L(
        'Irmã mais velha de Aren, guardiã aprendiz da aurora. Desapareceu na Noite Cinzenta depois de mandar o irmão se esconder. Cantava para ele dormir com a mesma melodia que a aurora parecia acompanhar.',
        'Aren\'s older sister, an apprentice keeper of the aurora. She vanished on the Grey Night after telling her brother to hide. She used to sing him to sleep with a melody the aurora seemed to follow.',
        'Sorella maggiore di Aren, custode apprendista dell\'aurora. Scomparve nella Notte Grigia dopo aver detto al fratello di nascondersi. Lo cullava con una melodia che l\'aurora sembrava seguire.',
        'Hermana mayor de Aren, guardiana aprendiz de la aurora. Desapareció en la Noche Gris tras decirle a su hermano que se escondiera. Le cantaba para dormir una melodía que la aurora parecía seguir.',
        'アレンの姉で、オーロラの守り手見習い。灰色の夜、弟に隠れるよう言った後に姿を消した。オーロラが寄り添うかのような旋律で、弟を寝かしつけていた。'
      ),
      look: { skin: '#f1c9a5', hair: '#f7e08a', hairStyle: 'long', eyes: '#3a8fe0', outfit: '#e8f4ff', outfit2: '#6fb7d9', accent: '#b6fff2', build: 'slim', extra: [] },
      voice: 'high',
      personality: L('Corajosa, terna, cansada de ser forte', 'Brave, tender, tired of being strong', 'Coraggiosa, tenera, stanca di essere forte', 'Valiente, tierna, cansada de ser fuerte', '勇敢で優しく、強くあることに疲れている')
    }),
    lyra_ash: make('lyra_ash', {
      name: L('Lyra Corrompida', 'Corrupted Lyra', 'Lyra Corrotta', 'Lyra Corrompida', '堕ちたリラ'),
      title: L('Coração Acinzentado', 'Ashen Heart', 'Cuore di Cenere', 'Corazón Ceniciento', '灰の心'),
      classId: 'mage',
      bio: L('Lyra, presa há cinco anos dentro de um casulo de cinzas, usada como âncora pelo Arauto.', 'Lyra, trapped for five years in a cocoon of ash, used as an anchor by the Herald.', 'Lyra, prigioniera da cinque anni in un bozzolo di cenere, usata come àncora dall\'Araldo.', 'Lyra, atrapada cinco años en un capullo de ceniza, usada como ancla por el Heraldo.', '五年間灰の繭に囚われ、使者の錨として利用されていたリラ。'),
      look: { skin: '#b9b2c4', hair: '#6e6a7a', hairStyle: 'long', eyes: '#ff4f6d', outfit: '#3a3346', outfit2: '#1f1a28', accent: '#ff7a59', build: 'slim', extra: ['mask'] },
      voice: 'high',
      personality: L('Perdida entre o eco e a memória', 'Lost between echo and memory', 'Perduta tra eco e memoria', 'Perdida entre el eco y la memoria', '残響と記憶の狭間で迷う')
    }),
    caelum: make('caelum', {
      name: L('Irmão Caelum', 'Brother Caelum', 'Fratello Caelum', 'Hermano Caelum', 'カエルム修道士'),
      title: L('Monge Andarilho', 'Wandering Monk', 'Monaco Errante', 'Monje Errante', '旅の修道士'),
      classId: 'cleric',
      bio: L(
        'Monge viajante de voz mansa e manto cinza, sempre com uma palavra gentil e um chá quente. Cuida de feridos por onde passa. Diz que já foi guardião de algo muito antigo, mas muda de assunto com um sorriso.',
        'A soft-spoken traveling monk in a grey mantle, always ready with a kind word and a warm tea. He tends the wounded wherever he goes. He says he once guarded something very old, then changes the subject with a smile.',
        'Monaco viaggiatore dalla voce mite e dal mantello grigio, sempre pronto con una parola gentile e un tè caldo. Cura i feriti ovunque passi. Dice di aver custodito qualcosa di molto antico, poi cambia discorso con un sorriso.',
        'Monje viajero de voz suave y manto gris, siempre con una palabra amable y un té caliente. Cura a los heridos allá donde va. Dice que una vez custodió algo muy antiguo, y luego cambia de tema con una sonrisa.',
        '灰色の外套をまとった物腰柔らかな旅の修道士。いつも優しい言葉と温かいお茶を差し出し、行く先々で傷ついた者を癒やす。かつて「とても古いもの」を守っていたと言うが、微笑んで話をそらす。'
      ),
      look: { skin: '#e6cfb8', hair: '#d9d9e3', hairStyle: 'hood', eyes: '#8fa3b8', outfit: '#7d7a86', outfit2: '#4a4752', accent: '#c4b5fd', build: 'medium', extra: ['beard'] },
      voice: 'low',
      personality: L('Sereno, sábio, estranhamente triste', 'Serene, wise, strangely sad', 'Sereno, saggio, stranamente triste', 'Sereno, sabio, extrañamente triste', '穏やかで賢く、どこか物悲しい')
    }),
    caelum_herald: make('caelum_herald', {
      name: L('Caelum, o Arauto', 'Caelum, the Herald', 'Caelum, l\'Araldo', 'Caelum, el Heraldo', '灰の使者カエルム'),
      title: L('Arauto das Cinzas', 'Herald of Ash', 'Araldo della Cenere', 'Heraldo de las Cenizas', '灰の使者'),
      classId: 'mage',
      bio: L('O antigo guardião da aurora, que apagou o céu na Noite Cinzenta acreditando libertar o mundo.', 'The ancient keeper of the aurora, who darkened the sky on the Grey Night believing he was freeing the world.', 'L\'antico custode dell\'aurora, che oscurò il cielo nella Notte Grigia credendo di liberare il mondo.', 'El antiguo guardián de la aurora, que apagó el cielo en la Noche Gris creyendo liberar al mundo.', '灰色の夜に空を消し、世界を解き放つと信じたオーロラの古き守り手。'),
      look: { skin: '#cfc6d6', hair: '#f0f0ff', hairStyle: 'long', eyes: '#ff9b4a', outfit: '#2a2433', outfit2: '#7d7a86', accent: '#ff6a3d', build: 'medium', extra: ['crown', 'beard'] },
      voice: 'low',
      personality: L('Convicto, cansado, sem ódio', 'Convinced, weary, without hatred', 'Convinto, stanco, senza odio', 'Convencido, cansado, sin odio', '確信に満ち、疲れ果て、憎しみはない')
    }),
    edda: make('edda', {
      name: L('Vó Edda', 'Granny Edda', 'Nonna Edda', 'Abuela Edda', 'エッダばあちゃん'),
      title: L('Avó de Aren', 'Aren\'s Grandmother', 'Nonna di Aren', 'Abuela de Aren', 'アレンの祖母'),
      bio: L('Criou Aren e Lyra sozinha. Faz o melhor pão de mel do vale e nunca, nunca culpou o neto.', 'Raised Aren and Lyra alone. Bakes the best honey bread in the valley and never, ever blamed her grandson.', 'Ha cresciuto Aren e Lyra da sola. Fa il miglior pane al miele della valle e non ha mai incolpato il nipote.', 'Crió sola a Aren y a Lyra. Hornea el mejor pan de miel del valle y nunca, jamás, culpó a su nieto.', 'アレンとリラを一人で育てた。谷一番の蜂蜜パンを焼き、孫を責めたことは一度もない。'),
      look: { skin: '#e8c4a0', hair: '#e8e8ee', hairStyle: 'bob', eyes: '#6a8fb5', outfit: '#9b4f5a', outfit2: '#efe2c8', accent: '#f4b6c2', build: 'old', extra: ['glasses'] },
      voice: 'mid',
      personality: L('Calorosa, firme, cheia de ditados', 'Warm, firm, full of sayings', 'Calorosa, decisa, piena di proverbi', 'Cálida, firme, llena de refranes', '温かく芯が強い、ことわざ好き')
    }),
    oswin: make('oswin', {
      name: L('Mestre Oswin', 'Master Oswin', 'Mastro Oswin', 'Maestro Oswin', 'オズウィン親方'),
      title: L('Ferreiro de Vila Aurora', 'Aurora Village Smith', 'Fabbro di Villa Aurora', 'Herrero de Villa Aurora', 'オーロラ村の鍛冶師'),
      bio: L('Mãos de couro, coração de brasa. Ensinou Aren que todo metal tem medo do fogo antes de virar lâmina.', 'Hands of leather, heart of embers. Taught Aren that every metal fears the fire before it becomes a blade.', 'Mani di cuoio, cuore di brace. Ha insegnato ad Aren che ogni metallo teme il fuoco prima di diventare lama.', 'Manos de cuero, corazón de brasa. Enseñó a Aren que todo metal teme al fuego antes de volverse hoja.', '革のような手に熾火の心。「どんな鉄も刃になる前は火を怖がる」とアレンに教えた。'),
      look: { skin: '#c48a5f', hair: '#5a5a5a', hairStyle: 'short', eyes: '#3b2a1a', outfit: '#5b3a24', outfit2: '#2d2d2d', accent: '#ff8a3d', build: 'broad', extra: ['beard', 'scar'] },
      voice: 'low',
      personality: L('Bruto, justo, orgulhoso dos aprendizes', 'Rough, fair, proud of his apprentices', 'Rude, giusto, fiero dei suoi apprendisti', 'Rudo, justo, orgulloso de sus aprendices', '無骨で公正、弟子を誇りに思う')
    }),
    tito: make('tito', {
      name: L('Tito', 'Tito', 'Tito', 'Tito', 'ティト'),
      title: L('Fã Número Um', 'Number One Fan', 'Fan Numero Uno', 'Fan Número Uno', '一番のファン'),
      bio: L('Oito anos, um joelho sempre ralado e a certeza absoluta de que Aren é o maior herói do mundo.', 'Eight years old, a forever-scraped knee and the absolute certainty that Aren is the greatest hero alive.', 'Otto anni, un ginocchio sempre sbucciato e la certezza assoluta che Aren sia il più grande eroe del mondo.', 'Ocho años, una rodilla siempre raspada y la certeza absoluta de que Aren es el mayor héroe del mundo.', '八歳。いつも膝を擦りむいていて、アレンこそ世界一の英雄だと信じて疑わない。'),
      look: { skin: '#f0c08f', hair: '#7a4a1f', hairStyle: 'spiky', eyes: '#4a3520', outfit: '#3fa34d', outfit2: '#8b6b3a', accent: '#ffd166', build: 'small', extra: ['freckles'] },
      voice: 'high',
      personality: L('Entusiasmado, valente demais para o tamanho', 'Enthusiastic, too brave for his size', 'Entusiasta, troppo coraggioso per la sua taglia', 'Entusiasta, demasiado valiente para su tamaño', '元気いっぱい、体に似合わぬ勇気')
    }),
    ivone: make('ivone', {
      name: L('Dona Ivone', 'Mrs. Ivone', 'Signora Ivone', 'Doña Ivone', 'イヴォーネさん'),
      title: L('Mercearia da Vila', 'Village Grocer', 'Drogheria del Villaggio', 'Tendera del Pueblo', '村の雑貨屋'),
      bio: L('Sabe de tudo que acontece na vila antes de acontecer.', 'Knows everything that happens in the village before it happens.', 'Sa tutto ciò che succede al villaggio prima che succeda.', 'Sabe todo lo que pasa en el pueblo antes de que pase.', '村の出来事は起こる前から知っている。'),
      look: { skin: '#e0b48c', hair: '#a0522d', hairStyle: 'ponytail', eyes: '#5a3a1a', outfit: '#d9a441', outfit2: '#f5e6c8', accent: '#e76f51', build: 'medium', extra: ['earring'] },
      voice: 'mid',
      personality: L('Fofoqueira, generosa', 'Gossipy, generous', 'Pettegola, generosa', 'Chismosa, generosa', '噂好きで気前がいい')
    }),
    dario: make('dario', {
      name: L('Dario', 'Dario', 'Dario', 'Dario', 'ダリオ'),
      title: L('Fazendeiro', 'Farmer', 'Contadino', 'Granjero', '農夫'),
      bio: L('Cria galinhas, fala com elas e jura que elas respondem.', 'Raises chickens, talks to them, and swears they answer back.', 'Alleva galline, ci parla e giura che rispondono.', 'Cría gallinas, habla con ellas y jura que le contestan.', '鶏を育て、話しかけ、返事が来ると言い張る。'),
      look: { skin: '#c99366', hair: '#3d2b1f', hairStyle: 'short', eyes: '#3d2b1f', outfit: '#6b8e23', outfit2: '#8b7355', accent: '#f4d35e', build: 'medium', extra: ['hat', 'beard'] },
      voice: 'low',
      personality: L('Simples, preocupado', 'Simple, worried', 'Semplice, preoccupato', 'Sencillo, preocupado', '素朴で心配性')
    }),
    pino: make('pino', {
      name: L('Pino', 'Pino', 'Pino', 'Pino', 'ピーノ'),
      title: L('Mercador Ganancioso', 'Greedy Merchant', 'Mercante Avido', 'Mercader Codicioso', '強欲な商人'),
      bio: L('Vende de tudo, inclusive o que não é dele. Conta moedas dormindo. Tem um coração, dizem, guardado num cofre.', 'Sells everything, including what is not his. Counts coins in his sleep. Has a heart, they say, locked in a safe.', 'Vende di tutto, anche ciò che non è suo. Conta monete nel sonno. Ha un cuore, dicono, chiuso in una cassaforte.', 'Vende de todo, incluso lo que no es suyo. Cuenta monedas dormido. Tiene corazón, dicen, guardado en una caja fuerte.', '何でも売る、自分の物でなくとも。寝ながら金を数える。心はあるらしい、金庫の中に。'),
      look: { skin: '#e3b98f', hair: '#1f1f1f', hairStyle: 'short', eyes: '#c9a227', outfit: '#7b2d8b', outfit2: '#d4af37', accent: '#ffd700', build: 'small', extra: ['hat', 'earring'] },
      voice: 'high',
      personality: L('Ganancioso, bajulador, covarde', 'Greedy, flattering, cowardly', 'Avido, adulatore, codardo', 'Codicioso, adulador, cobarde', '強欲でおべっか使い、臆病')
    }),
    durval: make('durval', {
      name: L('Durval', 'Durval', 'Durval', 'Durval', 'ドゥルヴァル'),
      title: L('Ferreiro do Porto', 'Port Blacksmith', 'Fabbro del Porto', 'Herrero del Puerto', '港の鍛冶屋'),
      bio: L('Velho amigo e rival de Oswin. Diz que as lâminas do porto cortam até sal.', 'Old friend and rival of Oswin. Claims port blades cut even salt.', 'Vecchio amico e rivale di Oswin. Dice che le lame del porto tagliano persino il sale.', 'Viejo amigo y rival de Oswin. Dice que las hojas del puerto cortan hasta la sal.', 'オズウィンの旧友でライバル。港の刃は塩まで斬ると豪語する。'),
      look: { skin: '#8d5a3b', hair: '#d0d0d0', hairStyle: 'bald', eyes: '#2a1a0a', outfit: '#3a4a5a', outfit2: '#6b3a1a', accent: '#ff9f43', build: 'broad', extra: ['beard', 'earring'] },
      voice: 'low',
      personality: L('Orgulhoso, barulhento', 'Proud, loud', 'Orgoglioso, rumoroso', 'Orgulloso, ruidoso', '誇り高く騒がしい')
    }),
    zeferina: make('zeferina', {
      name: L('Zeferina', 'Zeferina', 'Zeferina', 'Zeferina', 'ゼフェリーナ'),
      title: L('Boticária Arcana', 'Arcane Apothecary', 'Speziale Arcana', 'Boticaria Arcana', '魔法薬師'),
      bio: L('Vende poções, pergaminhos e conselhos que ninguém pediu. Seu chapéu é maior que sua paciência.', 'Sells potions, scrolls, and advice nobody asked for. Her hat is bigger than her patience.', 'Vende pozioni, pergamene e consigli non richiesti. Il suo cappello è più grande della sua pazienza.', 'Vende pociones, pergaminos y consejos que nadie pidió. Su sombrero es más grande que su paciencia.', '薬に巻物、頼まれてもいない助言を売る。帽子は忍耐より大きい。'),
      look: { skin: '#f2d2c9', hair: '#2e8b57', hairStyle: 'long', eyes: '#ff69b4', outfit: '#3b1f5c', outfit2: '#9370db', accent: '#00e5ff', build: 'old', extra: ['hat', 'earring'] },
      voice: 'high',
      personality: L('Excêntrica, mordaz', 'Eccentric, sharp-tongued', 'Eccentrica, pungente', 'Excéntrica, mordaz', '風変わりで毒舌')
    }),
    ilsa: make('ilsa', {
      name: L('Ilsa', 'Ilsa', 'Ilsa', 'Ilsa', 'イルサ'),
      title: L('Tratadora de Grifos', 'Griffin Keeper', 'Custode dei Grifoni', 'Cuidadora de Grifos', 'グリフォン厩舎番'),
      bio: L('Fala com grifos melhor do que com gente. Tem cicatrizes de bico nos braços e orgulho de cada uma.', 'Talks to griffins better than to people. Has beak scars on her arms and is proud of every one.', 'Parla con i grifoni meglio che con le persone. Ha cicatrici di becco sulle braccia e ne va fiera.', 'Habla con los grifos mejor que con la gente. Tiene cicatrices de pico en los brazos y presume de cada una.', '人よりグリフォンと話すのが得意。腕のくちばし傷は一つ残らず自慢の種。'),
      look: { skin: '#d8a47f', hair: '#f5deb3', hairStyle: 'braid', eyes: '#8b4513', outfit: '#556b2f', outfit2: '#deb887', accent: '#87ceeb', build: 'medium', extra: ['scar'] },
      voice: 'mid',
      personality: L('Direta, apaixonada por grifos', 'Blunt, griffin-obsessed', 'Schietta, appassionata di grifoni', 'Directa, apasionada por los grifos', '率直でグリフォン一筋')
    }),
    bento: make('bento', {
      name: L('Velho Bento', 'Old Bento', 'Vecchio Bento', 'Viejo Bento', 'ベント爺さん'),
      title: L('Faroleiro', 'Lighthouse Keeper', 'Guardiano del Faro', 'Farero', '灯台守'),
      bio: L('Há vinte anos acende o farol todas as noites para uma filha que não fala mais com ele.', 'For twenty years he has lit the lighthouse every night for a daughter who no longer speaks to him.', 'Da vent\'anni accende il faro ogni notte per una figlia che non gli parla più.', 'Desde hace veinte años enciende el faro cada noche para una hija que ya no le habla.', '二十年間、口をきかなくなった娘のために毎晩灯台に火を灯している。'),
      look: { skin: '#d9b08c', hair: '#f5f5f5', hairStyle: 'messy', eyes: '#4682b4', outfit: '#1f3a5f', outfit2: '#f0e6d2', accent: '#ffcc00', build: 'old', extra: ['beard', 'hat'] },
      voice: 'low',
      personality: L('Solitário, poético, arrependido', 'Lonely, poetic, regretful', 'Solitario, poetico, pentito', 'Solitario, poético, arrepentido', '孤独で詩的、後悔を抱える')
    }),
    marisa: make('marisa', {
      name: L('Marisa', 'Marisa', 'Marisa', 'Marisa', 'マリサ'),
      title: L('Peixeira', 'Fishmonger', 'Pescivendola', 'Pescadera', '魚売り'),
      bio: L('Filha de Bento. Vende peixe nas docas e evita olhar para o farol.', 'Bento\'s daughter. Sells fish at the docks and avoids looking at the lighthouse.', 'Figlia di Bento. Vende pesce ai moli ed evita di guardare il faro.', 'Hija de Bento. Vende pescado en los muelles y evita mirar al faro.', 'ベントの娘。波止場で魚を売り、灯台から目を背けている。'),
      look: { skin: '#d9a07a', hair: '#4a2c2a', hairStyle: 'ponytail', eyes: '#4682b4', outfit: '#2f6f8f', outfit2: '#f0e6d2', accent: '#ff7f50', build: 'medium', extra: [] },
      voice: 'mid',
      personality: L('Orgulhosa, magoada', 'Proud, hurt', 'Orgogliosa, ferita', 'Orgullosa, dolida', '誇り高く傷ついている')
    }),
    gaspar: make('gaspar', {
      name: L('Gaspar', 'Gaspar', 'Gaspar', 'Gaspar', 'ガスパール'),
      title: L('Marinheiro Endividado', 'Indebted Sailor', 'Marinaio Indebitato', 'Marinero Endeudado', '借金まみれの船乗り'),
      bio: L('Perdeu o barco, a sorte e quase a esperança. Deve dinheiro a Pino desde a Noite Cinzenta.', 'Lost his boat, his luck and almost his hope. Has owed Pino money since the Grey Night.', 'Ha perso la barca, la fortuna e quasi la speranza. Deve soldi a Pino dalla Notte Grigia.', 'Perdió su barco, su suerte y casi la esperanza. Le debe dinero a Pino desde la Noche Gris.', '船も運も希望もほぼ失った。灰色の夜以来ピーノに借金がある。'),
      look: { skin: '#b07850', hair: '#5a4a3a', hairStyle: 'messy', eyes: '#3a3a3a', outfit: '#4a5a6a', outfit2: '#8a7a5a', accent: '#a0a0a0', build: 'medium', extra: ['beard', 'eyepatch'] },
      voice: 'low',
      personality: L('Triste, honesto quando sóbrio', 'Sad, honest when sober', 'Triste, onesto quando sobrio', 'Triste, honesto cuando está sobrio', '悲しげで、しらふなら正直')
    }),
    rosa: make('rosa', {
      name: L('Rosa', 'Rosa', 'Rosa', 'Rosa', 'ローザ'),
      title: L('Taverneira', 'Tavern Keeper', 'Locandiera', 'Tabernera', '酒場の女主人'),
      bio: L('Dona da Taverna Âncora Torta. Serve sopa grátis para quem chora e expulsa quem não paga.', 'Owner of the Crooked Anchor Tavern. Serves free soup to those who cry and throws out those who do not pay.', 'Padrona della Taverna Ancora Storta. Zuppa gratis per chi piange, fuori chi non paga.', 'Dueña de la Taberna Ancla Torcida. Sopa gratis para quien llora y fuera quien no paga.', '「曲がり錨亭」の女主人。泣く者にはスープを無料で、払わぬ者は叩き出す。'),
      look: { skin: '#e6b89c', hair: '#b22222', hairStyle: 'bob', eyes: '#228b22', outfit: '#8b0000', outfit2: '#f5f5dc', accent: '#ffd700', build: 'medium', extra: ['earring'] },
      voice: 'mid',
      personality: L('Durona, maternal', 'Tough, motherly', 'Tosta, materna', 'Dura, maternal', '気丈で面倒見がいい')
    }),
    bartolomeu: make('bartolomeu', {
      name: L('Bartolomeu', 'Bartholomew', 'Bartolomeo', 'Bartolomé', 'バルトロメウ'),
      title: L('Gato Oráculo', 'Oracle Cat', 'Gatto Oracolo', 'Gato Oráculo', '予言猫'),
      bio: L('Um gato malhado que fala, prevê o futuro e exige sardinhas como pagamento. Ninguém sabe quantos anos tem. Ele diz que nove vidas é pouco.', 'A talking tabby who foretells the future and demands sardines as payment. Nobody knows his age. He says nine lives is not enough.', 'Un gatto tigrato che parla, predice il futuro ed esige sardine come compenso. Nessuno sa quanti anni abbia. Dice che nove vite sono poche.', 'Un gato atigrado que habla, predice el futuro y exige sardinas como pago. Nadie sabe su edad. Dice que nueve vidas son pocas.', '未来を語り、報酬にイワシを要求するしゃべる虎猫。年齢は誰も知らない。本人いわく「九つの命じゃ足りない」。'),
      look: { skin: '#e09a4a', hair: '#b5651d', hairStyle: 'spiky', eyes: '#7cfc00', outfit: '#e09a4a', outfit2: '#f5deb3', accent: '#7cfc00', build: 'small', extra: ['ears'] },
      voice: 'high',
      personality: L('Enigmático, preguiçoso, vaidoso', 'Enigmatic, lazy, vain', 'Enigmatico, pigro, vanitoso', 'Enigmático, perezoso, vanidoso', '謎めいて怠惰で自惚れ屋')
    }),
    varrick: make('varrick', {
      name: L('Capitão Varrick', 'Captain Varrick', 'Capitano Varrick', 'Capitán Varrick', 'ヴァリック隊長'),
      title: L('Comandante da Guarda Rubra', 'Commander of the Red Guard', 'Comandante della Guardia Rossa', 'Comandante de la Guardia Roja', '紅衛兵司令官'),
      bio: L('Promete ordem e cobra em medo. Vende os doentes de cinza como mão de obra e chama isso de proteção.', 'Promises order and collects in fear. Sells the ash-sick as labor and calls it protection.', 'Promette ordine e riscuote in paura. Vende i malati di cenere come manodopera e lo chiama protezione.', 'Promete orden y cobra en miedo. Vende a los enfermos de ceniza como mano de obra y lo llama protección.', '秩序を約束し、恐怖で取り立てる。灰の病人を労働力として売り、それを保護と呼ぶ。'),
      look: { skin: '#e0b090', hair: '#1a1a1a', hairStyle: 'short', eyes: '#b22222', outfit: '#8b0000', outfit2: '#2f2f2f', accent: '#ffd700', build: 'broad', extra: ['scar', 'eyepatch'] },
      voice: 'low',
      personality: L('Cruel, calculista, vaidoso', 'Cruel, calculating, vain', 'Crudele, calcolatore, vanitoso', 'Cruel, calculador, vanidoso', '冷酷で計算高く、虚栄心が強い')
    }),
    hakon: make('hakon', {
      name: L('Hakon', 'Hakon', 'Hakon', 'Hakon', 'ハーコン'),
      title: L('Caçador das Neves', 'Snow Hunter', 'Cacciatore delle Nevi', 'Cazador de las Nieves', '雪原の狩人'),
      bio: L('Caçador do norte que perdeu o irmão para uma fera antiga. Não fala de vingança; fala de encerrar.', 'A northern hunter who lost his brother to an ancient beast. He does not speak of revenge, only of closure.', 'Cacciatore del nord che ha perso il fratello per una bestia antica. Non parla di vendetta, ma di chiudere.', 'Cazador del norte que perdió a su hermano por una bestia antigua. No habla de venganza, sino de cerrar.', '古の獣に兄を奪われた北の狩人。復讐ではなく、けじめを語る。'),
      look: { skin: '#e8d0b8', hair: '#d4a373', hairStyle: 'long', eyes: '#5f9ea0', outfit: '#8b7d6b', outfit2: '#f5f5f5', accent: '#a52a2a', build: 'broad', extra: ['beard', 'scar'] },
      voice: 'low',
      personality: L('Silencioso, firme', 'Quiet, steady', 'Silenzioso, saldo', 'Silencioso, firme', '寡黙で揺るがない')
    }),
    vulto: make('vulto', {
      name: L('Vulto', 'Wisp', 'Ombra', 'Bulto', '影売り'),
      title: L('Mercador Fantasma', 'Ghost Merchant', 'Mercante Fantasma', 'Mercader Fantasma', '幽霊商人'),
      bio: L('Um mercador que morreu na Noite Cinzenta e esqueceu de parar de trabalhar. Aceita ouro, mas preferia lembranças.', 'A merchant who died on the Grey Night and forgot to stop working. Accepts gold, but would rather have memories.', 'Un mercante morto nella Notte Grigia che ha dimenticato di smettere di lavorare. Accetta oro, ma preferirebbe ricordi.', 'Un mercader que murió en la Noche Gris y olvidó dejar de trabajar. Acepta oro, aunque preferiría recuerdos.', '灰色の夜に死に、働くのをやめ忘れた商人。金も受け取るが、本当は思い出が欲しい。'),
      look: { skin: '#cfe8ff', hair: '#9ad1ff', hairStyle: 'hood', eyes: '#ffffff', outfit: '#5c7a99', outfit2: '#2a3d52', accent: '#b0e0ff', build: 'slim', extra: ['mask'] },
      voice: 'high',
      personality: L('Melancólico, cortês', 'Melancholic, courteous', 'Malinconico, cortese', 'Melancólico, cortés', '物憂げで礼儀正しい')
    }),
    guarda: make('guarda', {
      name: L('Guarda Rubro', 'Red Guard', 'Guardia Rossa', 'Guardia Roja', '紅衛兵'),
      title: L('Soldado', 'Soldier', 'Soldato', 'Soldado', '兵士'),
      bio: L('Mais um elmo vermelho a serviço de Varrick.', 'Another red helmet in Varrick\'s service.', 'Un altro elmo rosso al servizio di Varrick.', 'Otro yelmo rojo al servicio de Varrick.', 'ヴァリックに仕える赤兜の一人。'),
      look: { skin: '#d2a07a', hair: '#3a2a1a', hairStyle: 'hood', eyes: '#2a2a2a', outfit: '#9b1c1c', outfit2: '#4a4a4a', accent: '#c0c0c0', build: 'broad', extra: ['hat'] },
      voice: 'low',
      personality: L('Arrogante', 'Arrogant', 'Arrogante', 'Arrogante', '横柄')
    }),
    aldea: make('aldea', {
      name: L('Aldeã', 'Villager', 'Paesana', 'Aldeana', '村人'),
      title: L('Moradora', 'Resident', 'Abitante', 'Vecina', '住人'),
      bio: L('Gente simples de Valdoria.', 'Simple folk of Valdoria.', 'Gente semplice di Valdoria.', 'Gente sencilla de Valdoria.', 'ヴァルドリアの素朴な人々。'),
      look: { skin: '#e8be98', hair: '#8b4513', hairStyle: 'long', eyes: '#4a3a2a', outfit: '#c2777f', outfit2: '#f5e6d3', accent: '#9acd32', build: 'medium', extra: [] },
      voice: 'mid',
      personality: L('Amável', 'Kind', 'Gentile', 'Amable', '親切')
    }),
    aldeao: make('aldeao', {
      name: L('Aldeão', 'Villager', 'Paesano', 'Aldeano', '村人'),
      title: L('Morador', 'Resident', 'Abitante', 'Vecino', '住人'),
      bio: L('Gente simples de Valdoria.', 'Simple folk of Valdoria.', 'Gente semplice di Valdoria.', 'Gente sencilla de Valdoria.', 'ヴァルドリアの素朴な人々。'),
      look: { skin: '#c89070', hair: '#2f2f2f', hairStyle: 'short', eyes: '#3a2a1a', outfit: '#5f7f9f', outfit2: '#7a6a5a', accent: '#d2b48c', build: 'medium', extra: ['beard'] },
      voice: 'low',
      personality: L('Trabalhador', 'Hard-working', 'Lavoratore', 'Trabajador', '働き者')
    }),
    marinheiro: make('marinheiro', {
      name: L('Marinheiro', 'Sailor', 'Marinaio', 'Marinero', '船乗り'),
      title: L('Gente do Porto', 'Port Folk', 'Gente del Porto', 'Gente del Puerto', '港の人'),
      bio: L('Cheira a sal e a histórias exageradas.', 'Smells of salt and exaggerated stories.', 'Sa di sale e di storie esagerate.', 'Huele a sal y a historias exageradas.', '潮と大げさな話の匂いがする。'),
      look: { skin: '#a8714f', hair: '#1c1c1c', hairStyle: 'hood', eyes: '#1c1c1c', outfit: '#f0f0f0', outfit2: '#1e3a5f', accent: '#d62828', build: 'broad', extra: ['earring', 'beard'] },
      voice: 'low',
      personality: L('Falastrão', 'Boastful', 'Spaccone', 'Fanfarrón', 'ほら吹き')
    }),
    estudante: make('estudante', {
      name: L('Estudante', 'Student', 'Studente', 'Estudiante', '学生'),
      title: L('Academia de Lumen', 'Lumen Academy', 'Accademia di Lumen', 'Academia de Lumen', 'ルーメン学院'),
      bio: L('Um aluno da Academia.', 'A student of the Academy.', 'Uno studente dell\'Accademia.', 'Un alumno de la Academia.', '学院の生徒。'),
      look: { skin: '#f0d0b0', hair: '#4169e1', hairStyle: 'short', eyes: '#1e90ff', outfit: '#e8e2d0', outfit2: '#3d5a8a', accent: '#7fd4ff', build: 'slim', extra: ['glasses'] },
      voice: 'mid',
      personality: L('Curioso', 'Curious', 'Curioso', 'Curioso', '好奇心旺盛')
    }),
    eco: make('eco', {
      name: L('Voz no Vento', 'Voice in the Wind', 'Voce nel Vento', 'Voz en el Viento', '風の声'),
      title: L('???', '???', '???', '???', '？？？'),
      bio: L('Um sussurro que parece conhecer Aren.', 'A whisper that seems to know Aren.', 'Un sussurro che sembra conoscere Aren.', 'Un susurro que parece conocer a Aren.', 'アレンを知っているかのような囁き。'),
      look: { skin: '#cfd8ff', hair: '#e0e8ff', hairStyle: 'long', eyes: '#b6fff2', outfit: '#9fb4ff', outfit2: '#6f7fbf', accent: '#b6fff2', build: 'slim', extra: ['mask'] },
      voice: 'high',
      personality: L('Distante', 'Distant', 'Distante', 'Distante', '遠い')
    })
  };
})();
