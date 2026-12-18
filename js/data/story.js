(function () {
  const G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });
  const say = (who, expr, pt, en, it, es, ja) => ({ say: who, expr: expr, text: L(pt, en, it, es, ja) });
  const nar = (pt, en, it, es, ja) => ({ narrate: L(pt, en, it, es, ja) });
  const op = (cmds, pt, en, it, es, ja) => ({ text: L(pt, en, it, es, ja), then: cmds });
  const YES = L('Sim', 'Yes', 'Sì', 'Sí', 'はい');
  const NO = L('Agora não', 'Not now', 'Non ora', 'Ahora no', '今はやめておく');
  const yn = (yes, no) => ({ choice: [{ text: YES, then: yes }, { text: NO, then: no || [] }] });
  const IF = (cond, then, els) => ({ if: cond, then: then, else: els || [] });
  const qs = (id, status) => ({ quest: id, status: status });
  const fl = (flag, is) => (is === undefined ? { flag: flag } : { flag: flag, is: is });
  const set = (flag, value) => (value === undefined ? { flag: flag } : { flag: flag, value: value });
  const give = (item, count) => ({ give: { item: item, count: count || 1 } });
  const SHOP_OPT = L('Ver mercadorias', 'Browse wares', 'Vedere la merce', 'Ver mercancía', '品物を見る');
  const TALK_OPT = L('Conversar', 'Talk', 'Parlare', 'Hablar', '話す');
  const BYE_OPT = L('Até logo', 'Goodbye', 'Arrivederci', 'Hasta luego', 'またね');

  const sideQuest = function (o) {
    const thanked = o.id + '_agradecido';
    return [
      IF(qs(o.id, 'done'),
        [IF(fl(thanked, false), o.doneFirst.concat([set(thanked)]), o.doneAfter)],
        [IF(qs(o.id, 'active'), o.active, o.offer.concat([yn(o.accept.concat([{ quest: o.id }]), o.decline)]))])
    ];
  };

  const shopMenu = function (shopId, talk) {
    return {
      choice: [
        { text: SHOP_OPT, then: [{ shop: shopId }] },
        { text: TALK_OPT, then: talk },
        { text: BYE_OPT, then: [] }
      ]
    };
  };

  G.DATA.journal = {
    j_noite_cinzenta: {
      title: L('A Noite Cinzenta', 'The Grey Night', 'La Notte Grigia', 'La Noche Gris', '灰色の夜'),
      text: L(
        'Faz cinco anos e eu ainda acordo com o cheiro de cinza. Lyra mandou eu me esconder e eu obedeci. Fiquei debaixo da escada, tapando os ouvidos, enquanto o céu se apagava. Quando saí, ela não estava mais lá. Todo mundo diz que não foi culpa minha. Ninguém estava debaixo daquela escada comigo.',
        'Five years, and I still wake to the smell of ash. Lyra told me to hide and I obeyed. I stayed under the stairs with my hands over my ears while the sky went dark. When I came out, she was gone. Everyone says it was not my fault. None of them were under those stairs with me.',
        'Cinque anni, e mi sveglio ancora con l\'odore della cenere. Lyra mi disse di nascondermi e io obbedii. Rimasi sotto le scale, con le mani sulle orecchie, mentre il cielo si spegneva. Quando uscii, lei non c\'era più. Tutti dicono che non è stata colpa mia. Nessuno di loro era sotto quelle scale con me.',
        'Cinco años, y todavía me despierto con olor a ceniza. Lyra me dijo que me escondiera y obedecí. Me quedé bajo la escalera, tapándome los oídos, mientras el cielo se apagaba. Cuando salí, ella ya no estaba. Todos dicen que no fue culpa mía. Ninguno estaba bajo esa escalera conmigo.',
        'あれから五年。今でも灰の匂いで目が覚める。リラは「隠れて」と言い、僕は従った。空が消えていく間、階段の下で耳をふさいでいた。外に出たとき、姉さんはもういなかった。みんな僕のせいじゃないと言う。でも、あの階段の下に一緒にいた人は誰もいない。'
      )
    },
    j_primeiro_passo: {
      title: L('Além da Cerca', 'Beyond the Fence', 'Oltre il Recinto', 'Más Allá de la Cerca', '柵の向こうへ'),
      text: L(
        'Vó Edda arrumou minha mochila como se eu fosse voltar para o jantar. Eu tremia tanto que derrubei o pão duas vezes. Ainda tenho medo. Mas, pela primeira vez em cinco anos, o medo está andando atrás de mim, e não na minha frente.',
        'Grandma Edda packed my bag as if I would be back for supper. I was shaking so much I dropped the bread twice. I am still afraid. But for the first time in five years, the fear is walking behind me, not in front.',
        'Nonna Edda mi ha preparato lo zaino come se dovessi tornare per cena. Tremavo così tanto che ho fatto cadere il pane due volte. Ho ancora paura. Ma per la prima volta in cinque anni, la paura cammina dietro di me, non davanti.',
        'La abuela Edda me preparó la mochila como si fuera a volver para la cena. Temblaba tanto que se me cayó el pan dos veces. Todavía tengo miedo. Pero, por primera vez en cinco años, el miedo camina detrás de mí, no delante.',
        'エッダばあちゃんは、まるで夕飯には帰ってくるみたいに荷物を詰めてくれた。手が震えて、パンを二度も落とした。まだ怖い。でも五年ぶりに、恐怖は僕の前じゃなく、後ろを歩いている。'
      )
    },
    j_conselho_monge: {
      title: L('Chá na Trilha', 'Tea on the Trail', 'Tè sul Sentiero', 'Té en el Sendero', '小径の茶'),
      text: L(
        'Um monge chamado Caelum cuidou dos meus arranhões e me deu chá. Disse que o medo não é o contrário da coragem, é a matéria-prima dela. Gostei dele. Tinha um jeito triste de sorrir, como quem se despede de alguém todos os dias.',
        'A monk named Caelum tended my scratches and gave me tea. He said fear is not the opposite of courage, it is its raw material. I liked him. He had a sad way of smiling, like someone who says goodbye to somebody every day.',
        'Un monaco di nome Caelum mi ha curato i graffi e mi ha offerto del tè. Ha detto che la paura non è il contrario del coraggio, ne è la materia prima. Mi è piaciuto. Aveva un modo triste di sorridere, come chi dice addio a qualcuno ogni giorno.',
        'Un monje llamado Caelum me curó los rasguños y me dio té. Dijo que el miedo no es lo contrario del valor, sino su materia prima. Me cayó bien. Tenía una forma triste de sonreír, como quien se despide de alguien todos los días.',
        'カエルムという修道士が傷の手当てをして、お茶をくれた。恐怖は勇気の反対じゃない、勇気の原料なんだと言った。いい人だと思う。毎日誰かに別れを告げているような、悲しい笑い方をする人だった。'
      )
    },
    j_primeira_vitoria: {
      title: L('Eu Não Fugi', 'I Did Not Run', 'Non Sono Scappato', 'No Huí', '逃げなかった'),
      text: L(
        'O Alfa uivou e minhas pernas quiseram correr. Brann ficou do meu lado, resmungando, e eu fiquei também. Quando o lobo caiu, eu chorei, e Brann fingiu que não viu. Não fugi. Escrevo de novo, para acreditar: eu não fugi.',
        'The Alpha howled and my legs wanted to run. Brann stood beside me, grumbling, and so I stood too. When the wolf fell I cried, and Brann pretended not to see. I did not run. I write it again, so I believe it: I did not run.',
        'L\'Alfa ha ululato e le mie gambe volevano scappare. Brann è rimasto al mio fianco, brontolando, e così sono rimasto anch\'io. Quando il lupo è caduto ho pianto, e Brann ha fatto finta di non vedere. Non sono scappato. Lo riscrivo, per crederci: non sono scappato.',
        'El Alfa aulló y mis piernas quisieron correr. Brann se quedó a mi lado, refunfuñando, y yo también me quedé. Cuando el lobo cayó lloré, y Brann fingió no verlo. No huí. Lo escribo otra vez, para creérmelo: no huí.',
        'アルファが吠えた瞬間、足は逃げようとした。でもブランがぶつぶつ言いながら隣に立っていたから、僕も立っていられた。狼が倒れたとき僕は泣いて、ブランは見ないふりをしてくれた。逃げなかった。信じられるように、もう一度書く。僕は逃げなかった。'
      )
    },
    j_nao_sozinho: {
      title: L('Mãos Estendidas', 'Outstretched Hands', 'Mani Tese', 'Manos Tendidas', '差し伸べられた手'),
      text: L(
        'Uma ladra que roubou meu pingente e uma estudiosa que gagueja quando fala alto. Agora caminham comigo. Sempre achei que precisava carregar tudo sozinho, como castigo. Talvez pedir ajuda também seja um tipo de coragem.',
        'A thief who stole my pendant and a scholar who stammers when she speaks aloud. Now they walk with me. I always thought I had to carry everything alone, as a punishment. Maybe asking for help is a kind of courage too.',
        'Una ladra che mi ha rubato il ciondolo e una studiosa che balbetta quando parla ad alta voce. Ora camminano con me. Ho sempre pensato di dover portare tutto da solo, come una punizione. Forse anche chiedere aiuto è una forma di coraggio.',
        'Una ladrona que me robó el colgante y una erudita que tartamudea cuando habla en voz alta. Ahora caminan conmigo. Siempre creí que debía cargarlo todo solo, como castigo. Quizá pedir ayuda también sea una forma de valor.',
        'ペンダントを盗んだ泥棒と、大きな声で話すと口ごもる学者。今は二人とも一緒に歩いている。全部ひとりで背負うのが罰だと思っていた。でも、助けを求めることも勇気のひとつなのかもしれない。'
      )
    },
    j_voz_lyra: {
      title: L('Uma Voz no Cristal', 'A Voice in the Crystal', 'Una Voce nel Cristallo', 'Una Voz en el Cristal', '水晶の中の声'),
      text: L(
        'Quando toquei o Fragmento da Aurora, ouvi Lyra. Cansada, distante, mas viva. Ela disse "não venha". É claro que eu vou. Pela primeira vez, não estou indo atrás de um fantasma. Estou indo buscar minha irmã.',
        'When I touched the Aurora Fragment, I heard Lyra. Tired, distant, but alive. She said "don\'t come". Of course I am coming. For the first time, I am not chasing a ghost. I am going to bring my sister home.',
        'Quando ho toccato il Frammento dell\'Aurora, ho sentito Lyra. Stanca, lontana, ma viva. Ha detto "non venire". Certo che vengo. Per la prima volta non inseguo un fantasma. Vado a riprendere mia sorella.',
        'Cuando toqué el Fragmento de la Aurora, oí a Lyra. Cansada, lejana, pero viva. Dijo "no vengas". Claro que voy. Por primera vez no persigo a un fantasma. Voy a buscar a mi hermana.',
        'オーロラの欠片に触れたとき、リラの声が聞こえた。疲れて、遠くて、でも生きていた。「来ないで」と言った。もちろん行く。初めて、幻を追いかけているんじゃない。姉さんを迎えに行くんだ。'
      )
    },
    j_asas: {
      title: L('A Canção de Brisa', 'Breeze\'s Song', 'La Canzone di Brezza', 'La Canción de Brisa', 'ブリーズの歌'),
      text: L(
        'O grifo tremia com os trovões, do mesmo jeito que eu tremia debaixo da escada. Cantei para ele a canção de ninar de Lyra, e ele dormiu no meu ombro. Eu não sabia que ainda lembrava a letra inteira. Acho que nunca esqueci nada dela.',
        'The griffin trembled at the thunder, the same way I trembled under the stairs. I sang it Lyra\'s lullaby and it fell asleep on my shoulder. I did not know I still remembered every word. I think I never forgot anything about her.',
        'Il grifone tremava ai tuoni, proprio come tremavo io sotto le scale. Gli ho cantato la ninna nanna di Lyra e si è addormentato sulla mia spalla. Non sapevo di ricordarne ancora ogni parola. Credo di non aver mai dimenticato niente di lei.',
        'El grifo temblaba con los truenos, igual que yo temblaba bajo la escalera. Le canté la nana de Lyra y se durmió sobre mi hombro. No sabía que aún recordaba toda la letra. Creo que nunca olvidé nada de ella.',
        'グリフォンは雷に震えていた。階段の下で震えていた僕と同じように。リラの子守唄を歌ったら、僕の肩で眠ってしまった。歌詞を全部覚えていたなんて知らなかった。たぶん、姉さんのことは何ひとつ忘れていないんだ。'
      )
    },
    j_carta: {
      title: L('Não Foi Culpa Sua', 'It Was Not Your Fault', 'Non È Stata Colpa Tua', 'No Fue Culpa Tuya', 'あなたのせいじゃない'),
      text: L(
        'A carta de Lyra estava nos aposentos de Varrick. Ela escreveu naquela noite, antes de sair: "Eu mandei você se esconder porque precisava que você vivesse." Li tantas vezes que o papel rasgou na dobra. Cinco anos carregando a culpa errada.',
        'Lyra\'s letter was in Varrick\'s quarters. She wrote it that night, before she left: "I told you to hide because I needed you to live." I read it so many times the paper tore at the fold. Five years carrying the wrong guilt.',
        'La lettera di Lyra era negli alloggi di Varrick. L\'ha scritta quella notte, prima di uscire: "Ti ho detto di nasconderti perché avevo bisogno che tu vivessi." L\'ho letta così tante volte che la carta si è strappata sulla piega. Cinque anni a portare la colpa sbagliata.',
        'La carta de Lyra estaba en los aposentos de Varrick. La escribió esa noche, antes de salir: "Te dije que te escondieras porque necesitaba que vivieras." La leí tantas veces que el papel se rompió por el doblez. Cinco años cargando la culpa equivocada.',
        'リラの手紙はヴァリックの部屋にあった。あの夜、出ていく前に書いたものだ。「隠れてと言ったのは、あなたに生きていてほしかったから」何度も読み返して、折り目から紙が裂けた。五年間、間違った罪を背負っていた。'
      )
    },
    j_perdao: {
      title: L('Duas Metades', 'Two Halves', 'Due Metà', 'Dos Mitades', 'ふたつの半分'),
      text: L(
        'Lyra guardou a outra metade do pingente durante cinco anos, dentro das cinzas. Quando as duas metades se tocaram, ela abriu os olhos e disse meu nome. Eu pedi desculpas. Ela riu e disse que eu sempre fui péssimo em me esconder. Hoje, finalmente, eu me perdoei.',
        'Lyra kept the other half of the pendant for five years, inside the ash. When the two halves touched, she opened her eyes and said my name. I said I was sorry. She laughed and said I was always terrible at hiding. Today, at last, I forgave myself.',
        'Lyra ha custodito l\'altra metà del ciondolo per cinque anni, dentro la cenere. Quando le due metà si sono toccate, ha aperto gli occhi e ha detto il mio nome. Le ho chiesto scusa. Ha riso e ha detto che sono sempre stato pessimo a nascondermi. Oggi, finalmente, mi sono perdonato.',
        'Lyra guardó la otra mitad del colgante durante cinco años, dentro de la ceniza. Cuando las dos mitades se tocaron, abrió los ojos y dijo mi nombre. Le pedí perdón. Se rió y dijo que siempre fui pésimo escondiéndome. Hoy, por fin, me perdoné.',
        'リラは五年間、灰の中でペンダントのもう半分を握りしめていた。ふたつの半分が触れ合ったとき、姉さんは目を開けて僕の名前を呼んだ。ごめんと言ったら、あなたは昔から隠れるのが下手だったと笑った。今日、やっと自分を許せた。'
      )
    },
    j_verdade: {
      title: L('O Monge e o Arauto', 'The Monk and the Herald', 'Il Monaco e l\'Araldo', 'El Monje y el Heraldo', '修道士と使者'),
      text: L(
        'Caelum. O chá, os conselhos, o sorriso triste. Foi ele quem apagou o céu. Eu deveria odiá-lo, e uma parte de mim odeia. Mas também lembro das mãos dele curando as minhas. Vou enfrentá-lo. Não por vingança. Para que ninguém mais precise se esconder.',
        'Caelum. The tea, the advice, the sad smile. He was the one who put out the sky. I should hate him, and part of me does. But I also remember his hands healing mine. I will face him. Not for revenge. So that no one ever has to hide again.',
        'Caelum. Il tè, i consigli, il sorriso triste. È stato lui a spegnere il cielo. Dovrei odiarlo, e una parte di me lo odia. Ma ricordo anche le sue mani che curavano le mie. Lo affronterò. Non per vendetta. Perché nessuno debba più nascondersi.',
        'Caelum. El té, los consejos, la sonrisa triste. Fue él quien apagó el cielo. Debería odiarlo, y una parte de mí lo odia. Pero también recuerdo sus manos curando las mías. Lo enfrentaré. No por venganza. Para que nadie tenga que volver a esconderse.',
        'カエルム。お茶も、助言も、悲しい笑顔も。空を消したのは彼だった。憎むべきだし、心の一部は憎んでいる。でも、僕の手を癒してくれた彼の手も覚えている。彼と向き合う。復讐のためじゃない。もう誰も隠れなくていいように。'
      )
    },
    j_aurora: {
      title: L('Aurora de Cinzas', 'Aurora of Ashes', 'Aurora di Cenere', 'Aurora de Cenizas', '灰のオーロラ'),
      text: L(
        'A aurora voltou, e não precisou que ninguém se apagasse por ela. Cada um de nós deu um pouco de luz, e foi o bastante. Lyra está em casa. Vó Edda fez pão de mel para um exército. Eu ainda tenho medo de muitas coisas. Mas agora sei que não preciso me esconder de nenhuma delas. Estou em paz.',
        'The aurora came back, and no one had to be snuffed out for it. Each of us gave a little light, and it was enough. Lyra is home. Grandma Edda baked honey bread for an army. I am still afraid of many things. But now I know I do not have to hide from any of them. I am at peace.',
        'L\'aurora è tornata, e nessuno ha dovuto spegnersi per lei. Ognuno di noi ha dato un po\' di luce, ed è bastato. Lyra è a casa. Nonna Edda ha fatto pane al miele per un esercito. Ho ancora paura di tante cose. Ma ora so che non devo nascondermi da nessuna. Sono in pace.',
        'La aurora volvió, y nadie tuvo que apagarse por ella. Cada uno dio un poco de luz, y fue suficiente. Lyra está en casa. La abuela Edda hizo pan de miel para un ejército. Todavía tengo miedo de muchas cosas. Pero ahora sé que no tengo que esconderme de ninguna. Estoy en paz.',
        'オーロラは戻ってきた。誰かが消える必要はなかった。みんなが少しずつ光を分け合えば、それで足りたんだ。リラは家にいる。エッダばあちゃんは軍隊分の蜂蜜パンを焼いた。怖いものはまだたくさんある。でも、もうどれからも隠れなくていい。今、僕の心は穏やかだ。'
      )
    }
  };

  G.DATA.shops = {
    mercearia_ivone: {
      name: L('Mercearia da Dona Ivone', 'Mrs. Ivone\'s Grocery', 'Drogheria di Donna Ivone', 'Tienda de Doña Ivone', 'イヴォンヌさんの雑貨屋'),
      keeper: 'ivone',
      greeting: L('Leve duas poções, querido. Uma para você e outra para a próxima besteira que fizer.', 'Take two potions, dear. One for you and one for the next silly thing you do.', 'Prendi due pozioni, caro. Una per te e una per la prossima sciocchezza che farai.', 'Llévate dos pociones, querido. Una para ti y otra para la próxima tontería que hagas.', 'ポーションは二つ持っていきなさい。ひとつはあなたに、もうひとつは次の無茶のためにね。'),
      items: ['pocao_menor', 'pocao', 'eter_menor', 'tonico', 'erva_regenerante', 'cha_vigor', 'panaceia', 'repelente', 'tenda', 'bomba_fogo'],
      buyRate: 1,
      sellRate: 0.5
    },
    ferraria_oswin: {
      name: L('Ferraria de Oswin', 'Oswin\'s Forge', 'Fucina di Oswin', 'Herrería de Oswin', 'オズウィンの鍛冶場'),
      keeper: 'oswin',
      greeting: L('Aço honesto, preço honesto. Se quebrar, a culpa é sua.', 'Honest steel, honest price. If it breaks, that is on you.', 'Acciaio onesto, prezzo onesto. Se si rompe, è colpa tua.', 'Acero honrado, precio honrado. Si se rompe, es culpa tuya.', '正直な鋼に正直な値段だ。折れたらお前のせいだぞ。'),
      items: ['espada_ferro', 'espada_aco', 'adaga_ferro', 'machado_lenhador', 'escudo_madeira', 'arco_curto', 'cajado_carvalho', 'couraca_couro', 'cota_malha', 'tunica_viajante', 'anel_cobre', 'anel_vigor'],
      buyRate: 1,
      sellRate: 0.5
    },
    emporio_pino: {
      name: L('Empório do Pino', 'Pino\'s Emporium', 'Emporio di Pino', 'Emporio de Pino', 'ピーノの雑貨店'),
      keeper: 'pino',
      greeting: L('Bem-vindo, bem-vindo! Tudo aqui é raríssimo, exclusivíssimo e, por coincidência, caríssimo!', 'Welcome, welcome! Everything here is ultra-rare, ultra-exclusive and, by sheer coincidence, ultra-expensive!', 'Benvenuto, benvenuto! Tutto qui è rarissimo, esclusivissimo e, per pura coincidenza, carissimo!', '¡Bienvenido, bienvenido! ¡Todo aquí es rarísimo, exclusivísimo y, por pura casualidad, carísimo!', 'いらっしゃい、いらっしゃい！ここの品は全部超レア、超限定、そしてたまたま超高級！'),
      items: ['pocao', 'pocao_maior', 'eter', 'tonico_forte', 'pena_fenix', 'panaceia', 'extrato_forca', 'extrato_ferro', 'extrato_vento', 'po_fraqueza', 'acido_corrosivo', 'nevoa_lenta', 'bomba_gelo', 'moeda_sorte', 'bolsa_mercador', 'tomo_sabedoria', 'repelente_forte', 'tenda', 'amuleto_peregrino', 'elixir'],
      buyRate: 1.3,
      sellRate: 0.3
    },
    ferraria_durval: {
      name: L('Forja do Durval', 'Durval\'s Smithy', 'Fucina di Durval', 'Fragua de Durval', 'ドゥルヴァルの鍛冶屋'),
      keeper: 'durval',
      greeting: L('Lâminas do porto! Cortam vento, sal e o orgulho do Oswin!', 'Port blades! They cut wind, salt and Oswin\'s pride!', 'Lame del porto! Tagliano vento, sale e l\'orgoglio di Oswin!', '¡Hojas del puerto! ¡Cortan viento, sal y el orgullo de Oswin!', '港の刃だ！風も塩も、オズウィンの鼻っ柱も切れるぞ！'),
      items: ['espada_aco', 'lamina_rubra', 'punhal_sombra', 'machado_guerra', 'arco_longo', 'arco_composto', 'escudo_ferro', 'cota_malha', 'armadura_ferro', 'gibao_cacador', 'capa_sombra', 'anel_rubi'],
      buyRate: 1,
      sellRate: 0.5
    },
    botica_zeferina: {
      name: L('Botica Arcana de Zeferina', 'Zeferina\'s Arcane Apothecary', 'Spezieria Arcana di Zeferina', 'Botica Arcana de Zeferina', 'ゼフェリーナの魔法薬店'),
      keeper: 'zeferina',
      greeting: L('Não toque no frasco azul. Nem no verde. Na verdade, aponte e eu pego.', 'Don\'t touch the blue flask. Or the green one. Actually, just point and I will fetch it.', 'Non toccare la fiala blu. Né quella verde. Anzi, indica e la prendo io.', 'No toques el frasco azul. Ni el verde. Mejor señala y yo lo cojo.', '青い瓶には触らないで。緑のもね。いや、指さしてくれたら私が取るわ。'),
      items: ['eter', 'eter_supremo', 'incenso_mana', 'orvalho_santo', 'extrato_arcano', 'pergaminho_egide', 'pergaminho_vendaval', 'po_ruina', 'bomba_trovao', 'tomo_sabedoria', 'gema_potencial', 'cajado_safira', 'cetro_lunar', 'manto_mago', 'anel_safira'],
      buyRate: 1,
      sellRate: 0.5
    },
    estabulo_ilsa: {
      name: L('Estábulo dos Grifos', 'Griffin Stable', 'Scuderia dei Grifoni', 'Establo de Grifos', 'グリフォン厩舎'),
      keeper: 'ilsa',
      greeting: L('Grifo não é cavalo. Escolhe o cavaleiro tanto quanto é escolhido. Olhe com respeito.', 'A griffin is no horse. It chooses its rider as much as it is chosen. Look with respect.', 'Un grifone non è un cavallo. Sceglie il cavaliere quanto viene scelto. Guarda con rispetto.', 'Un grifo no es un caballo. Elige a su jinete tanto como es elegido. Mira con respeto.', 'グリフォンは馬じゃない。選ばれるのと同じだけ、乗り手を選ぶ。敬意を持って見な。'),
      items: ['pena_grifo', 'grifo_pardo', 'grifo_tempestade', 'grifo_neve', 'grifo_solar'],
      buyRate: 1,
      sellRate: 0.5
    },
    acampamento_hakon: {
      name: L('Acampamento de Hakon', 'Hakon\'s Camp', 'Accampamento di Hakon', 'Campamento de Hakon', 'ハーコンの野営地'),
      keeper: 'hakon',
      greeting: L('Pele, flecha, remédio. O frio não negocia. Eu também não.', 'Furs, arrows, medicine. The cold does not haggle. Neither do I.', 'Pellicce, frecce, medicine. Il freddo non tratta. Nemmeno io.', 'Pieles, flechas, remedios. El frío no regatea. Yo tampoco.', '毛皮、矢、薬。寒さは値切らない。俺もだ。'),
      items: ['pocao_maior', 'tonico_forte', 'cha_vigor', 'pena_fenix', 'tenda', 'repelente_forte', 'bomba_fogo', 'estandarte_guerra', 'arco_vento', 'gibao_cacador', 'sobretudo_nobre', 'escudo_torre'],
      buyRate: 1,
      sellRate: 0.5
    },
    vulto_fantasma: {
      name: L('Bazar do Vulto', 'The Shade\'s Bazaar', 'Bazar dell\'Ombra', 'Bazar del Espectro', '影のバザール'),
      keeper: 'vulto',
      greeting: L('Ah, um cliente vivo. Que raro. Aceito ouro... embora prefira lembranças.', 'Ah, a living customer. How rare. I accept gold... though I prefer memories.', 'Ah, un cliente vivo. Che rarità. Accetto oro... anche se preferisco i ricordi.', 'Ah, un cliente vivo. Qué raro. Acepto oro... aunque prefiero recuerdos.', 'おや、生きたお客様とは珍しい。金貨も受け取りますよ……本当は思い出のほうが好きですがね。'),
      items: ['pocao_suprema', 'eter_supremo', 'elixir', 'lagrima_aurora', 'orvalho_santo', 'granada_sagrada', 'tomo_ancestral', 'gema_talento', 'espada_cristal', 'cajado_brasa', 'adaga_vibora', 'machado_brutal', 'arco_vento', 'armadura_cristal', 'armadura_rubra', 'veste_sacerdotal', 'amuleto_coruja', 'anel_sombra'],
      buyRate: 1.1,
      sellRate: 0.5
    }
  };

  G.DATA.fastTravelPoints = [
    { map: 'vila_aurora', x: 0.2, y: 0.74, name: L('Vila Aurora', 'Aurora Village', 'Villa Aurora', 'Villa Aurora', 'オーロラ村') },
    { map: 'porto_lumen', x: 0.68, y: 0.76, name: L('Porto Lumen', 'Port Lumen', 'Porto Lumen', 'Puerto Lumen', 'ルーメン港') },
    { map: 'picos_gelidos', x: 0.56, y: 0.26, name: L('Picos Gélidos', 'Frostbitten Peaks', 'Picchi Gelidi', 'Picos Gélidos', '凍てつく峰') },
    { map: 'ruinas_celestes', x: 0.32, y: 0.2, name: L('Ruínas Celestes', 'Celestial Ruins', 'Rovine Celesti', 'Ruinas Celestes', '天空の遺跡') }
  ];

  const S = G.DATA.scripts = G.DATA.scripts || {};

  const LULLABY = say('lyra', 'happy',
    '♪ Dorme, pequena brasa, que o céu canta por ti... quando a noite cair, eu acendo a luz por ti. ♪',
    '♪ Sleep, little ember, the sky sings for you... and when the night falls, I will light the way for you. ♪',
    '♪ Dormi, piccola brace, il cielo canta per te... e quando cala la notte, accendo la luce per te. ♪',
    '♪ Duerme, pequeña brasa, que el cielo canta por ti... y cuando caiga la noche, encenderé la luz por ti. ♪',
    '♪ おやすみ、小さな火よ　空があなたを歌う……夜が来たなら　わたしが灯りをともすから ♪');

  S.intro = [
    { warp: { map: 'casa_aren', x: 8, y: 5, dir: 'down' } },
    nar('Valdoria sempre dormiu sob a aurora: um véu de luz que canta no céu e mantém as Cinzas longe dos vivos.',
      'Valdoria has always slept beneath the aurora: a veil of light that sings across the sky and keeps the Ash away from the living.',
      'Valdoria ha sempre dormito sotto l\'aurora: un velo di luce che canta nel cielo e tiene la Cenere lontana dai vivi.',
      'Valdoria siempre durmió bajo la aurora: un velo de luz que canta en el cielo y mantiene la Ceniza lejos de los vivos.',
      'ヴァルドリアはいつもオーロラの下で眠ってきた。空で歌う光のヴェールが、「灰」を生ける者から遠ざけてきたのだ。'),
    nar('Há cinco anos, na noite que o povo chamou de Noite Cinzenta, a aurora estremeceu... e se apagou.',
      'Five years ago, on the night people now call the Grey Night, the aurora shuddered... and went out.',
      'Cinque anni fa, nella notte che la gente chiama Notte Grigia, l\'aurora tremò... e si spense.',
      'Hace cinco años, en la noche que la gente llama la Noche Gris, la aurora se estremeció... y se apagó.',
      '五年前、人々が「灰色の夜」と呼ぶあの夜、オーロラは震え……そして消えた。'),
    nar('A cinza caiu como neve. Os animais enlouqueceram. E muitos, sem um grito sequer, simplesmente desapareceram.',
      'Ash fell like snow. Beasts went mad. And many, without so much as a scream, simply vanished.',
      'La cenere cadde come neve. Le bestie impazzirono. E molti, senza nemmeno un grido, semplicemente scomparvero.',
      'La ceniza cayó como nieve. Las bestias enloquecieron. Y muchos, sin un solo grito, simplemente desaparecieron.',
      '灰が雪のように降った。獣たちは狂い、多くの人が、叫び声ひとつ上げずに消えていった。'),
    say('lyra', 'determined',
      'Aren, fique aqui embaixo da escada. Não saia, aconteça o que acontecer. Promete?',
      'Aren, stay here under the stairs. Do not come out, no matter what happens. Promise?',
      'Aren, resta qui sotto le scale. Non uscire, qualunque cosa accada. Promesso?',
      'Aren, quédate aquí bajo la escalera. No salgas, pase lo que pase. ¿Lo prometes?',
      'アレン、階段の下にいて。何があっても出てきちゃだめ。約束よ。'),
    nar('Lyra Valcor, aprendiz das guardiãs da aurora, saiu porta afora em direção à luz que morria. Aren, com catorze anos, tapou os ouvidos e obedeceu.',
      'Lyra Valcor, apprentice to the guardians of the aurora, ran out the door toward the dying light. Aren, fourteen years old, covered his ears and obeyed.',
      'Lyra Valcor, apprendista delle custodi dell\'aurora, corse fuori verso la luce morente. Aren, quattordici anni, si tappò le orecchie e obbedì.',
      'Lyra Valcor, aprendiz de las guardianas de la aurora, salió corriendo hacia la luz moribunda. Aren, con catorce años, se tapó los oídos y obedeció.',
      'オーロラの守り手の見習いだったリラ・ヴァルコアは、消えゆく光に向かって駆け出した。十四歳のアレンは耳をふさぎ、言われたとおりにした。'),
    nar('Quando a luz voltou, fraca e doente, Lyra não voltou com ela. Restou só metade de um pingente, partido na soleira.',
      'When the light returned, faint and sickly, Lyra did not return with it. All that was left was half a pendant, broken on the doorstep.',
      'Quando la luce tornò, debole e malata, Lyra non tornò con lei. Rimase solo metà di un ciondolo, spezzato sulla soglia.',
      'Cuando la luz volvió, débil y enferma, Lyra no volvió con ella. Solo quedó la mitad de un colgante, roto en el umbral.',
      '光が弱々しく戻ってきたとき、リラは戻らなかった。残されたのは、戸口で割れたペンダントの半分だけだった。'),
    nar('Cinco invernos depois, a aurora enfraquece a cada estação. E Aren, agora com dezenove anos, ainda acorda todas as noites debaixo daquela escada.',
      'Five winters later, the aurora weakens with every season. And Aren, now nineteen, still wakes every night beneath those stairs.',
      'Cinque inverni dopo, l\'aurora si indebolisce a ogni stagione. E Aren, ora diciannovenne, si sveglia ancora ogni notte sotto quelle scale.',
      'Cinco inviernos después, la aurora se debilita cada estación. Y Aren, ahora con diecinueve años, todavía despierta cada noche bajo esa escalera.',
      '五度の冬が過ぎ、オーロラは季節ごとに弱まっている。そして十九歳になったアレンは、今も毎晩あの階段の下で目を覚ます。'),
    { shake: 0.3 },
    say('aren', 'hurt', 'Lyra! ...', 'Lyra! ...', 'Lyra! ...', '¡Lyra! ...', 'リラ！……'),
    say('aren', 'sad', '...Outro sonho. Sempre o mesmo sonho.', '...Another dream. Always the same dream.', '...Un altro sogno. Sempre lo stesso sogno.', '...Otro sueño. Siempre el mismo sueño.', '……また夢か。いつも同じ夢だ。'),
    give('pingente_partido', 1),
    say('aren', 'sad', 'Bom dia, Lyra. Hoje também vou tentar ser corajoso.', 'Good morning, Lyra. Today I will try to be brave again.', 'Buongiorno, Lyra. Anche oggi proverò a essere coraggioso.', 'Buenos días, Lyra. Hoy también intentaré ser valiente.', 'おはよう、リラ。今日も勇気を出してみるよ。'),
    say('edda', 'neutral', 'Aren! Acordou gritando de novo, meu bem? Desça, o pão de mel está quente!', 'Aren! Woke up screaming again, sweetheart? Come down, the honey bread is warm!', 'Aren! Ti sei svegliato urlando di nuovo, tesoro? Scendi, il pane al miele è caldo!', '¡Aren! ¿Te despertaste gritando otra vez, cariño? ¡Baja, el pan de miel está caliente!', 'アレン！また叫んで起きたのかい？降りておいで、蜂蜜パンが焼けたよ！'),
    say('edda', 'sad', 'Escute, a cinza caiu de novo esta noite. Logo ali, sobre o cercado do Dario. Mestre Oswin passou cedo e pediu que você fosse à ferraria.', 'Listen, ash fell again last night. Right over Dario\'s pen. Master Oswin came by early and asked you to go to the forge.', 'Ascolta, stanotte è caduta di nuovo la cenere. Proprio sul recinto di Dario. Mastro Oswin è passato presto e ha chiesto che tu vada alla fucina.', 'Escucha, anoche volvió a caer ceniza. Justo sobre el corral de Dario. El maestro Oswin pasó temprano y pidió que fueras a la herrería.', 'いいかい、ゆうべまた灰が降ったんだよ。ダリオの囲いのすぐ上にね。オズウィン親方が朝早く来て、鍛冶場に来てくれってさ。'),
    say('aren', 'surprised', 'Cinza... de novo? Como naquela noite?', 'Ash... again? Like that night?', 'Cenere... di nuovo? Come quella notte?', '¿Ceniza... otra vez? ¿Como aquella noche?', '灰が……また？あの夜みたいに？'),
    say('edda', 'determined', 'Não como naquela noite. Hoje você tem dezenove anos e duas mãos de ferreiro. Ela não iria querer que você vivesse debaixo daquela escada.', 'Not like that night. Today you are nineteen, with a blacksmith\'s two hands. She would not want you living under those stairs.', 'Non come quella notte. Oggi hai diciannove anni e due mani da fabbro. Lei non vorrebbe che tu vivessi sotto quelle scale.', 'No como aquella noche. Hoy tienes diecinueve años y dos manos de herrero. Ella no querría que vivieras bajo esa escalera.', 'あの夜とは違うよ。今のお前は十九で、鍛冶屋の手を二本持ってる。あの子だって、お前が階段の下で生きるのを望んじゃいないさ。'),
    say('aren', 'sad', '...Eu sei, vó. Eu vou.', '...I know, Grandma. I will go.', '...Lo so, nonna. Ci vado.', '...Lo sé, abuela. Iré.', '……わかってるよ、ばあちゃん。行ってくる。'),
    { journal: 'j_noite_cinzenta' },
    { quest: 'mq01_cinzas_vila' },
    set('edda_manha')
  ];

  S.npc_edda = [
    IF(fl('aurora_rekindled'), [
      say('edda', 'happy', 'Olhe para nós: três Valcor debaixo do mesmo teto outra vez. Vou precisar de mais farinha.', 'Look at us: three Valcors under one roof again. I am going to need more flour.', 'Guardaci: tre Valcor sotto lo stesso tetto di nuovo. Mi servirà più farina.', 'Míranos: tres Valcor bajo el mismo techo otra vez. Voy a necesitar más harina.', '見てごらん、ヴァルコアが三人、また同じ屋根の下だよ。小麦粉が足りなくなるねえ。'),
      say('edda', 'happy', 'E pare de pedir desculpas à sua irmã, menino. Ela já perdoou. Agora é a sua vez de acreditar nisso.', 'And stop apologising to your sister, boy. She forgave you long ago. Now it is your turn to believe it.', 'E smettila di chiedere scusa a tua sorella, ragazzo. Ti ha perdonato da tempo. Ora tocca a te crederci.', 'Y deja de pedirle perdón a tu hermana, muchacho. Ella ya te perdonó. Ahora te toca a ti creerlo.', 'それから、姉さんに謝るのはもうおやめ。あの子はとっくに許してる。今度はお前がそれを信じる番だよ。')
    ], [
      IF(qs('mq01_cinzas_vila', 'active'), [
        IF(fl('tutorial_battle_done'), [
          say('edda', 'happy', 'Dario passou aqui contando que você enfrentou o bicho de cinza! Venha cá, me conte tudo.', 'Dario came by saying you faced the ash creature! Come here and tell me everything.', 'Dario è passato a dire che hai affrontato la creatura di cenere! Vieni qui e raccontami tutto.', '¡Dario pasó diciendo que te enfrentaste a la criatura de ceniza! Ven aquí y cuéntamelo todo.', 'ダリオが来て、お前が灰の化け物に立ち向かったって言ってたよ！こっちへ来て、全部話しておくれ。')
        ], [
          IF(fl('oswin_talked'), [
            say('edda', 'neutral', 'O cercado do Dario fica ao sul da praça, depois do riacho. Vá com cuidado, meu bem.', 'Dario\'s pen is south of the square, past the stream. Be careful, sweetheart.', 'Il recinto di Dario è a sud della piazza, oltre il ruscello. Fai attenzione, tesoro.', 'El corral de Dario está al sur de la plaza, pasando el arroyo. Ten cuidado, cariño.', 'ダリオの囲いは広場の南、小川の向こうだよ。気をつけるんだよ。')
          ], [
            say('edda', 'neutral', 'A ferraria do Oswin fica ao norte da praça. Leve um pão para o caminho, você está pálido.', 'Oswin\'s forge is north of the square. Take some bread for the road, you look pale.', 'La fucina di Oswin è a nord della piazza. Prendi del pane per la strada, sei pallido.', 'La herrería de Oswin está al norte de la plaza. Llévate pan para el camino, estás pálido.', 'オズウィンの鍛冶場は広場の北だよ。顔色が悪いね、パンを持っていきな。')
          ])
        ])
      ], [
        IF(fl('edda_bencao', false), [
          say('edda', 'neutral', 'Então você venceu. Vi nos seus olhos quando entrou: aquele brilho que a Lyra tinha antes de fazer alguma loucura.', 'So you won. I saw it in your eyes when you came in: that spark Lyra had before doing something reckless.', 'Allora hai vinto. L\'ho visto nei tuoi occhi quando sei entrato: quella scintilla che aveva Lyra prima di fare una follia.', 'Así que ganaste. Lo vi en tus ojos al entrar: esa chispa que tenía Lyra antes de hacer una locura.', '勝ったんだね。入ってきたときの目でわかったよ。リラが無茶をする前に見せた、あの光だ。'),
          say('aren', 'determined', 'Vó... a cinza está voltando. Se a aurora se apagar de novo, outras pessoas vão sumir como a Lyra. Eu quero descobrir o que está acontecendo.', 'Grandma... the ash is coming back. If the aurora goes out again, more people will vanish like Lyra. I want to find out what is happening.', 'Nonna... la cenere sta tornando. Se l\'aurora si spegne di nuovo, altre persone spariranno come Lyra. Voglio scoprire cosa sta succedendo.', 'Abuela... la ceniza está volviendo. Si la aurora se apaga de nuevo, más gente desaparecerá como Lyra. Quiero descubrir qué está pasando.', 'ばあちゃん……灰が戻ってきてる。もしまたオーロラが消えたら、リラみたいに消える人が出る。何が起きてるのか確かめたいんだ。'),
          say('aren', 'sad', 'E... se existe uma chance, por menor que seja, de ela estar viva em algum lugar...', 'And... if there is any chance at all, however small, that she is alive somewhere...', 'E... se c\'è anche solo una piccola possibilità che lei sia viva da qualche parte...', 'Y... si existe alguna posibilidad, por pequeña que sea, de que esté viva en algún lugar...', 'それに……どんなに小さくても、姉さんがどこかで生きている可能性があるなら……'),
          say('edda', 'sad', 'Eu sabia que esse dia chegaria. Rezei para que demorasse um pouco mais.', 'I knew this day would come. I prayed it would wait a little longer.', 'Sapevo che questo giorno sarebbe arrivato. Ho pregato che tardasse un po\' di più.', 'Sabía que este día llegaría. Recé para que tardara un poco más.', 'いつかこの日が来るとわかってた。もう少しだけ遅く来てほしいと祈ってたけどね。'),
          say('edda', 'determined', 'Tome. O mapa velho do seu avô, umas poções e pão de mel para três dias. Siga a Trilha dos Vagalumes a leste e não confie em ninguém que sorri demais.', 'Here. Your grandfather\'s old map, some potions and honey bread for three days. Follow the Firefly Trail east and never trust anyone who smiles too much.', 'Tieni. La vecchia mappa di tuo nonno, qualche pozione e pane al miele per tre giorni. Segui il Sentiero delle Lucciole verso est e non fidarti di chi sorride troppo.', 'Toma. El mapa viejo de tu abuelo, unas pociones y pan de miel para tres días. Sigue el Sendero de las Luciérnagas al este y no confíes en nadie que sonría demasiado.', 'ほら。じいさんの古い地図と、ポーションと、三日分の蜂蜜パンだよ。東の蛍の小径を行きな。笑いすぎる奴は信用するんじゃないよ。'),
          give('mapa_valdoria', 1),
          give('pocao_menor', 2),
          say('edda', 'happy', 'E volte. Essa é a única ordem que eu dou. Volte.', 'And come back. That is the only order I give. Come back.', 'E torna. È l\'unico ordine che ti do. Torna.', 'Y vuelve. Es la única orden que te doy. Vuelve.', 'そして帰っておいで。私が出す命令はそれだけさ。必ず帰っておいで。'),
          say('aren', 'determined', 'Eu volto, vó. Prometo. E dessa vez eu cumpro.', 'I will come back, Grandma. I promise. And this time I will keep it.', 'Tornerò, nonna. Lo prometto. E questa volta lo manterrò.', 'Volveré, abuela. Lo prometo. Y esta vez lo cumpliré.', '帰ってくるよ、ばあちゃん。約束する。今度こそ守るから。'),
          set('edda_bencao'),
          { journal: 'j_primeiro_passo' },
          { tutorial: 'menu' },
          { tutorial: 'speed' }
        ], sideQuest({
          id: 'sq_flores_edda',
          offer: [
            say('edda', 'neutral', 'Antes que vá longe demais... Na Trilha dos Vagalumes crescem flores que brilham à noite. Sua irmã sempre me trazia um ramo no meu aniversário.', 'Before you go too far... Flowers that glow at night grow along the Firefly Trail. Your sister always brought me a bunch on my birthday.', 'Prima che tu vada troppo lontano... Lungo il Sentiero delle Lucciole crescono fiori che brillano di notte. Tua sorella me ne portava sempre un mazzo per il compleanno.', 'Antes de que te alejes demasiado... En el Sendero de las Luciérnagas crecen flores que brillan de noche. Tu hermana siempre me traía un ramo en mi cumpleaños.', '遠くへ行く前に……蛍の小径には夜に光る花が咲くんだよ。お前の姉さんは誕生日にいつも摘んできてくれたものさ。'),
            say('edda', 'sad', 'Faz cinco anos que ninguém me traz. Se passar por lá, colhe um ramo para esta velha?', 'No one has brought me any in five years. If you pass by, would you pick a bunch for this old woman?', 'Sono cinque anni che nessuno me li porta. Se passi di lì, ne cogli un mazzo per questa vecchia?', 'Hace cinco años que nadie me las trae. Si pasas por allí, ¿cortarías un ramo para esta vieja?', 'もう五年、誰も持ってきてくれない。通りかかったら、このばあさんに一束摘んできてくれるかい？')
          ],
          accept: [say('aren', 'happy', 'Claro, vó. O ramo mais bonito da trilha.', 'Of course, Grandma. The prettiest bunch on the trail.', 'Certo, nonna. Il mazzo più bello del sentiero.', 'Claro, abuela. El ramo más bonito del sendero.', 'もちろんだよ、ばあちゃん。小径で一番きれいなのを摘んでくる。')],
          decline: [say('edda', 'happy', 'Tudo bem. Flores esperam. Netos, às vezes, não.', 'That is fine. Flowers can wait. Grandsons, sometimes, cannot.', 'Va bene. I fiori possono aspettare. I nipoti, a volte, no.', 'Está bien. Las flores esperan. Los nietos, a veces, no.', 'いいんだよ。花は待ってくれる。孫はそうはいかないけどね。')],
          active: [say('edda', 'neutral', 'As flores de vagalume crescem perto de um canteiro ao nordeste da trilha. Elas brilham, você não vai errar.', 'The firefly flowers grow by a flower bed in the northeast of the trail. They glow, you cannot miss them.', 'I fiori di lucciola crescono vicino a un\'aiuola a nord-est del sentiero. Brillano, non puoi sbagliare.', 'Las flores de luciérnaga crecen junto a un macizo al noreste del sendero. Brillan, no tienes pérdida.', '蛍花は小径の北東の花壇のそばに咲いてるよ。光ってるから、すぐわかるさ。')],
          doneFirst: [
            say('edda', 'happy', 'Ah... ainda têm o mesmo cheiro. Obrigada, meu bem. Vou pôr na janela, para a aurora ver.', 'Ah... they still smell the same. Thank you, sweetheart. I will put them in the window, so the aurora can see.', 'Ah... hanno ancora lo stesso profumo. Grazie, tesoro. Li metto alla finestra, così l\'aurora li vede.', 'Ah... todavía huelen igual. Gracias, cariño. Las pondré en la ventana, para que la aurora las vea.', 'ああ……同じ匂いがするねえ。ありがとう。窓辺に飾ろう。オーロラにも見えるようにね。')
          ],
          doneAfter: [
            IF(fl('lyra_freed'), [
              say('edda', 'happy', 'Dizem por aí que você encontrou alguém nas ruínas. Não diga nada. Só traga essa pessoa para jantar.', 'Word is you found someone in the ruins. Do not say a thing. Just bring that someone home for supper.', 'Si dice che tu abbia trovato qualcuno tra le rovine. Non dire niente. Porta solo quella persona a cena.', 'Dicen que encontraste a alguien en las ruinas. No digas nada. Solo trae a esa persona a cenar.', '遺跡で誰かを見つけたって噂だよ。何も言わなくていい。その人を夕飯に連れておいで。')
            ], [
              IF(fl('alfa_defeated'), [
                say('edda', 'happy', 'Você está diferente, Aren. Anda com as costas retas. Seu avô andava assim.', 'You are different, Aren. You walk with your back straight. Your grandfather walked like that.', 'Sei diverso, Aren. Cammini con la schiena dritta. Tuo nonno camminava così.', 'Estás distinto, Aren. Caminas con la espalda recta. Tu abuelo caminaba así.', '変わったね、アレン。背筋が伸びてる。じいさんもそんなふうに歩いてたよ。')
              ], [
                say('edda', 'neutral', 'Leste, pela trilha. E coma alguma coisa de vez em quando, herói.', 'East, along the trail. And eat something now and then, hero.', 'A est, lungo il sentiero. E mangia qualcosa ogni tanto, eroe.', 'Al este, por el sendero. Y come algo de vez en cuando, héroe.', '東へ、小径を行きな。それと、たまには何か食べるんだよ、英雄さん。')
              ])
            ])
          ]
        }))
      ])
    ])
  ];

  S.ev_quarto_lyra = [
    say('aren', 'sad', 'O quarto da Lyra. A vó limpa todo dia, mas não muda nada de lugar.', 'Lyra\'s room. Grandma cleans it every day, but never moves a thing.', 'La stanza di Lyra. La nonna la pulisce ogni giorno, ma non sposta mai niente.', 'El cuarto de Lyra. La abuela lo limpia cada día, pero no cambia nada de sitio.', 'リラの部屋。ばあちゃんは毎日掃除するけど、何ひとつ動かさない。'),
    say('aren', 'sad', 'Os livros sobre a aurora, a capa azul, a caixinha de música... Como se ela fosse entrar a qualquer momento e reclamar que eu mexi nas coisas dela.', 'The books on the aurora, the blue cloak, the music box... As if she might walk in any moment and complain that I touched her things.', 'I libri sull\'aurora, il mantello blu, il carillon... Come se potesse entrare da un momento all\'altro e lamentarsi che ho toccato le sue cose.', 'Los libros sobre la aurora, la capa azul, la cajita de música... Como si fuera a entrar en cualquier momento y quejarse de que toqué sus cosas.', 'オーロラの本、青いマント、オルゴール……今にも入ってきて、私の物に触ったでしょって怒りそうだ。')
  ];

  S.ev_caixa_musica = [
    nar('Uma pequena caixa de música de madeira. Ao abrir a tampa, uma melodia antiga e doce enche o quarto.',
      'A small wooden music box. When the lid opens, an old, sweet melody fills the room.',
      'Un piccolo carillon di legno. Quando si apre il coperchio, una melodia antica e dolce riempie la stanza.',
      'Una pequeña caja de música de madera. Al abrir la tapa, una melodía antigua y dulce llena el cuarto.',
      '小さな木のオルゴール。蓋を開けると、古く甘い旋律が部屋を満たす。'),
    LULLABY,
    IF(fl('lyra_freed'), [
      say('aren', 'happy', 'Agora eu posso ouvir essa canção sem chorar. Bom... quase.', 'Now I can listen to this song without crying. Well... almost.', 'Ora posso ascoltare questa canzone senza piangere. Beh... quasi.', 'Ahora puedo escuchar esta canción sin llorar. Bueno... casi.', '今はこの歌を聴いても泣かずにいられる。まあ……ほとんどね。')
    ], [
      say('aren', 'sad', 'Ela cantava isso quando eu tinha pesadelos. Agora os pesadelos são sobre ela.', 'She sang this when I had nightmares. Now the nightmares are about her.', 'Me la cantava quando avevo gli incubi. Ora gli incubi parlano di lei.', 'Me la cantaba cuando tenía pesadillas. Ahora las pesadillas son sobre ella.', '悪夢を見ると、姉さんはこれを歌ってくれた。今では、その悪夢が姉さんの夢だ。')
    ])
  ];

  S.npc_oswin = [
    IF(fl('oswin_talked', false), [
      say('oswin', 'angry', 'Atrasado. De novo. O ferro esfria esperando por você, garoto.', 'Late. Again. The iron cools down waiting for you, boy.', 'In ritardo. Di nuovo. Il ferro si raffredda ad aspettarti, ragazzo.', 'Tarde. Otra vez. El hierro se enfría esperándote, chico.', '遅いぞ。またか。お前を待ってる間に鉄が冷めちまう。'),
      say('oswin', 'neutral', 'Escute. O Dario apareceu aqui branco como farinha. Tem uma coisa feita de cinza no cercado dele. Um limo pequeno, mas é cinza viva.', 'Listen. Dario showed up here white as flour. There is something made of ash in his pen. A small slime, but it is living ash.', 'Ascolta. Dario è arrivato qui bianco come la farina. C\'è qualcosa fatto di cenere nel suo recinto. Una piccola melma, ma è cenere viva.', 'Escucha. Dario apareció aquí blanco como la harina. Hay algo hecho de ceniza en su corral. Un limo pequeño, pero es ceniza viva.', 'いいか。ダリオが粉みたいに真っ白な顔で来た。あいつの囲いに灰でできた何かがいる。小さなスライムだが、生きた灰だ。'),
      say('aren', 'surprised', 'E o senhor quer que eu...? Mestre, eu forjo espadas. Eu nunca usei uma.', 'And you want me to...? Master, I forge swords. I have never used one.', 'E vuole che io...? Maestro, io forgio spade. Non ne ho mai usata una.', '¿Y quiere que yo...? Maestro, yo forjo espadas. Nunca he usado una.', 'それで僕に……？親方、僕は剣を打つだけです。使ったことなんて一度も。'),
      say('oswin', 'determined', 'Ninguém sabe, até saber. Todo metal tem medo do fogo antes de virar lâmina. Você está com medo? Ótimo. É sinal de que ainda está quente.', 'Nobody knows until they know. Every metal fears the fire before it becomes a blade. Are you afraid? Good. It means you are still hot.', 'Nessuno sa finché non sa. Ogni metallo teme il fuoco prima di diventare lama. Hai paura? Bene. Vuol dire che sei ancora caldo.', 'Nadie sabe hasta que sabe. Todo metal teme al fuego antes de volverse hoja. ¿Tienes miedo? Bien. Significa que aún estás caliente.', 'やってみるまで誰もわからん。どんな金属も、刃になる前は火を怖がるもんだ。怖いか？結構。まだ熱い証拠だ。'),
      say('oswin', 'neutral', 'Lembre-se: atacar devolve um pouco de vigor. Habilidades gastam mana ou vigor. E defender corta o golpe pela metade. Simples como martelar prego.', 'Remember: attacking gives back a little vigour. Skills cost mana or vigour. And guarding cuts a blow in half. Simple as hammering a nail.', 'Ricorda: attaccare restituisce un po\' di vigore. Le abilità costano mana o vigore. E difendersi dimezza il colpo. Semplice come piantare un chiodo.', 'Recuerda: atacar te devuelve un poco de vigor. Las habilidades gastan maná o vigor. Y defender corta el golpe a la mitad. Sencillo como clavar un clavo.', '覚えておけ。攻撃すれば気力が少し戻る。技はマナか気力を使う。防御すれば一撃を半分にできる。釘を打つのと同じくらい簡単だ。'),
      say('oswin', 'sad', 'A Tova nunca teria hesitado... Desculpe. Sinto falta daquela grandalhona barulhenta. Ande, o cercado fica ao sul da praça.', 'Tova would never have hesitated... Sorry. I miss that big, noisy girl. Go on, the pen is south of the square.', 'Tova non avrebbe mai esitato... Scusa. Mi manca quella ragazzona rumorosa. Vai, il recinto è a sud della piazza.', 'Tova nunca habría dudado... Perdona. Echo de menos a esa grandullona ruidosa. Anda, el corral está al sur de la plaza.', 'トーヴァなら迷わなかったろうな……すまん。あのでかくてうるさい娘が恋しくてな。さあ行け、囲いは広場の南だ。'),
      set('oswin_talked')
    ], [
      IF(fl('tutorial_battle_done', false), [
        say('oswin', 'neutral', 'Ainda aqui? O cercado do Dario é ao sul da praça, depois do riacho. A espada não vai lutar sozinha.', 'Still here? Dario\'s pen is south of the square, past the stream. The sword won\'t fight on its own.', 'Ancora qui? Il recinto di Dario è a sud della piazza, oltre il ruscello. La spada non combatterà da sola.', '¿Todavía aquí? El corral de Dario está al sur de la plaza, pasando el arroyo. La espada no va a luchar sola.', 'まだいたのか？ダリオの囲いは広場の南、小川の向こうだ。剣は勝手に戦っちゃくれんぞ。')
      ], [
        IF([qs('sq_aco_durval', 'active'), fl('oswin_minerio', false)], [
          say('oswin', 'smirk', 'Minério de golem? E o Durval mandou metade para mim? Hah! Aquele fanfarrão quer ver quem forja a melhor lâmina.', 'Golem ore? And Durval sent half to me? Hah! That braggart wants to see who forges the better blade.', 'Minerale di golem? E Durval ne ha mandato metà a me? Ah! Quel fanfarone vuole vedere chi forgia la lama migliore.', '¿Mineral de gólem? ¿Y Durval me mandó la mitad? ¡Ja! Ese fanfarrón quiere ver quién forja la mejor hoja.', 'ゴーレムの鉱石だと？ドゥルヴァルが半分よこしたって？はっ！あのほら吹き、どっちがいい刃を打てるか勝負したいんだな。'),
          say('oswin', 'determined', 'Diga a ele que esta lâmina vai cortar o orgulho dele em fatias finas. E que eu mando lembranças. Das ruins.', 'Tell him this blade will slice his pride into thin strips. And send him my regards. The bad ones.', 'Digli che questa lama affetterà il suo orgoglio a fettine. E mandagli i miei saluti. Quelli cattivi.', 'Dile que esta hoja cortará su orgullo en rodajas finas. Y dale recuerdos de mi parte. De los malos.', 'この刃があいつの自尊心を薄切りにするって伝えとけ。よろしくもな。悪い意味でだ。'),
          set('oswin_minerio')
        ]),
        IF(fl('aurora_rekindled'), [
          say('oswin', 'happy', 'A Tova voltou, a aurora voltou e você voltou. Esta forja nunca esteve tão barulhenta. Eu odeio. Eu adoro.', 'Tova is back, the aurora is back and you are back. This forge has never been so noisy. I hate it. I love it.', 'Tova è tornata, l\'aurora è tornata e tu sei tornato. Questa fucina non è mai stata così rumorosa. La odio. La adoro.', 'Tova volvió, la aurora volvió y tú volviste. Esta forja nunca había sido tan ruidosa. Lo odio. Me encanta.', 'トーヴァが戻り、オーロラが戻り、お前も戻った。この鍛冶場がこんなにうるさかったことはない。嫌いだ。最高だ。')
        ], [
          IF(fl('tova_freed'), [
            say('oswin', 'surprised', 'Você encontrou a Tova? Presa? Por se recusar a forjar armas de cinza? ...Essa é a minha aprendiz.', 'You found Tova? Locked up? For refusing to forge ash weapons? ...That\'s my apprentice.', 'Hai trovato Tova? Imprigionata? Per essersi rifiutata di forgiare armi di cenere? ...Questa è la mia apprendista.', '¿Encontraste a Tova? ¿Presa? ¿Por negarse a forjar armas de ceniza? ...Esa es mi aprendiz.', 'トーヴァを見つけた？牢に？灰の武器を打つのを拒んだからだと？……さすが俺の弟子だ。')
          ], [
            IF(fl('alfa_defeated'), [
              say('oswin', 'happy', 'Ouvi falar do Alfa. Não sorria, vai estragar minha reputação de mestre exigente. ...Bom trabalho, garoto.', 'I heard about the Alpha. Don\'t grin, you\'ll ruin my reputation as a hard master. ...Good work, boy.', 'Ho sentito dell\'Alfa. Non sorridere, rovinerai la mia fama di maestro severo. ...Buon lavoro, ragazzo.', 'Me enteré lo del Alfa. No sonrías, arruinarás mi fama de maestro exigente. ...Buen trabajo, chico.', 'アルファの話は聞いた。にやけるな、厳しい親方の評判が台無しだ。……よくやったな、坊主。')
            ], [
              say('oswin', 'neutral', 'Uma espada melhor não te faz mais corajoso. Mas ajuda. Dê uma olhada.', 'A better sword won\'t make you braver. But it helps. Take a look.', 'Una spada migliore non ti rende più coraggioso. Ma aiuta. Dai un\'occhiata.', 'Una espada mejor no te hace más valiente. Pero ayuda. Echa un vistazo.', 'いい剣を持っても勇敢にはなれん。だが助けにはなる。見ていけ。')
            ])
          ])
        ]),
        {
          choice: [
            { text: SHOP_OPT, then: [{ tutorial: 'shop' }, { shop: 'ferraria_oswin' }] },
            { text: BYE_OPT, then: [] }
          ]
        }
      ])
    ])
  ];

  S.ev_tutorial_batalha = [
    say('dario', 'surprised', 'Aren! Graças à aurora! Ali, no meio do capim! Ele comeu o milho, o balde e quase o Pintado!', 'Aren! Thank the aurora! There, in the grass! It ate the corn, the bucket and nearly Speckles!', 'Aren! Grazie all\'aurora! Là, nell\'erba! Ha mangiato il mais, il secchio e quasi Pezzato!', '¡Aren! ¡Gracias a la aurora! ¡Allí, en la hierba! ¡Se comió el maíz, el cubo y casi a Pinto!', 'アレン！オーロラに感謝だ！あそこ、草むらの中だ！トウモロコシもバケツも食べて、ブチまで食われかけた！'),
    { emote: { npc: 'hero', icon: '!' } },
    say('aren', 'hurt', 'Ele é... feito de cinza. Igual àquela noite. Minhas mãos estão tremendo...', 'It is... made of ash. Just like that night. My hands are shaking...', 'È... fatto di cenere. Proprio come quella notte. Le mie mani tremano...', 'Está... hecho de ceniza. Igual que aquella noche. Me tiemblan las manos...', 'あれは……灰でできてる。あの夜と同じだ。手が震えてる……'),
    say('aren', 'determined', 'Todo metal tem medo do fogo... Tudo bem. Respira, Aren. Um golpe de cada vez.', 'Every metal fears the fire... All right. Breathe, Aren. One strike at a time.', 'Ogni metallo teme il fuoco... Va bene. Respira, Aren. Un colpo alla volta.', 'Todo metal teme al fuego... Está bien. Respira, Aren. Un golpe cada vez.', 'どんな金属も火を怖がる……よし。息をしろ、アレン。一撃ずつだ。'),
    { tutorial: 'battle' },
    {
      battle: { enemies: ['limo_tutorial'], bg: 'field', canFlee: false },
      win: [
        say('aren', 'surprised', 'Eu... consegui? Ele virou pó. Eu consegui!', 'I... did it? It turned to dust. I did it!', 'Io... ce l\'ho fatta? È diventato polvere. Ce l\'ho fatta!', 'Yo... ¿lo logré? Se volvió polvo. ¡Lo logré!', '僕……やった？塵になった。やったんだ！'),
        say('dario', 'happy', 'Que golpe! O Pintado vai botar ovo de ouro de tanta gratidão. Tome, leve estas poções. Use quando apertar.', 'What a strike! Speckles will lay golden eggs out of gratitude. Here, take these potions. Use them when things get tough.', 'Che colpo! Pezzato deporrà uova d\'oro per la gratitudine. Tieni, prendi queste pozioni. Usale quando serve.', '¡Qué golpe! Pinto pondrá huevos de oro de pura gratitud. Toma, llévate estas pociones. Úsalas cuando apriete.', 'すごい一撃だ！ブチが感謝して金の卵を産むぞ。ほら、このポーションを持っていけ。困ったときに使うんだ。'),
        give('pocao_menor', 2),
        set('tutorial_battle_done'),
        { tutorial: 'items' },
        say('aren', 'happy', 'Preciso contar para a vó. Ela não vai acreditar.', 'I have to tell Grandma. She won\'t believe it.', 'Devo dirlo alla nonna. Non ci crederà.', 'Tengo que contárselo a la abuela. No se lo va a creer.', 'ばあちゃんに話さなきゃ。きっと信じないぞ。')
      ],
      lose: [
        { heal: true },
        say('dario', 'surprised', 'Aren! Levanta, garoto! Respire fundo e tente outra vez. Ele também está cansado!', 'Aren! Get up, boy! Take a deep breath and try again. It is tired too!', 'Aren! Alzati, ragazzo! Fai un bel respiro e riprova. Anche lui è stanco!', '¡Aren! ¡Levántate, chico! Respira hondo e inténtalo otra vez. ¡Él también está cansado!', 'アレン！立て！深呼吸してもう一度だ。あいつも疲れてる！')
      ]
    }
  ];

  S.ev_vila_saida_bloqueio = [
    IF(fl('oswin_talked', false), [
      say('aren', 'sad', 'Ainda não. Mestre Oswin está me esperando na ferraria.', 'Not yet. Master Oswin is waiting for me at the forge.', 'Non ancora. Mastro Oswin mi aspetta alla fucina.', 'Todavía no. El maestro Oswin me espera en la herrería.', 'まだだ。オズウィン親方が鍛冶場で待ってる。')
    ], [
      IF(fl('tutorial_battle_done', false), [
        say('aren', 'sad', 'O Dario precisa de ajuda primeiro. O cercado fica ao sul... Eu não posso fugir disso.', 'Dario needs help first. The pen is to the south... I cannot run from this.', 'Dario ha bisogno di aiuto prima. Il recinto è a sud... Non posso scappare da questo.', 'Dario necesita ayuda primero. El corral está al sur... No puedo huir de esto.', '先にダリオを助けないと。囲いは南だ……これから逃げるわけにはいかない。')
      ], [
        say('aren', 'neutral', 'Se eu sair sem me despedir da vó, ela me busca pela orelha até Porto Lumen.', 'If I leave without saying goodbye to Grandma, she will drag me back by the ear from Port Lumen.', 'Se parto senza salutare la nonna, mi riporta indietro per un orecchio da Porto Lumen.', 'Si me voy sin despedirme de la abuela, me traerá de la oreja desde Puerto Lumen.', 'ばあちゃんに挨拶せずに出たら、ルーメン港から耳を引っ張って連れ戻されるな。')
      ])
    ])
  ];

  S.npc_tito = [
    IF(fl('tutorial_battle_done', false), [
      say('tito', 'happy', 'Aren! É verdade que tem um monstro no cercado do Dario? Você vai lutar, né? NÉ? Eu sabia!', 'Aren! Is it true there is a monster in Dario\'s pen? You are going to fight it, right? RIGHT? I knew it!', 'Aren! È vero che c\'è un mostro nel recinto di Dario? Lo combatterai, vero? VERO? Lo sapevo!', '¡Aren! ¿Es verdad que hay un monstruo en el corral de Dario? Vas a pelear, ¿no? ¿VERDAD? ¡Lo sabía!', 'アレン！ダリオの囲いに怪物がいるって本当？戦うんでしょ？ね？ね？やっぱり！'),
      say('aren', 'sad', 'Tito... eu não sou herói nenhum.', 'Tito... I am no hero.', 'Tito... non sono un eroe.', 'Tito... yo no soy ningún héroe.', 'ティト……僕は英雄なんかじゃないよ。'),
      say('tito', 'determined', 'É sim. Você só não sabe ainda.', 'Yes you are. You just don\'t know it yet.', 'Sì che lo sei. Solo che ancora non lo sai.', 'Sí que lo eres. Solo que todavía no lo sabes.', '英雄だよ。まだ自分で気づいてないだけ。')
    ], sideQuest({
      id: 'sq_heroi_tito',
      offer: [
        say('tito', 'happy', 'Você derrotou o monstro de cinza! Agora me escuta: herói de verdade enfrenta os lobinhos cinzentos da trilha. Três, no mínimo!', 'You beat the ash monster! Now listen: a real hero faces the grey wolf pups on the trail. Three, at least!', 'Hai sconfitto il mostro di cenere! Ora ascolta: un vero eroe affronta i lupacchiotti grigi del sentiero. Almeno tre!', '¡Venciste al monstruo de ceniza! Ahora escucha: un héroe de verdad se enfrenta a los lobeznos grises del sendero. ¡Tres, como mínimo!', '灰の怪物をやっつけたんだね！じゃあ聞いて。本物の英雄は小径の灰色の子狼と戦うんだ。最低三匹！'),
        say('tito', 'happy', 'Aí você volta e me conta tudo, com os barulhos e tudo! Promete?', 'Then you come back and tell me everything, with all the sound effects! Promise?', 'Poi torni e mi racconti tutto, con tutti i rumori! Promesso?', '¡Luego vuelves y me lo cuentas todo, con los ruidos y todo! ¿Prometido?', 'それで帰ってきて全部話してよ、効果音つきで！約束？')
      ],
      accept: [say('aren', 'happy', 'Prometo. Com os barulhos e tudo.', 'I promise. With all the sound effects.', 'Promesso. Con tutti i rumori.', 'Prometido. Con los ruidos y todo.', '約束する。効果音つきでね。')],
      decline: [say('tito', 'sad', 'Tudo bem... herói tem muita coisa pra fazer. Eu espero!', 'Okay... heroes are busy. I will wait!', 'Va bene... gli eroi sono impegnati. Aspetterò!', 'Vale... los héroes están ocupados. ¡Yo espero!', 'わかった……英雄は忙しいもんね。待ってる！')],
      active: [say('tito', 'happy', 'Os lobinhos ficam no capim alto da trilha. Rosna de volta pra eles, funciona com o cachorro da Dona Ivone!', 'The pups hide in the tall grass on the trail. Growl back at them, it works on Mrs. Ivone\'s dog!', 'I lupacchiotti stanno nell\'erba alta del sentiero. Ringhia anche tu, funziona con il cane di Donna Ivone!', 'Los lobeznos están en la hierba alta del sendero. ¡Gruñe tú también, funciona con el perro de Doña Ivone!', '子狼は小径の草むらにいるよ。うなり返してやって。イヴォンヌさんの犬には効くんだ！')],
      doneFirst: [
        say('tito', 'surprised', 'TRÊS LOBINHOS?! E você fez "fuuush" com a espada? E "kabum" com a magia? EU SABIA!', 'THREE PUPS?! And you went "whoosh" with the sword? And "kaboom" with magic? I KNEW IT!', 'TRE LUPACCHIOTTI?! E hai fatto "fiuuu" con la spada? E "kabum" con la magia? LO SAPEVO!', '¡¿TRES LOBEZNOS?! ¿Y hiciste "fuuush" con la espada? ¿Y "kabum" con la magia? ¡LO SABÍA!', '子狼三匹？！剣で「シュバッ」ってやった？魔法で「ドカーン」って？やっぱりね！'),
        say('tito', 'happy', 'Fica com o meu anel da sorte. Herói precisa de sorte. Eu já tenho você.', 'Keep my lucky ring. Heroes need luck. I already have you.', 'Tieni il mio anello portafortuna. Gli eroi hanno bisogno di fortuna. Io ho già te.', 'Quédate mi anillo de la suerte. Los héroes necesitan suerte. Yo ya te tengo a ti.', '僕のお守りの指輪をあげる。英雄には運が必要だもん。僕にはもうアレンがいるから。'),
        say('aren', 'happy', 'Obrigado, Tito. De verdade.', 'Thank you, Tito. Really.', 'Grazie, Tito. Davvero.', 'Gracias, Tito. De verdad.', 'ありがとう、ティト。本当に。')
      ],
      doneAfter: [
        IF(fl('aurora_rekindled'), [
          say('tito', 'happy', 'Quando eu crescer vou ser ferreiro e herói, igual a você. E a Lyra vai me ensinar a cantar pro céu!', 'When I grow up I will be a blacksmith and a hero, just like you. And Lyra will teach me to sing to the sky!', 'Da grande farò il fabbro e l\'eroe, come te. E Lyra mi insegnerà a cantare al cielo!', '¡De mayor seré herrero y héroe, igual que tú. Y Lyra me enseñará a cantarle al cielo!', '大きくなったら、アレンみたいな鍛冶屋で英雄になるんだ。リラが空に歌う方法を教えてくれるって！')
        ], [
          say('tito', 'determined', 'Estou treinando com um graveto. Quando você precisar de reforço, é só gritar "TITO!"', 'I am training with a stick. When you need backup, just shout "TITO!"', 'Mi sto allenando con un bastoncino. Quando ti servono rinforzi, grida solo "TITO!"', 'Estoy entrenando con un palo. ¡Cuando necesites refuerzos, solo grita "TITO"!', '枝で特訓中なんだ。応援が必要になったら「ティト！」って叫んでね！')
        ])
      ]
    }))
  ];

  S.npc_ivone = [
    IF(fl('tutorial_battle_done', false), [
      say('ivone', 'neutral', 'Menino Aren! Soube do limo de cinza antes do próprio limo saber. Leve uma poção, por conta da casa. Só desta vez!', 'Young Aren! I heard about the ash slime before the slime itself knew. Take a potion, on the house. Just this once!', 'Giovane Aren! Ho saputo della melma di cenere prima della melma stessa. Prendi una pozione, offre la casa. Solo per questa volta!', '¡Muchacho Aren! Me enteré del limo de ceniza antes que el propio limo. Llévate una poción, invita la casa. ¡Solo esta vez!', 'アレン坊や！灰のスライムのことは、スライム本人より先に知ってたよ。ポーションをひとつ、店のおごりだ。今回だけね！'),
      IF(fl('ivone_presente', false), [give('pocao_menor', 1), set('ivone_presente')]),
      shopMenu('mercearia_ivone', [
        say('ivone', 'neutral', 'Dizem que o Dario fala com as galinhas. O problema não é esse. O problema é que elas respondem.', 'They say Dario talks to his hens. That is not the problem. The problem is that they answer.', 'Dicono che Dario parli con le galline. Il problema non è quello. Il problema è che rispondono.', 'Dicen que Dario habla con sus gallinas. Ese no es el problema. El problema es que le contestan.', 'ダリオは鶏に話しかけるって噂でね。それは問題じゃない。問題は、鶏が返事することさ。')
      ])
    ], [
      sideQuest({
        id: 'sq_rainha_cogumelo',
        offer: [
          say('ivone', 'sad', 'Querido, preciso de um favor. Meus cogumelos do Bosque Sussurrante estão falando à noite. Sussurrando. Dizem coisas que ninguém deveria saber.', 'Dear, I need a favour. My mushrooms from the Whispering Woods are talking at night. Whispering. Saying things no one should know.', 'Caro, mi serve un favore. I miei funghi del Bosco Sussurrante parlano di notte. Sussurrano. Dicono cose che nessuno dovrebbe sapere.', 'Querido, necesito un favor. Mis setas del Bosque Susurrante hablan de noche. Susurran. Dicen cosas que nadie debería saber.', 'ねえ、頼みがあるの。ささやきの森のキノコが夜になると喋るのよ。ささやくの。誰も知るべきじゃないことをね。'),
          say('ivone', 'neutral', 'E olha que fofoca eu conheço bem. Dizem que é obra de uma Rainha dos Cogumelos, no círculo de fungos a nordeste. Derruba uns cinco súditos e depois ela?', 'And believe me, I know gossip. They say it is the work of a Mushroom Queen in the fungus ring to the northeast. Knock down five of her subjects and then her?', 'E credimi, di pettegolezzi me ne intendo. Dicono che sia opera di una Regina dei Funghi, nel cerchio di funghi a nord-est. Abbatti cinque sudditi e poi lei?', 'Y créeme, de chismes sé mucho. Dicen que es obra de una Reina de las Setas, en el círculo de hongos al noreste. ¿Tumbas a cinco súbditos y luego a ella?', '噂話なら私の専門だけど、あれは北東の菌の輪にいるキノコの女王の仕業だって話よ。家来を五匹倒して、それから女王を、ね？')
        ],
        accept: [say('ivone', 'happy', 'Ah, que menino de ouro! Vou contar para a vila inteira. Brincadeira. Talvez.', 'Oh, what a golden boy! I will tell the whole village. Kidding. Maybe.', 'Oh, che ragazzo d\'oro! Lo dirò a tutto il villaggio. Scherzo. Forse.', '¡Ay, qué muchacho de oro! Se lo contaré a todo el pueblo. Es broma. Quizá.', 'まあ、なんていい子！村中に言いふらすわ。冗談よ。たぶんね。')],
        decline: [say('ivone', 'neutral', 'Tudo bem. Vou dormir com algodão nos ouvidos mais uma semana.', 'All right. I will sleep with cotton in my ears another week.', 'Va bene. Dormirò con il cotone nelle orecchie un\'altra settimana.', 'Está bien. Dormiré con algodón en los oídos otra semana.', 'いいのよ。もう一週間、耳に綿を詰めて寝るわ。')],
        active: [
          IF(fl('rainha_derrotada'), [
            say('ivone', 'surprised', 'Você derrubou a Rainha? Mas os sussurros continuam... Os súditos dela ainda vivem, e onde há súditos, uma rainha volta a brotar. Termine o serviço, querido.', 'You felled the Queen? But the whispers go on... Her subjects still live, and where there are subjects, a queen sprouts again. Finish the job, dear.', 'Hai abbattuto la Regina? Ma i sussurri continuano... I suoi sudditi vivono ancora, e dove ci sono sudditi, una regina rispunta. Finisci il lavoro, caro.', '¿Derribaste a la Reina? Pero los susurros siguen... Sus súbditos aún viven, y donde hay súbditos, una reina vuelve a brotar. Termina el trabajo, querido.', '女王を倒したの？でもささやきは止まないわ……家来が生きてる限り、女王はまた生えてくるの。最後までお願いね。'),
            set('rainha_derrotada', false)
          ], [
            say('ivone', 'neutral', 'O círculo de fungos fica a nordeste do bosque. Ouvi dizer que a Rainha detesta fogo. Ouvi dizer muita coisa, na verdade.', 'The fungus ring is northeast in the woods. I hear the Queen hates fire. I hear a lot of things, to be honest.', 'Il cerchio di funghi è a nord-est del bosco. Ho sentito che la Regina odia il fuoco. Sento un sacco di cose, a dire il vero.', 'El círculo de hongos está al noreste del bosque. Dicen que la Reina odia el fuego. A decir verdad, oigo muchas cosas.', '菌の輪は森の北東よ。女王は火が大嫌いって聞いたわ。正直、いろんなことを聞くのよね。')
          ])
        ],
        doneFirst: [
          say('ivone', 'happy', 'Silêncio! Que delícia de silêncio! Pegue isto: um cetro que um mago esqueceu aqui em troca de fiado. Ele nunca voltou. Fofoca para outro dia.', 'Silence! Delicious silence! Take this: a sceptre a wizard left here on credit. He never came back. Gossip for another day.', 'Silenzio! Delizioso silenzio! Prendi questo: uno scettro che un mago ha lasciato qui a credito. Non è mai tornato. Pettegolezzo per un altro giorno.', '¡Silencio! ¡Qué delicia de silencio! Toma esto: un cetro que un mago dejó aquí fiado. Nunca volvió. Chisme para otro día.', '静か！なんて素敵な静けさ！これを持っていって。魔法使いがツケの形に置いてった杖よ。二度と戻らなかったわ。その噂はまた今度ね。')
        ],
        doneAfter: [
          IF(fl('caelum_revealed'), [
            say('ivone', 'sad', 'Aquele monge gentil que passou pela vila... Eu servi chá para ele. Nunca mais confio em quem não fofoca.', 'That kind monk who came through the village... I served him tea. I will never trust someone who doesn\'t gossip again.', 'Quel monaco gentile passato dal villaggio... Gli ho servito il tè. Non mi fiderò mai più di chi non spettegola.', 'Ese monje amable que pasó por el pueblo... Le serví té. Nunca más confiaré en alguien que no chismorrea.', '村に来たあの優しい修道士……お茶を出したのよ。噂話をしない人は、もう二度と信用しないわ。')
          ], [
            say('ivone', 'neutral', 'Notícia fresca: dizem que tem um monge andando pela Trilha dos Vagalumes, oferecendo chá aos viajantes. Chá de graça! Desconfie de tudo que é de graça.', 'Fresh news: they say a monk is wandering the Firefly Trail, offering tea to travellers. Free tea! Be wary of anything free.', 'Notizia fresca: dicono che un monaco giri per il Sentiero delle Lucciole offrendo tè ai viandanti. Tè gratis! Diffida di tutto ciò che è gratis.', 'Noticia fresca: dicen que un monje anda por el Sendero de las Luciérnagas ofreciendo té a los viajeros. ¡Té gratis! Desconfía de todo lo gratis.', '新しいニュースよ。蛍の小径を修道士が歩いて、旅人にお茶を振る舞ってるんですって。タダのお茶！タダのものは疑いなさい。')
          ])
        ]
      }),
      shopMenu('mercearia_ivone', [
        say('ivone', 'neutral', 'A Tova, aquela grandalhona da ferraria, partiu para o norte faz dois anos. Disse que ia forjar com ferro estelar. Nunca mais mandou carta. Isso não é do feitio dela.', 'Tova, that big girl from the forge, went north two years ago. Said she would forge with star iron. Never wrote again. That is not like her.', 'Tova, quella ragazzona della fucina, è partita per il nord due anni fa. Diceva che avrebbe forgiato col ferro stellare. Non ha più scritto. Non è da lei.', 'Tova, la grandullona de la herrería, se fue al norte hace dos años. Dijo que forjaría con hierro estelar. Nunca más escribió. No es propio de ella.', '鍛冶場のあの大きな娘、トーヴァは二年前に北へ行ったの。星鉄で鍛えるんだって。それきり手紙も来ない。あの子らしくないわ。')
      ])
    ])
  ];

  S.npc_dario = [
    IF(fl('tutorial_battle_done', false), [
      say('dario', 'surprised', 'Aren! Tem uma coisa de cinza no meu cercado! Ali, na portinha! Minhas galinhas estão rezando!', 'Aren! There is an ash thing in my pen! There, by the little gate! My hens are praying!', 'Aren! C\'è una cosa di cenere nel mio recinto! Là, al cancelletto! Le mie galline stanno pregando!', '¡Aren! ¡Hay una cosa de ceniza en mi corral! ¡Allí, en la portezuela! ¡Mis gallinas están rezando!', 'アレン！囲いに灰の何かがいるんだ！あそこ、小さな門のとこ！鶏たちが祈ってる！')
    ], sideQuest({
      id: 'sq_galinhas_dario',
      offer: [
        say('dario', 'sad', 'As galinhas pararam de botar. A Pintada me contou que os limos de orvalho da trilha vêm beber no bebedouro delas toda madrugada.', 'The hens stopped laying. Speckles told me the dew slimes from the trail come to drink from their trough every dawn.', 'Le galline hanno smesso di fare le uova. Pezzata mi ha detto che le melme di rugiada del sentiero vengono a bere al loro abbeveratoio ogni alba.', 'Las gallinas dejaron de poner. Pinta me contó que los limos de rocío del sendero vienen a beber de su bebedero cada madrugada.', '鶏が卵を産まなくなった。ブチが言うには、小径の露スライムが毎朝、水飲み場に来るんだと。'),
        say('dario', 'neutral', 'Sim, ela me contou. Não me olhe assim. Pode espantar uns quatro limos?', 'Yes, she told me. Don\'t look at me like that. Could you chase off four of those slimes?', 'Sì, me l\'ha detto lei. Non guardarmi così. Puoi scacciare quattro di quelle melme?', 'Sí, me lo contó ella. No me mires así. ¿Puedes espantar a cuatro de esos limos?', 'そう、ブチが言ったんだ。そんな顔するなよ。スライムを四匹ほど追い払ってくれないか？')
      ],
      accept: [say('dario', 'happy', 'Elas vão ficar tão felizes! Ouviu, Pintada? Ele aceitou!', 'They will be so happy! Did you hear, Speckles? He said yes!', 'Saranno così felici! Hai sentito, Pezzata? Ha accettato!', '¡Se pondrán tan contentas! ¿Oíste, Pinta? ¡Aceptó!', 'みんな喜ぶぞ！聞いたか、ブチ？引き受けてくれたぞ！')],
      decline: [say('dario', 'sad', 'A Pintada disse que entende. Mas ela está decepcionada.', 'Speckles says she understands. But she is disappointed.', 'Pezzata dice che capisce. Ma è delusa.', 'Pinta dice que lo entiende. Pero está decepcionada.', 'ブチはわかってくれたって。でも、がっかりしてるよ。')],
      active: [say('dario', 'neutral', 'Os limos de orvalho ficam no capim alto da trilha, a leste. Quatro, pelo menos. A Pintada contou.', 'The dew slimes stay in the tall grass on the trail to the east. Four, at least. Speckles counted.', 'Le melme di rugiada stanno nell\'erba alta del sentiero a est. Quattro, almeno. Pezzata le ha contate.', 'Los limos de rocío están en la hierba alta del sendero, al este. Cuatro, como mínimo. Pinta los contó.', '露スライムは東の小径の草むらにいる。少なくとも四匹。ブチが数えた。')],
      doneFirst: [
        say('dario', 'happy', 'Botaram! Seis ovos hoje de manhã! A Pintada mandou dizer que você é o galo mais valente que ela conhece.', 'They laid! Six eggs this morning! Speckles says you are the bravest rooster she knows.', 'Hanno deposto! Sei uova stamattina! Pezzata dice che sei il gallo più coraggioso che conosca.', '¡Pusieron! ¡Seis huevos esta mañana! Pinta dice que eres el gallo más valiente que conoce.', '産んだぞ！今朝は卵が六つだ！ブチが、お前は知ってる中で一番勇敢な雄鶏だってさ。'),
        say('aren', 'smirk', 'Diga a ela que eu agradeço. Eu acho.', 'Tell her thank you. I think.', 'Dille grazie. Credo.', 'Dile que gracias. Creo.', 'ありがとうって伝えて。たぶん。')
      ],
      doneAfter: [say('dario', 'happy', 'A Pintada sonhou com o céu brilhando de novo. Ela nunca erra os sonhos. Só os nomes.', 'Speckles dreamt of the sky shining again. She is never wrong about dreams. Only names.', 'Pezzata ha sognato il cielo che brillava di nuovo. Non sbaglia mai i sogni. Solo i nomi.', 'Pinta soñó con el cielo brillando otra vez. Nunca se equivoca con los sueños. Solo con los nombres.', 'ブチが空がまた輝く夢を見たって。夢は外さないんだ。名前はよく間違えるけど。')]
    }))
  ];

  S.npc_aldea_vila = [
    IF(fl('aurora_rekindled'), [
      say('aldea', 'happy', 'Você viu o céu esta noite? Eu chorei feito criança. Meu marido também, mas ele diz que foi a cebola.', 'Did you see the sky tonight? I cried like a child. My husband too, but he says it was the onions.', 'Hai visto il cielo stanotte? Ho pianto come una bambina. Anche mio marito, ma dice che era la cipolla.', '¿Viste el cielo esta noche? Lloré como una niña. Mi marido también, pero dice que fue la cebolla.', '今夜の空を見た？子どもみたいに泣いちゃった。夫もよ。玉ねぎのせいだって言い張ってるけど。')
    ], [
      IF(fl('alfa_defeated'), [
        say('aldea', 'happy', 'Os lobos sumiram da trilha! Dizem que foi você, Aren. O Tito já contou a história umas quarenta vezes. Cada vez o lobo fica maior.', 'The wolves are gone from the trail! They say it was you, Aren. Tito has told the story forty times. The wolf gets bigger every time.', 'I lupi sono spariti dal sentiero! Dicono che sia stato tu, Aren. Tito ha raccontato la storia quaranta volte. Il lupo diventa più grande ogni volta.', '¡Los lobos desaparecieron del sendero! Dicen que fuiste tú, Aren. Tito ya contó la historia cuarenta veces. El lobo es más grande cada vez.', '小径から狼がいなくなった！アレンのおかげだって。ティトはもう四十回は話してるわ。そのたびに狼が大きくなるの。')
      ], [
        say('aldea', 'sad', 'A aurora está mais fraca a cada noite. Antes ela cantava. Agora só... sussurra.', 'The aurora grows fainter every night. It used to sing. Now it only... whispers.', 'L\'aurora è più debole ogni notte. Prima cantava. Ora... sussurra soltanto.', 'La aurora está más débil cada noche. Antes cantaba. Ahora solo... susurra.', 'オーロラは夜ごとに弱くなってる。昔は歌ってたのに。今は……ささやくだけ。')
      ])
    ])
  ];

  S.npc_aldeao_vila = [
    IF(fl('griffin_obtained'), [
      say('aldeao', 'surprised', 'Aquilo no céu era um grifo? Com você em cima? Minha mãe dizia que eu ia ver de tudo antes de morrer. Ela tinha razão.', 'Was that a griffin in the sky? With you on it? My mother said I would see everything before I died. She was right.', 'Quello nel cielo era un grifone? Con te sopra? Mia madre diceva che avrei visto di tutto prima di morire. Aveva ragione.', '¿Eso en el cielo era un grifo? ¿Contigo encima? Mi madre decía que lo vería todo antes de morir. Tenía razón.', 'あの空のはグリフォンか？お前が乗ってた？死ぬまでに何でも見られるってお袋が言ってたが、本当だったな。')
    ], [
      say('aldeao', 'neutral', 'A pedra-guia da praça brilhava antigamente. Dizem que só desperta para quem chega voando. Coisa de lenda.', 'The waystone in the square used to glow. They say it only wakes for those who arrive on wings. Legend stuff.', 'La pietra guida della piazza un tempo brillava. Dicono che si risvegli solo per chi arriva in volo. Roba da leggende.', 'La piedra guía de la plaza antes brillaba. Dicen que solo despierta para quien llega volando. Cosas de leyenda.', '広場の導きの石は昔は光ってたんだ。翼で来る者にしか目覚めないらしい。伝説の話さ。')
    ])
  ];

  S.npc_menina_vila = [
    IF(fl('aurora_rekindled'), [
      say('aldea', 'happy', 'Meu pai sumiu na Noite Cinzenta. Mas ontem a aurora cantou o nome dele. Eu ouvi! Agora sei que ele está em paz.', 'My father vanished on the Grey Night. But yesterday the aurora sang his name. I heard it! Now I know he is at peace.', 'Mio padre è scomparso nella Notte Grigia. Ma ieri l\'aurora ha cantato il suo nome. L\'ho sentito! Ora so che è in pace.', 'Mi padre desapareció en la Noche Gris. Pero ayer la aurora cantó su nombre. ¡Lo oí! Ahora sé que está en paz.', 'お父さんは灰色の夜にいなくなったの。でも昨日、オーロラがお父さんの名前を歌ったの。聞こえたよ！もう安らかなんだってわかった。')
    ], [
      say('aldea', 'sad', 'Você também perdeu alguém naquela noite, né? Eu vejo você olhando para a pedra do cemitério. Eu também olho.', 'You lost someone that night too, didn\'t you? I see you looking at the stone in the graveyard. I look too.', 'Anche tu hai perso qualcuno quella notte, vero? Ti vedo guardare la pietra del cimitero. Anch\'io la guardo.', 'Tú también perdiste a alguien esa noche, ¿verdad? Te veo mirando la piedra del cementerio. Yo también la miro.', 'あなたもあの夜に誰かをなくしたんでしょ？墓地の石を見てるの、知ってる。わたしも見てるから。'),
      say('aren', 'sad', 'Minha irmã. ...Quer olhar junto, qualquer dia? Dizem que dói menos.', 'My sister. ...Want to look together some day? They say it hurts less.', 'Mia sorella. ...Vuoi guardarla insieme, un giorno? Dicono che faccia meno male.', 'Mi hermana. ...¿Quieres mirarla juntos algún día? Dicen que duele menos.', '姉さんだよ。……いつか一緒に見ようか。そのほうが痛くないって言うし。')
    ])
  ];

  S.ev_memorial_lyra = [
    nar('Uma pedra lisa, cheia de nomes gravados à mão. Entre eles, em letras pequenas e cuidadosas: "Lyra Valcor — guardiã da aurora, irmã, canção."',
      'A smooth stone covered in hand-carved names. Among them, in small careful letters: "Lyra Valcor — aurora guardian, sister, song."',
      'Una pietra liscia piena di nomi incisi a mano. Tra questi, in lettere piccole e accurate: "Lyra Valcor — custode dell\'aurora, sorella, canzone."',
      'Una piedra lisa llena de nombres grabados a mano. Entre ellos, en letras pequeñas y cuidadosas: "Lyra Valcor — guardiana de la aurora, hermana, canción."',
      '手彫りの名前で埋め尽くされた滑らかな石。その中に、小さく丁寧な文字で。「リラ・ヴァルコア――オーロラの守り手、姉、歌」'),
    IF(fl('lyra_freed'), [
      say('aren', 'happy', 'Vou pedir ao Oswin para raspar esse nome daqui. Ela odiaria ser lembrada numa pedra. Ela prefere ser lembrada gritando comigo.', 'I will ask Oswin to scrape this name off. She would hate being remembered on a stone. She prefers being remembered yelling at me.', 'Chiederò a Oswin di raschiare via questo nome. Odierebbe essere ricordata su una pietra. Preferisce essere ricordata mentre mi sgrida.', 'Le pediré a Oswin que raspe este nombre. Odiaría ser recordada en una piedra. Prefiere ser recordada gritándome.', 'オズウィンに頼んでこの名前を削ってもらおう。石に刻まれて偲ばれるなんて、姉さんは嫌がる。僕を叱ってる姿で覚えられたいはずだ。')
    ], [
      IF(fl('fragmento_visto'), [
        say('aren', 'determined', 'Eu ouvi sua voz no cristal, Lyra. Você não pertence a esta pedra. Espere só mais um pouco.', 'I heard your voice in the crystal, Lyra. You don\'t belong on this stone. Just wait a little longer.', 'Ho sentito la tua voce nel cristallo, Lyra. Non appartieni a questa pietra. Aspetta solo un altro po\'.', 'Oí tu voz en el cristal, Lyra. No perteneces a esta piedra. Espera solo un poco más.', '水晶の中で声を聞いたよ、リラ。姉さんはこの石の中にいるべき人じゃない。もう少しだけ待ってて。')
      ], [
        say('aren', 'sad', 'Fui eu que pedi para gravarem "canção". Ninguém mais lembrava que ela cantava. ...Desculpa, Lyra. Eu devia ter saído de baixo daquela escada.', 'I was the one who asked them to carve "song". No one else remembered she sang. ...I\'m sorry, Lyra. I should have come out from under those stairs.', 'Sono stato io a chiedere di incidere "canzone". Nessun altro ricordava che cantava. ...Scusa, Lyra. Avrei dovuto uscire da sotto quelle scale.', 'Fui yo quien pidió que grabaran "canción". Nadie más recordaba que cantaba. ...Perdona, Lyra. Debí salir de debajo de esa escalera.', '「歌」と彫ってもらったのは僕だ。姉さんが歌ってたことを、誰も覚えてなかったから。……ごめん、リラ。あの階段の下から出るべきだった。')
      ])
    ])
  ];

  S.npc_caelum_vila = [
    say('caelum', 'neutral', 'Aren. Que bom encontrá-lo em casa. Vim rezar pelos nomes desta pedra.', 'Aren. How good to find you home. I came to pray for the names on this stone.', 'Aren. Che bello trovarti a casa. Sono venuto a pregare per i nomi su questa pietra.', 'Aren. Qué bueno encontrarte en casa. Vine a rezar por los nombres de esta piedra.', 'アレン。故郷で会えてうれしいよ。この石に刻まれた名のために祈りに来たんだ。'),
    say('aren', 'surprised', 'Irmão Caelum? O senhor conheceu alguém daqui?', 'Brother Caelum? Did you know someone from here?', 'Fratello Caelum? Conoscevi qualcuno di qui?', '¿Hermano Caelum? ¿Conoció a alguien de aquí?', 'カエルム修道士？ここに知り合いでも？'),
    say('caelum', 'sad', 'De certo modo, conheci todos. Cada nome desta pedra pesa nas minhas orações mais do que deveria.', 'In a way, I knew all of them. Every name on this stone weighs on my prayers more than it should.', 'In un certo senso, li conoscevo tutti. Ogni nome su questa pietra pesa nelle mie preghiere più del dovuto.', 'En cierto modo, los conocí a todos. Cada nombre de esta piedra pesa en mis oraciones más de lo que debería.', 'ある意味では、全員を知っている。この石の名は、どれも私の祈りに必要以上の重さでのしかかる。'),
    nar('O monge cantarola baixinho uma melodia antiga, quase sem perceber.', 'The monk hums an old melody under his breath, almost without noticing.', 'Il monaco canticchia sottovoce una vecchia melodia, quasi senza accorgersene.', 'El monje tararea en voz baja una vieja melodía, casi sin darse cuenta.', '修道士は気づかぬうちに、古い旋律を小さく口ずさんでいる。'),
    say('aren', 'surprised', 'Essa música... A Lyra cantava essa música para mim!', 'That song... Lyra used to sing that song to me!', 'Quella canzone... Lyra me la cantava!', 'Esa canción... ¡Lyra me cantaba esa canción!', 'その歌……リラがよく歌ってくれた歌だ！'),
    say('caelum', 'smirk', 'É uma canção antiga das guardiãs. Muitas a cantavam. Talvez eu a tenha ouvido de alguém parecido com ela.', 'It is an old guardians\' song. Many of them sang it. Perhaps I heard it from someone much like her.', 'È un\'antica canzone delle custodi. Molte la cantavano. Forse l\'ho sentita da qualcuna simile a lei.', 'Es una vieja canción de las guardianas. Muchas la cantaban. Quizá la oí de alguien parecida a ella.', '守り手たちの古い歌だよ。多くの者が歌っていた。彼女によく似た誰かから聞いたのかもしれないね。'),
    say('caelum', 'neutral', 'Um conselho para o norte: há um capitão que vende ordem em troca de medo. Pessoas cansadas compram qualquer coisa que prometa descanso. Não se deixe comprar.', 'A word of advice for the north: there is a captain who sells order in exchange for fear. Weary people will buy anything that promises rest. Do not let yourself be bought.', 'Un consiglio per il nord: c\'è un capitano che vende ordine in cambio di paura. La gente stanca compra qualsiasi cosa prometta riposo. Non lasciarti comprare.', 'Un consejo para el norte: hay un capitán que vende orden a cambio de miedo. La gente cansada compra cualquier cosa que prometa descanso. No te dejes comprar.', '北へ行くなら忠告をひとつ。恐怖と引き換えに秩序を売る隊長がいる。疲れた人々は、安らぎを約束するものなら何でも買う。買われてはいけないよ。'),
    IF(fl('caelum_vila_presente', false), [
      say('caelum', 'happy', 'Tome esta pena de fênix. Para o dia em que alguém que você ama cair. Esse dia sempre chega.', 'Take this phoenix feather. For the day someone you love falls. That day always comes.', 'Prendi questa piuma di fenice. Per il giorno in cui cadrà qualcuno che ami. Quel giorno arriva sempre.', 'Toma esta pluma de fénix. Para el día en que caiga alguien a quien amas. Ese día siempre llega.', 'この不死鳥の羽を。愛する誰かが倒れる日のために。その日は必ず来るからね。'),
      give('pena_fenix', 1),
      set('caelum_vila_presente')
    ])
  ];

  S.npc_lyra_vila = [
    say('lyra', 'happy', 'Estou raspando meu nome da pedra. É estranho ler seu próprio epitáfio. "Canção"... foi você, não foi?', 'I am scraping my name off the stone. It is strange to read your own epitaph. "Song"... that was you, wasn\'t it?', 'Sto raschiando il mio nome dalla pietra. È strano leggere il proprio epitaffio. "Canzone"... sei stato tu, vero?', 'Estoy raspando mi nombre de la piedra. Es raro leer tu propio epitafio. "Canción"... fuiste tú, ¿verdad?', '石から自分の名前を削ってるの。自分の墓碑銘を読むなんて変な気分。「歌」って……あなたでしょ？'),
    say('aren', 'happy', 'Ninguém mais lembrava.', 'No one else remembered.', 'Nessun altro se lo ricordava.', 'Nadie más se acordaba.', '他に誰も覚えてなかったから。'),
    say('lyra', 'happy', 'Eu sabia que você ia lembrar. Você sempre foi o único que ficava acordado até o fim da música.', 'I knew you would remember. You were always the only one who stayed awake until the end of the song.', 'Sapevo che te lo saresti ricordato. Eri sempre l\'unico che restava sveglio fino alla fine della canzone.', 'Sabía que te acordarías. Siempre fuiste el único que se quedaba despierto hasta el final de la canción.', '覚えててくれると思ってた。歌の最後まで起きてたのは、いつもあなただけだったもの。')
  ];

  S.npc_lyra_casa = [
    say('lyra', 'happy', 'A vó não me deixa lavar a louça. Diz que tenho cinco anos de descanso para cobrar. Eu digo que dormi cinco anos. Ela finge não ouvir.', 'Grandma won\'t let me wash the dishes. She says I have five years of rest to catch up on. I tell her I slept for five years. She pretends not to hear.', 'La nonna non mi lascia lavare i piatti. Dice che ho cinque anni di riposo da recuperare. Le dico che ho dormito cinque anni. Fa finta di non sentire.', 'La abuela no me deja fregar los platos. Dice que tengo cinco años de descanso pendientes. Le digo que dormí cinco años. Finge no oír.', 'ばあちゃんがお皿を洗わせてくれないの。五年分休まなきゃって。五年も寝てたって言っても、聞こえないふりするのよ。'),
    say('lyra', 'sad', 'Aren... obrigada por ter saído de baixo da escada. Mesmo que tenha demorado cinco anos.', 'Aren... thank you for coming out from under the stairs. Even if it took five years.', 'Aren... grazie per essere uscito da sotto le scale. Anche se ci hai messo cinque anni.', 'Aren... gracias por salir de debajo de la escalera. Aunque tardaras cinco años.', 'アレン……階段の下から出てきてくれてありがとう。五年かかったとしてもね。'),
    say('aren', 'happy', 'Você mandou eu não sair, aconteça o que acontecer. Foi a primeira vez que te desobedeci.', 'You told me not to come out, no matter what. It was the first time I ever disobeyed you.', 'Mi avevi detto di non uscire, qualunque cosa accadesse. È stata la prima volta che ti ho disobbedito.', 'Me dijiste que no saliera, pasara lo que pasara. Fue la primera vez que te desobedecí.', '何があっても出てくるなって言われたよね。姉さんに逆らったのは、あれが初めてだ。'),
    say('lyra', 'happy', 'E a melhor.', 'And the best.', 'E la migliore.', 'Y la mejor.', 'そして最高の反抗ね。')
  ];

  S.npc_tova_forja = [
    say('tova', 'happy', 'HAHA! Voltei para a forja e o velho Oswin chorou! Ele diz que foi fagulha no olho. Nos dois olhos. Por meia hora.', 'HAHA! I came back to the forge and old Oswin cried! He says it was a spark in his eye. Both eyes. For half an hour.', 'AHAH! Sono tornata alla fucina e il vecchio Oswin ha pianto! Dice che era una scintilla nell\'occhio. In entrambi gli occhi. Per mezz\'ora.', '¡JAJA! ¡Volví a la forja y el viejo Oswin lloró! Dice que fue una chispa en el ojo. En los dos ojos. Durante media hora.', 'ハハッ！鍛冶場に戻ったら、オズウィンのじいさんが泣いたんだ！火花が目に入ったんだとさ。両目に。三十分も。'),
    say('tova', 'smirk', 'Agora, campeão da aurora, quero revanche. Pregos. Cem. Quem entortar menos ganha. Prepare-se para perder de novo!', 'Now, champion of the aurora, I want a rematch. Nails. A hundred. Fewest bent ones wins. Get ready to lose again!', 'Ora, campione dell\'aurora, voglio la rivincita. Chiodi. Cento. Chi ne storta di meno vince. Preparati a perdere di nuovo!', 'Ahora, campeón de la aurora, quiero la revancha. Clavos. Cien. Gana quien tuerza menos. ¡Prepárate para perder otra vez!', 'さて、オーロラの英雄さん、リベンジだ。釘を百本。曲げた数が少ないほうの勝ち。また負ける覚悟しな！')
  ];

  S.ev_trilha_chegada = [
    nar('Pela primeira vez em cinco anos, Aren cruza a cerca da vila. O capim alto ondula, e os primeiros vagalumes acendem como pequenas auroras.',
      'For the first time in five years, Aren crosses the village fence. The tall grass ripples, and the first fireflies light up like tiny auroras.',
      'Per la prima volta in cinque anni, Aren oltrepassa il recinto del villaggio. L\'erba alta ondeggia e le prime lucciole si accendono come piccole aurore.',
      'Por primera vez en cinco años, Aren cruza la cerca del pueblo. La hierba alta ondula y las primeras luciérnagas se encienden como pequeñas auroras.',
      '五年ぶりに、アレンは村の柵を越えた。背の高い草が波打ち、最初の蛍が小さなオーロラのように灯りはじめる。'),
    say('aren', 'sad', 'É só uma trilha. A Lyra corria por aqui todo dia. Eu consigo.', 'It is just a trail. Lyra ran along here every day. I can do this.', 'È solo un sentiero. Lyra correva qui ogni giorno. Posso farcela.', 'Es solo un sendero. Lyra corría por aquí todos los días. Puedo hacerlo.', 'ただの小径だ。リラは毎日ここを走ってた。僕にもできる。'),
    say('aren', 'neutral', 'Tem fumaça subindo a leste, perto do rio. Uma fogueira de acampamento? Alguém pode saber o que está acontecendo com os lobos.', 'There is smoke rising to the east, near the river. A campfire? Someone there might know what is going on with the wolves.', 'C\'è del fumo che sale a est, vicino al fiume. Un fuoco da campo? Qualcuno potrebbe sapere cosa succede con i lupi.', 'Hay humo subiendo al este, cerca del río. ¿Una fogata? Alguien podría saber qué pasa con los lobos.', '東の川のそばに煙が上がってる。焚き火かな？狼のことを知ってる人がいるかもしれない。')
  ];

  const CAELUM_MEET = [
    { emote: { npc: 'hero', icon: '!' } },
    nar('O capim se agita. Dois lobinhos cinzentos saltam rosnando, os olhos cobertos de cinza.', 'The grass stirs. Two grey wolf pups leap out snarling, their eyes clouded with ash.', 'L\'erba si agita. Due lupacchiotti grigi balzano fuori ringhiando, gli occhi velati di cenere.', 'La hierba se agita. Dos lobeznos grises saltan gruñendo, con los ojos cubiertos de ceniza.', '草がざわめく。目を灰に曇らせた灰色の子狼が二匹、うなりながら飛び出してきた。'),
    {
      battle: { enemies: ['lobinho_cinza', 'lobinho_cinza'], bg: 'field', canFlee: false },
      win: [say('aren', 'hurt', 'Ah... Eles me morderam o braço. Mas eu... não corri.', 'Ah... They bit my arm. But I... didn\'t run.', 'Ah... Mi hanno morso il braccio. Ma io... non sono scappato.', 'Ah... Me mordieron el brazo. Pero yo... no corrí.', 'うっ……腕を噛まれた。でも……逃げなかった。')],
      lose: [{ heal: true }, say('aren', 'hurt', 'Eu travei... de novo. Igual daquela vez...', 'I froze... again. Just like that time...', 'Mi sono bloccato... di nuovo. Proprio come quella volta...', 'Me quedé paralizado... otra vez. Igual que aquella vez...', 'また……動けなかった。あの時と同じだ……')]
    },
    say('caelum', 'neutral', 'Calma, calma. Os lobinhos já se foram. Deixe-me ver esse braço, rapaz.', 'Easy, easy. The pups are gone. Let me see that arm, young man.', 'Calma, calma. I lupacchiotti se ne sono andati. Fammi vedere quel braccio, ragazzo.', 'Tranquilo, tranquilo. Los lobeznos ya se fueron. Déjame ver ese brazo, muchacho.', '落ち着いて。子狼たちはもう行ったよ。その腕を見せてごらん。'),
    { heal: true },
    { sfx: 'heal' },
    say('aren', 'surprised', 'A dor sumiu... Quem é o senhor?', 'The pain is gone... Who are you?', 'Il dolore è sparito... Chi sei?', 'El dolor desapareció... ¿Quién es usted?', '痛みが消えた……あなたは？'),
    say('caelum', 'happy', 'Irmão Caelum. Um monge que anda demais e reza de menos. E você deve ser Aren Valcor.', 'Brother Caelum. A monk who walks too much and prays too little. And you must be Aren Valcor.', 'Fratello Caelum. Un monaco che cammina troppo e prega troppo poco. E tu devi essere Aren Valcor.', 'Hermano Caelum. Un monje que camina demasiado y reza muy poco. Y tú debes de ser Aren Valcor.', 'カエルム修道士だ。歩きすぎて、祈りが足りない修道士さ。君はアレン・ヴァルコアだね。'),
    say('aren', 'surprised', 'Como sabe meu nome?', 'How do you know my name?', 'Come sai il mio nome?', '¿Cómo sabe mi nombre?', 'どうして僕の名前を？'),
    say('caelum', 'smirk', 'Está bordado na sua mochila. Sua avó tem uma letra muito bonita.', 'It is embroidered on your pack. Your grandmother has very lovely handwriting.', 'È ricamato sul tuo zaino. Tua nonna ha una calligrafia molto bella.', 'Está bordado en tu mochila. Tu abuela tiene una letra muy bonita.', '背負い袋に刺繍してある。おばあさんは字がとてもきれいだね。'),
    say('aren', 'sad', 'Eu travei quando eles pularam. Como na Noite Cinzenta. Eu sempre travo. Que tipo de pessoa sai para salvar o mundo e treme diante de dois filhotes?', 'I froze when they jumped. Like on the Grey Night. I always freeze. What kind of person sets out to save the world and shakes in front of two pups?', 'Mi sono bloccato quando sono saltati. Come nella Notte Grigia. Mi blocco sempre. Che razza di persona parte per salvare il mondo e trema davanti a due cuccioli?', 'Me paralicé cuando saltaron. Como en la Noche Gris. Siempre me paralizo. ¿Qué clase de persona sale a salvar el mundo y tiembla ante dos cachorros?', '飛びかかられて固まった。灰色の夜みたいに。いつもそうなんだ。世界を救いに出て、子狼二匹に震えるなんて、どんな奴なんだよ。'),
    say('caelum', 'neutral', 'O tipo que ainda assim ficou. O medo não é o contrário da coragem, Aren. É a matéria-prima dela. Ninguém forja uma lâmina sem fogo.', 'The kind who stayed anyway. Fear is not the opposite of courage, Aren. It is its raw material. No one forges a blade without fire.', 'Il tipo che è rimasto comunque. La paura non è il contrario del coraggio, Aren. Ne è la materia prima. Nessuno forgia una lama senza fuoco.', 'El tipo que aun así se quedó. El miedo no es lo contrario del valor, Aren. Es su materia prima. Nadie forja una hoja sin fuego.', 'それでも逃げなかった人だよ。恐怖は勇気の反対じゃない、アレン。勇気の原料なんだ。火なしで刃を打てる者はいない。'),
    say('caelum', 'sad', 'Às vezes me pergunto se o céu não está cansado de brilhar. Toda luz custa alguma coisa a alguém. Mas essa é uma conversa para outra fogueira.', 'Sometimes I wonder whether the sky is tired of shining. Every light costs someone something. But that is a talk for another campfire.', 'A volte mi chiedo se il cielo non sia stanco di brillare. Ogni luce costa qualcosa a qualcuno. Ma è un discorso per un altro fuoco.', 'A veces me pregunto si el cielo no estará cansado de brillar. Toda luz le cuesta algo a alguien. Pero esa es una charla para otra fogata.', '空は輝くことに疲れていないだろうか、と思うことがある。どんな光も、誰かが何かを払っている。だがそれは、また別の焚き火で話そう。'),
    say('caelum', 'happy', 'Tome. Chá de vigor, minha única especialidade. E escute: ao norte, no Bosque Sussurrante, há um homem que deixou de ser soldado. Ele vai precisar de você. E você, dele.', 'Here. Vigour tea, my one speciality. And listen: north, in the Whispering Woods, there is a man who stopped being a soldier. He will need you. And you will need him.', 'Tieni. Tè di vigore, la mia unica specialità. E ascolta: a nord, nel Bosco Sussurrante, c\'è un uomo che ha smesso di essere un soldato. Avrà bisogno di te. E tu di lui.', 'Toma. Té de vigor, mi única especialidad. Y escucha: al norte, en el Bosque Susurrante, hay un hombre que dejó de ser soldado. Te necesitará. Y tú a él.', 'ほら、気力の茶だ。私の唯一の得意料理さ。それと、北のささやきの森に、兵士をやめた男がいる。彼は君を必要とするだろう。君も彼をね。'),
    give('cha_vigor', 3),
    { questNotify: { type: 'talk', npc: 'caelum' } },
    set('caelum_conheceu'),
    { journal: 'j_conselho_monge' }
  ];

  S.ev_caelum_encontro = CAELUM_MEET;

  S.npc_caelum_trilha = [
    IF(fl('caelum_conheceu', false), CAELUM_MEET, [
      IF(fl('brann_joined'), [
        say('caelum', 'happy', 'Vejo que encontrou companhia. Ótimo. Ninguém deveria carregar a noite sozinho. Nem mesmo quem a escolheu.', 'I see you found company. Good. No one should carry the night alone. Not even the one who chose it.', 'Vedo che hai trovato compagnia. Bene. Nessuno dovrebbe portare la notte da solo. Nemmeno chi l\'ha scelta.', 'Veo que encontraste compañía. Bien. Nadie debería cargar la noche solo. Ni siquiera quien la eligió.', '仲間ができたようだね。よかった。誰も夜をひとりで背負うべきじゃない。それを選んだ者でさえも。'),
        say('brann', 'neutral', 'Hm. Monge simpático demais. A Faísca rosnou para ele.', 'Hm. Monk\'s too friendly. Faísca growled at him.', 'Hm. Monaco troppo simpatico. Faísca gli ha ringhiato.', 'Hm. Monje demasiado simpático. Faísca le gruñó.', 'ふん。愛想のよすぎる坊さんだ。ファイスカが唸ってたぞ。')
      ], [
        say('caelum', 'neutral', 'O bosque fica ao norte, depois do capim alto. Siga as pegadas, não os sussurros.', 'The woods are to the north, past the tall grass. Follow the tracks, not the whispers.', 'Il bosco è a nord, oltre l\'erba alta. Segui le impronte, non i sussurri.', 'El bosque está al norte, pasando la hierba alta. Sigue las huellas, no los susurros.', '森は北、草むらの先だ。ささやきではなく、足跡を追いなさい。')
      ])
    ])
  ];

  S.ev_trilha_norte_bloqueio = [
    say('aren', 'sad', 'O Bosque Sussurrante... Daqui dá para ouvir as árvores. Ainda não estou pronto para entrar sozinho.', 'The Whispering Woods... You can hear the trees from here. I am not ready to go in alone yet.', 'Il Bosco Sussurrante... Da qui si sentono gli alberi. Non sono ancora pronto a entrare da solo.', 'El Bosque Susurrante... Desde aquí se oyen los árboles. Todavía no estoy listo para entrar solo.', 'ささやきの森……ここからでも木々の声が聞こえる。まだひとりで入る勇気はない。'),
    say('aren', 'neutral', 'Aquela fumaça a leste, perto do rio... Melhor ver quem acampou ali primeiro.', 'That smoke to the east, by the river... Better see who is camping there first.', 'Quel fumo a est, vicino al fiume... Meglio vedere prima chi è accampato lì.', 'Ese humo al este, junto al río... Mejor ver primero quién acampa allí.', '東の川辺の煙……先にあそこで野営してるのが誰か見てこよう。')
  ];

  S.npc_guarda_trilha = [
    say('guarda', 'angry', 'Alto. Por ordem do Capitão Varrick, a estrada para Porto Lumen está fechada até os lobos do bosque serem contidos.', 'Halt. By order of Captain Varrick, the road to Port Lumen is closed until the wolves in the woods are dealt with.', 'Alt. Per ordine del Capitano Varrick, la strada per Porto Lumen è chiusa finché i lupi del bosco non saranno fermati.', 'Alto. Por orden del Capitán Varrick, el camino a Puerto Lumen está cerrado hasta que se contenga a los lobos del bosque.', '止まれ。ヴァリック隊長の命により、森の狼が片付くまでルーメン港への道は封鎖だ。'),
    say('guarda', 'smirk', 'E não, um ferreirinho de vila não vai resolver. O covil fica ao norte, se quiser virar comida de lobo.', 'And no, a village blacksmith boy won\'t fix it. The den is to the north, if you fancy becoming wolf food.', 'E no, un fabbretto di paese non risolverà niente. La tana è a nord, se vuoi diventare cibo per lupi.', 'Y no, un herrerito de pueblo no lo va a arreglar. La guarida está al norte, si quieres ser comida de lobo.', 'それと、村の鍛冶小僧にどうにかできる話じゃない。狼の餌になりたきゃ、巣は北だ。')
  ];

  S.ev_trilha_bloqueio = [
    say('guarda', 'angry', 'Já disse: estrada fechada até os lobos sumirem. Volte para a vila, garoto.', 'I told you: road closed until the wolves are gone. Back to your village, boy.', 'Te l\'ho detto: strada chiusa finché i lupi non spariscono. Torna al villaggio, ragazzo.', 'Ya te lo dije: camino cerrado hasta que los lobos desaparezcan. Vuelve a tu pueblo, chico.', '言っただろう。狼がいなくなるまで道は閉鎖だ。村へ帰れ、小僧。')
  ];

  S.npc_viajante = [
    IF(fl('alfa_defeated'), [
      say('aldeao', 'happy', 'A estrada abriu! Vou a Porto Lumen vender meus queijos. Cuidado com o Pino, do Empório: ele vende até a sombra de quem entra.', 'The road is open! I am off to Port Lumen to sell my cheeses. Watch out for Pino at the Emporium: he would sell the shadow of whoever walks in.', 'La strada è aperta! Vado a Porto Lumen a vendere i miei formaggi. Attento a Pino dell\'Emporio: venderebbe anche l\'ombra di chi entra.', '¡El camino se abrió! Voy a Puerto Lumen a vender mis quesos. Cuidado con Pino, el del Emporio: vende hasta la sombra de quien entra.', '道が開いた！ルーメン港へチーズを売りに行くよ。雑貨店のピーノには気をつけな。入った客の影まで売りつけるからな。')
    ], [
      say('aldeao', 'neutral', 'Estou preso aqui há uma semana. Os guardas de Varrick fecharam a estrada e ficam só olhando. Pagam a eles para proteger ou para assistir?', 'I have been stuck here a week. Varrick\'s guards closed the road and just stand there watching. Are they paid to protect or to spectate?', 'Sono bloccato qui da una settimana. Le guardie di Varrick hanno chiuso la strada e restano a guardare. Le pagano per proteggere o per assistere?', 'Llevo una semana atrapado aquí. Los guardias de Varrick cerraron el camino y solo miran. ¿Les pagan para proteger o para observar?', 'もう一週間ここで足止めだ。ヴァリックの兵は道を閉じて眺めてるだけ。守るために雇われてるのか、見物のためか？')
    ])
  ];

  S.ev_flores = [
    IF([qs('sq_flores_edda', 'active'), fl('flores_vagalume', false)], [
      nar('Entre as pedras, pequenas flores brilham com uma luz suave e dourada, como vagalumes que criaram raízes.', 'Among the stones, small flowers glow with a soft golden light, like fireflies that grew roots.', 'Tra le pietre, piccoli fiori brillano di una luce dorata e soffusa, come lucciole che hanno messo radici.', 'Entre las piedras, pequeñas flores brillan con una suave luz dorada, como luciérnagas que echaron raíces.', '石の間で、小さな花がやわらかな金色に光っている。根を張った蛍のようだ。'),
      say('aren', 'happy', 'As flores de vagalume. A Lyra escolhia sempre as que brilhavam mais. Essas aqui vão fazer a vó sorrir.', 'The firefly flowers. Lyra always picked the brightest ones. These will make Grandma smile.', 'I fiori di lucciola. Lyra sceglieva sempre quelli più luminosi. Questi faranno sorridere la nonna.', 'Las flores de luciérnaga. Lyra siempre elegía las que más brillaban. Estas harán sonreír a la abuela.', '蛍花だ。リラはいつも一番明るいのを選んでた。これならばあちゃんも笑顔になる。'),
      set('flores_vagalume')
    ], [
      nar('Flores de vagalume balançam ao vento, cintilando suavemente.', 'Firefly flowers sway in the wind, softly twinkling.', 'I fiori di lucciola ondeggiano al vento, scintillando dolcemente.', 'Las flores de luciérnaga se mecen al viento, titilando suavemente.', '蛍花が風に揺れ、やさしくきらめいている。')
    ])
  ];

  S.ev_bosque_chegada = [
    nar('As árvores se fecham sobre a trilha. O vento passa entre as folhas... e as folhas respondem.', 'The trees close over the path. The wind passes through the leaves... and the leaves answer.', 'Gli alberi si chiudono sopra il sentiero. Il vento passa tra le foglie... e le foglie rispondono.', 'Los árboles se cierran sobre el sendero. El viento pasa entre las hojas... y las hojas responden.', '木々が道を覆い隠す。風が葉の間を抜けると……葉が答えた。'),
    say('eco', 'neutral', '...Aren... volte para baixo da escada... lá é seguro... lá ninguém precisa de você...', '...Aren... go back under the stairs... it is safe there... no one needs you there...', '...Aren... torna sotto le scale... lì sei al sicuro... lì nessuno ha bisogno di te...', '...Aren... vuelve bajo la escalera... allí estás a salvo... allí nadie te necesita...', '……アレン……階段の下へお戻り……あそこは安全……あそこなら誰にも必要とされない……'),
    say('aren', 'hurt', 'Essa voz... sabe exatamente onde dói.', 'That voice... knows exactly where it hurts.', 'Quella voce... sa esattamente dove fa male.', 'Esa voz... sabe exactamente dónde duele.', 'この声……どこが痛いか、正確に知ってる。'),
    say('aren', 'determined', '"Se as árvores sussurrarem seu nome, não responda." ...Tudo bem. Não vou responder. Mas também não vou voltar.', '"If the trees whisper your name, do not answer." ...Fine. I won\'t answer. But I won\'t go back either.', '"Se gli alberi sussurrano il tuo nome, non rispondere." ...Va bene. Non risponderò. Ma non tornerò indietro.', '"Si los árboles susurran tu nombre, no respondas." ...Bien. No responderé. Pero tampoco volveré.', '「木々に名を囁かれても、答えるな」……わかった。答えない。でも、戻りもしない。')
  ];

  S.ev_brann = [
    nar('Um homem baixo e largo como uma porta está de pé diante de uma raposa ferida, de três patas. Dois lobos cinzentos o cercam.', 'A short man, broad as a door, stands over a wounded three-legged fox. Two grey wolves circle him.', 'Un uomo basso e largo come una porta sta davanti a una volpe ferita con tre zampe. Due lupi grigi lo circondano.', 'Un hombre bajo y ancho como una puerta está de pie ante una zorra herida de tres patas. Dos lobos grises lo rodean.', '扉のように幅広い小柄な男が、傷ついた三本脚の狐をかばって立っている。灰色の狼が二頭、彼の周りを回っている。'),
    say('brann', 'angry', 'Para trás, garoto! Esses sacos de pulga querem a raposa, e só levam se passarem por cima de mim. E eu sou largo.', 'Stand back, boy! These flea sacks want the fox, and they only get her over my body. And I\'m wide.', 'Indietro, ragazzo! Questi sacchi di pulci vogliono la volpe, e la prenderanno solo passando sopra di me. E io sono largo.', '¡Atrás, chico! Estos sacos de pulgas quieren a la zorra, y solo se la llevan pasando por encima de mí. Y soy ancho.', '下がってろ、小僧！このノミ袋どもは狐を狙ってる。俺を越えなきゃ渡さねえ。俺は幅があるぞ。'),
    say('aren', 'hurt', 'Eu... eu podia voltar. Ninguém ia saber.', 'I... I could go back. No one would know.', 'Io... potrei tornare indietro. Nessuno lo saprebbe.', 'Yo... podría volver. Nadie lo sabría.', '僕は……引き返せる。誰にもわからない。'),
    say('aren', 'determined', 'Eu ia saber. ...Eu vou ajudar!', 'I would know. ...I\'m going to help!', 'Lo saprei io. ...Ti aiuto!', 'Yo lo sabría. ...¡Voy a ayudar!', '僕がわかる。……手伝います！'),
    say('brann', 'surprised', 'Hm. Joelhos tremendo, mas os pés vieram para a frente. Serve. Fica do meu lado, garoto.', 'Hm. Knees shaking, but the feet came forward. That\'ll do. Stand by me, boy.', 'Hm. Ginocchia tremanti, ma i piedi sono venuti avanti. Basta così. Stammi accanto, ragazzo.', 'Hm. Rodillas temblando, pero los pies vinieron hacia delante. Sirve. Quédate a mi lado, chico.', 'ふん。膝は震えてるが、足は前に出た。それで十分だ。俺の隣にいろ、小僧。'),
    { join: 'brann' },
    { tutorial: 'party' },
    {
      battle: { enemies: ['lobo_cinzento', 'lobo_cinzento'], bg: 'forest', canFlee: false },
      win: [
        say('brann', 'neutral', 'Fugiram. Lobo esperto. Diferente de certos ferreiros.', 'They ran. Smart wolves. Unlike certain blacksmiths.', 'Sono scappati. Lupi furbi. Al contrario di certi fabbri.', 'Huyeron. Lobos listos. No como ciertos herreros.', '逃げたか。賢い狼だ。どこぞの鍛冶屋とは違ってな。')
      ],
      lose: [
        { heal: true },
        say('brann', 'hurt', 'Levanta. Eles recuaram, mas vão voltar com o resto da matilha. Bebe isto e para de sangrar no meu bosque.', 'Get up. They backed off, but they will be back with the rest of the pack. Drink this and stop bleeding on my woods.', 'Alzati. Si sono ritirati, ma torneranno col resto del branco. Bevi questo e smettila di sanguinare nel mio bosco.', 'Levántate. Retrocedieron, pero volverán con el resto de la manada. Bebe esto y deja de sangrar en mi bosque.', '立て。引いたが、群れを連れて戻ってくる。これを飲んで、俺の森で血を流すのをやめろ。')
      ]
    },
    nar('Brann se ajoelha, enfaixa a pata da raposa com um pedaço da própria capa e a acomoda dentro do casaco. Ela lambe a barba trançada dele.', 'Brann kneels, binds the fox\'s leg with a strip of his own cloak and tucks her inside his coat. She licks his braided beard.', 'Brann si inginocchia, fascia la zampa della volpe con un lembo del proprio mantello e la sistema dentro il cappotto. Lei gli lecca la barba intrecciata.', 'Brann se arrodilla, venda la pata de la zorra con un trozo de su propia capa y la acomoda dentro del abrigo. Ella le lame la barba trenzada.', 'ブランは膝をつき、自分のマントを裂いて狐の脚に巻き、上着の中にそっと入れた。狐は彼の編んだ髭をなめる。'),
    say('brann', 'neutral', 'Essa é a Faísca. Três patas, zero juízo. Combina comigo.', 'This is Faísca. Three legs, no sense at all. Suits me.', 'Questa è Faísca. Tre zampe, zero giudizio. Mi somiglia.', 'Esta es Faísca. Tres patas, cero juicio. Me pega.', 'こいつはファイスカ。脚は三本、分別はゼロ。俺にお似合いだ。'),
    say('brann', 'sad', 'Brann. Fui sargento da Guarda Rubra. Me mandaram queimar uma aldeia porque tinha gente doente de cinza. Larguei o elmo na estrada e nunca mais voltei.', 'Brann. I was a sergeant in the Red Guard. They ordered me to burn a village because people there were ash-sick. I dropped my helmet on the road and never went back.', 'Brann. Ero sergente della Guardia Rossa. Mi ordinarono di bruciare un villaggio perché c\'era gente malata di cenere. Ho lasciato l\'elmo sulla strada e non sono più tornato.', 'Brann. Fui sargento de la Guardia Roja. Me ordenaron quemar una aldea porque había gente enferma de ceniza. Dejé el yelmo en el camino y nunca volví.', 'ブランだ。紅衛兵の軍曹だった。灰の病にかかった者がいるからと、村を焼けと命じられた。兜を道に捨てて、それきり戻らなかった。'),
    say('aren', 'neutral', 'Eu sou Aren. Vou atrás do lobo que comanda a matilha. A cinza está voltando, e eu... preciso entender por quê.', 'I\'m Aren. I am going after the wolf that leads the pack. The ash is coming back, and I... need to understand why.', 'Sono Aren. Vado a cercare il lupo che guida il branco. La cenere sta tornando, e io... devo capire perché.', 'Soy Aren. Voy tras el lobo que manda la manada. La ceniza está volviendo, y yo... necesito entender por qué.', 'アレンです。群れを率いる狼を追ってる。灰が戻ってきてるんだ。僕は……その理由を知りたい。'),
    say('brann', 'determined', 'O Alfa. Mora no topo do bosque, a noroeste. Vou com você. A Faísca precisa de um bosque em paz, e você precisa de alguém largo do seu lado.', 'The Alpha. Lives at the top of the woods, to the northwest. I\'m coming with you. Faísca needs peaceful woods, and you need someone wide beside you.', 'L\'Alfa. Vive in cima al bosco, a nord-ovest. Vengo con te. Faísca ha bisogno di un bosco in pace, e tu di qualcuno largo al tuo fianco.', 'El Alfa. Vive en lo alto del bosque, al noroeste. Voy contigo. Faísca necesita un bosque en paz, y tú necesitas a alguien ancho a tu lado.', 'アルファだな。森の北西の奥に棲んでる。俺も行く。ファイスカには平和な森が要るし、お前には隣に幅のある奴が要る。'),
    set('brann_joined')
  ];

  S.ev_alfa_sozinho = [
    { emote: { npc: 'hero', icon: '!' } },
    say('aren', 'hurt', 'Esse uivo... É ele. O líder da matilha. Minhas pernas não querem andar.', 'That howl... It\'s him. The pack leader. My legs won\'t move.', 'Quell\'ululato... È lui. Il capobranco. Le mie gambe non vogliono muoversi.', 'Ese aullido... Es él. El líder de la manada. Mis piernas no quieren andar.', 'あの遠吠え……あいつだ。群れの長だ。足が動かない。'),
    say('aren', 'sad', 'Sozinho, não. Ouvi alguém gritando a sudoeste, perto do lago... um homem, defendendo um animal. Talvez ele precise de ajuda. Talvez eu também.', 'Not alone. I heard someone shouting to the southwest, near the lake... a man, defending an animal. Maybe he needs help. Maybe I do too.', 'Non da solo. Ho sentito qualcuno gridare a sud-ovest, vicino al lago... un uomo che difendeva un animale. Forse ha bisogno di aiuto. Forse anch\'io.', 'Solo, no. Oí a alguien gritar al suroeste, cerca del lago... un hombre defendiendo a un animal. Quizá necesite ayuda. Quizá yo también.', 'ひとりじゃ無理だ。南西の湖のほうで誰かが叫んでた……動物をかばってる男の人だ。助けが要るかもしれない。僕もだ。')
  ];

  S.ev_alfa = [
    nar('No topo do bosque, sobre um tapete de ossos e cinza, um lobo do tamanho de um celeiro levanta a cabeça. Os olhos ardem como brasas.', 'At the top of the woods, on a carpet of bones and ash, a wolf the size of a barn raises its head. Its eyes burn like embers.', 'In cima al bosco, su un tappeto di ossa e cenere, un lupo grande come un fienile alza la testa. Gli occhi ardono come braci.', 'En lo alto del bosque, sobre una alfombra de huesos y ceniza, un lobo del tamaño de un granero levanta la cabeza. Sus ojos arden como brasas.', '森の奥、骨と灰の絨毯の上で、納屋ほどもある狼が頭をもたげた。その目は燠火のように燃えている。'),
    say('aren', 'hurt', 'Brann... minhas pernas...', 'Brann... my legs...', 'Brann... le mie gambe...', 'Brann... mis piernas...', 'ブラン……足が……'),
    say('brann', 'neutral', 'As minhas também. Por isso a gente fica lado a lado, garoto. Aí ninguém percebe quem está tremendo.', 'Mine too. That\'s why we stand side by side, boy. That way nobody can tell who\'s shaking.', 'Anche le mie. Per questo stiamo fianco a fianco, ragazzo. Così nessuno capisce chi trema.', 'Las mías también. Por eso nos quedamos hombro con hombro, chico. Así nadie nota quién tiembla.', '俺もだ。だから並んで立つんだ、小僧。そうすりゃ誰が震えてるかわからねえ。'),
    say('aren', 'determined', '...Lado a lado. Tudo bem. Vamos!', '...Side by side. All right. Let\'s go!', '...Fianco a fianco. Va bene. Andiamo!', '...Hombro con hombro. Bien. ¡Vamos!', '……並んで、か。よし。行こう！'),
    {
      battle: { enemies: ['lobinho_cinza', 'lobo_alfa', 'lobinho_cinza'], boss: true, bg: 'forest', canFlee: false },
      win: [
        nar('O Alfa cambaleia. A cinza escorre de seu pelo como água suja, revelando um lobo velho e cansado. Ele olha para Aren, deita-se e fecha os olhos.', 'The Alpha staggers. Ash runs from its fur like dirty water, revealing an old, tired wolf. It looks at Aren, lies down and closes its eyes.', 'L\'Alfa barcolla. La cenere cola dal pelo come acqua sporca, rivelando un lupo vecchio e stanco. Guarda Aren, si sdraia e chiude gli occhi.', 'El Alfa se tambalea. La ceniza le escurre del pelaje como agua sucia, revelando un lobo viejo y cansado. Mira a Aren, se tumba y cierra los ojos.', 'アルファがよろめく。灰が汚れた水のように毛から流れ落ち、年老いた疲れた狼が現れた。狼はアレンを見つめ、横たわって目を閉じた。'),
        say('aren', 'sad', 'Ele não era mau. Era só um lobo... e a cinza o enlouqueceu. Como fez com tanta gente naquela noite.', 'It wasn\'t evil. It was just a wolf... and the ash drove it mad. Like it did to so many people that night.', 'Non era cattivo. Era solo un lupo... e la cenere lo ha fatto impazzire. Come ha fatto con tanta gente quella notte.', 'No era malo. Solo era un lobo... y la ceniza lo enloqueció. Como hizo con tanta gente aquella noche.', '悪い奴じゃなかった。ただの狼で……灰に狂わされたんだ。あの夜、たくさんの人がそうされたみたいに。'),
        say('brann', 'neutral', 'Você não fugiu. Eu vi. ...E não, eu não vi você chorando. Tem cisco no ar. Muito cisco.', 'You didn\'t run. I saw. ...And no, I didn\'t see you crying. There\'s dust in the air. Lots of dust.', 'Non sei scappato. Ho visto. ...E no, non ti ho visto piangere. C\'è polvere nell\'aria. Tanta polvere.', 'No huiste. Lo vi. ...Y no, no te vi llorar. Hay polvo en el aire. Mucho polvo.', '逃げなかったな。見てたぞ。……泣いてたのは見てねえ。空気に埃が多いんだ。すごく多い。'),
        say('aren', 'happy', 'Eu não fugi. Brann... eu não fugi!', 'I didn\'t run. Brann... I didn\'t run!', 'Non sono scappato. Brann... non sono scappato!', 'No huí. Brann... ¡no huí!', '逃げなかった。ブラン……僕、逃げなかったよ！'),
        set('alfa_defeated'),
        { journal: 'j_primeira_vitoria' },
        say('brann', 'neutral', 'Os guardas vão ter que abrir a estrada para Porto Lumen agora. Lá tem estudiosos que sabem mais sobre essa cinza do que eu.', 'The guards will have to open the road to Port Lumen now. There are scholars there who know more about this ash than I do.', 'Ora le guardie dovranno aprire la strada per Porto Lumen. Lì ci sono studiosi che sanno più di me su questa cenere.', 'Ahora los guardias tendrán que abrir el camino a Puerto Lumen. Allí hay eruditos que saben más que yo de esta ceniza.', 'これで衛兵もルーメン港への道を開けるしかない。あそこには、この灰に詳しい学者がいる。'),
        { tutorial: 'skills' },
        { tutorial: 'status' },
        { save: true }
      ],
      lose: [
        { heal: true },
        nar('Brann agarra Aren pela gola e o arrasta para longe da clareira. O Alfa não os segue. Ainda.', 'Brann grabs Aren by the collar and drags him away from the clearing. The Alpha does not follow. Not yet.', 'Brann afferra Aren per il colletto e lo trascina via dalla radura. L\'Alfa non li segue. Non ancora.', 'Brann agarra a Aren por el cuello y lo arrastra lejos del claro. El Alfa no los sigue. Todavía.', 'ブランはアレンの襟をつかみ、空き地から引きずり出した。アルファは追ってこない。今はまだ。'),
        say('brann', 'hurt', 'Respira. A gente volta quando tiver mais fôlego. Lobo nenhum me vence duas vezes.', 'Breathe. We go back when we have more wind in us. No wolf beats me twice.', 'Respira. Torniamo quando avremo più fiato. Nessun lupo mi batte due volte.', 'Respira. Volvemos cuando tengamos más aliento. Ningún lobo me gana dos veces.', '息を整えろ。もっと体力がついたら戻る。二度も狼に負けるもんか。'),
        { warp: { map: 'bosque_sussurrante', x: 12, y: 15, dir: 'down' } }
      ]
    }
  ];

  S.ev_rainha = [
    nar('Um círculo perfeito de cogumelos pulsa no escuro. No centro, algo enorme e rendado se ergue, com uma coroa de esporos.', 'A perfect ring of mushrooms pulses in the dark. In the centre, something huge and frilled rises, crowned with spores.', 'Un cerchio perfetto di funghi pulsa nel buio. Al centro, qualcosa di enorme e merlettato si erge, coronato di spore.', 'Un círculo perfecto de setas palpita en la oscuridad. En el centro, algo enorme y con volantes se alza, coronado de esporas.', '完璧な輪を描くキノコが闇の中で脈打っている。その中心から、胞子の冠をいただいた巨大なひだのある何かが立ち上がった。'),
    say('aren', 'neutral', 'A Rainha dos Cogumelos. A Dona Ivone vai querer todos os detalhes. Enfrentar agora?', 'The Mushroom Queen. Mrs. Ivone will want every detail. Face her now?', 'La Regina dei Funghi. Donna Ivone vorrà ogni dettaglio. Affrontarla ora?', 'La Reina de las Setas. Doña Ivone querrá todos los detalles. ¿Enfrentarla ahora?', 'キノコの女王だ。イヴォンヌさんは細かく聞きたがるだろうな。今、戦う？'),
    yn([
      {
        battle: { enemies: ['cogumelo_sussurro', 'rainha_cogumelo', 'cogumelo_sussurro'], boss: true, bg: 'forest', canFlee: false },
        win: [
          set('rainha_derrotada'),
          nar('A Rainha murcha num suspiro. Pela primeira vez em semanas, o bosque fica em silêncio.', 'The Queen withers with a sigh. For the first time in weeks, the woods fall silent.', 'La Regina avvizzisce con un sospiro. Per la prima volta da settimane, il bosco tace.', 'La Reina se marchita con un suspiro. Por primera vez en semanas, el bosque queda en silencio.', '女王はため息とともにしおれた。何週間ぶりかに、森が静まり返った。')
        ],
        lose: [{ heal: true }, say('aren', 'hurt', 'Esporos demais... Precisamos recuar e voltar mais fortes.', 'Too many spores... We need to fall back and return stronger.', 'Troppe spore... Dobbiamo ritirarci e tornare più forti.', 'Demasiadas esporas... Tenemos que retirarnos y volver más fuertes.', '胞子が多すぎる……いったん引いて、強くなってから戻ろう。'), { warp: { map: 'bosque_sussurrante', x: 36, y: 10, dir: 'down' } }]
      }
    ])
  ];

  S.ev_porto_chegada = [
    nar('Porto Lumen: gaivotas, redes, sal e mil vozes ao mesmo tempo. Sobre o mar, a aurora parece um fio de seda prestes a arrebentar.', 'Port Lumen: gulls, nets, salt and a thousand voices at once. Above the sea, the aurora looks like a silk thread about to snap.', 'Porto Lumen: gabbiani, reti, sale e mille voci tutte insieme. Sopra il mare, l\'aurora sembra un filo di seta sul punto di spezzarsi.', 'Puerto Lumen: gaviotas, redes, sal y mil voces a la vez. Sobre el mar, la aurora parece un hilo de seda a punto de romperse.', 'ルーメン港。カモメ、網、潮の香り、そして千の声。海の上のオーロラは、今にも切れそうな絹糸のようだ。'),
    say('brann', 'neutral', 'Cidade grande. Mão no bolso, garoto. Aqui até o vento bate carteira.', 'Big city. Hand on your pocket, boy. Here even the wind picks pockets.', 'Grande città. Mano sulla tasca, ragazzo. Qui anche il vento borseggia.', 'Ciudad grande. Mano en el bolsillo, chico. Aquí hasta el viento roba carteras.', '大きな町だ。ポケットに手を当てとけ、小僧。ここじゃ風までスリをする。'),
    { emote: { npc: 'hero', icon: '!' } },
    nar('Uma garota magra esbarra em Aren, pede desculpas com um sorriso enorme e some no meio da multidão.', 'A skinny girl bumps into Aren, apologises with a huge grin and vanishes into the crowd.', 'Una ragazza magra urta Aren, si scusa con un sorriso enorme e sparisce tra la folla.', 'Una chica flaca choca con Aren, se disculpa con una sonrisa enorme y desaparece entre la multitud.', '痩せた少女がアレンにぶつかり、満面の笑みで謝って、人混みに消えた。'),
    { take: { item: 'pingente_partido', count: 1 } },
    say('aren', 'surprised', 'Meu pingente... O PINGENTE DA LYRA! Ela levou!', 'My pendant... LYRA\'S PENDANT! She took it!', 'Il mio ciondolo... IL CIONDOLO DI LYRA! L\'ha preso!', 'Mi colgante... ¡EL COLGANTE DE LYRA! ¡Se lo llevó!', 'ペンダントが……リラのペンダントが！あの子が盗った！'),
    say('brann', 'angry', 'Correu para as docas, ao sul. Eu disse: até o vento.', 'She ran for the docks, to the south. I told you: even the wind.', 'È corsa verso i moli, a sud. Te l\'avevo detto: anche il vento.', 'Corrió hacia los muelles, al sur. Te lo dije: hasta el viento.', '南の波止場へ逃げたぞ。言っただろう、風までってな。')
  ];

  S.npc_sef = [
    say('sef', 'smirk', 'Tá bom, tá bom, você é insistente. E esse grandão bufa feito chaleira.', 'Fine, fine, you\'re persistent. And the big guy huffs like a kettle.', 'Va bene, va bene, sei insistente. E il grosso sbuffa come una teiera.', 'Vale, vale, eres insistente. Y el grandullón resopla como una tetera.', 'はいはい、しつこいね。それにそっちのデカいのはやかんみたいに鼻息荒いし。'),
    say('sef', 'neutral', 'Metade de um pingente de lata. Nem o Pino daria duas moedas. Por que correr tanto atrás disso?', 'Half a tin pendant. Even Pino wouldn\'t give two coins for it. Why chase so hard after this?', 'Metà di un ciondolo di latta. Nemmeno Pino darebbe due monete. Perché correre tanto per questo?', 'Medio colgante de hojalata. Ni Pino daría dos monedas. ¿Por qué correr tanto por esto?', 'ブリキのペンダントの半分。ピーノだって銅貨二枚も出さない。なんでそこまで追いかけるのさ？'),
    say('aren', 'sad', 'Era da minha irmã. Ela sumiu há cinco anos. É tudo o que sobrou dela.', 'It was my sister\'s. She disappeared five years ago. It is all that is left of her.', 'Era di mia sorella. È scomparsa cinque anni fa. È tutto ciò che resta di lei.', 'Era de mi hermana. Desapareció hace cinco años. Es todo lo que queda de ella.', '姉さんのものなんだ。五年前にいなくなった。残ったのはそれだけなんだ。'),
    nar('A garota fica em silêncio por um longo momento. Depois coloca o pingente na mão de Aren, com cuidado, como quem devolve um passarinho.', 'The girl is silent for a long moment. Then she places the pendant in Aren\'s hand, carefully, like someone returning a baby bird.', 'La ragazza resta in silenzio a lungo. Poi posa il ciondolo nella mano di Aren, con cura, come chi restituisce un uccellino.', 'La chica se queda en silencio un largo momento. Luego pone el colgante en la mano de Aren, con cuidado, como quien devuelve un pajarito.', '少女は長いこと黙っていた。それから、雛鳥を返すようにそっと、ペンダントをアレンの手に置いた。'),
    give('pingente_partido', 1),
    say('sef', 'sad', '...Eu sei como é ficar só com um pedaço de alguém. Toma. Não roubo lembrança. Tenho princípios. Poucos, mas tenho.', '...I know what it\'s like to be left with just a piece of someone. Here. I don\'t steal memories. I have principles. Few, but I have them.', '...So cosa vuol dire restare con solo un pezzo di qualcuno. Tieni. Non rubo ricordi. Ho dei principi. Pochi, ma li ho.', '...Sé lo que es quedarse solo con un pedazo de alguien. Toma. No robo recuerdos. Tengo principios. Pocos, pero tengo.', '……誰かのかけらしか残らない気持ちは、わかるよ。はい。思い出は盗まない。主義があるの。少ないけどね。'),
    say('guarda', 'angry', 'Achei você, Sef! O Mão-Torta quer o dinheiro dele. Hoje. E esses dois aí vão pagar juros.', 'Found you, Sef! Crooked-Hand wants his money. Today. And these two can pay the interest.', 'Trovata, Sef! Mano-Storta vuole i suoi soldi. Oggi. E questi due pagheranno gli interessi.', '¡Te encontré, Sef! Mano-Torcida quiere su dinero. Hoy. Y estos dos pagarán los intereses.', '見つけたぞ、セフ！曲がり手が金を返せとさ。今日中にな。そっちの二人には利子を払ってもらう。'),
    say('sef', 'smirk', 'Ah, ótimo. Capangas. Bom, foi um prazer, vou só... é... correr.', 'Oh, great. Thugs. Well, it was a pleasure, I\'ll just... uh... run.', 'Oh, fantastico. Scagnozzi. Beh, è stato un piacere, io adesso... ehm... scappo.', 'Ah, genial. Matones. Bueno, fue un placer, yo solo... eh... corro.', 'あー、最高。チンピラか。じゃ、楽しかったよ。あたしはちょっと……その……逃げるね。'),
    say('aren', 'determined', 'Fica atrás de mim. Ninguém vai te levar a lugar nenhum.', 'Stay behind me. No one is taking you anywhere.', 'Stai dietro di me. Nessuno ti porterà da nessuna parte.', 'Quédate detrás de mí. Nadie te va a llevar a ningún sitio.', '僕の後ろにいて。誰にも連れて行かせない。'),
    {
      battle: { enemies: ['bandido_trilha', 'bandido_trilha', 'bandido_trilha'], bg: 'town', canFlee: false },
      win: [say('brann', 'neutral', 'Juros pagos.', 'Interest paid.', 'Interessi pagati.', 'Intereses pagados.', '利子は払ったぞ。')],
      lose: [
        { heal: true },
        nar('Uma nuvem de fumaça explode no cais. Quando se dissipa, os capangas tossem no chão e Sef está sorrindo, com as mãos vazias.', 'A cloud of smoke bursts on the quay. When it clears, the thugs are coughing on the ground and Sef is grinning, empty-handed.', 'Una nuvola di fumo esplode sul molo. Quando si dirada, gli scagnozzi tossiscono a terra e Sef sorride, a mani vuote.', 'Una nube de humo estalla en el muelle. Cuando se disipa, los matones tosen en el suelo y Sef sonríe, con las manos vacías.', '波止場で煙玉が弾けた。煙が晴れると、チンピラたちは地面で咳き込み、セフは手ぶらで笑っていた。')
      ]
    },
    say('sef', 'surprised', 'Vocês... ficaram. Podiam ter ido embora. Todo mundo vai embora.', 'You... stayed. You could have left. Everybody leaves.', 'Voi... siete rimasti. Potevate andarvene. Tutti se ne vanno.', 'Vosotros... os quedasteis. Podíais haberos ido. Todo el mundo se va.', 'あんたたち……残ったんだ。行っちゃえばよかったのに。みんな、いなくなるのに。'),
    say('aren', 'neutral', 'Eu sei como é ver alguém ir embora. Não ia fazer isso com ninguém.', 'I know what it is like to watch someone leave. I wouldn\'t do that to anyone.', 'So cosa vuol dire veder andare via qualcuno. Non lo farei a nessuno.', 'Sé lo que es ver a alguien irse. No se lo haría a nadie.', '誰かがいなくなるのを見る気持ちは知ってる。誰にもそんな思いはさせない。'),
    say('sef', 'smirk', 'Hm. Sentimental. Péssimo para os negócios. Sabe o quê? Vou com vocês. Alguém precisa garantir que não sejam roubados por gente menos charmosa que eu.', 'Hm. Sentimental. Terrible for business. You know what? I\'m coming with you. Someone has to make sure you don\'t get robbed by people less charming than me.', 'Hm. Sentimentale. Pessimo per gli affari. Sai che c\'è? Vengo con voi. Qualcuno deve assicurarsi che non vi derubi gente meno affascinante di me.', 'Hm. Sentimental. Fatal para el negocio. ¿Sabes qué? Voy con vosotros. Alguien tiene que asegurarse de que no os robe gente menos encantadora que yo.', 'ふーん、感傷的。商売には最悪。ねえ、あたしも行くよ。あたしより魅力のない連中に盗まれないよう、誰かが見張らなきゃ。'),
    say('sef', 'neutral', 'Sef. Só Sef. E se perguntarem, eu entrei porque a comida de vocês parece melhor que a minha.', 'Sef. Just Sef. And if anyone asks, I joined because your food looks better than mine.', 'Sef. Solo Sef. E se qualcuno chiede, mi sono unita perché il vostro cibo sembra migliore del mio.', 'Sef. Solo Sef. Y si alguien pregunta, me uní porque vuestra comida parece mejor que la mía.', 'セフ。ただのセフ。聞かれたら、あんたたちの食べ物のほうが美味しそうだったからって言っといて。'),
    { join: 'sef' },
    set('sef_joined'),
    say('brann', 'neutral', 'Agora, a tal estudiosa. O pessoal da Academia fica perto da taverna, a noroeste.', 'Now, that scholar. The Academy folk hang around near the tavern, to the northwest.', 'Ora, quella studiosa. La gente dell\'Accademia sta vicino alla taverna, a nord-ovest.', 'Ahora, la erudita. La gente de la Academia anda cerca de la taberna, al noroeste.', 'さて、例の学者だ。学院の連中は北西の酒場の近くにいる。')
  ];

  S.npc_mira = [
    IF(fl('sef_joined', false), [
      say('mira', 'surprised', 'Ah! D-desculpe! Eu estava... contando estrelas. De dia. É complicado. Com licença!', 'Oh! S-sorry! I was... counting stars. In daylight. It\'s complicated. Excuse me!', 'Ah! S-scusa! Stavo... contando le stelle. Di giorno. È complicato. Permesso!', '¡Ah! ¡P-perdón! Estaba... contando estrellas. De día. Es complicado. ¡Con permiso!', 'あっ！す、すみません！星を……数えてて。昼間に。複雑なんです。失礼します！')
    ], [
      say('mira', 'surprised', 'E-esse pingente no seu pescoço! Posso ver? Ele está... brilhando. Muito de leve.', 'Th-that pendant round your neck! May I see it? It is... glowing. Very faintly.', 'Q-quel ciondolo al tuo collo! Posso vederlo? Sta... brillando. Molto debolmente.', '¡E-ese colgante en tu cuello! ¿Puedo verlo? Está... brillando. Muy levemente.', 'そ、そのペンダント！見せてもらえますか？光って……ます。ほんのかすかに。'),
    say('mira', 'neutral', 'É um selo de guardiã da aurora! Ou metade de um. Eles foram feitos em pares, para que duas pessoas ficassem ligadas pela luz.', 'It is an aurora guardian\'s seal! Or half of one. They were made in pairs, so two people could be bound by the light.', 'È un sigillo di custode dell\'aurora! O metà di uno. Erano fatti in coppia, perché due persone restassero legate dalla luce.', '¡Es un sello de guardiana de la aurora! O la mitad de uno. Se hacían en pares, para que dos personas quedaran unidas por la luz.', 'オーロラの守り手の印です！その半分ですね。光で二人を結ぶために、対で作られたんです。'),
    say('aren', 'surprised', 'Em pares... Então a outra metade... se ela brilha, a outra metade ainda existe? A Lyra pode estar...', 'In pairs... So the other half... if this glows, does the other half still exist? Lyra could be...', 'In coppia... Quindi l\'altra metà... se questo brilla, l\'altra metà esiste ancora? Lyra potrebbe essere...', 'En pares... Entonces la otra mitad... si esta brilla, ¿la otra mitad aún existe? Lyra podría estar...', '対で……じゃあ、もう半分は……これが光るなら、もう半分もまだあるの？リラは……'),
    say('mira', 'sad', 'Eu... não tenho certeza. Eu nunca tenho certeza. Os mestres riram quando eu disse que a aurora pode ser reacendida com os Fragmentos que caíram na Noite Cinzenta.', 'I... I am not sure. I am never sure. The masters laughed when I said the aurora could be rekindled with the Fragments that fell on the Grey Night.', 'Io... non ne sono sicura. Non sono mai sicura. I maestri hanno riso quando ho detto che l\'aurora si può riaccendere con i Frammenti caduti nella Notte Grigia.', 'Yo... no estoy segura. Nunca estoy segura. Los maestros se rieron cuando dije que la aurora puede reavivarse con los Fragmentos que cayeron en la Noche Gris.', 'わ、わかりません。いつもわからないんです。灰色の夜に落ちた欠片でオーロラを灯し直せるって言ったら、先生たちに笑われました。'),
    say('mira', 'neutral', 'Um deles está nas Cavernas de Cristal, ao norte da cidade. Guardado por um golem. Eu tenho o selo da Academia para entrar, mas não tenho... coragem.', 'One of them lies in the Crystal Caverns, north of the city. Guarded by a golem. I have the Academy seal to get in, but I don\'t have... the courage.', 'Uno di essi si trova nelle Caverne di Cristallo, a nord della città. Custodito da un golem. Ho il sigillo dell\'Accademia per entrare, ma non ho... il coraggio.', 'Uno de ellos está en las Cavernas de Cristal, al norte de la ciudad. Custodiado por un gólem. Tengo el sello de la Academia para entrar, pero no tengo... valor.', 'そのひとつが町の北の水晶洞窟にあります。ゴーレムが守っていて。学院の許可証はあるけど……勇気がないんです。'),
    say('aren', 'happy', 'Eu também tremo. O tempo todo. Mas descobri que tremer junto é mais fácil. Quer vir com a gente?', 'I shake too. All the time. But I found out shaking together is easier. Want to come with us?', 'Anch\'io tremo. Sempre. Ma ho scoperto che tremare insieme è più facile. Vuoi venire con noi?', 'Yo también tiemblo. Todo el tiempo. Pero descubrí que temblar juntos es más fácil. ¿Quieres venir con nosotros?', '僕も震えるよ。いつもね。でも、一緒に震えるほうが楽だってわかったんだ。一緒に来る？'),
    say('sef', 'smirk', 'Clube dos trêmulos. Eu sou a sócia que não treme. Só sua frio.', 'The shaking club. I\'m the member who doesn\'t shake. I just sweat cold.', 'Il club dei tremanti. Io sono il membro che non trema. Sudo freddo e basta.', 'El club de los temblorosos. Yo soy la socia que no tiembla. Solo suda frío.', '震える会ね。あたしは震えない会員。冷や汗かくだけ。'),
    say('mira', 'happy', 'E-eu... Sim. Sim! Mira Ostrel, estudiosa da aurora. Eu levo os livros. Todos. Bom... quase todos.', 'I-I... Yes. Yes! Mira Ostrel, aurora scholar. I will bring the books. All of them. Well... almost all.', 'I-io... Sì. Sì! Mira Ostrel, studiosa dell\'aurora. Porto i libri. Tutti. Beh... quasi tutti.', 'Y-yo... Sí. ¡Sí! Mira Ostrel, erudita de la aurora. Llevo los libros. Todos. Bueno... casi todos.', 'わ、わたし……はい。はい！ミラ・オストレル、オーロラ研究者です。本は全部持っていきます。ええと……ほとんど全部。'),
    { join: 'mira' },
    set('mira_joined'),
    { journal: 'j_nao_sozinho' }
    ])
  ];

  S.npc_guarda_porto = [
    say('guarda', 'angry', 'Cavernas de Cristal interditadas pela Guarda Rubra. Só entra quem tiver autorização da Academia. E você tem cara de quem não tem nem autorização da mãe.', 'The Crystal Caverns are closed by the Red Guard. Only those with Academy authorisation may enter. And you look like you don\'t even have your mother\'s permission.', 'Le Caverne di Cristallo sono chiuse dalla Guardia Rossa. Entra solo chi ha l\'autorizzazione dell\'Accademia. E tu hai la faccia di chi non ha nemmeno il permesso della mamma.', 'Las Cavernas de Cristal están cerradas por la Guardia Roja. Solo entra quien tenga autorización de la Academia. Y tú tienes cara de no tener ni permiso de tu madre.', '水晶洞窟は紅衛兵が封鎖している。学院の許可がある者しか入れん。お前は母親の許可すらなさそうな顔だな。')
  ];

  S.ev_porto_portao = [
    say('guarda', 'angry', 'Alto! Sem selo da Academia, ninguém passa.', 'Halt! No Academy seal, no entry.', 'Alt! Senza sigillo dell\'Accademia, nessuno passa.', '¡Alto! Sin sello de la Academia, nadie pasa.', '止まれ！学院の印がなければ通さん。'),
    IF(fl('sef_joined'), [
      say('sef', 'neutral', 'A estudiosa da aurora fica perto da Academia, a noroeste. Aposto que ela tem um selo. Ou dois.', 'The aurora scholar hangs around the Academy, to the northwest. Bet she has a seal. Or two.', 'La studiosa dell\'aurora sta vicino all\'Accademia, a nord-ovest. Scommetto che ha un sigillo. O due.', 'La erudita de la aurora anda cerca de la Academia, al noroeste. Apuesto a que tiene un sello. O dos.', 'オーロラ研究者なら北西の学院のそばにいるよ。印のひとつやふたつ、持ってるに決まってる。')
    ])
  ];

  const BRISA_SONG = say('aren', 'sad',
    '♪ Dorme, pequena brasa, que o céu canta por ti... quando a noite cair, eu acendo a luz por ti. ♪',
    '♪ Sleep, little ember, the sky sings for you... and when the night falls, I will light the way for you. ♪',
    '♪ Dormi, piccola brace, il cielo canta per te... e quando cala la notte, accendo la luce per te. ♪',
    '♪ Duerme, pequeña brasa, que el cielo canta por ti... y cuando caiga la noche, encenderé la luz por ti. ♪',
    '♪ おやすみ、小さな火よ　空があなたを歌う……夜が来たなら　ぼくが灯りをともすから ♪');

  S.npc_ilsa = [
    IF([qs('mq06_asas', 'active'), fl('griffin_obtained', false)], [
      say('ilsa', 'surprised', 'Vocês estão com um Fragmento da Aurora? Então é isso. Os grifos estão loucos desde ontem. Principalmente o Brisa.', 'You are carrying an Aurora Fragment? So that\'s it. The griffins have been wild since yesterday. Especially Breeze.', 'Avete un Frammento dell\'Aurora? Ecco perché. I grifoni sono impazziti da ieri. Soprattutto Brezza.', '¿Lleváis un Fragmento de la Aurora? Así que es eso. Los grifos están locos desde ayer. Sobre todo Brisa.', 'オーロラの欠片を持ってるのかい？それでか。昨日からグリフォンたちが騒がしいんだ。特にブリーズがね。'),
      say('ilsa', 'sad', 'Brisa é um filhote. Nasceu numa noite de tempestade, e a mãe dele foi levada pela cinza. Desde então, não deixa ninguém chegar perto quando troveja.', 'Breeze is a youngling. He was born on a stormy night, and his mother was taken by the ash. Since then he won\'t let anyone near when it thunders.', 'Brezza è un cucciolo. È nato in una notte di tempesta, e sua madre è stata presa dalla cenere. Da allora non lascia avvicinare nessuno quando tuona.', 'Brisa es una cría. Nació en una noche de tormenta, y a su madre se la llevó la ceniza. Desde entonces no deja que nadie se acerque cuando truena.', 'ブリーズはまだ子どもでね。嵐の夜に生まれて、母親は灰に連れ去られた。それ以来、雷が鳴ると誰も近寄らせないんだ。'),
      { shake: 0.5 },
      { sfx: 'magic' },
      nar('Um trovão rasga o céu sobre o porto. No estábulo, um grifo jovem, de penas cor de areia, se encolhe num canto, tremendo inteiro.', 'Thunder tears across the sky above the port. In the stable, a young sand-feathered griffin curls into a corner, trembling all over.', 'Un tuono squarcia il cielo sopra il porto. Nella scuderia, un giovane grifone dalle piume color sabbia si rannicchia in un angolo, tremando tutto.', 'Un trueno rasga el cielo sobre el puerto. En el establo, un grifo joven de plumas color arena se encoge en un rincón, temblando entero.', '港の空を雷が裂いた。厩舎の隅で、砂色の羽をした若いグリフォンが全身を震わせて丸くなっている。'),
      say('aren', 'sad', 'Ele está tremendo igual a mim... debaixo daquela escada.', 'He is shaking just like I did... under those stairs.', 'Sta tremando come facevo io... sotto quelle scale.', 'Está temblando igual que yo... bajo esa escalera.', '僕と同じように震えてる……あの階段の下の僕と。'),
      say('ilsa', 'neutral', 'Cuidado. Ele já arrancou um dedo de um nobre. Bom, meio dedo.', 'Careful. He took a finger off a nobleman once. Well, half a finger.', 'Attento. Una volta ha staccato un dito a un nobile. Beh, mezzo dito.', 'Cuidado. Una vez le arrancó un dedo a un noble. Bueno, medio dedo.', '気をつけな。前に貴族の指を食いちぎったことがある。まあ、半分だけど。'),
      nar('Aren se senta no chão de feno, devagar, e começa a cantar baixinho a canção de ninar de Lyra.', 'Aren sits slowly on the hay and begins to softly sing Lyra\'s lullaby.', 'Aren si siede piano sul fieno e comincia a cantare sottovoce la ninna nanna di Lyra.', 'Aren se sienta despacio sobre el heno y empieza a cantar bajito la nana de Lyra.', 'アレンはゆっくりと干し草に座り、リラの子守唄を小さな声で歌いはじめた。'),
      BRISA_SONG,
      nar('O grifo para de tremer. Arrasta-se até Aren, encosta a cabeça no ombro dele... e adormece.', 'The griffin stops trembling. It creeps over to Aren, rests its head on his shoulder... and falls asleep.', 'Il grifone smette di tremare. Si trascina fino ad Aren, appoggia la testa sulla sua spalla... e si addormenta.', 'El grifo deja de temblar. Se arrastra hasta Aren, apoya la cabeza en su hombro... y se duerme.', 'グリフォンの震えが止まった。アレンのそばへ這い寄り、肩に頭をのせて……眠りについた。'),
      say('ilsa', 'surprised', 'Em quinze anos, nunca vi isso. Ele escolheu você, ferreiro. Grifo escolhe uma vez só.', 'In fifteen years I have never seen that. He chose you, blacksmith. A griffin only chooses once.', 'In quindici anni non l\'ho mai visto. Ha scelto te, fabbro. Un grifone sceglie una volta sola.', 'En quince años nunca había visto eso. Te eligió a ti, herrero. Un grifo elige una sola vez.', '十五年やってて初めて見たよ。あんたを選んだんだ、鍛冶屋。グリフォンが選ぶのは一度きりさ。'),
      give('grifo_brisa', 1),
      set('griffin_obtained'),
      { unlockFastTravel: true },
      { journal: 'j_asas' },
      say('ilsa', 'neutral', 'Com o Brisa, as pedras-guia vão despertar para você. Toque numa delas e ele te leva a qualquer outra que já tenha visitado.', 'With Breeze, the waystones will wake for you. Touch one and he will fly you to any other you have visited.', 'Con Brezza, le pietre guida si risveglieranno per te. Toccane una e ti porterà a qualsiasi altra tu abbia visitato.', 'Con Brisa, las piedras guía despertarán para ti. Toca una y te llevará a cualquier otra que hayas visitado.', 'ブリーズがいれば、導きの石が目を覚ます。ひとつに触れれば、行ったことのある石ならどこへでも飛んでくれるよ。'),
      { tutorial: 'fasttravel' },
      say('mira', 'determined', 'O Fragmento está vibrando para o norte. Além das Cavernas, nos Picos Gélidos. Tem outra coisa lá em cima... algo que chama por ele.', 'The Fragment is humming towards the north. Beyond the Caverns, in the Frostbitten Peaks. There is something else up there... something calling to it.', 'Il Frammento vibra verso nord. Oltre le Caverne, nei Picchi Gelidi. C\'è qualcos\'altro lassù... qualcosa che lo chiama.', 'El Fragmento vibra hacia el norte. Más allá de las Cavernas, en los Picos Gélidos. Hay algo más allí arriba... algo que lo llama.', '欠片が北に向かって震えてる。洞窟の向こう、凍てつく峰に。あそこに何かが……欠片を呼んでる何かがあるの。')
    ], [
      IF(fl('griffin_obtained'), sideQuest({
        id: 'sq_grifo_negro',
        offer: [
          say('ilsa', 'sad', 'Preciso te contar uma coisa. A mãe do Brisa, Noite, não morreu. Ela foi vista nos Picos Gélidos, coberta de cinza, atacando caravanas.', 'I need to tell you something. Breeze\'s mother, Night, didn\'t die. She was seen in the Frostbitten Peaks, covered in ash, attacking caravans.', 'Devo dirti una cosa. La madre di Brezza, Notte, non è morta. È stata vista nei Picchi Gelidi, coperta di cenere, ad attaccare carovane.', 'Tengo que contarte algo. La madre de Brisa, Noche, no murió. La han visto en los Picos Gélidos, cubierta de ceniza, atacando caravanas.', '話しておくことがある。ブリーズの母親、ノイテは死んでいなかった。凍てつく峰で、灰にまみれてキャラバンを襲ってるのが目撃されたんだ。'),
          say('ilsa', 'determined', 'Não quero que a matem. Quero que a libertem. Enfraqueçam a cinza nela até ela se lembrar de quem é. Vocês fariam isso?', 'I don\'t want her killed. I want her freed. Weaken the ash inside her until she remembers who she is. Would you do it?', 'Non voglio che la uccidiate. Voglio che la liberiate. Indebolite la cenere in lei finché non ricorda chi è. Lo fareste?', 'No quiero que la matéis. Quiero que la liberéis. Debilitad la ceniza en ella hasta que recuerde quién es. ¿Lo haríais?', '殺してほしくない。解き放ってほしいんだ。自分が誰か思い出すまで、中の灰を弱らせて。やってくれるかい？')
        ],
        accept: [say('aren', 'determined', 'O Brisa merece reencontrar a mãe. Eu sei como é.', 'Breeze deserves to find his mother again. I know how that feels.', 'Brezza merita di ritrovare sua madre. So cosa si prova.', 'Brisa merece reencontrar a su madre. Sé lo que se siente.', 'ブリーズは母親にまた会うべきだ。その気持ちはわかるから。')],
        decline: [say('ilsa', 'neutral', 'Eu entendo. Ela é perigosa. Mas pense nisso.', 'I understand. She is dangerous. But think about it.', 'Capisco. È pericolosa. Ma pensaci.', 'Lo entiendo. Es peligrosa. Pero piénsalo.', 'わかるよ。危険だからね。でも考えておいて。')],
        active: [
          IF(fl('grifo_negro_derrotado'), [
            say('ilsa', 'sad', 'Vocês a enfrentaram? Mas os pastores ainda veem uma sombra negra nos picos... A cinza a dominou de novo. Por favor, tentem mais uma vez.', 'You faced her? But the shepherds still see a black shadow on the peaks... The ash took her again. Please, try once more.', 'L\'avete affrontata? Ma i pastori vedono ancora un\'ombra nera sui picchi... La cenere l\'ha ripresa. Vi prego, riprovate.', '¿La enfrentasteis? Pero los pastores todavía ven una sombra negra en los picos... La ceniza la dominó otra vez. Por favor, intentadlo de nuevo.', '戦ったのかい？でも羊飼いたちはまだ峰に黒い影を見てる……また灰に呑まれたんだ。頼む、もう一度。'),
            set('grifo_negro_derrotado', false)
          ], [
            say('ilsa', 'neutral', 'Ela faz ninho no alto dos picos, ao norte do caminho principal. Leve o Brisa. Ela pode reconhecer o cheiro do filho.', 'She nests high on the peaks, north of the main path. Bring Breeze. She may recognise her son\'s scent.', 'Fa il nido in alto sui picchi, a nord del sentiero principale. Porta Brezza. Potrebbe riconoscere l\'odore del figlio.', 'Anida en lo alto de los picos, al norte del camino principal. Lleva a Brisa. Puede que reconozca el olor de su hijo.', '峰の高いところ、本道の北に巣を作ってる。ブリーズを連れていきな。息子の匂いに気づくかもしれない。')
          ])
        ],
        doneFirst: [
          say('ilsa', 'happy', 'Ela voltou. Pousou aqui ao amanhecer e se enroscou com o Brisa como se nunca tivesse partido. Eu chorei na frente de todo o porto e não me arrependo.', 'She came back. Landed here at dawn and curled up with Breeze as if she had never left. I cried in front of the whole port and I regret nothing.', 'È tornata. È atterrata qui all\'alba e si è acciambellata con Brezza come se non fosse mai partita. Ho pianto davanti a tutto il porto e non me ne pento.', 'Volvió. Aterrizó aquí al amanecer y se acurrucó con Brisa como si nunca se hubiera ido. Lloré delante de todo el puerto y no me arrepiento.', '帰ってきたよ。夜明けに降りてきて、ずっとそこにいたみたいにブリーズと丸くなった。港じゅうの前で泣いたけど、後悔はしてない。'),
          say('ilsa', 'neutral', 'Leve o Rubi. É o grifo mais orgulhoso que tenho. Ele só aceita quem trouxe uma família de volta.', 'Take Ruby. He is the proudest griffin I have. He only accepts someone who brought a family back together.', 'Prendi Rubino. È il grifone più orgoglioso che ho. Accetta solo chi ha riunito una famiglia.', 'Llévate a Rubí. Es el grifo más orgulloso que tengo. Solo acepta a quien ha reunido a una familia.', 'ルビーを連れていきな。うちで一番誇り高いグリフォンだ。家族を取り戻した者しか乗せないのさ。')
        ],
        doneAfter: [say('ilsa', 'happy', 'Noite e Brisa voam juntos todas as manhãs. Às vezes passam sobre Vila Aurora. Acho que ele quer mostrar a ela onde você mora.', 'Night and Breeze fly together every morning. Sometimes over Aurora Village. I think he wants to show her where you live.', 'Notte e Brezza volano insieme ogni mattina. A volte sopra Villa Aurora. Credo che voglia mostrarle dove vivi.', 'Noche y Brisa vuelan juntos cada mañana. A veces sobre Villa Aurora. Creo que quiere enseñarle dónde vives.', 'ノイテとブリーズは毎朝一緒に飛んでる。ときどきオーロラ村の上をね。あんたの家を母親に見せたいんだろう。')]
      }), [
        say('ilsa', 'neutral', 'Grifos não são para turistas. Mas se quiser olhar, olhe. E mantenha os dedos longe do bico.', 'Griffins are not for tourists. But if you want to look, look. And keep your fingers away from the beak.', 'I grifoni non sono per turisti. Ma se vuoi guardare, guarda. E tieni le dita lontano dal becco.', 'Los grifos no son para turistas. Pero si quieres mirar, mira. Y mantén los dedos lejos del pico.', 'グリフォンは観光用じゃない。でも見たいなら見な。くちばしに指を近づけるんじゃないよ。')
      ]),
      shopMenu('estabulo_ilsa', [
        say('ilsa', 'neutral', 'Grifos sentem medo como a gente. A diferença é que eles não fingem que não sentem.', 'Griffins feel fear like we do. The difference is they don\'t pretend they don\'t.', 'I grifoni provano paura come noi. La differenza è che non fingono di non provarla.', 'Los grifos sienten miedo como nosotros. La diferencia es que no fingen no sentirlo.', 'グリフォンも人と同じように怖がる。違うのは、怖くないふりをしないことさ。')
      ])
    ])
  ];

  S.npc_bento = sideQuest({
    id: 'sq_farol_bento',
    offer: [
      say('bento', 'sad', 'Há vinte anos acendo este farol todas as noites. Para os barcos, digo a todos. Mas é para minha filha, Marisa. Ela não fala comigo desde que a mãe dela morreu no mar.', 'For twenty years I have lit this lighthouse every night. For the boats, I tell everyone. But it is for my daughter, Marisa. She has not spoken to me since her mother died at sea.', 'Da vent\'anni accendo questo faro ogni notte. Per le barche, dico a tutti. Ma è per mia figlia, Marisa. Non mi parla da quando sua madre è morta in mare.', 'Hace veinte años que enciendo este faro cada noche. Por los barcos, le digo a todos. Pero es por mi hija, Marisa. No me habla desde que su madre murió en el mar.', '二十年、毎晩この灯台に火をともしてきた。船のためだと皆には言っている。だが本当は娘のマリーザのためだ。母親が海で死んでから、口をきいてくれない。'),
      say('bento', 'sad', 'Naquela noite, a lente rachou e a luz falhou. Ela acha que foi culpa minha. Talvez tenha sido. A lente rachou de novo com a cinza.', 'That night, the lens cracked and the light failed. She thinks it was my fault. Maybe it was. The lens has cracked again with the ash.', 'Quella notte la lente si incrinò e la luce venne meno. Lei pensa che sia stata colpa mia. Forse lo è stata. La lente si è incrinata di nuovo con la cenere.', 'Aquella noche la lente se agrietó y la luz falló. Ella cree que fue culpa mía. Quizá lo fue. La lente se ha vuelto a agrietar con la ceniza.', 'あの夜、レンズが割れて光が消えた。娘は私のせいだと思っている。そうかもしれない。灰のせいで、レンズがまた割れてしまった。'),
      say('bento', 'neutral', 'O gel dos limos cristalinos das cavernas sela qualquer rachadura. Quatro bastam. E se puder... diga à Marisa que o velho ainda acende a luz.', 'Gel from the crystal slimes in the caverns seals any crack. Four will do. And if you can... tell Marisa the old man still lights the lamp.', 'Il gel delle melme di cristallo delle caverne sigilla qualsiasi crepa. Ne bastano quattro. E se puoi... di\' a Marisa che il vecchio accende ancora la luce.', 'El gel de los limos cristalinos de las cavernas sella cualquier grieta. Bastan cuatro. Y si puedes... dile a Marisa que el viejo aún enciende la luz.', '洞窟の水晶スライムのゲルなら、どんなひびも塞げる。四つあれば足りる。それと、できれば……マリーザに、親父はまだ灯りをともしていると伝えてくれ。')
    ],
    accept: [say('aren', 'sad', 'Eu sei o que é carregar a culpa de uma noite. Vou ajudar, Bento.', 'I know what it is to carry the guilt of one night. I will help, Bento.', 'So cosa vuol dire portare la colpa di una notte. Ti aiuterò, Bento.', 'Sé lo que es cargar con la culpa de una noche. Te ayudaré, Bento.', '一晩の罪を背負う気持ちはわかります。手伝いますよ、ベント。')],
    decline: [say('bento', 'sad', 'Claro. O farol espera. Eu espero. Sempre esperei.', 'Of course. The lighthouse waits. I wait. I always have.', 'Certo. Il faro aspetta. Io aspetto. Ho sempre aspettato.', 'Claro. El faro espera. Yo espero. Siempre he esperado.', 'もちろんだ。灯台は待つ。私も待つ。ずっとそうしてきた。')],
    active: [
      IF(fl('marisa_convidada'), [
        nar('Ao entardecer, Bento passa o gel cristalino na lente rachada. Passos soam na escada de pedra. É Marisa, de braços cruzados.', 'At dusk, Bento spreads the crystal gel over the cracked lens. Footsteps sound on the stone stairs. It is Marisa, arms folded.', 'Al tramonto, Bento stende il gel di cristallo sulla lente incrinata. Si sentono passi sulla scala di pietra. È Marisa, a braccia conserte.', 'Al atardecer, Bento extiende el gel cristalino sobre la lente agrietada. Suenan pasos en la escalera de piedra. Es Marisa, de brazos cruzados.', '夕暮れ、ベントがひび割れたレンズに水晶のゲルを塗る。石段に足音が響いた。腕を組んだマリーザだ。'),
        say('marisa', 'sad', 'Vim só ver se acende. Só isso.', 'I only came to see if it lights. That\'s all.', 'Sono venuta solo a vedere se si accende. Tutto qui.', 'Solo vine a ver si se enciende. Nada más.', '点くかどうか見に来ただけ。それだけよ。'),
        { sfx: 'heal' },
        nar('A luz do farol se acende, limpa e forte, varrendo o mar escuro até o horizonte.', 'The lighthouse beam blazes, clean and strong, sweeping the dark sea all the way to the horizon.', 'La luce del faro si accende, limpida e forte, spazzando il mare scuro fino all\'orizzonte.', 'La luz del faro se enciende, limpia y fuerte, barriendo el mar oscuro hasta el horizonte.', '灯台の光がともった。澄んだ力強い光が、暗い海を水平線まで照らしていく。'),
        say('bento', 'sad', 'Marisa... aquela noite... eu sinto muito. Eu devia ter checado a lente.', 'Marisa... that night... I am so sorry. I should have checked the lens.', 'Marisa... quella notte... mi dispiace tanto. Avrei dovuto controllare la lente.', 'Marisa... aquella noche... lo siento mucho. Debí revisar la lente.', 'マリーザ……あの夜のこと……本当にすまなかった。レンズを確かめるべきだった。'),
        say('marisa', 'sad', 'Eu sei que não foi culpa sua, pai. Eu só precisava de alguém para odiar, e você estava aqui. Sempre aqui. Acendendo essa luz idiota para mim.', 'I know it wasn\'t your fault, Dad. I just needed someone to hate, and you were here. Always here. Lighting this stupid lamp for me.', 'So che non è stata colpa tua, papà. Avevo solo bisogno di qualcuno da odiare, e tu eri qui. Sempre qui. Ad accendere questa stupida luce per me.', 'Sé que no fue culpa tuya, papá. Solo necesitaba a alguien a quien odiar, y tú estabas aquí. Siempre aquí. Encendiendo esta luz tonta para mí.', '父さんのせいじゃないって、わかってた。ただ誰かを憎みたくて、父さんがいつもここにいたから。私のために、このばかみたいな灯りをともして。'),
        say('aren', 'sad', '...Às vezes a gente se culpa porque é mais fácil do que aceitar que não dava para evitar.', '...Sometimes we blame ourselves because it is easier than accepting it could not be helped.', '...A volte ci diamo la colpa perché è più facile che accettare che non si poteva evitare.', '...A veces nos culpamos porque es más fácil que aceptar que no se podía evitar.', '……どうにもできなかったって認めるより、自分を責めるほうが楽なときもあるんだ。'),
        set('farol_aceso'),
        { questNotify: { type: 'talk', npc: 'bento' } },
        say('bento', 'happy', 'Obrigado, rapaz. Leve este amuleto. Era da mãe dela. Ele sempre trouxe quem amamos de volta para casa.', 'Thank you, lad. Take this amulet. It was her mother\'s. It always brought the ones we love back home.', 'Grazie, ragazzo. Prendi questo amuleto. Era di sua madre. Ha sempre riportato a casa chi amiamo.', 'Gracias, muchacho. Llévate este amuleto. Era de su madre. Siempre trajo a casa a quienes amamos.', 'ありがとう。このお守りを持っていきなさい。あの子の母親のものだ。愛する者をいつも家に帰してくれた。'),
        set('sq_farol_bento_agradecido')
      ], [
        say('bento', 'neutral', 'Gel de limo cristalino, das Cavernas de Cristal. E a Marisa vende peixe nas docas. Ela finge não olhar para cá. Eu finjo não ver.', 'Crystal slime gel, from the Crystal Caverns. And Marisa sells fish at the docks. She pretends not to look over here. I pretend not to see.', 'Gel di melma di cristallo, dalle Caverne di Cristallo. E Marisa vende pesce ai moli. Finge di non guardare qui. Io fingo di non vedere.', 'Gel de limo cristalino, de las Cavernas de Cristal. Y Marisa vende pescado en los muelles. Finge no mirar hacia aquí. Yo finjo no verlo.', '水晶洞窟の水晶スライムのゲルだ。マリーザは波止場で魚を売っている。こっちを見ないふりをしているよ。私も見ないふりだ。')
      ])
    ],
    doneFirst: [say('bento', 'happy', 'Ela janta comigo aos domingos agora. Fala pouco, come muito. Igual à mãe.', 'She has supper with me on Sundays now. Says little, eats a lot. Just like her mother.', 'Ora cena con me la domenica. Parla poco, mangia tanto. Proprio come sua madre.', 'Ahora cena conmigo los domingos. Habla poco, come mucho. Igual que su madre.', '今は日曜ごとに夕飯を食べに来る。口数は少ないが、よく食べる。母親そっくりだ。')],
    doneAfter: [say('bento', 'happy', 'O farol nunca brilhou tanto. Ou talvez sejam meus olhos que finalmente estão abertos.', 'The lighthouse has never shone so bright. Or maybe it is my eyes that are finally open.', 'Il faro non ha mai brillato tanto. O forse sono i miei occhi che finalmente sono aperti.', 'El faro nunca brilló tanto. O quizá son mis ojos los que por fin están abiertos.', '灯台がこんなに輝いたことはない。いや、私の目がやっと開いたのかもしれない。')]
  });

  S.npc_marisa = [
    IF([qs('sq_sardinhas', 'active'), fl('sardinhas_dadas', false)], [
      say('marisa', 'neutral', 'Sardinhas para o Bartolomeu? Aquele gato manipulador. Tome, as melhores do dia. Diga que é por conta da casa e que ele me deve uma profecia.', 'Sardines for Bartolomeu? That manipulative cat. Here, the best of the day. Tell him it\'s on the house and he owes me a prophecy.', 'Sardine per Bartolomeu? Quel gatto manipolatore. Tieni, le migliori del giorno. Digli che offre la casa e che mi deve una profezia.', '¿Sardinas para Bartolomeu? Ese gato manipulador. Toma, las mejores del día. Dile que invita la casa y que me debe una profecía.', 'バルトロメウにイワシ？あの人たらしの猫め。はい、今日一番のやつ。店のおごりだけど、予言ひとつ貸しだって伝えて。'),
      set('sardinhas_dadas')
    ], [
      IF([qs('sq_farol_bento', 'active'), fl('marisa_convidada', false)], [
        say('marisa', 'angry', 'Meu pai mandou você? Claro que mandou. Vinte anos acendendo aquela luz e nenhuma vez ele desceu até aqui.', 'My father sent you? Of course he did. Twenty years lighting that lamp and not once did he come down here.', 'Ti ha mandato mio padre? Certo che sì. Vent\'anni ad accendere quella luce e mai una volta è sceso fin qui.', '¿Te mandó mi padre? Claro que sí. Veinte años encendiendo esa luz y ni una vez bajó hasta aquí.', '父さんに頼まれたの？そうでしょうね。二十年もあの灯りをともして、一度もここまで降りてきたことないくせに。'),
        say('aren', 'neutral', 'Talvez ele achasse que a luz falava por ele. Ele vai consertar a lente. Vá ver ela acender. Só isso.', 'Maybe he thought the light spoke for him. He is fixing the lens. Go and see it light up. That\'s all.', 'Forse pensava che la luce parlasse per lui. Sta riparando la lente. Vai a vederla accendersi. Tutto qui.', 'Quizá pensaba que la luz hablaba por él. Está arreglando la lente. Ve a verla encenderse. Nada más.', 'あの灯りが自分の代わりに話してくれると思ってたのかも。レンズを直してるんだ。点くところを見に行ってあげて。それだけでいい。'),
        say('marisa', 'sad', '...Se ele conseguir acender aquela lente quebrada, eu subo. Uma vez. Não prometo mais nada.', '...If he manages to light that broken lens, I will go up. Once. I promise nothing more.', '...Se riesce ad accendere quella lente rotta, salgo. Una volta. Non prometto altro.', '...Si consigue encender esa lente rota, subo. Una vez. No prometo nada más.', '……あの割れたレンズに灯りがともったら、上がってみる。一度だけ。それ以上は約束しない。'),
        set('marisa_convidada')
      ], [
        IF(qs('sq_farol_bento', 'done'), [
          say('marisa', 'happy', 'Agora eu olho para o farol quando ninguém está vendo. Não conte a ele. Ele já sorri demais.', 'Now I look at the lighthouse when no one is watching. Don\'t tell him. He smiles too much already.', 'Ora guardo il faro quando nessuno mi vede. Non dirglielo. Sorride già troppo.', 'Ahora miro el faro cuando nadie me ve. No se lo digas. Ya sonríe demasiado.', '今は誰も見てないときに灯台を見てるの。父さんには内緒よ。もう十分にやけてるんだから。')
        ], [
          say('marisa', 'neutral', 'Peixe fresco! Sardinha, pescada, polvo! Não, eu não olho para o farol. Por que eu olharia para o farol?', 'Fresh fish! Sardines, hake, octopus! No, I don\'t look at the lighthouse. Why would I look at the lighthouse?', 'Pesce fresco! Sardine, nasello, polpo! No, non guardo il faro. Perché dovrei guardare il faro?', '¡Pescado fresco! ¡Sardinas, merluza, pulpo! No, no miro el faro. ¿Por qué iba a mirar el faro?', '新鮮な魚だよ！イワシ、タラ、タコ！灯台なんて見てないわよ。なんで灯台なんか見るのよ？')
        ])
      ])
    ])
  ];

  S.npc_durval = [
    sideQuest({
      id: 'sq_aco_durval',
      offer: [
        say('durval', 'smirk', 'Você é aprendiz do Oswin? Aquele velho rabugento! Quarenta anos discutindo quem forja melhor e nunca resolvemos.', 'You\'re Oswin\'s apprentice? That grumpy old man! Forty years arguing over who forges better and we never settled it.', 'Sei l\'apprendista di Oswin? Quel vecchio brontolone! Quarant\'anni a discutere chi forgia meglio e non l\'abbiamo mai risolto.', '¿Eres aprendiz de Oswin? ¡Ese viejo gruñón! Cuarenta años discutiendo quién forja mejor y nunca lo resolvimos.', 'オズウィンの弟子か？あの頑固じじい！どっちが上手く打てるか四十年言い争って、決着がついたためしがない。'),
        say('durval', 'determined', 'Traga minério dos Golems de Seixo, nas cavernas. Quatro bastam. Metade vai para ele, metade para mim. Cada um forja uma lâmina, e você julga!', 'Bring ore from the Pebble Golems in the caverns. Four will do. Half goes to him, half to me. We each forge a blade, and you judge!', 'Porta minerale dai Golem di Ciottoli nelle caverne. Quattro bastano. Metà a lui, metà a me. Ognuno forgia una lama, e tu giudichi!', 'Trae mineral de los Gólems de Guijarro de las cavernas. Bastan cuatro. La mitad para él, la mitad para mí. Cada uno forja una hoja, ¡y tú juzgas!', '洞窟の小石ゴーレムから鉱石を取ってこい。四つで足りる。半分はあいつに、半分は俺に。それぞれ刃を打って、お前が審判だ！')
      ],
      accept: [say('aren', 'smirk', 'Julgar entre o meu mestre e o rival dele. O que pode dar errado?', 'Judging between my master and his rival. What could go wrong?', 'Giudicare tra il mio maestro e il suo rivale. Cosa potrebbe andare storto?', 'Juzgar entre mi maestro y su rival. ¿Qué podría salir mal?', '親方とそのライバルの審判か。何がまずいことになるっていうんだ？')],
      decline: [say('durval', 'neutral', 'Medo de magoar o velho? Justo. Ele chora fácil. Não diga que eu disse isso.', 'Afraid of hurting the old man? Fair. He cries easily. Don\'t tell him I said that.', 'Paura di ferire il vecchio? Giusto. Piange facilmente. Non dirgli che l\'ho detto.', '¿Miedo de herir al viejo? Justo. Llora con facilidad. No le digas que lo dije.', 'じいさんを傷つけるのが怖いか？もっともだ。あいつは涙もろいからな。俺が言ったって言うなよ。')],
      active: [say('durval', 'neutral', 'Golems de Seixo, nas cavernas ao norte. Depois leve metade ao Oswin, em Vila Aurora, e volte. Estou afiando a bigorna!', 'Pebble Golems, in the caverns to the north. Then take half to Oswin in Aurora Village and come back. I\'m sharpening my anvil!', 'Golem di Ciottoli, nelle caverne a nord. Poi porta metà a Oswin a Villa Aurora e torna. Sto affilando l\'incudine!', 'Gólems de Guijarro, en las cavernas al norte. Luego lleva la mitad a Oswin, en Villa Aurora, y vuelve. ¡Estoy afilando el yunque!', '北の洞窟の小石ゴーレムだ。それから半分をオーロラ村のオズウィンに届けて戻ってこい。金床を研いで待ってるぞ！')],
      doneFirst: [
        say('durval', 'surprised', 'Essa é a lâmina dele? ...Hm. A têmpera está perfeita. O fio, impecável. Maldito velho.', 'That\'s his blade? ...Hm. The temper is perfect. The edge, flawless. Damn old man.', 'Questa è la sua lama? ...Hm. La tempra è perfetta. Il filo, impeccabile. Maledetto vecchio.', '¿Esa es su hoja? ...Hm. El temple es perfecto. El filo, impecable. Maldito viejo.', 'それがあいつの刃か？……ふむ。焼き入れは完璧。刃も見事だ。くそじじいめ。'),
        say('durval', 'happy', 'Empate! Declaro empate! Fique com as duas peças, garoto. E diga a ele que o porto manda... saudades.', 'A draw! I declare a draw! Keep both pieces, boy. And tell him the port sends... its regards. The fond ones.', 'Pareggio! Dichiaro pareggio! Tieni entrambi i pezzi, ragazzo. E digli che il porto gli manda... i suoi affetti.', '¡Empate! ¡Declaro empate! Quédate con ambas piezas, chico. Y dile que el puerto le manda... recuerdos. De los buenos.', '引き分け！引き分けだ！両方持っていけ、坊主。それと、港から……よろしくってな。いい意味でだ。')
      ],
      doneAfter: [say('durval', 'happy', 'O Oswin me mandou uma carta. Três páginas de insultos e um "obrigado" no fim. Vou emoldurar.', 'Oswin sent me a letter. Three pages of insults and a "thank you" at the end. I\'m framing it.', 'Oswin mi ha mandato una lettera. Tre pagine di insulti e un "grazie" alla fine. La incornicio.', 'Oswin me mandó una carta. Tres páginas de insultos y un "gracias" al final. La voy a enmarcar.', 'オズウィンから手紙が来た。三ページの悪口と、最後に「ありがとう」。額に入れて飾るぞ。')]
    }),
    shopMenu('ferraria_durval', [
      say('durval', 'neutral', 'O sal do porto tempera o aço melhor que qualquer água de vila. Não conte ao Oswin. Ou conte. Quero ver a cara dele.', 'Port salt tempers steel better than any village water. Don\'t tell Oswin. Or do. I want to see his face.', 'Il sale del porto tempra l\'acciaio meglio di qualsiasi acqua di paese. Non dirlo a Oswin. O diglielo. Voglio vedere la sua faccia.', 'La sal del puerto templa el acero mejor que cualquier agua de pueblo. No se lo digas a Oswin. O sí. Quiero verle la cara.', '港の塩は村の水よりずっといい焼き入れになる。オズウィンには内緒だ。いや、言え。あいつの顔が見たい。')
    ])
  ];

  S.npc_gaspar = [
    IF([qs('sq_contas_rosa', 'active'), fl('gaspar_cobrado', false)], [
      say('gaspar', 'sad', 'A conta da Rosa... Eu sei, eu sei. Tome. As últimas moedas. Diga a ela que eu sinto muito. Que eu sempre sinto muito.', 'Rosa\'s tab... I know, I know. Here. My last coins. Tell her I\'m sorry. That I\'m always sorry.', 'Il conto di Rosa... Lo so, lo so. Tieni. Le mie ultime monete. Dille che mi dispiace. Che mi dispiace sempre.', 'La cuenta de Rosa... Lo sé, lo sé. Toma. Mis últimas monedas. Dile que lo siento. Que siempre lo siento.', 'ローザのツケか……わかってる。ほら、最後の小銭だ。すまないって伝えてくれ。いつもすまないってな。'),
      set('gaspar_cobrado')
    ]),
    IF(fl('mira_joined'), sideQuest({
      id: 'sq_divida_gaspar',
      offer: [
        say('gaspar', 'sad', 'Perdi meu barco na Noite Cinzenta. Peguei dinheiro com o Pino para comprar outro, e o barco novo afundou na primeira semana. Desde então, devo até a alma.', 'I lost my boat on the Grey Night. I borrowed money from Pino to buy another, and the new one sank in the first week. Since then I owe him my very soul.', 'Ho perso la mia barca nella Notte Grigia. Ho preso soldi in prestito da Pino per comprarne un\'altra, e quella nuova è affondata la prima settimana. Da allora gli devo anche l\'anima.', 'Perdí mi barco en la Noche Gris. Le pedí dinero a Pino para comprar otro, y el nuevo se hundió la primera semana. Desde entonces le debo hasta el alma.', '灰色の夜に船をなくした。ピーノから金を借りて新しい船を買ったが、一週間で沈んだ。それ以来、魂まで借金漬けだ。'),
        say('gaspar', 'neutral', 'Ouvi dizer que o Pino perdoaria a dívida de quem recuperasse uma carga roubada dele. Eu não sei lutar. Mas vocês...', 'I heard Pino would forgive the debt of anyone who recovered a stolen shipment of his. I can\'t fight. But you...', 'Ho sentito che Pino perdonerebbe il debito a chi recuperasse un suo carico rubato. Io non so combattere. Ma voi...', 'Oí que Pino perdonaría la deuda a quien recuperara un cargamento suyo robado. Yo no sé pelear. Pero vosotros...', 'ピーノは盗まれた積み荷を取り返した者の借金を帳消しにするって噂だ。俺は戦えない。でもあんたたちなら……')
      ],
      accept: [say('sef', 'smirk', 'Roubar de volta o que foi roubado do maior ladrão do porto? Eu topo. É quase poesia.', 'Steal back what was stolen from the biggest thief in port? I\'m in. It\'s almost poetry.', 'Rubare di nuovo ciò che è stato rubato al più grande ladro del porto? Ci sto. È quasi poesia.', '¿Robar de vuelta lo que le robaron al mayor ladrón del puerto? Me apunto. Es casi poesía.', '港一番の泥棒から盗まれたものを盗み返す？乗った。ほとんど詩だね。')],
      decline: [say('gaspar', 'sad', 'Eu entendo. Ninguém aposta num barco afundado.', 'I understand. Nobody bets on a sunken boat.', 'Capisco. Nessuno scommette su una barca affondata.', 'Lo entiendo. Nadie apuesta por un barco hundido.', 'わかるよ。沈んだ船に賭ける奴はいない。')],
      active: [
        IF(fl('contrabando_derrotado'), [
          say('gaspar', 'surprised', 'Vocês derrotaram o Mão-Torta? Mas o Pino diz que a carga ainda não apareceu... Dizem que o bando dele se reagrupou no veio leste.', 'You beat Crooked-Hand? But Pino says the shipment still hasn\'t turned up... They say his gang regrouped in the east vein.', 'Avete battuto Mano-Storta? Ma Pino dice che il carico non è ancora saltato fuori... Dicono che la sua banda si sia riorganizzata nella vena est.', '¿Vencisteis a Mano-Torcida? Pero Pino dice que el cargamento aún no ha aparecido... Dicen que su banda se reagrupó en la veta este.', '曲がり手を倒したのか？でもピーノは積み荷がまだ出てこないって……一味は東の鉱脈で集まり直したらしい。'),
          set('contrabando_derrotado', false)
        ], [
          IF(fl('pino_dica'), [
            say('gaspar', 'neutral', 'O bando do Mão-Torta se esconde no veio leste das cavernas. Cuidado. Dizem que ele tem uma mão torta e um gancho direito ainda pior.', 'Crooked-Hand\'s gang hides in the east vein of the caverns. Careful. They say he has a crooked hand and an even worse right hook.', 'La banda di Mano-Storta si nasconde nella vena est delle caverne. Attenti. Dicono che abbia una mano storta e un gancio destro ancora peggiore.', 'La banda de Mano-Torcida se esconde en la veta este de las cavernas. Cuidado. Dicen que tiene una mano torcida y un gancho derecho aún peor.', '曲がり手の一味は洞窟の東の鉱脈に隠れてる。気をつけろ。曲がった手と、もっと厄介な右フックを持ってるって話だ。')
          ], [
            say('gaspar', 'neutral', 'Fale com o Pino, no Empório. Ele sabe onde está a carga. Ele sempre sabe onde está o dinheiro.', 'Talk to Pino at the Emporium. He knows where the shipment is. He always knows where the money is.', 'Parla con Pino all\'Emporio. Sa dov\'è il carico. Sa sempre dove sono i soldi.', 'Habla con Pino en el Emporio. Él sabe dónde está el cargamento. Siempre sabe dónde está el dinero.', '雑貨店のピーノに聞け。積み荷の場所を知ってる。金のありかは必ず知ってる奴だ。')
          ])
        ])
      ],
      doneFirst: [
        say('gaspar', 'happy', 'Livre! Pela primeira vez em cinco anos, eu não devo nada a ninguém! Vou construir um barquinho. Pequeno. Que não afunde.', 'Free! For the first time in five years, I owe nothing to anyone! I\'m going to build a little boat. Small. One that doesn\'t sink.', 'Libero! Per la prima volta in cinque anni non devo niente a nessuno! Costruirò una barchetta. Piccola. Che non affondi.', '¡Libre! ¡Por primera vez en cinco años no le debo nada a nadie! Voy a construir un barquito. Pequeño. Que no se hunda.', '自由だ！五年ぶりに誰にも借りがない！小さな舟を作るよ。沈まない、小さな舟を。'),
        say('gaspar', 'happy', 'E vou batizar de "Aren". Não, sério. Não discuta com um marinheiro feliz.', 'And I\'ll name it "Aren". No, really. Don\'t argue with a happy sailor.', 'E la chiamerò "Aren". No, davvero. Non discutere con un marinaio felice.', 'Y lo llamaré "Aren". No, en serio. No discutas con un marinero feliz.', '名前は「アレン」にする。いや、本気だ。幸せな船乗りに逆らうなよ。')
      ],
      doneAfter: [say('gaspar', 'happy', 'O "Aren" flutua! Bem, inclina um pouco para a esquerda. Como você quando está cansado.', 'The "Aren" floats! Well, it leans a little to the left. Like you when you\'re tired.', 'L\'"Aren" galleggia! Beh, pende un po\' a sinistra. Come te quando sei stanco.', '¡El "Aren" flota! Bueno, se inclina un poco a la izquierda. Como tú cuando estás cansado.', '「アレン号」は浮くぞ！まあ、ちょっと左に傾くけどな。疲れたときのお前みたいに。')]
    }), [
      say('gaspar', 'sad', 'Antes eu tinha um barco, uma esposa e uma risada. Agora tenho dívidas. Pelo menos as dívidas não vão embora.', 'I used to have a boat, a wife and a laugh. Now I have debts. At least debts never leave.', 'Avevo una barca, una moglie e una risata. Ora ho debiti. Almeno i debiti non se ne vanno.', 'Antes tenía un barco, una esposa y una risa. Ahora tengo deudas. Al menos las deudas no se van.', '昔は船と女房と笑い声があった。今あるのは借金だけだ。少なくとも、借金はいなくならない。')
    ])
  ];

  S.npc_marinheiro = [
    IF([qs('sq_contas_rosa', 'active'), fl('marinheiro_cobrado', false)], [
      say('marinheiro', 'smirk', 'A Rosa mandou cobrar? Ha! Diga a ela que eu pago... com uma história! Uma vez, enfrentei uma lula do tamanho de um farol...', 'Rosa sent you to collect? Ha! Tell her I\'ll pay... with a story! Once, I fought a squid the size of a lighthouse...', 'Rosa ti ha mandato a riscuotere? Ah! Dille che pago... con una storia! Una volta ho affrontato un calamaro grande come un faro...', '¿Rosa te mandó a cobrar? ¡Ja! Dile que pago... ¡con una historia! Una vez me enfrenté a un calamar del tamaño de un faro...', 'ローザの取り立てか？はっ！話で払うって伝えな！昔、灯台ほどもあるイカと戦ってな……'),
      say('sef', 'smirk', 'Moedas. Agora. Ou eu conto para a Rosa onde você esconde o rum.', 'Coins. Now. Or I tell Rosa where you hide the rum.', 'Monete. Subito. O dico a Rosa dove nascondi il rum.', 'Monedas. Ahora. O le cuento a Rosa dónde escondes el ron.', '小銭。今すぐ。じゃないとラム酒の隠し場所をローザにバラすよ。'),
      say('marinheiro', 'surprised', 'Tá, tá! Tome! Pirata é mais educado que essa menina.', 'Fine, fine! Here! Pirates are more polite than this girl.', 'Va bene, va bene! Tieni! I pirati sono più educati di questa ragazza.', '¡Vale, vale! ¡Toma! Los piratas son más educados que esta chica.', 'わかった、わかった！ほら！海賊のほうがこの娘より行儀がいいぜ。'),
      set('marinheiro_cobrado')
    ], [
      say('marinheiro', 'smirk', 'Já viu uma lula do tamanho de um farol? Eu já. Duas vezes. A segunda era a mesma lula, me reconheceu.', 'Ever seen a squid the size of a lighthouse? I have. Twice. The second time it was the same squid, it recognised me.', 'Hai mai visto un calamaro grande come un faro? Io sì. Due volte. La seconda era lo stesso calamaro, mi ha riconosciuto.', '¿Alguna vez viste un calamar del tamaño de un faro? Yo sí. Dos veces. La segunda era el mismo calamar, me reconoció.', '灯台ほどもあるイカを見たことあるか？俺はある。二回だ。二回目は同じイカで、俺のことを覚えてやがった。')
    ])
  ];

  S.npc_estudante = [
    IF(fl('mira_joined'), [
      say('estudante', 'surprised', 'A Mira saiu numa aventura? A Mira? Ela desmaiava quando o mestre pedia para ler em voz alta!', 'Mira went off on an adventure? Mira? She used to faint when the master asked her to read aloud!', 'Mira è partita per un\'avventura? Mira? Sveniva quando il maestro le chiedeva di leggere ad alta voce!', '¿Mira se fue de aventura? ¿Mira? ¡Se desmayaba cuando el maestro le pedía leer en voz alta!', 'ミラが冒険に？あのミラが？先生に音読を頼まれただけで気絶してたのに！'),
      say('mira', 'determined', 'Eu ainda desmaio. Só que agora desmaio depois.', 'I still faint. I just do it afterwards now.', 'Svengo ancora. Solo che ora svengo dopo.', 'Todavía me desmayo. Solo que ahora me desmayo después.', '今も気絶するよ。ただ、今は終わったあとにするの。')
    ], [
      say('estudante', 'neutral', 'A Academia de Lumen estuda a aurora há três séculos e não chegou a conclusão nenhuma. Exceto a Mira. Mas ninguém escuta a Mira.', 'The Lumen Academy has studied the aurora for three centuries and reached no conclusion. Except Mira. But nobody listens to Mira.', 'L\'Accademia di Lumen studia l\'aurora da tre secoli e non è arrivata a nessuna conclusione. Tranne Mira. Ma nessuno ascolta Mira.', 'La Academia de Lumen estudia la aurora desde hace tres siglos y no ha llegado a ninguna conclusión. Salvo Mira. Pero nadie escucha a Mira.', 'ルーメン学院は三百年オーロラを研究して、何の結論も出していない。ミラ以外はね。でも誰もミラの話を聞かないんだ。')
    ])
  ];

  S.npc_crianca_porto = [
    IF(fl('griffin_obtained'), [
      say('aldea', 'happy', 'Você é o moço do grifo! Ele faz cocô voando? Onde cai? Preciso saber!', 'You\'re the griffin guy! Does he poop while flying? Where does it land? I need to know!', 'Sei il ragazzo del grifone! Fa la cacca mentre vola? Dove cade? Devo saperlo!', '¡Eres el chico del grifo! ¿Hace caca volando? ¿Dónde cae? ¡Necesito saberlo!', 'グリフォンのお兄ちゃんだ！飛びながらうんちする？どこに落ちるの？知りたい！')
    ], [
      say('aldea', 'neutral', 'Minha mãe diz que a aurora é o céu cantando de saudade. Saudade de quê, eu não sei.', 'My mum says the aurora is the sky singing because it misses something. Misses what, I don\'t know.', 'La mia mamma dice che l\'aurora è il cielo che canta di nostalgia. Nostalgia di cosa, non lo so.', 'Mi mamá dice que la aurora es el cielo cantando de añoranza. Añoranza de qué, no lo sé.', 'お母さんが言うには、オーロラは空が恋しくて歌ってるんだって。何が恋しいのかは知らないけど。')
    ])
  ];

  S.npc_aldeao_porto = [
    IF(fl('varrick_defeated'), [
      say('aldeao', 'happy', 'A Guarda Rubra foi embora do porto! Disseram que o capitão caiu. Os preços até baixaram. Menos no Pino, claro.', 'The Red Guard left the port! They say the captain fell. Prices even went down. Except at Pino\'s, of course.', 'La Guardia Rossa ha lasciato il porto! Dicono che il capitano sia caduto. Anche i prezzi sono scesi. Tranne da Pino, ovvio.', '¡La Guardia Roja se fue del puerto! Dicen que el capitán cayó. Hasta bajaron los precios. Menos en lo de Pino, claro.', '紅衛兵が港から出ていった！隊長が倒れたらしい。物価まで下がったよ。ピーノの店以外はね。')
    ], [
      say('aldeao', 'sad', 'A Guarda Rubra leva quem fica doente de cinza. Dizem que é para tratamento, no norte. Ninguém volta do tratamento.', 'The Red Guard takes anyone who gets ash-sick. They say it\'s for treatment, up north. Nobody comes back from the treatment.', 'La Guardia Rossa si porta via chi si ammala di cenere. Dicono per curarli, al nord. Nessuno torna dalla cura.', 'La Guardia Roja se lleva a quien enferma de ceniza. Dicen que es para tratarlos, en el norte. Nadie vuelve del tratamiento.', '紅衛兵は灰の病にかかった者を連れていく。北で治療するんだと。治療から戻った者はいない。')
    ])
  ];

  S.npc_rosa = [
    sideQuest({
      id: 'sq_contas_rosa',
      offer: [
        say('rosa', 'angry', 'Sopa grátis para quem chora, porrada para quem não paga. Dois caloteiros me devem: o Gaspar, que vive no cais, e aquele marinheiro mentiroso das docas.', 'Free soup for those who cry, a thrashing for those who don\'t pay. Two deadbeats owe me: Gaspar, who lives on the quay, and that lying sailor at the docks.', 'Zuppa gratis a chi piange, botte a chi non paga. Due scrocconi mi devono soldi: Gaspar, che vive sul molo, e quel marinaio bugiardo dei moli.', 'Sopa gratis para quien llora, palos para quien no paga. Dos morosos me deben: Gaspar, que vive en el muelle, y ese marinero mentiroso de los muelles.', '泣く者にはタダのスープ、払わない者には拳骨。ツケを溜めてるのが二人いる。波止場に住んでるガスパールと、あのほら吹き船乗りさ。'),
        say('rosa', 'neutral', 'Cobra os dois para mim? Eu pagaria um capanga, mas você tem cara de quem cobra com educação.', 'Collect from both for me? I\'d hire a thug, but you look like someone who collects politely.', 'Riscuoti da entrambi per me? Assumerei uno scagnozzo, ma hai la faccia di chi riscuote con educazione.', '¿Les cobras a los dos por mí? Contrataría a un matón, pero tienes cara de cobrar con educación.', '二人から取り立ててくれないかい？チンピラを雇ってもいいけど、あんたは礼儀正しく取り立てそうな顔してる。')
      ],
      accept: [say('aren', 'neutral', 'Com educação. E com a Sef, caso a educação falhe.', 'Politely. And with Sef, in case politeness fails.', 'Con educazione. E con Sef, nel caso l\'educazione fallisca.', 'Con educación. Y con Sef, por si la educación falla.', '礼儀正しくね。それが駄目なら、セフもいるし。')],
      decline: [say('rosa', 'neutral', 'Então peça uma sopa e não me faça perder tempo.', 'Then order some soup and don\'t waste my time.', 'Allora ordina una zuppa e non farmi perdere tempo.', 'Entonces pide una sopa y no me hagas perder el tiempo.', 'じゃあスープでも頼んで、時間を無駄にさせないでおくれ。')],
      active: [say('rosa', 'neutral', 'Ainda falta cobrar. O Gaspar fica no cais, ao sul. O marinheiro anda pelas docas contando lorota.', 'You still have collecting to do. Gaspar is on the quay to the south. The sailor wanders the docks telling tall tales.', 'Devi ancora riscuotere. Gaspar sta sul molo a sud. Il marinaio gira per i moli raccontando frottole.', 'Todavía te falta cobrar. Gaspar está en el muelle, al sur. El marinero anda por los muelles contando patrañas.', 'まだ取り立てが残ってるよ。ガスパールは南の波止場、船乗りは波止場でほら話をしてる。')],
      doneFirst: [
        say('rosa', 'happy', 'Cobrou os dois! E ainda trouxe o Gaspar sorrindo? Que bruxaria é essa? Tome, duas tendas. E sua sopa é grátis para sempre. Não espalhe.', 'You collected from both! And brought Gaspar back smiling? What sorcery is this? Here, two tents. And your soup is free forever. Don\'t spread it around.', 'Hai riscosso da entrambi! E hai pure fatto sorridere Gaspar? Che stregoneria è questa? Tieni, due tende. E la tua zuppa è gratis per sempre. Non dirlo in giro.', '¡Les cobraste a los dos! ¿Y encima Gaspar sonríe? ¿Qué brujería es esta? Toma, dos tiendas. Y tu sopa es gratis para siempre. No lo vayas contando.', '二人とも払わせたのかい！しかもガスパールが笑ってるって？どんな魔法だい。ほら、テントを二つ。あんたのスープは一生タダだ。言いふらすんじゃないよ。')
      ],
      doneAfter: [say('rosa', 'happy', 'Meu melhor cobrador. E o único que eu deixaria namorar minha sobrinha. Ela não existe, mas é a intenção que conta.', 'My best debt collector. And the only one I\'d let court my niece. She doesn\'t exist, but it\'s the thought that counts.', 'Il mio miglior esattore. E l\'unico a cui lascerei corteggiare mia nipote. Non esiste, ma è il pensiero che conta.', 'Mi mejor cobrador. Y el único al que dejaría cortejar a mi sobrina. No existe, pero lo que cuenta es la intención.', '最高の取り立て屋だよ。姪っ子と付き合わせてもいいのはあんただけさ。姪なんていないけど、気持ちの問題だよ。')]
    }),
    {
      choice: [
        op([
          { heal: true },
          { sfx: 'heal' },
          say('rosa', 'happy', 'Sopa de peixe, pão e uma cama que não balança. Descanse, menino. Amanhã o mundo continua quebrado, mas você vai estar inteiro.', 'Fish soup, bread and a bed that doesn\'t rock. Rest, boy. Tomorrow the world is still broken, but you\'ll be whole.', 'Zuppa di pesce, pane e un letto che non dondola. Riposa, ragazzo. Domani il mondo sarà ancora rotto, ma tu sarai intero.', 'Sopa de pescado, pan y una cama que no se mece. Descansa, chico. Mañana el mundo sigue roto, pero tú estarás entero.', '魚のスープとパン、それに揺れないベッド。お休み、坊や。明日も世界は壊れたままだけど、あんたは元気になってるさ。'),
          { save: true }
        ], 'Descansar (sopa e cama)', 'Rest (soup and bed)', 'Riposare (zuppa e letto)', 'Descansar (sopa y cama)', '休む（スープとベッド）'),
        { text: BYE_OPT, then: [] }
      ]
    }
  ];

  S.npc_bartolomeu = [
    IF([qs('sq_sardinhas', 'done'), fl('sq_sardinhas_agradecido')], [
      IF(qs('mq10_ruinas', 'done'), [
        IF(qs('sq_nona_vida', 'none'), [
          say('bartolomeu', 'neutral', 'Vivi oito vidas, menino. Esta é a nona. E antes que ela acabe, preciso de uma última profecia cumprida.', 'I have lived eight lives, boy. This is the ninth. And before it ends, I need one last prophecy fulfilled.', 'Ho vissuto otto vite, ragazzo. Questa è la nona. E prima che finisca, ho bisogno che si compia un\'ultima profezia.', 'He vivido ocho vidas, muchacho. Esta es la novena. Y antes de que acabe, necesito que se cumpla una última profecía.', '吾輩は八つの生を生きた。これが九つ目だ。終わる前に、最後の予言をひとつ成就させねばならん。'),
          say('bartolomeu', 'sad', 'Nas profundezas do Santuário do Véu dorme o Devorador de Auroras. Ele comeu o céu de três mundos antes deste. Eu vi. Eu estava lá, em outra vida.', 'In the depths of the Sanctum of the Veil sleeps the Aurora Devourer. It ate the sky of three worlds before this one. I saw it. I was there, in another life.', 'Nelle profondità del Santuario del Velo dorme il Divoratore di Aurore. Ha divorato il cielo di tre mondi prima di questo. L\'ho visto. C\'ero, in un\'altra vita.', 'En las profundidades del Santuario del Velo duerme el Devorador de Auroras. Se comió el cielo de tres mundos antes que este. Lo vi. Estaba allí, en otra vida.', 'ヴェールの聖域の深くに、オーロラを喰らう者が眠っている。この世界の前に、三つの世界の空を喰らった。吾輩は見た。別の生で、そこにいたのだ。'),
          say('bartolomeu', 'determined', 'Acabe com ele, e minha nona vida terá valido a pena. Aceita?', 'End it, and my ninth life will have been worth it. Do you accept?', 'Ponigli fine, e la mia nona vita sarà valsa la pena. Accetti?', 'Acaba con él, y mi novena vida habrá valido la pena. ¿Aceptas?', 'あれを倒せば、吾輩の九つ目の生にも意味があったことになる。引き受けるか？'),
          yn([
            { quest: 'sq_nona_vida' },
            { questNotify: { type: 'talk', npc: 'bartolomeu' } },
            say('bartolomeu', 'neutral', 'A profecia diz: "Quando a irmã despertar e o monge cair, o devorador abrirá os olhos." Esteja pronto. É o inimigo mais terrível que existe. Fora um cachorro molhado.', 'The prophecy says: "When the sister wakes and the monk falls, the devourer shall open its eyes." Be ready. It is the most terrible foe there is. Apart from a wet dog.', 'La profezia dice: "Quando la sorella si sveglierà e il monaco cadrà, il divoratore aprirà gli occhi." Sii pronto. È il nemico più terribile che esista. A parte un cane bagnato.', 'La profecía dice: "Cuando la hermana despierte y el monje caiga, el devorador abrirá los ojos." Prepárate. Es el enemigo más terrible que existe. Salvo un perro mojado.', '予言にいわく。「姉が目覚め、修道士が倒れしとき、喰らう者は目を開く」覚悟せよ。この世で最も恐ろしい敵だ。濡れた犬を除けばな。')
          ], [
            say('bartolomeu', 'neutral', 'Gatos sabem esperar. É a única coisa que fazemos melhor que dormir.', 'Cats know how to wait. It\'s the only thing we do better than sleep.', 'I gatti sanno aspettare. È l\'unica cosa che facciamo meglio che dormire.', 'Los gatos sabemos esperar. Es lo único que hacemos mejor que dormir.', '猫は待つことを知っている。眠ること以外で唯一得意なことだ。')
          ])
        ], [
          IF(qs('sq_nona_vida', 'active'), [
            IF(fl('devorador_derrotado'), [
              say('bartolomeu', 'surprised', 'Você o enfrentou... mas meu bigode ainda treme. Ele se refez das próprias cinzas. Volte ao fundo do santuário.', 'You faced it... but my whiskers still tremble. It remade itself from its own ashes. Return to the depths of the sanctum.', 'L\'hai affrontato... ma i miei baffi tremano ancora. Si è ricomposto dalle sue ceneri. Torna nelle profondità del santuario.', 'Lo enfrentaste... pero mis bigotes aún tiemblan. Se rehízo de sus propias cenizas. Vuelve a lo más hondo del santuario.', '戦ったか……だが吾輩の髭はまだ震えておる。奴は己の灰から蘇った。聖域の奥へ戻れ。'),
              set('devorador_derrotado', false)
            ], [
              say('bartolomeu', 'neutral', 'O Devorador dorme a oeste do salão central do santuário. Leve elixires. E sardinhas, por via das dúvidas.', 'The Devourer sleeps west of the sanctum\'s central hall. Bring elixirs. And sardines, just in case.', 'Il Divoratore dorme a ovest della sala centrale del santuario. Porta elisir. E sardine, non si sa mai.', 'El Devorador duerme al oeste de la sala central del santuario. Lleva elixires. Y sardinas, por si acaso.', '喰らう者は聖域の中央広間の西に眠る。エリクサーを持っていけ。念のため、イワシもな。')
            ])
          ], [
            IF(fl('sq_nona_vida_agradecido', false), [
              say('bartolomeu', 'happy', 'Feito. Minha nona vida está completa. Não, eu não vou morrer agora. Vou dormir. Por uns dez anos. Leve o grifo da aurora: ele obedece a quem o céu escolheu.', 'Done. My ninth life is complete. No, I am not dying now. I am going to sleep. For ten years or so. Take the aurora griffin: it obeys the one the sky has chosen.', 'Fatto. La mia nona vita è completa. No, non sto per morire. Vado a dormire. Per una decina d\'anni. Prendi il grifone dell\'aurora: obbedisce a chi il cielo ha scelto.', 'Hecho. Mi novena vida está completa. No, no voy a morir ahora. Voy a dormir. Unos diez años. Llévate el grifo de la aurora: obedece a quien el cielo eligió.', '成就した。吾輩の九つ目の生は完成だ。いや、死ぬわけではない。眠るのだ。十年ほどな。オーロラのグリフォンを連れていけ。空に選ばれし者に従う。'),
              set('sq_nona_vida_agradecido')
            ], [
              say('bartolomeu', 'neutral', 'Zzz... sardinha... zzz... profecia... zzz...', 'Zzz... sardine... zzz... prophecy... zzz...', 'Zzz... sardina... zzz... profezia... zzz...', 'Zzz... sardina... zzz... profecía... zzz...', 'ぐう……イワシ……ぐう……予言……ぐう……')
            ])
          ])
        ])
      ], [
        say('bartolomeu', 'neutral', 'Uma profecia grátis, porque hoje estou generoso: cuidado com a mão que cura e o céu que cai. Às vezes são a mesma.', 'A free prophecy, because I feel generous today: beware the hand that heals and the sky that falls. Sometimes they are the same.', 'Una profezia gratis, perché oggi sono generoso: guardati dalla mano che cura e dal cielo che cade. A volte sono la stessa cosa.', 'Una profecía gratis, porque hoy me siento generoso: cuidado con la mano que cura y el cielo que cae. A veces son lo mismo.', '今日は気前がいいから予言をタダでやろう。癒やす手と、落ちる空に気をつけよ。ときにそれは同じものだ。')
      ])
    ], sideQuest({
      id: 'sq_sardinhas',
      offer: [
        say('bartolomeu', 'neutral', 'Ah. O garoto do pingente partido. Eu sabia que você viria. Sou um gato oráculo. Eu sei de tudo. Principalmente quando estou com fome.', 'Ah. The boy with the broken pendant. I knew you would come. I am an oracle cat. I know everything. Especially when I am hungry.', 'Ah. Il ragazzo dal ciondolo spezzato. Sapevo che saresti venuto. Sono un gatto oracolo. So tutto. Soprattutto quando ho fame.', 'Ah. El muchacho del colgante roto. Sabía que vendrías. Soy un gato oráculo. Lo sé todo. Sobre todo cuando tengo hambre.', 'ほう。割れたペンダントの小僧か。来ると知っておったぞ。吾輩は予言猫。何でも知っておる。特に腹が減っているときはな。'),
        say('bartolomeu', 'neutral', 'Traga-me as melhores sardinhas da Marisa e eu lhe darei uma profecia de verdade. Negócio justo?', 'Bring me Marisa\'s finest sardines and I shall give you a true prophecy. Fair deal?', 'Portami le migliori sardine di Marisa e ti darò una vera profezia. Affare fatto?', 'Tráeme las mejores sardinas de Marisa y te daré una profecía de verdad. ¿Trato justo?', 'マリーザの最上のイワシを持ってくれば、本物の予言を授けよう。悪くない取引だろう？')
      ],
      accept: [say('sef', 'smirk', 'Um gato chantagista. Finalmente alguém do meu nível.', 'A blackmailing cat. Finally someone at my level.', 'Un gatto ricattatore. Finalmente qualcuno al mio livello.', 'Un gato chantajista. Por fin alguien de mi nivel.', 'ゆすり屋の猫か。やっとあたしと同じレベルの奴に会えた。')],
      decline: [say('bartolomeu', 'neutral', 'Prevejo que você vai voltar. Os gatos sempre têm razão. É exaustivo.', 'I foresee that you will be back. Cats are always right. It is exhausting.', 'Prevedo che tornerai. I gatti hanno sempre ragione. È sfiancante.', 'Preveo que volverás. Los gatos siempre tienen razón. Es agotador.', 'お前は戻ってくると予見する。猫はいつも正しい。疲れるものだ。')],
      active: [say('bartolomeu', 'neutral', 'A Marisa vende peixe nas docas. Sardinhas. As prateadas. Não aceito as foscas, sou um gato de princípios.', 'Marisa sells fish at the docks. Sardines. The silvery ones. I don\'t accept dull ones, I am a cat of principle.', 'Marisa vende pesce ai moli. Sardine. Quelle argentate. Non accetto quelle opache, sono un gatto di principi.', 'Marisa vende pescado en los muelles. Sardinas. Las plateadas. No acepto las opacas, soy un gato de principios.', 'マリーザは波止場で魚を売っておる。イワシだ。銀色のやつだぞ。くすんだのは受け取らん。吾輩は信念ある猫だ。')],
      doneFirst: [
        say('bartolomeu', 'happy', 'Hmmm. Prateadas. Perfeitas. Agora, a profecia.', 'Hmmm. Silvery. Perfect. Now, the prophecy.', 'Mmmh. Argentate. Perfette. Ora, la profezia.', 'Mmmm. Plateadas. Perfectas. Ahora, la profecía.', 'ふむ。銀色だ。完璧だ。では、予言を。'),
        say('bartolomeu', 'neutral', 'Vejo uma irmã dormindo num casulo de cinza, cantando baixinho para não esquecer quem é. E vejo alguém vestido de cinza que conhece a letra da canção.', 'I see a sister sleeping in a cocoon of ash, singing softly so as not to forget who she is. And I see someone dressed in grey who knows the words to the song.', 'Vedo una sorella che dorme in un bozzolo di cenere, cantando piano per non dimenticare chi è. E vedo qualcuno vestito di grigio che conosce le parole della canzone.', 'Veo a una hermana durmiendo en un capullo de ceniza, cantando bajito para no olvidar quién es. Y veo a alguien vestido de gris que conoce la letra de la canción.', '灰の繭で眠る姉が見える。自分が誰かを忘れぬよう、小さく歌っている。そして、その歌の詞を知る、灰色の衣の者が見える。'),
        say('aren', 'surprised', 'Ela está cantando? Ela está viva? Bartolomeu, quem é...', 'She is singing? She\'s alive? Bartolomeu, who is...', 'Sta cantando? È viva? Bartolomeu, chi è...', '¿Está cantando? ¿Está viva? Bartolomeu, quién es...', '歌ってる？生きてるの？バルトロメウ、誰が……'),
        say('bartolomeu', 'neutral', 'Profecias não têm notas de rodapé, menino. Agora, se me dá licença, vou lamber minha pata com grande dignidade.', 'Prophecies have no footnotes, boy. Now, if you\'ll excuse me, I shall lick my paw with great dignity.', 'Le profezie non hanno note a piè di pagina, ragazzo. Ora, se permetti, mi leccherò la zampa con grande dignità.', 'Las profecías no tienen notas al pie, muchacho. Ahora, si me disculpas, voy a lamerme la pata con gran dignidad.', '予言に注釈はないのだ、小僧。では失礼して、威厳をもって前足をなめるとしよう。')
      ],
      doneAfter: []
    }))
  ];

  S.npc_caelum_taverna = [
    say('caelum', 'happy', 'Aren! Que alegria. E vejo que trouxe amigos. Sentem-se, a Rosa faz um chá quase tão bom quanto o meu.', 'Aren! What a joy. And I see you brought friends. Sit down, Rosa makes a tea almost as good as mine.', 'Aren! Che gioia. E vedo che hai portato amici. Sedetevi, Rosa fa un tè quasi buono quanto il mio.', '¡Aren! Qué alegría. Y veo que trajiste amigos. Sentaos, Rosa hace un té casi tan bueno como el mío.', 'アレン！うれしいね。友達も一緒か。座りなさい、ローザのお茶は私のと同じくらい美味しいよ。'),
    say('sef', 'neutral', 'Hm. Ninguém é tão gentil de graça. O que você cobra, monge?', 'Hm. Nobody is this kind for free. What do you charge, monk?', 'Hm. Nessuno è così gentile gratis. Cosa fai pagare, monaco?', 'Hm. Nadie es tan amable gratis. ¿Qué cobras, monje?', 'ふーん。タダでそんなに親切な人はいない。何を取るの、お坊さん？'),
    say('caelum', 'smirk', 'Você tem razão, menina. Eu cobro em histórias. E a de vocês está ficando muito interessante.', 'You are right, girl. I charge in stories. And yours is becoming very interesting.', 'Hai ragione, ragazza. Mi faccio pagare in storie. E la vostra sta diventando molto interessante.', 'Tienes razón, muchacha. Cobro en historias. Y la vuestra se está poniendo muy interesante.', 'その通りだよ、お嬢さん。私の報酬は物語でね。君たちの物語は、とても面白くなってきた。'),
    IF(fl('golem_defeated', false), [
      say('caelum', 'neutral', 'O golem das cavernas é feito de cristal que bebe luz. O trovão o faz rachar. E a luz sagrada, ele devolve em dobro. Lembrem-se disso.', 'The golem in the caverns is made of crystal that drinks light. Thunder makes it crack. And holy light, it throws back twice as hard. Remember that.', 'Il golem delle caverne è fatto di cristallo che beve la luce. Il tuono lo fa incrinare. E la luce sacra, la restituisce raddoppiata. Ricordatelo.', 'El gólem de las cavernas está hecho de cristal que bebe luz. El trueno lo agrieta. Y la luz sagrada, la devuelve el doble de fuerte. Recordadlo.', '洞窟のゴーレムは光を飲む水晶でできている。雷でひびが入る。聖なる光は倍にして返してくるから、気をつけて。')
    ]),
    say('mira', 'neutral', 'O senhor sabe muito sobre a aurora, Irmão. O senhor acha que os Fragmentos podem reacendê-la?', 'You know a lot about the aurora, Brother. Do you think the Fragments can rekindle it?', 'Sai molto sull\'aurora, Fratello. Credi che i Frammenti possano riaccenderla?', 'Sabe mucho sobre la aurora, Hermano. ¿Cree que los Fragmentos pueden reavivarla?', 'オーロラにお詳しいんですね、修道士様。欠片でオーロラを灯し直せると思いますか？'),
    say('caelum', 'sad', 'Acho que tudo que se acende pode se apagar, mocinha. A pergunta certa não é "como reacender", mas "quem paga pela luz". Os livros nunca contam essa parte.', 'I think everything that is lit can go out, young lady. The right question is not "how to rekindle it", but "who pays for the light". The books never tell that part.', 'Penso che tutto ciò che si accende possa spegnersi, signorina. La domanda giusta non è "come riaccenderla", ma "chi paga per la luce". I libri non raccontano mai questa parte.', 'Creo que todo lo que se enciende puede apagarse, jovencita. La pregunta correcta no es "cómo reavivarla", sino "quién paga por la luz". Los libros nunca cuentan esa parte.', '灯るものはすべて消えうると思うよ、お嬢さん。正しい問いは「どう灯し直すか」ではなく、「その光の代価を誰が払うか」だ。本はその部分を決して書かない。'),
    say('mira', 'surprised', 'Isso... não está em nenhum livro que eu li.', 'That... isn\'t in any book I\'ve read.', 'Questo... non è in nessun libro che ho letto.', 'Eso... no está en ningún libro que haya leído.', 'それは……私が読んだどの本にも書いてありません。'),
    IF(fl('caelum_taverna_presente', false), [
      say('caelum', 'happy', 'Tome, para a estudiosa. Éter, para quando as palavras faltarem e a magia tiver que falar.', 'Here, for the scholar. Ether, for when words fail and magic has to speak.', 'Tieni, per la studiosa. Etere, per quando mancano le parole e deve parlare la magia.', 'Toma, para la erudita. Éter, para cuando falten las palabras y tenga que hablar la magia.', 'これを学者さんに。エーテルだ。言葉が尽きて、魔法が語らねばならないときのために。'),
      give('eter', 2),
      set('caelum_taverna_presente')
    ])
  ];

  S.npc_marinheiro_taverna = [
    say('marinheiro', 'neutral', 'Na Noite Cinzenta eu estava em alto-mar. O céu apagou e o mar ficou preto como tinta. Juro que vi um vulto de manto cinza andando sobre as ondas, em direção ao norte.', 'On the Grey Night I was out at sea. The sky went dark and the sea turned black as ink. I swear I saw a figure in a grey cloak walking on the waves, heading north.', 'Nella Notte Grigia ero in alto mare. Il cielo si spense e il mare divenne nero come inchiostro. Giuro di aver visto una figura in mantello grigio camminare sulle onde, verso nord.', 'En la Noche Gris yo estaba en alta mar. El cielo se apagó y el mar se volvió negro como tinta. Juro que vi una figura con manto gris caminando sobre las olas, hacia el norte.', '灰色の夜、俺は沖にいた。空が消えて、海は墨みたいに真っ黒になった。灰色のマントの影が、北へ向かって波の上を歩いてるのを見たんだ。誓ってもいい。'),
    say('marinheiro', 'smirk', 'Ninguém acredita. Também, eu conto a da lula gigante antes. Erro de estratégia.', 'Nobody believes me. Then again, I tell the giant squid one first. Strategic error.', 'Nessuno mi crede. Del resto, prima racconto quella del calamaro gigante. Errore di strategia.', 'Nadie me cree. Claro, primero cuento la del calamar gigante. Error de estrategia.', '誰も信じちゃくれない。まあ、先に巨大イカの話をしちまうからな。戦略ミスだ。')
  ];

  S.npc_aldea_taverna = [
    IF(fl('lyra_freed'), [
      say('aldea', 'happy', 'Dizem que alguém voltou das Ruínas Celestes depois de cinco anos. Se ela voltou, talvez meu irmão volte também.', 'They say someone came back from the Celestial Ruins after five years. If she came back, maybe my brother will too.', 'Dicono che qualcuno sia tornato dalle Rovine Celesti dopo cinque anni. Se è tornata lei, forse tornerà anche mio fratello.', 'Dicen que alguien volvió de las Ruinas Celestes después de cinco años. Si ella volvió, quizá mi hermano también vuelva.', '天空の遺跡から五年ぶりに誰かが帰ってきたって。あの人が帰れたなら、兄さんも帰ってくるかもしれない。')
    ], [
      say('aldea', 'neutral', 'A Rosa finge que é durona, mas guarda um pote de moedas para os órfãos da Noite Cinzenta. Eu vi. Não conte a ela.', 'Rosa pretends to be tough, but she keeps a jar of coins for the orphans of the Grey Night. I saw it. Don\'t tell her.', 'Rosa fa la dura, ma tiene un barattolo di monete per gli orfani della Notte Grigia. L\'ho visto. Non dirglielo.', 'Rosa se hace la dura, pero guarda un bote de monedas para los huérfanos de la Noche Gris. Lo vi. No se lo digas.', 'ローザは強がってるけど、灰色の夜の孤児たちのために小銭の壺を取ってあるの。見たのよ。本人には内緒ね。')
    ])
  ];

  S.npc_pino = [
    IF([qs('sq_divida_gaspar', 'active'), fl('pino_dica', false)], [
      say('pino', 'smirk', 'A dívida do Gaspar? Hmmm. Que coincidência. Os contrabandistas do Mão-Torta roubaram uma carga minha nas Cavernas de Cristal. No veio leste.', 'Gaspar\'s debt? Hmmm. What a coincidence. Crooked-Hand\'s smugglers stole a shipment of mine in the Crystal Caverns. In the east vein.', 'Il debito di Gaspar? Mmmh. Che coincidenza. I contrabbandieri di Mano-Storta mi hanno rubato un carico nelle Caverne di Cristallo. Nella vena est.', '¿La deuda de Gaspar? Mmmm. Qué coincidencia. Los contrabandistas de Mano-Torcida me robaron un cargamento en las Cavernas de Cristal. En la veta este.', 'ガスパールの借金？ふむふむ。偶然だねえ。水晶洞窟の東の鉱脈で、曲がり手の密輸団に積み荷を盗まれたんだ。'),
      say('pino', 'happy', 'Recuperem e eu... reconsidero. Talvez perdoe. Parcialmente. Com juros simbólicos. Muito simbólicos. Quase invisíveis.', 'Recover it and I shall... reconsider. Perhaps forgive. Partially. With symbolic interest. Very symbolic. Almost invisible.', 'Recuperatelo e io... riconsidererò. Forse perdonerò. Parzialmente. Con interessi simbolici. Molto simbolici. Quasi invisibili.', 'Recuperadlo y yo... reconsideraré. Quizá perdone. Parcialmente. Con intereses simbólicos. Muy simbólicos. Casi invisibles.', '取り返してくれたら……考え直そう。帳消しにするかも。一部ね。利子は形だけ。ほんとに形だけ。ほとんど見えないくらい。'),
      say('sef', 'angry', 'Perdoa tudo, Pino. Ou eu conto para a cidade onde você guarda o segundo cofre.', 'You forgive all of it, Pino. Or I tell the town where you keep the second safe.', 'Perdoni tutto, Pino. O dico alla città dove tieni la seconda cassaforte.', 'Lo perdonas todo, Pino. O le cuento a la ciudad dónde guardas la segunda caja fuerte.', '全部帳消しにしな、ピーノ。じゃないと二つ目の金庫の場所を町中にバラすよ。'),
      say('pino', 'surprised', 'S-Sef?! Tudo. Perdoo tudo. Que dia lindo para ser generoso!', 'S-Sef?! All of it. I forgive all of it. What a lovely day to be generous!', 'S-Sef?! Tutto. Perdono tutto. Che bella giornata per essere generosi!', '¡¿S-Sef?! Todo. Lo perdono todo. ¡Qué día tan bonito para ser generoso!', 'セ、セフ？！全部。全部帳消しにするよ。気前よくするには最高の日だねえ！'),
      set('pino_dica')
    ], [
      IF(qs('sq_divida_gaspar', 'done'), [
        say('pino', 'sad', 'Perdoei a dívida do Gaspar. Estou de luto pelo meu dinheiro. Compre algo para me consolar. De preferência, algo caro.', 'I forgave Gaspar\'s debt. I am in mourning for my money. Buy something to console me. Preferably something expensive.', 'Ho perdonato il debito di Gaspar. Sono in lutto per i miei soldi. Compra qualcosa per consolarmi. Preferibilmente qualcosa di caro.', 'Perdoné la deuda de Gaspar. Estoy de luto por mi dinero. Compra algo para consolarme. Preferiblemente algo caro.', 'ガスパールの借金を帳消しにした。私のお金の喪に服してるところだよ。慰めに何か買っておくれ。できれば高いものをね。')
      ], [
        say('pino', 'happy', 'Cliente novo! Cliente lindo! Aqui no Empório, tudo é original. Exceto o que é cópia. Mas a cópia também é original, de certo ponto de vista.', 'New customer! Lovely customer! Here at the Emporium, everything is genuine. Except the copies. But the copies are also genuine, from a certain point of view.', 'Cliente nuovo! Cliente bellissimo! Qui all\'Emporio tutto è originale. Tranne le copie. Ma anche le copie sono originali, da un certo punto di vista.', '¡Cliente nuevo! ¡Cliente precioso! Aquí en el Emporio todo es original. Salvo las copias. Pero las copias también son originales, desde cierto punto de vista.', '新しいお客様！素敵なお客様！当店の品はすべて本物。偽物を除けばね。でも偽物も、ある意味では本物なんだよ。')
      ])
    ]),
    shopMenu('emporio_pino', [
      IF(fl('varrick_defeated'), [
        say('pino', 'sad', 'Sim, eu vendia suprimentos para a Guarda Rubra. Negócios são negócios! ...Está bem, está bem. Eu doei os lucros para os refugiados. Parte deles. Uma parte pequena.', 'Yes, I sold supplies to the Red Guard. Business is business! ...All right, all right. I donated the profits to the refugees. Some of them. A small part.', 'Sì, vendevo rifornimenti alla Guardia Rossa. Gli affari sono affari! ...Va bene, va bene. Ho donato i profitti ai profughi. Una parte. Una piccola parte.', 'Sí, vendía suministros a la Guardia Roja. ¡Los negocios son negocios! ...Vale, vale. Doné las ganancias a los refugiados. Parte. Una parte pequeña.', 'ええ、紅衛兵に物資を売ってましたよ。商売は商売！……わかった、わかった。儲けは難民に寄付したよ。一部ね。ほんの一部。')
      ], [
        say('pino', 'smirk', 'Dizem que eu guardo meu coração num cofre. Mentira. O cofre é para o dinheiro. O coração eu vendi faz tempo, com ótimo lucro.', 'They say I keep my heart in a safe. Lies. The safe is for money. I sold my heart long ago, at an excellent profit.', 'Dicono che tengo il cuore in una cassaforte. Bugie. La cassaforte è per i soldi. Il cuore l\'ho venduto tempo fa, con un ottimo guadagno.', 'Dicen que guardo el corazón en una caja fuerte. Mentira. La caja fuerte es para el dinero. El corazón lo vendí hace tiempo, con excelente beneficio.', '心臓を金庫にしまってるって噂だろう？嘘さ。金庫はお金用。心臓はとっくに売ったよ、大儲けでね。')
      ])
    ])
  ];

  S.npc_zeferina = [
    IF(fl('golem_defeated'), sideQuest({
      id: 'sq_receita_zeferina',
      offer: [
        say('zeferina', 'neutral', 'Você. Sim, você, com cara de herói cansado. Estou preparando um incenso que restaura a mana de um mago em plena batalha. Faltam dois ingredientes.', 'You. Yes, you, with the tired-hero face. I am brewing an incense that restores a mage\'s mana mid-battle. I am missing two ingredients.', 'Tu. Sì, tu, con la faccia da eroe stanco. Sto preparando un incenso che ripristina il mana di un mago in piena battaglia. Mi mancano due ingredienti.', 'Tú. Sí, tú, con cara de héroe cansado. Estoy preparando un incienso que restaura el maná de un mago en plena batalla. Me faltan dos ingredientes.', 'あなた。そう、疲れた英雄みたいな顔のあなた。戦闘中に魔術師のマナを回復する香を調合してるの。材料が二つ足りないのよ。'),
        say('zeferina', 'neutral', 'Essência de quatro Espíritos da Geada, dos Picos Gélidos, e pó da carapaça de três Escaravelhos Prismáticos, das cavernas. Simples. Para mim.', 'Essence from four Frost Spirits in the Frostbitten Peaks, and shell dust from three Prismatic Beetles in the caverns. Simple. For me.', 'Essenza di quattro Spiriti del Gelo dei Picchi Gelidi, e polvere di carapace di tre Scarabei Prismatici delle caverne. Semplice. Per me.', 'Esencia de cuatro Espíritus de la Escarcha de los Picos Gélidos, y polvo del caparazón de tres Escarabajos Prismáticos de las cavernas. Sencillo. Para mí.', '凍てつく峰の霜の精霊四体の精髄と、洞窟のプリズム甲虫三匹の殻の粉。簡単でしょ。私にとってはね。')
      ],
      accept: [say('mira', 'happy', 'Um incenso de mana! Posso ver a receita depois? Só para fins acadêmicos. E práticos. Muito práticos.', 'A mana incense! May I see the recipe afterwards? Purely for academic purposes. And practical ones. Very practical.', 'Un incenso di mana! Posso vedere la ricetta dopo? Solo a fini accademici. E pratici. Molto pratici.', '¡Un incienso de maná! ¿Puedo ver la receta después? Solo con fines académicos. Y prácticos. Muy prácticos.', 'マナの香！あとでレシピを見せてもらえますか？学術目的だけです。あと実用目的も。とっても実用的な。')],
      decline: [say('zeferina', 'neutral', 'Então não toque em nada e compre alguma coisa.', 'Then touch nothing and buy something.', 'Allora non toccare niente e compra qualcosa.', 'Entonces no toques nada y compra algo.', 'じゃあ何にも触らないで、何か買っていって。')],
      active: [say('zeferina', 'neutral', 'Espíritos da Geada nos picos. Escaravelhos Prismáticos nas cavernas. E pare de olhar para o frasco que canta. Ele é tímido.', 'Frost Spirits on the peaks. Prismatic Beetles in the caverns. And stop staring at the singing flask. It\'s shy.', 'Spiriti del Gelo sui picchi. Scarabei Prismatici nelle caverne. E smettila di fissare la fiala che canta. È timida.', 'Espíritus de la Escarcha en los picos. Escarabajos Prismáticos en las cavernas. Y deja de mirar el frasco que canta. Es tímido.', '霜の精霊は峰に、プリズム甲虫は洞窟に。それと歌う瓶をじろじろ見ないで。恥ずかしがり屋なの。')],
      doneFirst: [
        say('zeferina', 'happy', 'Perfeito! Sente esse cheiro? É mana pura e um leve toque de canela. A canela é minha assinatura. Leve este manto e algumas doses. Você mereceu.', 'Perfect! Smell that? Pure mana with a hint of cinnamon. The cinnamon is my signature. Take this robe and a few doses. You earned them.', 'Perfetto! Senti questo profumo? Mana puro e un tocco di cannella. La cannella è la mia firma. Prendi questo mantello e qualche dose. Te le sei meritate.', '¡Perfecto! ¿Hueles eso? Maná puro y un toque de canela. La canela es mi firma. Llévate este manto y unas dosis. Te las ganaste.', '完璧！この香り、わかる？純粋なマナに、ほんのりシナモン。シナモンは私のサインよ。このローブと何回分か持っていって。あなたにはその価値がある。')
      ],
      doneAfter: [say('zeferina', 'neutral', 'O frasco que canta perguntou por você. Não sei o que você fez, mas ele agora só canta músicas tristes.', 'The singing flask asked about you. I don\'t know what you did, but now it only sings sad songs.', 'La fiala che canta ha chiesto di te. Non so cosa tu abbia fatto, ma ora canta solo canzoni tristi.', 'El frasco que canta preguntó por ti. No sé qué hiciste, pero ahora solo canta canciones tristes.', '歌う瓶があなたのことを聞いてたわ。何をしたか知らないけど、今は悲しい歌しか歌わないの。')]
    }), [
      say('zeferina', 'neutral', 'Poções, pergaminhos e conselhos que ninguém pediu. O conselho de hoje: nunca confie num chá oferecido por um estranho. A não ser o meu.', 'Potions, scrolls and advice nobody asked for. Today\'s advice: never trust tea offered by a stranger. Except mine.', 'Pozioni, pergamene e consigli che nessuno ha chiesto. Il consiglio di oggi: mai fidarsi di un tè offerto da uno sconosciuto. Tranne il mio.', 'Pociones, pergaminos y consejos que nadie pidió. El consejo de hoy: nunca confíes en un té ofrecido por un extraño. Salvo el mío.', '薬に巻物、それに誰も頼んでない助言。今日の助言。見知らぬ人が出すお茶は信用しないこと。私のは別だけど。')
    ]),
    shopMenu('botica_zeferina', [
      say('zeferina', 'neutral', 'Meu chapéu? É maior que minha paciência, sim. Mas a paciência é que precisa crescer, não o chapéu.', 'My hat? Yes, it is bigger than my patience. But it is the patience that needs to grow, not the hat.', 'Il mio cappello? Sì, è più grande della mia pazienza. Ma è la pazienza che deve crescere, non il cappello.', '¿Mi sombrero? Sí, es más grande que mi paciencia. Pero es la paciencia la que tiene que crecer, no el sombrero.', '私の帽子？ええ、忍耐より大きいわ。でも大きくなるべきなのは忍耐のほうで、帽子じゃないの。')
    ])
  ];

  S.npc_estudante_loja = [
    say('estudante', 'neutral', 'Estou economizando para um tomo da sabedoria. O Pino diz que o preço sobe toda vez que eu entro. Já entrei onze vezes.', 'I\'m saving up for a tome of wisdom. Pino says the price goes up every time I come in. I\'ve come in eleven times.', 'Sto risparmiando per un tomo della saggezza. Pino dice che il prezzo sale ogni volta che entro. Sono entrato undici volte.', 'Estoy ahorrando para un tomo de sabiduría. Pino dice que el precio sube cada vez que entro. Ya entré once veces.', '知恵の書のために貯金してるんだ。ピーノは僕が店に入るたびに値段が上がるって言う。もう十一回入った。')
  ];

  S.npc_mineiro = [
    IF(fl('golem_defeated'), [
      say('aldeao', 'happy', 'O cristal parou de cantar à noite! Vou voltar a cavar. Com cuidado. E com uma vela a mais.', 'The crystal stopped singing at night! I\'m going back to digging. Carefully. And with an extra candle.', 'Il cristallo ha smesso di cantare di notte! Torno a scavare. Con cautela. E con una candela in più.', '¡El cristal dejó de cantar de noche! Vuelvo a cavar. Con cuidado. Y con una vela de más.', '夜に水晶が歌わなくなった！また掘りに戻るよ。気をつけてな。ろうそくを一本多めに持って。')
    ], [
      say('aldeao', 'sad', 'No fundo da caverna, ao norte, tem um golem que brilha como o céu. Ele protege uma pedra que pulsa. Três dos meus amigos tentaram pegá-la.', 'Deep in the cave, to the north, there is a golem that shines like the sky. It guards a stone that pulses. Three of my friends tried to take it.', 'In fondo alla caverna, a nord, c\'è un golem che brilla come il cielo. Protegge una pietra che pulsa. Tre miei amici hanno provato a prenderla.', 'Al fondo de la cueva, al norte, hay un gólem que brilla como el cielo. Protege una piedra que late. Tres amigos míos intentaron cogerla.', '洞窟の奥、北のほうに空みたいに光るゴーレムがいる。脈打つ石を守ってるんだ。仲間が三人、それを取ろうとした。'),
      say('aldeao', 'neutral', 'E no veio leste se escondem uns contrabandistas. Não sei qual dos dois é pior. Pelo menos o golem não cobra pedágio.', 'And some smugglers hide in the east vein. I don\'t know which is worse. At least the golem doesn\'t charge a toll.', 'E nella vena est si nascondono dei contrabbandieri. Non so quale dei due sia peggio. Almeno il golem non chiede pedaggio.', 'Y en la veta este se esconden unos contrabandistas. No sé cuál de los dos es peor. Al menos el gólem no cobra peaje.', 'それに東の鉱脈には密輸人が隠れてる。どっちがひどいかわからん。少なくともゴーレムは通行料を取らない。')
    ])
  ];

  S.ev_mira_cavernas = [
    nar('A escuridão é tão densa que parece ter peso. Mira para de andar e segura a manga de Aren.', 'The darkness is so thick it seems to have weight. Mira stops walking and grips Aren\'s sleeve.', 'L\'oscurità è così fitta che sembra avere un peso. Mira si ferma e afferra la manica di Aren.', 'La oscuridad es tan densa que parece tener peso. Mira deja de andar y agarra la manga de Aren.', '闇が重さを持つほど濃い。ミラは立ち止まり、アレンの袖をつかんだ。'),
    say('mira', 'sad', 'Eu... tenho medo do escuro. Desde pequena. Os outros alunos me trancavam na biblioteca à noite. Achavam engraçado.', 'I... I\'m afraid of the dark. Since I was little. The other students used to lock me in the library at night. They thought it was funny.', 'Io... ho paura del buio. Fin da piccola. Gli altri studenti mi chiudevano in biblioteca di notte. Lo trovavano divertente.', 'Yo... le tengo miedo a la oscuridad. Desde pequeña. Los otros alumnos me encerraban en la biblioteca de noche. Les parecía gracioso.', 'わたし……暗いのが怖いんです。小さい頃から。他の生徒たちに夜の図書館に閉じ込められて。面白がってたんです。'),
    say('aren', 'neutral', 'Então hoje você não está trancada. Está com a gente. E acho que você sabe fazer luz, não sabe?', 'Then today you\'re not locked in. You\'re with us. And I think you know how to make light, don\'t you?', 'Allora oggi non sei chiusa dentro. Sei con noi. E credo che tu sappia fare la luce, vero?', 'Entonces hoy no estás encerrada. Estás con nosotros. Y creo que sabes hacer luz, ¿no?', 'じゃあ今日は閉じ込められてない。僕たちと一緒だ。それに、ミラは光を作れるよね？'),
    { sfx: 'heal' },
    nar('Mira ergue o cajado. Uma pequena esfera de luz se acende e cresce, até as paredes de cristal refletirem mil estrelas.', 'Mira raises her staff. A small sphere of light kindles and grows, until the crystal walls reflect a thousand stars.', 'Mira alza il bastone. Una piccola sfera di luce si accende e cresce, finché le pareti di cristallo riflettono mille stelle.', 'Mira alza el bastón. Una pequeña esfera de luz se enciende y crece, hasta que las paredes de cristal reflejan mil estrellas.', 'ミラが杖を掲げる。小さな光の玉がともって大きくなり、水晶の壁が千の星を映し出した。'),
    say('mira', 'happy', 'Eu... sou a luz. Que estranho dizer isso em voz alta. E eu não gaguejei!', 'I... am the light. How strange to say that out loud. And I didn\'t stammer!', 'Io... sono la luce. Che strano dirlo ad alta voce. E non ho balbettato!', 'Yo... soy la luz. Qué raro decirlo en voz alta. ¡Y no tartamudeé!', 'わたし……光なんだ。声に出すと変な感じ。それに、どもらなかった！'),
    say('mira', 'neutral', 'Sabiam que antigamente havia sete guardiões da aurora? A cada geração, um deles se entregava à luz para mantê-la acesa. Simplesmente... virava aurora.', 'Did you know there used to be seven guardians of the aurora? Every generation, one of them gave themselves to the light to keep it burning. They simply... became aurora.', 'Sapevate che un tempo c\'erano sette custodi dell\'aurora? A ogni generazione, uno di loro si donava alla luce per tenerla accesa. Semplicemente... diventava aurora.', '¿Sabíais que antes había siete guardianes de la aurora? Cada generación, uno de ellos se entregaba a la luz para mantenerla encendida. Simplemente... se volvía aurora.', '昔、オーロラの守り手は七人いたって知ってました？世代ごとに一人が光に身を捧げて、灯を保ったんです。その人は……オーロラになったんです。'),
    say('mira', 'sad', 'Até que um deles, o sétimo, se recusou. O nome dele foi apagado de todos os registros. Ninguém sabe o que aconteceu com ele.', 'Until one of them, the seventh, refused. His name was erased from every record. No one knows what became of him.', 'Finché uno di loro, il settimo, si rifiutò. Il suo nome fu cancellato da tutti i registri. Nessuno sa cosa ne sia stato.', 'Hasta que uno de ellos, el séptimo, se negó. Su nombre fue borrado de todos los registros. Nadie sabe qué fue de él.', 'でもある時、七人目が拒んだんです。その名前はあらゆる記録から消されました。彼がどうなったのか、誰も知りません。'),
    say('aren', 'surprised', 'Se entregavam à luz... A Lyra era aprendiz das guardiãs. Mira, você acha que ela...', 'Gave themselves to the light... Lyra was an apprentice guardian. Mira, do you think she...', 'Si donavano alla luce... Lyra era apprendista custode. Mira, pensi che lei...', 'Se entregaban a la luz... Lyra era aprendiz de guardiana. Mira, ¿crees que ella...', '光に身を捧げた……リラは守り手の見習いだった。ミラ、姉さんも……？'),
    say('sef', 'neutral', 'Ei. Ninguém aqui vai virar luz nenhuma. Combinado? Eu não deixo.', 'Hey. Nobody here is turning into any light. Deal? I won\'t allow it.', 'Ehi. Nessuno qui diventerà luce. D\'accordo? Non lo permetto.', 'Eh. Aquí nadie se va a convertir en ninguna luz. ¿Trato? No lo permito.', 'ねえ。ここにいる誰も光になんかならない。いい？あたしが許さない。')
  ];

  S.ev_golem = [
    nar('No salão mais alto, sob uma cúpula de cristal, um gigante translúcido desperta. Em seu peito pulsa uma pedra cor de aurora.', 'In the highest hall, beneath a crystal dome, a translucent giant awakens. In its chest pulses a stone the colour of the aurora.', 'Nella sala più alta, sotto una cupola di cristallo, un gigante traslucido si risveglia. Nel suo petto pulsa una pietra color aurora.', 'En la sala más alta, bajo una cúpula de cristal, un gigante translúcido despierta. En su pecho late una piedra color aurora.', '最も高い広間、水晶の円蓋の下で、透き通った巨人が目を覚ます。その胸で、オーロラ色の石が脈打っている。'),
    say('mira', 'surprised', 'O Fragmento da Aurora! Está dentro dele! Trovão racha cristal... Eu li isso. Eu tenho certeza. Eu TENHO certeza!', 'The Aurora Fragment! It\'s inside him! Thunder cracks crystal... I read that. I\'m sure. I AM sure!', 'Il Frammento dell\'Aurora! È dentro di lui! Il tuono incrina il cristallo... L\'ho letto. Ne sono sicura. SONO sicura!', '¡El Fragmento de la Aurora! ¡Está dentro de él! El trueno agrieta el cristal... Lo leí. Estoy segura. ¡ESTOY segura!', 'オーロラの欠片！あの中にある！雷は水晶を割る……本で読んだ。確かです。絶対に確かです！'),
    {
      battle: { enemies: ['golem_cristal'], boss: true, bg: 'cave', canFlee: false },
      win: [
        nar('O golem se desfaz em mil estilhaços cintilantes. No meio deles, o Fragmento flutua, quente como uma mão.', 'The golem shatters into a thousand glittering shards. Among them the Fragment floats, warm as a hand.', 'Il golem si dissolve in mille schegge scintillanti. In mezzo a esse il Frammento fluttua, caldo come una mano.', 'El gólem se deshace en mil esquirlas brillantes. Entre ellas, el Fragmento flota, cálido como una mano.', 'ゴーレムは千のきらめく破片となって崩れた。その中で、欠片が手のぬくもりのように温かく浮かんでいる。'),
        set('golem_defeated'),
        nar('Quando Aren toca o Fragmento, o pingente partido em seu peito se acende. E, de muito longe, chega uma voz.', 'When Aren touches the Fragment, the broken pendant on his chest lights up. And from very far away, a voice arrives.', 'Quando Aren tocca il Frammento, il ciondolo spezzato sul suo petto si illumina. E da molto lontano arriva una voce.', 'Cuando Aren toca el Fragmento, el colgante roto en su pecho se ilumina. Y, desde muy lejos, llega una voz.', 'アレンが欠片に触れると、胸の割れたペンダントが光った。そして、はるか遠くから声が届いた。'),
        say('lyra', 'sad', '...Aren? É você? Não... não venha. Ele está ouvindo. Ele sempre está ouvindo...', '...Aren? Is that you? No... don\'t come. He is listening. He is always listening...', '...Aren? Sei tu? No... non venire. Lui sta ascoltando. Ascolta sempre...', '...¿Aren? ¿Eres tú? No... no vengas. Él está escuchando. Siempre está escuchando...', '……アレン？あなたなの？だめ……来ないで。あの人が聞いてる。いつも聞いてるの……'),
        say('aren', 'surprised', 'LYRA! Lyra, onde você está? LYRA!', 'LYRA! Lyra, where are you? LYRA!', 'LYRA! Lyra, dove sei? LYRA!', '¡LYRA! Lyra, ¿dónde estás? ¡LYRA!', 'リラ！リラ、どこにいるの？リラ！'),
        give('fragmento_aurora', 1),
        set('fragmento_visto'),
        say('aren', 'determined', 'Ela está viva. Cinco anos... e ela está viva. Eu ouvi. Vocês ouviram também, não ouviram?', 'She is alive. Five years... and she is alive. I heard her. You heard it too, didn\'t you?', 'È viva. Cinque anni... ed è viva. L\'ho sentita. L\'avete sentita anche voi, vero?', 'Está viva. Cinco años... y está viva. La oí. Vosotros también la oísteis, ¿verdad?', '生きてる。五年も経って……生きてるんだ。聞こえた。みんなにも聞こえたよね？'),
        say('brann', 'neutral', 'Ouvimos, garoto. E ouvimos o "ele" também. Não gostei desse "ele".', 'We heard, boy. And we heard the "he" too. I didn\'t like that "he".', 'Abbiamo sentito, ragazzo. E abbiamo sentito anche il "lui". Non mi è piaciuto quel "lui".', 'Lo oímos, chico. Y también oímos el "él". No me gustó ese "él".', '聞こえたさ、小僧。「あの人」ってのもな。気に入らねえ「あの人」だ。'),
        say('mira', 'determined', 'O Fragmento ressoa como os grifos ressoam com a tempestade. A Ilsa, do estábulo do porto, entende disso melhor do que ninguém. Vamos falar com ela.', 'The Fragment resonates the way griffins resonate with storms. Ilsa, at the port stable, understands that better than anyone. Let\'s talk to her.', 'Il Frammento risuona come i grifoni risuonano con la tempesta. Ilsa, alla scuderia del porto, lo capisce meglio di chiunque. Andiamo a parlarle.', 'El Fragmento resuena como los grifos resuenan con la tormenta. Ilsa, la del establo del puerto, lo entiende mejor que nadie. Vamos a hablar con ella.', '欠片はグリフォンが嵐に共鳴するように共鳴してる。港の厩舎のイルサなら誰よりもわかるはず。話しに行きましょう。'),
        say('mira', 'happy', 'E... eu não desmaiei. Nem depois.', 'And... I didn\'t faint. Not even afterwards.', 'E... non sono svenuta. Nemmeno dopo.', 'Y... no me desmayé. Ni siquiera después.', 'それに……気絶しなかった。あとでも。'),
        { journal: 'j_voz_lyra' }
      ],
      lose: [
        { heal: true },
        say('mira', 'hurt', 'Recuem! Eu seguro uma barreira! ...Precisamos de mais trovão. Ou de mais coragem. Ou dos dois.', 'Fall back! I\'ll hold a barrier! ...We need more thunder. Or more courage. Or both.', 'Ritirata! Tengo una barriera! ...Ci serve più tuono. O più coraggio. O entrambi.', '¡Retirada! ¡Sostengo una barrera! ...Necesitamos más trueno. O más valor. O ambos.', '下がって！結界を張ります！……もっと雷が要る。それか勇気が。両方かも。'),
        { warp: { map: 'cavernas_cristal', x: 25, y: 11, dir: 'down' } }
      ]
    }
  ];

  S.ev_cavernas_bloqueio = [
    IF(fl('golem_defeated', false), [
      say('aren', 'neutral', 'Uma luz enorme pulsa atrás de nós, no salão de cristal. Não dá para seguir com aquilo acordado.', 'A huge light pulses behind us, in the crystal hall. We can\'t go on with that thing awake.', 'Una luce enorme pulsa dietro di noi, nella sala di cristallo. Non possiamo proseguire con quella cosa sveglia.', 'Una luz enorme late detrás de nosotros, en la sala de cristal. No podemos seguir con eso despierto.', '後ろの水晶の広間で巨大な光が脈打ってる。あれが起きてる限り、先へは進めない。')
    ], [
      say('mira', 'neutral', 'Dali para cima são os Picos Gélidos. Nevasca o ano inteiro. Sem saber para onde o Fragmento aponta, a gente se perde e congela.', 'Up there are the Frostbitten Peaks. Blizzards all year round. Without knowing where the Fragment points, we\'ll get lost and freeze.', 'Lassù ci sono i Picchi Gelidi. Bufere tutto l\'anno. Senza sapere dove punta il Frammento, ci perderemo e congeleremo.', 'Ahí arriba están los Picos Gélidos. Ventiscas todo el año. Sin saber adónde apunta el Fragmento, nos perderemos y nos congelaremos.', 'あの先は凍てつく峰。一年中吹雪です。欠片がどこを指してるかわからないと、迷って凍えてしまう。'),
      say('aren', 'neutral', 'Então primeiro a Ilsa, no estábulo de Porto Lumen. Vamos voltar.', 'Then Ilsa first, at the Port Lumen stable. Let\'s go back.', 'Allora prima Ilsa, alla scuderia di Porto Lumen. Torniamo indietro.', 'Entonces primero Ilsa, en el establo de Puerto Lumen. Volvamos.', 'じゃあ先にルーメン港の厩舎のイルサだ。戻ろう。')
    ])
  ];

  S.ev_eco = [
    nar('Um cristal do tamanho de um punho vibra sozinho. Ao se aproximar, Aren escuta, dentro dele, uma melodia muito baixa.', 'A fist-sized crystal hums on its own. As he comes closer, Aren hears a very faint melody inside it.', 'Un cristallo grande come un pugno vibra da solo. Avvicinandosi, Aren sente dentro di esso una melodia molto flebile.', 'Un cristal del tamaño de un puño vibra solo. Al acercarse, Aren oye dentro de él una melodía muy débil.', '拳ほどの水晶がひとりでに震えている。近づくと、その中からごくかすかな旋律が聞こえた。'),
    IF(fl('eco_ouvido', false), [
      LULLABY,
      say('aren', 'sad', 'É a voz dela. Presa num cristal. Como se ela tivesse cantado aqui há muito tempo e o eco nunca tivesse ido embora.', 'It\'s her voice. Trapped in a crystal. As if she sang here long ago and the echo never left.', 'È la sua voce. Intrappolata in un cristallo. Come se avesse cantato qui tanto tempo fa e l\'eco non se ne fosse mai andato.', 'Es su voz. Atrapada en un cristal. Como si hubiera cantado aquí hace mucho y el eco nunca se hubiera ido.', '姉さんの声だ。水晶に閉じ込められてる。ずっと昔ここで歌って、その響きがずっと残ってたみたいに。'),
      give('cristal_eco', 1),
      set('eco_ouvido')
    ], [
      say('aren', 'sad', 'O resto do eco ainda canta baixinho. Já levo o pedaço mais bonito comigo.', 'The rest of the echo still sings softly. I already carry the most beautiful piece with me.', 'Il resto dell\'eco canta ancora piano. Il pezzo più bello lo porto già con me.', 'El resto del eco todavía canta bajito. El pedazo más bonito ya lo llevo conmigo.', '残りの響きがまだ小さく歌ってる。一番きれいなかけらは、もう持っているから。')
    ])
  ];

  S.ev_contrabando = [
    nar('No veio leste, caixotes empilhados e uma fogueira. Um homem de mão torta conta moedas com a mão boa.', 'In the east vein, stacked crates and a campfire. A man with a crooked hand counts coins with his good one.', 'Nella vena est, casse accatastate e un fuoco. Un uomo dalla mano storta conta monete con quella buona.', 'En la veta este, cajas apiladas y una hoguera. Un hombre de mano torcida cuenta monedas con la mano buena.', '東の鉱脈に積まれた木箱と焚き火。曲がった手の男が、まともなほうの手で金を数えている。'),
    say('sef', 'hurt', 'Mão-Torta.', 'Crooked-Hand.', 'Mano-Storta.', 'Mano-Torcida.', '曲がり手。'),
    say('sef', 'sad', 'Foi ele que me ensinou a roubar. Eu tinha seis anos. Quando fiz oito, ele me largou no cais porque eu "dava prejuízo". Esperei três dias ele voltar.', 'He\'s the one who taught me to steal. I was six. When I turned eight, he dumped me on the quay because I was "bad for business". I waited three days for him to come back.', 'È lui che mi ha insegnato a rubare. Avevo sei anni. Quando ne ho compiuti otto, mi ha mollata sul molo perché "facevo perdere soldi". Ho aspettato tre giorni che tornasse.', 'Él fue quien me enseñó a robar. Tenía seis años. Cuando cumplí ocho, me dejó tirada en el muelle porque "daba pérdidas". Esperé tres días a que volviera.', 'あいつが盗みを教えたんだ。あたしは六歳だった。八歳になったら「損ばかりする」って波止場に捨てられた。戻ってくるのを三日待ったよ。'),
    say('aren', 'neutral', 'Sef. Hoje você não está esperando ninguém. A gente está aqui.', 'Sef. Today you\'re not waiting for anyone. We\'re here.', 'Sef. Oggi non stai aspettando nessuno. Noi siamo qui.', 'Sef. Hoy no esperas a nadie. Estamos aquí.', 'セフ。今日は誰も待たなくていい。僕たちがここにいる。'),
    {
      battle: { enemies: ['contrabandista', 'chefe_contrabando', 'contrabandista'], boss: true, bg: 'cave', canFlee: false },
      win: [
        set('contrabando_derrotado'),
        say('sef', 'smirk', 'A carga do Pino, inteirinha. E isto aqui... é meu. Um broche de estrela que ele roubou de mim quando eu tinha seis anos.', 'Pino\'s shipment, all of it. And this... is mine. A star brooch he stole from me when I was six.', 'Il carico di Pino, tutto intero. E questo... è mio. Una spilla a stella che mi ha rubato quando avevo sei anni.', 'El cargamento de Pino, entero. Y esto... es mío. Un broche de estrella que me robó cuando tenía seis años.', 'ピーノの積み荷、全部無事。それと、これは……あたしの。六歳のとき、あいつに盗られた星のブローチ。'),
        say('sef', 'sad', '...Não estou chorando. É poeira de cristal. Muita poeira.', '...I\'m not crying. It\'s crystal dust. Lots of dust.', '...Non sto piangendo. È polvere di cristallo. Tanta polvere.', '...No estoy llorando. Es polvo de cristal. Mucho polvo.', '……泣いてない。水晶の粉。いっぱい舞ってるだけ。'),
        say('brann', 'neutral', 'Eu conheço essa poeira. Vive no ar perto de gente que importa.', 'I know that dust. It hangs in the air near people who matter.', 'Conosco quella polvere. Sta nell\'aria vicino a chi conta.', 'Conozco ese polvo. Flota en el aire cerca de la gente que importa.', 'その埃なら知ってる。大事な奴の近くでよく舞うんだ。')
      ],
      lose: [{ heal: true }, say('sef', 'hurt', 'Bomba de fumaça! Corre! A gente volta... e dessa vez quem foge é ele.', 'Smoke bomb! Run! We\'ll come back... and this time he\'s the one who runs.', 'Bomba fumogena! Corri! Torneremo... e stavolta è lui che scappa.', '¡Bomba de humo! ¡Corre! Volveremos... y esta vez el que huye es él.', '煙玉！走って！また来る……今度逃げるのはあいつのほうだ。'), { warp: { map: 'cavernas_cristal', x: 30, y: 16, dir: 'left' } }]
    }
  ];

  S.ev_picos_chegada = [
    nar('O vento corta como lâmina. A neve apaga o caminho a cada passo. Lá no alto, a aurora é só um risco pálido no céu cinzento.', 'The wind cuts like a blade. Snow erases the path with every step. Up here, the aurora is only a pale scratch on the grey sky.', 'Il vento taglia come una lama. La neve cancella il sentiero a ogni passo. Quassù l\'aurora è solo un graffio pallido nel cielo grigio.', 'El viento corta como una hoja. La nieve borra el camino a cada paso. Aquí arriba, la aurora es solo un rasguño pálido en el cielo gris.', '風が刃のように切りつける。雪が一歩ごとに道を消していく。ここでは、オーロラは灰色の空のかすかな引っかき傷にすぎない。'),
    say('mira', 'hurt', 'F-frio... Meus dedos... não consigo segurar o cajado...', 'C-cold... My fingers... I can\'t hold the staff...', 'F-freddo... Le mie dita... non riesco a tenere il bastone...', 'F-frío... Mis dedos... no puedo sostener el bastón...', 'さ、寒い……指が……杖が持てない……'),
    nar('Sem dizer nada, Aren tira a própria capa e coloca nos ombros de Mira. Depois esfrega as mãos dela entre as suas.', 'Without a word, Aren takes off his own cloak and puts it over Mira\'s shoulders. Then he rubs her hands between his.', 'Senza dire nulla, Aren si toglie il mantello e lo mette sulle spalle di Mira. Poi le strofina le mani tra le sue.', 'Sin decir nada, Aren se quita su capa y la pone sobre los hombros de Mira. Luego le frota las manos entre las suyas.', 'アレンは何も言わずに自分のマントを脱ぎ、ミラの肩にかけた。それから彼女の手を自分の手で包んでこすった。'),
    say('aren', 'happy', 'Mãos de ferreiro. Sempre quentes. É a única vantagem de passar o dia na forja.', 'Blacksmith\'s hands. Always warm. It\'s the only perk of spending all day at the forge.', 'Mani da fabbro. Sempre calde. È l\'unico vantaggio di passare la giornata alla fucina.', 'Manos de herrero. Siempre calientes. Es la única ventaja de pasar el día en la forja.', '鍛冶屋の手はいつも温かいんだ。一日中炉の前にいる唯一の得だね。'),
    say('sef', 'smirk', 'Olha só. O garoto que tremia agora esquenta os outros.', 'Look at that. The boy who used to shake now keeps others warm.', 'Guarda un po\'. Il ragazzo che tremava ora scalda gli altri.', 'Mira eso. El chico que temblaba ahora calienta a los demás.', 'へえ。震えてた坊やが、今じゃ人を温めてる。'),
    say('brann', 'neutral', 'Tem um acampamento de caçador perto do marco de pedra. E pegadas de alguém que anda sozinho demais por esta neve.', 'There\'s a hunter\'s camp by the stone marker. And tracks from someone who walks alone far too much in this snow.', 'C\'è un accampamento di cacciatori vicino alla pietra miliare. E impronte di qualcuno che cammina da solo fin troppo in questa neve.', 'Hay un campamento de cazador junto al mojón de piedra. Y huellas de alguien que anda solo demasiado por esta nieve.', '石の道標の近くに猟師の野営地がある。それに、この雪の中をひとりで歩きすぎてる奴の足跡もな。')
  ];

  S.npc_hakon = [
    sideQuest({
      id: 'sq_fera_branca',
      offer: [
        say('hakon', 'neutral', 'Meu irmão caçava comigo. Uma fera branca, mais antiga que a montanha, o levou numa tempestade. Faz seis invernos.', 'My brother hunted with me. A white beast, older than the mountain, took him in a storm. Six winters ago.', 'Mio fratello cacciava con me. Una bestia bianca, più antica della montagna, se l\'è preso in una tempesta. Sei inverni fa.', 'Mi hermano cazaba conmigo. Una fiera blanca, más antigua que la montaña, se lo llevó en una tormenta. Hace seis inviernos.', '弟は俺と一緒に狩りをしていた。山より古い白い獣が、嵐の中であいつを連れ去った。六つ前の冬のことだ。'),
        say('hakon', 'determined', 'Não quero vingança. Quero encerrar. A matilha de lobos-da-neve guarda o covil. Afaste cinco, e eu os acompanho até a fera.', 'I don\'t want revenge. I want an ending. The snow wolf pack guards the den. Drive off five, and I\'ll go with you to the beast.', 'Non voglio vendetta. Voglio chiudere. Il branco di lupi delle nevi sorveglia la tana. Scacciatene cinque, e vi accompagno dalla bestia.', 'No quiero venganza. Quiero cerrar. La manada de lobos de nieve guarda la guarida. Espantad a cinco, y os acompaño hasta la fiera.', '復讐じゃない。終わらせたいんだ。雪狼の群れが巣を守っている。五匹追い払えば、獣のところまで一緒に行く。')
      ],
      accept: [say('aren', 'neutral', 'Eu entendo querer encerrar uma noite que nunca acabou. Vamos juntos.', 'I understand wanting to end a night that never ended. We\'ll go together.', 'Capisco il voler chiudere una notte che non è mai finita. Andiamo insieme.', 'Entiendo querer cerrar una noche que nunca terminó. Vamos juntos.', '終わらない夜を終わらせたい気持ちはわかる。一緒に行こう。')],
      decline: [say('hakon', 'neutral', 'A montanha espera. Eu também.', 'The mountain waits. So do I.', 'La montagna aspetta. Anch\'io.', 'La montaña espera. Yo también.', '山は待つ。俺もだ。')],
      active: [
        IF(fl('fera_derrotada'), [
          say('hakon', 'sad', 'Ela caiu... mas os lobos ainda uivam o nome dela. A matilha a trouxe de volta das neves. Precisamos terminar o serviço.', 'She fell... but the wolves still howl her name. The pack brought her back from the snows. We have to finish the job.', 'È caduta... ma i lupi ululano ancora il suo nome. Il branco l\'ha riportata dalle nevi. Dobbiamo finire il lavoro.', 'Cayó... pero los lobos todavía aúllan su nombre. La manada la trajo de vuelta de las nieves. Tenemos que terminar el trabajo.', '倒れた……だが狼どもはまだあれの名を吠えている。群れが雪の中から呼び戻したんだ。最後までやるぞ。'),
          set('fera_derrotada', false)
        ], [
          say('hakon', 'neutral', 'Os lobos-da-neve rondam o oeste. O covil da fera fica no paredão a oeste do marco. Fogo a fere. Frio, não.', 'The snow wolves prowl the west. The beast\'s den lies at the cliff west of the marker. Fire hurts it. Cold does not.', 'I lupi delle nevi si aggirano a ovest. La tana della bestia è sulla parete a ovest della pietra miliare. Il fuoco la ferisce. Il freddo no.', 'Los lobos de nieve rondan el oeste. La guarida de la fiera está en el paredón al oeste del mojón. El fuego la hiere. El frío, no.', '雪狼は西をうろついている。獣の巣は道標の西の崖だ。火は効く。寒さは効かない。')
        ])
      ],
      doneFirst: [
        nar('Diante de uma pedra simples coberta de neve, Hakon finca uma flecha no chão e fica em silêncio por muito tempo.', 'Before a simple snow-covered stone, Hakon plants an arrow in the ground and stays silent for a long time.', 'Davanti a una semplice pietra coperta di neve, Hakon pianta una freccia nel terreno e resta in silenzio a lungo.', 'Ante una piedra sencilla cubierta de nieve, Hakon clava una flecha en el suelo y se queda en silencio mucho tiempo.', '雪に覆われた素朴な石の前で、ハーコンは矢を一本地面に突き立て、長いこと黙っていた。'),
        say('hakon', 'sad', 'Encerrado, irmão. Pode descansar. ...Obrigado, ferreiro. Leve o arco dele. Ele ia gostar de saber que ainda caça.', 'It is ended, brother. You can rest. ...Thank you, blacksmith. Take his bow. He would like to know it still hunts.', 'È finita, fratello. Puoi riposare. ...Grazie, fabbro. Prendi il suo arco. Gli piacerebbe sapere che caccia ancora.', 'Se acabó, hermano. Puedes descansar. ...Gracias, herrero. Llévate su arco. Le gustaría saber que todavía caza.', '終わったぞ、弟よ。もう休め。……ありがとう、鍛冶屋。あいつの弓を持っていけ。まだ狩りを続けていると知れば喜ぶ。')
      ],
      doneAfter: [say('hakon', 'neutral', 'Durmo a noite inteira agora. Tinha esquecido como era.', 'I sleep through the night now. I had forgotten what that was like.', 'Ora dormo tutta la notte. Avevo dimenticato com\'era.', 'Ahora duermo toda la noche. Había olvidado cómo era.', '今は朝まで眠れる。そんな感覚、忘れていたよ。')]
    }),
    shopMenu('acampamento_hakon', [
      say('hakon', 'neutral', 'O frio mata quem tem pressa. Ande devagar, coma bem, e nunca durma perto do fogo sem vigia.', 'The cold kills those in a hurry. Walk slowly, eat well, and never sleep by the fire without a watch.', 'Il freddo uccide chi ha fretta. Cammina piano, mangia bene, e non dormire mai vicino al fuoco senza una sentinella.', 'El frío mata a quien tiene prisa. Anda despacio, come bien, y nunca duermas junto al fuego sin guardia.', '寒さは急ぐ者を殺す。ゆっくり歩き、よく食べ、見張りなしで火のそばで眠るな。')
    ])
  ];

  S.ev_kael = [
    nar('No meio da nevasca, um jovem de casaco bordado a ouro está cercado por lobos-da-neve. Ele sorri como se estivesse num baile.', 'In the middle of the blizzard, a young man in a gold-embroidered coat is surrounded by snow wolves. He smiles as if he were at a ball.', 'In mezzo alla bufera, un giovane con un cappotto ricamato d\'oro è circondato dai lupi delle nevi. Sorride come se fosse a un ballo.', 'En medio de la ventisca, un joven con un abrigo bordado en oro está rodeado de lobos de nieve. Sonríe como si estuviera en un baile.', '吹雪の中、金の刺繍の外套を着た若者が雪狼に囲まれている。まるで舞踏会にいるかのように微笑んで。'),
    say('kael', 'smirk', 'Ah, plateia! Não se preocupem, está tudo sob controle. Eu nunca erro uma flecha.', 'Ah, an audience! Don\'t worry, everything is under control. I never miss an arrow.', 'Ah, un pubblico! Non preoccupatevi, è tutto sotto controllo. Non sbaglio mai una freccia.', '¡Ah, público! No os preocupéis, todo está bajo control. Nunca fallo una flecha.', 'おっと、観客か！心配無用、すべて計算どおりだ。僕は矢を外したことがないんでね。'),
    nar('A flecha passa a dois palmos do lobo mais próximo e se perde na neve.', 'The arrow flies two hands\' breadth from the nearest wolf and vanishes into the snow.', 'La freccia passa a due palmi dal lupo più vicino e si perde nella neve.', 'La flecha pasa a dos palmos del lobo más cercano y se pierde en la nieve.', '矢は一番近い狼から二掌も離れたところを飛び、雪の中に消えた。'),
    say('kael', 'surprised', '...Exceto essa. E aquelas sete antes. Uma ajudinha seria muito elegante da parte de vocês!', '...Except that one. And the seven before it. A little help would be very elegant of you!', '...Tranne quella. E le sette prima. Un aiutino sarebbe molto elegante da parte vostra!', '...Salvo esa. Y las siete anteriores. ¡Una ayudita sería muy elegante por vuestra parte!', '……今のは除く。その前の七本もね。ちょっと手を貸してくれたら、実にエレガントなんだけど！'),
    {
      battle: { enemies: ['lobo_neve', 'lobo_neve'], bg: 'snow', canFlee: false },
      win: [],
      lose: [{ heal: true }, nar('Um uivo distante chama a matilha, e os lobos desaparecem na nevasca tão rápido quanto chegaram.', 'A distant howl calls the pack away, and the wolves vanish into the blizzard as quickly as they came.', 'Un ululato lontano richiama il branco, e i lupi spariscono nella bufera rapidi come sono arrivati.', 'Un aullido lejano llama a la manada, y los lobos desaparecen en la ventisca tan rápido como llegaron.', '遠い遠吠えが群れを呼び、狼たちは来た時と同じ速さで吹雪の中に消えた。')]
    },
    say('kael', 'happy', 'Bravo! Que trabalho em equipe! Kael Aldren, a seu dispor. Terceiro filho da Casa Aldren, do norte. Fugitivo profissional.', 'Bravo! What teamwork! Kael Aldren, at your service. Third son of House Aldren of the north. Professional runaway.', 'Bravo! Che lavoro di squadra! Kael Aldren, al vostro servizio. Terzo figlio della Casa Aldren del nord. Fuggitivo professionista.', '¡Bravo! ¡Qué trabajo en equipo! Kael Aldren, a vuestro servicio. Tercer hijo de la Casa Aldren, del norte. Fugitivo profesional.', 'ブラボー！見事な連携だ！カエル・アルドレン、お見知りおきを。北のアルドレン家の三男。本職は家出人さ。'),
    say('sef', 'smirk', 'Fugiu de quê? Da aula de tiro com arco?', 'Ran away from what? Archery lessons?', 'Scappato da cosa? Dalle lezioni di tiro con l\'arco?', '¿Huiste de qué? ¿De las clases de tiro con arco?', '何から逃げたの？弓の授業？'),
    say('kael', 'sad', 'Do meu noivado. E de um pai que só me via como um sobrenome bem casado. Às vezes acho que sou só isso: um nome bonito num casaco caro.', 'From my engagement. And from a father who only saw me as a well-married surname. Sometimes I think that\'s all I am: a pretty name in an expensive coat.', 'Dal mio fidanzamento. E da un padre che mi vedeva solo come un cognome ben sposato. A volte penso di essere solo questo: un bel nome in un cappotto costoso.', 'De mi compromiso. Y de un padre que solo me veía como un apellido bien casado. A veces creo que solo soy eso: un nombre bonito en un abrigo caro.', '婚約からさ。それと、僕を良縁の家名としか見ない父からね。ときどき思うんだ。僕は高い外套を着た、きれいな名前にすぎないって。'),
    say('aren', 'neutral', 'Você ficou para lutar com a gente quando podia ter corrido. Isso não vem de sobrenome nenhum.', 'You stayed to fight with us when you could have run. That doesn\'t come from any surname.', 'Sei rimasto a combattere con noi quando potevi scappare. Questo non viene da nessun cognome.', 'Te quedaste a luchar con nosotros cuando podías haber corrido. Eso no viene de ningún apellido.', '逃げられたのに、僕たちと一緒に戦ってくれた。それは家名から来るものじゃないよ。'),
    say('kael', 'surprised', '...Ninguém nunca me disse isso. Bom! Uma jornada para salvar o mundo? Perfeito. Minha família odiaria. Eu vou.', '...Nobody ever told me that. Well! A journey to save the world? Perfect. My family would hate it. I\'m in.', '...Nessuno me l\'aveva mai detto. Bene! Un viaggio per salvare il mondo? Perfetto. La mia famiglia lo odierebbe. Ci sto.', '...Nadie me había dicho eso nunca. ¡Bien! ¿Un viaje para salvar el mundo? Perfecto. Mi familia lo odiaría. Me apunto.', '……そんなこと、誰にも言われたことなかった。よし！世界を救う旅？完璧だ。家族は大嫌いだろうね。僕も行く。'),
    { join: 'kael' },
    set('kael_joined'),
    say('kael', 'neutral', 'Ah, e se querem entrar na Fortaleza Rubra, o guarda do portão leste carrega a chave no cinto. Eu sei porque tentei roubá-la. Ontem. Fracassei elegantemente.', 'Oh, and if you want into the Crimson Fortress, the east gate guard carries the key on his belt. I know because I tried to steal it. Yesterday. I failed elegantly.', 'Ah, e se volete entrare nella Fortezza Rossa, la guardia del cancello est porta la chiave alla cintura. Lo so perché ho provato a rubarla. Ieri. Ho fallito con eleganza.', 'Ah, y si queréis entrar en la Fortaleza Roja, el guardia de la puerta este lleva la llave en el cinturón. Lo sé porque intenté robarla. Ayer. Fracasé con elegancia.', 'ああ、紅の要塞に入りたいなら、東門の衛兵がベルトに鍵を下げてる。昨日盗もうとしたから知ってるのさ。優雅に失敗したけどね。')
  ];

  S.npc_guarda_picos = [
    IF(fl('kael_joined', false), [
      say('guarda', 'angry', 'Fortaleza Rubra. Entrada proibida por ordem do Capitão Varrick. Some daqui antes que eu te ponha na fila dos doentes.', 'The Crimson Fortress. Entry forbidden by order of Captain Varrick. Get lost before I put you in line with the sick ones.', 'Fortezza Rossa. Ingresso vietato per ordine del Capitano Varrick. Sparisci prima che ti metta in fila con i malati.', 'Fortaleza Roja. Entrada prohibida por orden del Capitán Varrick. Lárgate antes de que te ponga en la fila de los enfermos.', '紅の要塞だ。ヴァリック隊長の命により立入禁止。病人の列に並ばされたくなきゃ失せろ。')
    ], [
      say('kael', 'smirk', 'Deixem comigo. Boa tarde, soldado. Sou Kael Aldren, da Casa Aldren. Exijo passagem em nome da minha família.', 'Leave this to me. Good afternoon, soldier. I am Kael Aldren, of House Aldren. I demand passage in my family\'s name.', 'Lasciate fare a me. Buon pomeriggio, soldato. Sono Kael Aldren, della Casa Aldren. Esigo il passaggio in nome della mia famiglia.', 'Dejádmelo a mí. Buenas tardes, soldado. Soy Kael Aldren, de la Casa Aldren. Exijo paso en nombre de mi familia.', '任せてくれ。ご機嫌よう、兵士君。僕はアルドレン家のカエル・アルドレン。家名において通行を要求する。'),
      say('guarda', 'smirk', 'Aldren? A Casa Aldren pôs um preço na sua cabeça, rapaz. Dois mil em ouro. Vivo. Ou nem tanto.', 'Aldren? House Aldren put a price on your head, boy. Two thousand gold. Alive. Or not so much.', 'Aldren? La Casa Aldren ha messo una taglia sulla tua testa, ragazzo. Duemila d\'oro. Vivo. O non proprio.', '¿Aldren? La Casa Aldren puso precio a tu cabeza, chico. Dos mil en oro. Vivo. O no tanto.', 'アルドレン？アルドレン家はお前の首に賞金をかけたぞ、小僧。金貨二千枚。生死は……まあ問わずだ。'),
      say('kael', 'sad', '...Até aqui, meu nome vale mais morto do que vivo.', '...Even out here, my name is worth more dead than alive.', '...Persino qui, il mio nome vale più da morto che da vivo.', '...Hasta aquí, mi nombre vale más muerto que vivo.', '……こんなところでも、僕の名は生きてるより死んでるほうが高値なのか。'),
      say('aren', 'determined', 'Para nós, você vale pelo que faz. E agora você vai acertar essa flecha.', 'To us, you\'re worth what you do. And right now you\'re going to land that arrow.', 'Per noi vali per quello che fai. E adesso centrerai quella freccia.', 'Para nosotros, vales por lo que haces. Y ahora vas a acertar esa flecha.', '僕たちにとって、カエルの価値は行いで決まる。さあ、今度こそ当てよう。'),
      {
        battle: { enemies: ['cacador_cinza', 'soldado_rubro'], bg: 'snow', canFlee: false },
        win: [
          say('kael', 'happy', 'Acertei! Todas! Bom, a maioria! Viram isso? Alguém anotou?', 'I hit! All of them! Well, most of them! Did you see that? Did anyone write it down?', 'Ho centrato! Tutte! Beh, quasi tutte! Avete visto? Qualcuno se l\'è segnato?', '¡Acerté! ¡Todas! Bueno, ¡la mayoría! ¿Lo visteis? ¿Alguien lo apuntó?', '当たった！全部！まあ、ほとんど！見た？誰か記録した？'),
          give('chave_fortaleza', 1),
          set('chave_obtida'),
          say('brann', 'neutral', 'A Fortaleza Rubra. Eu servi lá dentro. Sei por onde entrar. E sei o que vamos encontrar.', 'The Crimson Fortress. I served inside it. I know the way in. And I know what we\'ll find.', 'La Fortezza Rossa. Ci ho servito dentro. So come entrare. E so cosa troveremo.', 'La Fortaleza Roja. Serví allí dentro. Sé por dónde entrar. Y sé lo que vamos a encontrar.', '紅の要塞か。俺はあそこにいた。入り方も知ってる。中に何があるかもな。')
        ],
        lose: [{ heal: true }, say('kael', 'hurt', 'Retirada estratégica! É como uma vitória, só que andando para trás.', 'Strategic retreat! It\'s like a victory, only walking backwards.', 'Ritirata strategica! È come una vittoria, solo camminando all\'indietro.', '¡Retirada estratégica! Es como una victoria, pero andando hacia atrás.', '戦略的撤退だ！勝利と同じさ、後ろ向きに歩くだけで。')]
      }
    ])
  ];

  S.ev_picos_portao = [
    say('aren', 'neutral', 'O portão de ferro da Fortaleza Rubra. Trancado por fora, com um cadeado do tamanho da minha cabeça.', 'The iron gate of the Crimson Fortress. Locked from the outside, with a padlock the size of my head.', 'Il cancello di ferro della Fortezza Rossa. Chiuso da fuori, con un lucchetto grande come la mia testa.', 'La puerta de hierro de la Fortaleza Roja. Cerrada por fuera, con un candado del tamaño de mi cabeza.', '紅の要塞の鉄の門だ。外から施錠されてる。僕の頭くらいある錠前で。'),
    IF(fl('kael_joined'), [
      say('kael', 'neutral', 'O guarda logo ali tem a chave. Vamos ter uma conversa educada com ele.', 'The guard right over there has the key. Let\'s have a polite chat with him.', 'La guardia proprio lì ha la chiave. Facciamogli una chiacchierata educata.', 'El guardia de ahí mismo tiene la llave. Tengamos una charla educada con él.', 'すぐそこの衛兵が鍵を持ってる。礼儀正しくお話ししようじゃないか。')
    ], [
      say('sef', 'neutral', 'Nem eu abro isso sem a chave. E olha que eu abro quase tudo.', 'Even I can\'t open that without the key. And I open almost everything.', 'Nemmeno io lo apro senza chiave. E apro quasi tutto.', 'Ni yo abro eso sin la llave. Y eso que abro casi todo.', '鍵なしじゃあたしでも開けられない。だいたい何でも開けるんだけどね。')
    ])
  ];

  S.ev_picos_norte_bloqueio = [
    nar('No desfiladeiro ao norte, a nevasca é uma parede branca e uivante. Não se vê um palmo adiante.', 'In the northern pass, the blizzard is a white, howling wall. You cannot see a hand in front of you.', 'Nel passo a nord, la bufera è un muro bianco e ululante. Non si vede a un palmo dal naso.', 'En el desfiladero norte, la ventisca es una pared blanca y aullante. No se ve un palmo por delante.', '北の峠では、吹雪が白く唸る壁になっている。一寸先も見えない。'),
    say('brann', 'neutral', 'Ninguém atravessa isso sem guia. Entra, não sai. Já enterrei soldado que tentou.', 'Nobody crosses that without a guide. You go in, you don\'t come out. I\'ve buried soldiers who tried.', 'Nessuno lo attraversa senza guida. Entri, non esci. Ho seppellito soldati che ci hanno provato.', 'Nadie cruza eso sin guía. Entras, no sales. Enterré a soldados que lo intentaron.', '案内なしでここを越える奴はいない。入ったら出てこられん。試した兵を埋めたことがある。')
  ];

  S.npc_caelum_picos = [
    IF(fl('caelum_mentor', false), [
      say('caelum', 'neutral', 'Aren. Eu sabia que você passaria por aqui. A neve me contou.', 'Aren. I knew you would come this way. The snow told me.', 'Aren. Sapevo che saresti passato di qui. Me l\'ha detto la neve.', 'Aren. Sabía que pasarías por aquí. Me lo contó la nieve.', 'アレン。君がここを通ると思っていたよ。雪が教えてくれた。'),
      say('aren', 'sad', 'Irmão Caelum... Encontrei uma carta da Lyra. Ela escreveu na Noite Cinzenta. Alguém a chamou para as Ruínas Celestes.', 'Brother Caelum... I found a letter from Lyra. She wrote it on the Grey Night. Someone called her to the Celestial Ruins.', 'Fratello Caelum... Ho trovato una lettera di Lyra. L\'ha scritta nella Notte Grigia. Qualcuno l\'ha chiamata alle Rovine Celesti.', 'Hermano Caelum... Encontré una carta de Lyra. La escribió en la Noche Gris. Alguien la llamó a las Ruinas Celestes.', 'カエルム修道士……リラの手紙を見つけたんだ。灰色の夜に書いたものだよ。誰かが姉さんを天空の遺跡に呼んだんだ。'),
      nar('O monge lê a carta em silêncio. Por um instante, suas mãos tremem.', 'The monk reads the letter in silence. For a moment, his hands tremble.', 'Il monaco legge la lettera in silenzio. Per un istante, le sue mani tremano.', 'El monje lee la carta en silencio. Por un instante, sus manos tiemblan.', '修道士は黙って手紙を読んだ。一瞬、その手が震えた。'),
      say('caelum', 'sad', '"Cante para ela quando chover"... Ela sempre se preocupava mais com os outros do que consigo.', '"Sing to her when it rains"... She always worried more about others than herself.', '"Canta per lei quando piove"... Si preoccupava sempre più degli altri che di sé.', '"Cántale cuando llueva"... Siempre se preocupaba más por los demás que por sí misma.', '「雨の日は歌ってあげて」……彼女はいつも、自分より他人のことを心配していた。'),
      say('sef', 'neutral', '"Sempre"? Você conheceu a Lyra, monge?', '"Always"? Did you know Lyra, monk?', '"Sempre"? Conoscevi Lyra, monaco?', '"¿Siempre"? ¿Conociste a Lyra, monje?', '「いつも」？リラを知ってたの、お坊さん？'),
      say('caelum', 'smirk', 'Conheço o tipo, menina. Quem escreve assim numa noite daquelas... sempre foi assim.', 'I know the kind, girl. Someone who writes like that on such a night... was always like that.', 'Conosco il tipo, ragazza. Chi scrive così in una notte come quella... è sempre stato così.', 'Conozco el tipo, muchacha. Quien escribe así en una noche como esa... siempre fue así.', 'そういう人を知っているんだよ、お嬢さん。あんな夜にこう書ける人は……昔からそういう人なのさ。'),
      say('caelum', 'neutral', 'Aren, uma pergunta. Se você tivesse que escolher entre sua irmã e o céu inteiro, o que escolheria?', 'Aren, a question. If you had to choose between your sister and the whole sky, which would you choose?', 'Aren, una domanda. Se dovessi scegliere tra tua sorella e il cielo intero, cosa sceglieresti?', 'Aren, una pregunta. Si tuvieras que elegir entre tu hermana y el cielo entero, ¿qué elegirías?', 'アレン、ひとつ聞きたい。姉さんと空のすべて、どちらかを選ばねばならないとしたら、どちらを選ぶ？'),
      say('aren', 'determined', 'Os dois. Eu sempre vou escolher os dois. Mesmo que digam que não dá.', 'Both. I will always choose both. Even if they say it can\'t be done.', 'Entrambi. Sceglierò sempre entrambi. Anche se dicono che non si può.', 'Los dos. Siempre elegiré los dos. Aunque digan que no se puede.', '両方だ。いつだって両方を選ぶ。無理だって言われても。'),
      say('caelum', 'sad', '...Foi exatamente o que ela disse. Uma vez. Há muito tempo.', '...That is exactly what she said. Once. A long time ago.', '...È esattamente ciò che disse lei. Una volta. Tanto tempo fa.', '...Es exactamente lo que ella dijo. Una vez. Hace mucho tiempo.', '……彼女もまったく同じことを言った。一度だけ。ずっと昔に。'),
      say('aren', 'surprised', 'Ela quem?', 'She who?', 'Lei chi?', '¿Ella quién?', '彼女って？'),
      say('caelum', 'smirk', 'A aurora, Aren. Quem mais? Venha. A neve obedece a quem reza com sinceridade.', 'The aurora, Aren. Who else? Come. The snow obeys those who pray sincerely.', 'L\'aurora, Aren. Chi altri? Vieni. La neve obbedisce a chi prega con sincerità.', 'La aurora, Aren. ¿Quién si no? Ven. La nieve obedece a quien reza con sinceridad.', 'オーロラだよ、アレン。他に誰がいる？おいで。雪は真心で祈る者に従う。'),
      { sfx: 'heal' },
      { shake: 0.4 },
      nar('Caelum ergue as mãos. A nevasca do desfiladeiro norte se abre como uma cortina, revelando uma escadaria de pedra antiga rumo ao céu partido.', 'Caelum raises his hands. The blizzard in the northern pass parts like a curtain, revealing an ancient stone stairway up toward the broken sky.', 'Caelum alza le mani. La bufera del passo nord si apre come un sipario, rivelando un\'antica scalinata di pietra verso il cielo spezzato.', 'Caelum alza las manos. La ventisca del desfiladero norte se abre como un telón, revelando una antigua escalinata de piedra hacia el cielo roto.', 'カエルムが両手を掲げる。北の峠の吹雪が幕のように開き、裂けた空へ続く古い石段が姿を現した。'),
      say('kael', 'surprised', 'Isso... não é coisa que um monge comum faz.', 'That... is not something an ordinary monk does.', 'Questo... non è roba da monaco comune.', 'Eso... no es algo que haga un monje cualquiera.', 'それは……普通の修道士にできることじゃないね。'),
      say('caelum', 'happy', 'Nunca disse que era comum. As Ruínas Celestes esperam por vocês. Nos veremos no fim do caminho, Aren. Eu prometo.', 'I never said I was ordinary. The Celestial Ruins await you. We shall meet at the end of the road, Aren. I promise.', 'Non ho mai detto di essere comune. Le Rovine Celesti vi attendono. Ci rivedremo alla fine del cammino, Aren. Lo prometto.', 'Nunca dije que fuera corriente. Las Ruinas Celestes os esperan. Nos veremos al final del camino, Aren. Lo prometo.', '普通だと言った覚えはないよ。天空の遺跡が待っている。道の果てでまた会おう、アレン。約束だ。'),
      set('caelum_mentor')
    ], [
      say('caelum', 'neutral', 'O caminho está aberto. Vá até ela, Aren. E, aconteça o que acontecer lá em cima... lembre-se de que o medo é matéria-prima.', 'The way is open. Go to her, Aren. And whatever happens up there... remember that fear is raw material.', 'La via è aperta. Va\' da lei, Aren. E qualunque cosa accada lassù... ricorda che la paura è materia prima.', 'El camino está abierto. Ve con ella, Aren. Y pase lo que pase allí arriba... recuerda que el miedo es materia prima.', '道は開いた。彼女のもとへ行きなさい、アレン。上で何が起ころうと……恐怖は原料だと忘れないで。')
    ])
  ];

  S.ev_fera = [
    nar('Um rugido sacode a montanha. Do covil emerge uma fera de pelo branco como osso, com olhos de gelo antigo. Hakon aparece ao lado do grupo, arco em punho.', 'A roar shakes the mountain. From the den emerges a beast with fur white as bone and eyes of ancient ice. Hakon appears beside the group, bow in hand.', 'Un ruggito scuote la montagna. Dalla tana emerge una bestia dal pelo bianco come osso e occhi di ghiaccio antico. Hakon compare accanto al gruppo, arco in pugno.', 'Un rugido sacude la montaña. De la guarida emerge una fiera de pelaje blanco como hueso y ojos de hielo antiguo. Hakon aparece junto al grupo, arco en mano.', '咆哮が山を揺らす。巣から、骨のように白い毛と古い氷の目を持つ獣が現れた。ハーコンが弓を手に一行の隣に立つ。'),
    say('hakon', 'determined', 'É ela. Eu cubro vocês. Não por vingança. Por ele.', 'It\'s her. I\'ll cover you. Not for revenge. For him.', 'È lei. Vi copro io. Non per vendetta. Per lui.', 'Es ella. Os cubro. No por venganza. Por él.', 'あれだ。援護する。復讐のためじゃない。あいつのためだ。'),
    {
      battle: { enemies: ['lobo_neve', 'fera_branca', 'lobo_neve'], boss: true, bg: 'snow', canFlee: false },
      win: [
        set('fera_derrotada'),
        say('hakon', 'sad', 'Acabou. Seis invernos... e acabou. Voltem ao acampamento. Quero agradecer direito.', 'It\'s over. Six winters... and it\'s over. Come back to camp. I want to thank you properly.', 'È finita. Sei inverni... ed è finita. Tornate all\'accampamento. Voglio ringraziarvi come si deve.', 'Se acabó. Seis inviernos... y se acabó. Volved al campamento. Quiero daros las gracias como es debido.', '終わった。六つの冬……終わったんだ。野営地に戻ってくれ。ちゃんと礼がしたい。')
      ],
      lose: [{ heal: true }, say('hakon', 'hurt', 'Para trás! A montanha não tem pressa. Nós também não devemos ter.', 'Fall back! The mountain is in no hurry. Neither should we be.', 'Indietro! La montagna non ha fretta. Nemmeno noi dovremmo averne.', '¡Atrás! La montaña no tiene prisa. Nosotros tampoco deberíamos tenerla.', '下がれ！山は急がない。俺たちも急ぐべきじゃない。'), { warp: { map: 'picos_gelidos', x: 8, y: 17, dir: 'right' } }]
    }
  ];

  S.ev_grifo_negro = [
    nar('Num ninho de galhos e ossos, um grifo de penas negras como carvão abre as asas. A cinza escorre dos olhos dele como lágrimas.', 'In a nest of branches and bones, a griffin with coal-black feathers spreads its wings. Ash runs from its eyes like tears.', 'In un nido di rami e ossa, un grifone dalle piume nere come il carbone spiega le ali. La cenere gli cola dagli occhi come lacrime.', 'En un nido de ramas y huesos, un grifo de plumas negras como el carbón despliega las alas. La ceniza le cae de los ojos como lágrimas.', '枝と骨の巣で、炭のように黒い羽のグリフォンが翼を広げた。その目から、涙のように灰が流れ落ちる。'),
    say('aren', 'sad', 'Noite... a mãe do Brisa. Ela não quer machucar ninguém. Ela está presa lá dentro. Vamos tirar a cinza dela, sem tirar a vida.', 'Night... Breeze\'s mother. She doesn\'t want to hurt anyone. She\'s trapped in there. Let\'s draw the ash out of her, not her life.', 'Notte... la madre di Brezza. Non vuole fare del male a nessuno. È intrappolata lì dentro. Togliamole la cenere, non la vita.', 'Noche... la madre de Brisa. No quiere hacer daño a nadie. Está atrapada ahí dentro. Saquémosle la ceniza, no la vida.', 'ノイテ……ブリーズの母親だ。誰も傷つけたくないんだ。中に閉じ込められてる。命じゃなく、灰だけを取り除こう。'),
    {
      battle: { enemies: ['grifo_negro'], boss: true, bg: 'snow', canFlee: false },
      win: [
        set('grifo_negro_derrotado'),
        nar('A cinza se desprende das penas como fuligem ao vento. Noite pisca, confusa, e então solta um grito longo em direção ao sul. Em direção ao porto.', 'The ash peels away from her feathers like soot on the wind. Night blinks, confused, then lets out a long cry towards the south. Towards the port.', 'La cenere si stacca dalle piume come fuliggine al vento. Notte sbatte le palpebre, confusa, poi lancia un lungo grido verso sud. Verso il porto.', 'La ceniza se desprende de las plumas como hollín al viento. Noche parpadea, confusa, y luego lanza un largo grito hacia el sur. Hacia el puerto.', '灰が煤のように羽から剥がれて風に散った。ノイテは戸惑ったように瞬きし、南へ……港の方へ長く鳴いた。'),
        say('aren', 'happy', 'Vai. Ele está te esperando.', 'Go. He\'s waiting for you.', 'Vai. Ti sta aspettando.', 'Ve. Te está esperando.', '行って。あの子が待ってるよ。')
      ],
      lose: [{ heal: true }, say('brann', 'hurt', 'Ela é forte demais assim. Vamos descer e tentar de novo, com mais luz sagrada.', 'She\'s too strong like this. Let\'s get down and try again, with more holy light.', 'È troppo forte così. Scendiamo e riproviamo, con più luce sacra.', 'Es demasiado fuerte así. Bajemos y probemos otra vez, con más luz sagrada.', 'このままじゃ強すぎる。一度降りて、聖なる光をもっと用意してから出直すぞ。'), { warp: { map: 'picos_gelidos', x: 36, y: 8, dir: 'down' } }]
    }
  ];

  S.ev_fortaleza_entrada = [
    nar('Muralhas vermelhas como ferida aberta. Do alto das torres, estandartes com um olho fechado tremulam ao vento quente que sobe das forjas.', 'Walls red as an open wound. From the towers, banners bearing a closed eye flutter in the hot wind rising from the forges.', 'Mura rosse come una ferita aperta. Dalle torri, stendardi con un occhio chiuso sventolano nel vento caldo che sale dalle fucine.', 'Murallas rojas como una herida abierta. Desde las torres, estandartes con un ojo cerrado ondean en el viento caliente que sube de las fraguas.', '開いた傷のように赤い城壁。塔の上では、閉じた目の紋章旗が、炉から立ちのぼる熱風にはためいている。'),
    say('brann', 'sad', 'Aqui eu aprendi a obedecer sem pensar. Marchei por este pátio mil vezes. E daqui eu saí para queimar Vale Fundo.', 'Here I learned to obey without thinking. I marched across this courtyard a thousand times. And from here I set out to burn Deepvale.', 'Qui ho imparato a obbedire senza pensare. Ho marciato in questo cortile mille volte. E da qui sono partito per bruciare Valfondo.', 'Aquí aprendí a obedecer sin pensar. Marché por este patio mil veces. Y de aquí salí para quemar Valle Hondo.', 'ここで、考えずに従うことを覚えた。この中庭を千回は行進した。そしてここから、深谷村を焼きに出たんだ。'),
    say('brann', 'determined', 'Não queimei. Larguei o elmo na estrada. Hoje eu volto para desaprender o resto.', 'I didn\'t burn it. I dropped my helmet on the road. Today I\'m back to unlearn the rest.', 'Non l\'ho bruciata. Ho lasciato l\'elmo sulla strada. Oggi torno per disimparare il resto.', 'No la quemé. Dejé el yelmo en el camino. Hoy vuelvo para desaprender el resto.', '焼かなかった。兜を道に捨てた。今日は、残りを忘れるために戻ってきた。'),
    say('aren', 'neutral', 'Fugir de uma ordem cruel não é covardia, Brann. Eu sei bem o que é covardia. Aquilo foi coragem.', 'Running from a cruel order isn\'t cowardice, Brann. I know very well what cowardice is. That was courage.', 'Fuggire da un ordine crudele non è codardia, Brann. So bene cos\'è la codardia. Quello era coraggio.', 'Huir de una orden cruel no es cobardía, Brann. Sé muy bien lo que es la cobardía. Aquello fue valor.', '残酷な命令から逃げるのは臆病じゃないよ、ブラン。臆病が何か、僕はよく知ってる。あれは勇気だ。'),
    nar('Lá de baixo, das masmorras, ecoa uma gargalhada enorme e o som de um martelo batendo em grades.', 'From below, in the dungeons, echoes a huge laugh and the sound of a hammer striking bars.', 'Da sotto, dalle segrete, echeggia una risata enorme e il suono di un martello che batte sulle sbarre.', 'Desde abajo, en las mazmorras, resuena una carcajada enorme y el sonido de un martillo golpeando rejas.', '下の地下牢から、とてつもない笑い声と、鉄格子を叩く金槌の音が響いてきた。'),
    say('aren', 'surprised', 'Essa risada... Eu conheço essa risada!', 'That laugh... I know that laugh!', 'Quella risata... Conosco quella risata!', 'Esa risa... ¡Conozco esa risa!', 'あの笑い声……知ってる！')
  ];

  const PATIO = [
    say('guarda', 'angry', 'Intrusos no pátio! Às armas! Pelo Capitão Varrick!', 'Intruders in the courtyard! To arms! For Captain Varrick!', 'Intrusi nel cortile! All\'armi! Per il Capitano Varrick!', '¡Intrusos en el patio! ¡A las armas! ¡Por el Capitán Varrick!', '中庭に侵入者だ！武器を取れ！ヴァリック隊長のために！'),
    {
      battle: { enemies: ['soldado_rubro', 'besteiro_rubro', 'soldado_rubro'], bg: 'castle', canFlee: false },
      win: [
        set('patio_limpo'),
        say('brann', 'neutral', 'Pátio limpo. As masmorras ficam a oeste, descendo pelo corredor. O salão do trono, ao norte, depois da ponte sobre a lava.', 'Courtyard clear. The dungeons are to the west, down the corridor. The throne hall, north, past the bridge over the lava.', 'Cortile libero. Le segrete sono a ovest, giù per il corridoio. La sala del trono, a nord, oltre il ponte sulla lava.', 'Patio despejado. Las mazmorras están al oeste, bajando por el pasillo. La sala del trono, al norte, pasando el puente sobre la lava.', '中庭は片付いた。地下牢は西の廊下を下った先。玉座の間は北、溶岩の橋を渡った先だ。')
      ],
      lose: [{ heal: true }, say('brann', 'hurt', 'Recuar! Eles são muitos. Respiramos, e voltamos.', 'Fall back! There are too many. We breathe, and we come back.', 'Ritirata! Sono troppi. Respiriamo, e torniamo.', '¡Retirada! Son demasiados. Respiramos y volvemos.', '下がれ！数が多すぎる。息を整えて、また来るぞ。'), { warp: { map: 'fortaleza_rubra', x: 25, y: 32, dir: 'down' } }]
    }
  ];

  S.ev_fortaleza_patio = PATIO;
  S.npc_guarda_forte = PATIO;

  S.ev_tova = [
    nar('Numa cela estreita, uma mulher enorme de ombros de touro bate nas grades com um martelo de forja e ri a cada golpe.', 'In a narrow cell, a huge woman with bull\'s shoulders strikes the bars with a forge hammer and laughs at every blow.', 'In una cella stretta, una donna enorme dalle spalle taurine colpisce le sbarre con un martello da fucina e ride a ogni colpo.', 'En una celda estrecha, una mujer enorme con hombros de toro golpea las rejas con un martillo de forja y se ríe a cada golpe.', '狭い牢の中で、牛のような肩をした大柄な女が鍛冶の金槌で鉄格子を叩き、一打ごとに笑っている。'),
    say('tova', 'surprised', 'Não acredito. ARENZINHO?! O garoto dos pregos tortos? Aqui? Na Fortaleza Rubra?', 'I don\'t believe it. LITTLE AREN?! The crooked-nails boy? Here? In the Crimson Fortress?', 'Non ci credo. ARENUCCIO?! Il ragazzo dei chiodi storti? Qui? Nella Fortezza Rossa?', 'No me lo creo. ¡¿ARENCITO?! ¿El chico de los clavos torcidos? ¿Aquí? ¿En la Fortaleza Roja?', '信じられない。アレン坊や？！曲がった釘の坊主が？ここに？紅の要塞に？'),
    say('aren', 'happy', 'Tova! Todo mundo acha que você está forjando ferro estelar no norte!', 'Tova! Everyone thinks you\'re forging star iron up north!', 'Tova! Tutti pensano che tu stia forgiando ferro stellare al nord!', '¡Tova! ¡Todo el mundo cree que estás forjando hierro estelar en el norte!', 'トーヴァ！みんな北で星鉄を打ってると思ってるよ！'),
    say('tova', 'angry', 'Eu estava! Até o Varrick mandar todas as forjas fazerem lâminas de cinza. Eu disse não. Disse bem alto. Com o martelo. Num capitão.', 'I was! Until Varrick ordered every forge to make ash blades. I said no. I said it loudly. With the hammer. On a captain.', 'Lo ero! Finché Varrick non ha ordinato a tutte le fucine di fare lame di cenere. Ho detto no. L\'ho detto forte. Col martello. Su un capitano.', '¡Lo estaba! Hasta que Varrick ordenó a todas las fraguas hacer hojas de ceniza. Dije que no. Lo dije bien alto. Con el martillo. A un capitán.', '打ってたさ！ヴァリックが全部の炉に灰の刃を作れと命じるまではね。断ったよ。大声でね。金槌で。隊長の頭に。'),
    say('tova', 'sad', 'Os outros prisioneiros são doentes de cinza. O Varrick os faz forjar até caírem. Eu canto para eles à noite, para não desistirem. Canto mal, mas canto alto.', 'The other prisoners are ash-sick. Varrick makes them forge until they drop. I sing to them at night so they won\'t give up. I sing badly, but I sing loud.', 'Gli altri prigionieri sono malati di cenere. Varrick li fa forgiare finché non crollano. Canto per loro di notte, perché non si arrendano. Canto male, ma canto forte.', 'Los demás presos están enfermos de ceniza. Varrick los hace forjar hasta que caen. Les canto de noche para que no se rindan. Canto mal, pero canto alto.', '他の囚人は灰の病にかかった人たちだ。ヴァリックは倒れるまで鍛えさせる。諦めないように夜は歌ってやってる。下手だけど、声はでかいからね。'),
    say('sef', 'smirk', 'Cadeado barato. Dois segundos. Um e meio, se ninguém me olhar.', 'Cheap padlock. Two seconds. One and a half if nobody looks at me.', 'Lucchetto economico. Due secondi. Uno e mezzo se nessuno mi guarda.', 'Candado barato. Dos segundos. Uno y medio si nadie me mira.', '安い錠前だね。二秒。誰も見てなきゃ一秒半。'),
    { sfx: 'open' },
    nar('O cadeado cai. Tova empurra a porta, que sai das dobradiças, e depois arranca as grades de todas as outras celas, uma por uma.', 'The padlock falls. Tova pushes the door, which comes off its hinges, and then tears the bars off every other cell, one by one.', 'Il lucchetto cade. Tova spinge la porta, che esce dai cardini, e poi strappa le sbarre di tutte le altre celle, una per una.', 'El candado cae. Tova empuja la puerta, que se sale de las bisagras, y luego arranca las rejas de todas las demás celdas, una por una.', '錠前が落ちた。トーヴァが扉を押すと蝶番ごと外れ、それから他の牢の鉄格子もひとつずつ引きはがしていった。'),
    say('tova', 'happy', 'HAHA! Liberdade! Gente, corram para o portão sul, o caminho está limpo. Eu vou ficar. Tenho um capitão para martelar de novo.', 'HAHA! Freedom! Everyone, run for the south gate, the way is clear. I\'m staying. I have a captain to hammer again.', 'AHAH! Libertà! Gente, correte al cancello sud, la via è libera. Io resto. Ho un capitano da martellare di nuovo.', '¡JAJA! ¡Libertad! Gente, corred a la puerta sur, el camino está despejado. Yo me quedo. Tengo un capitán que volver a martillar.', 'ハハッ！自由だ！みんな、南門へ走れ、道は空いてる。あたしは残る。もう一回金槌をお見舞いしたい隊長がいるんでね。'),
    say('tova', 'neutral', 'Sabe, Arenzinho... eu saí da vila porque achava que precisava provar alguma coisa sozinha. Que bobagem. Sozinha eu só consegui uma cela.', 'You know, little Aren... I left the village because I thought I had to prove something on my own. What nonsense. On my own, all I got was a cell.', 'Sai, Arenuccio... ho lasciato il villaggio perché pensavo di dover dimostrare qualcosa da sola. Che sciocchezza. Da sola ho ottenuto solo una cella.', '¿Sabes, Arencito? Me fui del pueblo porque creía que tenía que demostrar algo yo sola. Qué tontería. Sola solo conseguí una celda.', 'ねえ、アレン坊や……あたしが村を出たのは、ひとりで何かを証明しなきゃって思ったからさ。ばかみたいだろ。ひとりで手に入ったのは牢屋だけだった。'),
    say('aren', 'happy', 'Eu passei cinco anos achando a mesma coisa. Vem com a gente, Tova. E não, eu ainda entorto pregos.', 'I spent five years thinking the same thing. Come with us, Tova. And no, I still bend nails.', 'Ho passato cinque anni a pensare la stessa cosa. Vieni con noi, Tova. E no, storto ancora i chiodi.', 'Yo pasé cinco años pensando lo mismo. Ven con nosotros, Tova. Y no, todavía tuerzo clavos.', '僕も五年間、同じことを考えてた。一緒に来てよ、トーヴァ。それと、釘はまだ曲げるよ。'),
    say('tova', 'happy', 'HAHA! Eu sabia! Vamos, campeão. Quem derrubar mais guardas paga o jantar.', 'HAHA! I knew it! Let\'s go, champ. Whoever knocks down more guards buys dinner.', 'AHAH! Lo sapevo! Andiamo, campione. Chi abbatte più guardie offre la cena.', '¡JAJA! ¡Lo sabía! Vamos, campeón. Quien tumbe más guardias paga la cena.', 'ハハッ！やっぱりね！行こう、チャンピオン。衛兵を多く倒したほうが晩飯をおごる。'),
    { join: 'tova' },
    set('tova_freed')
  ];

  S.ev_varrick_espera = [
    say('brann', 'neutral', 'Espere. Ouço martelos lá embaixo, nas masmorras a oeste. Prisioneiros. Não vamos subir deixando gente para trás.', 'Wait. I hear hammers down below, in the dungeons to the west. Prisoners. We\'re not going up and leaving people behind.', 'Aspetta. Sento dei martelli laggiù, nelle segrete a ovest. Prigionieri. Non saliamo lasciando gente indietro.', 'Espera. Oigo martillos abajo, en las mazmorras del oeste. Prisioneros. No vamos a subir dejando gente atrás.', '待て。西の地下牢から金槌の音がする。囚人だ。人を置き去りにして上には行かねえ。'),
    say('aren', 'determined', 'Você tem razão. Ninguém fica para trás.', 'You\'re right. Nobody gets left behind.', 'Hai ragione. Nessuno resta indietro.', 'Tienes razón. Nadie se queda atrás.', 'そうだね。誰も置いていかない。')
  ];

  const LYRA_LETTER = nar(
    '"Aren, se você está lendo isto, eu não voltei. Não procure culpa onde não existe. Eu mandei você se esconder porque precisava que você vivesse. Alguém me chamou para as Ruínas Celestes, dizendo que só uma guardiã pode salvar a aurora. Eu vou. Cuide da vó. Cante para ela quando chover. Eu te amo, pequena brasa. — Lyra"',
    '"Aren, if you are reading this, I did not come back. Do not look for guilt where there is none. I told you to hide because I needed you to live. Someone has called me to the Celestial Ruins, saying only a guardian can save the aurora. I am going. Look after Grandma. Sing to her when it rains. I love you, little ember. — Lyra"',
    '"Aren, se stai leggendo questa lettera, non sono tornata. Non cercare colpe dove non ce ne sono. Ti ho detto di nasconderti perché avevo bisogno che tu vivessi. Qualcuno mi ha chiamata alle Rovine Celesti, dicendo che solo una custode può salvare l\'aurora. Vado. Prenditi cura della nonna. Canta per lei quando piove. Ti voglio bene, piccola brace. — Lyra"',
    '"Aren, si estás leyendo esto, no volví. No busques culpa donde no la hay. Te dije que te escondieras porque necesitaba que vivieras. Alguien me ha llamado a las Ruinas Celestes, diciendo que solo una guardiana puede salvar la aurora. Voy. Cuida de la abuela. Cántale cuando llueva. Te quiero, pequeña brasa. — Lyra"',
    '「アレン、これを読んでいるなら、私は帰れなかったのね。罪のないところに罪を探さないで。隠れてと言ったのは、あなたに生きていてほしかったから。誰かが私を天空の遺跡に呼んだの。守り手にしかオーロラは救えないって。行ってくる。ばあちゃんをお願い。雨の日は歌ってあげて。愛してるわ、小さな火。――リラ」');

  const VARRICK = [
    say('varrick', 'smirk', 'Então o sargento desertor voltou para casa. E trouxe crianças. Que comovente.', 'So the deserter sergeant has come home. And brought children. How touching.', 'Dunque il sergente disertore è tornato a casa. E ha portato dei bambini. Che commovente.', 'Así que el sargento desertor volvió a casa. Y trajo niños. Qué conmovedor.', '脱走した軍曹のお帰りか。子どもまで連れて。泣かせるじゃないか。'),
    say('brann', 'angry', 'Você me mandou queimar Vale Fundo, Varrick. Trinta famílias. Porque tossiam cinza.', 'You ordered me to burn Deepvale, Varrick. Thirty families. Because they coughed ash.', 'Mi hai ordinato di bruciare Valfondo, Varrick. Trenta famiglie. Perché tossivano cenere.', 'Me ordenaste quemar Valle Hondo, Varrick. Treinta familias. Porque tosían ceniza.', '深谷村を焼けと命じたな、ヴァリック。三十家族だ。灰を咳き込んでたってだけで。'),
    say('varrick', 'neutral', 'Ordem, Brann. Ordem custa caro. O Arauto me prometeu um mundo sem aurora: sem esperança, sem decepção. Só ordem. Pessoas cansadas não sonham. Não se revoltam.', 'Order, Brann. Order is expensive. The Herald promised me a world without aurora: no hope, no disappointment. Only order. Tired people don\'t dream. They don\'t revolt.', 'Ordine, Brann. L\'ordine costa caro. L\'Araldo mi ha promesso un mondo senza aurora: niente speranza, niente delusione. Solo ordine. La gente stanca non sogna. Non si ribella.', 'Orden, Brann. El orden sale caro. El Heraldo me prometió un mundo sin aurora: sin esperanza, sin decepción. Solo orden. La gente cansada no sueña. No se rebela.', '秩序だよ、ブラン。秩序は高くつく。使者はオーロラのない世界を約束してくれた。希望も失望もない、秩序だけの世界をな。疲れた人間は夢を見ない。逆らわない。'),
    say('aren', 'determined', 'Você não vende ordem. Vende medo. Eu vivi cinco anos com medo, e sabe o que eu aprendi? Medo não é paz. É só uma escada para se esconder embaixo.', 'You don\'t sell order. You sell fear. I lived five years in fear, and you know what I learned? Fear isn\'t peace. It\'s just a staircase to hide under.', 'Tu non vendi ordine. Vendi paura. Ho vissuto cinque anni nella paura, e sai cosa ho imparato? La paura non è pace. È solo una scala sotto cui nascondersi.', 'Tú no vendes orden. Vendes miedo. Viví cinco años con miedo, ¿y sabes qué aprendí? El miedo no es paz. Solo es una escalera bajo la que esconderse.', 'あんたが売ってるのは秩序じゃない。恐怖だ。僕は五年間、恐怖の中で生きてきた。わかったことがある。恐怖は安らぎじゃない。ただの、下に隠れるための階段だ。'),
    say('varrick', 'angry', 'Então vamos ver quanto tempo essa coragem dura, garoto. Guardas!', 'Then let\'s see how long that courage lasts, boy. Guards!', 'Allora vediamo quanto dura quel coraggio, ragazzo. Guardie!', 'Entonces veamos cuánto dura ese valor, chico. ¡Guardias!', 'ならその勇気がいつまで続くか見せてもらおう、小僧。衛兵！'),
    {
      battle: { enemies: ['soldado_rubro', 'capitao_varrick', 'besteiro_rubro'], boss: true, bg: 'castle', canFlee: false },
      win: [
        nar('Varrick cai de joelhos. A espada vermelha escorrega de sua mão e se parte nos degraus do trono.', 'Varrick falls to his knees. The red sword slips from his hand and shatters on the steps of the throne.', 'Varrick cade in ginocchio. La spada rossa gli scivola di mano e si spezza sui gradini del trono.', 'Varrick cae de rodillas. La espada roja se le escurre de la mano y se rompe en los escalones del trono.', 'ヴァリックが膝をつく。赤い剣が手から滑り落ち、玉座の階段で砕けた。'),
        say('varrick', 'hurt', 'O Arauto... vai apagar tudo... e vocês vão agradecer por isso...', 'The Herald... will put out everything... and you will thank him for it...', 'L\'Araldo... spegnerà tutto... e voi lo ringrazierete...', 'El Heraldo... lo apagará todo... y vosotros se lo agradeceréis...', '使者が……すべてを消す……お前たちは……感謝することになる……'),
        say('mira', 'determined', 'Quem é o Arauto? Responda!', 'Who is the Herald? Answer!', 'Chi è l\'Araldo? Rispondi!', '¿Quién es el Heraldo? ¡Responde!', '使者って誰なの？答えて！'),
        say('varrick', 'hurt', 'Nunca vi o rosto dele... Só a voz. Calma. Gentil. Como a de um padre... dando a extrema-unção...', 'I never saw his face... Only the voice. Calm. Gentle. Like a priest\'s... giving last rites...', 'Non ho mai visto il suo volto... Solo la voce. Calma. Gentile. Come quella di un prete... che dà l\'estrema unzione...', 'Nunca vi su rostro... Solo la voz. Tranquila. Amable. Como la de un sacerdote... dando la extremaunción...', '顔は見たことがない……声だけだ。穏やかで……優しい。まるで……臨終の祈りを捧げる司祭のような……'),
        set('varrick_defeated'),
        nar('Nos aposentos do capitão, entre mapas e ordens de prisão, há uma caixa de madeira com o selo da aurora. Dentro, uma carta amarelada, endereçada a Aren.', 'In the captain\'s quarters, among maps and arrest orders, there is a wooden box bearing the aurora seal. Inside, a yellowed letter, addressed to Aren.', 'Negli alloggi del capitano, tra mappe e ordini d\'arresto, c\'è una scatola di legno con il sigillo dell\'aurora. Dentro, una lettera ingiallita, indirizzata ad Aren.', 'En los aposentos del capitán, entre mapas y órdenes de arresto, hay una caja de madera con el sello de la aurora. Dentro, una carta amarillenta, dirigida a Aren.', '隊長の部屋、地図や逮捕状の間に、オーロラの印が押された木箱があった。中には、アレン宛ての黄ばんだ手紙。'),
        give('carta_lyra', 1),
        say('brann', 'sad', 'Varrick patrulhava Vila Aurora na Noite Cinzenta. Deve ter achado isso nos escombros e guardado. Ele guardava tudo que podia virar moeda.', 'Varrick patrolled Aurora Village on the Grey Night. He must have found this in the rubble and kept it. He kept anything that could become a coin.', 'Varrick pattugliava Villa Aurora nella Notte Grigia. Deve averla trovata tra le macerie e conservata. Teneva tutto ciò che poteva diventare moneta.', 'Varrick patrullaba Villa Aurora en la Noche Gris. Debió de encontrar esto entre los escombros y guardarlo. Guardaba todo lo que pudiera volverse moneda.', 'ヴァリックは灰色の夜にオーロラ村を巡回していた。瓦礫の中で見つけて、取っておいたんだろう。金になりそうなものは何でも取っておく奴だった。'),
        say('aren', 'sad', 'É a letra dela...', 'It\'s her handwriting...', 'È la sua calligrafia...', 'Es su letra...', '姉さんの字だ……'),
        LYRA_LETTER,
        say('aren', 'hurt', '"Não procure culpa onde não existe"... Cinco anos. Cinco anos carregando isso, e ela... ela já tinha me perdoado antes mesmo de ir.', '"Do not look for guilt where there is none"... Five years. Five years carrying it, and she... she had already forgiven me before she even left.', '"Non cercare colpe dove non ce ne sono"... Cinque anni. Cinque anni a portarmelo dietro, e lei... mi aveva già perdonato prima ancora di partire.', '"No busques culpa donde no la hay"... Cinco años. Cinco años cargándolo, y ella... ya me había perdonado antes de irse.', '「罪のないところに罪を探さないで」……五年だ。五年も背負ってきたのに、姉さんは……出ていく前から、僕を許してたんだ。'),
        nar('Aren chora. Sef é a primeira a abraçá-lo, sem nenhuma piada. Depois Mira. Depois Tova, que abraça todos de uma vez. Brann fica de guarda na porta, de costas, para ninguém ver o rosto dele.', 'Aren weeps. Sef is the first to hug him, without a single joke. Then Mira. Then Tova, who hugs them all at once. Brann stands guard at the door, back turned, so no one can see his face.', 'Aren piange. Sef è la prima ad abbracciarlo, senza nessuna battuta. Poi Mira. Poi Tova, che li abbraccia tutti insieme. Brann fa la guardia alla porta, di spalle, perché nessuno veda il suo volto.', 'Aren llora. Sef es la primera en abrazarlo, sin ninguna broma. Luego Mira. Luego Tova, que los abraza a todos a la vez. Brann monta guardia en la puerta, de espaldas, para que nadie le vea la cara.', 'アレンは泣いた。最初に抱きしめたのはセフだった。冗談ひとつ言わずに。次にミラ。それからトーヴァが全員まとめて抱きしめた。ブランは扉の前で見張りに立ち、誰にも顔を見られないよう背を向けていた。'),
        { journal: 'j_carta' },
        say('kael', 'neutral', '"Alguém me chamou para as Ruínas"... Quem? E como se chega lá? Os Picos ao norte são uma muralha de neve.', '"Someone called me to the Ruins"... Who? And how do you get there? The northern Peaks are a wall of snow.', '"Qualcuno mi ha chiamata alle Rovine"... Chi? E come ci si arriva? I Picchi a nord sono un muro di neve.', '"Alguien me llamó a las Ruinas"... ¿Quién? ¿Y cómo se llega allí? Los Picos del norte son una muralla de nieve.', '「誰かが遺跡に呼んだ」……誰が？それにどうやって行く？北の峰は雪の壁だよ。'),
        say('aren', 'determined', 'O Irmão Caelum. Ele sempre sabe o caminho. Vamos voltar aos Picos e pedir a ajuda dele.', 'Brother Caelum. He always knows the way. Let\'s go back to the Peaks and ask for his help.', 'Fratello Caelum. Lui conosce sempre la strada. Torniamo ai Picchi e chiediamo il suo aiuto.', 'El Hermano Caelum. Siempre conoce el camino. Volvamos a los Picos y pidámosle ayuda.', 'カエルム修道士だ。あの人はいつも道を知ってる。峰に戻って助けを頼もう。'),
        { save: true }
      ],
      lose: [{ heal: true }, say('tova', 'hurt', 'Ai! Esse capitão bate mais forte do que eu lembrava. Recuar, respirar e martelar de novo!', 'Ow! That captain hits harder than I remembered. Fall back, breathe and hammer again!', 'Ahi! Quel capitano picchia più forte di quanto ricordassi. Ritirarsi, respirare e martellare di nuovo!', '¡Ay! Ese capitán pega más fuerte de lo que recordaba. ¡Retirarse, respirar y volver a martillar!', 'いてて！あの隊長、覚えてたより強いね。下がって、息して、もう一回ぶっ叩く！'), { warp: { map: 'fortaleza_rubra', x: 25, y: 8, dir: 'down' } }]
    }
  ];

  S.ev_varrick = VARRICK;
  S.npc_varrick = [
    IF(fl('tova_freed'), VARRICK, [
      say('varrick', 'smirk', 'Ainda aqui embaixo, ratinhos? Subam quando tiverem coragem. Eu espero sentado.', 'Still down there, little rats? Come up when you find the courage. I\'ll wait sitting down.', 'Ancora laggiù, topolini? Salite quando avrete coraggio. Aspetto seduto.', '¿Todavía ahí abajo, ratitas? Subid cuando tengáis valor. Espero sentado.', 'まだ下にいるのか、ネズミども？勇気が出たら上がってこい。座って待っててやる。')
    ])
  ];

  S.ev_ruinas_chegada = [
    nar('No topo da escadaria, o céu não está acima: está em volta. Ilhas de pedra flutuam num mar de nuvens, e a aurora passa tão perto que dá para ouvir seu canto fraco.', 'At the top of the stairway, the sky is not above: it is all around. Islands of stone float on a sea of clouds, and the aurora passes so close you can hear its faint song.', 'In cima alla scalinata, il cielo non è sopra: è tutto intorno. Isole di pietra fluttuano in un mare di nuvole, e l\'aurora passa così vicino che se ne sente il debole canto.', 'En lo alto de la escalinata, el cielo no está arriba: está alrededor. Islas de piedra flotan en un mar de nubes, y la aurora pasa tan cerca que se oye su débil canto.', '石段の頂では、空は頭上ではなく周りにあった。石の島が雲の海に浮かび、オーロラがすぐそばを流れて、そのかすかな歌が聞こえる。'),
    say('mira', 'surprised', 'As Ruínas Celestes... O templo das sete guardiãs. Os livros dizem que ninguém sobe aqui há trezentos anos.', 'The Celestial Ruins... The temple of the seven guardians. The books say no one has climbed here in three hundred years.', 'Le Rovine Celesti... Il tempio delle sette custodi. I libri dicono che nessuno sale quassù da trecento anni.', 'Las Ruinas Celestes... El templo de las siete guardianas. Los libros dicen que nadie ha subido aquí en trescientos años.', '天空の遺跡……七人の守り手の神殿。本には、三百年誰も登っていないって。'),
    say('aren', 'determined', 'O pingente está quente. Muito quente. Ela está aqui. Eu sinto.', 'The pendant is warm. Very warm. She is here. I can feel it.', 'Il ciondolo è caldo. Molto caldo. Lei è qui. Lo sento.', 'El colgante está caliente. Muy caliente. Ella está aquí. Lo siento.', 'ペンダントが温かい。すごく温かい。姉さんはここにいる。感じるんだ。')
  ];

  S.ev_ruinas_eco = [
    nar('Uma brisa atravessa um arco quebrado e, por um instante, vozes de muito tempo atrás ecoam entre as pedras.', 'A breeze passes through a broken arch and, for a moment, voices from long ago echo among the stones.', 'Una brezza attraversa un arco spezzato e, per un istante, voci di tanto tempo fa echeggiano tra le pietre.', 'Una brisa atraviesa un arco roto y, por un instante, voces de hace mucho tiempo resuenan entre las piedras.', '崩れたアーチを風が抜け、一瞬、遠い昔の声が石の間に響いた。'),
    say('eco', 'sad', '"...Irmão, não faça isso. A luz precisa de nós."', '"...Brother, don\'t do this. The light needs us."', '"...Fratello, non farlo. La luce ha bisogno di noi."', '"...Hermano, no lo hagas. La luz nos necesita."', '「……兄弟よ、やめて。光には私たちが必要なの」'),
    say('eco', 'neutral', '"A luz precisa de nós há mil anos. Quantos de nós ela ainda vai comer? Eu me recuso. Eu me recuso a ser alimento para o céu."', '"The light has needed us for a thousand years. How many more of us will it eat? I refuse. I refuse to be food for the sky."', '"La luce ha bisogno di noi da mille anni. Quanti altri di noi divorerà? Mi rifiuto. Mi rifiuto di essere cibo per il cielo."', '"La luz nos necesita desde hace mil años. ¿Cuántos más de nosotros se comerá? Me niego. Me niego a ser alimento para el cielo."', '「光は千年も私たちを必要としてきた。あと何人喰らえば気が済む？私は拒む。空の糧になるのは拒む」'),
    say('mira', 'sad', 'O sétimo guardião... a voz dele é tão triste. Quase parece... conhecida.', 'The seventh guardian... his voice is so sad. It almost sounds... familiar.', 'Il settimo custode... la sua voce è così triste. Sembra quasi... familiare.', 'El séptimo guardián... su voz es tan triste. Casi suena... conocida.', '七人目の守り手……なんて悲しい声。なんだか……聞き覚えがあるような。')
  ];

  const LYRA_FIGHT = [
    nar('No alto do templo, um casulo de cinza do tamanho de uma pessoa pulsa como um coração. Dentro dele, uma silhueta encolhida. E uma voz, cantando muito baixinho.', 'At the top of the temple, a person-sized cocoon of ash pulses like a heart. Inside it, a curled-up silhouette. And a voice, singing very softly.', 'In cima al tempio, un bozzolo di cenere grande come una persona pulsa come un cuore. Dentro, una sagoma rannicchiata. E una voce che canta piano piano.', 'En lo alto del templo, un capullo de ceniza del tamaño de una persona late como un corazón. Dentro, una silueta encogida. Y una voz, cantando muy bajito.', '神殿の最上部で、人ほどの大きさの灰の繭が心臓のように脈打っている。中には丸くなった人影。そして、とても小さな歌声。'),
    LULLABY,
    say('aren', 'hurt', 'Lyra... LYRA! Sou eu! Sou o Aren!', 'Lyra... LYRA! It\'s me! It\'s Aren!', 'Lyra... LYRA! Sono io! Sono Aren!', 'Lyra... ¡LYRA! ¡Soy yo! ¡Soy Aren!', 'リラ……リラ！僕だよ！アレンだよ！'),
    { shake: 0.6 },
    nar('O casulo se rasga. O que sai dele tem o rosto de Lyra, mas os olhos são poços de cinza, e a voz vem de muito longe.', 'The cocoon tears open. What emerges has Lyra\'s face, but its eyes are wells of ash, and its voice comes from very far away.', 'Il bozzolo si squarcia. Ciò che ne esce ha il volto di Lyra, ma gli occhi sono pozzi di cenere, e la voce viene da molto lontano.', 'El capullo se rasga. Lo que sale tiene el rostro de Lyra, pero sus ojos son pozos de ceniza, y su voz viene de muy lejos.', '繭が裂けた。出てきたものはリラの顔をしていたが、その目は灰の井戸で、声ははるか遠くから聞こえた。'),
    say('lyra_ash', 'angry', 'Por que você se escondeu, Aren? Eu chamei. Eu chamei e você não veio. Cinco anos chamando.', 'Why did you hide, Aren? I called. I called and you didn\'t come. Five years calling.', 'Perché ti sei nascosto, Aren? Ho chiamato. Ho chiamato e non sei venuto. Cinque anni a chiamare.', '¿Por qué te escondiste, Aren? Te llamé. Te llamé y no viniste. Cinco años llamando.', 'どうして隠れたの、アレン？呼んだのに。呼んだのに来なかった。五年も呼び続けたのに。'),
    say('mira', 'surprised', 'Aren, não é ela falando! A cinza usa a sua culpa como voz. Ela é uma âncora: alguém a prendeu aqui para segurar a aurora apagada!', 'Aren, that\'s not her talking! The ash is using your guilt as a voice. She is an anchor: someone bound her here to hold the aurora down!', 'Aren, non è lei che parla! La cenere usa la tua colpa come voce. È un\'ancora: qualcuno l\'ha legata qui per tenere spenta l\'aurora!', '¡Aren, no es ella la que habla! La ceniza usa tu culpa como voz. ¡Es un ancla: alguien la ató aquí para mantener la aurora apagada!', 'アレン、あれは彼女の言葉じゃない！灰はあなたの罪悪感を声にしてるの。彼女は錨よ。誰かがオーロラを消したままにするため、ここに縛りつけたの！'),
    say('aren', 'determined', 'Eu sei. Eu li a carta dela. ...Lyra, eu não vou me esconder desta vez. E não vou te machucar. Eu vou só segurar sua mão até você lembrar.', 'I know. I read her letter. ...Lyra, I won\'t hide this time. And I won\'t hurt you. I\'m just going to hold your hand until you remember.', 'Lo so. Ho letto la sua lettera. ...Lyra, questa volta non mi nasconderò. E non ti farò del male. Ti terrò solo la mano finché non ricorderai.', 'Lo sé. Leí su carta. ...Lyra, esta vez no me esconderé. Y no te haré daño. Solo voy a sostener tu mano hasta que recuerdes.', 'わかってる。姉さんの手紙を読んだから。……リラ、今度は隠れない。傷つけもしない。思い出すまで、ただ手を握ってるよ。'),
    {
      battle: { enemies: ['lyra_corrompida'], boss: true, bg: 'ruins', canFlee: false },
      win: [
        nar('A cinza se quebra em volta de Lyra como uma casca. Aren corre e a segura antes que ela caia. No peito dela, presa num cordão, brilha a outra metade do pingente.', 'The ash cracks around Lyra like a shell. Aren runs and catches her before she falls. On her chest, on a cord, shines the other half of the pendant.', 'La cenere si spezza intorno a Lyra come un guscio. Aren corre e la sorregge prima che cada. Sul suo petto, appesa a un cordino, brilla l\'altra metà del ciondolo.', 'La ceniza se quiebra alrededor de Lyra como una cáscara. Aren corre y la sujeta antes de que caiga. En su pecho, colgada de un cordón, brilla la otra mitad del colgante.', '灰が殻のようにリラの周りで割れた。アレンは駆け寄り、倒れる前に彼女を抱きとめた。その胸の紐には、ペンダントのもう半分が光っていた。'),
        nar('As duas metades se tocam. Há um som como de sino distante, e uma luz morna e azul envolve os dois irmãos.', 'The two halves touch. There is a sound like a distant bell, and a warm blue light wraps around the two siblings.', 'Le due metà si toccano. C\'è un suono come di campana lontana, e una luce calda e azzurra avvolge i due fratelli.', 'Las dos mitades se tocan. Suena algo como una campana lejana, y una luz tibia y azul envuelve a los dos hermanos.', 'ふたつの半分が触れ合った。遠くの鐘のような音がして、温かく青い光が姉弟を包みこんだ。'),
        say('lyra', 'sad', '...Aren? Você está... tão alto. Quanto tempo eu dormi?', '...Aren? You\'re... so tall. How long did I sleep?', '...Aren? Sei... così alto. Quanto ho dormito?', '...¿Aren? Estás... tan alto. ¿Cuánto tiempo dormí?', '……アレン？ずいぶん……背が伸びたのね。私、どれくらい眠ってたの？'),
        say('aren', 'hurt', 'Cinco anos. Lyra, eu sinto muito. Eu fiquei debaixo da escada. Eu devia ter saído, eu devia ter ido atrás de você...', 'Five years. Lyra, I\'m so sorry. I stayed under the stairs. I should have come out, I should have gone after you...', 'Cinque anni. Lyra, mi dispiace tanto. Sono rimasto sotto le scale. Avrei dovuto uscire, avrei dovuto venirti dietro...', 'Cinco años. Lyra, lo siento mucho. Me quedé bajo la escalera. Debí salir, debí ir tras de ti...', '五年だよ。リラ、本当にごめん。階段の下にいたんだ。出ていくべきだった。追いかけるべきだったのに……'),
        say('lyra', 'happy', 'Você tinha catorze anos e me obedeceu. E agora atravessou o mundo inteiro para me desobedecer. Você sempre foi péssimo em se esconder, pequena brasa.', 'You were fourteen and you obeyed me. And now you crossed the whole world to disobey me. You were always terrible at hiding, little ember.', 'Avevi quattordici anni e mi hai obbedito. E ora hai attraversato il mondo intero per disobbedirmi. Sei sempre stato pessimo a nasconderti, piccola brace.', 'Tenías catorce años y me obedeciste. Y ahora cruzaste el mundo entero para desobedecerme. Siempre fuiste pésimo escondiéndote, pequeña brasa.', 'あなたは十四歳で、私の言うことを聞いた。そして今、私に逆らうために世界の果てまで来てくれた。昔から隠れるのが下手なのよ、小さな火。'),
        set('lyra_freed'),
        { shake: 0.8 },
        { sfx: 'debuff' },
        nar('O céu escurece de repente. Uma voz mansa, conhecida demais, desce de todas as direções ao mesmo tempo.', 'The sky suddenly darkens. A gentle voice, all too familiar, descends from every direction at once.', 'Il cielo si oscura all\'improvviso. Una voce mite, fin troppo familiare, scende da ogni direzione contemporaneamente.', 'El cielo se oscurece de repente. Una voz mansa, demasiado conocida, desciende desde todas las direcciones a la vez.', '空が急に暗くなった。穏やかで、聞き慣れすぎた声が、あらゆる方向から同時に降りてきた。'),
        say('caelum_herald', 'sad', 'Então você conseguiu, Aren. Eu sabia que conseguiria. Por isso o ajudei. Por isso curei suas feridas, servi seu chá, abri a neve para você.', 'So you did it, Aren. I knew you would. That is why I helped you. That is why I healed your wounds, poured your tea, parted the snow for you.', 'Dunque ce l\'hai fatta, Aren. Sapevo che ci saresti riuscito. Per questo ti ho aiutato. Per questo ho curato le tue ferite, ti ho servito il tè, ho aperto la neve per te.', 'Así que lo lograste, Aren. Sabía que lo lograrías. Por eso te ayudé. Por eso curé tus heridas, te serví el té, abrí la nieve para ti.', 'やり遂げたね、アレン。君ならできると思っていた。だから助けたんだ。だから傷を癒し、お茶を注ぎ、雪を開いた。'),
        say('aren', 'surprised', 'Irmão... Caelum?', 'Brother... Caelum?', 'Fratello... Caelum?', '¿Hermano... Caelum?', 'カエルム……修道士？'),
        say('lyra', 'hurt', 'Foi ele, Aren. Foi ele quem me chamou naquela noite. O sétimo guardião. O Arauto das Cinzas. Foi ele quem apagou o céu.', 'It was him, Aren. He was the one who called me that night. The seventh guardian. The Herald of Ash. He is the one who put out the sky.', 'È stato lui, Aren. È lui che mi ha chiamata quella notte. Il settimo custode. L\'Araldo della Cenere. È lui che ha spento il cielo.', 'Fue él, Aren. Él fue quien me llamó aquella noche. El séptimo guardián. El Heraldo de las Cenizas. Él apagó el cielo.', 'あの人よ、アレン。あの夜、私を呼んだのはあの人。七人目の守り手。灰の使者。空を消したのは、あの人なの。'),
        say('caelum_herald', 'neutral', 'Eu precisava da âncora quebrada por alguém que a amasse. Agora a aurora não tem mais nada que a prenda a este mundo. Venham ao Santuário do Véu, acima destas ruínas. Vou terminar o que comecei há cinco anos.', 'I needed the anchor broken by someone who loved her. Now the aurora has nothing left to bind it to this world. Come to the Sanctum of the Veil, above these ruins. I will finish what I began five years ago.', 'Avevo bisogno che l\'ancora fosse spezzata da qualcuno che la amasse. Ora l\'aurora non ha più nulla che la leghi a questo mondo. Venite al Santuario del Velo, sopra queste rovine. Finirò ciò che ho iniziato cinque anni fa.', 'Necesitaba que el ancla la rompiera alguien que la amara. Ahora la aurora ya no tiene nada que la ate a este mundo. Venid al Santuario del Velo, sobre estas ruinas. Terminaré lo que empecé hace cinco años.', '錨は、彼女を愛する者に壊してもらう必要があった。もうオーロラをこの世界に繋ぎとめるものは何もない。この遺跡の上、ヴェールの聖域へ来なさい。五年前に始めたことを終わらせよう。'),
        say('caelum_herald', 'sad', 'Eu sinto muito, Aren. De verdade. O chá era sincero.', 'I am sorry, Aren. Truly. The tea was sincere.', 'Mi dispiace, Aren. Davvero. Il tè era sincero.', 'Lo siento, Aren. De verdad. El té era sincero.', 'すまない、アレン。本当に。あのお茶だけは本心だった。'),
        set('caelum_revealed'),
        say('sef', 'angry', 'Eu SABIA. Ninguém é tão gentil de graça. Eu sabia e mesmo assim gostei do chá dele.', 'I KNEW it. Nobody is that kind for free. I knew, and I still liked his tea.', 'Lo SAPEVO. Nessuno è così gentile gratis. Lo sapevo e mi è piaciuto lo stesso il suo tè.', 'Lo SABÍA. Nadie es tan amable gratis. Lo sabía y aun así me gustó su té.', 'やっぱりね。タダで親切な人なんていない。わかってたのに、あのお茶は好きだった。'),
        say('aren', 'sad', 'Eu também.', 'So did I.', 'Anche a me.', 'A mí también.', '僕もだよ。'),
        { journal: 'j_verdade' }
      ],
      lose: [
        { heal: true },
        nar('Lyra hesita no último golpe. Os olhos de cinza piscam, e por um instante parecem azuis. Ela recua para dentro do casulo, cantando.', 'Lyra hesitates on the final blow. The ash eyes flicker, and for an instant they seem blue. She retreats into the cocoon, singing.', 'Lyra esita sull\'ultimo colpo. Gli occhi di cenere tremolano, e per un istante sembrano azzurri. Si ritira nel bozzolo, cantando.', 'Lyra duda en el último golpe. Los ojos de ceniza parpadean, y por un instante parecen azules. Se retira al capullo, cantando.', 'リラは最後の一撃をためらった。灰の目が揺らぎ、一瞬だけ青く見えた。彼女は歌いながら繭の中へ戻っていく。'),
        say('aren', 'determined', 'Ela não quis me ferir. Ela ainda está lá dentro. Eu volto, Lyra. Quantas vezes forem precisas.', 'She didn\'t want to hurt me. She\'s still in there. I\'ll come back, Lyra. As many times as it takes.', 'Non voleva ferirmi. È ancora lì dentro. Tornerò, Lyra. Tutte le volte che servirà.', 'No quiso herirme. Sigue ahí dentro. Volveré, Lyra. Todas las veces que haga falta.', '僕を傷つけたくなかったんだ。まだあの中にいる。また来るよ、リラ。何度でも。'),
        { warp: { map: 'ruinas_celestes', x: 24, y: 13, dir: 'up' } }
      ]
    }
  ];

  S.ev_lyra = LYRA_FIGHT;
  S.npc_lyra_casulo = LYRA_FIGHT;

  S.npc_lyra_ruinas = [
    IF(fl('lyra_conversa', false), [
      say('lyra', 'sad', 'Ele não é mau, Aren. É isso que mais dói. Caelum cuidou de mim durante esses cinco anos. Cantava comigo quando eu esquecia a letra.', 'He is not evil, Aren. That is what hurts the most. Caelum looked after me during these five years. He sang with me when I forgot the words.', 'Non è malvagio, Aren. È questo che fa più male. Caelum si è preso cura di me in questi cinque anni. Cantava con me quando dimenticavo le parole.', 'No es malo, Aren. Eso es lo que más duele. Caelum me cuidó durante estos cinco años. Cantaba conmigo cuando olvidaba la letra.', 'あの人は悪人じゃないの、アレン。それが一番つらい。この五年、カエルムは私の世話をしてくれた。歌詞を忘れると一緒に歌ってくれたの。'),
      say('lyra', 'neutral', 'A aurora exige que um guardião se entregue a ela a cada geração. Ele viu todos os irmãos virarem luz, um por um. Quando chegou a vez dele, decidiu que o céu não comeria mais ninguém.', 'The aurora demands that a guardian give themselves to it every generation. He watched all his brothers and sisters become light, one by one. When his turn came, he decided the sky would eat no one else.', 'L\'aurora esige che un custode si doni a lei a ogni generazione. Lui ha visto tutti i suoi fratelli diventare luce, uno a uno. Quando è arrivato il suo turno, ha deciso che il cielo non avrebbe divorato più nessuno.', 'La aurora exige que un guardián se entregue a ella cada generación. Él vio a todos sus hermanos volverse luz, uno a uno. Cuando le llegó su turno, decidió que el cielo no se comería a nadie más.', 'オーロラは世代ごとに守り手一人を捧げることを求める。彼は仲間が一人ずつ光になるのを見てきた。自分の番が来たとき、もう空に誰も喰わせないと決めたの。'),
      say('lyra', 'sad', 'Então ele decidiu apagar o céu inteiro. Para que ninguém mais precisasse se sacrificar. Ele acha que é misericórdia.', 'So he decided to put out the whole sky. So that no one would ever have to sacrifice themselves again. He thinks it is mercy.', 'Così ha deciso di spegnere il cielo intero. Perché nessuno dovesse più sacrificarsi. Pensa che sia misericordia.', 'Así que decidió apagar el cielo entero. Para que nadie tuviera que sacrificarse nunca más. Cree que es misericordia.', 'だから空をまるごと消すことにした。もう誰も犠牲にならなくていいように。彼はそれを慈悲だと思ってる。'),
      say('aren', 'determined', 'Mas sem a aurora, a cinza engole Valdoria. Ele troca um sacrifício por todos. Deve existir outro jeito. Um em que ninguém precise sumir sozinho.', 'But without the aurora, the ash swallows Valdoria. He trades one sacrifice for everyone. There has to be another way. One where no one has to vanish alone.', 'Ma senza l\'aurora, la cenere inghiotte Valdoria. Scambia un sacrificio per tutti. Ci dev\'essere un altro modo. Uno in cui nessuno debba sparire da solo.', 'Pero sin la aurora, la ceniza se traga Valdoria. Cambia un sacrificio por todos. Tiene que haber otra manera. Una en la que nadie tenga que desaparecer solo.', 'でもオーロラがなければ、灰がヴァルドリアを呑みこむ。一人の犠牲を、みんなの犠牲と取り替えてるだけだ。別の道があるはずだよ。誰もひとりで消えなくていい道が。'),
      say('lyra', 'happy', '"Sozinho"... Você aprendeu isso com eles, não foi? Com esses amigos barulhentos que não param de olhar para você como se você fosse o herói deles.', '"Alone"... You learned that from them, didn\'t you? From these noisy friends who keep looking at you as if you were their hero.', '"Da solo"... L\'hai imparato da loro, vero? Da questi amici rumorosi che continuano a guardarti come se fossi il loro eroe.', '"Solo"... Lo aprendiste de ellos, ¿verdad? De estos amigos ruidosos que no dejan de mirarte como si fueras su héroe.', '「ひとりで」……それはこの人たちから学んだのね？あなたを英雄みたいに見つめてる、このにぎやかな友達から。'),
      say('aren', 'happy', 'Eu me perdoei, Lyra. Por aquela noite. Demorei cinco anos, uma carta e um mundo inteiro, mas me perdoei.', 'I forgave myself, Lyra. For that night. It took five years, a letter and a whole world, but I forgave myself.', 'Mi sono perdonato, Lyra. Per quella notte. Ci sono voluti cinque anni, una lettera e un mondo intero, ma mi sono perdonato.', 'Me perdoné, Lyra. Por aquella noche. Me llevó cinco años, una carta y un mundo entero, pero me perdoné.', '自分を許したよ、リラ。あの夜のことを。五年と、手紙一通と、世界ひとつ分かかったけど、許せたんだ。'),
      say('lyra', 'happy', 'Então vá. Eu vou estar aqui, cantando. Quando acabar, a gente volta para casa e come pão de mel até passar mal.', 'Then go. I will be here, singing. When it\'s over, we go home and eat honey bread until we feel sick.', 'Allora va\'. Io sarò qui, a cantare. Quando sarà finita, torniamo a casa e mangiamo pane al miele finché non stiamo male.', 'Entonces ve. Yo estaré aquí, cantando. Cuando acabe, volvemos a casa y comemos pan de miel hasta reventar.', 'じゃあ行って。私はここで歌ってる。終わったら一緒に帰って、お腹を壊すまで蜂蜜パンを食べましょう。'),
      { heal: true },
      set('lyra_conversa'),
      { journal: 'j_perdao' },
      { save: true }
    ], [
      say('lyra', 'happy', 'O santuário fica acima, depois da escadaria ao norte. Eu canto daqui. Se ficar difícil, escute. Vou estar cantando para você.', 'The sanctum is above, past the northern stairway. I\'ll sing from here. If it gets hard, listen. I\'ll be singing for you.', 'Il santuario è sopra, oltre la scalinata a nord. Canto da qui. Se diventa difficile, ascolta. Canterò per te.', 'El santuario está arriba, pasando la escalinata del norte. Canto desde aquí. Si se pone difícil, escucha. Estaré cantando para ti.', '聖域はこの上、北の石段の先よ。私はここで歌ってる。苦しくなったら耳を澄ませて。あなたのために歌ってるから。'),
      { heal: true }
    ])
  ];

  S.ev_ruinas_bloqueio = [
    IF(fl('lyra_freed', false), [
      say('aren', 'determined', 'Não vou subir mais nada antes de chegar até ela. A Lyra está aqui, no alto do templo.', 'I\'m not climbing any further before I reach her. Lyra is here, at the top of the temple.', 'Non salgo oltre prima di averla raggiunta. Lyra è qui, in cima al tempio.', 'No subiré más antes de llegar hasta ella. Lyra está aquí, en lo alto del templo.', '姉さんのところに行くまで、これ以上は登らない。リラはここ、神殿の上にいる。')
    ], [
      say('aren', 'neutral', 'Uma barreira de cinza fecha a escadaria. Parece... esperar alguma coisa.', 'A barrier of ash seals the stairway. It seems to be... waiting for something.', 'Una barriera di cenere chiude la scalinata. Sembra... aspettare qualcosa.', 'Una barrera de ceniza cierra la escalinata. Parece... esperar algo.', '灰の障壁が石段を塞いでる。何かを……待っているみたいだ。')
    ])
  ];

  S.npc_vulto = [
    sideQuest({
      id: 'sq_lembrancas_vulto',
      offer: [
        say('vulto', 'neutral', 'Boa noite, ou bom dia. Para mim é sempre a Noite Cinzenta. Morri vendendo lanternas naquela noite. Que ironia.', 'Good evening, or good morning. For me it is always the Grey Night. I died selling lanterns that night. How ironic.', 'Buonasera, o buongiorno. Per me è sempre la Notte Grigia. Sono morto vendendo lanterne quella notte. Che ironia.', 'Buenas noches, o buenos días. Para mí siempre es la Noche Gris. Morí vendiendo linternas esa noche. Qué ironía.', 'こんばんは、それともおはよう。私にとってはいつでも灰色の夜でしてね。あの夜、ランタンを売りながら死にました。皮肉なものです。'),
        say('vulto', 'sad', 'Os espectros destas ruínas carregam lembranças roubadas. Algumas são minhas. Derrote seis deles e talvez eu lembre o rosto da minha esposa.', 'The spectres of these ruins carry stolen memories. Some of them are mine. Defeat six of them and perhaps I will remember my wife\'s face.', 'Gli spettri di queste rovine portano ricordi rubati. Alcuni sono miei. Sconfiggine sei e forse ricorderò il volto di mia moglie.', 'Los espectros de estas ruinas llevan recuerdos robados. Algunos son míos. Derrota a seis y quizá recuerde el rostro de mi esposa.', 'この遺跡の亡霊たちは盗んだ記憶を抱えています。いくつかは私のものです。六体倒していただければ、妻の顔を思い出せるかもしれません。')
      ],
      accept: [say('aren', 'sad', 'Lembranças são tudo o que sobra de alguém. Eu vou buscar as suas.', 'Memories are all that is left of someone. I\'ll bring yours back.', 'I ricordi sono tutto ciò che resta di qualcuno. Riporterò i tuoi.', 'Los recuerdos son todo lo que queda de alguien. Traeré los tuyos.', '記憶は、その人に残された全部だから。あなたの記憶を取り戻してくるよ。')],
      decline: [say('vulto', 'neutral', 'Fantasmas têm tempo. É praticamente só o que temos.', 'Ghosts have time. It is practically all we have.', 'I fantasmi hanno tempo. È praticamente tutto ciò che abbiamo.', 'Los fantasmas tenemos tiempo. Es prácticamente lo único que tenemos.', '幽霊には時間があります。ほとんどそれしかありませんがね。')],
      active: [
        IF(fl('vulto_lembranca', false), [
          say('vulto', 'neutral', 'Os espectros vagam pelas ilhas do templo. E... se não for pedir demais, quando voltar, me empresta uma lembrança sua? Só para eu lembrar como é sentir alguma coisa.', 'The spectres roam the temple islands. And... if it\'s not too much to ask, when you come back, would you lend me a memory of yours? Just so I can recall what it\'s like to feel something.', 'Gli spettri vagano per le isole del tempio. E... se non chiedo troppo, quando torni, mi presteresti un tuo ricordo? Solo per ricordare cosa si prova a sentire qualcosa.', 'Los espectros vagan por las islas del templo. Y... si no es mucho pedir, cuando vuelvas, ¿me prestarías un recuerdo tuyo? Solo para recordar qué se siente al sentir algo.', '亡霊たちは神殿の島々をさまよっています。それと……厚かましいお願いですが、戻られたら、あなたの思い出をひとつ貸していただけませんか？何かを感じるのがどういうことか、思い出したいのです。'),
          {
            choice: [
              op([
                say('aren', 'happy', 'A Lyra me ensinou a fazer pão de mel quando eu tinha seis anos. Eu queimei tudo. Ela comeu mesmo assim, inteiro, e disse que era o melhor pão do mundo. Eu acreditei.', 'Lyra taught me to make honey bread when I was six. I burned all of it. She ate it anyway, the whole thing, and said it was the best bread in the world. I believed her.', 'Lyra mi ha insegnato a fare il pane al miele quando avevo sei anni. L\'ho bruciato tutto. Lei l\'ha mangiato lo stesso, tutto quanto, e ha detto che era il pane più buono del mondo. Le ho creduto.', 'Lyra me enseñó a hacer pan de miel cuando tenía seis años. Lo quemé entero. Ella se lo comió igual, todo, y dijo que era el mejor pan del mundo. Le creí.', '六歳のとき、リラが蜂蜜パンの作り方を教えてくれたんだ。全部焦がした。でも姉さんは全部食べて、世界一のパンだって言った。僕は信じたよ。'),
                say('vulto', 'happy', '...Ah. Sim. Isso é sentir. É quente. Tinha esquecido que lembrança tem gosto.', '...Ah. Yes. That is feeling. It is warm. I had forgotten that memories have a taste.', '...Ah. Sì. Questo è sentire. È caldo. Avevo dimenticato che i ricordi hanno un sapore.', '...Ah. Sí. Eso es sentir. Es cálido. Había olvidado que los recuerdos tienen sabor.', '……ああ。そう、これが感じるということ。温かい。思い出に味があることを忘れていました。'),
                set('vulto_lembranca')
              ], 'Compartilhar uma lembrança de Lyra', 'Share a memory of Lyra', 'Condividere un ricordo di Lyra', 'Compartir un recuerdo de Lyra', 'リラの思い出を分ける'),
              { text: BYE_OPT, then: [] }
            ]
          }
        ], [
          say('vulto', 'neutral', 'Os espectros ainda carregam o resto. Quando todos caírem, volte. Quero me despedir direito.', 'The spectres still carry the rest. When they have all fallen, come back. I want to say goodbye properly.', 'Gli spettri portano ancora il resto. Quando saranno caduti tutti, torna. Voglio salutarti come si deve.', 'Los espectros aún llevan el resto. Cuando hayan caído todos, vuelve. Quiero despedirme como es debido.', '残りはまだ亡霊たちが持っています。全員倒れたら戻ってきてください。きちんとお別れがしたいのです。')
        ])
      ],
      doneFirst: [
        say('vulto', 'happy', 'Ela tinha sardas. E ria pelo nariz. Eu lembro agora. Obrigado, menino. Acho que finalmente posso fechar a loja.', 'She had freckles. And she laughed through her nose. I remember now. Thank you, boy. I think I can finally close up shop.', 'Aveva le lentiggini. E rideva col naso. Ora ricordo. Grazie, ragazzo. Credo di poter finalmente chiudere bottega.', 'Tenía pecas. Y se reía por la nariz. Ahora lo recuerdo. Gracias, muchacho. Creo que por fin puedo cerrar la tienda.', '彼女にはそばかすがあった。鼻で笑う人だった。今は思い出せます。ありがとう。やっと店じまいができそうです。'),
        say('vulto', 'neutral', 'Mas não hoje. Vou ficar mais um pouco. Para o caso de mais alguém precisar de uma lanterna.', 'But not today. I\'ll stay a little longer. In case someone else needs a lantern.', 'Ma non oggi. Resterò ancora un po\'. Nel caso qualcun altro abbia bisogno di una lanterna.', 'Pero hoy no. Me quedaré un poco más. Por si alguien más necesita una linterna.', 'でも今日ではありません。もう少しここにいます。誰かがまたランタンを必要とするかもしれませんから。')
      ],
      doneAfter: [say('vulto', 'happy', 'Sardas e uma risada pelo nariz. Repito todo dia, para não perder de novo.', 'Freckles and a laugh through the nose. I repeat it every day, so I won\'t lose it again.', 'Lentiggini e una risata col naso. Lo ripeto ogni giorno, per non perderlo di nuovo.', 'Pecas y una risa por la nariz. Lo repito cada día, para no perderlo otra vez.', 'そばかすと、鼻で笑う声。もう失くさないよう、毎日繰り返しています。')]
    }),
    shopMenu('vulto_fantasma', [
      say('vulto', 'neutral', 'Tudo aqui pertenceu a alguém que não precisa mais. Use bem. É a única homenagem que os mortos aceitam.', 'Everything here belonged to someone who no longer needs it. Use it well. It is the only tribute the dead accept.', 'Tutto qui è appartenuto a qualcuno che non ne ha più bisogno. Usalo bene. È l\'unico omaggio che i morti accettano.', 'Todo aquí perteneció a alguien que ya no lo necesita. Úsalo bien. Es el único homenaje que aceptan los muertos.', 'ここにあるものはすべて、もう必要としない誰かのものでした。大切に使ってください。死者が受け取る唯一の手向けです。')
    ])
  ];

  S.ev_santuario_entrada = [
    { music: 'final' },
    nar('O Santuário do Véu. Onde o céu termina e a cinza começa. Cada degrau guarda o eco de um guardião que virou luz.', 'The Sanctum of the Veil. Where the sky ends and the ash begins. Every step holds the echo of a guardian who became light.', 'Il Santuario del Velo. Dove il cielo finisce e la cenere comincia. Ogni gradino custodisce l\'eco di un guardiano diventato luce.', 'El Santuario del Velo. Donde el cielo termina y empieza la ceniza. Cada escalón guarda el eco de un guardián que se volvió luz.', 'ヴェールの聖域。空が終わり、灰が始まる場所。一段ごとに、光となった守護者たちのこだまが宿っている。'),
    say('aren', 'determined', 'Cinco anos atrás eu me escondi debaixo da mesa enquanto o céu se apagava. Hoje eu subo essa escada de olhos abertos.', 'Five years ago I hid under the table while the sky went dark. Today I climb these stairs with my eyes open.', 'Cinque anni fa mi nascosi sotto il tavolo mentre il cielo si spegneva. Oggi salgo questa scala a occhi aperti.', 'Hace cinco años me escondí debajo de la mesa mientras el cielo se apagaba. Hoy subo esta escalera con los ojos abiertos.', '五年前、空が消えていく間、僕はテーブルの下に隠れていた。今日は、目を開けたままこの階段を登る。'),
    { if: { flag: 'brann_joined' }, then: [
      say('brann', 'smirk', 'E não sobe sozinho, moleque. Alguém tem que segurar o escudo enquanto você faz discurso.', 'And you don\'t climb alone, kid. Someone has to hold the shield while you give speeches.', 'E non sali da solo, ragazzo. Qualcuno deve reggere lo scudo mentre fai discorsi.', 'Y no subes solo, chaval. Alguien tiene que sostener el escudo mientras das discursos.', 'ひとりじゃ登らせねえぞ、坊主。お前が演説してる間、誰かが盾を構えてなきゃな。')
    ], else: [] },
    { if: { flag: 'sef_joined' }, then: [
      say('sef', 'happy', 'Combinado: se a gente sobreviver, ninguém some sem avisar. Nunca mais. Nem você, nem eu.', 'Deal: if we survive, nobody disappears without a word. Never again. Not you, not me.', 'Patto: se sopravviviamo, nessuno sparisce senza dire niente. Mai più. Né tu, né io.', 'Trato: si sobrevivimos, nadie desaparece sin avisar. Nunca más. Ni tú, ni yo.', '約束ね。生き残ったら、誰も黙っていなくならない。二度と。あんたも、あたしも。')
    ], else: [] },
    { if: { flag: 'mira_joined' }, then: [
      say('mira', 'determined', 'Minhas mãos não tremem mais. Eu calculei tudo... e o resultado sempre dá "juntos".', 'My hands don\'t shake anymore. I ran every calculation... and the answer always comes out "together".', 'Le mie mani non tremano più. Ho fatto ogni calcolo... e il risultato è sempre "insieme".', 'Mis manos ya no tiemblan. Hice todos los cálculos... y el resultado siempre da "juntos".', 'もう手は震えない。全部計算したの……答えはいつも「みんな一緒に」だった。')
    ], else: [] },
    { journal: 'j_verdade' }
  ];

  S.ev_eco_santuario = [
    nar('Num nicho de pedra, uma inscrição gasta: "Aquele que segura a luz não deve segurá-la sozinho."', 'In a stone niche, a worn inscription: "The one who holds the light must not hold it alone."', 'In una nicchia di pietra, un\'iscrizione consunta: "Chi regge la luce non deve reggerla da solo."', 'En un nicho de piedra, una inscripción gastada: "Quien sostiene la luz no debe sostenerla solo."', '石の壁龕に、すり減った碑文がある。「光を抱く者は、ひとりで抱いてはならない」'),
    say('aren', 'sad', 'Caelum leu isso milhares de vezes. E mesmo assim acreditou que estava sozinho.', 'Caelum read this a thousand times. And still he believed he was alone.', 'Caelum l\'ha letto mille volte. Eppure ha creduto di essere solo.', 'Caelum leyó esto mil veces. Y aun así creyó que estaba solo.', 'カエルムはこれを何千回も読んだはずだ。それでも、自分はひとりだと信じてしまった。'),
    { heal: true },
    nar('Uma luz morna percorre o grupo. Feridas se fecham. Alguém, há muito tempo, deixou essa bênção para quem chegasse até aqui.', 'A warm light runs through the party. Wounds close. Someone, long ago, left this blessing for whoever made it this far.', 'Una luce tiepida attraversa il gruppo. Le ferite si chiudono. Qualcuno, tanto tempo fa, ha lasciato questa benedizione per chi fosse arrivato fin qui.', 'Una luz tibia recorre al grupo. Las heridas se cierran. Alguien, hace mucho, dejó esta bendición para quien llegara hasta aquí.', '温かな光が一行を包み、傷が塞がっていく。遠い昔、ここまで辿り着く者のために誰かが残した祝福だ。')
  ];

  S.ev_caelum_final = [
    { music: 'boss' },
    { face: { npc: 'hero', dir: 'up' } },
    say('caelum_herald', 'neutral', 'Aren. Você cresceu. Lembra do chá na trilha? Eu disse que o medo é só amor sem lugar para ir. Eu nunca disse que sabia onde colocar o meu.', 'Aren. You\'ve grown. Remember the tea on the trail? I said fear is only love with nowhere to go. I never said I knew where to put mine.', 'Aren. Sei cresciuto. Ricordi il tè sul sentiero? Dissi che la paura è solo amore senza un posto dove andare. Non ho mai detto di sapere dove mettere il mio.', 'Aren. Has crecido. ¿Recuerdas el té en el sendero? Dije que el miedo es solo amor sin lugar adonde ir. Nunca dije que supiera dónde poner el mío.', 'アレン。大きくなったね。小道でのお茶を覚えているかい？恐れとは行き場のない愛だと言った。だが、私が自分の愛の行き場を知っているとは言わなかった。'),
    say('aren', 'determined', 'Você cuidou de mim quando eu estava ferido. Cuidou da Lyra por cinco anos. E apagou o céu da minha família. Eu não sei te odiar, Caelum. Mas vou te parar.', 'You cared for me when I was hurt. You cared for Lyra for five years. And you put out my family\'s sky. I don\'t know how to hate you, Caelum. But I will stop you.', 'Ti sei preso cura di me quando ero ferito. Ti sei preso cura di Lyra per cinque anni. E hai spento il cielo della mia famiglia. Non so odiarti, Caelum. Ma ti fermerò.', 'Me cuidaste cuando estaba herido. Cuidaste de Lyra cinco años. Y apagaste el cielo de mi familia. No sé odiarte, Caelum. Pero te detendré.', '傷ついた僕を手当てしてくれた。五年間リラの面倒を見てくれた。そして僕の家族の空を消した。あなたを憎む方法がわからないよ、カエルム。でも、止めてみせる。'),
    say('caelum_herald', 'sad', 'Então venha. Se a aurora precisa de um coração para queimar, que ela tente arrancar o meu primeiro.', 'Then come. If the aurora needs a heart to burn, let it try to tear out mine first.', 'Allora vieni. Se l\'aurora ha bisogno di un cuore da bruciare, che provi prima a strappare il mio.', 'Entonces ven. Si la aurora necesita un corazón que quemar, que intente arrancar el mío primero.', 'ならば来なさい。オーロラが燃やす心を求めるなら、まず私の心を引き裂いてみるがいい。'),
    {
      battle: { enemies: ['caelum'], boss: true, bg: 'ruins', canFlee: false },
      win: [
        { shake: 0.8 },
        say('caelum_herald', 'hurt', 'Ainda... não. Se eu cair agora, o céu volta a cobrar. Que a cinza termine o que comecei!', 'Not... yet. If I fall now, the sky will start collecting again. Let the ash finish what I began!', 'Non... ancora. Se cado adesso, il cielo tornerà a riscuotere. Che la cenere finisca ciò che ho iniziato!', 'Todavía... no. Si caigo ahora, el cielo volverá a cobrar. ¡Que la ceniza termine lo que empecé!', 'まだ……だ。今倒れれば、空はまた代償を取り立てる。灰よ、私が始めたことを終わらせろ！'),
        { sfx: 'debuff' },
        { shake: 1.2 },
        nar('A cinza do mundo inteiro se ergue em espiral e envolve o monge. O que resta dele já não tem rosto: apenas um vazio com a forma de um homem cansado.', 'The ash of the whole world rises in a spiral and wraps around the monk. What remains of him no longer has a face: only a void shaped like a tired man.', 'La cenere del mondo intero si alza a spirale e avvolge il monaco. Ciò che resta di lui non ha più volto: solo un vuoto con la forma di un uomo stanco.', 'La ceniza del mundo entero se alza en espiral y envuelve al monje. Lo que queda de él ya no tiene rostro: solo un vacío con la forma de un hombre cansado.', '世界中の灰が渦を巻いて立ち上り、修道士を包み込む。残ったものにもう顔はない。疲れ果てた男の形をした虚無だけだ。'),
        { if: { flag: 'lyra_freed' }, then: [
          nar('De longe, por cima do vento, alguém canta: "Dorme, pequena brasa..."', 'From far away, above the wind, someone is singing: "Sleep, little ember..."', 'Da lontano, sopra il vento, qualcuno canta: "Dormi, piccola brace..."', 'A lo lejos, por encima del viento, alguien canta: "Duerme, pequeña brasa..."', '遠く、風の上で誰かが歌っている。「眠れ、小さな残り火よ……」')
        ], else: [] },
        say('aren', 'determined', 'Pessoal... comigo. Dessa vez ninguém segura a luz sozinho!', 'Everyone... with me. This time nobody holds the light alone!', 'Tutti... con me. Stavolta nessuno regge la luce da solo!', 'Todos... conmigo. ¡Esta vez nadie sostiene la luz solo!', 'みんな……一緒に。今度は、誰もひとりで光を抱えたりしない！'),
        {
          battle: { enemies: ['caelum_arauto'], boss: true, bg: 'void', canFlee: false },
          win: [
            { shake: 1.0 },
            { sfx: 'heal' },
            nar('A cinza se desfaz em flocos dourados. No centro do santuário, Caelum está de joelhos, humano outra vez, as mãos abertas como quem finalmente solta algo pesado.', 'The ash breaks apart into golden flakes. At the heart of the sanctum, Caelum kneels, human again, hands open like someone finally letting go of something heavy.', 'La cenere si sfalda in fiocchi dorati. Al centro del santuario, Caelum è in ginocchio, di nuovo umano, le mani aperte come chi finalmente lascia andare qualcosa di pesante.', 'La ceniza se deshace en copos dorados. En el centro del santuario, Caelum está de rodillas, humano otra vez, con las manos abiertas como quien por fin suelta algo pesado.', '灰は金色の欠片となって崩れていく。聖域の中心で、カエルムは再び人の姿で膝をつき、重いものをやっと手放した人のように両手を開いていた。'),
            say('caelum_herald', 'sad', 'A aurora vai pedir um guardião, Aren. Sempre pede.', 'The aurora will ask for a guardian, Aren. It always does.', 'L\'aurora chiederà un guardiano, Aren. Lo chiede sempre.', 'La aurora pedirá un guardián, Aren. Siempre lo pide.', 'オーロラは守護者を求めるよ、アレン。いつだってそうだ。'),
            say('aren', 'happy', 'Então ela vai ter vários. Um pouco de cada um de nós, todo dia, em vez de alguém inteiro de uma vez. Foi isso que a inscrição quis dizer.', 'Then it will have many. A little of each of us, every day, instead of one person all at once. That is what the inscription meant.', 'Allora ne avrà tanti. Un po\' di ciascuno di noi, ogni giorno, invece di una persona intera in una volta. È questo che voleva dire l\'iscrizione.', 'Entonces tendrá muchos. Un poco de cada uno de nosotros, cada día, en lugar de alguien entero de una vez. Eso quería decir la inscripción.', 'なら、守護者はたくさんいればいい。誰かひとりを一度に差し出すんじゃなく、僕たちみんなが毎日少しずつ。碑文はそういう意味だったんだ。'),
            say('caelum_herald', 'happy', 'Ninguém sozinho... Eu esqueci a parte mais simples. Obrigado, pequena brasa.', 'Nobody alone... I forgot the simplest part. Thank you, little ember.', 'Nessuno da solo... Ho dimenticato la parte più semplice. Grazie, piccola brace.', 'Nadie solo... Olvidé la parte más sencilla. Gracias, pequeña brasa.', '誰もひとりじゃない……一番簡単なことを忘れていた。ありがとう、小さな残り火。'),
            { npcHide: 'caelum_final' },
            set('aurora_rekindled'),
            { questNotify: { type: 'flag', flag: 'aurora_rekindled' } },
            { journal: 'j_aurora' },
            { music: 'title' },
            nar('Naquela noite, pela primeira vez em cinco anos, a aurora acendeu inteira sobre Valdoria. Verde, dourada, violeta. E em cada casa, alguém olhou para cima.', 'That night, for the first time in five years, the aurora lit up whole over Valdoria. Green, gold, violet. And in every house, someone looked up.', 'Quella notte, per la prima volta in cinque anni, l\'aurora si accese intera sopra Valdoria. Verde, dorata, viola. E in ogni casa, qualcuno alzò lo sguardo.', 'Esa noche, por primera vez en cinco años, la aurora se encendió entera sobre Valdoria. Verde, dorada, violeta. Y en cada casa, alguien miró hacia arriba.', 'その夜、五年ぶりにオーロラがヴァルドリアの空いっぱいに灯った。緑、金、紫。そしてどの家でも、誰かが空を見上げた。'),
            { warp: { map: 'vila_aurora', x: 20, y: 18, dir: 'down' } },
            { heal: true },
            nar('Vila Aurora. Cheiro de pão de mel. Vó Edda chora sem vergonha nenhuma. Lyra cantarola desafinada. E Aren, ferreiro, irmão e herói, finalmente dorme a noite inteira.', 'Aurora Village. The smell of honey bread. Grandma Edda cries without any shame. Lyra hums off-key. And Aren, blacksmith, brother and hero, finally sleeps through the night.', 'Villa Aurora. Profumo di pane al miele. Nonna Edda piange senza vergogna. Lyra canticchia stonata. E Aren, fabbro, fratello ed eroe, finalmente dorme tutta la notte.', 'Villa Aurora. Olor a pan de miel. La abuela Edda llora sin ninguna vergüenza. Lyra tararea desafinada. Y Aren, herrero, hermano y héroe, por fin duerme la noche entera.', 'オーロラ村。蜂蜜パンの香り。エッダばあちゃんは恥ずかしげもなく泣き、リラは調子っぱずれに鼻歌を歌う。そして鍛冶屋で、弟で、英雄のアレンは、ようやく朝までぐっすり眠った。'),
            nar('FIM — mas Valdoria continua aberta. Missões secundárias e segredos ainda esperam por você.', 'THE END — but Valdoria remains open. Side quests and secrets still await you.', 'FINE — ma Valdoria resta aperta. Missioni secondarie e segreti ti aspettano ancora.', 'FIN — pero Valdoria sigue abierta. Misiones secundarias y secretos aún te esperan.', '完 — だがヴァルドリアの旅は続く。サブクエストと秘密がまだあなたを待っている。'),
            { save: true }
          ],
          lose: 'gameover'
        }
      ],
      lose: 'gameover'
    }
  ];

  S.ev_devorador = [
    { shake: 0.6 },
    nar('O chão pulsa. Algo enorme, feito de auroras roubadas, desperta debaixo do santuário.', 'The floor pulses. Something enormous, made of stolen auroras, awakens beneath the sanctum.', 'Il pavimento pulsa. Qualcosa di enorme, fatto di aurore rubate, si sveglia sotto il santuario.', 'El suelo late. Algo enorme, hecho de auroras robadas, despierta bajo el santuario.', '床が脈打つ。盗まれたオーロラでできた巨大な何かが、聖域の下で目を覚ます。'),
    say('aren', 'determined', 'O Bartolomeu tinha razão. Essa coisa já comeu nove vidas de luz. Não vai comer a décima.', 'Bartolomeu was right. This thing has already eaten nine lives of light. It won\'t eat the tenth.', 'Bartolomeo aveva ragione. Questa cosa ha già divorato nove vite di luce. Non divorerà la decima.', 'Bartolomeu tenía razón. Esa cosa ya devoró nueve vidas de luz. No devorará la décima.', 'バルトロメウの言う通りだ。こいつはもう九つの光の命を喰らった。十個目はやらせない。'),
    {
      battle: { enemies: ['devorador_auroras'], boss: true, bg: 'void', canFlee: true },
      win: [
        set('devorador_derrotado'),
        { questNotify: { type: 'boss', enemy: 'devorador_auroras' } },
        nar('Nove pequenas luzes escapam da criatura e sobem, girando, até se perderem na aurora.', 'Nine small lights escape the creature and rise, spinning, until they vanish into the aurora.', 'Nove piccole luci sfuggono alla creatura e salgono, girando, fino a perdersi nell\'aurora.', 'Nueve pequeñas luces escapan de la criatura y suben, girando, hasta perderse en la aurora.', '九つの小さな光が怪物から抜け出し、くるくると昇って、オーロラの中へ消えていった。')
      ],
      lose: []
    }
  ];
})();
