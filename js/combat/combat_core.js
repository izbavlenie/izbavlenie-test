// ==========================================
// ЯДРО БОЯ (js/combat/combat_core.js)
// Запуск поединков, таймеры атак и регенерация маны
// ==========================================

window.battleState = window.battleState || {};
window.combatIntervals = window.combatIntervals || [];
window.playerTalents = window.playerTalents || {};

document.addEventListener('click', function(e) {
    if (typeof window.battleState !== 'undefined' && window.battleState.active && !window.battleState.hasPlayerAttacked && window.battleState.enemyType !== 'intro_cultists') {
        const actionBtn = e.target.closest('.battle-rune, .talent-btn');
        // Зелья тоже имеют класс battle-rune, но не считаются первым ударом.
        if (actionBtn && !actionBtn.hasAttribute('data-potion-id')) {
            const log = document.getElementById('battle-log');
            if (log) {
                const entries = log.querySelectorAll('.log-entry');
                entries.forEach(el => {
                    if (el.innerText.includes('Сделай первый шаг')) {
                        el.remove();
                    }
                });
            }
            window.battleState.hasPlayerAttacked = true;
            if (typeof window.logBattle === 'function') window.logBattle('Противостояние началось!', '#e0f7fa');
        }
    }
}, true);

window.stopCombatIntervals = function() {
    try {
        if (typeof window.combatIntervals !== 'undefined' && Array.isArray(window.combatIntervals)) {
            window.combatIntervals.forEach(clearInterval);
            window.combatIntervals.length = 0; 
        }
        if (typeof window.battleState !== 'undefined') {
            if (window.battleState.enemyAttackTimerRef) clearInterval(window.battleState.enemyAttackTimerRef);
            if (window.battleState.manaTimerRef) clearInterval(window.battleState.manaTimerRef);
            if (window.battleState.gerardTimerRef) clearInterval(window.battleState.gerardTimerRef);
            if (window.battleState.raidBotTimerRef) clearInterval(window.battleState.raidBotTimerRef);
            window.battleState.enemyAttackTimerRef = null;
            window.battleState.manaTimerRef = null;
            window.battleState.gerardTimerRef = null;
            window.battleState.raidBotTimerRef = null;
        }
    } catch (e) { 
        console.error("Ошибка при остановке таймеров:", e); 
    }
};

// Единый реестр временных полей боя. Сброс происходит в resetBattleState,
// поэтому новые таймерные эффекты и баффы добавлять ТОЛЬКО сюда
// (или через registerBattleTransient из сюжетных хуков) — иначе они
// перетекут в следующий бой.
window.BATTLE_TRANSIENT_DEFAULTS = {
        active: false, ended: false, enemyType: '', originalEnemyType: '', enemyTelegraph: null, bloodsuckerCritReady: false,
        mana: 0, enemyMana: 0, playerHp: 0, playerMaxHp: 0, enemyHp: 0, enemyMaxHp: 0,
        enemyDmg: 0, enemyBaseDmg: undefined, spellCooldown: 0, attackCount: 0,
        hasPlayerAttacked: false, nextHitIsCrit: false, shieldEndTime: 0,
        enemyStunTurns: 0, enemyBlindTurns: 0, blindDebuffTurns: 0,
        mindControlActive: false, spiritActive: false, spiritAbsorbed: 0,
        playerExhausted: false, playerParalyzed: false, playerFear: 0, enemyExhausts: false, exhaustionReprieve: 4,
        playerBlindTurns: 0, playerMindControlTurns: 0, playerBurnTurns: 0,
        etherealTurns: 0, shieldArmorBonus: 0, spiritAbsorbPct: 0.30,
        wildLinkTurns: 0,
        enemyMarkTurns: 0, playerLitanyTurns: 0, playerRegenTurns: 0,
        enemySilencedTurns: 0, playerGroveTurns: 0, playerGroveBonus: 0,
        enemyPoisonTurns: 0, enemyPoisonDmg: 0, enemyBurnTurns: 0, enemyBurnDmg: 0, gwendinaBurnStacks: 0,
        girlDmgMult: 1.0, roadEnemyAbility: 'none',
        // Глоук (босс первого акта гл. 3): manaCap — текущий предел полосы маны
        // («Высасывание» режет его); lockedSpellId/lockedSpellTurns — печать
        // «Обжорства» на случайной руне; gluttonyCooldown — кулдаун Обжорства.
        manaCap: 100, lockedSpellId: '', lockedSpellTurns: 0, gluttonyCooldown: 0,
        // Амулет Марева (Барто): иллюзорный запас HP
        marevoPool: 0,
        // Снадобье светлой стражи (Лина): до конца боя, сбрасывается здесь
        lightResistBuff: 0,
        // Вейсмарское вино и зелье: не должны перетекать в следующий бой
        wineManaTurns: 0, potionUsedThisTurn: false,
        // Сюжетный бой (ставится startBattle(enemyType, true)): отступление запрещено
        storyBattle: false,
        // Джавелинс Коут (Дурриан): окно Прозрения; Ложное благословение: стаки
        javForesight: 0, fbStacks: 0,
        // === SPECIALS: особые заклинания инквизиции (tier-3 Льюиса) ===
        // Фаланга: шанс промаха следующих атак, растёт со спамом; живёт до конца боя.
        phalanxCasts: 0, phalanxMissTurns: 0, phalanxMissChance: 0,
        // Анафема: 40% урона врага возвращается ему; при спаде — армор-халф.
        anathemaTurns: 0, anathemaReflect: 0, playerArmorHalfTurns: 0,
        // Чудо Гвендины: иммунитет 1 ход + бан лечения (вкл. само чудо и зелья).
        playerImmuneTurns: 0, miracleHealBanTurns: 0, miracleCasts: 0,
        // Баны лечения Мармаса и истинного Галдика не должны переживать свой бой.
        marmasHealBlock: 0, trueHealBlock: 0,
        // Взгляд Гвендины: бан заклинаний (только base + предметы).
        gazeSpellBanTurns: 0, gazeCasts: 0,
        // Лесной собор: DoT-тики, −20% урона врага, −15% маны/ход, бан духа.
        cathedralTurns: 0, cathedralTickDmg: 0,
        // Фолиант Света и Крови: запас временной брони из избыточного лечения.
        overhealArmor: 0,
        // Вводный эпизод «Сон»: бой с культистами (3 фазы, Новарий, кражи навыков).
        introCultPhase: 0, introBattleStarted: false,
        introNovariyHp: 0, introNovariyMaxHp: 0, introNovariyMana: 0, introNovariyActive: false,
        introNovariyBurnCd: 0, introDarknessActive: false, introDarknessDone: false,
        introEnemySkipTurns: 0, introEnemyWeakenTurns: 0, introEnemyArmorTurns: 0,
        introPlayerArmorTurns: 0, introPlayerGraceTurns: 0,
        introRumisWeakenTurns: 0, introRumisBlindCast: false,
        introSpikeTimers: '', introStolenSpells: '', introPendingCasts: '',
        introCurseDone: false, introCurseSealCleared: false, introKeeperStealStage: 0, introKeeperTurnCount: 0, introKeeperLastStolen: '',
        introBattlePaused: false, introGwendinaLineShown: false,
        introLock: false, introEnemyTimerRef: null, introNovariyTimerRef: null
};

// Сюжетные хуки могут добавить свои временные поля в общий реестр.
window.registerBattleTransient = function (defaults) {
    Object.assign(window.BATTLE_TRANSIENT_DEFAULTS, defaults || {});
};

window.resetBattleState = function() {
    if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
    if (typeof window.madnessShieldDeactivate === 'function') window.madnessShieldDeactivate(false);
    if (typeof window.stopStormRain === 'function') window.stopStormRain();
    const __battleTab = document.getElementById('tab-battle');
    if (__battleTab) __battleTab.classList.remove('battle-rainstorm');
    if (!window.battleState || typeof window.battleState !== 'object') window.battleState = {};
    window.__talentSig = '';

    Object.assign(window.battleState, window.BATTLE_TRANSIENT_DEFAULTS);
};

