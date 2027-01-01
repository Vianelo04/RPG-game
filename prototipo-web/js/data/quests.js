(function () {
  const G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });
  const step = (type, target, text, count) => ({ type, target, count: count || 1, text });

  G.DATA.quests = {
    mq01_cinzas_vila: {
      id: 'mq01_cinzas_vila', kind: 'main', chapter: 1, difficulty: 1, giver: 'edda',
      title: L('Cinzas sobre a Vila', 'Ash over the Village', 'Cenere sul Villaggio', 'Ceniza sobre la Aldea', '村に降る灰'),
      desc: L('Cinzas voltaram a cair sobre Vila Aurora. Vó Edda pede que Aren se prepare antes que algo pior aconteça.', 'Ash is falling over Aurora Village again. Grandma Edda asks Aren to prepare before something worse happens.', 'La cenere è tornata a cadere su Villa Aurora. Nonna Edda chiede ad Aren di prepararsi prima che accada di peggio.', 'La ceniza vuelve a caer sobre Villa Aurora. La abuela Edda pide a Aren que se prepare antes de que ocurra algo peor.', 'オーロラ村に再び灰が降り始めた。エッダおばあちゃんは、もっと悪いことが起きる前に備えるようアレンに頼む。'),
      steps: [
        step('talk', 'oswin', L('Fale com Mestre Oswin na ferraria.', 'Talk to Master Oswin at the forge.', 'Parla con Mastro Oswin alla forgia.', 'Habla con el maestro Oswin en la herrería.', '鍛冶場でオズウィン親方と話す。')),
        step('flag', 'tutorial_battle_done', L('Vença o treino de combate.', 'Win the combat training.', 'Vinci l\'allenamento di combattimento.', 'Gana el entrenamiento de combate.', '戦闘訓練に勝利する。')),
        step('talk', 'edda', L('Volte para casa e fale com Vó Edda.', 'Return home and talk to Grandma Edda.', 'Torna a casa e parla con Nonna Edda.', 'Vuelve a casa y habla con la abuela Edda.', '家に戻り、エッダおばあちゃんと話す。'))
      ],
      rewards: { gold: 100, xp: 40, items: { pocao_menor: 3 } },
      next: 'mq02_trilha'
    },
    mq02_trilha: {
      id: 'mq02_trilha', kind: 'main', chapter: 1, difficulty: 1, giver: 'edda',
      title: L('A Trilha dos Vagalumes', 'The Firefly Trail', 'Il Sentiero delle Lucciole', 'El Sendero de las Luciérnagas', '蛍の小道'),
      desc: L('Os vagalumes que Lyra amava estão se apagando. Siga a trilha e descubra de onde vêm as cinzas.', 'The fireflies Lyra loved are going dark. Follow the trail and find where the ash comes from.', 'Le lucciole che Lyra amava si stanno spegnendo. Segui il sentiero e scopri da dove viene la cenere.', 'Las luciérnagas que Lyra amaba se apagan. Sigue el sendero y descubre de dónde viene la ceniza.', 'リラが愛した蛍が消えかけている。小道を辿り、灰の出どころを突き止めよう。'),
      steps: [
        step('reach', 'trilha_vagalumes', L('Siga para a Trilha dos Vagalumes.', 'Head to the Firefly Trail.', 'Raggiungi il Sentiero delle Lucciole.', 'Dirígete al Sendero de las Luciérnagas.', '蛍の小道へ向かう。')),
        step('talk', 'caelum', L('Fale com o monge que descansa na trilha.', 'Talk to the monk resting on the trail.', 'Parla con il monaco che riposa sul sentiero.', 'Habla con el monje que descansa en el sendero.', '小道で休む修道士と話す。')),
        step('reach', 'bosque_sussurrante', L('Entre no Bosque Sussurrante.', 'Enter the Whispering Woods.', 'Entra nel Bosco Sussurrante.', 'Entra en el Bosque Susurrante.', 'ささやきの森に入る。'))
      ],
      rewards: { gold: 120, xp: 80, items: { erva_regenerante: 2, tonico: 2 } },
      next: 'mq03_bosque'
    },
    mq03_bosque: {
      id: 'mq03_bosque', kind: 'main', chapter: 1, difficulty: 2, giver: null,
      title: L('O Uivo no Bosque', 'The Howl in the Woods', 'L\'Ululato nel Bosco', 'El Aullido en el Bosque', '森に響く遠吠え'),
      desc: L('Um uivo carregado de cinzas ecoa entre as árvores. Algo comanda os lobos do bosque.', 'A howl laden with ash echoes among the trees. Something commands the wolves of the woods.', 'Un ululato carico di cenere echeggia tra gli alberi. Qualcosa comanda i lupi del bosco.', 'Un aullido cargado de ceniza resuena entre los árboles. Algo comanda a los lobos del bosque.', '灰をはらんだ遠吠えが木々に響く。何かが森の狼たちを率いている。'),
      steps: [
        step('flag', 'brann_joined', L('Encontre o desconhecido que protege um animal ferido.', 'Find the stranger protecting a wounded animal.', 'Trova lo sconosciuto che protegge un animale ferito.', 'Encuentra al desconocido que protege a un animal herido.', '傷ついた動物を守る見知らぬ男を探す。')),
        step('boss', 'lobo_alfa', L('Derrote o Lobo-Cinzento Alfa no coração do bosque.', 'Defeat the Ashen Alpha Wolf in the heart of the woods.', 'Sconfiggi il Lupo Cenerino Alfa nel cuore del bosco.', 'Derrota al Lobo Ceniciento Alfa en el corazón del bosque.', '森の奥で灰狼アルファを倒す。'))
      ],
      rewards: { gold: 200, xp: 200, items: { pocao: 3 } },
      next: 'mq04_porto'
    },
    mq04_porto: {
      id: 'mq04_porto', kind: 'main', chapter: 2, difficulty: 2, giver: null,
      title: L('Luzes de Porto Lumen', 'Lights of Port Lumen', 'Luci di Porto Lumen', 'Luces de Puerto Lumen', 'ルーメン港の灯'),
      desc: L('Dizem que a Academia de Lumen estuda a aurora. Talvez alguém lá saiba o que aconteceu com Lyra.', 'They say the Lumen Academy studies the aurora. Perhaps someone there knows what happened to Lyra.', 'Si dice che l\'Accademia di Lumen studi l\'aurora. Forse qualcuno lì sa cosa è successo a Lyra.', 'Dicen que la Academia de Lumen estudia la aurora. Quizá alguien allí sepa qué le pasó a Lyra.', 'ルーメン学院はオーロラを研究しているという。リラに何があったか知る者がいるかもしれない。'),
      steps: [
        step('reach', 'porto_lumen', L('Chegue a Porto Lumen.', 'Reach Port Lumen.', 'Raggiungi Porto Lumen.', 'Llega a Puerto Lumen.', 'ルーメン港に着く。')),
        step('flag', 'sef_joined', L('Recupere o pingente roubado nas docas.', 'Recover the pendant stolen at the docks.', 'Recupera il ciondolo rubato ai moli.', 'Recupera el colgante robado en los muelles.', '波止場で盗まれたペンダントを取り戻す。')),
        step('flag', 'mira_joined', L('Procure a estudiosa da aurora na Academia.', 'Seek the aurora scholar at the Academy.', 'Cerca la studiosa dell\'aurora all\'Accademia.', 'Busca a la erudita de la aurora en la Academia.', '学院でオーロラ研究者を探す。'))
      ],
      rewards: { gold: 220, xp: 300, items: { eter_menor: 3 } },
      next: 'mq05_cavernas'
    },
    mq05_cavernas: {
      id: 'mq05_cavernas', kind: 'main', chapter: 2, difficulty: 2, giver: 'mira',
      title: L('O Coração de Cristal', 'The Crystal Heart', 'Il Cuore di Cristallo', 'El Corazón de Cristal', '水晶の心臓'),
      desc: L('Mira acredita que um fragmento da aurora caiu nas Cavernas de Cristal na Noite Cinzenta.', 'Mira believes a fragment of the aurora fell into the Crystal Caverns on the Grey Night.', 'Mira crede che un frammento dell\'aurora sia caduto nelle Caverne di Cristallo nella Notte Grigia.', 'Mira cree que un fragmento de la aurora cayó en las Cavernas de Cristal en la Noche Gris.', '灰色の夜、オーロラの欠片が水晶洞窟に落ちたとミラは考えている。'),
      steps: [
        step('reach', 'cavernas_cristal', L('Entre nas Cavernas de Cristal.', 'Enter the Crystal Caverns.', 'Entra nelle Caverne di Cristallo.', 'Entra en las Cavernas de Cristal.', '水晶洞窟に入る。')),
        step('boss', 'golem_cristal', L('Derrote o Golem de Cristal que guarda o fragmento.', 'Defeat the Crystal Golem guarding the fragment.', 'Sconfiggi il Golem di Cristallo che custodisce il frammento.', 'Derrota al Gólem de Cristal que custodia el fragmento.', '欠片を守るクリスタルゴーレムを倒す。')),
        step('collect', 'fragmento_aurora', L('Pegue o Fragmento da Aurora.', 'Take the Aurora Fragment.', 'Prendi il Frammento dell\'Aurora.', 'Toma el Fragmento de la Aurora.', 'オーロラの欠片を手に入れる。'))
      ],
      rewards: { gold: 300, xp: 500, items: { eter: 2 } },
      next: 'mq06_asas'
    },
    mq06_asas: {
      id: 'mq06_asas', kind: 'main', chapter: 2, difficulty: 2, giver: 'ilsa',
      title: L('Asas de Lumen', 'Wings of Lumen', 'Ali di Lumen', 'Alas de Lumen', 'ルーメンの翼'),
      desc: L('O caminho para o norte é longo demais a pé. A tratadora de grifos talvez confie em vocês.', 'The road north is too long on foot. The griffin keeper might trust you.', 'La strada verso nord è troppo lunga a piedi. La custode dei grifoni potrebbe fidarsi di voi.', 'El camino al norte es demasiado largo a pie. La cuidadora de grifos quizá confíe en vosotros.', '北への道は徒歩では遠すぎる。グリフォン厩舎番なら信用してくれるかもしれない。'),
      steps: [
        step('talk', 'ilsa', L('Fale com Ilsa no estábulo de grifos.', 'Talk to Ilsa at the griffin stable.', 'Parla con Ilsa alla scuderia dei grifoni.', 'Habla con Ilsa en el establo de grifos.', 'グリフォン厩舎でイルサと話す。')),
        step('flag', 'griffin_obtained', L('Conquiste a confiança do grifo Brisa.', 'Earn the trust of the griffin Breeze.', 'Conquista la fiducia del grifone Brezza.', 'Gánate la confianza del grifo Brisa.', 'グリフォンのブリーズに認められる。'))
      ],
      rewards: { gold: 250, xp: 400, items: { pena_grifo: 3 } },
      next: 'mq07_picos'
    },
    mq07_picos: {
      id: 'mq07_picos', kind: 'main', chapter: 3, difficulty: 3, giver: null,
      title: L('O Herdeiro nas Neves', 'The Heir in the Snow', 'L\'Erede nella Neve', 'El Heredero en la Nieve', '雪の中の跡取り'),
      desc: L('A Guarda Rubra leva os doentes de cinza para a fortaleza além dos Picos Gélidos. Alguém nas montanhas conhece a passagem.', 'The Red Guard takes the ash-sick to the fortress beyond the Frozen Peaks. Someone in the mountains knows the pass.', 'La Guardia Rossa porta i malati di cenere alla fortezza oltre i Picchi Gelidi. Qualcuno sulle montagne conosce il passo.', 'La Guardia Roja lleva a los enfermos de ceniza a la fortaleza tras los Picos Gélidos. Alguien en las montañas conoce el paso.', '紅衛兵は灰の病に罹った人々を氷峰の向こうの要塞へ連れていく。山の誰かが抜け道を知っている。'),
      steps: [
        step('reach', 'picos_gelidos', L('Suba aos Picos Gélidos.', 'Climb to the Frozen Peaks.', 'Sali ai Picchi Gelidi.', 'Sube a los Picos Gélidos.', '氷峰へ登る。')),
        step('flag', 'kael_joined', L('Encontre o arqueiro que caça sozinho na nevasca.', 'Find the archer hunting alone in the blizzard.', 'Trova l\'arciere che caccia da solo nella tormenta.', 'Encuentra al arquero que caza solo en la ventisca.', '吹雪の中で一人狩りをする弓使いを探す。')),
        step('collect', 'chave_fortaleza', L('Obtenha a Chave da Fortaleza.', 'Obtain the Fortress Key.', 'Ottieni la Chiave della Fortezza.', 'Consigue la Llave de la Fortaleza.', '要塞の鍵を手に入れる。'))
      ],
      rewards: { gold: 300, xp: 700, items: { pocao_maior: 2 } },
      next: 'mq08_fortaleza'
    },
    mq08_fortaleza: {
      id: 'mq08_fortaleza', kind: 'main', chapter: 3, difficulty: 3, giver: null,
      title: L('Muralhas Rubras', 'Crimson Walls', 'Mura Cremisi', 'Murallas Carmesí', '紅の城壁'),
      desc: L('Atrás das muralhas, Varrick mantém prisioneiros, e uma ferreira que se recusa a forjar correntes.', 'Behind the walls, Varrick keeps prisoners, and a blacksmith who refuses to forge chains.', 'Dietro le mura, Varrick tiene prigionieri, e una fabbra che si rifiuta di forgiare catene.', 'Tras las murallas, Varrick retiene prisioneros, y a una herrera que se niega a forjar cadenas.', '城壁の向こうでヴァリックは囚人を捕らえている。鎖を打つことを拒む女鍛冶もそこにいる。'),
      steps: [
        step('reach', 'fortaleza_rubra', L('Infiltre-se na Fortaleza Rubra.', 'Infiltrate the Crimson Fortress.', 'Infiltrati nella Fortezza Cremisi.', 'Infíltrate en la Fortaleza Carmesí.', '紅の要塞に潜入する。')),
        step('flag', 'tova_freed', L('Liberte a ferreira presa nas masmorras.', 'Free the blacksmith imprisoned in the dungeons.', 'Libera la fabbra imprigionata nelle segrete.', 'Libera a la herrera presa en las mazmorras.', '地下牢に囚われた女鍛冶を解放する。')),
        step('boss', 'capitao_varrick', L('Enfrente o Capitão Varrick no salão do trono.', 'Face Captain Varrick in the throne hall.', 'Affronta il Capitano Varrick nella sala del trono.', 'Enfréntate al Capitán Varrick en la sala del trono.', '玉座の間でヴァリック隊長と対決する。'))
      ],
      rewards: { gold: 500, xp: 1100, items: { pena_fenix: 2 } },
      next: 'mq09_carta'
    },
    mq09_carta: {
      id: 'mq09_carta', kind: 'main', chapter: 4, difficulty: 3, giver: null,
      title: L('A Carta de Lyra', 'Lyra\'s Letter', 'La Lettera di Lyra', 'La Carta de Lyra', 'リラの手紙'),
      desc: L('Entre os papéis de Varrick havia uma carta com a letra de Lyra. Ela estava viva depois da Noite Cinzenta.', 'Among Varrick\'s papers was a letter in Lyra\'s handwriting. She was alive after the Grey Night.', 'Tra le carte di Varrick c\'era una lettera con la calligrafia di Lyra. Era viva dopo la Notte Grigia.', 'Entre los papeles de Varrick había una carta con la letra de Lyra. Estaba viva después de la Noche Gris.', 'ヴァリックの書類の中に、リラの筆跡の手紙があった。彼女は灰色の夜の後も生きていた。'),
      steps: [
        step('collect', 'carta_lyra', L('Leia a carta encontrada nos aposentos de Varrick.', 'Read the letter found in Varrick\'s quarters.', 'Leggi la lettera trovata negli alloggi di Varrick.', 'Lee la carta hallada en los aposentos de Varrick.', 'ヴァリックの居室で見つけた手紙を読む。')),
        step('talk', 'caelum', L('Peça conselho ao Irmão Caelum.', 'Ask Brother Caelum for advice.', 'Chiedi consiglio a Fratello Caelum.', 'Pide consejo al Hermano Caelum.', 'カエルム修道士に助言を求める。')),
        step('reach', 'ruinas_celestes', L('Voe até as Ruínas Celestes.', 'Fly to the Celestial Ruins.', 'Vola fino alle Rovine Celesti.', 'Vuela hasta las Ruinas Celestes.', '天空の遺跡へ飛ぶ。'))
      ],
      rewards: { gold: 400, xp: 900, items: { eter: 3 } },
      next: 'mq10_ruinas'
    },
    mq10_ruinas: {
      id: 'mq10_ruinas', kind: 'main', chapter: 4, difficulty: 4, giver: null,
      title: L('Ecos Celestes', 'Celestial Echoes', 'Echi Celesti', 'Ecos Celestes', '天空の残響'),
      desc: L('No alto das ruínas, uma melodia conhecida. Aren já sabe de quem é a voz, e tem medo do que vai encontrar.', 'High in the ruins, a familiar melody. Aren already knows whose voice it is, and fears what he will find.', 'In cima alle rovine, una melodia familiare. Aren sa già di chi è la voce, e teme ciò che troverà.', 'En lo alto de las ruinas, una melodía conocida. Aren ya sabe de quién es la voz, y teme lo que encontrará.', '遺跡の高みに、懐かしい旋律。アレンはその声の主を知っている。そして、そこで見るものを恐れている。'),
      steps: [
        step('boss', 'lyra_corrompida', L('Alcance Lyra e liberte-a das cinzas sem perdê-la.', 'Reach Lyra and free her from the ash without losing her.', 'Raggiungi Lyra e liberala dalla cenere senza perderla.', 'Alcanza a Lyra y libérala de la ceniza sin perderla.', 'リラのもとへ辿り着き、彼女を失わずに灰から解き放つ。')),
        step('flag', 'lyra_freed', L('Fique ao lado de Lyra até ela despertar.', 'Stay by Lyra\'s side until she wakes.', 'Resta accanto a Lyra finché non si sveglia.', 'Quédate junto a Lyra hasta que despierte.', 'リラが目覚めるまでそばにいる。'))
      ],
      rewards: { gold: 700, xp: 1600, items: { lagrima_aurora: 1 } },
      next: 'mq11_verdade'
    },
    mq11_verdade: {
      id: 'mq11_verdade', kind: 'main', chapter: 5, difficulty: 4, giver: 'lyra',
      title: L('O Monge e as Cinzas', 'The Monk and the Ash', 'Il Monaco e la Cenere', 'El Monje y la Ceniza', '修道士と灰'),
      desc: L('Lyra se lembra de quem a levou na Noite Cinzenta. Ele tinha um manto cinza e uma voz muito mansa.', 'Lyra remembers who took her on the Grey Night. He wore a grey mantle and had a very gentle voice.', 'Lyra ricorda chi la portò via nella Notte Grigia. Aveva un mantello grigio e una voce molto dolce.', 'Lyra recuerda quién se la llevó en la Noche Gris. Llevaba un manto gris y tenía una voz muy suave.', 'リラは灰色の夜に自分を連れ去った者を覚えている。灰色の外套に、とても穏やかな声。'),
      steps: [
        step('flag', 'caelum_revealed', L('Descubra a verdade sobre o Irmão Caelum.', 'Uncover the truth about Brother Caelum.', 'Scopri la verità su Fratello Caelum.', 'Descubre la verdad sobre el Hermano Caelum.', 'カエルム修道士の真実を知る。')),
        step('talk', 'lyra', L('Converse com Lyra antes da batalha final.', 'Talk with Lyra before the final battle.', 'Parla con Lyra prima della battaglia finale.', 'Habla con Lyra antes de la batalla final.', '最後の戦いの前にリラと話す。')),
        step('reach', 'santuario_veu', L('Entre no Santuário do Véu.', 'Enter the Sanctuary of the Veil.', 'Entra nel Santuario del Velo.', 'Entra en el Santuario del Velo.', 'ヴェールの聖域に入る。'))
      ],
      rewards: { gold: 600, xp: 1400, items: { elixir: 1 } },
      next: 'mq12_aurora'
    },
    mq12_aurora: {
      id: 'mq12_aurora', kind: 'main', chapter: 5, difficulty: 5, giver: null,
      title: L('Aurora de Cinzas', 'Aurora of Ashes', 'Aurora di Cenere', 'Aurora de Cenizas', '灰のオーロラ'),
      desc: L('No fim do Santuário, Caelum espera com o mesmo sorriso de sempre. É hora de reacender o céu.', 'At the end of the Sanctuary, Caelum waits with the same smile as always. It is time to relight the sky.', 'In fondo al Santuario, Caelum attende con il solito sorriso. È ora di riaccendere il cielo.', 'Al final del Santuario, Caelum espera con la misma sonrisa de siempre. Es hora de reavivar el cielo.', '聖域の最奥で、カエルムはいつもと同じ微笑みで待っている。空に再び光を灯す時だ。'),
      steps: [
        step('boss', 'caelum', L('Enfrente o Irmão Caelum.', 'Confront Brother Caelum.', 'Affronta Fratello Caelum.', 'Enfréntate al Hermano Caelum.', 'カエルム修道士と対峙する。')),
        step('boss', 'caelum_arauto', L('Derrote o Arauto das Cinzas.', 'Defeat the Herald of Ash.', 'Sconfiggi l\'Araldo della Cenere.', 'Derrota al Heraldo de las Cenizas.', '灰の使者を倒す。')),
        step('flag', 'aurora_rekindled', L('Reacenda a aurora.', 'Rekindle the aurora.', 'Riaccendi l\'aurora.', 'Reaviva la aurora.', 'オーロラを再び灯す。'))
      ],
      rewards: { gold: 2000, xp: 3000, items: { megalixir: 1 } }
    },

    sq_galinhas_dario: {
      id: 'sq_galinhas_dario', kind: 'side', difficulty: 1, giver: 'dario',
      title: L('Galinhas Assustadas', 'Frightened Hens', 'Galline Spaventate', 'Gallinas Asustadas', '怯える雌鶏'),
      desc: L('Dario jura que as galinhas contaram que limos estão rondando o galinheiro. Ninguém discute com Dario.', 'Dario swears the hens told him slimes are prowling around the coop. Nobody argues with Dario.', 'Dario giura che le galline gli hanno detto che delle melme si aggirano intorno al pollaio. Nessuno discute con Dario.', 'Dario jura que las gallinas le contaron que hay limos rondando el gallinero. Nadie discute con Dario.', '鶏小屋の周りをスライムがうろついていると鶏たちが言った、とダリオは断言する。誰もダリオには逆らわない。'),
      steps: [
        step('kill', 'limo_orvalho', L('Derrote Limos de Orvalho na Trilha dos Vagalumes.', 'Defeat Dew Slimes on the Firefly Trail.', 'Sconfiggi le Melme di Rugiada sul Sentiero delle Lucciole.', 'Derrota Limos de Rocío en el Sendero de las Luciérnagas.', '蛍の小道で露スライムを倒す。'), 4),
        step('talk', 'dario', L('Conte a Dario que as galinhas estão seguras.', 'Tell Dario the hens are safe.', 'Di\' a Dario che le galline sono al sicuro.', 'Dile a Dario que las gallinas están a salvo.', '鶏たちはもう安全だとダリオに伝える。'))
      ],
      rewards: { gold: 80, xp: 60, items: { pocao_menor: 3, erva_regenerante: 1 } }
    },
    sq_heroi_tito: {
      id: 'sq_heroi_tito', kind: 'side', difficulty: 1, giver: 'tito',
      title: L('Prova de Herói', 'A Hero\'s Proof', 'Prova da Eroe', 'Prueba de Héroe', '英雄の証'),
      desc: L('Tito quer ouvir uma história de caçada de verdade. De preferência com lobos. E com Aren vencendo, claro.', 'Tito wants to hear a real hunting story. Preferably with wolves. And with Aren winning, of course.', 'Tito vuole sentire una vera storia di caccia. Possibilmente con i lupi. E con Aren che vince, ovviamente.', 'Tito quiere oír una historia de caza de verdad. A ser posible con lobos. Y con Aren ganando, claro.', 'ティトは本物の狩りの話が聞きたい。できれば狼の。もちろんアレンが勝つ話だ。'),
      steps: [
        step('kill', 'lobinho_cinza', L('Derrote Lobinhos Cinzentos na trilha.', 'Defeat Grey Pups on the trail.', 'Sconfiggi i Lupacchiotti Grigi sul sentiero.', 'Derrota Lobeznos Grises en el sendero.', '小道で灰色の子狼を倒す。'), 3),
        step('talk', 'tito', L('Conte a aventura para Tito.', 'Tell Tito about the adventure.', 'Racconta l\'avventura a Tito.', 'Cuéntale la aventura a Tito.', 'ティトに冒険の話をする。'))
      ],
      rewards: { gold: 90, xp: 80, items: { anel_cobre: 1 } }
    },
    sq_flores_edda: {
      id: 'sq_flores_edda', kind: 'side', difficulty: 1, giver: 'edda',
      title: L('Flores para Lyra', 'Flowers for Lyra', 'Fiori per Lyra', 'Flores para Lyra', 'リラに花を'),
      desc: L('Todo ano, Vó Edda coloca flores de vagalume na janela de Lyra. Este ano, suas pernas não aguentam a trilha.', 'Every year, Grandma Edda puts firefly blossoms on Lyra\'s windowsill. This year, her legs cannot manage the trail.', 'Ogni anno Nonna Edda mette fiori di lucciola alla finestra di Lyra. Quest\'anno le sue gambe non reggono il sentiero.', 'Cada año, la abuela Edda pone flores de luciérnaga en la ventana de Lyra. Este año sus piernas no aguantan el sendero.', '毎年エッダおばあちゃんはリラの窓辺に蛍花を飾る。今年は足が小道に耐えられない。'),
      steps: [
        step('flag', 'flores_vagalume', L('Colha flores de vagalume na Trilha dos Vagalumes.', 'Pick firefly blossoms on the Firefly Trail.', 'Raccogli fiori di lucciola sul Sentiero delle Lucciole.', 'Recoge flores de luciérnaga en el Sendero de las Luciérnagas.', '蛍の小道で蛍花を摘む。')),
        step('talk', 'edda', L('Entregue as flores para Vó Edda.', 'Give the flowers to Grandma Edda.', 'Consegna i fiori a Nonna Edda.', 'Entrega las flores a la abuela Edda.', 'エッダおばあちゃんに花を渡す。'))
      ],
      rewards: { gold: 60, xp: 60, items: { erva_regenerante: 3, cha_vigor: 2 } }
    },
    sq_sardinhas: {
      id: 'sq_sardinhas', kind: 'side', difficulty: 1, giver: 'bartolomeu',
      title: L('O Preço de uma Profecia', 'The Price of a Prophecy', 'Il Prezzo di una Profezia', 'El Precio de una Profecía', '予言の代価'),
      desc: L('Bartolomeu, o gato oráculo, só revela o futuro em troca de sardinhas frescas. Muito frescas.', 'Bartolomeu, the oracle cat, only reveals the future in exchange for fresh sardines. Very fresh.', 'Bartolomeu, il gatto oracolo, rivela il futuro solo in cambio di sardine fresche. Freschissime.', 'Bartolomeu, el gato oráculo, solo revela el futuro a cambio de sardinas frescas. Muy frescas.', '予言猫バルトロメウは、新鮮なイワシと引き換えにしか未来を語らない。とびきり新鮮なものを。'),
      steps: [
        step('talk', 'marisa', L('Peça as melhores sardinhas para Marisa, a peixeira.', 'Ask Marisa the fishmonger for her best sardines.', 'Chiedi a Marisa la pescivendola le sue sardine migliori.', 'Pide a Marisa, la pescadera, sus mejores sardinas.', '魚売りのマリサに一番いいイワシを頼む。')),
        step('talk', 'bartolomeu', L('Leve as sardinhas para Bartolomeu.', 'Bring the sardines to Bartolomeu.', 'Porta le sardine a Bartolomeu.', 'Lleva las sardinas a Bartolomeu.', 'バルトロメウにイワシを届ける。'))
      ],
      rewards: { gold: 50, xp: 120, items: { moeda_sorte: 1 } }
    },
    sq_contas_rosa: {
      id: 'sq_contas_rosa', kind: 'side', difficulty: 1, giver: 'rosa',
      title: L('Contas da Âncora Torta', 'The Crooked Anchor\'s Tab', 'I Conti dell\'Ancora Storta', 'Las Cuentas del Ancla Torcida', '曲がり錨のツケ'),
      desc: L('Rosa serve sopa grátis a quem chora, mas cerveja é outra história. Dois fregueses estão devendo há meses.', 'Rosa serves free soup to those who cry, but ale is another story. Two patrons have owed her for months.', 'Rosa serve zuppa gratis a chi piange, ma la birra è un\'altra storia. Due clienti le devono soldi da mesi.', 'Rosa sirve sopa gratis a quien llora, pero la cerveza es otra historia. Dos clientes le deben desde hace meses.', 'ロサは泣く者にはスープをただで出すが、酒は別だ。二人の客が何か月もツケを払っていない。'),
      steps: [
        step('talk', 'gaspar', L('Cobre a conta de Gaspar.', 'Collect Gaspar\'s tab.', 'Riscuoti il conto di Gaspar.', 'Cobra la cuenta de Gaspar.', 'ガスパールのツケを取り立てる。')),
        step('talk', 'marinheiro', L('Cobre a conta do marinheiro nas docas.', 'Collect the sailor\'s tab at the docks.', 'Riscuoti il conto del marinaio ai moli.', 'Cobra la cuenta del marinero en los muelles.', '波止場の船乗りのツケを取り立てる。')),
        step('talk', 'rosa', L('Volte à taverna e fale com Rosa.', 'Return to the tavern and talk to Rosa.', 'Torna alla taverna e parla con Rosa.', 'Vuelve a la taberna y habla con Rosa.', '酒場に戻りロサと話す。'))
      ],
      rewards: { gold: 150, xp: 100, items: { tenda: 2 } }
    },
    sq_rainha_cogumelo: {
      id: 'sq_rainha_cogumelo', kind: 'side', difficulty: 2, giver: 'ivone',
      title: L('O Círculo de Fungos', 'The Fungal Ring', 'Il Cerchio di Funghi', 'El Círculo de Hongos', 'キノコの輪'),
      desc: L('Ivone viu luzes dançando num círculo de cogumelos no bosque, e agora ninguém mais dorme direito na vila.', 'Ivone saw lights dancing in a ring of mushrooms in the woods, and now nobody in the village sleeps well.', 'Ivone ha visto luci danzare in un cerchio di funghi nel bosco, e ora nessuno al villaggio dorme bene.', 'Ivone vio luces bailando en un círculo de hongos del bosque, y ahora nadie en el pueblo duerme bien.', 'イヴォネは森のキノコの輪で踊る光を見た。以来、村の誰もよく眠れない。'),
      steps: [
        step('kill', 'cogumelo_sussurro', L('Derrote Cogumelos Sussurrantes no bosque.', 'Defeat Whispering Shrooms in the woods.', 'Sconfiggi i Funghi Sussurranti nel bosco.', 'Derrota Hongos Susurrantes en el bosque.', '森でささやきキノコを倒す。'), 5),
        step('boss', 'rainha_cogumelo', L('Derrote a Rainha dos Cogumelos no círculo de fungos.', 'Defeat the Mushroom Queen in the fungal ring.', 'Sconfiggi la Regina dei Funghi nel cerchio di funghi.', 'Derrota a la Reina de los Hongos en el círculo de hongos.', 'キノコの輪でキノコの女王を倒す。')),
        step('talk', 'ivone', L('Conte a Ivone que o bosque está calmo.', 'Tell Ivone the woods are calm.', 'Di\' a Ivone che il bosco è tranquillo.', 'Dile a Ivone que el bosque está en calma.', '森は静かになったとイヴォネに伝える。'))
      ],
      rewards: { gold: 200, xp: 250, items: { cetro_lunar: 1 } }
    },
    sq_farol_bento: {
      id: 'sq_farol_bento', kind: 'side', difficulty: 2, giver: 'bento',
      title: L('A Luz do Farol', 'The Lighthouse Light', 'La Luce del Faro', 'La Luz del Faro', '灯台の光'),
      desc: L('A lente do farol rachou. Bento precisa de gel cristalino para consertá-la, e de coragem para falar com a filha.', 'The lighthouse lens cracked. Bento needs crystalline gel to mend it, and courage to speak to his daughter.', 'La lente del faro si è incrinata. Bento ha bisogno di gel cristallino per ripararla, e di coraggio per parlare con la figlia.', 'La lente del faro se agrietó. Bento necesita gel cristalino para repararla, y valor para hablar con su hija.', '灯台のレンズにひびが入った。ベントには修理のための結晶ゲルと、娘に話しかける勇気が必要だ。'),
      steps: [
        step('kill', 'limo_cristal', L('Colete gel de Limos Cristalinos nas Cavernas de Cristal.', 'Gather gel from Crystalline Slimes in the Crystal Caverns.', 'Raccogli il gel delle Melme Cristalline nelle Caverne di Cristallo.', 'Recoge gel de Limos Cristalinos en las Cavernas de Cristal.', '水晶洞窟で結晶スライムからゲルを集める。'), 4),
        step('talk', 'marisa', L('Convide Marisa para ver o farol aceso.', 'Invite Marisa to see the lighthouse lit.', 'Invita Marisa a vedere il faro acceso.', 'Invita a Marisa a ver el faro encendido.', '灯った灯台を見に来るようマリサを誘う。')),
        step('flag', 'farol_aceso', L('Acenda o farol junto com Bento.', 'Light the lighthouse with Bento.', 'Accendi il faro insieme a Bento.', 'Enciende el faro junto a Bento.', 'ベントと一緒に灯台に火を灯す。')),
        step('talk', 'bento', L('Fale com Bento sob a luz do farol.', 'Talk to Bento under the lighthouse light.', 'Parla con Bento sotto la luce del faro.', 'Habla con Bento bajo la luz del faro.', '灯台の光の下でベントと話す。'))
      ],
      rewards: { gold: 220, xp: 400, items: { amuleto_peregrino: 1 } }
    },
    sq_divida_gaspar: {
      id: 'sq_divida_gaspar', kind: 'side', difficulty: 3, giver: 'gaspar',
      title: L('A Dívida de Gaspar', 'Gaspar\'s Debt', 'Il Debito di Gaspar', 'La Deuda de Gaspar', 'ガスパールの借金'),
      desc: L('Os cobradores de Pino ameaçam Gaspar. Mas por que os cobradores andam carregando cristais roubados?', 'Pino\'s collectors are threatening Gaspar. But why are the collectors carrying stolen crystals?', 'Gli esattori di Pino minacciano Gaspar. Ma perché gli esattori trasportano cristalli rubati?', 'Los cobradores de Pino amenazan a Gaspar. ¿Pero por qué los cobradores llevan cristales robados?', 'ピノの取り立て屋がガスパールを脅している。だが、なぜ取り立て屋が盗んだ水晶を運んでいるのか？'),
      steps: [
        step('talk', 'pino', L('Pergunte a Pino sobre a dívida de Gaspar.', 'Ask Pino about Gaspar\'s debt.', 'Chiedi a Pino del debito di Gaspar.', 'Pregunta a Pino por la deuda de Gaspar.', 'ガスパールの借金についてピノに尋ねる。')),
        step('kill', 'contrabandista', L('Derrote os contrabandistas nas Cavernas de Cristal.', 'Defeat the smugglers in the Crystal Caverns.', 'Sconfiggi i contrabbandieri nelle Caverne di Cristallo.', 'Derrota a los contrabandistas en las Cavernas de Cristal.', '水晶洞窟の密輸人を倒す。'), 4),
        step('boss', 'chefe_contrabando', L('Derrote Mão-Torta, o chefe dos contrabandistas.', 'Defeat Crookhand, the smugglers\' boss.', 'Sconfiggi Manostorta, il capo dei contrabbandieri.', 'Derrota a Manotuerta, el jefe de los contrabandistas.', '密輸頭ねじれ手を倒す。')),
        step('talk', 'gaspar', L('Dê a boa notícia a Gaspar.', 'Give Gaspar the good news.', 'Dai la buona notizia a Gaspar.', 'Dale la buena noticia a Gaspar.', 'ガスパールに朗報を伝える。'))
      ],
      rewards: { gold: 300, xp: 500, items: { gibao_cacador: 1, tomo_sabedoria: 1 } }
    },
    sq_receita_zeferina: {
      id: 'sq_receita_zeferina', kind: 'side', difficulty: 3, giver: 'zeferina',
      title: L('A Receita Perdida', 'The Lost Recipe', 'La Ricetta Perduta', 'La Receta Perdida', '失われた調合書'),
      desc: L('Zeferina quer recriar o Elixir de Geada da avó. Os ingredientes são raros, e reclamam bastante.', 'Zeferina wants to recreate her grandmother\'s Frost Elixir. The ingredients are rare, and they complain a lot.', 'Zeferina vuole ricreare l\'Elisir di Brina della nonna. Gli ingredienti sono rari, e si lamentano parecchio.', 'Zeferina quiere recrear el Elixir de Escarcha de su abuela. Los ingredientes son raros, y se quejan mucho.', 'ゼフェリナは祖母の「霜のエリクサー」を再現したい。材料は希少で、しかもよく文句を言う。'),
      steps: [
        step('kill', 'espirito_geada', L('Recolha essência de Espíritos da Geada nos Picos Gélidos.', 'Gather essence from Frost Spirits on the Frozen Peaks.', 'Raccogli l\'essenza degli Spiriti del Gelo sui Picchi Gelidi.', 'Recoge esencia de Espíritus de la Escarcha en los Picos Gélidos.', '氷峰で霜の精のエッセンスを集める。'), 4),
        step('kill', 'escaravelho_cristal', L('Obtenha pó de carapaça de Escaravelhos Prismáticos.', 'Obtain shell dust from Prismatic Beetles.', 'Ottieni polvere di carapace dagli Scarabei Prismatici.', 'Consigue polvo de caparazón de Escarabajos Prismáticos.', 'プリズム甲虫から甲殻の粉を手に入れる。'), 3),
        step('talk', 'zeferina', L('Leve os ingredientes para Zeferina.', 'Bring the ingredients to Zeferina.', 'Porta gli ingredienti a Zeferina.', 'Lleva los ingredientes a Zeferina.', 'ゼフェリナに材料を届ける。'))
      ],
      rewards: { gold: 260, xp: 550, items: { manto_mago: 1, incenso_mana: 2 } }
    },
    sq_aco_durval: {
      id: 'sq_aco_durval', kind: 'side', difficulty: 3, giver: 'durval',
      title: L('Aço de Dois Mestres', 'Steel of Two Masters', 'Acciaio di Due Maestri', 'Acero de Dos Maestros', '二人の匠の鋼'),
      desc: L('Durval e Oswin brigam há trinta anos sobre quem forja melhor. Durval quer resolver isso com um desafio, e minério de golem.', 'Durval and Oswin have argued for thirty years over who forges better. Durval wants to settle it with a challenge, and golem ore.', 'Durval e Oswin litigano da trent\'anni su chi forgi meglio. Durval vuole risolvere la questione con una sfida, e minerale di golem.', 'Durval y Oswin llevan treinta años discutiendo quién forja mejor. Durval quiere zanjarlo con un desafío, y mineral de gólem.', 'ドゥルヴァルとオズウィンは三十年、どちらの腕が上か言い争ってきた。ドゥルヴァルはゴーレムの鉱石を使った勝負で決着をつけたい。'),
      steps: [
        step('kill', 'golem_seixo', L('Extraia minério de Golems de Seixo nas cavernas.', 'Extract ore from Pebble Golems in the caverns.', 'Estrai minerale dai Golem di Ciottoli nelle caverne.', 'Extrae mineral de Gólems de Guijarro en las cavernas.', '洞窟で小石のゴーレムから鉱石を採る。'), 4),
        step('talk', 'oswin', L('Leve metade do minério para Oswin, em Vila Aurora.', 'Bring half the ore to Oswin in Aurora Village.', 'Porta metà del minerale a Oswin, a Villa Aurora.', 'Lleva la mitad del mineral a Oswin, en Villa Aurora.', '鉱石の半分をオーロラ村のオズウィンに届ける。')),
        step('talk', 'durval', L('Entregue a outra metade a Durval e veja quem venceu.', 'Give the other half to Durval and see who won.', 'Consegna l\'altra metà a Durval e scopri chi ha vinto.', 'Entrega la otra mitad a Durval y mira quién ganó.', '残りをドゥルヴァルに渡し、勝負の行方を見届ける。'))
      ],
      rewards: { gold: 300, xp: 600, items: { espada_aco: 1, escudo_ferro: 1 } }
    },
    sq_fera_branca: {
      id: 'sq_fera_branca', kind: 'side', difficulty: 4, giver: 'hakon',
      title: L('O Fim da Caçada', 'The End of the Hunt', 'La Fine della Caccia', 'El Fin de la Cacería', '狩りの終わり'),
      desc: L('Hakon não quer vingança. Quer apenas encerrar a história que começou quando a Fera Branca levou seu irmão.', 'Hakon does not want revenge. He only wants to close the story that began when the White Beast took his brother.', 'Hakon non vuole vendetta. Vuole solo chiudere la storia iniziata quando la Bestia Bianca gli portò via il fratello.', 'Hakon no quiere venganza. Solo quiere cerrar la historia que empezó cuando la Bestia Blanca se llevó a su hermano.', 'ハーコンは復讐を望まない。白き獣が兄弟を奪った時に始まった物語を、ただ終わらせたいのだ。'),
      steps: [
        step('kill', 'lobo_neve', L('Afaste a matilha de Lobos das Neves que guarda o covil.', 'Drive off the Snow Wolf pack guarding the lair.', 'Scaccia il branco di Lupi delle Nevi che sorveglia la tana.', 'Ahuyenta a la manada de Lobos de las Nieves que guarda la guarida.', '巣を守る雪狼の群れを追い払う。'), 5),
        step('boss', 'fera_branca', L('Enfrente a Fera Branca junto com Hakon.', 'Face the White Beast together with Hakon.', 'Affronta la Bestia Bianca insieme a Hakon.', 'Enfréntate a la Bestia Blanca junto a Hakon.', 'ハーコンと共に白き獣に立ち向かう。')),
        step('talk', 'hakon', L('Fique com Hakon diante do túmulo do irmão.', 'Stand with Hakon before his brother\'s grave.', 'Resta con Hakon davanti alla tomba del fratello.', 'Acompaña a Hakon ante la tumba de su hermano.', '兄弟の墓前でハーコンと共に立つ。'))
      ],
      rewards: { gold: 500, xp: 900, items: { arco_vento: 1, gema_potencial: 1 } }
    },
    sq_grifo_negro: {
      id: 'sq_grifo_negro', kind: 'side', difficulty: 4, giver: 'ilsa',
      title: L('Asas na Tempestade', 'Wings in the Storm', 'Ali nella Tempesta', 'Alas en la Tormenta', '嵐の中の翼'),
      desc: L('Um grifo selvagem enlouquecido pelas cinzas ataca viajantes nos picos. Ilsa quer salvá-lo, não matá-lo.', 'A wild griffin maddened by ash attacks travelers on the peaks. Ilsa wants to save it, not kill it.', 'Un grifone selvatico impazzito per la cenere attacca i viaggiatori sulle vette. Ilsa vuole salvarlo, non ucciderlo.', 'Un grifo salvaje enloquecido por la ceniza ataca a los viajeros en los picos. Ilsa quiere salvarlo, no matarlo.', '灰に狂わされた野生のグリフォンが峰で旅人を襲っている。イルサは殺すのではなく救いたいのだ。'),
      steps: [
        step('reach', 'picos_gelidos', L('Voe até os Picos Gélidos.', 'Fly to the Frozen Peaks.', 'Vola fino ai Picchi Gelidi.', 'Vuela hasta los Picos Gélidos.', '氷峰へ飛ぶ。')),
        step('boss', 'grifo_negro', L('Acalme o Grifo Negro enfraquecendo as cinzas nele.', 'Calm the Black Griffin by weakening the ash within it.', 'Calma il Grifone Nero indebolendo la cenere in lui.', 'Calma al Grifo Negro debilitando la ceniza en su interior.', '黒きグリフォンの中の灰を弱らせ、鎮める。')),
        step('talk', 'ilsa', L('Leve notícias do grifo para Ilsa.', 'Bring Ilsa news of the griffin.', 'Porta a Ilsa notizie del grifone.', 'Lleva a Ilsa noticias del grifo.', 'イルサにグリフォンの知らせを届ける。'))
      ],
      rewards: { gold: 600, xp: 1100, items: { grifo_rubi: 1 } }
    },
    sq_lembrancas_vulto: {
      id: 'sq_lembrancas_vulto', kind: 'side', difficulty: 4, giver: 'vulto',
      title: L('Moeda de Lembranças', 'Currency of Memories', 'Moneta di Ricordi', 'Moneda de Recuerdos', '思い出という通貨'),
      desc: L('O mercador fantasma aceita ouro, mas prefere lembranças. Os espectros das ruínas roubaram as dele.', 'The ghost merchant accepts gold, but prefers memories. The ruin specters stole his.', 'Il mercante fantasma accetta oro, ma preferisce i ricordi. Gli spettri delle rovine gli hanno rubato i suoi.', 'El mercader fantasma acepta oro, pero prefiere recuerdos. Los espectros de las ruinas le robaron los suyos.', '幽霊商人は金も受け取るが、思い出の方を好む。遺跡の亡霊たちが彼の思い出を奪ったのだ。'),
      steps: [
        step('kill', 'espectro_ruina', L('Derrote Espectros das Ruínas e liberte as lembranças presas.', 'Defeat Ruin Specters and free the trapped memories.', 'Sconfiggi gli Spettri delle Rovine e libera i ricordi imprigionati.', 'Derrota Espectros de las Ruinas y libera los recuerdos atrapados.', '遺跡の亡霊を倒し、囚われた思い出を解き放つ。'), 6),
        step('flag', 'vulto_lembranca', L('Compartilhe com o Vulto uma lembrança sua de Lyra.', 'Share one of your memories of Lyra with the Shade.', 'Condividi con l\'Ombra un tuo ricordo di Lyra.', 'Comparte con la Sombra un recuerdo tuyo de Lyra.', 'リラとの思い出を一つ、幽霊商人に分け与える。')),
        step('talk', 'vulto', L('Despeça-se do mercador fantasma.', 'Say farewell to the ghost merchant.', 'Congedati dal mercante fantasma.', 'Despídete del mercader fantasma.', '幽霊商人に別れを告げる。'))
      ],
      rewards: { gold: 550, xp: 1200, items: { veste_sacerdotal: 1, tomo_ancestral: 1 } }
    },
    sq_nona_vida: {
      id: 'sq_nona_vida', kind: 'side', difficulty: 5, giver: 'bartolomeu',
      title: L('A Nona Vida', 'The Ninth Life', 'La Nona Vita', 'La Novena Vida', '九つ目の命'),
      desc: L('Bartolomeu confessa que gastou oito vidas enfrentando o Devorador de Auroras. Ele quer que a nona valha a pena.', 'Bartolomeu confesses he spent eight lives facing the Aurora Eater. He wants the ninth to be worth it.', 'Bartolomeu confessa di aver speso otto vite affrontando il Divoratore di Aurore. Vuole che la nona ne valga la pena.', 'Bartolomeu confiesa que gastó ocho vidas enfrentándose al Devorador de Auroras. Quiere que la novena valga la pena.', 'バルトロメウは、オーロラを喰らうものとの戦いで八つの命を使い果たしたと打ち明ける。九つ目には意味を持たせたいのだ。'),
      steps: [
        step('talk', 'bartolomeu', L('Ouça a última profecia de Bartolomeu.', 'Hear Bartolomeu\'s last prophecy.', 'Ascolta l\'ultima profezia di Bartolomeu.', 'Escucha la última profecía de Bartolomeu.', 'バルトロメウ最後の予言を聞く。')),
        step('reach', 'santuario_veu', L('Desça às profundezas do Santuário do Véu.', 'Descend into the depths of the Sanctuary of the Veil.', 'Scendi nelle profondità del Santuario del Velo.', 'Desciende a las profundidades del Santuario del Velo.', 'ヴェールの聖域の深部へ降りる。')),
        step('boss', 'devorador_auroras', L('Derrote o Devorador de Auroras.', 'Defeat the Aurora Eater.', 'Sconfiggi il Divoratore di Aurore.', 'Derrota al Devorador de Auroras.', 'オーロラを喰らうものを倒す。')),
        step('talk', 'bartolomeu', L('Volte para Bartolomeu com a notícia.', 'Return to Bartolomeu with the news.', 'Torna da Bartolomeu con la notizia.', 'Vuelve con Bartolomeu con la noticia.', '知らせを持ってバルトロメウのもとへ戻る。'))
      ],
      rewards: { gold: 1500, xp: 2500, items: { gema_talento: 1, grifo_aurora: 1 } }
    }
  };
})();
