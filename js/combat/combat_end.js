// ==========================================
// ФИНАЛ И НАГРАДЫ (js/combat/combat_end.js)
// Условия победы/поражения, выдача лута, квестовые триггеры
// ==========================================

window.calculateXpReward = function(enemyMaxHp) {
    let base = Math.max(10, Math.floor((Number(enemyMaxHp) || 0) * 0.2));
    let lvlBonus = typeof playerLevel !== 'undefined' ? Math.max(0, (playerLevel - 1) * 2) : 0;
    return base + lvlBonus;
};

window.checkBattleEnd = function() {
    const _save = () => { 
        if (typeof saveGame === 'function') saveGame(); 
        else if (typeof window.saveGame === 'function') window.saveGame(); 
    };
    const _resUI = () => { 
        if (typeof updateResourceUI === 'function') updateResourceUI(); 
        else if (typeof window.updateResourceUI === 'function') window.updateResourceUI(); 
    };
    const _xp = (v) => { 
        if (typeof gainXp === 'function') gainXp(v); 
        else if (typeof window.gainXp === 'function') window.gainXp(v); 
    };
    const _alert = (t, cb, e) => { 
        if (typeof showLootAlert === 'function') showLootAlert(t, cb, e); 
        else if (typeof window.showLootAlert === 'function') window.showLootAlert(t, cb, e); 
    };
    const _quest = (id, v) => { 
        if (typeof updateQuestProgress === 'function') updateQuestProgress(id, v); 
        else if (typeof window.updateQuestProgress === 'function') window.updateQuestProgress(id, v); 
    };
    const _shopUI = () => { 
        if (typeof updateShopUI === 'function') updateShopUI(); 
        else if (typeof window.updateShopUI === 'function') window.updateShopUI(); 
    };
    const _endView = () => { 
        if (typeof window.endBattleView === 'function') window.endBattleView(); 
    };

    const _lockAristocrats = (val) => {
        if (typeof aristocratsKilled !== 'undefined') aristocratsKilled = val;
        window.aristocratsKilled = val;
        if (typeof state !== 'undefined' && state) state.aristocratsKilled = val;
        if (typeof gameState !== 'undefined' && gameState) gameState.aristocratsKilled = val;
        if (window.state) window.state.aristocratsKilled = val;
        if (window.gameState) window.gameState.aristocratsKilled = val;
    };

    try {
        let safeEnemyHp = Number(window.battleState.enemyHp);
        let safePlayerHp = Number(window.battleState.playerHp);

        // БАГ 12 (восстановление): если безумный Галдик уже лежит (hp <= 0), но бой
        // «заморожен» — ended=true или active=false без показанного финального
        // попапа (гонка ярости/дев-килла: checkBattleEnd ушёл в общий блок ended и
        // больше не срабатывал) — лечим состояние, иначе бой виснет навсегда.
        // Флаг madnessFinale не трогаем: он означает, что попап уже показан
        // (двойной лута не будет). galdik_pair сюда не входит — там своя ветка.
        if (window.battleState.enemyType === 'galdik_madness' &&
            safeEnemyHp <= 0 && safePlayerHp > 0 &&
            !window.battleState.madnessFinale &&
            (window.battleState.ended || !window.battleState.active)) {
            window.battleState.ended = false;
            window.battleState.active = true;
        }

        // ИСПРАВЛЕНО: раньше функция была не идемпотентной. Условие (hp <= 0) остаётся
        // истинным и после active = false, а награда выдаётся через setTimeout(2000),
        // поэтому повторный вызов мог выдать её дважды.
        if (window.battleState.ended) return;

        // === ПОБОЧНАЯ ИСТОРИЯ «Огонь в деревне»: юношу нельзя убить и он не
        // убивает игрока — любой «конец» боя означает сценарный срыв
        // (юноша прерывает бой и исчезает, без наград и без хода сюжета боссов) ===
        if (window.battleState.enemyType === 'mystery_youth' && (safeEnemyHp <= 0 || safePlayerHp <= 0)) {
            if (typeof window.mysteryYouthInterrupt === 'function') window.mysteryYouthInterrupt();
            return;
        }

        // === ХРОНОВОРД (зов старосты гл. 3): бой за Радана. Смерть активного
        // солдата — это смена цели, а не конец боя; победа (оба солдата) и
        // поражение обрабатывает контроллер story_elder_chronicle.js. Ветку
        // нужно перехватить ДО общих финальных веток (награды/поражение). ===
        // ГЕЙТ (16.10, чеклист 1.1): checkBattleEnd зовётся после каждого хода —
        // без проверки «кто-то упал» сцена получала (false,false) и закрывала бой
        // на первом же касте. Пока оба живы — бой продолжается.
        if (window.battleState.enemyType === 'necro_memory_soldier' && window.battleState.active &&
            (safeEnemyHp <= 0 || safePlayerHp <= 0)) {
            if (typeof window.necroMemoryBattleEnd === 'function') window.necroMemoryBattleEnd(safeEnemyHp <= 0, safePlayerHp <= 0);
            return;
        }

        // === ХРОНОВОРД → КВЕСТ ЛИНЫ: Дух-хранитель библиотеки (spirit +
        // libraryGuardian). Победа/поражение — story_lina_knives.js: стандартная
        // ветка 'spirit' с наградами и флагом midlockSpiritDefeated не должна
        // выполняться ни при каком исходе. ===
        if (window.battleState.libraryGuardian && window.battleState.enemyType === 'spirit' && window.battleState.active &&
            (safeEnemyHp <= 0 || safePlayerHp <= 0)) {
            if (typeof window.libraryGuardianBattleEnd === 'function') window.libraryGuardianBattleEnd(safeEnemyHp <= 0, safePlayerHp <= 0);
            return;
        }

        // === КВЕСТ БАРТО: кулачный спарринг с Дуррианом — без наград и
        // поражений движка, итог обрабатывает story_barto_despair.js ===
        if (window.battleState.enemyType === 'durrian_sparring' && window.battleState.active &&
            (safeEnemyHp <= 0 || safePlayerHp <= 0)) {
            if (typeof window.durrianSparringEnd === 'function') window.durrianSparringEnd(safeEnemyHp <= 0, safePlayerHp <= 0);
            return;
        }

        // === КВЕСТ ДУРРИАНА: бой с Джавелинсом Коутом — без наград движка
        // (добычу перехватывает Грей), итог обрабатывает story_durrian_armor.js ===
        if (window.battleState.enemyType === 'spencer_javelins' && window.battleState.active &&
            (safeEnemyHp <= 0 || safePlayerHp <= 0)) {
            if (typeof window.spencerJavelinsEnd === 'function') window.spencerJavelinsEnd(safeEnemyHp <= 0, safePlayerHp <= 0);
            return;
        }

        // === АКТ 2, вечер 11-го дня: МАРМАС (фальшивый Галдик). «Доклад»
        // (самый частый каст игрока) уходит настоящему Галдику, исход
        // обрабатывает сцена (story_act2.js). ВАРИАНТ С (15.10): победа
        // даёт меренный лут (золото/опыт/трофей) попапом перед сценой. ===
        if (window.battleState.enemyType === 'galdik_fake' && window.battleState.active &&
            (safeEnemyHp <= 0 || safePlayerHp <= 0)) {
            try {
                let useM = window.battleState.marmasSpellUse || {};
                let topM = '', topN = 0;
                Object.keys(useM).forEach(k => { if (useM[k] > topN) { topM = k; topN = useM[k]; } });
                if (topM) {
                    window.marmasReportSpell = topM;
                    if (typeof marmasReportSpell !== 'undefined') marmasReportSpell = topM;
                    if (typeof saveGame === 'function') saveGame();
                }
            } catch (eR) { console.error(eR); }
            if (safeEnemyHp <= 0 && safePlayerHp > 0) {
                // Бой закрыт до попапа: повторный checkBattleEnd не задвоит лут,
                // враг не продолжит бить во время окна награды (как galdik_intro).
                // БАГ (аудит 20.10): при взаимном убийстве (0 HP у обоих) победа
                // засчитывалась как чистая (galdikFakeBattleEnd(true, true) → в
                // сцене `lost && !won` ложно → ветка победы, полный лут, попап
                // «МАРМАС ПОВЕРЖЕН» при мёртвом игроке). Теперь (0,0) → поражение.
                window.battleState.active = false;
                window.battleState.ended = true;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                // Флаги завершения — ДО лута и сейва: иначе F5 в попапе
                // награды/1.1-с окне оставлял бой непройденным и лут
                // выдавался повторно. Сцена после F5 либо продолжится,
                // либо корректно пропустится (ctx остаётся для ветки сцены).
                const marmasChurchCtx = !!window.act3MarmasChurchCtx;
                window.act3MarmasDone = true;
                if (typeof act3MarmasDone !== 'undefined') act3MarmasDone = true;
                if (marmasChurchCtx) {
                    window.act3MarmasChurchDone = true;
                    if (typeof act3MarmasChurchDone !== 'undefined') act3MarmasChurchDone = true;
                }
                let pInvM = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                pInvM.consumables = pInvM.consumables || {};
                pInvM.consumables['trophy_marmas_mask'] = (pInvM.consumables['trophy_marmas_mask'] || 0) + 1;
                if (typeof playerGold !== 'undefined') playerGold += 300;
                if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
                _xp(150); _save(); _resUI();
                const marmasKnown = (window.act3MarmasChurchCtx || window.act3MarmasChurchDone);
                _alert(`<b style="color:#d4af37;">${marmasKnown ? 'МАРМАС ПОВЕРЖЕН' : 'МАСКА ПОВЕРЖЕНА'}</b><br><br>+300 золота · +150 XP<br><b>Маска брата</b> — трофей в инвентарь`, () => {
                    if (typeof window.galdikFakeBattleEnd === 'function') window.galdikFakeBattleEnd(true, safePlayerHp <= 0);
                });
                return;
            }
            if (typeof window.galdikFakeBattleEnd === 'function') window.galdikFakeBattleEnd(false, safePlayerHp <= 0);
            return;
        }

        // === АКТ 2, финал: юный Галдик. «Не хочу умирать» — 1 раз выживает
        // с 1 HP и отвечает отчаянным залпом; поражение игрока = ПЕРЕМОТКА
        // (тень: «Ты не можешь менять прошлое» — не смерть); победу
        // обрабатывает сценарий финала (блок 2). ===
        if (window.battleState.enemyType === 'galdik_child' && window.battleState.active) {
            if (safeEnemyHp <= 0 && !window.battleState.childDesperationUsed) {
                window.battleState.childDesperationUsed = true;
                window.battleState.enemyHp = 1;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>«НЕ ХОЧУ УМИРАТЬ!»</b> Свет вспыхивает вокруг мальчика — он держится на ногах на одной только воле!`, '#ffd700');
                let baseC = Number(window.battleState.enemyDmg) || 90;
                let panicC = 1 + 0.15 * (window.battleState.childPanicTiers || 0);
                let r1 = Math.max(0, Math.floor(baseC * (0.4 + Math.random() * 1.8) * panicC));
                let r2 = Math.max(0, Math.floor(baseC * (0.4 + Math.random() * 1.8) * panicC));
                window.battleState.playerHp -= (r1 + r2);
                if (typeof window.logBattle === 'function') window.logBattle(`Отчаянный залп света бьёт дважды — наугад и страшно: ${r1} и ${r2}!`, '#ff4444');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                if (window.battleState.playerHp <= 0 && typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                return;
            }
            if (safePlayerHp <= 0) {
                if (typeof window.galdikChildRewind === 'function') window.galdikChildRewind();
                return;
            }
            if (safeEnemyHp <= 0) {
                // Опыт за ребёнка выдаётся один раз в финальном занавесе
                // (finishAct2Curtain), а не здесь: иначе F5 в послетствии
                // позволял переиграть финал и снова получить 100 XP.
                if (typeof window.galdikChildVictory === 'function') window.galdikChildVictory();
                return;
            }
        }

        // === АКТ 2, день 9: тренировки Лины — учебные светлые твари; итог
        // (победа/поражение с перезовом) обрабатывает story_act2.js. ===
        if (['light_wisp', 'light_seraph', 'light_aegis'].indexOf(window.battleState.enemyType) !== -1 && window.battleState.active &&
            (safeEnemyHp <= 0 || safePlayerHp <= 0)) {
            if (typeof window.linaTrainingEnd === 'function') window.linaTrainingEnd(safeEnemyHp <= 0, safePlayerHp <= 0);
            return;
        }

        // === АКТ 3, ФИНАЛ ГЛАВЫ: ГАЛДИК В БЕЗУМИИ. Порог 50% — ярость-
        // прерывание (фаза 2); порог финала — шёпот и выбор руки; смерть
        // игрока — стандартное поражение; везде — уборка дождя и щита. ===
        if (window.battleState.enemyType === 'galdik_madness' && window.battleState.active) {
            let madMax = window.battleState.madMaxHp || 1;
            if (safePlayerHp <= 0) {
                // Аудит 25.11: НЕ трогаем фон и ливень — алерт поражения должен
                // показываться на том же тёмном фоне собора, что и сам бой.
                // Уборка фона/ливня происходит позже, в endBattleView.
                if (typeof window.madnessShieldDeactivate === 'function') window.madnessShieldDeactivate(false);
                // ниже — стандартное поражение движка
            } else if (!window.battleState.madnessFinale &&
                       (safeEnemyHp <= 0 || (window.battleState.madnessPhase2 && safeEnemyHp <= madMax * 0.05))) {
                // БАГ 12: финал при 0 HP срабатывает в ЛЮБОЙ фазе (раньше требовал
                // madnessPhase2 — убийство с >5% за один удар после ярости могло
                // проскочить мимо). Ярость (ниже) — только при живом враге.
                window.battleState.madnessFinale = true;
                if (typeof window.madnessShieldDeactivate === 'function') window.madnessShieldDeactivate(false);
                // === ВАРИАНТ С (15.10): награда за финал главы — попап с трофеем
                // перед сценой «шёпота и выбора руки». Бой закрыт до попапа,
                // чтобы лут не задвоился и враг не бил во время окна (как galdik_intro). ===
                window.battleState.active = false;
                window.battleState.ended = true;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                // Флаг стены — ДО лута/сейва: после F5 карточка «Крепостная
                // стена» должна вернуть игрока к выбору руки, а не потерять
                // победу (и не дать переиграть бой за повторный лут).
                window.act3MadnessAtWall = true;
                if (typeof act3MadnessAtWall !== 'undefined') act3MadnessAtWall = true;
                let pInvMd = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                pInvMd.consumables = pInvMd.consumables || {};
                pInvMd.consumables['trophy_candle_knife'] = (pInvMd.consumables['trophy_candle_knife'] || 0) + 1;
                if (typeof playerGold !== 'undefined') playerGold += 800;
                if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
                _xp(600); _save(); _resUI();
                _alert(`<b style="color:#d4af37;">ГАЛДИК ПОВЕРЖЕН В БЕЗУМИИ</b><br><br>+800 золота · +600 XP<br><b>Свечной нож</b> — трофей в инвентарь`, () => {
                    if (typeof window.galdikMadnessFinale === 'function') window.galdikMadnessFinale();
                });
                return;
            } else if (safeEnemyHp <= madMax * 0.5 && !window.battleState.madnessPhase2) {
                // Ярость — только пока враг жив (0 HP выше перехватывает финал).
                if (typeof window.galdikMadnessRage === 'function') window.galdikMadnessRage();
                return;
            }
        }

        // === АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО: ПАРА Галдик+Мармас (12.10).
        // Победа — сцена осознания (act3PairVictory, оба погибают, занавес
        // главы); смерть игрока — стандартное поражение движка с уборкой
        // ливня. ===
        if (window.battleState.enemyType === 'galdik_pair' && window.battleState.active) {
            if (safePlayerHp <= 0) {
                // Аудит 25.11: фон и ливень не трогаем — алерт поражения остаётся
                // на тёмном фоне недостроенного собора, как и сам бой.
                // ниже — стандартное поражение движка
            } else if (safeEnemyHp <= 0) {
                // === ВАРИАНТ С (15.10): та же награда финала главы, что и в
                // ветке безумия — бой одинакового веса (9900 HP на двоих). ===
                window.battleState.active = false;
                window.battleState.ended = true;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                // Пара повержена — фиксируем ДО лута/сейва. После F5 карточка
                // «Церковь собора» возобновит сцену победы, а не бой, поэтому
                // повторной выдачи 800 зол./600 XP/ножа не будет.
                window.act3PairDone = true;
                if (typeof act3PairDone !== 'undefined') act3PairDone = true;
                let pInvP = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                pInvP.consumables = pInvP.consumables || {};
                pInvP.consumables['trophy_candle_knife'] = (pInvP.consumables['trophy_candle_knife'] || 0) + 1;
                if (typeof playerGold !== 'undefined') playerGold += 800;
                if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
                _xp(600); _save(); _resUI();
                _alert(`<b style="color:#d4af37;">ПАРА ГАЛДИКОВ ПОВЕРЖЕНА</b><br><br>+800 золота · +600 XP<br><b>Свечной нож</b> — трофей в инвентарь`, () => {
                    if (typeof window.act3PairVictory === 'function') window.act3PairVictory();
                });
                return;
            }
        }

        // === БАЛ: Галдик (интро). Игрока нельзя ранить всерьёз — первым же
        // ответом «Кольцо приговора» опускает HP до единицы, и бой прекращает
        // сам Галдик («нельзя портить бал низкой дракой»). ===
        if (window.battleState.enemyType === 'galdik_intro' && window.battleState.active && window.battleState.galdikStruck) {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            window.battleState.playerHp = 1;
            setTimeout(() => {
                _endView();
                if (typeof window.galdikMercyScene === 'function') window.galdikMercyScene();
            }, 1100);
            return;
        }

        // === БАЛ: наглый дворянин. Один магический удар — и бой мгновенно
        // окончен («что ж это за удары такие?»). ===
        if (window.battleState.enemyType === 'ball_noble' && window.battleState.active && safeEnemyHp <= 0) {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            setTimeout(() => {
                _endView();
                if (typeof window.ballNobleAfterScene === 'function') window.ballNobleAfterScene();
            }, 1000);
            return;
        }

        // === БАЛ: Барто против Кассиана Грея. Проиграть невозможно: вера не
        // даёт Барто упасть (HP фиксируется на 1). Победа — сцена Лины/Льюиса.
        // Смерть врага проверяется первой: копьё может добить Кассиана в его
        // же ход, даже если Барто при этом падает. ===
        if (window.battleState.enemyType === 'cassian_gray' && window.battleState.active) {
            if (safeEnemyHp <= 0) {
                window.battleState.active = false;
                window.battleState.ended = true;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                setTimeout(() => {
                    _endView();
                    if (typeof window.bartoGrayVictoryScene === 'function') window.bartoGrayVictoryScene();
                }, 1000);
            } else if (safePlayerHp <= 0) {
                window.battleState.playerHp = 1;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Вера не даёт Барто упасть!</b> Свет держит его на ногах.`, '#ffd700');
            }
            return;
        }

        // === ИЛЛЮМИНАТОС: барона нельзя победить или убить. Доведя его до
        // половины здоровья (или ниже), бой прекращает сам барон — исход 'stood'. ===
        if (window.battleState.enemyType === 'baron_steizer' && window.battleState.active &&
            (window.battleState.enemyMaxHp || 0) > 0 && safeEnemyHp <= window.battleState.enemyMaxHp * 0.5) {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            window.lucianIllumOutcome = 'stood';
            if (typeof lucianIllumOutcome !== 'undefined') lucianIllumOutcome = 'stood';
            if (typeof saveGame === 'function') saveGame();
            setTimeout(() => {
                _endView();
                if (typeof window.showLucianIllumStepSafe === 'function') window.showLucianIllumStepSafe(47);
                else if (typeof window.showLucianIllumStep === 'function') window.showLucianIllumStep(47);
            }, 1000);
            return;
        }

        // === ВВОДНЫЙ ЭПИЗОД «Сон»: бой с культистами — поражения не предусмотрено.
        // Пока враг жив, смерть Румиса не заканчивает бой; победа идёт общей веткой. ===
        if (window.battleState.enemyType === 'intro_cultists') {
            if (safePlayerHp <= 0) {
                window.battleState.playerHp = 1;
                safePlayerHp = 1;
                if (typeof window.logBattle === 'function') window.logBattle('Сон не даёт тебе упасть — 1 ХП.', '#b9c8ff');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }
            // Фазы 1–2: культист повержен, но бой продолжается следующей фазой
            // (переход ведёт контроллер story_intro.js, а не общий финал).
            if (safeEnemyHp > 0) return;
            if ((window.battleState.introCultPhase || 0) < 3) return;
        }

        if (safeEnemyHp <= 0 || safePlayerHp <= 0) {
            // фейкаут Жерара и превращение Духа прошлого — это НЕ конец боя,
            // их ветки ниже сами сбросят флаг
            window.battleState.ended = true;
        }

        if (safeEnemyHp <= 0 && window.battleState.isTutorial) {
            window.battleState.active = false;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            if (typeof window.logBattle === 'function') window.logBattle(`<b>ДРАКОН ПОВЕРЖЕН!</b> Великая победа свершилась!`, '#ffd700');
            setTimeout(() => { if (typeof window.resumePrologueAfterTutorial === 'function') window.resumePrologueAfterTutorial(); }, 1000);
            return;
        }

        if (safeEnemyHp <= 0 && window.battleState.enemyType === 'gerard_boss' && !window.battleState.gerardFakeoutDone && !window.battleState.gerardRageMode) {
            window.battleState.ended = false; // бой продолжается, это не финал
            window.battleState.enemyHp = 1; 
            window.battleState.gerardFakeoutDone = true; 
            window.battleState.playerParalyzed = true; 
            window.battleState.playerFear = 99;
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            setTimeout(() => {
                let diag = document.getElementById('dialogue-screen');
                if (diag) diag.style.zIndex = '1000';
                if (typeof startGerardFakeoutDialogue === 'function') startGerardFakeoutDialogue();
                else if (typeof window.startGerardFakeoutDialogue === 'function') window.startGerardFakeoutDialogue();
            }, 500);
            return;
        }

        // БАГ (аудит 20.10): при взаимном убийстве (0 HP у обоих) эта ветка
        // срабатывала ПЕРВОЙ: для galdik_madness/galdik_pair внутри цепочки нет
        // ветки победы, поэтому не показывался ни попап, ни _endView(), а
        // battleState.active оставался true — бой зависал навсегда (навигация
        // скрыта, каст не помогает, враг продолжает бить). Теперь (0,0) уходит
        // в ветку поражения (else if safePlayerHp <= 0) — с попапом и выходом.
        if (safeEnemyHp <= 0 && safePlayerHp > 0) {
            // Вводный эпизод «Сон»: без общей 2-секундной задержки и попапа
            // наград — сразу после баннера победы запускаем аутро.
            if (window.battleState.enemyType === 'intro_cultists') {
                window.battleState.active = false;
                window.battleState.ended = true;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                let introTimerEl = document.getElementById('battle-shield-timer'); if (introTimerEl) introTimerEl.style.display = 'none';
                let introWarnEl = document.getElementById('crit-warning'); if (introWarnEl) introWarnEl.style.display = 'none';
                window.introCultistsDefeated = true;
                window.introEpisodeStage = 'outro';
                _save();
                _endView();
                if (typeof window.startIntroOutro === 'function') window.startIntroOutro();
                return;
            }
            if (window.battleState.enemyType === 'spirit_past') {
                window.battleState.ended = false; // превращение, а не победа
                window.battleState.enemyType = 'mad_cultist'; 
                window.battleState.enemyHp = 1; 
                window.battleState.enemyMaxHp = 1;
                let bEnemyName = document.getElementById('battle-enemy-name');
                if(bEnemyName) bEnemyName.innerText = 'Безумный культист';
                let iconContainer = document.getElementById('battle-enemy-icon-container');
                if(iconContainer) {
                    iconContainer.innerHTML = `<img src="icons/mad_cultist.png" class="icon-no-frame" alt="">`;
                    iconContainer.style.border = 'none'; 
                    iconContainer.style.background = 'transparent'; 
                    iconContainer.style.boxShadow = '0 0 15px #ff4d4d';
                }
                if (typeof window.logBattle === 'function') window.logBattle(`Дух Прошлого внезапно искажается и превращается в плоть! Перед вами <b>Безумный культист</b>!`, '#ff0000');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                return; 
            }
            else if (window.battleState.enemyType === 'inq_soldier') {
                // === ГЛАВА 3: два бойца инквизиции подряд; победа всё равно
                // заканчивается появлением барона Штейзера и изгнанием ===
                window.battleState.active = false;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                let down = (typeof window.inqSoldiersDown === 'number') ? window.inqSoldiersDown : 0;
                window.inqSoldiersDown = down + 1;
                if (window.inqSoldiersDown < 2) {
                    _alert(`<b>БОЕЦ ИНКВИЗИЦИИ ПОВЕРЖЕН!</b><br><br>Второй перехватывает его дубину и встаёт в стойку...`, () => {
                        window.startBattle('inq_soldier', true);
                    });
                } else {
                    _alert(`<b>ОБА БОЙЦА ПОВЕРЖЕНЫ!</b><br><br>Толпа у ворот шарахается в стороны. Но сквозь неё уже идёт человек в бархате — и от его взгляда стынет кровь...`, () => {
                        _endView(); // закрыть боевой экран, иначе диалог барона рисуется поверх «Поединка»
                        if (typeof window.startChapter3SteizerExile === 'function') window.startChapter3SteizerExile();
                    });
                }
                // Аудит 22.11: без return общий лут-фолбэк (:885) перекрывал
                // спец-алерт и терял его колбэк (второй боец/изгнание не начинались).
                return;
            }
            else if (window.battleState.enemyType === 'lucian_soldier') {
                // === Квест «Подопытный»: стражник повержен (путь провокации/добивания).
                // Никакого лута — Люциан подхватывает оседающего бойца. ===
                window.battleState.active = false;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                _save();
                _endView();
                if (typeof window.showLucianStep === 'function') window.showLucianStep(32);
                return; // Аудит 22.11: не пускать в общий лут-фолбэк (:885)
            }
            else if (['farm_hills', 'farm_grove', 'farm_pit'].indexOf(window.battleState.enemyType) !== -1) {
                // === ГЛАВА 3: фарм-зоны эссенций вокруг Ирисмунда ===
                window.battleState.active = false;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                let zoneEssence = { farm_hills: 'essence_neutral', farm_grove: 'essence_positive', farm_pit: 'essence_negative' }[window.battleState.enemyType] || 'essence_neutral';
                let zoneName = { farm_hills: 'Опустошённые холмы', farm_grove: 'Проклятое светлолесье', farm_pit: 'Алчный провал' }[window.battleState.enemyType] || 'окрестности';
                // Награды зависят от опасности зоны: провал (отриц. эссенция) платит больше.
                let zoneReward = {
                    farm_hills: { gold: 120, xp: 60,  essMin: 1, essMax: 2 },
                    farm_grove: { gold: 160, xp: 80,  essMin: 1, essMax: 3 },
                    farm_pit:   { gold: 210, xp: 110, essMin: 2, essMax: 3 }
                }[window.battleState.enemyType] || { gold: 150, xp: 80, essMin: 1, essMax: 2 };
                let pInvDrop = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                pInvDrop.consumables = pInvDrop.consumables || {};
                let dropped = zoneReward.essMin + Math.floor(Math.random() * (zoneReward.essMax - zoneReward.essMin + 1));
                let essGold = zoneReward.gold;
                let essXp = zoneReward.xp;
                let perfectLine = '';
                // «Чистый сбор»: ушли почти невредимыми — старик ценит аккуратность.
                let pMaxHp = Number(window.battleState.playerMaxHp) || 0;
                let pHp = Number(window.battleState.playerHp) || 0;
                if (pMaxHp > 0 && pHp >= pMaxHp * 0.8) {
                    dropped += 1;
                    essGold += 50;
                    perfectLine = '<br><b>Чистый сбор!</b> Вы ушли почти невредимыми — доплата: +1 эссенция, +50 золота.';
                }
                if (typeof playerGold !== 'undefined') playerGold += essGold;
                if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
                _xp(essXp);
                pInvDrop.consumables[zoneEssence] = (pInvDrop.consumables[zoneEssence] || 0) + dropped;
                let essInfo = ((typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {}))[zoneEssence] || { name: 'Эссенция', emoji: '' };
                // Бой за пределами города скипает один эпизод времени суток (story_time.js).
                if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(1, { silent: true });
                // Задача барона (пьяная ветка ворот): тварь убита — ворота открыты.
                let baronLine = '';
                if (window.baronGateQuestActive) {
                    window.baronGateQuestActive = false;
                    if (typeof baronGateQuestActive !== 'undefined') baronGateQuestActive = false;
                    window.gateOpen = true;
                    if (typeof gateOpen !== 'undefined') gateOpen = true;
                    baronLine = '<br><br><b>Барон Штейзер сдержал слово</b> — страже приказано не задерживать вас. Ворота Ирисмунда открыты.';
                }
                let farmTimeLine = (typeof window.ch3TimeLabel === 'function') ? `<br><small>Поход занял эпизод — теперь ${window.ch3TimeIcon()} <b>${window.ch3TimeLabel()}</b>.</small>` : '';
                _save();
                _alert(`<b>${zoneName.toUpperCase()}</b><br><br>Тварь повержена.<br>Добыча: <b style="color:#ffd700;">${essGold}</b> золота, <b style="color:#00ffcc;">${essXp}</b> опыта.<br>Эссенции: <b style="color:#d4af37;">${essInfo.name} ×${dropped}</b>${perfectLine}${baronLine}${farmTimeLine}`, () => {
                    _resUI();
                    _endView();
                    if (typeof window.updateMainCards === 'function') window.updateMainCards();
                    if (typeof window.renderInventory === 'function') window.renderInventory();
                });
                return; // Аудит 22.11: спец-алерт фарма не должен перекрываться общим (:885)
            }
            else if (window.battleState.enemyType === 'glouk') {
                // === ГЛАВА 3: Глоук — босс первого акта в цистернах Нижнего
                // Ирисмунда. Ключевая добыча: сумеречник (duskcap) для снадобья
                // графа. ГЛОУК ЕДИНСТВЕНЕН (канон 01.10): тварь из Мглистой
                // Пустыни одна — убитая не возрождается, цистерны пустеют. ===
                window.gloukKilled = true;
                if (typeof gloukKilled !== 'undefined') gloukKilled = true;
                window.battleState.active = false;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                let pInvG = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                pInvG.consumables = pInvG.consumables || {};
                // Чеклист 2.1 (16.10): прикормка сгорает только здесь — на победе.
                // Перед боем (story_lower) она больше не списывается: поражение или
                // reload посреди боя не лишают игрока шанса (перевыдачи нет).
                pInvG.consumables['glouk_bait'] = Math.max(0, (pInvG.consumables['glouk_bait'] || 0) - 1);
                let hadDuskcap = (pInvG.consumables['duskcap'] || 0) > 0;
                let dropLine = '';
                if (!hadDuskcap) {
                    pInvG.consumables['duskcap'] = 1;
                    dropLine = '<br><br><b>Сумеречник</b> ×1 — гриб, впитавший высосанную жизнь.';
                } else {
                    dropLine = '<br><small>Сумеречник у вас уже есть — второй тут же раскис в чёрной воде.</small>';
                }
                if (typeof playerGold !== 'undefined') playerGold += 300;
                if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
                let glXp = window.calculateXpReward(window.battleState.enemyMaxHp);
                _xp(glXp);
                // Рана от пассивки Глоука — боевой эффект: пересчёт статов
                // возвращает прежние пределы здоровья.
                try { if (typeof window.applyClassStats === 'function') window.applyClassStats(); } catch (eACS) {}
                // Стадия квеста: согласие Лориана получено — сумеречник добыт.
                if (window.countCureStage === 'lorianAgreed') {
                    window.countCureStage = 'duskcap';
                    if (typeof countCureStage !== 'undefined') countCureStage = 'duskcap';
                }
                // Спуск и бой в цистернах скипают один эпизод времени суток.
                if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(1, { silent: true });
                let glTimeLine = (typeof window.ch3TimeLabel === 'function') ? `<br><small>Спуск и бой отняли эпизод — теперь ${window.ch3TimeIcon()} <b>${window.ch3TimeLabel()}</b>.</small>` : '';
                _save();
                _alert(`<b>ГЛОУК ПОВЕРЖЕН!</b><br><br>Тварь сдувается, как гнилой бурдюк. Вода в цистернах пахнет Мглистой Пустыней — такие, как он, приходят оттуда, и этот путь ещё о себе напомнит.${dropLine}<br><br>Добыча: <b style="color:#ffd700;">300</b> золота, <b style="color:#00ffcc;">${glXp}</b> опыта.${glTimeLine}`, () => {
                    _resUI();
                    _endView();
                    if (typeof window.updateMainCards === 'function') window.updateMainCards();
                    if (typeof window.renderInventory === 'function') window.renderInventory();
                });
                return; // Аудит 22.11: добыча Глоука не должна перекрываться общим (:885)
            }
            else if (window.battleState.enemyType === 'mad_cultist') {
                window.battleState.active = false; 
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                let tabB = document.getElementById('tab-battle');
                if (tabB) {
                    tabB.style.transition = "all 0.5s ease-in-out"; 
                    tabB.style.transform = "scale(1.05) rotate(3deg) skewX(5deg)"; 
                    tabB.style.filter = "contrast(200%) brightness(1.5) hue-rotate(90deg) blur(2px)";
                    setTimeout(() => {
                        tabB.style.transform = "scale(0.95) rotate(-3deg) skewX(-5deg)"; 
                        tabB.style.filter = "contrast(300%) invert(100%) sepia(50%)";
                        setTimeout(() => {
                            tabB.style.transform = "scale(1.1) rotate(5deg) skewY(10deg)"; 
                            tabB.style.filter = "contrast(400%) invert(100%) hue-rotate(180deg) blur(5px)"; 
                            tabB.style.opacity = "0";
                            setTimeout(() => {
                                tabB.style.transition = "opacity 1.5s"; 
                                tabB.style.transform = "none"; 
                                tabB.style.filter = "none"; 
                                tabB.style.opacity = "1";
                                let diag = document.getElementById('dialogue-screen'); 
                                if (diag) diag.style.zIndex = '1000';
                                if (typeof startGerardMindDialogue === 'function') startGerardMindDialogue();
                                else if (typeof window.startGerardMindDialogue === 'function') window.startGerardMindDialogue();
                            }, 1000);
                        }, 800);
                    }, 800);
                } else {
                    if (typeof window.startGerardMindDialogue === 'function') window.startGerardMindDialogue();
                }
                return; 
            }

            window.battleState.active = false; 
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            let timerEl = document.getElementById('battle-shield-timer'); if(timerEl) timerEl.style.display = 'none'; 
            let warnEl = document.getElementById('crit-warning'); if(warnEl) warnEl.style.display = 'none';
            
            setTimeout(() => {
                if (window.battleState.enemyType === 'bandit') {
                    let xpReward = window.calculateXpReward(window.battleState.enemyMaxHp);
                    // Награда за бандита — один раз на сейв. banditDefeated здесь не трогаем:
                    // он ставится только в submitName → unlockVillagePath после диалога/имени,
                    // чтобы F5 на попапе не ломал пролог. Повторный бой (F5) даёт 0 награды.
                    const alreadyClaimed = window.banditRewardClaimed === true;
                    if (!alreadyClaimed) {
                        window.banditRewardClaimed = true;
                        if (typeof banditRewardClaimed !== 'undefined') banditRewardClaimed = true;
                        if (typeof playerGold !== 'undefined') playerGold += 150; else window.playerGold += 150;
                        if (typeof playerDiamonds !== 'undefined') playerDiamonds += 10; else window.playerDiamonds += 10;
                        _xp(xpReward);
                    }
                    _resUI(); _save();
                    const banditLootHtml = alreadyClaimed
                        ? '<br><small>Награда за эту победу уже получена ранее.</small>'
                        : `<br>Награда:<br>150 <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"><br>10 <img src="icons/diamond.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"><br>${xpReward} Опыта`;
                    _alert(`<b>ВЫ ПОБЕДИЛИ!</b>${banditLootHtml}`, () => { 
                        let bLog = document.getElementById('battle-log'); if(bLog) bLog.innerHTML = ''; 
                        if (typeof window.openSubTab === 'function') window.openSubTab('tab-main'); 
                        if (typeof startDialogue === 'function') startDialogue(); 
                        else if (typeof window.startDialogue === 'function') window.startDialogue();
                    });
                } 
                else if (window.battleState.enemyType === 'girl') {
                    if (typeof girlEncounterDone !== 'undefined') girlEncounterDone = true; window.girlEncounterDone = true;
                    _save(); 
                    _alert(`<b>ПОРАЗИТЕЛЬНАЯ СИЛА!</b><br><br>Вы одолели Незнакомку, но она всё ещё крепко стоит на ногах.`, () => {
                        _endView();
                        if (typeof startGirlPostBattleDialogue === 'function') startGirlPostBattleDialogue();
                        else if (typeof window.startGirlPostBattleDialogue === 'function') window.startGirlPostBattleDialogue();
                    });
                }
                else if (window.battleState.enemyType === 'gerard_boss') {
                    _save(); 
                    _alert(`<b>ЖЕРАР ЛАГАР ПОВЕРЖЕН!</b><br><br>Кристалл Оков расколот. Вы сделали свой выбор, Избавитель.`, () => {
                        _endView();
                        if (typeof startGerardDefeatDialogue === 'function') startGerardDefeatDialogue();
                        else if (typeof window.startGerardDefeatDialogue === 'function') window.startGerardDefeatDialogue();
                        else {
                            let darkEnding = document.getElementById('black-screen-ending');
                            if (darkEnding) { 
                                darkEnding.style.display = 'flex'; 
                                setTimeout(() => { darkEnding.style.opacity = '1'; }, 100); 
                            }
                        }
                    });
                }
                else if (window.battleState.enemyType === 'road') {
                    let activeJourney = typeof activeRoadJourney !== 'undefined' ? activeRoadJourney : window.activeRoadJourney;
                    let rLvl = activeJourney ? activeJourney.recLevel : 5;
                    let isRepeat = !!(activeJourney && activeJourney.isRepeat);
                    let roadReward = (typeof window.grantRoadRewards === 'function')
                        ? window.grantRoadRewards(rLvl, isRepeat)
                        : { gold: rLvl * 50, xp: rLvl * 25, lines: [] };
                    let rGold = roadReward.gold;
                    let rXp = roadReward.xp;
                    let roadItemsHtml = roadReward.lines.length ? '<br>' + roadReward.lines.join('<br>') : '';
                    let repeatLine = isRepeat ? '<br><small style="color:#aaa;">Повторный поход: награда уменьшена.</small>' : '';
                    
                    if (typeof playerGold !== 'undefined') playerGold += rGold; else window.playerGold += rGold;
                    _xp(rXp);
                    if (activeJourney) activeJourney.completed = true;
                    _quest('road_complete', 1);
                    _save(); _resUI();
                    
                    _alert(`<b style="color:#d4af37;">ПУТЬ ПРОЙДЕН!</b><br>Враг повержен, дорога свободна.<br><br>Награда:<br>${rGold} <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"><br>${rXp} XP${roadItemsHtml}${repeatLine}`, () => {
                        _endView();
                        if (typeof window.openSubTab === 'function') window.openSubTab('tab-roads');
                        if (typeof updateRoadsUI === 'function') updateRoadsUI();
                        else if (typeof window.updateRoadsUI === 'function') window.updateRoadsUI();
                    });
                }
                else if (window.battleState.enemyType === 'arena') {
                    let bPts = window.battleState.botRewardPoints || 10;
                    let bGld = window.battleState.botRewardGold || 100;
                    let bShards = 100; // Награда осколками за победу
                    let xpReward = window.calculateXpReward(window.battleState.enemyMaxHp);

                    if (typeof arenaPoints !== 'undefined') arenaPoints += bPts; else window.arenaPoints += bPts;
                    if (typeof playerGold !== 'undefined') playerGold += bGld; else window.playerGold += bGld;
                    
                    // Выдаем осколки
                    window.battleShards = (window.battleShards || 0) + bShards;
                    if (typeof battleShards !== 'undefined') battleShards = window.battleShards;
                    
                    _xp(xpReward);
                    _quest('arena_fight', 1);
                    _quest('arena_win', 1);
                    _save(); _resUI();
                    
                    if (typeof renderArenaTab === 'function') setTimeout(() => renderArenaTab(), 100); 
                    else if (typeof window.renderArenaTab === 'function') setTimeout(() => window.renderArenaTab(), 100); 
                    
                    _alert(`<b>СЛАВНАЯ ПОБЕДА!</b><br>Фантом повержен.<br><br>Награда:<br><span style="color:#00ffcc;">+${bPts} Очков Рейтинга</span><br>${bGld} <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"><br><b style="color:#00ffff;">${bShards} Осколков битвы</b><br>${xpReward} Опыта`, () => {
                        _endView();
                        if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
                        if (typeof window.openSubTab === 'function') window.openSubTab('tab-arena'); 
                    });
                }
                else if (window.battleState.enemyType === 'undead') {
                    let xpReward = window.calculateXpReward(window.battleState.enemyMaxHp);
                    if (typeof playerGold !== 'undefined') playerGold += 50; else window.playerGold += 50;
                    _xp(xpReward);
                    let wKilled = (typeof weakUndeadKilled !== 'undefined' ? weakUndeadKilled : window.weakUndeadKilled) + 1;
                    if (typeof weakUndeadKilled !== 'undefined') weakUndeadKilled = wKilled;
                    window.weakUndeadKilled = wKilled;
                    
                    let dropText = ""; let prefix = "";
                    let sClass = typeof selectedClass !== 'undefined' ? selectedClass : window.selectedClass;
                    if (sClass === "Защитник") prefix = "weak_def";
                    else if (sClass === "Аннигилятор") prefix = "weak_anni";
                    else if (sClass === "Друид") prefix = "weak_druid";
                    else if (sClass === "Целитель") prefix = "weak_heal";
                    else if (sClass === "Искуситель") prefix = "weak_temp";

                    let pInv = typeof playerInventory !== 'undefined' ? playerInventory : window.playerInventory;
                    let uEq = typeof unlockedEquip !== 'undefined' ? unlockedEquip : window.unlockedEquip;

                    if (wKilled && pInv && Array.isArray(pInv.equip)) {
                        if (wKilled === 1) {
                            pInv.equip.push(prefix + "_head"); pInv.equip.push(prefix + "_feet");
                            if (uEq) {
                                if(!uEq.includes(prefix + "_head")) uEq.push(prefix + "_head");
                                if(!uEq.includes(prefix + "_feet")) uEq.push(prefix + "_feet");
                            }
                            dropText += `<br><br><img src="icons/chest.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"> Вы получили часть сета:<br><b>Шляпа и Сапоги</b>!`;
                        } else if (wKilled === 2) {
                            pInv.equip.push(prefix + "_body");
                            if (uEq && !uEq.includes(prefix + "_body")) uEq.push(prefix + "_body");
                            dropText += `<br><br><img src="icons/chest.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"> Вы получили часть сета:<br><b>Мантия</b>!`;
                        } else if (wKilled === 3) {
                            pInv.equip.push(prefix + "_weapon");
                            if (uEq && !uEq.includes(prefix + "_weapon")) uEq.push(prefix + "_weapon");
                            dropText += `<br><br><img src="icons/chest.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"> Вы получили часть сета:<br><b>Оружие</b>!`;
                        }
                    }

                    if (Math.random() < 0.35 && pInv && pInv.consumables) { 
                        if(!pInv.consumables["magic_book"]) pInv.consumables["magic_book"] = 0;
                        pInv.consumables["magic_book"]++;
                        dropText += "<br>Выпала <b>Книга магии</b>";
                    }

                    _quest('kill_undead', 1); 
                    
                    let eActive = typeof elitePhaseActive !== 'undefined' ? elitePhaseActive : window.elitePhaseActive;
                    let cBossIdx = typeof currentEliteBossIndex !== 'undefined' ? currentEliteBossIndex : window.currentEliteBossIndex;
                    
                    if (wKilled >= 3 && !eActive && cBossIdx === 0) {
                        if (typeof elitePhaseActive !== 'undefined') elitePhaseActive = true; 
                        window.elitePhaseActive = true;
                        dropText += "<br><br><b style='color:#ff00ff; text-shadow: 0 0 5px #ff00ff;'>Из тумана выходят новые, зловещие фигуры...</b>";
                    }

                    _save(); _resUI();
                    
                    let aClaimed = typeof authRewardClaimed !== 'undefined' ? authRewardClaimed : window.authRewardClaimed;
                    if (wKilled === 1 && !aClaimed) {
                        _alert(`<b>МЕРТВЕЦ ПОВЕРЖЕН!</b><br>Награда: 50 <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;">, ${xpReward} Опыта${dropText}`, () => {
                            _endView();
                            if (typeof startGhostAuthDialogue === 'function') startGhostAuthDialogue();
                            else if (typeof window.startGhostAuthDialogue === 'function') window.startGhostAuthDialogue();
                        });
                    } else {
                        _alert(`<b>МЕРТВЕЦ ПОВЕРЖЕН!</b><br>Награда: 50 <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;">, ${xpReward} Опыта${dropText}`, _endView);
                    }
                } 
                else if (window.battleState.enemyType === 'spirit') {
                    let xpReward = window.calculateXpReward(window.battleState.enemyMaxHp);
                    if (typeof playerGold !== 'undefined') playerGold += 100; else window.playerGold += 100;
                    _xp(xpReward);
                    if (typeof midlockSpiritDefeated !== 'undefined') midlockSpiritDefeated = true; window.midlockSpiritDefeated = true;
                    
                    _quest('kill_spirit', 1);
                    _save(); _resUI();
                    
                    _alert(`<b>ДУХ РАЗВОПЛОЩЕН!</b><br>Награда: 100 <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;">, ${xpReward} Опыта`, () => {
                        _endView();
                        if (typeof startPostSpiritDialogue === 'function') startPostSpiritDialogue(); 
                        else if (typeof window.startPostSpiritDialogue === 'function') window.startPostSpiritDialogue();
                    });
                }
                else if (window.battleState.enemyType === 'aristocrat') {
                    let xpReward = window.calculateXpReward(window.battleState.enemyMaxHp);
                    let ak = (typeof aristocratsKilled !== 'undefined' ? aristocratsKilled : (window.aristocratsKilled || 0)) + 1;
                    if (ak > 3) ak = 3;
                    _lockAristocrats(ak);

                    if (typeof aristocratFirstBattleDone !== 'undefined') aristocratFirstBattleDone = true; 
                    window.aristocratFirstBattleDone = true;
                    
                    if (typeof playerGold !== 'undefined') playerGold += 250; else window.playerGold += 250;
                    _xp(xpReward);
                    _quest('kill_aristocrat', 1);
                    _save(); _resUI(); _shopUI();

                    if (ak >= 3) {
                        _alert(`<b>АРИСТОКРАТ УНИЧТОЖЕН! (3/3)</b><br>Алисия подаёт вам знак.<br><small>Награда: 250 Золота, ${xpReward} Опыта</small>`, () => {
                            _endView();
                            if (typeof window.updateMainCards === 'function') window.updateMainCards();
                            if (typeof startAliciaCrystalDialogue === 'function') startAliciaCrystalDialogue();
                            else if (typeof window.startAliciaCrystalDialogue === 'function') window.startAliciaCrystalDialogue();
                        });
                    } else if (ak === 1) {
                        if (typeof aristocratDefeated !== 'undefined') aristocratDefeated = true;
                        window.aristocratDefeated = true;
                        _alert(`<b>АРИСТОКРАТ УНИЧТОЖЕН! (1/3)</b><br>Награда: 250 Золота, ${xpReward} Опыта`, () => {
                            _endView();
                            let eAmuletDone = typeof elderAmuletDialogueDone !== 'undefined' ? elderAmuletDialogueDone : window.elderAmuletDialogueDone;
                            if (!eAmuletDone) {
                                if (typeof startElderAmuletDialogue === 'function') startElderAmuletDialogue();
                                else if (typeof window.startElderAmuletDialogue === 'function') window.startElderAmuletDialogue();
                            }
                        });
                    } else {
                        _alert(`<b>АРИСТОКРАТ УНИЧТОЖЕН! (${ak}/3)</b><br>Награда: 250 Золота, ${xpReward} Опыта`, _endView);
                    }
                }
                else if (window.battleState.enemyType === 'bloodsucker') {
                    _lockAristocrats(3);
                    if (typeof playerTalents !== 'undefined') playerTalents.penetration = true;
                    if (window.playerTalents) window.playerTalents.penetration = true;
                    if (typeof bloodsuckerDefeated !== 'undefined') bloodsuckerDefeated = true;
                    window.bloodsuckerDefeated = true;
                    
                    if (typeof playerGold !== 'undefined') playerGold += 1000; else window.playerGold += 1000;
                    _save(); _resUI();
                    
                    _alert(`<b>КРОВОПИЙЦА УНИЧТОЖЕН!</b><br><br><img src="icons/ui_sparkle.png" class="ui-icon" alt=""> <b>НОВЫЙ ТАЛАНТ: ПРОНИКАНИЕ</b><br><small>Атаки могут нанести 175% крит. урона. Выберите в меню Талантов.</small><br><br>Награда: 1000 Золота`, () => {
                        _endView();
                        if (typeof window.updateMainCards === 'function') window.updateMainCards();
                        if (typeof startPostBloodsuckerDialogue === 'function') startPostBloodsuckerDialogue();
                        else if (typeof window.startPostBloodsuckerDialogue === 'function') window.startPostBloodsuckerDialogue();
                    });
                }
                else if (window.battleState.enemyType === 'shard') {
                    let xpReward = window.calculateXpReward(window.battleState.enemyMaxHp);
                    if (typeof playerGold !== 'undefined') playerGold += 120; else window.playerGold += 120;
                    _xp(xpReward);
                    _quest('absorb_shard', 1);
                    _save(); _resUI(); // ИСПРАВЛЕНО: единственная ветка победы без сохранения — золото терялось
                    _alert(`<b>ОСКОЛОК ПОГЛОЩЕН!</b><br>Чистая энергия обращена в 120 Золота и ${xpReward} Опыта.`, _endView);
                }
                else if (window.battleState.enemyType === 'elite') {
                    let idx = window.forceNecromancerBattle ? 5 : (typeof currentEliteBossIndex !== 'undefined' ? currentEliteBossIndex : window.currentEliteBossIndex);
                    let bosses = typeof eliteUndead !== 'undefined' ? eliteUndead : window.eliteUndead;
                    let boss = (bosses && bosses[idx]) ? bosses[idx] : null;
                    
                    if (boss) {
                        if (typeof playerGold !== 'undefined') playerGold += (boss.rewardGold || 0); else window.playerGold += (boss.rewardGold || 0);
                        _xp(boss.rewardXp || 0);
                        
                        let dbItems = typeof itemsDB !== 'undefined' ? itemsDB : window.itemsDB;
                        let item = (dbItems && dbItems[boss.drop]) ? dbItems[boss.drop] : null;
                        let pInv = typeof playerInventory !== 'undefined' ? playerInventory : window.playerInventory;
                        let uEq = typeof unlockedEquip !== 'undefined' ? unlockedEquip : window.unlockedEquip;
                        
                        // ИСПРАВЛЕНО: раньше ЛЮБОЙ дроп падал в рюкзак экипировки.
                        // tome_deliverer имеет type "consumable" и не имеет slot,
                        // из-за чего кнопка "Надеть" создавала playerEquipped[undefined].
                        if (item && pInv) {
                            if (item.type === 'equip' && Array.isArray(pInv.equip)) {
                                pInv.equip.push(boss.drop);
                                if (uEq && !uEq.includes(boss.drop)) uEq.push(boss.drop);
                            } else {
                                pInv.consumables = pInv.consumables || {};
                                pInv.consumables[boss.drop] = (pInv.consumables[boss.drop] || 0) + 1;
                            }
                        }
                        
                        if (boss.id === 'boss_healer') {
                            window.currentEliteBossIndex++;
                            if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = window.currentEliteBossIndex;
                            _save(); _resUI();
                            _alert(`<b style="color:#ff4d4d;">${boss.name.toUpperCase()} УНИЧТОЖЕН!</b><br><br>Награда:<br>${boss.rewardGold} <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"><br>${boss.rewardXp} XP`, () => {
                                _endView(); 
                                if (typeof startPostHealerDialogue === 'function') startPostHealerDialogue();
                                else if (typeof window.startPostHealerDialogue === 'function') window.startPostHealerDialogue();
                            });
                        } else if (boss.id === 'necromage' || boss.id === 'boss_necromancer') {
                            window.forceNecromancerBattle = false;
                            window.currentEliteBossIndex++;
                            if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = window.currentEliteBossIndex;
                            if (pInv && Array.isArray(pInv.equip)) { pInv.equip.push('ring_necromancer'); }
                            _save(); _resUI();
                            _alert(`<b style="color:#ff4d4d;">НЕКРОМАНТ УНИЧТОЖЕН!</b><br><br>Тьма отступает от этих земель...<br><br><b>+250 к базовому здоровью навсегда!</b><br>Получено: <b>Кольцо Некроманта</b>`, () => {
                                _endView();
                                if (typeof window.triggerStoryAfterBattle === 'function') {
                                    window.triggerStoryAfterBattle('necromancer');
                                } else if (typeof window.startEndingCutscene === 'function') {
                                    window.startEndingCutscene();
                                }
                            });
                        } else {
                            window.currentEliteBossIndex++;
                            if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = window.currentEliteBossIndex;
                            
                            let nIdx = window.currentEliteBossIndex;
                            if (bosses && nIdx >= bosses.length) {
                                if (typeof elitePhaseActive !== 'undefined') elitePhaseActive = false; 
                                window.elitePhaseActive = false;
                            }
                            _save(); _resUI();
                            _alert(`<b style="color:#ff4d4d;">${boss.name.toUpperCase()} УНИЧТОЖЕН!</b><br><br>Награда:<br>${boss.rewardGold} <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"><br>${boss.rewardXp} XP<br><br><img src="icons/chest.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"> Трофей: <b style="color:#d4af37;">${item ? ((typeof window.renderEntityIcon === 'function' ? window.renderEntityIcon(item) : '') + ' ' + item.name) : 'Ничего'}</b>`, _endView);
                        }
                    } else { _endView(); }
                }
                else if (window.battleState.enemyType === 'beast') {
                    let xpReward = window.calculateXpReward(window.battleState.enemyMaxHp);
                    let skinsAmt = Math.floor(Math.random() * 3) + 1;
                    let pInv = typeof playerInventory !== 'undefined' ? playerInventory : window.playerInventory;
                    if (pInv && pInv.consumables) {
                        if (!pInv.consumables["beast_skin"]) pInv.consumables["beast_skin"] = 0;
                        pInv.consumables["beast_skin"] += skinsAmt;
                    }
                    
                    let lootText = "";
                    if (typeof generateBeastLoot === 'function') lootText = generateBeastLoot();
                    else if (typeof window.generateBeastLoot === 'function') lootText = window.generateBeastLoot();
                    
                    lootText += `<br>Шкуры зверя: <b>${skinsAmt} шт.</b>`; 
                    _xp(xpReward); _resUI(); _quest('kill_beast', 1); _save(); 
                    
                    _alert(`<b>ЗВЕРЬ ПОВЕРЖЕН!</b><br>Получено ${xpReward} Опыта<br><br>${lootText}`, _endView);
                }
                else {
                    // БАГ (аудит 20.10): для типа врага, которому в цепочке выше
                    // нет ветки, не показывался НИ попап, НИ _endView() — бой уже
                    // закрыт (active=false), но игрок оставался на экране боя без
                    // единой кнопки. Общий fallback-попап.
                    _alert('<b>ПОБЕДА</b><br><br>Враг повержен.', _endView);
                }
            }, 2000);

        } 
        else if (safePlayerHp <= 0) {
            window.battleState.active = false; 
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            let timerEl = document.getElementById('battle-shield-timer'); if(timerEl) timerEl.style.display = 'none'; 
            let warnEl = document.getElementById('crit-warning'); if(warnEl) warnEl.style.display = 'none';
            
            setTimeout(() => {
                if (typeof window.applyClassStats === 'function') window.applyClassStats();
                else if (typeof applyClassStats === 'function') applyClassStats();
                
                if (typeof updateStatsUI === 'function') updateStatsUI();
                else if (typeof window.updateStatsUI === 'function') window.updateStatsUI();
                
                let uIntroLost = typeof undeadIntroLost !== 'undefined' ? undeadIntroLost : window.undeadIntroLost;
                
                if (window.battleState.enemyType === 'arena') {
                    _quest('arena_fight', 1);

                    if (typeof arenaPoints !== 'undefined') { arenaPoints -= 5; if (arenaPoints < 0) arenaPoints = 0; } 
                    else { window.arenaPoints -= 5; if (window.arenaPoints < 0) window.arenaPoints = 0; }
                    
                    _save();
                    if (typeof renderArenaTab === 'function') setTimeout(() => renderArenaTab(), 100);
                    else if (typeof window.renderArenaTab === 'function') setTimeout(() => window.renderArenaTab(), 100);

                    _alert(`<b>ФАНТОМ ОКАЗАЛСЯ СИЛЬНЕЕ</b><br><br>Вы потеряли сознание и были изгнаны с Арены.<br><span style="color:#ff4d4d;">-5 Очков Рейтинга</span>`, () => {
                        _endView();
                        if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
                        if (typeof window.openSubTab === 'function') window.openSubTab('tab-arena');
                    });
                }
                else if (window.battleState.enemyType === 'girl') {
                    // 10.12: поражение тоже продвигает сюжет (Алисия чувствует ауру
                    // Избавителя) — иначе карточка «Незнакомка» оставалась навсегда.
                    window.girlEncounterDone = true;
                    if (typeof girlEncounterDone !== 'undefined') girlEncounterDone = true;
                    _save();
                    setTimeout(() => {
                        _endView();
                        if (typeof window.startGirlDefeatDialogue === 'function') window.startGirlDefeatDialogue();
                    }, 400);
                }
                else if (window.battleState.enemyType === 'invoker') {
                    _alert(`<b>ТЬМА ПОГЛОЩАЕТ ВАС</b><br><br>Вы не смогли выстоять против силы Заклинателя Могил.`, () => {
                        if (typeof endInvokerBattle === 'function') endInvokerBattle();
                        else if (typeof window.endInvokerBattle === 'function') window.endInvokerBattle();
                    });
                }
                else if (window.battleState.enemyType === 'gerard_boss') {
                    _alert(`<b>СМЕРТЬ В РАТУШЕ</b><br><br>Жерар Лагар оказался слишком силен... Ваша история оборвалась.`, _endView);
                }
                else if (window.battleState.enemyType === 'inq_soldier') {
                    // === ГЛАВА 3: поражение у ворот — изгнание без сцены с бароном ===
                    _save(); _shopUI();
                    _alert(`<b>ВЫ ПОВЕРЖЕНЫ У ВОРОТ!</b><br><br>Дубины столичной инквизиции выбивают из вас дух. Вас волокут прочь, к старым окраинам...`, () => {
                        _endView();
                        if (typeof window.startChapter3Exile === 'function') window.startChapter3Exile();
                    });
                }
                else if (window.battleState.enemyType === 'baron_steizer') {
                    // === Иллюминатос: поражение от барона — презрение и уход ===
                    window.battleState.active = false;
                    if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                    window.lucianIllumOutcome = 'lost';
                    if (typeof lucianIllumOutcome !== 'undefined') lucianIllumOutcome = 'lost';
                    _save();
                    _endView();
                    if (typeof window.showLucianIllumStepSafe === 'function') window.showLucianIllumStepSafe(48);
                    else if (typeof window.showLucianIllumStep === 'function') window.showLucianIllumStep(48);
                }
                else if (['farm_hills', 'farm_grove', 'farm_pit'].indexOf(window.battleState.enemyType) !== -1) {
                    // === ГЛАВА 3: поражение на фарме — отступление без добычи ===
                    if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(1, { silent: true });
                    let farmLossTime = (typeof window.ch3TimeLabel === 'function') ? `<br><small>Отступление заняло эпизод — теперь ${window.ch3TimeIcon()} <b>${window.ch3TimeLabel()}</b>.</small>` : '';
                    _save();
                    _alert(`<b>ВЫ ОТСТУПИЛИ!</b><br><br>Тварь оказалась сильнее. Вы уцелели, но эссенции остались при ней.${farmLossTime}`, () => {
                        _endView();
                    });
                }
                else if (window.battleState.enemyType === 'aristocrat') {
                    if (typeof aristocratFirstBattleDone !== 'undefined') aristocratFirstBattleDone = true; 
                    window.aristocratFirstBattleDone = true;
                    
                    _save(); _shopUI();
                    
                    _alert(`<b>ВЫ ПОВЕРЖЕНЫ СТРАХОМ</b><br><br>Ужас древнего Аристократа парализовал вашу волю. Душа Избавителя едва спаслась от разрыва...`, () => {
                        _endView();
                        let eAmuletDone = typeof elderAmuletDialogueDone !== 'undefined' ? elderAmuletDialogueDone : window.elderAmuletDialogueDone;
                        if (!eAmuletDone) {
                            if (typeof startElderAmuletDialogue === 'function') startElderAmuletDialogue();
                            else if (typeof window.startElderAmuletDialogue === 'function') window.startElderAmuletDialogue();
                        }
                    });
                }
                else if (window.battleState.enemyType === 'bloodsucker') {
                    // Поражение не должно засчитывать всех аристократов убитыми.
                    _save();
                    
                    let extraBtn = `<button onclick="window.retryBattle('bloodsucker')" style="background: linear-gradient(180deg, #006600, #003300); border-color: #00cc00;">Ещё бой</button>`;
                    
                    _alert(`<b>КРОВОПИЙЦА РАЗОРВАЛ ВАС</b><br>Вам чудом удалось сбежать...`, () => {
                        _endView();
                        if (typeof window.updateMainCards === 'function') window.updateMainCards();
                    }, extraBtn);
                }
                else if (window.battleState.enemyType === 'road') {
                    _save(); 
                    _alert(`<b>ИЗГНАНИЕ С ДОРОГИ</b><br><br>Враг оказался слишком силен. Вы сбежали.`, () => {
                        _endView();
                        if (typeof window.openSubTab === 'function') window.openSubTab('tab-roads');
                    });
                }
                else if (window.battleState.enemyType === 'undead' && !uIntroLost) {
                    if (typeof undeadIntroLost !== 'undefined') undeadIntroLost = true; 
                    window.undeadIntroLost = true;
                    _save(); 
                    
                    let bLog = document.getElementById('battle-log'); if(bLog) bLog.innerHTML = ''; 
                    let nav = document.querySelector('.bottom-nav'); if(nav) nav.style.display = 'flex'; 
                    let hHeader = document.querySelector('.hub-header'); if(hHeader) hHeader.style.display = 'block'; 
                    
                    if (typeof window.openSubTab === 'function') window.openSubTab('tab-main'); 
                    
                    if (typeof startUndeadLossDialogue === 'function') startUndeadLossDialogue();
                    else if (typeof window.startUndeadLossDialogue === 'function') window.startUndeadLossDialogue();
                } 
                else if (window.battleState.enemyType === 'undead' || window.battleState.enemyType === 'elite' || window.battleState.enemyType === 'spirit' || window.battleState.enemyType === 'shard') {
                    // 09.12: поражения были почти бесполезны для гриндa (10–24 золота, 10 XP).
                    let rGold = Math.floor(Math.random() * 25) + 25; 
                    if (typeof playerGold !== 'undefined') playerGold += rGold; else window.playerGold += rGold;
                    _xp(25); _save(); _resUI(); 
                    
                    let extraBtn = `<button onclick="window.retryBattle('${window.battleState.enemyType}')" style="background: linear-gradient(180deg, #006600, #003300); border-color: #00cc00;">Ещё бой</button>`;
                    _alert(`<b style="color:#d4af37;">ОТСТУПЛЕНИЕ</b><br><span style="color:#aaa; font-size: 0.9rem;">Вам пришлось отступить.</span><br>Утешительная награда:<br>${rGold} <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;"><br>25 Опыта`, _endView, extraBtn);
                }
                else {
                    _alert('<b>ПОРАЖЕНИЕ</b><br><br>Вы отступили в безопасное место.', _endView);
                }
            }, 2000);
        }
    } catch(e) { console.error("Ошибка проверки финала:", e); }
};