window.startCombatTimers = function() {
    // ИСПРАВЛЕНО: без этого повторный вызов (resumeBattle, resumeGerardRageFight)
    // создавал ВТОРОЙ комплект таймеров — враг начинал бить вдвое чаще.
    if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();

    if (window.battleState.enemyType === 'gerard_boss') {
        window.battleState.gerardTimerRef = setInterval(() => {
            if (!window.battleState.active || window.battleState.gerardRageMode || !window.battleState.hasPlayerAttacked) return;
            if (Math.random() < 0.30) {
                window.battleState.gerardReflectActive = true;
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`Воздух вокруг Жерара искажается... Он готовится <b>отразить</b> атаку!`, '#ff00ff');
                }
            }
        }, 12000);
        window.combatIntervals.push(window.battleState.gerardTimerRef);
    }

    if (window.battleState.enemyType === 'raid') {
        window.battleState.raidBotTimerRef = setInterval(() => {
            if (!window.battleState.active || !window.battleState.hasPlayerAttacked) return;
            let pLvl = typeof window.playerLevel !== 'undefined' ? window.playerLevel : 1;
            let botDmg = Math.floor(Math.random() * 1000) + 1500 + (pLvl * 100); 
            
            window.battleState.enemyHp -= botDmg;
            
            if (typeof window.logBattle === 'function') window.logBattle(`Отряд обрушивает на босса <b>${botDmg}</b> урона!`, '#ff00ff');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (window.battleState.enemyHp <= 0 && typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
        }, 3000);
        window.combatIntervals.push(window.battleState.raidBotTimerRef);
    }

    window.battleState.manaTimerRef = setInterval(() => {
        try {
            if (!window.battleState.active) return; 
            // В интро мана не капает во время пауз-диалогов и смены фазы.
            if (window.battleState.enemyType === 'intro_cultists' && (window.battleState.introBattlePaused || window.battleState.introLock)) {
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                return;
            }
            
            if (window.battleState.isTutorial) {
                window.battleState.mana = 100;
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                return;
            }

            let poolMult = 1 + (((window.spellLevels && window.spellLevels['mana_pool']) || 1) - 1) * 0.25;
            
            // ВЕРНУЛ ОРИГИНАЛЬНЫЕ ЦИФРЫ: 3.33 (33% в секунду) и 1.5 при истощении
            let baseRegen = window.battleState.playerExhausted ? 1.5 : 3.33;
            // Вводный бой во сне: приток 2%/с (тик 100 мс) — мана восполняется
            // втрое медленнее обычного, каждое заклинание заметно опустошает
            // запас и спамить одно не выйдет: приходится выбирать между уроном,
            // лечением и защитой.
            if (window.battleState.enemyType === 'intro_cultists') {
                baseRegen = window.battleState.playerExhausted ? 0.05 : 0.2;
            }
            
            if (window.battleState.enemyType === 'girl') {
                if (!window.battleState.hasPlayerAttacked) {
                    baseRegen = 3.33; 
                } else {
                    baseRegen = 2.5; 
                    window.battleState.aliciaBurnTick = (window.battleState.aliciaBurnTick || 0) + 1;
                    if (window.battleState.aliciaBurnTick >= 25) { 
                        let burnAmount = 15 / poolMult; 
                    if (window.battleState.mana > burnAmount) {
                        let burnSeal = (window.playerEquipped && window.playerEquipped.amulet === 'seal_architect') ? 0.9 : 1;
                        window.battleState.mana -= burnAmount * burnSeal;
                            if (typeof window.logBattle === 'function') window.logBattle(`Аура Незнакомки выжигает ману!`, '#ff6600');
                        } else {
                            window.battleState.mana = 0;
                        }
                        window.battleState.aliciaBurnTick = 0;
                    }
                }
            }
            
            if (window.battleState.gerardCurse === 'mana') baseRegen *= (window.playerEquipped && window.playerEquipped.amulet === 'seal_architect') ? 0.73 : 0.7;
            
            let pEq = typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : (typeof playerEquipped !== 'undefined' ? playerEquipped : null);
            let eqLvl = typeof window.equipLevels !== 'undefined' ? window.equipLevels : (typeof equipLevels !== 'undefined' ? equipLevels : null);
            if (pEq && pEq.amulet === 'amulet_absorb') {
                let aLvl = (eqLvl && eqLvl['amulet_absorb']) ? eqLvl['amulet_absorb'] : 1;
                let bonusPct = Math.min(5, (aLvl - 1) * 1); 
                baseRegen = baseRegen * (1 + (bonusPct / 100)); 
            }

            // Плотность маны: шкала заполняется медленнее
            baseRegen = baseRegen / poolMult;

            // Регенерация клампится по manaCap, а не по 100: «Высасывание» Глоука
            // укорачивает саму полосу маны (ширина #mana-bar = mana + '%').
            let manaCapVal = (typeof window.battleState.manaCap === 'number' && window.battleState.manaCap > 0) ? window.battleState.manaCap : 100;
            if (window.battleState.mana < manaCapVal) {
                window.battleState.mana = Math.max(0, Math.min(manaCapVal, window.battleState.mana + baseRegen));
            }
            
            if (window.battleState.enemyType === 'gerard_boss' && window.battleState.paralyzeRequiresMana && window.battleState.mana >= 100) {
                window.battleState.playerParalyzed = false;
                window.battleState.paralyzeRequiresMana = false;
                if (typeof window.logBattle === 'function') window.logBattle(`Высвободив резерв маны, вы разбиваете паралич Жерара!`, '#00ffff');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }

            if (window.battleState.gerardDoTTurns > 0) {
                let tickDmg = Math.floor(window.battleState.enemyDmg * 0.05);
                window.battleState.playerHp -= tickDmg;
                window.battleState.gerardDoTTurns--;
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                if (window.battleState.playerHp <= 0) {
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                    return; // ИСПРАВЛЕНО: без return тик продолжался и мог вызвать checkBattleEnd повторно
                }
            }

            if (window.battleState.enemyType === 'gerard_boss' && !window.battleState.gerardPhase2 && window.battleState.enemyHp <= window.battleState.enemyMaxHp * 0.5) {
                window.battleState.gerardPhase2 = true;
                let curses = ['mana', 'hp', 'dmg'];
                window.battleState.gerardCurse = curses[Math.floor(Math.random() * curses.length)];
                
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`Кристалл в груди Жерара вспыхивает тьмой! <b>ВТОРАЯ ФАЗА!</b>`, '#cc00cc');
                    if (window.battleState.gerardCurse === 'hp') {
                        window.battleState.playerMaxHp = Math.floor(window.battleState.playerMaxHp * 0.85);
                        window.battleState.playerHp = Math.min(window.battleState.playerHp, window.battleState.playerMaxHp);
                        window.logBattle(`<b>Проклятие Иссушения:</b> Ваше максимальное здоровье снижено на 15%!`, '#ff0000');
                    } else if (window.battleState.gerardCurse === 'mana') {
                        window.logBattle(`<b>Проклятие Забвения:</b> Приток вашей маны замедлен на 30%!`, '#00ffff');
                    } else {
                        window.logBattle(`<b>Проклятие Слабости:</b> Ваш магический урон значительно снижен!`, '#aaa');
                    }
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }
            
            // === ПОБОЧНАЯ ИСТОРИЯ «Огонь в деревне»: сценарий таинственного юноши ===
            // Работает с начала боя и не требует действий игрока (как триггер Алисии,
            // но вне guard'а духов). t+2с — ритуал (красные стенки + баннер),
            // t+11с — юноша сам срывает бой и исчезает.
            if (window.battleState.enemyType === 'mystery_youth') {
                if (!window.battleState.mysteryStart) window.battleState.mysteryStart = Date.now();
                let mT = Date.now() - window.battleState.mysteryStart;
                if (!window.battleState.mysteryRitual && mT > 2000) {
                    window.battleState.mysteryRitual = true;
                    let tB = document.getElementById('tab-battle');
                    if (tB) tB.classList.add('battle-danger');
                    if (typeof window.logBattle === 'function') window.logBattle(`Стенки поля наливаются кровью... <b>Таинственный противник готовит сокрушительную магию!</b>`, '#ff4d4d');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                }
                if (!window.battleState.mysteryInterrupted && mT > 11000) {
                    // ВАЖНО: флаг mysteryInterrupted взводит сама mysteryYouthInterrupt
                    // (у неё guard от повторного входа на первой строке)
                    if (typeof window.mysteryYouthInterrupt === 'function') window.mysteryYouthInterrupt();
                }
            }

            if (window.battleState.enemyType === 'spirit' || window.battleState.enemyType === 'aristocrat') {
                if (window.battleState.enemyManaBurnTurns > 0) {
                    window.battleState.enemyManaBurnTurns--;
                    window.battleState.enemyMana = Math.max(0, window.battleState.enemyMana - 1.5);
                } else {
                    window.battleState.enemyMana = Math.min(100, window.battleState.enemyMana + 1.2); 
                }

                let eMB = document.getElementById('enemy-mana-bar');
                if (eMB) eMB.style.width = window.battleState.enemyMana + '%';

                let aqActive = typeof window.aliciaQuestActive !== 'undefined' ? window.aliciaQuestActive : (typeof aliciaQuestActive !== 'undefined' ? aliciaQuestActive : false);
                let sKilled = typeof window.spiritsKilledForAlicia !== 'undefined' ? window.spiritsKilledForAlicia : (typeof spiritsKilledForAlicia !== 'undefined' ? spiritsKilledForAlicia : 0);
                let aMidDone = typeof window.aliciaMidBattleDone !== 'undefined' ? window.aliciaMidBattleDone : (typeof aliciaMidBattleDone !== 'undefined' ? aliciaMidBattleDone : false);

                if (aqActive && (sKilled || 0) === 0 && !aMidDone) {
                    if (window.battleState.enemyMana > 40) {
                        window.battleState.active = false;
                        window.stopCombatIntervals();
                        let diag = document.getElementById('dialogue-screen');
                        if (diag) diag.style.zIndex = '1000';
                        if (typeof window.startAliciaMidBattleDialogue === 'function') window.startAliciaMidBattleDialogue();
                        return;
                    }
                }

                if (window.battleState.enemyMana >= 100) {
                    window.battleState.enemyMana = 0;
                    if (typeof window.logBattle === 'function') window.logBattle(`Дух высвобождает накопленную ману в мощном взрыве!`, '#cc00cc');
                    let burstMult = (window.battleState.enemyType === 'aristocrat') ? 1.5 : 2.5;
                    let dmg = Math.floor(window.battleState.enemyDmg * burstMult);
                    
                    let magResLvl = (window.spellLevels && window.spellLevels['magic_resist']) ? window.spellLevels['magic_resist'] : 1;
                    let resistPct = 0.30 + Math.min(0.60, (magResLvl - 1) * 0.03);
                    if ((window.battleState.playerResistShred || 0) > 0) resistPct -= window.battleState.playerResistShred;
                    dmg = Math.floor(dmg * window.calcResistMultiplier(resistPct));
                    
                    window.battleState.playerHp -= dmg;
                    if (typeof window.logBattle === 'function') window.logBattle(`Взрыв наносит <b style="color:#ff0000;">${dmg}</b> урона, пробивая защиту!`, '#ff0000');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                    return;
                }
            }
            
            let timeLeft = (window.battleState.shieldEndTime - Date.now()) / 1000;
            let sTimer = document.getElementById('battle-shield-timer');
            if (sTimer) {
                if (timeLeft > 0) {
                    sTimer.style.display = 'inline-block';
                    sTimer.innerText = `${timeLeft.toFixed(1)}с`;
                } else { 
                    sTimer.style.display = 'none'; 
                }
            }
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        } catch(e) { console.error("ManaTimer Error:", e); }
    }, 100);

    // Wind-up телеграф: враг «замахивается» на особый удар, игрок видит
    // предупреждение в #crit-warning, а удар разрешается на следующем ходу.
    window.telegraphEnemyAction = function (text, resolve) {
        const bs = window.battleState;
        if (!bs || bs.enemyTelegraph) return false;
        bs.enemyTelegraph = { text: text, resolve: resolve };
        if (typeof window.logBattle === 'function') window.logBattle(text, '#ffcc88');
        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        return true;
    };

    let attackFunc = () => {
        // Хода нет: бой неактивен, игрок ещё не атаковал или идёт обучение.
        // Эти return'ы вне try, поэтому тик эффектов за ними не следует.
        if (!window.battleState.active || !window.battleState.hasPlayerAttacked) return;
        if (window.battleState.isTutorial) return;
        // Вводный эпизод «Сон»: бой с культистами ведёт свой контроллер (story_intro.js).
        if (window.battleState.enemyType === 'intro_cultists') {
            if (typeof window.introBattleEnemyTurn === 'function') window.introBattleEnemyTurn();
            return;
        }
        let __turnTicked = false;
        const tickOnce = () => {
            if (__turnTicked) return false;
            __turnTicked = true;
            return (typeof window.tickTurnEffects === 'function') ? window.tickTurnEffects() === true : false;
        };
        try {

        // Тики хода врага в начале: ранние return'ы (стан, ослепление, бесплотность)
        // больше не пропускают сброс «одного зелья» и хода Вейсмарского вина.
        window.battleState.potionUsedThisTurn = false;
        if (window.battleState.wineManaTurns > 0) window.battleState.wineManaTurns--;

        // Разрешение отложенного удара: телеграф прошлого хода срабатывает
        // вместо обычной атаки (сам resolve наносит урон и закрывает бой).
        if (window.battleState.enemyTelegraph && typeof window.battleState.enemyTelegraph.resolve === 'function') {
            const __tg = window.battleState.enemyTelegraph;
            window.battleState.enemyTelegraph = null;
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            try { __tg.resolve(); } catch (eTg) { console.error('enemyTelegraph:', eTg); }
            return;
        }

        // === БАЛ: Галдик (интро). Первым же ответом — «Кольцо приговора»:
        // здоровье Избавителя падает до единицы, бой прекращает сам Галдик
        // (см. checkBattleEnd в combat_end). ===
        if (window.battleState.enemyType === 'galdik_intro') {
            // Канон механики (поправка 06.10): Кольцо бьёт по СОПРОТИВЛЕНИЮ
            // СВЕТУ — минус ШЕСТЬДЕСЯТ пунктов (база света 0%). Падение до
            // единицы здесь — СЦЕНАРИЙ интро-сцены, в боях Кольцо работает
            // как связка «минус-резист → карающий крит» (см. galdik_true).
            window.battleState.lightShred = (window.battleState.lightShred || 0) + 0.35;
            window.battleState.playerHp = 1;
            window.battleState.galdikStruck = true;
            if (typeof window.logBattle === 'function') window.logBattle(`<b>КОЛЬЦО ПРИГОВОРА!</b> Свет сдирает шестьдесят пунктов вашего сопротивления разом — защита уходит в минус, и удар бьёт усиленным. Вы понимаете: он даже не старался.`, '#ff4444');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
            return;
        }

        // === Амулет Марева (Барто): вражеский контроль срывает марев — −200 ===
        if ((window.battleState.marevoPool || 0) > 0 &&
            (window.battleState.playerParalyzed || (window.battleState.playerMindControlTurns || 0) > 0 || (window.battleState.playerBlindTurns || 0) > 0)) {
            window.battleState.marevoPool = 0;
            window.battleState.playerHp = Math.max(0, window.battleState.playerHp - 200);
            if (typeof window.logBattle === 'function') window.logBattle(`<b>Марев срывается!</b> Вражеский контроль разрывает иллюзию: −200 здоровья!`, '#ff4d4d');
        }

            // === Зелья: тик длительности баффов (1 ход = цикл атаки врага) ===
            if (window.battleState.playerRageBuffTurns > 0) window.battleState.playerRageBuffTurns--;
            if (window.battleState.playerStoneBuffTurns > 0) window.battleState.playerStoneBuffTurns--;

            if (window.battleState.enemyType === 'invoker' && window.battleState.attackCount === 0) {
                window.battleState.playerParalyzed = true;
                if (typeof window.logBattle === 'function') window.logBattle(`Заклинатель Могил одним жестом накладывает <b>ПАРАЛИЧ</b>! Вы не можете пошевелиться!`, '#cc00cc');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                window.stopCombatIntervals();
                setTimeout(() => {
                    let diag = document.getElementById('dialogue-screen');
                    if (diag) diag.style.zIndex = '1000';
                    if (typeof window.startInvokerMidBattleDialogue === 'function') window.startInvokerMidBattleDialogue();
                }, 1500);
                return;
            }

            if (window.battleState.enemyStunTurns > 0) { 
                window.battleState.enemyStunTurns--; 
                if (typeof window.logBattle === 'function') window.logBattle(`Враг оглушен и пропускает ход!`, '#ffff00'); 
                return; 
            }

            // === «Отвар неуловимости»: враг не может взять Избавителя в таргет
            // (кроме АоЕ-заклинаний — их пока нет у врагов; задел на будущее). ===
            if ((window.battleState.playerElusiveTurns || 0) > 0) {
                window.battleState.playerElusiveTurns--;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Неуловимость!</b> Враг мечется, но не может взять вас в цель!`, '#99ffcc');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                return;
            }

            let baseDamage = Number(window.battleState.enemyDmg) || 0;

            // ИСПРАВЛЕНО: у сюжетных "врагов" урон 0, но раньше они всё равно проходили
            // весь пайплайн и каждые 5 сек писали в лог "Защита полностью блокирует удар!"
            if (window.battleState.enemyType === 'spirit_past' || window.battleState.enemyType === 'mad_cultist' || window.battleState.enemyType === 'mystery_youth') {
                return;
            }

            // === ХРОНОВОРД (зов старосты гл. 3): бой за Радана — два солдата
            // лорда, трелл, Некрозаряд. Полный свой ход в story_elder_chronicle.js,
            // стандартный пайплайн врага (броня/резист/крит) не применяется. ===
            if (window.battleState.enemyType === 'necro_memory_soldier') {
                if (typeof window.necroMemoryEnemyTurn === 'function') window.necroMemoryEnemyTurn();
                return;
            }

            // ИСПРАВЛЕНО: снятие эффекта Ослепления (раньше урон врага резался навсегда)
            if (window.battleState.blindDebuffTurns > 0) {
                window.battleState.blindDebuffTurns--;
                if (window.battleState.blindDebuffTurns === 0 && typeof window.battleState.enemyBaseDmg !== 'undefined') {
                    window.battleState.enemyDmg = window.battleState.enemyBaseDmg;
                    baseDamage = window.battleState.enemyDmg;
                    if (typeof window.logBattle === 'function') window.logBattle(`Враг проморгался — его мощь вернулась к прежней.`, '#aaa');
                }
            }

            if (window.battleState.enemyType === 'girl') {
                window.battleState.girlDmgMult += 0.05;
                baseDamage = Math.floor(baseDamage * window.battleState.girlDmgMult);
                window.battleState.playerBurnTurns = 2; 
                if (typeof window.logBattle === 'function') window.logBattle(`Меч Незнакомки оставляет <b>ожоги</b>! Её атаки становятся всё сильнее!`, '#ff6600');
            }

            if (window.battleState.enemyType === 'gerard_boss') {
                if (!window.battleState.gerardRageMode && Math.random() < 0.15 && !window.battleState.playerParalyzed) {
                    window.battleState.playerParalyzed = true;
                    window.battleState.paralyzeRequiresMana = true;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Теневые путы!</b> Жерар сковывает вас. Заполните ману, чтобы вырваться!`, '#cc00cc');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                }
                window.battleState.gerardDoTTurns += 10; 
            }

            if (window.battleState.enemyType === 'bloodsucker') {
                if (!window.battleState.isRaging) {
                    window.battleState.enemyRage = (window.battleState.enemyRage || 0) + 20; 
                    let rBar = document.getElementById('enemy-rage-bar');
                    if (rBar) rBar.style.width = Math.min(100, window.battleState.enemyRage) + '%';
                    
                    if (window.battleState.enemyRage >= 100) {
                        window.battleState.enemyRage = 100;
                        window.battleState.isRaging = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`Кровопийца впадает в ЯРОСТЬ! Его атаки становятся быстрее!`, '#ff4d4d');
                        clearInterval(window.battleState.enemyAttackTimerRef);
                        window.battleState.enemyAttackTimerRef = setInterval(attackFunc, 2500); 
                    }
                }
                if (window.battleState.bloodsuckerCritReady) {
                    window.battleState.bloodsuckerCritReady = false;
                    baseDamage = Math.floor(baseDamage * 1.75);
                    if (typeof window.logBattle === 'function') window.logBattle(`Кровопийца наносит КРИТИЧЕСКИЙ УДАР (175%)!`, '#ff0000');
                } else if (Math.random() < 0.3) {
                    if (window.telegraphEnemyAction('Кровопийца замахивается на критический удар — приготовьтесь!', () => { window.battleState.bloodsuckerCritReady = true; })) {
                        return;
                    }
                    baseDamage = Math.floor(baseDamage * 1.75);
                    if (typeof window.logBattle === 'function') window.logBattle(`Кровопийца наносит КРИТИЧЕСКИЙ УДАР (175%)!`, '#ff0000');
                }
            }

            if (window.battleState.enemyType === 'arena' && window.battleState.botSpells && window.battleState.botSpells.length > 0) {
                if (Math.random() < window.battleState.botSpellChance) {
                    let bSpell = window.battleState.botSpells[Math.floor(Math.random() * window.battleState.botSpells.length)];
                    let spellName = bSpell;
                    let cDict = typeof window.ClassDictionary !== 'undefined' ? window.ClassDictionary : (typeof ClassDictionary !== 'undefined' ? ClassDictionary : null);
                    if (cDict && cDict[window.battleState.botClass]) {
                        let sp = cDict[window.battleState.botClass].spells.find(s => s.id === bSpell);
                        if (sp) spellName = sp.name;
                    }
                    if (typeof window.logBattle === 'function') window.logBattle(`Фантом кастует <b>${spellName}</b>!`, '#ff6600');
                    
                    if (bSpell === 'heal' && window.battleState.enemyHp < window.battleState.enemyMaxHp) {
                        let hAmt = Math.floor(window.battleState.enemyMaxHp * 0.15);
                        window.battleState.enemyHp = Math.min(window.battleState.enemyMaxHp, window.battleState.enemyHp + hAmt);
                        if (typeof window.logBattle === 'function') window.logBattle(`Фантом восстанавливает <b style="color:#00ff00;">${hAmt}</b> ХП.`, '#00ff00');
                        baseDamage = 0; 
                    } else if (bSpell === 'firestorm' || bSpell === 'anti_undead') {
                        baseDamage = Math.floor(baseDamage * 2.5);
                    } else if (bSpell === 'base' || bSpell === 'stun_undead') {
                        baseDamage = Math.floor(baseDamage * 1.5);
                        if (bSpell === 'stun_undead') {
                            if (window.battleState.wineManaTurns > 0) {
                                if (typeof window.logBattle === 'function') window.logBattle(`Вейсмарское держит ману на пике — выжигание сорвалось!`, '#ffb84d');
                            } else {
                                window.battleState.mana = Math.max(0, window.battleState.mana - 20);
                                if (typeof window.logBattle === 'function') window.logBattle(`Ваша мана выжжена на 20%!`, '#cc00cc');
                            }
                        }
                    } else if (bSpell === 'shield') {
                        window.battleState.botShieldTurns = 2;
                        if (typeof window.logBattle === 'function') window.logBattle(`Фантом закрывается магическим барьером!`, '#00ffcc');
                        baseDamage = 0;
                    } else if (bSpell === 'constanta') {
                        window.battleState.botConstantActive = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`Фантом активировал Константу!`, '#d4af37');
                        baseDamage = 0;
                    } else if (bSpell === 'blind') {
                        window.battleState.playerBlindTurns = 1;
                        if (typeof window.logBattle === 'function') window.logBattle(`Вы ослеплены! Следующая ваша магия промахнется.`, '#ccc');
                        baseDamage = Math.floor(baseDamage * 0.5); 
                    } else if (bSpell === 'mind_control') {
                        window.battleState.playerMindControlTurns = 1;
                        if (typeof window.logBattle === 'function') window.logBattle(`Ваш разум помутнен! Вы ударите сами себя.`, '#ff4d4d');
                        baseDamage = 0;
                    } else if (bSpell === 'spirit') {
                        window.battleState.botSpiritActive = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`Фантом призывает духа-защитника!`, '#88a3d6');
                        baseDamage = 0;
                    } else if (bSpell === 'release') {
                        let relDmg = window.battleState.botSpiritAbsorbed || 0;
                        baseDamage = relDmg > 0 ? relDmg * 2 : baseDamage;
                        window.battleState.botSpiritAbsorbed = 0;
                        window.battleState.botSpiritActive = false;
                        if (typeof window.logBattle === 'function') window.logBattle(`Высвобождение духа наносит колоссальный урон!`, '#ffcc00');
                    }
                }
            }

            let isGhostly = (window.battleState.enemyType === 'spirit' || window.battleState.enemyType === 'aristocrat' || window.battleState.enemyType === 'bloodsucker' || (window.battleState.enemyType === 'road' && window.battleState.roadEnemyAbility === 'ethereal'));
            if (isGhostly) {
                window.battleState.nextHitIsCrit = false;
                if (window.battleState.etherealTurns > 0) {
                    window.battleState.etherealTurns--;
                    let hpCut = Math.floor(window.battleState.playerMaxHp * 0.15);
                    let pEq = typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : (typeof playerEquipped !== 'undefined' ? playerEquipped : null);
                    
                    if (window.battleState.playerHp - hpCut <= 0 && pEq && pEq.ring === 'ring_necromancer') {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Кольцо Некроманта</b> вспыхивает черным светом! Оно спасает вас от разрыва души, здоровье сохранено!`, '#ff4d4d');
                        hpCut = 0;
                    }
                    
                    let magResLvl = (window.spellLevels && window.spellLevels['magic_resist']) ? window.spellLevels['magic_resist'] : 1;
                    let resistPct = 0.30 + Math.min(0.60, (magResLvl - 1) * 0.03);
                    if ((window.battleState.playerResistShred || 0) > 0) resistPct -= window.battleState.playerResistShred;
                    hpCut = Math.floor(hpCut * window.calcResistMultiplier(resistPct));
                    
                    window.battleState.playerHp -= hpCut;
                    
                    if (hpCut > 0 && typeof window.logBattle === 'function') {
                        window.logBattle(`<b>Бесплотные когти</b> проходят сквозь броню! Ваша жизненная сила иссякает на <b style="color:#ff0000;">${hpCut}</b> ХП.`, '#00ffff');
                    }
                    if (window.battleState.etherealTurns === 0 && typeof window.logBattle === 'function') {
                        window.logBattle(`Дух снова обретает материальную форму.`, '#aaa');
                    }
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI(); 
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd(); 
                    return;
                } else {
                    if (Math.random() < 0.25) {
                        window.battleState.etherealTurns = 2;
                        const isBloodMist = window.battleState.enemyType === 'bloodsucker';
                        if (typeof window.logBattle === 'function') window.logBattle(isBloodMist
                            ? `<b>Кровопийца обращается в туман!</b> Магия пройдёт сквозь него, а его когти не встретят брони!`
                            : `<b>Дух становится бесплотным!</b> Он неуязвим к магии, а его атаки игнорируют броню!`, '#00ffff');
                        if (typeof window.updateBattleUI === 'function') window.updateBattleUI(); 
                    }
                }
            }

            let cIdx = typeof window.currentEliteBossIndex !== 'undefined' ? window.currentEliteBossIndex : (typeof currentEliteBossIndex !== 'undefined' ? currentEliteBossIndex : 0);
            let bosses = typeof window.eliteUndead !== 'undefined' ? window.eliteUndead : (typeof eliteUndead !== 'undefined' ? eliteUndead : null);
            
            if (window.battleState.enemyType === 'elite' && bosses && cIdx < bosses.length) {
                let boss = bosses[cIdx];
                if (boss.id === 'boss_healer' && window.battleState.enemyHp < window.battleState.enemyMaxHp) {
                    let healAmount = Math.floor(window.battleState.enemyMaxHp * 0.05);
                    window.battleState.enemyHp = Math.min(window.battleState.enemyMaxHp, window.battleState.enemyHp + healAmount);
                    if (typeof window.logBattle === 'function') window.logBattle(`Искаженная магия жизни сращивает разорванные ткани! Мертвец-Целитель восстанавливает <b style="color:#00aa00;">${healAmount}</b> здоровья.`, '#00ff00');
                }
                
                if (boss.id === 'necromage' || boss.id === 'boss_necromancer') {
                    let necroAction = Math.floor(Math.random() * 5);
                    if (necroAction === 0 && window.battleState.enemyHp < window.battleState.enemyMaxHp) {
                        let healAmount = Math.floor(window.battleState.enemyMaxHp * 0.05);
                        window.battleState.enemyHp = Math.min(window.battleState.enemyMaxHp, window.battleState.enemyHp + healAmount);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Ритуал Крови:</b> Некромант поглощает жизненную силу земли, восстанавливая <b style="color:#00aa00;">${healAmount}</b> ХП!`, '#00ff00');
                    } else if (necroAction === 1) {
                        baseDamage = Math.floor(baseDamage * 1.5);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Пламя Аннигиляции:</b> Некромант обрушивает на вас нечестивый огонь!`, '#ff6600');
                    } else if (necroAction === 2) {
                        if (window.battleState.wineManaTurns > 0) {
                            if (typeof window.logBattle === 'function') window.logBattle(`Вейсмарское держит ману на пике — Иссушение сорвалось!`, '#ffb84d');
                        } else {
                            let drainAmt = 30;
                            if (window.playerEquipped && window.playerEquipped.amulet === 'seal_architect') drainAmt = Math.floor(drainAmt * 0.9);
                            window.battleState.mana = Math.max(0, window.battleState.mana - drainAmt);
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>Иссушение:</b> Темная магия выжигает вашу волю! Вы теряете ${drainAmt}% маны.`, '#cc00cc');
                        }
                    } else if (necroAction === 3) {
                        window.battleState.shieldArmorBonus = 0; 
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Гниение металла:</b> Некромант растворяет ваш магический барьер!`, '#a6a6a6');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`Некромант плетет темное заклятье!`);
                    }
                }
            }

            // ====== УНИКАЛЬНЫЙ ПАТТЕРН: ЗВЕРИ (beast) ======
            if (window.battleState.enemyType === 'beast' && !(window.battleState.enemySilencedTurns > 0)) {
                let bs = window.battleState;
                let bId = bs.beastId || 'boar';
                let turn = bs.attackCount;

                // 1. Пассивки в начале хода
                if (bId === 'fox') {
                    // пассивный реген 3% HP
                    let maxHp = bs.enemyMaxHp, hp = bs.enemyHp;
                    if (hp < maxHp) {
                        let heal = Math.max(1, Math.floor(maxHp * 0.03));
                        bs.enemyHp = Math.min(maxHp, hp + heal);
                    }
                    // 30% шанс увернуться (маркируем dodge — обрабатывается перед player-атакой нет,
                    // но мы реализуем как "уменьшенный входящий урон в следующий ход")
                    if (Math.random() < 0.30 && !bs.beastDodgeNext) {
                        bs.beastDodgeNext = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Хитрый лис</b> притаился — следующий ваш удар он заметно ослабит!`, '#ff7700');
                    }
                }

                if (bId === 'bear' && !bs.beastEnraged && bs.enemyHp < Math.floor(bs.enemyMaxHp * 0.40)) {
                    bs.beastEnraged = true;
                    bs.enemyDmg = Math.floor(bs.enemyBaseDmg * 2.0);
                    baseDamage = bs.enemyDmg;
                    clearInterval(bs.enemyAttackTimerRef);
                    bs.enemyAttackTimerRef = setInterval(attackFunc, 3500);
                    if (typeof window.combatIntervals !== 'undefined') window.combatIntervals.push(bs.enemyAttackTimerRef);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>ЯРОСТЬ МЕДВЕДЯ!</b> Боль ранит его — урон × 2, атаки каждые 3.5 сек!`, '#8b4513');
                }

                // 2. Активные способности по расписанию / случайно
                if (bId === 'boar') {
                    // каждый 3-й удар — таран 250%
                    if ((turn + 1) % 3 === 0) {
                        baseDamage = Math.floor(baseDamage * 2.5);
                        bs.nextHitIsCrit = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ТАРАН!</b> Кабан разгоняется и бьёт всей массой!`, '#d4af37');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Копытом!</b> Простой, но болезненный удар.`);
                    }
                }
                else if (bId === 'wolf') {
                    // после каждой атаки крит-шанс/крит-множитель растёт
                    bs.beastCritStack = (bs.beastCritStack || 0) + 1;
                    let critChance = Math.min(0.75, 0.10 + bs.beastCritStack * 0.08);
                    if (Math.random() < critChance) {
                        let mult = 1.5 + bs.beastCritStack * 0.15;
                        baseDamage = Math.floor(baseDamage * mult);
                        bs.nextHitIsCrit = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Волчий укус!</b> Критический удар (накоп: ${bs.beastCritStack})!`, '#aa0000');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Зубастый рывок.</b> Волк впивается клыками.`);
                    }
                }
                else if (bId === 'fox') {
                    if (Math.random() < 0.25) {
                        bs.playerBurnTurns = 3; // не burn, а bleed: reuse для разнообразия
                        baseDamage = Math.floor(baseDamage * 0.7);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Осколки когтей!</b> Лёгкий удар, но рана кровоточит.`, '#ff7700');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Точный укус.</b> Лис не даёт промаха.`);
                    }
                }
                else if (bId === 'eagle') {
                    // каждый 4-й удар — divebomb × 3
                    if ((turn + 1) % 4 === 0) {
                        baseDamage = Math.floor(baseDamage * 3.0);
                        bs.nextHitIsCrit = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ПИКИРОВАНИЕ!!!</b> Орёл бьёт с высоты, игнорируя броню!`, '#0088ff');
                    } else {
                        if (Math.random() < 0.25) {
                            bs.beastBleedTurns = 2;
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>Когти!</b> Рваная рана кровоточит 2 хода.`);
                        } else {
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>Мах крыльев.</b> Быстрый, колющий удар.`);
                        }
                    }
                }
                else if (bId === 'bear') {
                    if (bs.beastEnraged) {
                        baseDamage = Math.floor(bs.enemyBaseDmg * 2.0);
                        if ((turn + 1) % 2 === 0) {
                            baseDamage = Math.floor(baseDamage * 1.4);
                            bs.nextHitIsCrit = true;
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>ЯРОСТНЫЙ УДАР ЛАПОЙ!</b> Кости трещат!`, '#8b4513');
                        } else {
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>Бешенство.</b> Непрекращающийся натиск!`, '#8b4513');
                        }
                    } else {
                        if ((turn + 1) % 3 === 0) {
                            bs.beastBleedTurns = 3;
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>Укус!</b> Вы истекаете кровью (3 хода).`, '#8b4513');
                        } else {
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>Лапа сверху.</b> Мощный, прямолинейный удар.`);
                        }
                    }
                }
                else if (bId === 'spider') {
                    if ((turn + 1) % 2 === 0) {
                        bs.beastVenomTurns = 3;
                        baseDamage = Math.floor(baseDamage * 0.7);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ЯДОВИТЫЙ УКОЛ!</b> Яд тикает ещё 3 хода подряд!`, '#6a0dad');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Паутина.</b> Лёгкий удар, но ты скован.`);
                    }
                }

                // 3. DoT-тики: кровотечение и яд — перед уроном
                if (bs.beastBleedTurns > 0) {
                    bs.beastBleedTurns--;
                    let bleedDmg = Math.max(3, Math.floor(bs.playerMaxHp * 0.04));
                    bs.playerHp -= bleedDmg;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Кровотечение:</b> −${bleedDmg} ХП (осталось ${bs.beastBleedTurns})`, '#aa0000');
                }
                if (bs.beastVenomTurns > 0) {
                    bs.beastVenomTurns--;
                    let venomDmg = Math.max(5, Math.floor(bs.enemyBaseDmg * 0.55));
                    bs.playerHp -= venomDmg;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>ЯД:</b> −${venomDmg} ХП (осталось ${bs.beastVenomTurns})`, '#6a0dad');
                }
            }

            // ====== УНИКАЛЬНЫЙ ПАТТЕРН: БОЕЦ СТОЛИЧНОЙ ИНКВИЗИЦИИ (inq_soldier) ======
            // Ротация: обычная атака → Выжигание души (слабый удар, пробивает маг.
            // резист) → Луч Гвендины (базовый урон + урон, пропорциональный
            // пробитому резисту). Стаки выжигания не спадают до конца боя.
            // Печать молчания: особая ротация недоступна — только обычные удары.
            if ((window.battleState.enemyType === 'inq_soldier' || window.battleState.enemyType === 'cassian_gray') && !(window.battleState.enemySilencedTurns > 0)) {
                let bs = window.battleState;
                let iqTurn = bs.attackCount % 3;
                if (iqTurn === 1) {
                    baseDamage = Math.floor(baseDamage * 0.6);
                    bs.gwendinaBurnStacks = Math.min(3, (bs.gwendinaBurnStacks || 0) + 1);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>ВЫЖИГАНИЕ ДУШИ!</b> Молитва Гвендины разъедает вашу защиту от магии (${bs.gwendinaBurnStacks}/3).`, '#ff66cc');
                } else if (iqTurn === 2) {
                    let stacks = bs.gwendinaBurnStacks || 0;
                    baseDamage = baseDamage + Math.floor(bs.enemyBaseDmg * 0.5 * stacks);
                    if (stacks >= 2) bs.nextHitIsCrit = true;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>ЛУЧ ГВЕНДИНЫ!</b> Столп света обрушивается на вас${stacks > 0 ? ' — сожжённая защита усиливает боль!' : ''}`, '#ffd700');
                } else {
                    if (typeof window.logBattle === 'function') window.logBattle(`Боец инквизиции бьёт дубиной.`);
                }
            }

            // ====== БАЛ: модификаторы хода Кассиана Грея и защиты Барто ======
            if (window.battleState.enemyType === 'cassian_gray') {
                // Божественное прикосновение: мана Кассиана горит 2 хода —
                // боль за каждую сгоревшую единицу и ослабшие удары.
                if ((window.battleState.grayManaBurnTurns || 0) > 0) {
                    let burnDmg = Math.floor(window.battleState.enemyMaxHp * 0.05);
                    window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - burnDmg);
                    baseDamage = Math.floor(baseDamage * 0.75);
                    window.battleState.grayManaBurnTurns--;
                    if (typeof window.logBattle === 'function') window.logBattle(`Божественное прикосновение сжигает силы Кассиана — <b style="color:#ffd700;">${burnDmg}</b> урона, его удары слабеют!`, '#ffd700');
                }
                // Копьё света: светлые раны кровоточат — 4% от изначального
                // урона за стак, до 3 стаков, 3 хода.
                if ((window.battleState.bartoSpearTurns || 0) > 0) {
                    let pierce = Math.floor((window.battleState.bartoSpearDmg || 0) * 0.04 * (window.battleState.bartoSpearStacks || 1));
                    if (pierce > 0) {
                        window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - pierce);
                        if (typeof window.logBattle === 'function') window.logBattle(`Светлое копьё продолжает пронзать Кассиана — <b style="color:#00ffcc;">${pierce}</b> урона.`, '#00ffcc');
                    }
                    window.battleState.bartoSpearTurns--;
                }
                // Лечение чистой веры: вера щитует Барто (−15% к урону, 1 ход).
                if ((window.battleState.playerFaithShieldTurns || 0) > 0) {
                    baseDamage = Math.floor(baseDamage * 0.85);
                    window.battleState.playerFaithShieldTurns--;
                    if (typeof window.logBattle === 'function') window.logBattle(`Вера щитует Барто: удар ослаблен.`, '#ccffcc');
                }
            }

            // ====== УНИКАЛЬНЫЙ ПАТТЕРН: ОСКОЛКИ ДУШ (shard) — гейтится Печатью молчания ======
            if (window.battleState.enemyType === 'shard' && !(window.battleState.enemySilencedTurns > 0)) {
                let bs = window.battleState;
                let shA = bs.shardAbility || 'pulse';
                let turn = bs.attackCount;

                if (shA === 'pulse') {
                    // каждый ход накапливает панцирь +10% от maxHP; раз в 3 хода — взрыв всех стаков
                    bs.shardPulseStacks = (bs.shardPulseStacks || 0) + 1;
                    let stacks = bs.shardPulseStacks;
                    let shieldAmt = Math.floor(bs.enemyMaxHp * 0.08);
                    bs.enemyHp = Math.min(bs.enemyMaxHp + Math.floor(bs.enemyMaxHp * 0.24), bs.enemyHp + shieldAmt);
                    if (stacks >= 3) {
                        // взрыв: урон = (shieldAmt * stacks) + множитель к baseDamage
                        let burst = Math.floor(shieldAmt * stacks * 1.6);
                        baseDamage = Math.max(baseDamage, 0) + burst;
                        bs.nextHitIsCrit = true;
                        bs.shardPulseStacks = 0;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ВЗРЫВ ПУЛЬСАЦИИ!</b> Осколок сбрасывает весь панцирь в вас! +${burst} урона`, '#66e0ff');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Пульсация ${stacks}/3.</b> Осколок наращивает панцирь (+${shieldAmt} условного щита).`);
                    }
                }
                else if (shA === 'drain') {
                    // каждый удар крадёт здоровье: 120% baseDamage к игроку, +50% этого же к осколку
                    let drainFrom = Math.floor(baseDamage * 1.2);
                    baseDamage = drainFrom;
                    let heal = Math.floor(drainFrom * 0.55);
                    if (bs.enemyHp < bs.enemyMaxHp) bs.enemyHp = Math.min(bs.enemyMaxHp, bs.enemyHp + heal);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>КРАЖА ЖИЗНИ!</b> −${drainFrom} вам — +${heal} ему!`, '#00ff88');
                }
                else if (shA === 'frenzy') {
                    // к концу боя становится опаснее: каждый ход shardFrenzyMult += 0.08
                    bs.shardFrenzyMult = Math.min(3.0, (bs.shardFrenzyMult || 1.0) + 0.08);
                    baseDamage = Math.floor(baseDamage * bs.shardFrenzyMult);
                    if (bs.shardFrenzyMult >= 2.2) {
                        bs.nextHitIsCrit = true;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>НЕИСТОВСТВО!</b> Множитель: ×${bs.shardFrenzyMult.toFixed(2)}. Убейте его быстрее!`, '#ff66cc');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Нагревание:</b> урон ×${bs.shardFrenzyMult.toFixed(2)}. Каждый ход страшнее.`, '#ff66cc');
                    }
                }
                else if (shA === 'paralyze') {
                    // 2 хода заряда, на 3-й — оглушение + 200% урон
                    bs.shardChargeTurn = (bs.shardChargeTurn || 0) + 1;
                    let charge = bs.shardChargeTurn;
                    if (charge === 1) {
                        baseDamage = Math.floor(baseDamage * 0.5);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Замок 1/2:</b> осколок затаивается и сбрасывает заряд. Удар слабый.`, '#ffaa00');
                    } else if (charge === 2) {
                        baseDamage = 0;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Замок 2/2 — ЗАМИРАНИЕ!</b> Вы чувствуете — следующий ход он оглушит!`, '#ffaa00');
                    } else {
                        // charge === 3
                        baseDamage = Math.floor(bs.enemyBaseDmg * 2.1);
                        bs.nextHitIsCrit = true;
                        bs.playerParalyzed = true;
                        bs.paralyzeRequiresMana = true;
                        bs.shardChargeTurn = 0;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ОГЛУШЕНИЕ ТЮРЬМОЙ!</b> × 2.1 урона — и вы парализованы!`, '#ffaa00');
                    }
                }
            }

            // ====== УНИКАЛЬНЫЙ ПАТТЕРН: ГЛОУК (glouk) — босс первого акта гл. 3 ======
            // Тварь из Мглистой Пустыни, засела в цистернах Нижнего Ирисмунда.
            // Пассировка жизни (пассивка, всегда): макс. HP Избавителя −25,
            // макс. HP чудовища +25 — бой-гонка: чем дольше тянешь, тем толще враг
            // и тоньше ты. «Высасывание» (attackCount % 4 === 1): укорачивает полосу
            // маны — предел battleState.manaCap −20 (регенерация и ширина полосы
            // клампятся по manaCap). «Обжорство» (attackCount % 3 === 0, кулдаун
            // 3–5 тиков, но не чаще раза в 3 тика): запечатывает случайную руну на
            // 3 хода (lockedSpellId/lockedSpellTurns) — каст отказывает
            // (combat_calc), руна рисуется с красным замком (combat_ui).
            // Печать молчания глушит всё особое, как у остальных врагов.
            if (window.battleState.enemyType === 'glouk' && !(window.battleState.enemySilencedTurns > 0)) {
                let bs = window.battleState;
                // 1. Тики печатей Обжорства (снимаются по атакам врага)
                if ((bs.lockedSpellTurns || 0) > 0) {
                    bs.lockedSpellTurns--;
                    if (bs.lockedSpellTurns <= 0) {
                        bs.lockedSpellId = '';
                        if (typeof window.logBattle === 'function') window.logBattle(`Печать Обжорства спала — руны снова в деле.`, '#9acd32');
                    }
                }
                if ((bs.gluttonyCooldown || 0) > 0) bs.gluttonyCooldown--;
                // 2. Пассивка: перекачка жизни (вместе с базовой атакой)
                bs.playerMaxHp = Math.max(1, (Number(bs.playerMaxHp) || 1) - 25);
                bs.playerHp = Math.min(bs.playerHp, bs.playerMaxHp);
                bs.enemyMaxHp = (Number(bs.enemyMaxHp) || 1) + 25;
                bs.enemyHp += 25;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Глоук всасывает жизнь!</b> Ваш предел: −25 макс. ХП, чудовище налилось +25.`, '#9acd32');
                // 3. «Высасывание»: полоска маны укорачивается на глазах.
                // 13.12: урезание ВРЕМЕННОЕ (через 3 хода +20 возвращается), а
                // активный щит Защитника полностью поглощает высасывание.
                if ((bs.manaDrainRecover || 0) > 0) {
                    bs.manaDrainRecover--;
                    if (bs.manaDrainRecover === 0) {
                        bs.manaCap = Math.min(100, ((typeof bs.manaCap === 'number' && bs.manaCap > 0) ? bs.manaCap : 100) + 20);
                        if (typeof window.logBattle === 'function') window.logBattle(`Хватка слабеет — предел полосы маны: <b>${bs.manaCap}%</b>.`, '#66ccff');
                    }
                }
                if (bs.attackCount % 4 === 1) {
                    if (Date.now() < (bs.shieldEndTime || 0)) {
                        if (typeof window.logBattle === 'function') window.logBattle(`Щит поглотил высасывание магии!`, '#00b3ff');
                    } else {
                        let capBefore = (typeof bs.manaCap === 'number' && bs.manaCap > 0) ? bs.manaCap : 100;
                        bs.manaCap = Math.max(20, capBefore - 20);
                        bs.mana = Math.min(Number(bs.mana) || 0, bs.manaCap);
                        bs.manaDrainRecover = 3;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ВЫСАСЫВАНИЕ!</b> Глоук оттягивает магию — предел полосы маны: <b>${bs.manaCap}%</b>.`, '#cc66ff');
                    }
                }
                // 4. «Обжорство»: запечатать случайную руну (не чаще раза в 3 тика,
                // кулдаун 3–5 тиков — может выпасть и реже)
                if (bs.attackCount % 3 === 0 && bs.attackCount > 0 && (bs.gluttonyCooldown || 0) <= 0) {
                    let pool = (Array.isArray(window.equippedSpells) ? window.equippedSpells : [])
                        .filter(s => s && s !== 'dev_kill' && s !== 'mana_pool' && s !== 'magic_resist');
                    if (pool.length > 0) {
                        let lockedId = pool[Math.floor(Math.random() * pool.length)];
                        bs.lockedSpellId = lockedId;
                        bs.lockedSpellTurns = 3;
                        bs.gluttonyCooldown = 3 + Math.floor(Math.random() * 3);
                        let spObj = (typeof window.getSpellObjectById === 'function') ? window.getSpellObjectById(lockedId) : null;
                        let lockedName = (spObj && spObj.name) || lockedId;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ОБЖОРСТВО!</b> Глотка чудовища запечатывает руну «${lockedName}» на 3 хода!`, '#ff8800');
                    }
                }
            }

            // ====== УНИКАЛЬНЫЙ ПАТТЕРН: ДУХ-ХРАНИТЕЛЬ БИБЛИОТЕКИ (квест Лины
            // «Свечные ножи», story_lina_knives.js). База — механика духов
            // Мидлока (мана-щит/взрыв/манаберн работают как у 'spirit'), плюс:
            // «Мстительное пожирание» (ходит вполсилы, впитывает половину урона
            // игрока — hook в castSpell — и на следующий ход возвращает запас
            // ЧИСТОЙ контратакой: ни броня, ни резист не помогают) и «Щит
            // страха» (2 хода гасит половину урона и копит ШКАЛУ СТРАХА). ===
            if (window.battleState.libraryGuardian && window.battleState.enemyType === 'spirit' && !(window.battleState.enemySilencedTurns > 0)) {
                let bs = window.battleState;
                // 1. Тик Щита страха
                if ((bs.guardFearShieldTurns || 0) > 0) bs.guardFearShieldTurns--;
                // 2. Ротация: базовый → активация Пожирания → ЧИСТАЯ контратака → базовый → Щит страха...
                let gTurn = bs.attackCount % 4;
                if (gTurn === 2 && (Number(bs.guardAbsorbed) || 0) > 0) {
                    // Контратака чистым уроном — напрямую, вне пайплайна: ни броня, ни резист
                    let pure = Math.max(1, Math.floor(Number(bs.guardAbsorbed)));
                    bs.guardAbsorbed = 0;
                    bs.guardAbsorbActive = false;
                    bs.playerHp = Math.max(0, bs.playerHp - pure);
                    bs.attackCount++;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>МЕСТИТЕЛЬНОЕ ПОЖИРАНИЕ!</b> Дух изрыгает впитанную магию: <b style="color:#ff4d4d;">${pure}</b> ЧИСТОГО урона — ни броня, ни сопротивление не помогли!`, '#ff4d4d');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                    return;
                }
                if (gTurn === 1) {
                    bs.guardAbsorbActive = true;
                    bs.guardAbsorbed = 0;
                    baseDamage = Math.floor(baseDamage * 0.5);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>МСТИТЕЛЬНОЕ ПОЖИРАНИЕ!</b> Дух раскрывает ладони: половина вашей магии стечёт в него — и вернётся болью!`, '#cc88ff');
                } else if (gTurn === 3) {
                    bs.guardFearShieldTurns = 2;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>ЩИТ СТРАХА!</b> Дух окутался пеленой: удары по нему слабее, а ваш страх растёт!`, '#9932cc');
                }
            }

            // ====== КВЕСТ ДУРРИАНА: ДЖАВЕЛИНС КОУТ — ротация (story_durrian_armor.js).
            // Базовый удар → «Прозрение» (чтение атак — уклонения в story-обёртке
            // castSpell, живёт 2 боевых каста игрока, лечение/баффы не тратят) →
            // «Ужас перед светом» (сжигающий урон ×1,7 + Шкала ужаса +25,
            // fear_amulet режет прирост на 30%; 100% ужаса = смерть). ===
            if (window.battleState.enemyType === 'spencer_javelins' && !(window.battleState.enemySilencedTurns > 0)) {
                let bs = window.battleState;
                let jTurn = bs.attackCount % 3;
                if (jTurn === 1) {
                    bs.javForesight = 2;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>ПРОЗРЕНИЕ!</b> На Джавелинса накатывает прозрение — он читает ваши движения. Но пороть и атаковать всё равно стоит!`, '#88ccee');
                } else if (jTurn === 2) {
                    let fearGain = 25;
                    let pEqJ = (typeof playerEquipped !== 'undefined') ? playerEquipped : (typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : null);
                    if (pEqJ && pEqJ.amulet === 'fear_amulet') fearGain *= 0.7;
                    if (pEqJ && pEqJ.amulet === 'seal_architect') fearGain *= 0.9;
                    bs.playerFear = Math.min(100, (bs.playerFear || 0) + fearGain);
                    baseDamage = Math.floor(baseDamage * 1.7);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>УЖАС ПЕРЕД СВЕТОМ!</b> Джавелинс обращает свет в жгучую боль (Ужас: ${Math.floor(bs.playerFear)}%).`, '#ff4d4d');
                    if (bs.playerFear >= 100) {
                        bs.playerHp = 0;
                        if (typeof window.logBattle === 'function') window.logBattle(`УЖАС ПОГЛОТИЛ ВАС! Сердце остановилось.`, '#ff0000');
                    }
                } else {
                    if (typeof window.logBattle === 'function') window.logBattle(`Джавелинс бьёт отработанным движением убийцы.`);
                }
            }

            // ====== АКТ 2/3: ТРИ ГАЛДИКА (канон 06.10; «бог любит троицу») ======

            // --- МАРМАС (galdik_fake): маска «брата Галдика», третий свечной нож. ---
            if (window.battleState.enemyType === 'galdik_fake' && !(window.battleState.enemySilencedTurns > 0)) {
                let bsM = window.battleState;
                // Канон 09.10 (уточнение): у всех, кто собрал ≥4 осколка, был
                // бой с ребёнком — он провоцирует безумие. Игра маски
                // прерывается: сам Галдик врывается и убивает Мармаса → ливень
                // → бой с безумцем.
                // КАНОН 11.10: на пороге потайной комнаты церкви (ветка разгадки,
                // act3MarmasChurchCtx) прерывания НЕТ — бой идёт до конца, Мармас
                // уходит живым. Гейт ниже отключает madness для ctx-боя.
                if (!window.act3MarmasChurchCtx && !bsM.marmasInterrupted && bsM.attackCount >= 3) {
                    bsM.marmasInterrupted = true;
                    if (typeof window.galdikMadnessInterrupt === 'function') window.galdikMadnessInterrupt();
                    return;
                }
                if ((bsM.marmasHealBlock || 0) > 0) bsM.marmasHealBlock--;
                // Фаза 2 «Роль выучена»: литургия брошена — ножевой темп.
                if (!bsM.marmasEnraged && bsM.enemyHp <= bsM.enemyMaxHp * 0.2) {
                    bsM.marmasEnraged = true;
                    clearInterval(bsM.enemyAttackTimerRef);
                    bsM.enemyAttackTimerRef = setInterval(attackFunc, 2200);
                    if (typeof window.combatIntervals !== 'undefined') window.combatIntervals.push(bsM.enemyAttackTimerRef);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Роль выучена.</b> Маска больше не нужна — он дерётся так, как дерётся сам: быстро и по-ножевому!`, '#ff9c6b');
                }
                if (bsM.marmasEnraged) baseDamage = Math.floor(baseDamage * 1.2);
                // «Поклон этикету»: 1 раз при HP игрока <25% — свято исполняет
                // милосердие «Галдика», растягивая бой ради наблюдения.
                if (!bsM.marmasEnraged && !bsM.marmasMercyUsed && bsM.playerHp > 0 && bsM.playerHp < (bsM.playerMaxHp || 500) * 0.25) {
                    bsM.marmasMercyUsed = true;
                    bsM.attackCount++;
                    let mercy = Math.floor((bsM.playerMaxHp || 500) * 0.15);
                    bsM.playerHp = Math.min(bsM.playerMaxHp || 500, bsM.playerHp + mercy);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>«Поклон этикету»!</b> «Галдик» останавливает удар и исцеляет вас на ${mercy}: «Нельзя портить поединок грязью». Милосердие исполнено безупречно... слишком безупречно.`, '#ffd700');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    return;
                }
                if (!bsM.marmasEnraged) {
                    // Карман крита: «Кольцо по памяти» сделало следующий удар
                    // почти-критом — урезанный множитель (общий крит не трогаем).
                    if (bsM.marmasCritPending) {
                        bsM.marmasCritPending = false;
                        baseDamage = Math.floor(baseDamage * 1.5);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Карающий удар!</b> Свет проходит сквозь обугленную защиту... но подделка есть подделка: множитель не тот.`, '#ff8844');
                    }
                    let mTurn = bsM.attackCount % 3;
                    if (mTurn === 2 && !bsM.marmasRingUsed) {
                        bsM.marmasRingUsed = true;
                        bsM.marmasCritPending = true;
                        bsM.attackCount++;
                        // Реканон 06.10: Кольцо бьёт по СОПРОТИВЛЕНИЮ СВЕТУ.
                        bsM.lightShred = (bsM.lightShred || 0) + 0.2;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>«Кольцо приговора»!</b> Свет сдирает тридцать пунктов сопротивления... Стоп. Настоящее Кольцо сдирает ШЕСТЬДЕСЯТ — и бьёт иначе.`, '#ffaa44');
                        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                        return;
                    }
                    if (mTurn === 1) {
                        // «Зеркало служения»: ответ на последний каст игрока.
                        let lastS = bsM.lastPlayerSpell || '';
                        if (lastS === 'heal' || lastS === 'inq_litany_heal') {
                            bsM.marmasHealBlock = 2;
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>«Зеркало служения»!</b> Он запомнил ваше лечение — «Разоблачение плоти»: 2 хода лечение не действует!`, '#88ccee');
                        } else if (lastS === 'firestorm' || lastS === 'Испепеление' || lastS === 'spell_firestorm') {
                            baseDamage = Math.floor(baseDamage * 1.3);
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>«Зеркало служения»!</b> Он запомнил ваш огонь — и отвечает жарой.`, '#88ccee');
                        } else if (lastS) {
                            baseDamage = Math.floor(baseDamage * 1.15);
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>«Зеркало служения»!</b> Ваш приём, повторённый чужими руками, — и больнее, чем ваш.`, '#88ccee');
                        }
                    }
                }
            }

            // --- ГАЛДИК-РЕБЁНОК (galdik_child): талант без формы ---
            if (window.battleState.enemyType === 'galdik_child' && !(window.battleState.enemySilencedTurns > 0)) {
                let bsC = window.battleState;
                // «Испытание страхом»: паника сильнее злости (50%/25% → +15%/ярус).
                if (bsC.childPanicTiers < 1 && bsC.enemyHp <= bsC.enemyMaxHp * 0.5) {
                    bsC.childPanicTiers = 1;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>«Я не хотел...»</b> Мальчик плачет — и его свет становится только страшнее (+15%).`, '#ffd700');
                }
                if (bsC.childPanicTiers < 2 && bsC.enemyHp <= bsC.enemyMaxHp * 0.25) {
                    bsC.childPanicTiers = 2;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>«ПОЧЕМУ МНЕ БОЛЬНО?!»</b> Крик бьёт по недостроенным стенам. Свет теряет последнюю форму (+30%).`, '#ffcc00');
                }
                // «Свет без формы»: каждая 4-я атака — вспышка без замысла,
                // рассеивает концентрацию (−25% текущей маны).
                if (bsC.attackCount > 0 && bsC.attackCount % 4 === 3) {
                    bsC.mana = Math.floor((bsC.mana || 0) * 0.75);
                    bsC.attackCount++;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Свет без формы!</b> Вспышка не по замыслу, а по страху — сосредоточение рассеивается (−25% маны).`, '#fff6cc');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                    return;
                }
                // «Первый луч»: иногда мальчик вздрагивает — луч гаснет (0).
                if (Math.random() < 0.15) {
                    bsC.attackCount++;
                    if (typeof window.logBattle === 'function') window.logBattle(` Мальчик вздрагивает — луч гаснет, не родившись.`, '#cccccc');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                    return;
                }
                // Дикая дисперсия «Первого луча»: 0,4×–2,2× × паника.
                let panicMult = 1 + 0.15 * (bsC.childPanicTiers || 0);
                baseDamage = Math.max(1, Math.floor(baseDamage * (0.4 + Math.random() * 1.8) * panicMult));
            }

            // --- НАСТОЯЩИЙ ГАЛДИК (galdik_true): сумма арки ---
            if (window.battleState.enemyType === 'galdik_true' && !(window.battleState.enemySilencedTurns > 0)) {
                let bsT = window.battleState;
                // «Во имя Галмонда» (30%): клятва + детская дисперсия.
                if (!bsT.trueGalmond && bsT.enemyHp <= bsT.trueMaxHp * 0.3) {
                    bsT.trueGalmond = true;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>«ВО ИМЯ ГАЛМОНДА. ВО ИМЯ ГВЕНДИНЫ!»</b> Сквозь взрослого проступает плачущий ребёнок из храма: удары теряют форму — и всякую пощаду.`, '#ffd700');
                }
                // «Блаженство»: Свет питает его (+2% max HP за ход, с улыбкой).
                if (bsT.enemyHp < bsT.trueMaxHp) {
                    bsT.enemyHp = Math.min(bsT.trueMaxHp, bsT.enemyHp + Math.floor(bsT.trueMaxHp * 0.02));
                }
                // «Уроки наблюдателя» (первое особое): контрит доклад Мармаса.
                if (!bsT.trueLessonClick && bsT.attackCount > 0) {
                    bsT.trueLessonClick = true;
                    let rep = window.marmasReportSpell || '';
                    if (rep === 'heal' || rep === 'inq_litany_heal') {
                        bsT.trueHealBlock = 3;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>«Уроки наблюдателя»!</b> «Мне доложили о ваших приёмах». Он знает про ваше лечение: 3 хода лечение не действует!`, '#88ccee');
                    } else if (rep) {
                        baseDamage = Math.floor(baseDamage * 1.35);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>«Уроки наблюдателя»!</b> «Мне доложили о ваших приёмах». Он встречает ваш любимый удар контрмерой — и бьёт больнее.`, '#88ccee');
                    }
                }
                // «Собор без крыши»: столп опускается делениями (+10% урона каждое).
                if (bsT.attackCount > 0 && bsT.attackCount % 3 === 2) {
                    bsT.truePillar = (bsT.truePillar || 0) + 1;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Столп Света опускается</b> — деление за делением. СВЕТ: ${Math.min(96, bsT.truePillar * 12)}%. Удары Галдика тяжелее.`, '#fff3b0');
                }
                let pillarMult = 1 + 0.1 * (bsT.truePillar || 0);
                // «Кольцо приговора» (настоящее): 1 раз — резист −60 п.п. +
                // ГАРАНТИРОВАННЫЙ КРИТ следующей атаки (сценарий «до 1 HP»
                // остался на балу; здесь — боевая механика).
                if (!bsT.trueRingUsed && ((bsT.truePillar || 0) >= 2 || bsT.enemyHp <= bsT.trueMaxHp * 0.6)) {
                    bsT.trueRingUsed = true;
                    bsT.trueCritPending = true;
                    bsT.attackCount++;
                    // Реканон 06.10: Кольцо бьёт по СОПРОТИВЛЕНИЮ СВЕТУ (−60 п.п.).
                    bsT.lightShred = (bsT.lightShred || 0) + 0.35;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>КОЛЬЦО ПРИГОВОРА!</b> Шестьдесят пунктов вашего сопротивления уходят разом — и вы точно знаете, что будет дальше. Один ход. Ровно один.`, '#ff4444');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    return;
                }
                if (bsT.trueCritPending) {
                    bsT.trueCritPending = false;
                    let rollT = bsT.trueGalmond ? (0.4 + Math.random() * 1.8) : 1;
                    baseDamage = Math.max(1, Math.floor(baseDamage * 2 * pillarMult * rollT));
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>КАРАЮЩИЙ КРИТ!</b> Свет проходит сквозь обугленную защиту целиком!`, '#ff0000');
                } else if (bsT.trueGalmond) {
                    baseDamage = Math.max(1, Math.floor(baseDamage * pillarMult * (0.4 + Math.random() * 1.8)));
                } else {
                    baseDamage = Math.floor(baseDamage * pillarMult);
                }
            }

            // ====== АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО: ПАРА (galdik_pair) ======
            // Галдик бьёт чистым светом (полный урон). Копия Мармаса повторяет
            // удар, но расхождения: урон 70% + периодический урон (DoT) вместо
            // берста. Каждый 4-й ход — окно расхождения (2 хода, следующий удар
            // игрока +40%). Каждый 5-й — дуэтный синхронный удар ×1.5. Аура
            // света: каждые 3 хода −3% свет. резиста. На 50% — мерцание, на
            // 30% — фаза раскола: DoT 4 хода, дуэт каждые 4 хода.
            if (window.battleState.enemyType === 'galdik_pair') {
                let bsP = window.battleState;
                // Тик периодического урона Мармаса (DoT).
                if (bsP.pairDot && bsP.pairDot.turns > 0) {
                    bsP.playerHp -= bsP.pairDot.dmg;
                    bsP.pairDot.turns--;
                    if (typeof window.logBattle === 'function') window.logBattle(`Периодический урон второго: ${bsP.pairDot.dmg} (осталось ходов: ${bsP.pairDot.turns}).`, '#ff9c6b');
                    if (bsP.playerHp <= 0) {
                        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                        if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                        return;
                    }
                }
                bsP.pairTurn = (bsP.pairTurn || 0) + 1;
                bsP.pairWho = (bsP.pairTurn % 2 === 1) ? 'galdik' : 'marmas';
                // Мерцание копии на 50% шкалы.
                if (!bsP.pairHalfShown && bsP.enemyHp <= (bsP.pairMaxHp || 9900) * 0.5) {
                    bsP.pairHalfShown = true;
                    if (typeof window.logBattle === 'function') window.logBattle('На мгновение лицо второго меняется — на чужое. Копия дрожит.', '#b366ff');
                }
                // Фаза раскола на 30% шкалы: копия начинает действовать сама.
                if (!bsP.pairBreakPhase && bsP.enemyHp <= (bsP.pairMaxHp || 9900) * 0.3) {
                    bsP.pairBreakPhase = true;
                    if (typeof window.logBattle === 'function') window.logBattle('<b>РАСКОЛ!</b> Копия дрожит и отделяется — начинает действовать сама. Дуэт учащается, периодический урон становится длиннее.', '#b366ff');
                }
                // Аура света: каждые 3 хода −3% свет. резиста (мягкий таймер).
                if (bsP.pairTurn % 3 === 0) {
                    bsP.lightShred = (bsP.lightShred || 0) + 0.03;
                    if (typeof window.logBattle === 'function') window.logBattle('Свет давит на вас — сопротивление проседает.', '#fff3b0');
                }
                // Окно расхождения: каждый 4-й ход копия отстаёт на 2 хода.
                // Индикатор рисует updateBattleUI (crit-warning в combat_ui.js).
                if (bsP.pairTurn % 4 === 0) {
                    bsP.pairVulnTurns = 2;
                    bsP.pairVulnerable = true;
                    if (typeof window.logBattle === 'function') window.logBattle('<b>РАСХОЖДЕНИЕ!</b> Копия отстаёт — следующие два удара войдут глубже (+40%).', '#ffb347');
                } else if (bsP.pairVulnTurns > 0) {
                    bsP.pairVulnTurns--;
                    if (bsP.pairVulnTurns <= 0) {
                        bsP.pairVulnerable = false;
                    }
                }
                if (bsP.pairWho === 'galdik') {
                    // Галдик: чистый свет, полный урон.
                    if (typeof window.logBattle === 'function') window.logBattle('Галдик бьёт — свет ложится ровно, без единой дрожи.', '#d4af37');
                } else {
                    // Мармас: 70% урона + периодический урон (вместо берста).
                    // В фазе раскола DoT длится 4 хода вместо 3.
                    baseDamage = Math.floor(baseDamage * 0.7);
                    let dotTurns = bsP.pairBreakPhase ? 4 : 3;
                    bsP.pairDot = { dmg: 25, turns: dotTurns };
                    if (typeof window.logBattle === 'function') window.logBattle(`Копия повторяет удар — но свет впивается и остаётся: периодический урон на ${dotTurns} хода.`, '#e8c860');
                }
                // Дуэтный синхронный удар: каждые 5 ходов, в фазе раскола — каждые 4.
                let duetEvery = bsP.pairBreakPhase ? 4 : 5;
                if (bsP.pairTurn % duetEvery === 0) {
                    baseDamage = Math.floor(baseDamage * 1.5);
                    if (typeof window.logBattle === 'function') window.logBattle('<b>ДУЭТ!</b> Оба бьют синхронно — удар усиливается.', '#fff3b0');
                }
            }

            // ====== АКТ 3, ФИНАЛ: ГАЛДИК В БЕЗУМИИ (galdik_madness) ======
            if (window.battleState.enemyType === 'galdik_madness') {
                let bsD = window.battleState;
                // Щит истёк по таймеру? БАГ (аудит 20.10): проверка была внутри
                // блока, который целиком выключается «Печатью молчания»
                // (enemySilencedTurns > 0) → в момент истечения щита при молчании
                // madnessShieldDeactivate не вызывался, __shieldHooked оставался
                // true, и щит больше не выдавался до конца боя. Проверку вынесли
                // из-под гейта молчания.
                if ((bsD.madnessShieldUntil || 0) > 0 && Date.now() > bsD.madnessShieldUntil) {
                    window.madnessShieldDeactivate(false);
                }
            }
            if (window.battleState.enemyType === 'galdik_madness' && !(window.battleState.enemySilencedTurns > 0)) {
                let bsD = window.battleState;
                // «Отложенная кара»: проверка окна (2 хода игрока).
                if (bsD.madnessKar) {
                    let dealt = bsD.madnessKar.startHp - bsD.enemyHp;
                    if (dealt >= bsD.madnessKar.need) {
                        bsD.madnessKar = null;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Кара отклонена!</b> Цифра побеждена — Галдик скрипит зубами.`, '#aaffaa');
                    } else {
                        bsD.madnessKar.turns--;
                        if (bsD.madnessKar.turns <= 0) {
                            let pay = Math.floor(bsD.madnessKar.need / 2);
                            bsD.playerHp -= pay;
                            bsD.madnessKar = null;
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>ОТЛОЖЕННАЯ КАРА!</b> Цифра не побеждена — половина кары (${pay}) обрушивается на вас!`, '#ff4444');
                        } else if (typeof window.logBattle === 'function') {
                            window.logBattle(`Кара висит: нанесите ещё ${Math.max(0, bsD.madnessKar.need - dealt)}! Осталось ходов: ${bsD.madnessKar.turns}.`, '#ffcc88');
                        }
                    }
                    let warnEl = document.getElementById('crit-warning');
                    if (warnEl) {
                        if (bsD.madnessKar) {
                            warnEl.style.display = 'block';
                            warnEl.innerHTML = `<b>ОТЛОЖЕННАЯ КАРА:</b> нанесите ${bsD.madnessKar.need} урона! Осталось ходов: ${bsD.madnessKar.turns}`;
                        } else {
                            warnEl.style.display = 'none';
                        }
                    }
                }
                // Фаза 2: Галдик выгорает изнутри (−3% max HP за свою атаку).
                if (bsD.madnessPhase2) {
                    bsD.enemyHp = Math.max(1, bsD.enemyHp - Math.floor(bsD.madMaxHp * 0.03));
                }
                // «Ожог безумия»: каждая атака греет шкалу; полная — вспышка
                // молнии и свет. резист −5% до конца боя.
                bsD.madnessBurn = (bsD.madnessBurn || 0) + 34;
                if (bsD.madnessBurn >= 100) {
                    bsD.madnessBurn = 0;
                    bsD.lightShred = (bsD.lightShred || 0) + 0.05;
                    try {
                        let tbL = document.getElementById('tab-battle');
                        if (tbL) { tbL.classList.remove('battle-lightning'); void tbL.offsetWidth; tbL.classList.add('battle-lightning'); setTimeout(() => tbL.classList.remove('battle-lightning'), 750); }
                    } catch (eL) { console.error(eL); }
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>МОЛНИЯ!</b> Небо раскалывается — вспышка выжигает частицу вашего сопротивления свету (−5% до конца боя).`, '#fff3b0');
                }
                if (bsD.madnessPhase2) {
                    // Фаза 2: «Луч последней дуэли» и «Месть Гвендины».
                    // Wind-up: сначала телеграф, удар разрешается на следующем ходу.
                    if (bsD.madnessBeamPending) {
                        bsD.madnessBeamPending = false;
                        bsD.madnessBeamHit = true;
                        baseDamage = Math.floor(baseDamage * 1.3);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ЛУЧ ПОСЛЕДНЕЙ ДУЭЛИ!</b> Столб света, приговорённый найти цель.`, '#fff3b0');
                    } else if (bsD.attackCount > 0 && bsD.attackCount % 6 === 5) {
                        bsD.attackCount++;
                        if (window.telegraphEnemyAction('<b>ЛУЧ ПОСЛЕДНЕЙ ДУЭЛИ</b> заряжается — следующий удар будет усилен на 30%!', () => { bsD.madnessBeamPending = true; })) {
                            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                            return;
                        }
                        bsD.madnessBeamHit = true;
                        baseDamage = Math.floor(baseDamage * 1.3);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ЛУЧ ПОСЛЕДНЕЙ ДУЭЛИ!</b> Столб света, приговорённый найти цель.`, '#fff3b0');
                    } else if (bsD.attackCount > 0 && bsD.attackCount % 6 === 3) {
                        // «Месть Гвендины»: 150 чистого — мимо брони и резистов.
                        bsD.attackCount++;
                        if (window.telegraphEnemyAction('<b>МЕСТЬ ГВЕНДИНЫ</b> собирается: чистый свет пробьёт броню и сопротивления!', () => {
                            bsD.playerHp -= 150;
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>МЕСТЬ ГВЕНДИНЫ!</b> Чистый свет не урон, а приговор: 150 мимо брони и сопротивлений!`, '#ffffff');
                            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                        })) {
                            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                            return;
                        }
                        bsD.playerHp -= 150;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>МЕСТЬ ГВЕНДИНЫ!</b> Чистый свет не урон, а приговор: 150 мимо брони и сопротивлений!`, '#ffffff');
                        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                        if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                        return;
                    }
                } else if (bsD.attackCount > 0 && bsD.attackCount % 4 === 3) {
                    // Фаза 1: каждый 4-й ход — особый (кара / щит по очереди).
                    bsD.madnessSpecialCount++;
                    bsD.attackCount++;
                    if (bsD.madnessSpecialCount % 2 === 1) {
                        let need = Math.floor(bsD.madMaxHp * 0.08);
                        bsD.madnessKar = { need: need, startHp: bsD.enemyHp, turns: 2 };
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>ОТЛОЖЕННАЯ КАРА!</b> Над вашей жизнью загорается цифра: ${need}. Не выбьете её за два хода — половина кары найдёт вас.`, '#ffcc88');
                    } else {
                        window.madnessShieldActivate();
                    }
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                    return;
                }
            }

            // ИСПРАВЛЕНО: раньше крит был фиксированным (9999) — гарантированная смерть
            // в начале игры и полностью бесполезный удар в конце. Теперь множитель.
            if (window.battleState.nextHitIsCrit) baseDamage = Math.floor(baseDamage * 2.0);
            
            if (window.battleState.mindControlActive) {
                // «Посох Третьего Порядка»: враг под контролем бьёт себя вполтора раза сильнее
                let selfDmgMc = (window.staffEnchant === 'order3') ? Math.floor(baseDamage * 1.5) : baseDamage;
                if (typeof window.logBattle === 'function') window.logBattle(`Враг в замешательстве бьет сам себя на <b style="color:#ff4d4d;">${selfDmgMc}</b>!${(window.staffEnchant === 'order3') ? ' <small>(Посох Третьего Порядка усиливает удар)</small>' : ''}`, '#ff4d4d');
                window.battleState.enemyHp -= selfDmgMc;
                // Фолиант Зеркала Разума: удар врага под контролем возвращает ману.
                if (typeof window.hasArenaTome === 'function' && window.hasArenaTome('tome_mind_mirror')) {
                    let mmCap = (typeof window.battleState.manaCap === 'number' && window.battleState.manaCap > 0) ? window.battleState.manaCap : 100;
                    let mmGain = Math.floor(mmCap * 0.15);
                    window.battleState.mana = Math.min(mmCap, (Number(window.battleState.mana) || 0) + mmGain);
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Зеркало Разума:</b> смятение врага возвращает <b>${mmGain}%</b> маны.`, '#a58cff');
                }
                window.battleState.mindControlActive = false;
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                return;
            }

            if (window.battleState.enemyBlindTurns > 0) { 
                window.battleState.enemyBlindTurns--; 
                if (typeof window.logBattle === 'function') window.logBattle(`Враг ослеплен и промахивается!`, '#ccc'); 
                return; 
            }

            let finalDamage = baseDamage;
            
            if (window.battleState.constantActive) {
                finalDamage = 1;
                window.battleState.constantActive = false;
                // «Посох Третьего Порядка»: Константа отвечает контратакой —
                // флаг потребляется после применения урона ниже.
                window.battleState.__constCounterPending = (window.staffEnchant === 'order3');
                if (typeof window.logBattle === 'function') window.logBattle(`Константа поглотила удар! Получено <b style="color:#ff4d4d;">1</b> урона.`, '#d4af37');
            } else {
                if (window.battleState.constantPartial) {
                    // 09.12: провалившаяся Константа не исчезает впустую — режет удар вдвое.
                    window.battleState.constantPartial = false;
                    finalDamage = Math.floor(finalDamage * 0.5);
                    if (typeof window.logBattle === 'function') window.logBattle(`Остатки Константы погасили половину удара.`, '#d4af37');
                }
                if (Date.now() < window.battleState.shieldEndTime) { 
                    if (window.battleState.shieldBlockReady) {
                        // 09.12: Защитник — первый удар под щитом гасится полностью,
                        // а враг спотыкается и теряет ход (контроль вместо отражения).
                        let blockedDmg = finalDamage;
                        window.battleState.shieldBlockReady = false;
                        finalDamage = 0;
                        window.battleState.enemyStunTurns = Math.max(window.battleState.enemyStunTurns || 0, 1);
                        if (typeof window.logBattle === 'function') window.logBattle(`Щит выдержал удар! Враг оглушён на ход.`, '#00b3ff');
                        // Фолиант Авангарда: 20% погашенного урона возвращается врагу.
                        if (typeof window.hasArenaTome === 'function' && window.hasArenaTome('tome_vanguard') && blockedDmg > 0) {
                            let vgRef = Math.max(1, Math.floor(blockedDmg * 0.2));
                            window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - vgRef);
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>Фолиант Авангарда:</b> щит отражает <b>${vgRef}</b> урона во врага.`, '#00b3ff');
                        }
                    } else {
                        finalDamage = Math.floor(finalDamage * 0.4); 
                        if (typeof window.logBattle === 'function') window.logBattle(`Барьер поглотил 60% урона!`, '#00b3ff'); 
                    }
                }
                
                if (window.battleState.spiritActive && !window.battleState.nextHitIsCrit) {
                     let absorbed = (typeof window.applySpiritAbsorb === 'function')
                        ? window.applySpiritAbsorb(finalDamage)
                        : Math.floor(finalDamage * window.battleState.spiritAbsorbPct); 
                     window.battleState.spiritAbsorbed += absorbed; 
                     finalDamage -= absorbed;
                     if (typeof window.logBattle === 'function') window.logBattle(`Дух берёт на себя ${absorbed} урона!`, '#88a3d6');
                }

                let armorData = typeof window.getTotalArmor === 'function' ? window.getTotalArmor() : { total: 0 };
                let ar = Number(armorData.total) || 0;

                // === Эликсир каменной кожи: +30% к броне, пока действует бафф ===
                if (window.battleState.playerStoneBuffTurns > 0) ar = Math.floor(ar * 1.3);

                // === Литания стойкости (инквизиция): +30% брони ===
                if (window.battleState.playerLitanyTurns > 0) ar = Math.floor(ar * ((window.playerEquipped && window.playerEquipped.body === 'chapel_kirtle') ? 1.43 : 1.3));

                // === SPECIALS: Анафема — «свет выжигает щит вместе с проклятием»: ===
                // когда бафф спадает, броня вдвое на 2 хода.
                if ((window.battleState.playerArmorHalfTurns || 0) > 0) ar = Math.floor(ar * 0.5);

                if (Date.now() < window.battleState.shieldEndTime) {
                    let sBonus = window.battleState.shieldArmorBonus || 0;
                    if (sBonus > 0) ar += Math.floor(ar * sBonus);
                }

                if (window.battleState.enemyType === 'arena' && window.battleState.botPierce > 0) {
                    let pierceDeduction = Math.floor(ar * (window.battleState.botPierce / 100));
                    ar -= pierceDeduction;
                    if (ar < 0) ar = 0;
                }

            // === СОПРОТИВЛЕНИЕ СВЕТУ (реканон 06.10): атаки семьи Галдиков —
            // СВЕТ Гвендины, проверяется СВЕТОВОЙ резист (база 0%; научит
            // Лина в акте 2). Любое снижение сразу уходит в минус и
            // амплифицирует урон. ===
            let isGaldikLight = (window.battleState.enemyType === 'galdik_fake' || window.battleState.enemyType === 'galdik_child' || window.battleState.enemyType === 'galdik_true' || window.battleState.enemyType === 'galdik_madness' || window.battleState.enemyType === 'galdik_pair' || window.battleState.enemyType === 'galdik_intro');
            let resistPct;
            if (isGaldikLight) {
                // Свет. резист = база (Лина научит: 50%) + зелье боя + посох
                // светлой стражи − срезы Галдика.
                resistPct = (window.playerLightResist || 0) + (window.battleState.lightResistBuff || 0) + ((window.staffEnchant === 'lightward' || window.lightwardStaff) ? 0.10 : 0) - (window.battleState.lightShred || 0);
            } else {
                let magResLvl = (window.spellLevels && window.spellLevels['magic_resist']) ? window.spellLevels['magic_resist'] : 1;
                // Базовый резист нового тела Избавителя: +30% (канон 02.10) —
                // против обычного Выжигания инквизиторов защита держится.
                resistPct = 0.30 + Math.min(0.60, (magResLvl - 1) * 0.03);
                // Выжигание души (инквизиция): пробивает магический резист — может уйти в минус
                if (window.battleState.enemyType === 'inq_soldier' && window.battleState.gwendinaBurnStacks > 0) {
                    resistPct = Math.max(-0.30, resistPct - window.battleState.gwendinaBurnStacks * 0.12);
                }
                // Выжигание души Кассиана Грея — тот же эффект
                if (window.battleState.enemyType === 'cassian_gray' && window.battleState.gwendinaBurnStacks > 0) {
                    resistPct = Math.max(-0.30, resistPct - window.battleState.gwendinaBurnStacks * 0.12);
                }
                // Сдир резиста (инструмент актов 2+): глубже пола Выжигания —
                // минус-резист АМПЛИФИЦИРУЕТ урон.
                if ((window.battleState.playerResistShred || 0) > 0) {
                    resistPct -= window.battleState.playerResistShred;
                }
            }

                finalDamage = Math.max(0, finalDamage - ar);
                finalDamage = Math.floor(finalDamage * window.calcResistMultiplier(resistPct));

                // === SPECIALS: Лесной собор — урон врага −20%, пока корни обрушиваются ===
                if ((window.battleState.cathedralTurns || 0) > 0 && finalDamage > 0) {
                    let cathCut = Math.floor(finalDamage * 0.20);
                    finalDamage -= cathCut;
                    if (typeof window.logBattle === 'function') window.logBattle(`Корни собора сдерживают удар врага: −${cathCut} урона.`, '#88cc88');
                }

                let pEq = typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : (typeof playerEquipped !== 'undefined' ? playerEquipped : null);
                if (window.battleState.playerHp - finalDamage <= 0 && pEq && pEq.ring === 'ring_necromancer') {
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Кольцо Некроманта</b> вспыхивает черным светом! Смертельный удар проигнорирован!`, '#ff4d4d');
                    finalDamage = 0;
                }
                
                if (window.battleState.nextHitIsCrit && finalDamage > 0) { 
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>КРИТ!</b> Враг наносит <b style="color:#ff0000;">${finalDamage}</b> урона!`, '#ff0000'); 
                } else if (ar > 0 && finalDamage > 0) { 
                    if (typeof window.logBattle === 'function') window.logBattle(`Броня заблокировала ${ar}. Получено <b style="color:#ff4d4d;">${finalDamage}</b> урона.`); 
                } else if (finalDamage === 0 && !window.battleState.nextHitIsCrit) { 
                    if (typeof window.logBattle === 'function') window.logBattle(`Защита полностью блокирует удар!`, '#00ffcc'); 
                } else if (finalDamage > 0 && window.battleState.enemyType !== 'spirit_past' && window.battleState.enemyType !== 'mad_cultist') { 
                    if (typeof window.logBattle === 'function') window.logBattle(`Враг наносит <b style="color:#ff4d4d;">${finalDamage}</b> урона.`); 
                }
            }

            // === SPECIALS: Чудо Гвендины — иммунитет к урону на 1 ход ===
            if ((window.battleState.playerImmuneTurns || 0) > 0 && finalDamage > 0) {
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Чудо Гвендины</b> поглощает весь урон!`, '#fff8dc');
                finalDamage = 0;
            }

            // === Амулет Марева (Барто): иллюзорный запас гасит урон первым ===
            if ((window.battleState.marevoPool || 0) > 0 && finalDamage > 0) {
                let absorbedM = Math.min(window.battleState.marevoPool, finalDamage);
                window.battleState.marevoPool -= absorbedM;
                finalDamage -= absorbedM;
                if (absorbedM > 0 && typeof window.logBattle === 'function') {
                    window.logBattle(`Марев поглощает <b>${absorbedM}</b> урона (осталось ${window.battleState.marevoPool}).`, '#9932cc');
                }
            }

            // Фолиант Света и Крови: временная броня из избыточного лечения.
            if ((window.battleState.overhealArmor || 0) > 0 && finalDamage > 0) {
                let ohAbsorb = Math.min(window.battleState.overhealArmor, finalDamage);
                window.battleState.overhealArmor -= ohAbsorb;
                finalDamage -= ohAbsorb;
                if (typeof window.logBattle === 'function') window.logBattle(`Броня Света и Крови поглотила <b>${ohAbsorb}</b> урона (осталось ${window.battleState.overhealArmor}).`, '#ffd28a');
            }

            window.battleState.playerHp -= finalDamage;
            window.battleState.attackCount++;

            // === SPECIALS: Анафема — 40% урона врага возвращается ему ===
            if ((window.battleState.anathemaTurns || 0) > 0 && finalDamage > 0 && window.battleState.enemyHp > 0) {
                let reflectDmg = Math.floor(finalDamage * (window.battleState.anathemaReflect || 0.40));
                if (reflectDmg > 0) {
                    window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - reflectDmg);
                    if (typeof window.logBattle === 'function') window.logBattle(`Анафема возвращает врагу <b style="color:#d4af37;">${reflectDmg}</b> урона!`, '#d4af37');
                    if (window.battleState.enemyHp <= 0 && typeof window.checkBattleEnd === 'function') { window.updateBattleUI(); window.checkBattleEnd(); return; }
                }
            }

            // «Луч последней дуэли»: казнит при ≤8% HP (канон 06.10).
            if (window.battleState.enemyType === 'galdik_madness' && window.battleState.madnessBeamHit) {
                window.battleState.madnessBeamHit = false;
                if (window.battleState.playerHp > 0 && window.battleState.playerHp <= (window.battleState.playerMaxHp || 500) * 0.08) {
                    window.battleState.playerHp = 0;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>ЛУЧ ПОСЛЕДНЕЙ ДУЭЛИ КАЗНИТ.</b> Свет находит того, кто едва держится на ногах.`, '#ff0000');
                }
            }

            // === «Посох Третьего Порядка»: Константа контратакует магическим ударом ===
            if (window.battleState.__constCounterPending) {
                window.battleState.__constCounterPending = false;
                let counterDmg = 100;
                if (typeof window.calculatePlayerDamageWithTalents === 'function') counterDmg = window.calculatePlayerDamageWithTalents(counterDmg);
                window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - counterDmg);
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Контратака Константы!</b> Волшебный ответный удар наносит <b style="color:#00ffcc;">${counterDmg}</b> урона!`, '#00ffcc');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                if (window.battleState.enemyHp <= 0 && typeof window.checkBattleEnd === 'function') { window.checkBattleEnd(); return; }
            }

            // === Квест «Подопытный»: выдержать 3 удара ослеплённого стражника,
            // не provoked-магией — Люциан утихомиривает его, бой прерывается. ===
            if (window.battleState.enemyType === 'lucian_soldier' && window.battleState.active && window.battleState.playerHp > 0) {
                window.battleState.lucianSoldierHits = (window.battleState.lucianSoldierHits || 0) + 1;
                if (window.battleState.lucianSoldierHits >= 3 && !window.battleState.lucianSoldierProvoked) {
                    window.battleState.active = false;
                    if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Люциан:</b> «Хватит-хватит! Данные есть!» — и вцепляется стражнику в шиворот.`, '#9fd8ff');
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    setTimeout(() => {
                        if (typeof window.endBattleView === 'function') window.endBattleView();
                        if (typeof window.showLucianStep === 'function') window.showLucianStep(33);
                    }, 1100);
                    return;
                }
            }

            if (window.battleState.enemyType === 'aristocrat' || window.battleState.enemyType === 'bloodsucker' || (window.battleState.enemyType === 'gerard_boss' && window.battleState.gerardPhase2)) {
                let fearResist = 0;
                let pEq = typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : (typeof playerEquipped !== 'undefined' ? playerEquipped : null);
                if (pEq && pEq.amulet === 'fear_amulet') fearResist = 0.3; 
                if (pEq && pEq.amulet === 'seal_architect') fearResist += 0.1;
                
                if (finalDamage > 0) {
                    let fearGain = 0;
                    if (window.battleState.enemyType === 'bloodsucker') {
                        fearGain = 10 * (1 - (fearResist * 0.5)); 
                        if (typeof window.logBattle === 'function') window.logBattle(`Кровопийца вселяет в вас животный УЖАС! (+${Math.floor(fearGain)}% Страха)`, '#ff0000');
                    } else if (window.battleState.enemyType === 'gerard_boss') {
                        fearGain = Math.max(4, finalDamage * 0.03) * (1 - fearResist);
                        if (typeof window.logBattle === 'function') window.logBattle(`Тьма Кристалла сводит с ума! (+${Math.floor(fearGain)}% Страха)`, '#9932cc');
                    } else {
                        fearGain = Math.max(10, finalDamage * 0.1) * (1 - fearResist);
                        if (typeof window.logBattle === 'function') window.logBattle(`Ментальное давление духа наполняет вас страхом! (+${Math.floor(fearGain)}% Ужаса)`, '#9932cc');
                    }
                    window.battleState.playerFear += fearGain;
                } else {
                    window.battleState.playerFear = Math.max(0, window.battleState.playerFear - 20);
                    if (typeof window.logBattle === 'function') window.logBattle(`Успешный блок успокаивает ваш разум. (-20% Ужаса)`, '#00ffcc');
                }

                if (window.battleState.playerFear >= 100) {
                    window.battleState.playerFear = 100;
                    window.battleState.playerHp = 0;
                    if (typeof window.logBattle === 'function') window.logBattle(`ВАШ РАЗУМ НЕ ВЫДЕРЖАЛ СТРАХА! Сердце остановилось от ужаса!`, '#ff0000');
                }
            }

            if (tickOnce()) return;
            // Шанс промаха фаланги спадает по счетчику атак (не здесь — он живёт до конца боя,
            // но окно промахов уменьшается при каждом наступательном касте — см. castSpell).

            let eIE = typeof window.elderInterruptedElite !== 'undefined' ? window.elderInterruptedElite : (typeof elderInterruptedElite !== 'undefined' ? elderInterruptedElite : false);
            if (window.battleState.enemyType === 'elite' && (typeof window.currentEliteBossIndex !== 'undefined' ? window.currentEliteBossIndex : 0) === 0 && window.battleState.attackCount === 1 && !eIE) {
                window.battleState.active = false; 
                window.stopCombatIntervals(); 
                window.elderInterruptedElite = true;
                if (typeof window.saveGame === 'function') window.saveGame();
                if (typeof window.logBattle === 'function') window.logBattle(`<div style="background: rgba(255,0,0,0.2); padding: 5px; border-radius: 5px; border-left: 3px solid #ff0000;"><b>Староста:</b> Избавитель, назад! Тебе не выстоять!</div>`);
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();

                setTimeout(() => {
                    let timerEl = document.getElementById('battle-shield-timer'); 
                    if(timerEl) timerEl.style.display = 'none'; 
                    let warnEl = document.getElementById('crit-warning'); 
                    if (warnEl) { warnEl.style.display = 'none'; warnEl.innerHTML = 'ВНИМАНИЕ! КРИТИЧЕСКАЯ АТАКА! '; }
                    let logEl = document.getElementById('battle-log'); 
                    if(logEl) logEl.innerHTML = ''; 
                    
                    let nav = document.querySelector('.bottom-nav'); 
                    if(nav) nav.style.display = 'flex'; 
                    let hHeader = document.querySelector('.hub-header');
                    if(hHeader) hHeader.style.display = 'block';

                    if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
                    if (typeof window.startElderInterruptDialogue === 'function') window.startElderInterruptDialogue();
                }, 2500);
                return; 
            }

            if ((window.battleState.enemyType === 'undead' || window.battleState.enemyType === 'elite' || window.battleState.enemyType === 'road') && window.battleState.attackCount % 3 === 2) {
                window.battleState.nextHitIsCrit = true;
            } else { 
                window.battleState.nextHitIsCrit = false; 
            }
            
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
        } catch(e) { console.error("AttackTimer Error:", e); } finally { tickOnce(); }
    };

    if (window.battleState.enemyType === 'intro_cultists') {
        // Бой с культистами вёл бы свой таймер по фазам — его ставит
        // introBattleStartTimers (story_intro.js). Общий интервал не создаём.
        if (typeof window.combatIntervals !== 'undefined') window.combatIntervals.push(window.battleState.manaTimerRef);
    } else {
        window.battleState.enemyAttackTimerRef = setInterval(() => { attackFunc(); const bs = window.battleState; if (bs.enemyExhausts && !bs.playerExhausted) { bs.exhaustionReprieve = Math.max(0, (typeof bs.exhaustionReprieve === 'number' ? bs.exhaustionReprieve : 4) - 1); if (bs.exhaustionReprieve === 0) { bs.playerExhausted = true; bs.exhaustionReprieve = 4; if (typeof window.logBattle === 'function') window.logBattle('ИСТОЩЕНИЕ снова сковывает приток маны!', '#ff4d4d'); } } }, window.battleState.enemyTimerInterval || 5000);
        if (typeof window.combatIntervals !== 'undefined') window.combatIntervals.push(window.battleState.manaTimerRef, window.battleState.enemyAttackTimerRef);
    }
};

