(function () {
  var G = window.G = window.G || {};
  G.DATA = G.DATA || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  G.TIERS = {
    common: { name: L('Comum', 'Common', 'Comune', 'Común', 'コモン'), color: '#c8c8c8', rank: 1 },
    rare: { name: L('Raro', 'Rare', 'Raro', 'Raro', 'レア'), color: '#4aa3ff', rank: 2 },
    superrare: { name: L('Super Raro', 'Super Rare', 'Super Raro', 'Súper Raro', 'スーパーレア'), color: '#b45cff', rank: 3 },
    legendary: { name: L('Lendário', 'Legendary', 'Leggendario', 'Legendario', 'レジェンド'), color: '#ffb02e', rank: 4 },
    divine: { name: L('Divino', 'Divine', 'Divino', 'Divino', 'ディバイン'), color: '#fff36a', rank: 5, glow: true }
  };

  G.SLOTS = ['weapon', 'armor', 'clothes', 'griffin', 'accessory'];
  G.KIND_SLOT = { weapon: 'weapon', armor: 'armor', clothes: 'clothes', griffin: 'griffin', accessory: 'accessory' };

  const items = {};

  const con = (id, tier, price, icon, use, target, effect, name, desc) => {
    items[id] = { id, kind: 'consumable', tier, price, icon, use, target, effect, name, desc };
  };

  const eq = (id, kind, wtype, tier, price, icon, stats, req, name, desc) => {
    const item = { id, kind, tier, price, icon, stats, req: req || {}, name, desc };
    if (wtype) item.wtype = wtype;
    items[id] = item;
  };

  const key = (id, icon, name, desc) => {
    items[id] = { id, kind: 'key', tier: 'rare', price: 0, icon, name, desc };
  };

  const HEAVY = ['knight', 'tank', 'bruiser', 'spellblade'];
  const CASTERS = ['mage', 'cleric', 'spellblade', 'summoner'];

  con('pocao_menor', 'common', 20, 'potion', 'both', 'ally', { heal: 60 },
    L('Poção Menor', 'Minor Potion', 'Pozione Minore', 'Poción Menor', 'ミニポーション'),
    L('Restaura 60 de vida.', 'Restores 60 HP.', 'Ripristina 60 PV.', 'Restaura 60 de vida.', 'HPを60回復する。'));
  con('pocao', 'common', 60, 'potion', 'both', 'ally', { heal: 180 },
    L('Poção', 'Potion', 'Pozione', 'Poción', 'ポーション'),
    L('Restaura 180 de vida.', 'Restores 180 HP.', 'Ripristina 180 PV.', 'Restaura 180 de vida.', 'HPを180回復する。'));
  con('pocao_maior', 'rare', 150, 'potion', 'both', 'ally', { heal: 450 },
    L('Poção Maior', 'Greater Potion', 'Pozione Maggiore', 'Poción Mayor', 'ハイポーション'),
    L('Restaura 450 de vida.', 'Restores 450 HP.', 'Ripristina 450 PV.', 'Restaura 450 de vida.', 'HPを450回復する。'));
  con('pocao_suprema', 'superrare', 420, 'potion', 'both', 'ally', { healPct: 1 },
    L('Poção Suprema', 'Supreme Potion', 'Pozione Suprema', 'Poción Suprema', 'フルポーション'),
    L('Restaura toda a vida de um aliado.', 'Fully restores one ally\'s HP.', 'Ripristina tutti i PV di un alleato.', 'Restaura toda la vida de un aliado.', '味方1人のHPを全回復する。'));
  con('eter_menor', 'common', 40, 'ether', 'both', 'ally', { mp: 30 },
    L('Éter Menor', 'Minor Ether', 'Etere Minore', 'Éter Menor', 'ミニエーテル'),
    L('Restaura 30 de mana.', 'Restores 30 MP.', 'Ripristina 30 PM.', 'Restaura 30 de maná.', 'MPを30回復する。'));
  con('eter', 'rare', 120, 'ether', 'both', 'ally', { mp: 90 },
    L('Éter', 'Ether', 'Etere', 'Éter', 'エーテル'),
    L('Restaura 90 de mana.', 'Restores 90 MP.', 'Ripristina 90 PM.', 'Restaura 90 de maná.', 'MPを90回復する。'));
  con('eter_supremo', 'superrare', 380, 'ether', 'both', 'ally', { mpPct: 1 },
    L('Éter Supremo', 'Supreme Ether', 'Etere Supremo', 'Éter Supremo', 'フルエーテル'),
    L('Restaura toda a mana de um aliado.', 'Fully restores one ally\'s MP.', 'Ripristina tutti i PM di un alleato.', 'Restaura todo el maná de un aliado.', '味方1人のMPを全回復する。'));
  con('tonico', 'common', 35, 'tonic', 'both', 'ally', { sp: 30 },
    L('Tônico', 'Tonic', 'Tonico', 'Tónico', 'トニック'),
    L('Restaura 30 de vigor.', 'Restores 30 SP.', 'Ripristina 30 PV di vigore.', 'Restaura 30 de vigor.', '気力を30回復する。'));
  con('tonico_forte', 'rare', 110, 'tonic', 'both', 'ally', { sp: 90 },
    L('Tônico Forte', 'Strong Tonic', 'Tonico Forte', 'Tónico Fuerte', 'ハイトニック'),
    L('Restaura 90 de vigor.', 'Restores 90 SP.', 'Ripristina 90 di vigore.', 'Restaura 90 de vigor.', '気力を90回復する。'));
  con('elixir', 'legendary', 1500, 'elixir', 'both', 'ally', { healPct: 1, mpPct: 1, spPct: 1, cleanse: true },
    L('Elixir', 'Elixir', 'Elisir', 'Elixir', 'エリクサー'),
    L('Restaura vida, mana e vigor por completo e remove males.', 'Fully restores HP, MP and SP and removes ailments.', 'Ripristina completamente PV, PM e vigore e rimuove i malus.', 'Restaura por completo vida, maná y vigor y elimina males.', 'HP・MP・気力を全回復し、状態異常を治す。'));
  con('megalixir', 'divine', 4500, 'elixir', 'both', 'allAllies', { healPct: 1, mpPct: 1, spPct: 1, cleanse: true },
    L('Megalixir', 'Megalixir', 'Megaelisir', 'Megaelixir', 'ラストエリクサー'),
    L('Restaura tudo de todo o grupo. Uma relíquia rara.', 'Fully restores the whole party. A rare relic.', 'Ripristina tutto all\'intero gruppo. Una reliquia rara.', 'Restaura todo a todo el grupo. Una reliquia rara.', '仲間全員を全回復する。希少な秘宝。'));
  con('pena_fenix', 'rare', 220, 'feather', 'both', 'ally', { revive: 0.4 },
    L('Pena de Fênix', 'Phoenix Feather', 'Piuma di Fenice', 'Pluma de Fénix', 'フェニックスの羽'),
    L('Revive um aliado caído com 40% da vida.', 'Revives a fallen ally with 40% HP.', 'Rianima un alleato caduto con il 40% dei PV.', 'Revive a un aliado caído con el 40% de vida.', '倒れた味方をHP40%で復活させる。'));
  con('lagrima_aurora', 'legendary', 1800, 'gem', 'both', 'allAllies', { revive: 1, healPct: 0.5 },
    L('Lágrima da Aurora', 'Aurora Tear', 'Lacrima dell\'Aurora', 'Lágrima de la Aurora', 'オーロラの涙'),
    L('Revive todos os aliados com vida cheia e cura os demais pela metade.', 'Revives all allies at full HP and heals the rest by half.', 'Rianima tutti gli alleati a PV pieni e cura gli altri della metà.', 'Revive a todos los aliados con vida completa y cura a los demás a la mitad.', '倒れた仲間全員をHP全快で復活させ、他の仲間を半分回復する。'));
  con('erva_regenerante', 'common', 45, 'tonic', 'both', 'ally', { regen: { hp: 30, turns: 4 } },
    L('Erva Regenerante', 'Mending Herb', 'Erba Rigenerante', 'Hierba Regeneradora', '再生の薬草'),
    L('Recupera 30 de vida por turno durante 4 turnos.', 'Recovers 30 HP per turn for 4 turns.', 'Recupera 30 PV per turno per 4 turni.', 'Recupera 30 de vida por turno durante 4 turnos.', '4ターンの間、毎ターンHPを30回復する。'));
  con('incenso_mana', 'rare', 95, 'ether', 'both', 'ally', { regen: { mp: 12, turns: 4 } },
    L('Incenso de Mana', 'Mana Incense', 'Incenso di Mana', 'Incienso de Maná', '魔力の香'),
    L('Recupera 12 de mana por turno durante 4 turnos.', 'Recovers 12 MP per turn for 4 turns.', 'Recupera 12 PM per turno per 4 turni.', 'Recupera 12 de maná por turno durante 4 turnos.', '4ターンの間、毎ターンMPを12回復する。'));
  con('cha_vigor', 'common', 50, 'tonic', 'both', 'ally', { regen: { sp: 10, turns: 4 } },
    L('Chá de Vigor', 'Vigor Tea', 'Tè del Vigore', 'Té de Vigor', '活力茶'),
    L('Recupera 10 de vigor por turno durante 4 turnos.', 'Recovers 10 SP per turn for 4 turns.', 'Recupera 10 di vigore per turno per 4 turni.', 'Recupera 10 de vigor por turno durante 4 turnos.', '4ターンの間、毎ターン気力を10回復する。'));
  con('orvalho_santo', 'superrare', 320, 'potion', 'battle', 'allAllies', { regen: { hp: 40, mp: 6, turns: 4 } },
    L('Orvalho Santo', 'Holy Dew', 'Rugiada Santa', 'Rocío Santo', '聖なる露'),
    L('Todo o grupo recupera vida e mana a cada turno por 4 turnos.', 'The whole party recovers HP and MP each turn for 4 turns.', 'Tutto il gruppo recupera PV e PM ogni turno per 4 turni.', 'Todo el grupo recupera vida y maná cada turno durante 4 turnos.', '4ターンの間、仲間全員のHPとMPを毎ターン回復する。'));
  con('panaceia', 'common', 30, 'potion', 'both', 'ally', { cleanse: true },
    L('Panaceia', 'Panacea', 'Panacea', 'Panacea', '万能薬'),
    L('Remove venenos, atordoamentos e enfraquecimentos.', 'Removes poison, stun and debuffs.', 'Rimuove veleno, stordimento e indebolimenti.', 'Elimina veneno, aturdimiento y debilitaciones.', '毒・気絶・弱体化を治す。'));
  con('extrato_forca', 'rare', 90, 'tonic', 'battle', 'ally', { buff: [{ stat: 'atk', pct: 25, turns: 4 }] },
    L('Extrato de Força', 'Strength Extract', 'Estratto di Forza', 'Extracto de Fuerza', '力のエキス'),
    L('Aumenta o ataque de um aliado em 25% por 4 turnos.', 'Raises one ally\'s attack by 25% for 4 turns.', 'Aumenta l\'attacco di un alleato del 25% per 4 turni.', 'Aumenta el ataque de un aliado un 25% durante 4 turnos.', '4ターンの間、味方1人の攻撃力を25%上げる。'));
  con('extrato_arcano', 'rare', 90, 'ether', 'battle', 'ally', { buff: [{ stat: 'mag', pct: 25, turns: 4 }] },
    L('Extrato Arcano', 'Arcane Extract', 'Estratto Arcano', 'Extracto Arcano', '魔力のエキス'),
    L('Aumenta o ataque mágico de um aliado em 25% por 4 turnos.', 'Raises one ally\'s magic by 25% for 4 turns.', 'Aumenta la magia di un alleato del 25% per 4 turni.', 'Aumenta la magia de un aliado un 25% durante 4 turnos.', '4ターンの間、味方1人の魔力を25%上げる。'));
  con('extrato_ferro', 'rare', 90, 'tonic', 'battle', 'ally', { buff: [{ stat: 'def', pct: 30, turns: 4 }, { stat: 'res', pct: 15, turns: 4 }] },
    L('Extrato de Ferro', 'Iron Extract', 'Estratto di Ferro', 'Extracto de Hierro', '鉄のエキス'),
    L('Aumenta a defesa em 30% e a resistência em 15% de um aliado.', 'Raises one ally\'s defense by 30% and resistance by 15%.', 'Aumenta la difesa del 30% e la resistenza del 15% di un alleato.', 'Aumenta la defensa un 30% y la resistencia un 15% de un aliado.', '味方1人の防御を30%、魔防を15%上げる。'));
  con('extrato_vento', 'rare', 90, 'tonic', 'battle', 'ally', { buff: [{ stat: 'spd', pct: 30, turns: 4 }] },
    L('Extrato de Vento', 'Wind Extract', 'Estratto di Vento', 'Extracto de Viento', '風のエキス'),
    L('Aumenta a velocidade de um aliado em 30% por 4 turnos.', 'Raises one ally\'s speed by 30% for 4 turns.', 'Aumenta la velocità di un alleato del 30% per 4 turni.', 'Aumenta la velocidad de un aliado un 30% durante 4 turnos.', '4ターンの間、味方1人の素早さを30%上げる。'));
  con('estandarte_guerra', 'superrare', 280, 'scroll', 'battle', 'allAllies', { buff: [{ stat: 'atk', pct: 20, turns: 3 }, { stat: 'mag', pct: 20, turns: 3 }] },
    L('Estandarte de Guerra', 'War Banner', 'Stendardo di Guerra', 'Estandarte de Guerra', '戦旗'),
    L('Todo o grupo ganha 20% de ataque e magia por 3 turnos.', 'The whole party gains 20% attack and magic for 3 turns.', 'Tutto il gruppo ottiene +20% di attacco e magia per 3 turni.', 'Todo el grupo gana un 20% de ataque y magia durante 3 turnos.', '3ターンの間、仲間全員の攻撃力と魔力を20%上げる。'));
  con('pergaminho_egide', 'superrare', 260, 'scroll', 'battle', 'allAllies', { buff: [{ stat: 'def', pct: 25, turns: 3 }, { stat: 'res', pct: 25, turns: 3 }] },
    L('Pergaminho da Égide', 'Aegis Scroll', 'Pergamena dell\'Egida', 'Pergamino de la Égida', 'イージスの巻物'),
    L('Todo o grupo ganha 25% de defesa e resistência por 3 turnos.', 'The whole party gains 25% defense and resistance for 3 turns.', 'Tutto il gruppo ottiene +25% di difesa e resistenza per 3 turni.', 'Todo el grupo gana un 25% de defensa y resistencia durante 3 turnos.', '3ターンの間、仲間全員の防御と魔防を25%上げる。'));
  con('pergaminho_vendaval', 'rare', 200, 'scroll', 'battle', 'allAllies', { buff: [{ stat: 'spd', pct: 20, turns: 3 }] },
    L('Pergaminho do Vendaval', 'Gale Scroll', 'Pergamena della Burrasca', 'Pergamino del Vendaval', '疾風の巻物'),
    L('Todo o grupo ganha 20% de velocidade por 3 turnos.', 'The whole party gains 20% speed for 3 turns.', 'Tutto il gruppo ottiene +20% di velocità per 3 turni.', 'Todo el grupo gana un 20% de velocidad durante 3 turnos.', '3ターンの間、仲間全員の素早さを20%上げる。'));
  con('po_fraqueza', 'common', 70, 'bomb', 'battle', 'enemy', { debuff: [{ stat: 'atk', pct: 25, turns: 3 }] },
    L('Pó da Fraqueza', 'Weakness Powder', 'Polvere della Debolezza', 'Polvo de Debilidad', '脱力の粉'),
    L('Reduz o ataque de um inimigo em 25% por 3 turnos.', 'Lowers one enemy\'s attack by 25% for 3 turns.', 'Riduce l\'attacco di un nemico del 25% per 3 turni.', 'Reduce el ataque de un enemigo un 25% durante 3 turnos.', '3ターンの間、敵1体の攻撃力を25%下げる。'));
  con('acido_corrosivo', 'rare', 110, 'bomb', 'battle', 'enemy', { debuff: [{ stat: 'def', pct: 30, turns: 3 }] },
    L('Ácido Corrosivo', 'Corrosive Acid', 'Acido Corrosivo', 'Ácido Corrosivo', '腐食の酸'),
    L('Reduz a defesa de um inimigo em 30% por 3 turnos.', 'Lowers one enemy\'s defense by 30% for 3 turns.', 'Riduce la difesa di un nemico del 30% per 3 turni.', 'Reduce la defensa de un enemigo un 30% durante 3 turnos.', '3ターンの間、敵1体の防御を30%下げる。'));
  con('po_ruina', 'superrare', 240, 'bomb', 'battle', 'allEnemies', { debuff: [{ stat: 'def', pct: 20, turns: 3 }, { stat: 'res', pct: 20, turns: 3 }] },
    L('Pó da Ruína', 'Ruin Dust', 'Polvere della Rovina', 'Polvo de Ruina', '破滅の粉'),
    L('Reduz defesa e resistência de todos os inimigos em 20%.', 'Lowers all enemies\' defense and resistance by 20%.', 'Riduce difesa e resistenza di tutti i nemici del 20%.', 'Reduce la defensa y resistencia de todos los enemigos un 20%.', '敵全体の防御と魔防を20%下げる。'));
  con('nevoa_lenta', 'rare', 150, 'bomb', 'battle', 'allEnemies', { debuff: [{ stat: 'spd', pct: 25, turns: 3 }] },
    L('Névoa Lenta', 'Sluggish Mist', 'Nebbia Lenta', 'Niebla Lenta', '鈍足の霧'),
    L('Reduz a velocidade de todos os inimigos em 25%.', 'Lowers all enemies\' speed by 25%.', 'Riduce la velocità di tutti i nemici del 25%.', 'Reduce la velocidad de todos los enemigos un 25%.', '敵全体の素早さを25%下げる。'));
  con('bomba_fogo', 'common', 80, 'bomb', 'battle', 'enemy', { damage: { power: 90, type: 'magical', element: 'fire' } },
    L('Bomba de Fogo', 'Fire Bomb', 'Bomba di Fuoco', 'Bomba de Fuego', 'ファイアボム'),
    L('Explode em chamas contra um inimigo.', 'Bursts into flames against one enemy.', 'Esplode in fiamme contro un nemico.', 'Estalla en llamas contra un enemigo.', '敵1体を炎で包む爆弾。'));
  con('bomba_gelo', 'rare', 160, 'bomb', 'battle', 'allEnemies', { damage: { power: 80, type: 'magical', element: 'ice' } },
    L('Bomba de Gelo', 'Frost Bomb', 'Bomba di Ghiaccio', 'Bomba de Hielo', 'フロストボム'),
    L('Congela todos os inimigos com estilhaços gélidos.', 'Pelts all enemies with freezing shards.', 'Colpisce tutti i nemici con schegge gelide.', 'Golpea a todos los enemigos con esquirlas heladas.', '敵全体に凍てつく破片を浴びせる。'));
  con('bomba_trovao', 'superrare', 360, 'bomb', 'battle', 'allEnemies', { damage: { power: 180, type: 'magical', element: 'thunder' } },
    L('Bomba Trovão', 'Thunder Bomb', 'Bomba Tuono', 'Bomba Trueno', 'サンダーボム'),
    L('Descarga elétrica violenta em todos os inimigos.', 'A violent electric blast on all enemies.', 'Una violenta scarica elettrica su tutti i nemici.', 'Una violenta descarga eléctrica sobre todos los enemigos.', '敵全体に激しい電撃を放つ。'));
  con('granada_sagrada', 'legendary', 900, 'bomb', 'battle', 'allEnemies', { damage: { power: 420, type: 'magical', element: 'holy' } },
    L('Granada Sagrada', 'Holy Grenade', 'Granata Sacra', 'Granada Sagrada', '聖なる手榴弾'),
    L('Luz pura que fere todos os inimigos, devastadora contra as Cinzas.', 'Pure light that strikes all enemies, devastating against the Ash.', 'Luce pura che colpisce tutti i nemici, devastante contro la Cenere.', 'Luz pura que hiere a todos los enemigos, devastadora contra la Ceniza.', '敵全体を撃つ純粋な光。灰の魔物に絶大な効果。'));
  con('moeda_sorte', 'rare', 150, 'coin', 'battle', 'self', { bonus: { gold: 0.5 } },
    L('Moeda da Sorte', 'Lucky Coin', 'Moneta Fortunata', 'Moneda de la Suerte', '幸運のコイン'),
    L('Usada em batalha: +50% de ouro ao vencer.', 'Use in battle: +50% gold on victory.', 'Da usare in battaglia: +50% di oro alla vittoria.', 'Úsala en combate: +50% de oro al ganar.', '戦闘中に使用：勝利時の獲得ゴールド+50%。'));
  con('bolsa_mercador', 'superrare', 420, 'coin', 'battle', 'self', { bonus: { gold: 1 } },
    L('Bolsa do Mercador', 'Merchant\'s Purse', 'Borsa del Mercante', 'Bolsa del Mercader', '商人の財布'),
    L('Usada em batalha: dobra o ouro ganho.', 'Use in battle: doubles the gold earned.', 'Da usare in battaglia: raddoppia l\'oro ottenuto.', 'Úsala en combate: duplica el oro obtenido.', '戦闘中に使用：獲得ゴールドが2倍になる。'));
  con('tomo_sabedoria', 'rare', 180, 'tome', 'battle', 'self', { bonus: { xp: 0.5 } },
    L('Tomo da Sabedoria', 'Tome of Wisdom', 'Tomo della Saggezza', 'Tomo de la Sabiduría', '知恵の書'),
    L('Usado em batalha: +50% de experiência ao vencer.', 'Use in battle: +50% experience on victory.', 'Da usare in battaglia: +50% di esperienza alla vittoria.', 'Úsalo en combate: +50% de experiencia al ganar.', '戦闘中に使用：勝利時の経験値+50%。'));
  con('tomo_ancestral', 'superrare', 480, 'tome', 'battle', 'self', { bonus: { xp: 1 } },
    L('Tomo Ancestral', 'Ancestral Tome', 'Tomo Ancestrale', 'Tomo Ancestral', '古の書'),
    L('Usado em batalha: dobra a experiência ganha.', 'Use in battle: doubles the experience earned.', 'Da usare in battaglia: raddoppia l\'esperienza ottenuta.', 'Úsalo en combate: duplica la experiencia obtenida.', '戦闘中に使用：獲得経験値が2倍になる。'));
  con('gema_talento', 'superrare', 650, 'gem', 'battle', 'self', { bonus: { skillPts: 1 } },
    L('Gema do Talento', 'Talent Gem', 'Gemma del Talento', 'Gema del Talento', '才能の宝石'),
    L('Usada em batalha: o grupo ganha +1 ponto de habilidade ao vencer.', 'Use in battle: the party gains +1 skill point on victory.', 'Da usare in battaglia: il gruppo ottiene +1 punto abilità alla vittoria.', 'Úsala en combate: el grupo gana +1 punto de habilidad al ganar.', '戦闘中に使用：勝利時に仲間全員がスキルポイント+1。'));
  con('gema_potencial', 'superrare', 550, 'gem', 'battle', 'self', { bonus: { statPts: 2 } },
    L('Gema do Potencial', 'Potential Gem', 'Gemma del Potenziale', 'Gema del Potencial', '潜在の宝石'),
    L('Usada em batalha: o grupo ganha +2 pontos de atributo ao vencer.', 'Use in battle: the party gains +2 stat points on victory.', 'Da usare in battaglia: il gruppo ottiene +2 punti attributo alla vittoria.', 'Úsala en combate: el grupo gana +2 puntos de atributo al ganar.', '戦闘中に使用：勝利時に仲間全員がステータスポイント+2。'));
  con('estrela_cadente', 'divine', 3000, 'gem', 'battle', 'self', { bonus: { gold: 1, xp: 1, skillPts: 2, statPts: 4 } },
    L('Estrela Cadente', 'Falling Star', 'Stella Cadente', 'Estrella Fugaz', '流れ星のかけら'),
    L('Usada em batalha: dobra ouro e experiência e concede pontos extras ao grupo.', 'Use in battle: doubles gold and experience and grants extra points to the party.', 'Da usare in battaglia: raddoppia oro ed esperienza e concede punti extra al gruppo.', 'Úsala en combate: duplica oro y experiencia y otorga puntos extra al grupo.', '戦闘中に使用：ゴールドと経験値が2倍になり、仲間に追加ポイントを与える。'));
  con('tenda', 'common', 150, 'scroll', 'field', 'party', { healPct: 1, mpPct: 1, spPct: 1, revive: 1, camp: true },
    L('Tenda', 'Tent', 'Tenda', 'Tienda de Campaña', 'テント'),
    L('Monte acampamento no mapa: o grupo recupera tudo e revive.', 'Make camp on the map: the party fully recovers and revives.', 'Accampati sulla mappa: il gruppo recupera tutto e si rianima.', 'Acampa en el mapa: el grupo se recupera por completo y revive.', 'フィールドで野営する。仲間全員が全回復し、復活する。'));
  con('repelente', 'common', 60, 'tonic', 'field', 'party', { repel: 120 },
    L('Repelente', 'Repellent', 'Repellente', 'Repelente', 'モンスター除け'),
    L('Afasta monstros fracos por 120 passos.', 'Keeps weak monsters away for 120 steps.', 'Tiene lontani i mostri deboli per 120 passi.', 'Aleja a los monstruos débiles durante 120 pasos.', '120歩の間、弱い魔物を寄せつけない。'));
  con('repelente_forte', 'rare', 140, 'tonic', 'field', 'party', { repel: 300 },
    L('Repelente Forte', 'Strong Repellent', 'Repellente Forte', 'Repelente Fuerte', '強力モンスター除け'),
    L('Afasta monstros por 300 passos.', 'Keeps monsters away for 300 steps.', 'Tiene lontani i mostri per 300 passi.', 'Aleja a los monstruos durante 300 pasos.', '300歩の間、魔物を寄せつけない。'));
  con('pena_grifo', 'rare', 90, 'feather', 'field', 'party', { fastTravel: true },
    L('Pena de Grifo', 'Griffin Feather', 'Piuma di Grifone', 'Pluma de Grifo', 'グリフォンの羽'),
    L('Chama seu grifo para voar até uma pedra-guia já visitada.', 'Calls your griffin to fly to a visited waystone.', 'Richiama il tuo grifone per volare a una pietra guida già visitata.', 'Llama a tu grifo para volar a una piedra guía ya visitada.', 'グリフォンを呼び、訪れた導きの石へ飛ぶ。'));

  eq('espada_treino', 'weapon', 'sword', 'common', 50, 'sword', { atk: 4 }, { level: 1 },
    L('Espada de Treino', 'Training Sword', 'Spada da Allenamento', 'Espada de Entrenamiento', '練習用の剣'),
    L('Forjada por Aren na oficina. Simples, mas bem equilibrada.', 'Forged by Aren in the smithy. Simple, but well balanced.', 'Forgiata da Aren nella bottega. Semplice ma ben bilanciata.', 'Forjada por Aren en el taller. Sencilla, pero bien equilibrada.', 'アレンが工房で鍛えた剣。素朴だがバランスが良い。'));
  eq('espada_ferro', 'weapon', 'sword', 'common', 160, 'sword', { atk: 9 }, { level: 3 },
    L('Espada de Ferro', 'Iron Sword', 'Spada di Ferro', 'Espada de Hierro', '鉄の剣'),
    L('Lâmina comum dos guardas de Valdoria.', 'A standard blade of the Valdorian guard.', 'Lama comune delle guardie di Valdoria.', 'Hoja común de la guardia de Valdoria.', 'ヴァルドリアの衛兵が使う標準的な剣。'));
  eq('espada_aco', 'weapon', 'sword', 'rare', 480, 'sword', { atk: 16, crit: 2 }, { level: 8 },
    L('Espada de Aço', 'Steel Sword', 'Spada d\'Acciaio', 'Espada de Acero', '鋼の剣'),
    L('Aço temperado que mantém o fio por muitas batalhas.', 'Tempered steel that holds its edge through many battles.', 'Acciaio temprato che mantiene il filo per molte battaglie.', 'Acero templado que conserva el filo durante muchas batallas.', '幾多の戦いでも切れ味を保つ焼き入れ鋼。'));
  eq('lamina_rubra', 'weapon', 'sword', 'superrare', 1200, 'sword', { atk: 25, mag: 6 }, { level: 15, stats: { atk: 40 } },
    L('Lâmina Rubra', 'Crimson Blade', 'Lama Cremisi', 'Hoja Carmesí', '紅の刃'),
    L('Brilha em vermelho quando sente as Cinzas.', 'Glows red when it senses the Ash.', 'Brilla di rosso quando percepisce la Cenere.', 'Brilla en rojo cuando percibe la Ceniza.', '灰の気配を感じると赤く輝く。'));
  eq('espada_cristal', 'weapon', 'sword', 'superrare', 1750, 'sword', { atk: 29, mag: 12, res: 4 }, { level: 20, stats: { mag: 35 } },
    L('Espada de Cristal', 'Crystal Sword', 'Spada di Cristallo', 'Espada de Cristal', '水晶の剣'),
    L('Talhada nas Cavernas de Cristal; conduz magia pela lâmina.', 'Carved in the Crystal Caverns; channels magic through the blade.', 'Intagliata nelle Caverne di Cristallo; incanala la magia nella lama.', 'Tallada en las Cavernas de Cristal; canaliza magia por la hoja.', '水晶洞窟で削り出された剣。刃に魔力を通す。'));
  eq('lamina_aurora', 'weapon', 'sword', 'legendary', 4800, 'sword', { atk: 42, mag: 22, crit: 5 }, { level: 30, classes: ['spellblade', 'knight'] },
    L('Lâmina da Aurora', 'Aurora Blade', 'Lama dell\'Aurora', 'Hoja de la Aurora', 'オーロラブレード'),
    L('Reflete as cores do céu de Valdoria. Só os de coração firme a empunham.', 'Reflects the colors of Valdoria\'s sky. Only the steadfast can wield it.', 'Riflette i colori del cielo di Valdoria. Solo i cuori saldi la impugnano.', 'Refleja los colores del cielo de Valdoria. Solo los de corazón firme la empuñan.', 'ヴァルドリアの空の色を映す剣。揺るがぬ心の者だけが振るえる。'));
  eq('espada_alvorada', 'weapon', 'sword', 'divine', 15000, 'sword', { atk: 62, mag: 34, crit: 8, spd: 4 }, { level: 40, classes: ['spellblade'], stats: { mag: 80 } },
    L('Alvorada, a Espada Eterna', 'Dawnbringer', 'Albeggiante, la Spada Eterna', 'Albor, la Espada Eterna', '暁の聖剣'),
    L('A espada que reacendeu o primeiro amanhecer. Arde com fogo sagrado.', 'The sword that rekindled the first dawn. It burns with sacred fire.', 'La spada che riaccese la prima alba. Arde di fuoco sacro.', 'La espada que reavivó el primer amanecer. Arde con fuego sagrado.', '最初の夜明けを灯した剣。聖なる炎を宿している。'));

  eq('arco_curto', 'weapon', 'bow', 'common', 60, 'bow', { atk: 5, spd: 1 }, { level: 1 },
    L('Arco Curto', 'Short Bow', 'Arco Corto', 'Arco Corto', 'ショートボウ'),
    L('Leve e fácil de manejar.', 'Light and easy to handle.', 'Leggero e facile da usare.', 'Ligero y fácil de manejar.', '軽くて扱いやすい弓。'));
  eq('arco_longo', 'weapon', 'bow', 'common', 200, 'bow', { atk: 10, crit: 1 }, { level: 4 },
    L('Arco Longo', 'Longbow', 'Arco Lungo', 'Arco Largo', 'ロングボウ'),
    L('Alcance maior e disparos mais fortes.', 'Longer reach and stronger shots.', 'Gittata maggiore e tiri più potenti.', 'Mayor alcance y disparos más fuertes.', '射程が長く、威力も高い。'));
  eq('arco_composto', 'weapon', 'bow', 'rare', 520, 'bow', { atk: 16, crit: 3, spd: 1 }, { level: 9, stats: { spd: 20 } },
    L('Arco Composto', 'Composite Bow', 'Arco Composito', 'Arco Compuesto', 'コンポジットボウ'),
    L('Camadas de chifre e madeira para disparos precisos.', 'Layers of horn and wood for precise shots.', 'Strati di corno e legno per tiri precisi.', 'Capas de cuerno y madera para tiros precisos.', '角と木を重ねた精密射撃用の弓。'));
  eq('arco_vento', 'weapon', 'bow', 'superrare', 1400, 'bow', { atk: 26, spd: 5, crit: 4 }, { level: 18, stats: { spd: 35 } },
    L('Arco do Vento', 'Wind Bow', 'Arco del Vento', 'Arco del Viento', '風の弓'),
    L('As flechas voam guiadas pela brisa.', 'Its arrows fly guided by the breeze.', 'Le frecce volano guidate dalla brezza.', 'Sus flechas vuelan guiadas por la brisa.', '矢がそよ風に導かれて飛ぶ。'));
  eq('arco_tempestade', 'weapon', 'bow', 'legendary', 4600, 'bow', { atk: 40, spd: 6, crit: 8 }, { level: 30, classes: ['ranger'] },
    L('Arco da Tempestade', 'Tempest Bow', 'Arco della Tempesta', 'Arco de la Tempestad', '嵐の弓'),
    L('Cada disparo ecoa como um trovão.', 'Every shot echoes like thunder.', 'Ogni tiro risuona come un tuono.', 'Cada disparo resuena como un trueno.', '放つたびに雷鳴のように響く。'));
  eq('arco_celestial', 'weapon', 'bow', 'divine', 14500, 'bow', { atk: 60, spd: 10, crit: 12, mag: 10 }, { level: 40, classes: ['ranger'], stats: { spd: 70 } },
    L('Arco Celestial', 'Celestial Bow', 'Arco Celestiale', 'Arco Celestial', '天穹の弓'),
    L('Tecido com fios da própria aurora. Suas flechas nunca erram.', 'Strung with threads of the aurora itself. Its arrows never miss.', 'Incordato con fili dell\'aurora stessa. Le sue frecce non mancano mai.', 'Encordado con hilos de la propia aurora. Sus flechas nunca fallan.', 'オーロラの糸を張った弓。その矢は決して外れない。'));

  eq('cajado_carvalho', 'weapon', 'staff', 'common', 55, 'staff', { mag: 5, mp: 5 }, { level: 1 },
    L('Cajado de Carvalho', 'Oak Staff', 'Bastone di Quercia', 'Bastón de Roble', '樫の杖'),
    L('Um cajado simples para aprendizes.', 'A simple staff for apprentices.', 'Un semplice bastone per apprendisti.', 'Un bastón sencillo para aprendices.', '見習い向けの素朴な杖。'));
  eq('cajado_safira', 'weapon', 'staff', 'rare', 450, 'staff', { mag: 14, mp: 15, res: 2 }, { level: 7, stats: { mag: 20 } },
    L('Cajado de Safira', 'Sapphire Staff', 'Bastone di Zaffiro', 'Bastón de Zafiro', 'サファイアの杖'),
    L('A gema azul amplifica a concentração.', 'The blue gem amplifies focus.', 'La gemma blu amplifica la concentrazione.', 'La gema azul amplifica la concentración.', '青い宝石が集中力を高める。'));
  eq('cetro_lunar', 'weapon', 'staff', 'rare', 700, 'staff', { mag: 17, res: 5, mp: 10 }, { level: 11, classes: ['mage', 'cleric', 'summoner'] },
    L('Cetro Lunar', 'Lunar Scepter', 'Scettro Lunare', 'Cetro Lunar', '月の錫杖'),
    L('Brilha suavemente sob a lua; favorece curas.', 'Glows softly under the moon; favors healing.', 'Brilla dolcemente sotto la luna; favorisce le cure.', 'Brilla suavemente bajo la luna; favorece las curaciones.', '月明かりの下で淡く光り、癒しの力を高める。'));
  eq('cajado_brasa', 'weapon', 'staff', 'superrare', 1500, 'staff', { mag: 27, mp: 25, crit: 3 }, { level: 19, stats: { mag: 45 } },
    L('Cajado da Brasa', 'Ember Staff', 'Bastone della Brace', 'Bastón de Brasa', '熾火の杖'),
    L('Uma brasa eterna arde em sua ponta.', 'An eternal ember burns at its tip.', 'Una brace eterna arde sulla sua punta.', 'Una brasa eterna arde en su punta.', '先端に消えない熾火が燃えている。'));
  eq('cajado_sabio', 'weapon', 'staff', 'legendary', 4700, 'staff', { mag: 41, mp: 40, res: 10 }, { level: 30, classes: ['mage', 'cleric'] },
    L('Cajado do Sábio', 'Sage\'s Staff', 'Bastone del Saggio', 'Bastón del Sabio', '賢者の杖'),
    L('Pertenceu ao fundador da Academia de Porto Lumen.', 'Once belonged to the founder of Porto Lumen\'s Academy.', 'Apparteneva al fondatore dell\'Accademia di Porto Lumen.', 'Perteneció al fundador de la Academia de Porto Lumen.', 'ポルト・ルーメン学院の創設者が使っていた杖。'));
  eq('cetro_aurora', 'weapon', 'staff', 'divine', 15000, 'staff', { mag: 62, mp: 70, res: 18, spd: 4 }, { level: 40, classes: ['mage', 'cleric'], stats: { mag: 90 } },
    L('Cetro da Aurora', 'Aurora Scepter', 'Scettro dell\'Aurora', 'Cetro de la Aurora', 'オーロラの錫杖'),
    L('Canaliza a luz que protege o reino. Cada feitiço é uma prece.', 'Channels the light that shields the realm. Every spell is a prayer.', 'Incanala la luce che protegge il regno. Ogni incantesimo è una preghiera.', 'Canaliza la luz que protege el reino. Cada hechizo es una plegaria.', '王国を守る光を導く錫杖。すべての呪文が祈りとなる。'));

  eq('adaga_ferro', 'weapon', 'dagger', 'common', 55, 'dagger', { atk: 4, spd: 2, crit: 2 }, { level: 1 },
    L('Adaga de Ferro', 'Iron Dagger', 'Pugnale di Ferro', 'Daga de Hierro', '鉄の短剣'),
    L('Pequena, rápida e fácil de esconder.', 'Small, fast and easy to hide.', 'Piccolo, rapido e facile da nascondere.', 'Pequeña, rápida y fácil de esconder.', '小さく素早く、隠しやすい。'));
  eq('punhal_sombra', 'weapon', 'dagger', 'rare', 500, 'dagger', { atk: 14, spd: 4, crit: 5 }, { level: 9, stats: { spd: 22 } },
    L('Punhal da Sombra', 'Shadow Dirk', 'Pugnale d\'Ombra', 'Puñal de Sombra', '影の短刀'),
    L('Escurecido para não refletir a luz.', 'Blackened so it never catches the light.', 'Annerito per non riflettere la luce.', 'Ennegrecido para no reflejar la luz.', '光を反射しないよう黒く染められている。'));
  eq('adaga_vibora', 'weapon', 'dagger', 'superrare', 1450, 'dagger', { atk: 24, spd: 6, crit: 8 }, { level: 18, classes: ['assassin', 'ranger'] },
    L('Adaga Víbora', 'Viper Fang', 'Zanna di Vipera', 'Daga Víbora', '毒蛇の牙'),
    L('Sua lâmina sulcada guarda veneno.', 'Its grooved blade holds venom.', 'La lama scanalata trattiene il veleno.', 'Su hoja acanalada guarda veneno.', '溝のある刃に毒を蓄えている。'));
  eq('presa_noturna', 'weapon', 'dagger', 'legendary', 4500, 'dagger', { atk: 38, spd: 10, crit: 14 }, { level: 30, classes: ['assassin'] },
    L('Presa Noturna', 'Nightfang', 'Zanna Notturna', 'Colmillo Nocturno', '夜牙'),
    L('Dizem que corta até a própria sombra do alvo.', 'They say it cuts even the target\'s own shadow.', 'Si dice che tagli persino l\'ombra del bersaglio.', 'Dicen que corta hasta la propia sombra del objetivo.', '標的の影さえ斬ると言われる短剣。'));
  eq('adaga_eclipse', 'weapon', 'dagger', 'divine', 14000, 'dagger', { atk: 56, spd: 16, crit: 20 }, { level: 40, classes: ['assassin'], stats: { spd: 80 } },
    L('Adaga do Eclipse', 'Eclipse Dagger', 'Pugnale dell\'Eclissi', 'Daga del Eclipse', '日蝕の短剣'),
    L('Forjada no instante em que o sol e a lua se tocaram.', 'Forged in the instant the sun and moon touched.', 'Forgiato nell\'istante in cui sole e luna si toccarono.', 'Forjada en el instante en que el sol y la luna se tocaron.', '太陽と月が重なった瞬間に鍛えられた短剣。'));

  eq('machado_lenhador', 'weapon', 'axe', 'common', 70, 'axe', { atk: 7, crit: 1 }, { level: 1 },
    L('Machado de Lenhador', 'Woodcutter\'s Axe', 'Ascia da Boscaiolo', 'Hacha de Leñador', '木こりの斧'),
    L('Pesado e honesto. Corta madeira e monstros.', 'Heavy and honest. Cuts wood and monsters alike.', 'Pesante e onesta. Taglia legna e mostri.', 'Pesada y honesta. Corta leña y monstruos.', '重く素直な斧。木も魔物も断ち切る。'));
  eq('machado_guerra', 'weapon', 'axe', 'rare', 560, 'axe', { atk: 19, crit: 3 }, { level: 9, stats: { atk: 28 } },
    L('Machado de Guerra', 'War Axe', 'Ascia da Guerra', 'Hacha de Guerra', '戦斧'),
    L('Lâmina larga feita para romper escudos.', 'A broad blade made to break shields.', 'Lama larga fatta per spezzare gli scudi.', 'Hoja ancha hecha para romper escudos.', '盾を砕くための幅広の刃。'));
  eq('machado_brutal', 'weapon', 'axe', 'superrare', 1550, 'axe', { atk: 31, def: 3, crit: 4 }, { level: 19, classes: ['bruiser', 'tank'], stats: { atk: 45 } },
    L('Machado Brutal', 'Brutal Cleaver', 'Mannaia Brutale', 'Hacha Brutal', '剛断の斧'),
    L('Tão pesado que poucos conseguem erguê-lo.', 'So heavy that few can even lift it.', 'Così pesante che pochi riescono a sollevarla.', 'Tan pesada que pocos pueden levantarla.', '持ち上げられる者はわずかという重さ。'));
  eq('machado_tita', 'weapon', 'axe', 'legendary', 5000, 'axe', { atk: 48, def: 6, crit: 6 }, { level: 30, classes: ['bruiser'] },
    L('Machado do Titã', 'Titan Axe', 'Ascia del Titano', 'Hacha del Titán', '巨人の斧'),
    L('Arma de um gigante antigo, reforjada por mãos mortais.', 'The weapon of an ancient giant, reforged by mortal hands.', 'L\'arma di un antico gigante, riforgiata da mani mortali.', 'El arma de un gigante antiguo, reforjada por manos mortales.', '古の巨人の武器を人の手で鍛え直したもの。'));
  eq('machado_forja_estelar', 'weapon', 'axe', 'divine', 15500, 'axe', { atk: 70, def: 10, crit: 10, hp: 120 }, { level: 40, classes: ['bruiser'], stats: { atk: 100 } },
    L('Machado da Forja Estelar', 'Starforge Axe', 'Ascia della Forgia Stellare', 'Hacha de la Forja Estelar', '星鍛えの斧'),
    L('Temperado no coração de uma estrela caída.', 'Tempered in the heart of a fallen star.', 'Temprata nel cuore di una stella caduta.', 'Templada en el corazón de una estrella caída.', '落ちた星の核で焼き入れされた斧。'));

  eq('escudo_madeira', 'weapon', 'shield', 'common', 60, 'shield', { atk: 3, def: 5, res: 2 }, { level: 1 },
    L('Escudo de Madeira', 'Wooden Shield', 'Scudo di Legno', 'Escudo de Madera', '木の盾'),
    L('Tábuas reforçadas com ferro. Serve para golpear também.', 'Iron-banded planks. Good for bashing, too.', 'Assi rinforzate col ferro. Utile anche per colpire.', 'Tablas reforzadas con hierro. También sirve para golpear.', '鉄で補強した板の盾。殴るのにも使える。'));
  eq('escudo_ferro', 'weapon', 'shield', 'rare', 520, 'shield', { atk: 8, def: 12, res: 5 }, { level: 8, stats: { def: 25 } },
    L('Escudo de Ferro', 'Iron Shield', 'Scudo di Ferro', 'Escudo de Hierro', '鉄の盾'),
    L('Robusto e confiável na linha de frente.', 'Sturdy and reliable on the front line.', 'Robusto e affidabile in prima linea.', 'Robusto y fiable en primera línea.', '前線で頼れる頑丈な盾。'));
  eq('escudo_torre', 'weapon', 'shield', 'superrare', 1500, 'shield', { atk: 14, def: 22, res: 10, hp: 60 }, { level: 18, classes: ['tank', 'knight'] },
    L('Escudo Torre', 'Tower Shield', 'Scudo Torre', 'Escudo Torre', 'タワーシールド'),
    L('Cobre o corpo inteiro. Uma muralha portátil.', 'Covers the whole body. A portable wall.', 'Copre tutto il corpo. Un muro portatile.', 'Cubre el cuerpo entero. Una muralla portátil.', '全身を覆う持ち運べる城壁。'));
  eq('egide_sagrada', 'weapon', 'shield', 'legendary', 4700, 'shield', { atk: 22, def: 34, res: 24, hp: 120 }, { level: 30, classes: ['tank', 'knight', 'cleric'] },
    L('Égide Sagrada', 'Sacred Aegis', 'Egida Sacra', 'Égida Sagrada', '聖なるイージス'),
    L('Abençoada pelos monges do Véu; repele magia sombria.', 'Blessed by the monks of the Veil; repels dark magic.', 'Benedetta dai monaci del Velo; respinge la magia oscura.', 'Bendecida por los monjes del Velo; repele la magia oscura.', 'ヴェールの修道士に祝福された盾。闇の魔法を退ける。'));
  eq('escudo_firmamento', 'weapon', 'shield', 'divine', 15000, 'shield', { atk: 32, def: 52, res: 40, hp: 250 }, { level: 40, classes: ['tank'], stats: { def: 100 } },
    L('Escudo do Firmamento', 'Firmament Shield', 'Scudo del Firmamento', 'Escudo del Firmamento', '蒼穹の盾'),
    L('Sustenta o céu sobre os ombros de quem o carrega.', 'It holds up the sky on its bearer\'s shoulders.', 'Regge il cielo sulle spalle di chi lo porta.', 'Sostiene el cielo sobre los hombros de quien lo porta.', '持つ者の肩で空を支えるという盾。'));

  eq('couraca_couro', 'armor', null, 'common', 80, 'armor', { def: 4, hp: 15 }, { level: 1 },
    L('Couraça de Couro', 'Leather Cuirass', 'Corazza di Cuoio', 'Coraza de Cuero', '革の胸当て'),
    L('Proteção leve de couro curtido.', 'Light protection of tanned leather.', 'Protezione leggera di cuoio conciato.', 'Protección ligera de cuero curtido.', 'なめし革の軽い防具。'));
  eq('cota_malha', 'armor', null, 'common', 240, 'armor', { def: 9, hp: 30, spd: -1 }, { level: 4 },
    L('Cota de Malha', 'Chainmail', 'Cotta di Maglia', 'Cota de Malla', 'チェインメイル'),
    L('Anéis de ferro entrelaçados.', 'Interlocking iron rings.', 'Anelli di ferro intrecciati.', 'Anillos de hierro entrelazados.', '鉄の輪を編み込んだ鎧。'));
  eq('armadura_ferro', 'armor', null, 'rare', 560, 'armor', { def: 15, res: 3, hp: 50, spd: -2 }, { level: 9, classes: HEAVY },
    L('Armadura de Ferro', 'Iron Armor', 'Armatura di Ferro', 'Armadura de Hierro', '鉄の鎧'),
    L('Placas pesadas para quem luta na linha de frente.', 'Heavy plates for front-line fighters.', 'Piastre pesanti per chi combatte in prima linea.', 'Placas pesadas para quien lucha en primera línea.', '前線で戦う者のための重い板金鎧。'));
  eq('gibao_cacador', 'armor', null, 'rare', 500, 'armor', { def: 11, spd: 2, crit: 2, hp: 35 }, { level: 9 },
    L('Gibão de Caçador', 'Hunter\'s Jerkin', 'Farsetto del Cacciatore', 'Jubón de Cazador', '狩人の胴着'),
    L('Couro reforçado que não atrapalha os movimentos.', 'Reinforced leather that never hinders movement.', 'Cuoio rinforzato che non ostacola i movimenti.', 'Cuero reforzado que no estorba los movimientos.', '動きを妨げない補強革の胴着。'));
  eq('armadura_cristal', 'armor', null, 'superrare', 1600, 'armor', { def: 24, res: 14, hp: 90 }, { level: 20, stats: { def: 35 } },
    L('Armadura de Cristal', 'Crystal Armor', 'Armatura di Cristallo', 'Armadura de Cristal', '水晶の鎧'),
    L('Leve como vidro, dura como rocha. Dispersa magia.', 'Light as glass, hard as rock. Disperses magic.', 'Leggera come il vetro, dura come la roccia. Disperde la magia.', 'Ligera como el vidrio, dura como la roca. Dispersa la magia.', 'ガラスのように軽く岩のように硬い。魔法を散らす。'));
  eq('armadura_rubra', 'armor', null, 'superrare', 1800, 'armor', { def: 28, res: 8, hp: 110, atk: 4 }, { level: 22, classes: HEAVY },
    L('Armadura Rubra', 'Crimson Plate', 'Armatura Cremisi', 'Armadura Carmesí', '紅の重鎧'),
    L('Armadura da guarda de elite da Fortaleza Rubra.', 'Armor of the Crimson Fortress\'s elite guard.', 'Armatura della guardia scelta della Fortezza Cremisi.', 'Armadura de la guardia de élite de la Fortaleza Carmesí.', '紅の要塞の精鋭衛兵の鎧。'));
  eq('armadura_draconica', 'armor', null, 'legendary', 5200, 'armor', { def: 40, res: 26, hp: 180, atk: 6 }, { level: 32, classes: HEAVY },
    L('Armadura Dracônica', 'Draconic Armor', 'Armatura Draconica', 'Armadura Dracónica', '竜鱗の鎧'),
    L('Escamas de um dragão das neves, quase impenetráveis.', 'Scales of a snow dragon, nearly impenetrable.', 'Scaglie di un drago delle nevi, quasi impenetrabili.', 'Escamas de un dragón de las nieves, casi impenetrables.', '雪竜の鱗で作られた、ほぼ貫けない鎧。'));
  eq('armadura_aurora', 'armor', null, 'divine', 16000, 'armor', { def: 58, res: 44, hp: 300, hpRegen: 0.02 }, { level: 42, stats: { def: 90 } },
    L('Armadura da Aurora', 'Aurora Armor', 'Armatura dell\'Aurora', 'Armadura de la Aurora', 'オーロラの鎧'),
    L('Luz solidificada que cura lentamente quem a veste.', 'Solidified light that slowly heals its wearer.', 'Luce solidificata che cura lentamente chi la indossa.', 'Luz solidificada que cura lentamente a quien la viste.', '固まった光の鎧。着る者を少しずつ癒す。'));

  eq('roupa_aprendiz', 'clothes', null, 'common', 40, 'robe', { def: 2, res: 2 }, { level: 1 },
    L('Roupa de Aprendiz', 'Apprentice Garb', 'Abiti da Apprendista', 'Ropa de Aprendiz', '見習いの服'),
    L('Avental e camisa de trabalho da oficina, chamuscados de fuligem.', 'A smithy apron and work shirt, singed with soot.', 'Grembiule e camicia da bottega, bruciacchiati di fuliggine.', 'Delantal y camisa de taller, chamuscados de hollín.', '煤で焦げた工房のエプロンと作業着。'));
  eq('tunica_viajante', 'clothes', null, 'common', 140, 'robe', { def: 3, res: 3, spd: 1 }, { level: 2 },
    L('Túnica de Viajante', 'Traveler\'s Tunic', 'Tunica del Viandante', 'Túnica de Viajero', '旅人のチュニック'),
    L('Confortável para longas jornadas.', 'Comfortable for long journeys.', 'Comoda per lunghi viaggi.', 'Cómoda para largos viajes.', '長旅に向いた着心地の良い服。'));
  eq('manto_mago', 'clothes', null, 'rare', 480, 'robe', { res: 9, mag: 5, mp: 20 }, { level: 8, classes: CASTERS },
    L('Manto de Mago', 'Mage Mantle', 'Mantello da Mago', 'Manto de Mago', '魔術師のマント'),
    L('Bordado com runas que guardam mana.', 'Embroidered with runes that store mana.', 'Ricamato con rune che custodiscono il mana.', 'Bordado con runas que guardan maná.', '魔力を蓄えるルーンが刺繍されている。'));
  eq('capa_sombra', 'clothes', null, 'rare', 520, 'robe', { def: 5, res: 5, spd: 4, crit: 3 }, { level: 9, stats: { spd: 20 } },
    L('Capa da Sombra', 'Shadow Cloak', 'Mantello d\'Ombra', 'Capa de Sombra', '影の外套'),
    L('Some na escuridão junto com quem a veste.', 'It vanishes into darkness with its wearer.', 'Svanisce nell\'oscurità insieme a chi lo indossa.', 'Se desvanece en la oscuridad junto a quien la viste.', '着る者とともに闇に溶け込む外套。'));
  eq('veste_sacerdotal', 'clothes', null, 'superrare', 1500, 'robe', { res: 18, mag: 10, mp: 35, mpRegen: 0.01 }, { level: 18, classes: ['cleric', 'mage', 'summoner'] },
    L('Veste Sacerdotal', 'Priestly Vestment', 'Veste Sacerdotale', 'Vestidura Sacerdotal', '司祭の法衣'),
    L('Tecido consagrado que acalma a mente e renova a mana.', 'Consecrated cloth that calms the mind and renews mana.', 'Stoffa consacrata che calma la mente e rinnova il mana.', 'Tela consagrada que calma la mente y renueva el maná.', '心を鎮め、魔力を癒す聖なる布。'));
  eq('sobretudo_nobre', 'clothes', null, 'superrare', 1400, 'robe', { def: 10, res: 10, spd: 4, crit: 4 }, { level: 18 },
    L('Sobretudo Nobre', 'Noble Coat', 'Soprabito Nobile', 'Abrigo Noble', '貴族のコート'),
    L('Elegante e forrado de seda resistente.', 'Elegant and lined with tough silk.', 'Elegante e foderato di seta resistente.', 'Elegante y forrado de seda resistente.', '丈夫な絹で裏打ちされた優雅なコート。'));
  eq('manto_estelar', 'clothes', null, 'legendary', 4900, 'robe', { res: 28, mag: 18, def: 10, mp: 60 }, { level: 30, stats: { mag: 60 } },
    L('Manto Estelar', 'Starlit Mantle', 'Mantello Stellato', 'Manto Estelar', '星屑のマント'),
    L('Constelações cintilam em seu tecido.', 'Constellations shimmer across its fabric.', 'Costellazioni scintillano sul suo tessuto.', 'Constelaciones titilan en su tejido.', '布地に星座がきらめく。'));
  eq('veste_aurora', 'clothes', null, 'divine', 15000, 'robe', { res: 42, def: 20, mag: 26, spd: 6, mpRegen: 0.02 }, { level: 42 },
    L('Veste da Aurora', 'Aurora Raiment', 'Veste dell\'Aurora', 'Vestidura de la Aurora', 'オーロラの衣'),
    L('Tecida com a luz do céu; ondula como as cores da aurora.', 'Woven from the sky\'s light; it ripples like the aurora.', 'Tessuta con la luce del cielo; ondeggia come l\'aurora.', 'Tejida con la luz del cielo; ondula como la aurora.', '空の光で織られ、オーロラのように揺らめく衣。'));

  eq('grifo_brisa', 'griffin', null, 'common', 0, 'griffin', { spd: 3, hp: 20, def: 1 }, { level: 1 },
    L('Grifo Brisa', 'Breeze Griffin', 'Grifone Brezza', 'Grifo Brisa', 'そよ風のグリフォン'),
    L('Um grifo jovem e leal. Permite viajar entre pedras-guia.', 'A young, loyal griffin. Lets you travel between waystones.', 'Un grifone giovane e leale. Permette di viaggiare tra le pietre guida.', 'Un grifo joven y leal. Permite viajar entre piedras guía.', '若く忠実なグリフォン。導きの石の間を旅できる。'));
  eq('grifo_pardo', 'griffin', null, 'common', 900, 'griffin', { atk: 3, hp: 30, spd: 2 }, { level: 6 },
    L('Grifo Pardo', 'Tawny Griffin', 'Grifone Fulvo', 'Grifo Pardo', '褐色のグリフォン'),
    L('Robusto e brincalhão, criado nos estábulos de Porto Lumen.', 'Sturdy and playful, raised in Porto Lumen\'s stables.', 'Robusto e giocherellone, allevato nelle stalle di Porto Lumen.', 'Robusto y juguetón, criado en los establos de Porto Lumen.', 'ポルト・ルーメンの厩舎で育った陽気で頑丈な子。'));
  eq('grifo_tempestade', 'griffin', null, 'rare', 2200, 'griffin', { spd: 6, atk: 6, crit: 3 }, { level: 12 },
    L('Grifo Tempestade', 'Storm Griffin', 'Grifone Tempesta', 'Grifo Tormenta', '嵐のグリフォン'),
    L('Voa entre raios sem medo.', 'Flies fearlessly through lightning.', 'Vola tra i fulmini senza paura.', 'Vuela entre rayos sin miedo.', '稲妻の中を恐れず飛ぶ。'));
  eq('grifo_neve', 'griffin', null, 'rare', 2400, 'griffin', { def: 6, res: 8, hp: 60 }, { level: 14 },
    L('Grifo das Neves', 'Snow Griffin', 'Grifone delle Nevi', 'Grifo de las Nieves', '雪のグリフォン'),
    L('Penas brancas e espessas que resistem a qualquer frio.', 'Thick white feathers that resist any cold.', 'Piume bianche e folte che resistono a qualsiasi freddo.', 'Plumas blancas y espesas que resisten cualquier frío.', 'どんな寒さにも耐える厚く白い羽。'));
  eq('grifo_rubi', 'griffin', null, 'superrare', 5200, 'griffin', { atk: 10, mag: 10, spd: 6, hp: 80 }, { level: 22 },
    L('Grifo Rubi', 'Ruby Griffin', 'Grifone Rubino', 'Grifo Rubí', 'ルビーのグリフォン'),
    L('Penas vermelhas como brasas; feroz em batalha.', 'Feathers red as embers; fierce in battle.', 'Piume rosse come braci; feroce in battaglia.', 'Plumas rojas como brasas; feroz en batalla.', '熾火のような赤い羽。戦いでは勇猛。'));
  eq('grifo_solar', 'griffin', null, 'legendary', 9800, 'griffin', { atk: 16, mag: 16, spd: 10, hp: 150, crit: 5 }, { level: 32 },
    L('Grifo Solar', 'Solar Griffin', 'Grifone Solare', 'Grifo Solar', '太陽のグリフォン'),
    L('Dizem que já voou até o sol e voltou dourado.', 'They say it flew to the sun and came back golden.', 'Si dice che abbia volato fino al sole e sia tornato dorato.', 'Dicen que voló hasta el sol y volvió dorado.', '太陽まで飛び、金色になって帰ってきたという。'));
  eq('grifo_aurora', 'griffin', null, 'divine', 24000, 'griffin', { atk: 24, mag: 24, def: 12, res: 12, spd: 16, hp: 260, crit: 8 }, { level: 42 },
    L('Grifo da Aurora', 'Aurora Griffin', 'Grifone dell\'Aurora', 'Grifo de la Aurora', 'オーロラのグリフォン'),
    L('Guardião ancestral do céu. Suas asas espalham a luz da aurora.', 'An ancient guardian of the sky. Its wings scatter aurora light.', 'Antico guardiano del cielo. Le sue ali spargono la luce dell\'aurora.', 'Antiguo guardián del cielo. Sus alas esparcen la luz de la aurora.', '空の古き守護者。その翼はオーロラの光を撒く。'));

  eq('anel_cobre', 'accessory', null, 'common', 90, 'ring', { hp: 20, def: 1 }, { level: 1 },
    L('Anel de Cobre', 'Copper Ring', 'Anello di Rame', 'Anillo de Cobre', '銅の指輪'),
    L('Um amuleto simples que dá sorte, dizem.', 'A simple charm said to bring luck.', 'Un semplice portafortuna, si dice.', 'Un sencillo amuleto que da suerte, dicen.', '幸運を呼ぶと言われる素朴な指輪。'));
  eq('anel_vigor', 'accessory', null, 'common', 180, 'ring', { sp: 15, spRegen: 0.01 }, { level: 3 },
    L('Anel do Vigor', 'Ring of Vigor', 'Anello del Vigore', 'Anillo del Vigor', '活力の指輪'),
    L('Aumenta e renova o vigor.', 'Raises and renews vigor.', 'Aumenta e rinnova il vigore.', 'Aumenta y renueva el vigor.', '気力を高め、回復させる。'));
  eq('amuleto_peregrino', 'accessory', null, 'rare', 400, 'ring', { res: 6, hpRegen: 0.02, mp: 10 }, { level: 1 },
    L('Amuleto do Peregrino', 'Pilgrim\'s Amulet', 'Amuleto del Pellegrino', 'Amuleto del Peregrino', '巡礼者のお守り'),
    L('Presente de um monge viajante. Estranhamente frio ao toque.', 'A gift from a traveling monk. Strangely cold to the touch.', 'Dono di un monaco viandante. Stranamente freddo al tatto.', 'Regalo de un monje viajero. Extrañamente frío al tacto.', '旅の修道士からの贈り物。触れると妙に冷たい。'));
  eq('anel_safira', 'accessory', null, 'rare', 600, 'ring', { mag: 6, mp: 20, mpRegen: 0.01 }, { level: 8 },
    L('Anel de Safira', 'Sapphire Ring', 'Anello di Zaffiro', 'Anillo de Zafiro', 'サファイアの指輪'),
    L('Favorece quem estuda as artes arcanas.', 'Favors those who study the arcane.', 'Favorisce chi studia le arti arcane.', 'Favorece a quienes estudian lo arcano.', '秘術を学ぶ者に力を貸す。'));
  eq('anel_rubi', 'accessory', null, 'rare', 600, 'ring', { atk: 6, crit: 3 }, { level: 8 },
    L('Anel de Rubi', 'Ruby Ring', 'Anello di Rubino', 'Anillo de Rubí', 'ルビーの指輪'),
    L('Aquece o sangue antes da luta.', 'Warms the blood before a fight.', 'Scalda il sangue prima della lotta.', 'Calienta la sangre antes de la lucha.', '戦いの前に血をたぎらせる。'));
  eq('amuleto_coruja', 'accessory', null, 'superrare', 1600, 'ring', { mag: 10, res: 10, mp: 30 }, { level: 18, stats: { mag: 40 } },
    L('Amuleto da Coruja', 'Owl Amulet', 'Amuleto della Civetta', 'Amuleto del Búho', 'フクロウのお守り'),
    L('Os olhos da coruja veem o fluxo da magia.', 'The owl\'s eyes see the flow of magic.', 'Gli occhi della civetta vedono il flusso della magia.', 'Los ojos del búho ven el flujo de la magia.', 'フクロウの目は魔力の流れを見通す。'));
  eq('anel_sombra', 'accessory', null, 'superrare', 1700, 'ring', { spd: 6, crit: 6, atk: 6 }, { level: 18, stats: { spd: 35 } },
    L('Anel da Sombra', 'Shadow Ring', 'Anello dell\'Ombra', 'Anillo de la Sombra', '影の指輪'),
    L('Torna cada passo silencioso e cada golpe certeiro.', 'Makes every step silent and every strike true.', 'Rende ogni passo silenzioso e ogni colpo preciso.', 'Hace cada paso silencioso y cada golpe certero.', '足音を消し、一撃を確実にする。'));
  eq('anel_fenix', 'accessory', null, 'legendary', 5500, 'ring', { hp: 150, hpRegen: 0.04, res: 12 }, { level: 30 },
    L('Anel da Fênix', 'Phoenix Ring', 'Anello della Fenice', 'Anillo del Fénix', '不死鳥の指輪'),
    L('Uma chama que regenera feridas a cada instante.', 'A flame that mends wounds moment by moment.', 'Una fiamma che rimargina le ferite a ogni istante.', 'Una llama que regenera heridas a cada instante.', '傷を絶えず癒す炎を宿す指輪。'));
  eq('pingente_aurora', 'accessory', null, 'divine', 20000, 'ring', { atk: 15, mag: 15, def: 15, res: 15, spd: 8, crit: 8, hp: 200, mp: 50, hpRegen: 0.03, mpRegen: 0.03 }, { level: 45 },
    L('Pingente da Aurora', 'Aurora Pendant', 'Pendente dell\'Aurora', 'Colgante de la Aurora', 'オーロラのペンダント'),
    L('O pingente de Lyra, restaurado. Brilha com a esperança de dois irmãos.', 'Lyra\'s pendant, restored. It shines with the hope of two siblings.', 'Il pendente di Lyra, restaurato. Brilla della speranza di due fratelli.', 'El colgante de Lyra, restaurado. Brilla con la esperanza de dos hermanos.', '修復されたリラのペンダント。姉弟の希望で輝いている。'));

  key('pingente_partido', 'ring',
    L('Pingente Partido', 'Broken Pendant', 'Pendente Spezzato', 'Colgante Roto', '壊れたペンダント'),
    L('O pingente de Lyra, partido ao meio na Noite Cinzenta.', 'Lyra\'s pendant, broken in half on the Grey Night.', 'Il pendente di Lyra, spezzato a metà nella Notte Grigia.', 'El colgante de Lyra, partido por la mitad en la Noche Gris.', '灰の夜に二つに割れたリラのペンダント。'));
  key('fragmento_aurora', 'gem',
    L('Fragmento da Aurora', 'Aurora Shard', 'Frammento dell\'Aurora', 'Fragmento de la Aurora', 'オーロラの欠片'),
    L('Um pedaço de luz cristalizada do céu. Pulsa suavemente.', 'A piece of crystallized sky-light. It pulses gently.', 'Un frammento di luce del cielo cristallizzata. Pulsa piano.', 'Un trozo de luz del cielo cristalizada. Late suavemente.', '結晶化した空の光のかけら。静かに脈打つ。'));
  key('chave_fortaleza', 'key',
    L('Chave da Fortaleza', 'Fortress Key', 'Chiave della Fortezza', 'Llave de la Fortaleza', '要塞の鍵'),
    L('Chave de ferro com o brasão rubro do capitão.', 'An iron key bearing the captain\'s crimson crest.', 'Chiave di ferro con lo stemma cremisi del capitano.', 'Llave de hierro con el blasón carmesí del capitán.', '隊長の紅い紋章が刻まれた鉄の鍵。'));
  key('mapa_valdoria', 'scroll',
    L('Mapa de Valdoria', 'Map of Valdoria', 'Mappa di Valdoria', 'Mapa de Valdoria', 'ヴァルドリアの地図'),
    L('Um mapa gasto do reino, cheio de anotações.', 'A worn map of the realm, full of notes.', 'Una mappa logora del regno, piena di appunti.', 'Un mapa gastado del reino, lleno de notas.', '書き込みだらけの、使い込まれた王国の地図。'));
  key('carta_lyra', 'scroll',
    L('Carta de Lyra', 'Lyra\'s Letter', 'Lettera di Lyra', 'Carta de Lyra', 'リラの手紙'),
    L('Uma carta antiga, nunca entregue, endereçada a Aren.', 'An old letter, never delivered, addressed to Aren.', 'Una vecchia lettera, mai consegnata, indirizzata ad Aren.', 'Una carta antigua, nunca entregada, dirigida a Aren.', 'アレン宛ての、届けられなかった古い手紙。'));
  key('cristal_eco', 'gem',
    L('Cristal do Eco', 'Echo Crystal', 'Cristallo dell\'Eco', 'Cristal del Eco', 'こだまの水晶'),
    L('Guarda vozes do passado. Abre o selo das Ruínas Celestes.', 'Holds voices of the past. Opens the seal of the Celestial Ruins.', 'Custodisce voci del passato. Apre il sigillo delle Rovine Celesti.', 'Guarda voces del pasado. Abre el sello de las Ruinas Celestes.', '過去の声を宿す水晶。天空の遺跡の封印を開く。'));

  Object.keys(items).forEach((id) => {
    const item = items[id];
    item.sell = Math.floor((item.price || 0) / 2);
    if (item.kind === 'key') item.sell = 0;
  });

  G.DATA.items = items;
})();