window.endBattleView = function() { 
    if (typeof window.unlockDialogueScroll === 'function') window.unlockDialogueScroll();
    if (typeof window.resetBattleState === 'function') window.resetBattleState();
    let log = document.getElementById('battle-log'); if(log) log.innerHTML = ''; 
    let nav = document.querySelector('.bottom-nav'); if(nav) nav.style.display = 'flex'; 
    let hHeader = document.querySelector('.hub-header'); if(hHeader) hHeader.style.display = 'block'; 
    if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main')); 
    if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
    // Аудит 24.11: в ветке изгнания динамический фон ставит верхний город,
    // затирая фон текущей стадии (церковь/двор/край) — возвращаем его.
    if (window.act3FailedEntry && !window.act3FinaleDone && typeof window.applyAct3FailedBg === 'function') window.applyAct3FailedBg();
    if (typeof window.updateMainCards === 'function') window.updateMainCards();
};

window.retryBattle = function(enemyType) { 
    let alertBox = document.getElementById('loot-alert'); if(alertBox) alertBox.style.opacity = '0'; 
    setTimeout(() => { 
        if(alertBox) alertBox.style.display = 'none'; 
        if (typeof window.startBattle === 'function') window.startBattle(enemyType); 
        else if (typeof startBattle === 'function') startBattle(enemyType);
    }, 300); 
};

window.generateBeastLoot = function() { 
    let gold = (typeof window.villageForgeGold === 'function') ? window.villageForgeGold(Math.floor(Math.random() * 20) + 10) : (Math.floor(Math.random() * 20) + 10);
    if (typeof playerGold !== 'undefined') playerGold += gold; else window.playerGold += gold;
    return `${gold} <img src="icons/gold.png" style="width: 1.2em; height: 1.2em; vertical-align: middle;">`; 
};