// === «ЩИТ ОТЧАЯННОГО ОЗАРЕНИЯ» (финальный бой Галдика, канон 06.10):
// 15 секунд, снимается сырыми атаками — МОДИФИКАТОРЫ УРОНА бессильны
// (посох Люциана, таланты и прочее не усиливают пробитие). Реализация:
// перехват записи enemyHp — весь входящий урон capped 60/удар, пул 600.
// Работает для ЛЮБОГО источника урона (базовая атака, заклинания, контры). ===
window.madnessShieldActivate = function () {
    try {
        let bs = window.battleState;
        if (!bs || bs.__shieldHooked) return;
        bs.madnessShieldUntil = Date.now() + 15000;
        bs.madnessShieldPool = 600;
        bs.__hpVal = bs.enemyHp;
        try { delete bs.enemyHp; } catch (eD) { return; }
        Object.defineProperty(bs, 'enemyHp', {
            configurable: true,
            get: function () { return this.__hpVal; },
            set: function (v) {
                if (Date.now() < (this.madnessShieldUntil || 0) && v < this.__hpVal) {
                    let dmgIn = this.__hpVal - v;
                    let filtered = Math.min(dmgIn, 60);
                    this.__hpVal -= filtered;
                    this.madnessShieldPool = (this.madnessShieldPool || 0) - filtered;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Щит отчаянного озарения</b> глотает удар (${filtered}). Остаток щита: ${Math.max(0, this.madnessShieldPool)}.`, '#9fd8ff');
                    if (this.madnessShieldPool <= 0) window.madnessShieldDeactivate(true);
                    return;
                }
                this.__hpVal = v;
            }
        });
        bs.__shieldHooked = true;
        if (typeof window.logBattle === 'function') window.logBattle(`<b>ЩИТ ОТЧАЯННОГО ОЗАРЕНИЯ!</b> Пятнадцать секунд — модификаторы бессильны: снимайте сырой силой атак!`, '#9fd8ff');
    } catch (e) { console.error('madnessShieldActivate:', e); }
};

window.madnessShieldDeactivate = function (broken) {
    try {
        let bs = window.battleState;
        if (!bs || !bs.__shieldHooked) return;
        let hp = bs.__hpVal;
        delete bs.enemyHp;
        bs.enemyHp = hp;
        bs.__shieldHooked = false;
        bs.madnessShieldUntil = 0;
        if (typeof window.logBattle === 'function') window.logBattle(broken
            ? `<b>Щит разбит!</b> Озарение не выдержало вашей ярости!`
            : `Щит отчаянного озарения растаял.`, broken ? '#ff9c6b' : '#9fd8ff');
    } catch (e) { console.error('madnessShieldDeactivate:', e); }
};

window.resumeBattle = function() {
    window.battleState.active = true;
    window.startCombatTimers();
};

window.startBattle = function(enemyType, storyBattle) {
    if (window.battleState && window.battleState.active) return;
    try { if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals(); } catch(e) {}

    try {
        let bDefeated = typeof window.banditDefeated !== 'undefined' ? window.banditDefeated : (typeof banditDefeated !== 'undefined' ? banditDefeated : false);
        if (enemyType === 'bandit' && bDefeated) {
            if (typeof window.showLootAlert === 'function') window.showLootAlert("Вы уже победили этого врага. Путь свободен.");
            return;
        }

        // === ГЛОУК ЕДИНСТВЕНЕН (канон 01.10): убитая тварь не возрождается ===
        let gKilled = typeof window.gloukKilled !== 'undefined' ? window.gloukKilled : (typeof gloukKilled !== 'undefined' ? gloukKilled : false);
        if (enemyType === 'glouk' && gKilled) {
            if (typeof window.showLootAlert === 'function') window.showLootAlert("Цистерны пусты: тварь из Мглистой Пустыни была одна. Второй — не будет.");
            return;
        }

        let tIntroDone = typeof window.townHallIntroDone !== 'undefined' ? window.townHallIntroDone : (typeof townHallIntroDone !== 'undefined' ? townHallIntroDone : false);
        if (enemyType === 'undead' && !tIntroDone) { 
            if (typeof window.showLootAlert === 'function') window.showLootAlert("Сначала посетите Разоренную деревню и поговорите со старостой."); 
            return; 
        }

        let eIE = typeof window.elderInterruptedElite !== 'undefined' ? window.elderInterruptedElite : (typeof elderInterruptedElite !== 'undefined' ? elderInterruptedElite : false);
        if (enemyType === 'elite' && !eIE) {
            window.elderInterruptedElite = true;
            if (typeof window.saveGame === 'function') window.saveGame();
            if (typeof window.startElderInterruptDialogue === 'function') window.startElderInterruptDialogue();
            return;
        }

        if (typeof window.resetBattleState === 'function') window.resetBattleState();
        // Сюжетный бой: свиток отступления запрещён (сцена не умеет «сбежать»).
        if (window.battleState) window.battleState.storyBattle = storyBattle === true || (storyBattle && storyBattle.storyBattle === true);
        try { if (typeof window.applyClassStats === 'function') window.applyClassStats(); } catch(e) {}

        // Аудит 25.11 (п.4.2): интервал атаки врага теперь задаётся ДЛЯ ВСЕХ боёв,
        // а не только для galdik_* (раньше остальные молча получали 5000 мс —
        // вдвое медленнее боссов). Ниже галдики и пары переопределят его под себя.
        window.battleState.enemyTimerInterval = 2600;

        let armorStats = typeof window.getTotalArmor === 'function' ? window.getTotalArmor() : { extraHp: 0, extraDmg: 0 };

        window.battleState.active = true; window.battleState.mana = 0; window.battleState.enemyMana = 0;
        window.battleState.enemyManaBurnTurns = 0; window.battleState.talentCooldowns = window.battleState.talentCooldowns || {};
        window.battleState.playerParalyzed = false; window.battleState.playerFear = 0; window.battleState.hasPlayerAttacked = false; 

        let bStats = typeof window.baseStats !== 'undefined' ? window.baseStats : (typeof baseStats !== 'undefined' ? baseStats : {hp: 500});
        let safeHp = (bStats && bStats.hp) ? Number(bStats.hp) : 500;
        let safeExtraHp = Number(armorStats.extraHp) || 0;
        window.battleState.playerMaxHp = safeHp + safeExtraHp;
        window.battleState.playerHp = window.battleState.playerMaxHp;
        
        window.battleState.shieldEndTime = 0; window.battleState.spellCooldown = 0; window.battleState.attackCount = 0;
        window.battleState.nextHitIsCrit = false; window.battleState.constantActive = false; window.battleState.enemyStunTurns = 0; 
        window.battleState.enemyBlindTurns = 0; window.battleState.mindControlActive = false; window.battleState.spiritActive = false; 
        window.battleState.spiritAbsorbed = 0; window.battleState.playerExhausted = false; window.battleState.enemyType = enemyType;
        window.battleState.etherealTurns = 0; window.battleState.shieldArmorBonus = 0; window.battleState.spiritAbsorbPct = 0.30; 
        window.battleState.wildLinkTurns = 0;
        window.battleState.playerBlindTurns = 0; window.battleState.playerMindControlTurns = 0; window.battleState.roadEnemyAbility = "none";
        window.battleState.girlDmgMult = 1.0; window.battleState.playerBurnTurns = 0;
        // ИСПРАВЛЕНО: сброс флага завершения боя и базового урона врага (для Ослепления)
        window.battleState.ended = false;
        window.battleState.enemyBaseDmg = undefined;
        window.battleState.blindDebuffTurns = 0;
        window.battleState.lastHitWasPenetration = false;
        window.battleState.playerRageBuffTurns = 0;
        window.battleState.playerStoneBuffTurns = 0;
        window.battleState.potionUsedThisTurn = false;
        // Сброс сценарных флагов бал-боёв (финал акта 1)
        window.battleState.bartoFight = false;
        window.battleState.galdikStruck = false;
        window.battleState.grayManaBurnTurns = 0;
        window.battleState.bartoSpearTurns = 0;
        window.battleState.bartoSpearStacks = 0;
        window.battleState.bartoSpearDmg = 0;
        window.battleState.playerFaithShieldTurns = 0;
        window.battleState.playerResistShred = 0;
        // Сброс флагов заклинаний инквизиции (глава 3)
        window.battleState.enemyMarkTurns = 0;
        window.battleState.playerLitanyTurns = 0;
        window.battleState.playerRegenTurns = 0;
        window.battleState.enemySilencedTurns = 0;
        window.battleState.playerGroveTurns = 0;
        window.battleState.playerGroveBonus = 0;
        window.battleState.enemyPoisonTurns = 0;
        window.battleState.enemyPoisonDmg = 0;
        // === SPECIALS: особые заклинания инквизиции — сброс состояний ===
        window.battleState.phalanxCasts = 0;
        window.battleState.phalanxMissTurns = 0;
        window.battleState.phalanxMissChance = 0;
        window.battleState.anathemaTurns = 0;
        window.battleState.anathemaReflect = 0;
        window.battleState.playerArmorHalfTurns = 0;
        window.battleState.playerImmuneTurns = 0;
        window.battleState.miracleHealBanTurns = 0;
        window.battleState.miracleCasts = 0;
        window.battleState.gazeSpellBanTurns = 0;
        window.battleState.gazeCasts = 0;
        window.battleState.cathedralTurns = 0;
        window.battleState.cathedralTickDmg = 0;
        // «Посох Третьего Порядка»: сжигание + флаг контратаки Константы
        window.battleState.enemyBurnTurns = 0;
        window.battleState.enemyBurnDmg = 0;
        window.battleState.__constCounterPending = false;
        // Квест «Подопытный»: ослеплённый стражник
        window.battleState.lucianSoldierHits = 0;
        window.battleState.lucianSoldierProvoked = false;
        // Иллюминатос: дуэль с бароном (порог остановки боя — 50% HP)
        window.battleState.enemyMaxHp = 0;
        // «Отвар неуловимости» (глава 3)
        window.battleState.playerElusiveTurns = 0;
        // Глоук (босс первого акта гл. 3): предел маны + печать Обжорства
        window.battleState.manaCap = 100;
        window.battleState.lockedSpellId = '';
        window.battleState.lockedSpellTurns = 0;
        window.battleState.gluttonyCooldown = 0;
        // Ритуал юноши гасится для ЛЮБОГО боя: иначе после вставки «Огонь в деревне»
        // баннер «таинственный противник» и красные стенки липнут ко всем врагам.
        window.battleState.mysteryRitual = false;
        window.battleState.mysteryStart = 0;
        window.battleState.mysteryInterrupted = false;
        const battleTabReset = document.getElementById('tab-battle');
        if (battleTabReset) battleTabReset.classList.remove('battle-danger', 'intro-battle');

        let eName = "Враг", eHp = 100, eDmg = 10, eIcon = "", eFallback = "";

        if (enemyType === 'tutorial_dragon') {
            window.battleState.isTutorial = true; window.battleState.tutorialStep = 1;
            window.battleState.playerMaxHp = 5000; window.battleState.playerHp = 5000; window.battleState.mana = 100;
            eName = 'Серебряный дракон'; eHp = 15000; eDmg = 3500; eIcon = 'icons/enemy_dragon.png'; eFallback = '';
        } else { window.battleState.isTutorial = false; }

        if (enemyType === 'intro_cultists') {
            // === ВВОДНЫЙ ЭПИЗОД «Сон»: бой с культистами Нозхога — 3 фазы подряд,
            // Новарий-напарник, кража навыков. Контроллер — story_intro.js (§10). ===
            window.battleState.isTutorial = false;
            window.battleState.storyBattle = true;
            window.battleState.playerMaxHp = 8000; window.battleState.playerHp = 8000;
            window.battleState.mana = 100; window.battleState.manaCap = 100;
            eName = 'Культист Нозхога';
            eHp = 1200; eDmg = 480;
            eIcon = 'icons/intro_cultist.png'; eFallback = '';
            window.battleState.enemyTimerInterval = 2200;
            try {
                const hubIntro = document.getElementById('game-hub');
                if (hubIntro) hubIntro.style.background = "url('img/bg_intro_cultists_battle.webp') center/cover no-repeat, url('img/bg_irismond_castle_church_day.webp') center/cover no-repeat, url('img/bg_forest.jpg') center/cover no-repeat, #0a0e18";
            } catch (eBgIntro) {}
        } else if (enemyType === 'spirit_past') {
            eName = 'Дух Прошлого'; eHp = 1; eDmg = 0; eIcon = 'icons/spirit_past_irismond.png'; eFallback = '';
        } else if (enemyType === 'mad_cultist') {
            eName = 'Безумный культист'; eHp = 1; eDmg = 0; eIcon = 'icons/mad_cultist.png'; eFallback = '';
        } else if (enemyType === 'girl') {
            eName = 'Незнакомка в доспехах'; eHp = 2800; eDmg = 130; 
            eIcon = window.GameIcons && window.GameIcons.alicia_helmet ? window.GameIcons.alicia_helmet : 'icons/alicia_helmet.png'; eFallback = '';
        } else if (enemyType === 'invoker') {
            eName = 'Заклинатель Могил'; eHp = 99999; eDmg = 999; eIcon = 'icons/gerard.png'; eFallback = '';
        } else if (enemyType === 'mystery_youth') {
            // === ПОБОЧНАЯ ИСТОРИЯ «Огонь в деревне»: юноша не атакует и неубиваем,
            // сценарий ритуала ведёт таймер маны (см. startCombatTimers) ===
            eName = 'Таинственный юноша'; eHp = 99999; eDmg = 0; eIcon = 'icons/youth.png'; eFallback = '';
        } else if (enemyType === 'gerard_boss') {
            eName = 'Жерар Лагар'; eHp = 3500; eDmg = 170; eIcon = 'icons/gerard.png'; eFallback = '';
            window.battleState.gerardPhase2 = false; window.battleState.gerardReflectActive = false; window.battleState.gerardCurse = null;
            window.battleState.gerardRageMode = false; window.battleState.gerardRageHitCount = 0; window.battleState.gerardDoTTurns = 0; window.battleState.gerardFakeoutDone = false;
        } else if (enemyType === 'inq_soldier') {
            // === ГЛАВА 3: рядовой боец столичной инквизиции (ворота Ирисмунда) ===
            eName = 'Боец столичной инквизиции'; eHp = 2600; eDmg = 150; eIcon = 'icons/inq_soldier.png'; eFallback = '';
            window.battleState.gwendinaBurnStacks = 0;
        } else if (enemyType === 'farm_hills') {
            // === ГЛАВА 3: фарм-зоны эссенций вокруг Ирисмунда ===
            eName = 'Иссохший скиталец'; eHp = 1200; eDmg = 90; eIcon = 'icons/farm_hills.png'; eFallback = '';
        } else if (enemyType === 'lucian_soldier') {
            // === ГЛАВА 3: ослеплённый стражник (квест Люциана «Подопытный»).
            // Голые кулаки: слабые удары; 3 выдержанных удара без магии —
            // Люциан утихомирит; путь с провокацией — бой до нуля HP. ===
            eName = 'Ослеплённый стражник'; eHp = 400; eDmg = 45; eIcon = 'icons/inq_soldier.png'; eFallback = '';
            // Стражник бросается сам: противостояние началось без игрока —
            // иначе путь «вытерпеть 3 удара молча» не сработал бы вовсе.
            window.battleState.hasPlayerAttacked = true;
        } else if (enemyType === 'baron_steizer') {
            // === Иллюминатос: дуэль с бароном Штейзером. Убить нельзя —
            // доведя его до половины здоровья, бой прекращает сам барон
            // (см. checkBattleEnd в combat_end). ===
            eName = 'Барон Штейзер'; eHp = 2600; eDmg = 130; eIcon = 'icons/baron_steizer_robe.png'; eFallback = '';
            window.battleState.enemyMaxHp = eHp;
        } else if (enemyType === 'galdik_intro') {
            // === БАЛ (финал акта 1): интро-бой Галдика. Сценарный: первым же
            // ответом — «Кольцо приговора» до 1 HP (см. attackFunc + combat_end). ===
            eName = 'Брат Галдик'; eHp = 5200; eDmg = 220; eIcon = 'icons/galdik_ball.png'; eFallback = '';
        } else if (enemyType === 'ball_noble') {
            // === БАЛ: наглый дворянин у Алисии. Гаснет с одного магического
            // удара (единственная доступная руна — см. magic.js/castSpell). ===
            eName = 'Наглый дворянин'; eHp = 400; eDmg = 40; eIcon = 'icons/ball_noble.png'; eFallback = '';
        } else if (enemyType === 'cassian_gray') {
            // === БАЛ: бой ЗА Барто против Кассиана Грея. Ротация — как у
            // инквизиторов у ворот, но ослепляющие иглы уже потрачены (квест
            // Дурриана). Проиграть невозможно (см. checkBattleEnd). ===
            eName = 'Кассиан Грей'; eHp = 2400; eDmg = 140; eIcon = 'icons/cassian_gray.png'; eFallback = '';
        } else if (enemyType === 'necro_memory_soldier') {
            // === ХРОНОВОРД (зов старосты гл. 3): солдат лорда на кладбище
            // прошлого. Солдата двое — их ходами и HP управляет контроллер
            // story_elder_chronicle.js (см. attackFunc / necroMemoryEnemyTurn).
            // Игрок в этом бою — Радан (2000 HP), но движку нужен и враг: ===
            eName = 'Солдат лорда'; eHp = 420; eDmg = 48; eIcon = 'icons/inq_soldier.png'; eFallback = '';
        } else if (enemyType === 'durrian_sparring') {
            // === КВЕСТ БАРТО «Отчаяние слабоверящего» (story_barto_despair.js):
            // кулачный спарринг с Дуррианом. Магия и зелья гасятся цепями
            // (обёртки castSpell/useConsumable) — только базовая атака. ===
            eName = 'Дурриан (спарринг)'; eHp = 1500; eDmg = 85; eIcon = 'icons/sect_durrian.png'; eFallback = '';
        } else if (enemyType === 'spencer_javelins') {
            // === КВЕСТ ДУРРИАНА «Броня для изгоя» (story_durrian_armor.js):
            // «Спенсер» на деле — ДЖАВЕЛИНС КОУТ, свечной нож Галдика.
            // Способности: Прозрение (чтение атак игрока — story-обёртка
            // castSpell) и Ужас перед светом (attackFunc). ===
            eName = 'Джавелинс Коут'; eHp = 2200; eDmg = 105; eIcon = 'icons/spencer.png'; eFallback = '';
        } else if (enemyType === 'galdik_fake') {
            // === АКТ 2, вечер 11-го дня: МАРМАС — третий свечной нож в маске
            // «брата Галдика» (человек без личности, исполняющий роль с
            // благоговением). Провокация: цель — записи, не труп. Механики:
            // attackFunc (galdik_fake) + combat_end (исходы, доклад Мармаса). ===
            eName = (window.act3MarmasChurchCtx || window.act3MarmasChurchDone) ? 'Мармас' : '???Брат Галдик???'; eHp = 4250; eDmg = 140; eIcon = 'icons/galdik.png'; eFallback = '';
            window.battleState.enemyTimerInterval = 3000;
            window.battleState.marmasRingUsed = false;
            window.battleState.marmasMercyUsed = false;
            window.battleState.marmasEnraged = false;
            window.battleState.marmasSpellUse = {};
            window.battleState.lastPlayerSpell = '';
            window.battleState.lightShred = 0;
        } else if (enemyType === 'galdik_child') {
            // === АКТ 2, финал: юный Галдик (11 лет) в храме прошлого. Талант
            // без формы: дикие разбросы, паника сильнее злости. Поражение
            // игрока = НЕ смерть, а перемотка (см. combat_end). ===
            eName = 'Юный Галдик'; eHp = 2400; eDmg = 90; eIcon = 'icons/galdik_child.jpg'; eFallback = '';
            window.battleState.enemyTimerInterval = 3500;
            window.battleState.childPanicTiers = 0;
            window.battleState.childDesperationUsed = false;
            window.battleState.lightShred = 0;
            // === СВОЙ ФОН БОЯ: храм прошлого (восемь лет назад), память.
            // Как у некроманта: первым слоем идёт новый арт, вторым —
            // фоллбэк (ночной храм), чтобы до появления файла бой не был
            // без картинки. Сбрасывается в finishAct2Curtain. ===
            try {
                const hubChild = document.getElementById('game-hub');
                if (hubChild) hubChild.style.background = "url('img/bg_galdik_child_battle.webp') center/cover no-repeat, url('img/bg_irismond_castle_church_night.webp') center/cover no-repeat, #0a0e18";
            } catch (eBgChild) {}
        } else if (enemyType === 'galdik_true') {
            // === АКТ 3, финал: НАСТОЯЩИЙ Галдик. Сумма арки: «Уроки
            // наблюдателя» (данные Мармаса), «Во имя Галмонда» (ярость
            // ребёнка), настоящее «Кольцо приговора» (−60 п.п. резиста →
            // гарантированный крит), «Собор без крыши» (Столп = часы боя).
            // Сценарный финал боя вольётся в combat_end блоком 2. ===
            eName = 'Брат Галдик'; eHp = 6500; eDmg = 170; eIcon = 'icons/galdik.png'; eFallback = '';
            window.battleState.enemyTimerInterval = 2800;
            window.battleState.truePillar = 0;
            window.battleState.trueRingUsed = false;
            window.battleState.trueCritPending = false;
            window.battleState.trueGalmond = false;
            window.battleState.trueLessonClick = false;
            window.battleState.trueMaxHp = eHp;
            window.battleState.lightShred = 0;
        } else if (enemyType === 'galdik_madness') {
            // === АКТ 3, ФИНАЛ ГЛАВЫ: ГАЛДИК В БЕЗУМИИ. Ливень с молниями
            // (класс battle-rainstorm на #tab-battle, арт ждём). «Ожог
            // безумия» (шкала → вспышка → свет. резист −5%), «Отложенная
            // кара» (таймер над HP), «Щит отчаянного озарения» (15 сек,
            // модификаторы бессильны). На 50% — ярость-прерывание, фаза 2:
            // выгорает сам, «Луч последней дуэли» казнит при ≤8% HP,
            // «Месть Гвендины» — 150 чистого. Финал — шёпот и выбор руки.
            // Погоня (09.10): безумец принимает на себя сумму сложности
            // прерванного Мармаса и не сыгранного «настоящего» — 9900 HP. ===
            eName = 'Брат Галдик'; eHp = 7500; eDmg = 165; eIcon = 'icons/galdik.png'; eFallback = '';
            window.battleState.enemyTimerInterval = 2600;
            window.battleState.madMaxHp = eHp;
            window.battleState.madnessBurn = 0;
            window.battleState.madnessKar = null;
            window.battleState.madnessSpecialCount = 0;
            window.battleState.madnessPhase2 = false;
            window.battleState.madnessFinale = false;
            window.battleState.madnessBeamHit = false;
            window.battleState.lightShred = 0;
            try {
                let tb = document.getElementById('tab-battle');
                if (tb) tb.classList.add('battle-rainstorm');
                const hub = document.getElementById('game-hub');
                if (hub) hub.style.background = "url('img/bg_castle_scaffolding_battle.jpg') center/cover no-repeat, #0a0e18";
                const hc = document.querySelector('#game-hub .hub-container');
                if (hc) hc.style.background = 'linear-gradient(180deg, #141020 0%, #0c1018 100%)';
                // ФЛУД-СВЕТ: городская заливка (act3-flood-overlay, z-index:900)
                // лезет поверх боя — в бою её прячем, хаб акта 3 остаётся залитым.
                const floMad = document.getElementById('act3-flood-overlay');
                if (floMad) floMad.style.display = 'none';
                if (typeof window.startStormRain === 'function') window.startStormRain();
            } catch (eR) { console.error(eR); }
        } else if (enemyType === 'galdik_pair') {
            // === АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО: ПАРА Галдик+Мармас (12.10).
            // Мармас (старший из Свечных Ножей, «человек без личности»)
            // сражает в облике Галдика — копия не повторяет оригинал
            // (чередование pairWho в combat_core, лог-строки фиксируют
            // расхождение). Одна шкала на двоих: сумма равна galdik_madness
            // (5000 + 4900). Дождя в этой сцене нет: собор у алтаря играет
            // без ливня (просьба 18.12). ===
            eName = 'Брат Галдик'; eHp = 9900; eDmg = 180; eIcon = 'icons/galdik.png'; eFallback = '';
            window.battleState.enemyTimerInterval = 2600;
            window.battleState.pairMaxHp = eHp;
            window.battleState.pairTurn = 0;
            window.battleState.pairWho = 'galdik';
            window.battleState.lightShred = 0;
            // БАГ (аудит 20.10): обнулялось поле playerDot, которого в проекте
            // нет — DoT-механика пары использует pairDot (строка 1135). Старый
            // pairDot переживал бой (resetBattleState делает Object.assign и не
            // удаляет ключи) → после поражения тик яда из прошлого боя бил
            // игрока на первом же ходу нового.
            window.battleState.pairDot = null;
            window.battleState.playerDot = null;
            window.battleState.pairVulnerable = false;
            window.battleState.pairVulnTurns = 0;
            window.battleState.pairHalfShown = false;
            window.battleState.pairBreakPhase = false;
            try {
                const hub = document.getElementById('game-hub');
                // Аудит 24.11: пара сражается В НЕДОСТРОЕННОМ СОБОРЕ (у алтаря,
                // сквозь купол падает столп света), а не на вершине лесов.
                if (hub) hub.style.background = "url('img/bg_irismond_castle_church_night.webp') center/cover no-repeat, #0a0e18";
                const hc = document.querySelector('#game-hub .hub-container');
                if (hc) hc.style.background = 'linear-gradient(180deg, #141020 0%, #0c1018 100%)';
                // ФЛУД-СВЕТ: в бою городская заливка света прячется (как в galdik_madness).
                const floPair = document.getElementById('act3-flood-overlay');
                if (floPair) floPair.style.display = 'none';
            } catch (eP) { console.error(eP); }
        } else if (enemyType === 'light_wisp') {
            // === АКТ 2, день 9: тренировки Лины — учебные светлые твари. ===
            eName = 'Шепот света'; eHp = 1500; eDmg = 95; eIcon = 'icons/spirit_dialogue.png'; eFallback = '';
            window.battleState.lightShred = 0;
        } else if (enemyType === 'light_seraph') {
            eName = 'Осколок серафимы'; eHp = 2200; eDmg = 125; eIcon = 'icons/spirit_dialogue.png'; eFallback = '';
            window.battleState.lightShred = 0;
        } else if (enemyType === 'light_aegis') {
            eName = 'Доспех света'; eHp = 3000; eDmg = 150; eIcon = 'icons/order_emblem.png'; eFallback = '';
            window.battleState.lightShred = 0;
        } else if (enemyType === 'glouk') {
            // === ГЛАВА 3: Глоук — тварь из Мглистой Пустыни, засела в цистернах
            // Нижнего Ирисмунда. Босс первого акта: перекачивает жизнь из
            // Избавителя в себя (см. attackFunc), режет предел маны, запечатывает
            // руны «Обжорством». ===
            eName = 'Глоук'; eHp = 2400; eDmg = 125; eIcon = 'icons/glouk.webp'; eFallback = '';
        } else if (enemyType === 'farm_grove') {
            eName = 'Светлый хищник'; eHp = 1400; eDmg = 105; eIcon = 'icons/farm_grove.png'; eFallback = '';
        } else if (enemyType === 'farm_pit') {
            eName = 'Алчный пожиратель'; eHp = 1650; eDmg = 120; eIcon = 'icons/farm_pit.png'; eFallback = '';
            window.battleState.enemyPoisonTurns = 0; window.battleState.enemyPoisonDmg = 0;
        } else if (enemyType === 'aristocrat') {
            eName = 'Дух-аристократ'; eHp = 1200; eDmg = 160; eIcon = 'icons/spirit_aristocrat.png'; eFallback = '';
        } else if (enemyType === 'bloodsucker') {
            eName = 'Дух-кровопийца'; eHp = 2800; eDmg = 140; eIcon = 'icons/spirit_bloodsucker.png'; eFallback = '';
            window.battleState.enemyRage = 0; window.battleState.isRaging = false;
        } else if (enemyType === 'shard') {
            let s = typeof window.getCurrentShard === 'function' ? window.getCurrentShard() : { id: 'pulse', name: "Осколок Души", icon: 'icons/spirit_weak.png', emoji: "", hp: 440, dmg: 50, ability: "pulse", desc: "" };
            eName = s.name || "Осколок Души"; eHp = s.hp || 440; eDmg = s.dmg || 50; eIcon = s.icon || 'icons/spirit_weak.png'; eFallback = s.emoji || "";
            window.battleState.shardId = s.id || 'pulse'; window.battleState.shardAbility = s.ability || 'pulse';
            window.battleState.shardPulseStacks = 0; window.battleState.shardFrenzyMult = 1.0; window.battleState.shardChargeTurn = 0;
        } else if (enemyType === 'road') {
            let activeJourney = typeof window.activeRoadJourney !== 'undefined' ? window.activeRoadJourney : (typeof activeRoadJourney !== 'undefined' ? activeRoadJourney : null);
            let rLvl = activeJourney ? activeJourney.recLevel : 5;
            let db = typeof window.roadEnemiesDB !== 'undefined' ? window.roadEnemiesDB : (typeof roadEnemiesDB !== 'undefined' ? roadEnemiesDB : [{name: "Тень", hp: 1000, dmg: 50, icon: "", emoji: "", ability: "none"}]);
            let enObj = db[Math.floor(Math.random() * db.length)];
            eName = enObj.name + " (" + rLvl + " ур.)"; eHp = enObj.hp + (rLvl * 80); eDmg = enObj.dmg + (rLvl * 12); 
            eIcon = enObj.icon; eFallback = enObj.emoji; window.battleState.roadEnemyAbility = enObj.ability;
            if (enObj.ability === 'exhaustion') { window.battleState.playerExhausted = true; window.battleState.enemyExhausts = true; }
        } else if (enemyType === 'arena') {
            let lIdx = 0;
            let aLeagues = typeof window.arenaLeagues !== 'undefined' ? window.arenaLeagues : (typeof arenaLeagues !== 'undefined' ? arenaLeagues : null);
            let aPts = typeof window.arenaPoints !== 'undefined' ? window.arenaPoints : (typeof arenaPoints !== 'undefined' ? arenaPoints : 0);
            if (aLeagues) {
                for (let i = 0; i < aLeagues.length; i++) { if (aPts >= aLeagues[i].reqPoints) lIdx = i; }
            }
            let randomClass = "Защитник"; let cData = { icon: "", spells: [] };
            let cDict = typeof window.ClassDictionary !== 'undefined' ? window.ClassDictionary : (typeof ClassDictionary !== 'undefined' ? ClassDictionary : null);
            if (cDict) {
                const classNames = Object.keys(cDict); randomClass = classNames[Math.floor(Math.random() * classNames.length)]; cData = cDict[randomClass];
            }
            let bList = typeof window.pvpBots !== 'undefined' ? window.pvpBots : (typeof pvpBots !== 'undefined' ? pvpBots : null);
            let bot = (bList && bList[lIdx]) ? bList[lIdx] : { name: "Фантом", hp: 1200, dmg: 100, pierce: 0, spellChance: 0.1, rewardPoints: 10, rewardGold: 50 };
            
            eName = bot.name + " (" + randomClass + ")"; eHp = bot.hp; eDmg = bot.dmg; eIcon = 'icons/av_paladin.png'; eFallback = cData.icon || '';
            window.battleState.botClass = randomClass; window.battleState.botPierce = bot.pierce; window.battleState.botSpellChance = bot.spellChance + (lIdx * 0.05); 
            window.battleState.botRewardPoints = bot.rewardPoints; window.battleState.botRewardGold = bot.rewardGold;
            
            let numSpells = (lIdx === 1) ? 2 : (lIdx >= 2 ? 3 : 1);
            let botSpells = [];
            for (let i = 0; i < numSpells; i++) { if (cData.spells && cData.spells[i]) botSpells.push(cData.spells[i].id); }
            window.battleState.botSpells = botSpells; window.battleState.botShieldTurns = 0; window.battleState.botConstantActive = false; window.battleState.botSpiritActive = false; window.battleState.botSpiritAbsorbed = 0;
            
        } else if (enemyType === 'bandit') {
            eName = 'Маг-бандит'; eHp = 220; eDmg = 70; eIcon = 'icons/mage.png'; eFallback = '';
        } else if (enemyType === 'undead') {
            // 07.12: «Слабый мертвец» на старте деревни был 1000 HP / 80 dmg против
            // игрока 3 ур. с 600 HP и одной базовой руной — нечестная стена.
            eName = 'Слабый мертвец'; eHp = 380; eDmg = 45; eIcon = 'icons/enemy_undead.png'; eFallback = '';
        } else if (enemyType === 'spirit') {
            eName = 'Тщедушный дух'; eHp = 420; eDmg = 55; eIcon = 'icons/spirit_weak.png'; eFallback = '';
        } else if (enemyType === 'beast') {
            let b = typeof window.getCurrentBeast === 'function' ? window.getCurrentBeast() : { name: "Зверь", hp: 100, dmg: 10, icon: "", emoji: "", ability: "charge", passive: "armor" };
            eName = b.name || "Зверь"; eHp = b.hp || b.health || 100; eDmg = b.dmg || b.damage || b.attack || 15; eIcon = b.icon || ""; eFallback = b.emoji || "";
            window.battleState.beastId = b.id || 'boar';
            window.battleState.beastAbility = b.ability || 'charge';
            window.battleState.beastPassive = b.passive || 'armor';
            window.battleState.beastCritStack = 0; window.battleState.beastBleedTurns = 0; window.battleState.beastVenomTurns = 0;
            window.battleState.beastEnraged = false; window.battleState.beastDodgeNext = false;
        } else if (enemyType === 'elite') {
            let idx = window.forceNecromancerBattle ? 5 : (typeof window.currentEliteBossIndex !== 'undefined' ? window.currentEliteBossIndex : (typeof currentEliteBossIndex !== 'undefined' ? currentEliteBossIndex : 0));
            let bosses = typeof window.eliteUndead !== 'undefined' ? window.eliteUndead : (typeof eliteUndead !== 'undefined' ? eliteUndead : null);
            if(bosses && bosses[idx]) {
                let boss = bosses[idx];
                eName = boss.name; eHp = boss.hp; eDmg = boss.dmg; eIcon = boss.icon; eFallback = boss.emoji;
                if (boss.id !== 'boss_healer' && boss.id !== 'necromage' && boss.id !== 'boss_necromancer') { window.battleState.playerExhausted = true; window.battleState.enemyExhausts = true; }
                // Аудит 24.11: отдельный фон боя с Некромантом. Пока арта нет —
                // первым слоем идёт новый файл, вторым (fallback) — текущий лес.
                if (boss.id === 'boss_necromancer' || boss.id === 'necromage') {
                    try {
                        const hubNecro = document.getElementById('game-hub');
                        if (hubNecro) hubNecro.style.background = "url('img/bg_necromancer_battle.webp') center/cover no-repeat, url('img/bg_forest.jpg') center/cover no-repeat, #0a0e18";
                    } catch (eBg) {}
                }
            }
        }

        let pLvl = typeof window.playerLevel !== 'undefined' ? window.playerLevel : (typeof playerLevel !== 'undefined' ? playerLevel : 1);
        if (enemyType === 'beast') {
            eHp = Math.floor(eHp * (1 + (pLvl - 1) * 0.18));
            eDmg = Math.floor(eDmg * (1 + (pLvl - 1) * 0.10));
        }

        window.battleState.enemyHp = Number(eHp) || 1; 
        window.battleState.enemyMaxHp = window.battleState.enemyHp;
        window.battleState.enemyDmg = Number(eDmg) || 0;
        window.battleState.enemyBaseDmg = window.battleState.enemyDmg;

        // === Амулеты Барто (квест «Отчаяние слабоверящего») ===
        try {
            let pEqB = (typeof playerEquipped !== 'undefined') ? playerEquipped : (typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : null);
            if (pEqB && pEqB.amulet === 'amulet_empty_chalice') {
                let reduced = Math.max(1, Math.floor(Number(window.battleState.enemyMaxHp) * 0.95));
                window.battleState.enemyMaxHp = reduced;
                window.battleState.enemyHp = Math.min(window.battleState.enemyHp, reduced);
                if (typeof window.logBattle === 'function') window.logBattle(`Амулет Пустой чаши точит лезвие: макс. здоровье врага −5%.`, '#cccccc');
            }
            if (pEqB && pEqB.amulet === 'amulet_marevo') {
                window.battleState.marevoPool = 500;
                if (typeof window.logBattle === 'function') window.logBattle(`Марев окутывает вас: +500 иллюзорного здоровья. Вражеский контроль сорвёт его — и ударит на 200.`, '#9932cc');
            }
        } catch (eAm) {}

        let pNameEl = document.getElementById('profile-player-name');
        let bPlayerName = document.getElementById('battle-player-name');
        if(bPlayerName) bPlayerName.innerText = window.battleState.isTutorial ? "Избавитель (Пик сил)" : (enemyType === 'intro_cultists' ? "Румис (На пике сил)" : (pNameEl ? pNameEl.innerText : "Герой"));
        
        let bEnemyName = document.getElementById('battle-enemy-name');
        if(bEnemyName) bEnemyName.innerText = eName;
        
        let iconContainer = document.getElementById('battle-enemy-icon-container');
        if(iconContainer) {
            let enemyErrHandler = "this.style.display='none';";
            let enemyFbAttr = '';
            if (enemyType === 'intro_cultists') {
                enemyFbAttr = ' data-fallback="icons/mad_cultist.png"';
                enemyErrHandler = "if(window.introBattleIconError){window.introBattleIconError(this);}else{this.style.display='none';}";
            }
            iconContainer.innerHTML = `<img src="${eIcon || 'icons/enemy_cursed_thug.jpg'}" class="icon-no-frame" alt=""${enemyFbAttr} onerror="${enemyErrHandler}" style="width: 100%; height: 100%; object-fit: cover; transform: scale(1.05); border-radius: 8px;">`;
            iconContainer.style.border = 'none'; iconContainer.style.background = 'transparent';
            if (window.battleState.isTutorial) iconContainer.style.boxShadow = '0 0 25px #00ffff';
            else if (enemyType === 'bloodsucker') iconContainer.style.boxShadow = '0 0 15px #ff0000';
            else if (enemyType === 'invoker' || enemyType === 'gerard_boss') iconContainer.style.boxShadow = '0 0 15px #8b0000';
            else if (enemyType === 'mystery_youth') iconContainer.style.boxShadow = '0 0 18px #ff6a00';
            else if (enemyType === 'aristocrat') iconContainer.style.boxShadow = '0 0 15px #9932cc';
            else if (enemyType === 'arena') iconContainer.style.boxShadow = '0 0 15px #00ffcc';
            else if (enemyType === 'road') iconContainer.style.boxShadow = '0 0 15px #d4af37';
            else if (enemyType === 'girl') iconContainer.style.boxShadow = '0 0 20px #ffcccc';
            else if (enemyType === 'glouk') iconContainer.style.boxShadow = '0 0 18px #9acd32';
            else if (enemyType === 'spirit_past' || enemyType === 'mad_cultist') iconContainer.style.boxShadow = '0 0 15px #555';
            else if (enemyType === 'intro_cultists') iconContainer.style.boxShadow = '0 0 18px #b266ff';
            else iconContainer.style.boxShadow = '0 0 15px #ff4d4d';
        }

        let pIconEl = document.getElementById('battle-player-icon');
        if(pIconEl) { 
            let avFile = (typeof window.getCurrentAvatarFile === 'function') ? window.getCurrentAvatarFile() : 'icons/av_mage.png';
            pIconEl.innerHTML = `<img src="${avFile}" class="icon-no-frame" style="width:100%; height:100%; border-radius:8px; object-fit:cover; transform: scale(1.05);">`; 
            pIconEl.style.border = 'none'; pIconEl.style.background = 'transparent'; pIconEl.style.boxShadow = '0 0 15px #00b3ff'; 
        }

        let emContainer = document.getElementById('enemy-mana-container');
        if (emContainer) emContainer.style.display = (enemyType === 'spirit' || enemyType === 'aristocrat') ? 'block' : 'none';
        
        let rContainer = document.getElementById('enemy-rage-container');
        if (rContainer) rContainer.style.display = (enemyType === 'bloodsucker') ? 'block' : 'none';
        
        let efContainer = document.getElementById('player-fear-container');
        if (efContainer) {
            efContainer.style.display = (enemyType === 'aristocrat' || enemyType === 'bloodsucker' || enemyType === 'gerard_boss') ? 'block' : 'none';
            let fBar = document.getElementById('player-fear-bar');
            if (fBar) fBar.style.width = '0%';
        }

        let critW = document.getElementById('crit-warning');
        if (critW) { critW.innerHTML = 'ВНИМАНИЕ! КРИТИЧЕСКАЯ АТАКА! '; critW.style.display = 'none'; }

        let logElement = document.getElementById('battle-log');
        if(logElement) {
            logElement.innerHTML = ''; 
            if (window.battleState.isTutorial) window.logBattle('В небесах разверзся гром! Серебряный дракон дышит пламенем!', '#00ffff');
            else if (window.battleState.playerExhausted) window.logBattle('Враг наложил ИСТОЩЕНИЕ! Приток маны замедлен.', '#ff4d4d');
            else if (enemyType === 'girl') window.logBattle('АУРА СЖИГАНИЯ МАНЫ! Ваш резерв тает!', '#ff6600');
            else if (enemyType === 'gerard_boss') window.logBattle('КРИСТАЛЛ ОКОВ ПУЛЬСИРУЕТ... Решающая битва!', '#ff4d4d');
            else if (enemyType === 'beast') {
                let bs = window.battleState;
                let tips = {
                    boar:   ["КАБАН! БРОСИЛСЯ В АТАКУ! Каждый 3-й ход — таран на 250%.", "#d4af37"],
                    wolf:   ["ВОЛК ВОЕТ! Крит-урон растёт после каждой атаки.", "#aaa"],
                    fox:    ["ЛИС НАХМУРИЛСЯ! 30% шанс увернуться и восстанавливает 3% HP.", "#ff7700"],
                    eagle:  ["ОРЁЛ ВЗМЫВАЕТ! Раз в 4 хода — пикирование × 3!", "#88a3d6"],
                    bear:   ["МЕДВЕДЬ РЫЧИТ! Ниже 40% HP — взбешается (урон × 2)!", "#8b4513"],
                    spider: ["ПАУК! Наносит яд, тикающий 3 хода подряд.", "#6a0dad"]
                };
                let tip = tips[bs.beastId] || ["Зверь рычит и готов к битве!", "#ff8c00"];
                window.logBattle(tip[0], tip[1]);
            }
            else if (enemyType === 'shard') {
                let tips = {
                    pulse:   ["ПУЛЬСИРУЮЩИЙ ОСКОЛОК! Накопит панцирь и взорвёт его в вас.", "#66e0ff"],
                    hungry:  ["АЛЧНЫЙ ОСКОЛОК! Крадёт ваше здоровье при каждом ударе!", "#00ff88"],
                    rage:    ["НЕИСТОВЫЙ ОСКОЛОК! Секунда за секундой становится злее!", "#ff66cc"],
                    prison:  ["ОСКОЛОК-ТЮРЬМА! Замрёт — копит — ОГЛУШИТ!", "#ffaa00"]
                };
                let tip = tips[window.battleState.shardId] || ["Осколок Души вибрирует чистой энергией.", "#00ffff"];
                window.logBattle(tip[0], tip[1]);
            }
            else if (enemyType === 'glouk') window.logBattle('ГЛОУК! Каждая его атака перекачивает жизнь в него и режет ваши макс. ХП. Он укорачивает полосу маны и может запечатать руну «Обжорством». Печать молчания глушит его приёмы!', '#9acd32');
            else if (enemyType === 'intro_cultists') { /* стартовый лог пишет introBattleInit */ }
            else window.logBattle('Сделай первый шаг к врагу', '#88a3d6');
        }
        
        let shieldTimerEl = document.getElementById('battle-shield-timer');
        if(shieldTimerEl) shieldTimerEl.style.display = 'none';

        const introNovCard = document.getElementById('battle-novariy-card');
        if (introNovCard) introNovCard.style.display = 'none';
        // После интро-боя не оставляем его статусы и скрытый контейнер талантов
        // в обычных боях (DOM-узлы общие для всех сражений).
        if (enemyType !== 'intro_cultists') {
            const introEnemyStatus = document.getElementById('intro-enemy-status');
            if (introEnemyStatus) { introEnemyStatus.style.display = 'none'; introEnemyStatus.innerHTML = ''; }
            const introPlayerStatus = document.getElementById('intro-player-status');
            if (introPlayerStatus) { introPlayerStatus.style.display = 'none'; introPlayerStatus.innerHTML = ''; }
            const introTalents = document.getElementById('battle-talents-container');
            if (introTalents) introTalents.style.display = 'flex';
        }
        if (enemyType === 'intro_cultists' && typeof window.introBattleInit === 'function') window.introBattleInit();
        if (typeof window.renderBattleSpells === 'function') window.renderBattleSpells(); 
        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();

        let bNav = document.querySelector('.bottom-nav');
        if(bNav) bNav.style.display = 'none';
        let hHeader = document.querySelector('.hub-header');
        if(hHeader) hHeader.style.display = 'none';
        // Бой живёт внутри #game-hub. Сюжетные сцены (act3HideToDialogue и
        // аналоги) могли спрятать хаб — без этого startBattle откроет вкладку
        // боя под display:none и игрок увидит только фон. CSS #game-hub по
        // умолчанию display:none, поэтому ставим 'flex' (как menu.js), а не ''.
        let hubEl = document.getElementById('game-hub');
        if (hubEl) hubEl.style.display = 'flex';
        if (typeof window.openSubTab === 'function') window.openSubTab('tab-battle');

        window.startCombatTimers();
        if (enemyType === 'intro_cultists' && typeof window.introBattleStartTimers === 'function') window.introBattleStartTimers();
        if(typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();

        if (window.battleState.isTutorial) {
            setTimeout(() => { if (typeof window.showTutorialPrompt === 'function') window.showTutorialPrompt(1); }, 300);
        }

        // === АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО: ПАРА — интро (12.10).
        // БАГ (аудит 20.10): интро открывалось через 600 мс ПОСЛЕ старта боя —
        // враг успевал нанести 1-2 удара по 180 урона, пока игрок читал диалог.
        // Теперь интро играется ДО боя (story_act3_failed.js), а этот вызов —
        // лишь страховка для старта боя мимо сцены (дев-прыжок). ===
        if (enemyType === 'galdik_pair' && !window.act3PairIntroShown && typeof window.act3PairIntro === 'function') {
            setTimeout(() => window.act3PairIntro(), 600);
        }

    } catch (e) { console.error("Ошибка запуска боя:", e); }
};