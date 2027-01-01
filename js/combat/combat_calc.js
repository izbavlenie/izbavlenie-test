// ==========================================
// КАЛЬКУЛЯЦИЯ УРОНА И ПРИМЕНЕНИЕ РУН (js/combat/combat_calc.js)
// Математика заклинаний, затраты маны и расчет брони
// ==========================================

window.getSpellManaCost = function(spellId) {
    if (spellId === 'dev_kill' || spellId === 'potion_small_heal' || spellId === 'tut_strike' || spellId === 'tut_constanta' || spellId === 'tut_meteor') return 0; 

    if (typeof window.introBattleGetSpell === 'function') {
        const introDef = window.introBattleGetSpell(spellId);
        if (introDef) return introDef.cost;
    }
    
    const epics = ['constanta', 'stun_undead', 'anti_undead', 'mind_control', 'release'];
    const rares = ['shield', 'heal', 'firestorm', 'blind', 'spirit'];

    // Заклинания инквизиции: обычные — по цене редких, особые (позже) — эпик.
    if (window.InqSpellsDB && window.InqSpellsDB[spellId]) {
        return window.InqSpellsDB[spellId].tier === 1 ? 45 : 85;
    }

    if (epics.includes(spellId)) return 85;
    if (rares.includes(spellId)) return 45;
    return 15;
};

// === МИНУС-РЕЗИСТ (механика гл. 3+): положительное сопротивление режет
// входящий урон линейно; ОТРИЦАТЕЛЬНОЕ — амплифицирует его всё сильнее,
// чем глубже минус (по мотивам брони в Dota): −30% → ×1,6; −50% → ×2;
// −100% → ×3. Пол — −150% (×4), дальше не растёт.
window.calcResistMultiplier = function (resistPct) {
    let r = Number(resistPct) || 0;
    if (r >= 0) return 1 - r;
    return 1 + Math.min(1.5, Math.abs(r)) * 2;
};

window.castSpell = function(spellId) {
    try {
        if (!window.battleState || !window.battleState.active) return;
        // Паралич не даёт кастовать: кнопки в UI уже заблокированы (кроме
        // dev_kill), это страховка от вызовов castSpell в обход интерфейса.
        if (window.battleState.playerParalyzed && spellId !== 'dev_kill') return;

        // === ТРИ ГАЛДИКА: Мармас читает касты игрока («Зеркало служения»),
        // счётчик уходит в «доклад» для «Уроков наблюдателя» настоящего. ===
        if (window.battleState.enemyType === 'galdik_fake') {
            window.battleState.lastPlayerSpell = spellId;
            window.battleState.marmasSpellUse = window.battleState.marmasSpellUse || {};
            window.battleState.marmasSpellUse[spellId] = (window.battleState.marmasSpellUse[spellId] || 0) + 1;
        }
        if ((window.battleState.marmasHealBlock || 0) > 0 && (spellId === 'heal' || spellId === 'inq_litany_heal')) {
            // БАГ (аудит 20.10): счётчик списывался И здесь, И в конце хода врага
            // (combat_core.js:931) → заявленные «2 хода без лечения» давали
            // ~1 заблокированный каст, а «Зеркало служения» (combat_core.js:975,
            // marmasHealBlock = 2 каждый 3-й удар) вообще не давало блоку спасть,
            // если игрок пробовал лечиться каждый ход. Счётчик живёт по ходам
            // врага — здесь только блокируем каст.
            if (typeof window.logBattle === 'function') window.logBattle(`«Разоблачение плоти»: лечение не действует! (ходов: ${window.battleState.marmasHealBlock})`, '#88ccee');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            return;
        }
        if ((window.battleState.trueHealBlock || 0) > 0 && (spellId === 'heal' || spellId === 'inq_litany_heal')) {
            window.battleState.trueHealBlock--;
            if (typeof window.logBattle === 'function') window.logBattle(`«Уроки наблюдателя»: лечение не действует! (ходов: ${window.battleState.trueHealBlock})`, '#88ccee');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            return;
        }

        // === SPECIALS: Чудо Гвендины — «свет не терпит жадности» ===
        // Бан лечения на N ходов (включает self-cast чуда и зелья; зелья — в combat_items).
        // Счётчик спадает в тик-обработке конца хода, не при касте.
        if ((window.battleState.miracleHealBanTurns || 0) > 0 &&
            (spellId === 'heal' || spellId === 'inq_litany_heal' || spellId === 'inq_miracle') &&
            spellId !== 'dev_kill') {
            if (typeof window.logBattle === 'function') window.logBattle(`«Чудо Гвендины»: свет запрещает лечение! (ходов: ${window.battleState.miracleHealBanTurns})`, '#ffd28a');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            return;
        }

        // === SPECIALS: Взгляд Гвендины — заклинания запрещены (только обычная атака и предметы) ===
        if ((window.battleState.gazeSpellBanTurns || 0) > 0 && spellId !== 'base' && spellId !== 'dev_kill') {
            if (typeof window.logBattle === 'function') window.logBattle(`«Взгляд Гвендины»: вам запрещены заклинания — только Магический удар и предметы! (ходов: ${window.battleState.gazeSpellBanTurns})`, '#e0a0ff');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            return;
        }

        // === SPECIALS: Лесной собор — повторный каст и призыв духа заблокированы, пока активен ===
        if ((window.battleState.cathedralTurns || 0) > 0 && spellId === 'inq_cathedral') {
            if (typeof window.logBattle === 'function') window.logBattle(`«Лесной собор» уже обрушивается на врага — повторный каст невозможен!`, '#88cc88');
            return;
        }
        if ((window.battleState.cathedralTurns || 0) > 0 && spellId === 'spirit') {
            if (typeof window.logBattle === 'function') window.logBattle(`Лозы собора душат призыв — духа сейчас не позвать!`, '#88cc88');
            return;
        }

        // === БАЛ (финал акта 1): сценарные бои — свои руны и своя логика ===
        let bsBall = window.battleState;
        // Наглый дворянин: доступен только «Магический удар» — и он решает исход.
        if (bsBall.enemyType === 'ball_noble') {
            if (spellId !== 'ball_strike') {
                if (typeof window.logBattle === 'function') window.logBattle(`Здесь уместен только один ответ — магический удар.`, '#ffaa00');
                return;
            }
            if (Date.now() < bsBall.spellCooldown) return;
            bsBall.spellCooldown = Date.now() + 1000;
            bsBall.enemyHp = 0;
            if (typeof window.logBattle === 'function') window.logBattle(`<b>Удар, какого он совсем не ждал</b>, срывает дворянина с ног!`, '#ffd700');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
            return;
        }
        // Бой ЗА Барто: вместо заклинаний Избавителя — три способности Барто.
        if (bsBall.bartoFight) {
            if (Date.now() < bsBall.spellCooldown || bsBall.playerParalyzed) return;
            let capB = (typeof bsBall.manaCap === 'number' && bsBall.manaCap > 0) ? bsBall.manaCap : 100;
            if (spellId === 'barto_spear') {
                if (bsBall.mana < 40) {
                    if (typeof window.logBattle === 'function') window.logBattle(`Недостаточно маны! Требуется 40%.`, '#ffaa00');
                    return;
                }
                bsBall.mana -= 40;
                let dmg = Math.max(120, Math.floor(bsBall.enemyMaxHp * 0.12));
                bsBall.enemyHp = Math.max(0, bsBall.enemyHp - dmg);
                bsBall.bartoSpearDmg = dmg;
                bsBall.bartoSpearStacks = Math.min(3, (bsBall.bartoSpearStacks || 0) + 1);
                bsBall.bartoSpearTurns = 3;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>КОПЬЁ СВЕТА!</b> <b style="color:#00ffcc;">${dmg}</b> урона! Вера кипит в Барто — раны Кассиана будут кровоточить (${bsBall.bartoSpearStacks}/3).`, '#00ffcc');
            } else if (spellId === 'barto_faith') {
                if (bsBall.mana < 30) {
                    if (typeof window.logBattle === 'function') window.logBattle(`Недостаточно маны! Требуется 30%.`, '#ffaa00');
                    return;
                }
                bsBall.mana -= 30;
                let heal = Math.floor((Number(bsBall.playerMaxHp) || 0) * 0.30);
                bsBall.playerHp = Math.min(bsBall.playerMaxHp, bsBall.playerHp + heal);
                bsBall.mana = capB;
                bsBall.playerFaithShieldTurns = 1;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>ЛЕЧЕНИЕ ЧИСТОЙ ВЕРЫ!</b> Восстановлено <b style="color:#00ff00;">${heal}</b> ХП, мана до краёв, следующий удар слабее на 15%.`, '#ffd700');
            } else if (spellId === 'barto_touch') {
                if (bsBall.mana < 25) {
                    if (typeof window.logBattle === 'function') window.logBattle(`Недостаточно маны! Требуется 25%.`, '#ffaa00');
                    return;
                }
                bsBall.mana -= 25;
                bsBall.grayManaBurnTurns = 2;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>БОЖЕСТВЕННОЕ ПРИКОСНОВЕНИЕ!</b> Мана Кассиана загорается — 2 хода будет сгорать, причиняя боль.`, '#ffcc66');
            } else {
                if (typeof window.logBattle === 'function') window.logBattle(`Этот бой ведёт Барто — доступны только его способности.`, '#ffaa00');
                return;
            }
            bsBall.spellCooldown = Date.now() + 1000;
            bsBall.hasPlayerAttacked = true;
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (typeof window.renderBattleSpells === 'function') window.renderBattleSpells();
            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
            return;
        }

        // === ВВОДНЫЙ ЭПИЗОД «Сон»: бой с культистами — свой каст-контроллер (story_intro.js). ===
        if (bsBall.enemyType === 'intro_cultists') {
            if (typeof window.introBattleCastSpell === 'function') window.introBattleCastSpell(spellId);
            return;
        }

        // «Обжорство» Глоука: запечатанная руна отказывается работать
        // (визуально — красный замок на руне, см. combat_ui.js).
        if (spellId !== 'dev_kill' && (window.battleState.lockedSpellTurns || 0) > 0 && window.battleState.lockedSpellId === spellId) {
            let spObj = (typeof window.getSpellObjectById === 'function') ? window.getSpellObjectById(spellId) : null;
            let lockedName = (spObj && spObj.name) || spellId;
            if (typeof window.logBattle === 'function') window.logBattle(`<b>Обжорство!</b> Руна «${lockedName}» запечатана глоткой чудовища (ещё ${window.battleState.lockedSpellTurns} ход.).`, '#ff8800');
            return;
        }

        let baseReq = window.getSpellManaCost(spellId);
        
        // Манапул делает ману "плотнее", снижая процентный порог для каста
        let poolMult = 1 + (((window.spellLevels && window.spellLevels['mana_pool']) || 1) - 1) * 0.25;
        let percentCost = baseReq / poolMult;
        // «Посох Третьего Порядка» (квест Люциана): цена всех заклинаний +15%
        if (window.staffEnchant === 'order3') percentCost *= 1.15;

        // Квест «Подопытный»: ЛЮБОЕ заклинание в бою с ослеплённым стражником —
        // провокация (ветка «выдержать 3 удара молча» закрывается).
        if (window.battleState.enemyType === 'lucian_soldier' && !window.battleState.lucianSoldierProvoked) {
            window.battleState.lucianSoldierProvoked = true;
            if (typeof window.logBattle === 'function') window.logBattle(`Магия! Стражник взревев, бросается с новой яростью!`, '#ff4d4d');
        } 
        
        if (!window.battleState.isTutorial) {
            if (spellId !== 'dev_kill' && Date.now() < window.battleState.spellCooldown) return; 
            if (spellId !== 'dev_kill' && window.battleState.mana < percentCost) {
                if (typeof window.logBattle === 'function') window.logBattle(`Недостаточно маны! Требуется ${Math.ceil(percentCost)}%.`, '#ffaa00');
                return;
            }
        }

        if (window.battleState.isTutorial) {
            if (spellId === 'tut_strike') {
                let dmg = 4500;
                window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - dmg);
                window.battleState.mana = 100;
                if (typeof logBattle === 'function') logBattle(`<b>Магический шквал</b> сотрясает чешую дракона! Нанесено <b style="color:#ffd700;">${dmg}</b> урона!`, '#ffd700');
                window.battleState.tutorialStep = 2;
                if (typeof updateBattleUI === 'function') updateBattleUI();
                setTimeout(() => { if (typeof window.showTutorialPrompt === 'function') window.showTutorialPrompt(2); }, 400);
                return;
            } 
            else if (spellId === 'tut_constanta') {
                window.battleState.constantActive = true;
                window.battleState.mana = 100;
                if (typeof logBattle === 'function') logBattle(`<b>Абсолютная Константа</b> разворачивает барьер предков!`, '#00ffff');
                if (typeof updateBattleUI === 'function') updateBattleUI();
                setTimeout(() => {
                    let dmg = 1;
                    window.battleState.playerHp -= dmg;
                    window.battleState.constantActive = false;
                    if (typeof logBattle === 'function') logBattle(`Пламя дракона разбилось о Константу! Получено всего <b style="color:#00ffcc;">${dmg}</b> урона!`, '#00ffcc');
                    window.battleState.tutorialStep = 3;
                    window.battleState.mana = 100;
                    if (typeof updateBattleUI === 'function') updateBattleUI();
                    setTimeout(() => { if (typeof window.showTutorialPrompt === 'function') window.showTutorialPrompt(3); }, 600);
                }, 800);
                return;
            } 
            else if (spellId === 'tut_meteor') {
                let dmg = 12000;
                window.battleState.enemyHp = 0;
                window.battleState.mana = 100;
                if (typeof logBattle === 'function') logBattle(`<b>Карающий метеорит</b> падает с небес, испепеляя Дракона! Нанесено <b style="color:#ff0000;">${dmg}</b> урона!`, '#ff4d4d');
                if (typeof updateBattleUI === 'function') updateBattleUI();
                if (typeof checkBattleEnd === 'function') checkBattleEnd();
                return;
            }
        }

        // Запоминаем текущий объем маны для расчетов (с учетом прокачки Манапула!)
        let realManaWeight = Number(window.battleState.mana) * poolMult;

        let armorStats = typeof window.getTotalArmor === 'function' ? window.getTotalArmor() : { extraDmg: 0 };
        let baseDmg = 100 + (Number(armorStats.extraDmg) || 0);
        
        let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : "Защитник";
        let safeMagicLvl = typeof window.magicLevel !== 'undefined' ? (window.magicLevel || 1) : 1;
        let magicMultiplier = 1 + ((safeMagicLvl - 1) * 0.05);
        // === «Посох слабой помощи» (лавка Люциана, гл. 3): +5% к эффективности
        // заклинаний — урон, лечение и длительность Ослепления (magicMultiplier);
        // инквизиционные ветки ниже — staffEffMult. 'student' — старая стойка
        // особняка (скрыта, значение оставлено для старых тестовых сейвов). ===
        let staffEffMult = (window.staffEnchant === 'student' || window.staffEnchant === 'minor') ? 1.05 : 1;
        let pEqCast = typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : (typeof playerEquipped !== 'undefined' ? playerEquipped : null);
        if (pEqCast && pEqCast.ring === 'ring_memory') staffEffMult *= 1.05;
        let kirtleCast = !!(pEqCast && pEqCast.body === 'chapel_kirtle');
        if (staffEffMult > 1) magicMultiplier *= staffEffMult;
        let setMultiplier = (typeof window.isFullSetEquipped === 'function' && window.isFullSetEquipped(sClass)) ? 1.1 : 1.0;
        
        let sLvl = (window.spellLevels && window.spellLevels[spellId]) ? window.spellLevels[spellId] : 1;
        let spellMultiplier = typeof window.getSpellMultiplier === 'function' ? window.getSpellMultiplier(spellId) : (1 + (sLvl - 1) * 0.1); 
        
        let pieceBonus = 1.0;
        if (spellId === 'base') {
            let piecesCount = typeof window.getSetPiecesCount === 'function' ? window.getSetPiecesCount(sClass) : 0;
            if (typeof piecesCount === 'number') pieceBonus = 1 + (piecesCount * 0.02);
        }
        
        // Урон/эффект напрямую зависит от того, сколько маны мы накопили перед кастом
        let damage = Math.floor(baseDmg * (realManaWeight / 100) * magicMultiplier * setMultiplier * spellMultiplier * pieceBonus);
        if (isNaN(damage)) damage = 0; 

        // Таланты урона не должны срабатывать на лечении и баффах.
        const noDamageSpells = ['heal', 'shield', 'constanta', 'spirit', 'inq_grove'];
        const isDamagingSpell = noDamageSpells.indexOf(spellId) === -1;
        if (typeof window.calculatePlayerDamageWithTalents === 'function' && isDamagingSpell) {
            damage = window.calculatePlayerDamageWithTalents(damage);
        }

        // === ЖЕРАР, 2-я фаза: «Проклятие Слабости» реально режет урон ===
        if (isDamagingSpell && window.battleState.enemyType === 'gerard_boss' &&
            window.battleState.gerardPhase2 && window.battleState.gerardCurse === 'dmg' && damage > 0) {
            damage = Math.max(1, Math.floor(damage * 0.75));
        }
        // === ЖЕРАР: подготовленное отражение следующей атаки ===
        if (isDamagingSpell && window.battleState.enemyType === 'gerard_boss' &&
            window.battleState.gerardReflectActive && damage > 0) {
            window.battleState.gerardReflectActive = false;
            let reflectDmg = Math.max(1, Math.floor(damage * 0.3));
            window.battleState.playerHp = Math.max(0, window.battleState.playerHp - reflectDmg);
            if (typeof window.logBattle === 'function') window.logBattle(`Жерар отразил часть удара: <b style="color:#ff00ff;">−${reflectDmg}</b> ХП!`, '#ff00ff');
            if (window.battleState.playerHp <= 0 && typeof window.checkBattleEnd === 'function') {
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                window.checkBattleEnd();
            }
        }

        // === ПАРА (galdik_pair): окно расхождения (+40% к урону) ===
        if (window.battleState.enemyType === 'galdik_pair' && window.battleState.pairVulnerable && damage > 0) {
            let pairBonus = Math.floor(damage * 0.4);
            damage += pairBonus;
            window.battleState.pairVulnerable = false;
            window.battleState.pairVulnTurns = 0;
            if (typeof window.logBattle === 'function') window.logBattle(`Расхождение используете: <b style="color:#ffb347;">+${pairBonus}</b> урона!`, '#ffb347');
        }

        if (window.battleState.playerBlindTurns > 0 && spellId !== 'dev_kill' && spellId !== 'heal' && spellId !== 'shield' && spellId !== 'constanta' && spellId !== 'spirit') {
            window.battleState.playerBlindTurns--;
            if (typeof window.logBattle === 'function') window.logBattle(`Вы ослеплены! Магия ушла в молоко.`, '#ccc');
            window.battleState.spellCooldown = Date.now() + 1000; 
            window.battleState.mana = (window.battleState.wineManaTurns > 0) ? window.battleState.mana : 0; // Сброс маны даже при промахе (вино держит пик)
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI(); 
            return;
        }

        if (window.battleState.playerMindControlTurns > 0 && spellId !== 'dev_kill' && spellId !== 'heal' && spellId !== 'shield' && spellId !== 'constanta' && spellId !== 'spirit') {
            window.battleState.playerMindControlTurns--;
            let selfDmg = damage;
            if (spellId === 'firestorm') selfDmg = Math.floor(selfDmg * (1.8 + Math.min(0.65, sLvl * 0.02)));
            if (spellId === 'anti_undead') selfDmg = Math.floor(selfDmg * (3.0 + Math.min(0.65, sLvl * 0.02)));
            
            let magResLvl = (window.spellLevels && window.spellLevels['magic_resist']) ? window.spellLevels['magic_resist'] : 1;
            let resistPct = Math.min(0.60, (magResLvl - 1) * 0.03); 
            selfDmg = Math.floor(selfDmg * (1 - resistPct));
            
            window.battleState.playerHp -= selfDmg;
            if (typeof window.logBattle === 'function') window.logBattle(`Ваш разум под контролем! Вы бьете себя на <b style="color:#ff4d4d;">${selfDmg}</b> урона!`, '#ff4d4d');
            window.battleState.spellCooldown = Date.now() + 1000; 
            window.battleState.mana = (window.battleState.wineManaTurns > 0) ? window.battleState.mana : 0; // Сброс маны (вино держит пик)
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
            return;
        }

        // === SPECIALS: Светозарная фаланга — побочка «промахи следующих атак» ===
        // Шанс растёт со спамом фаланги (30→45→60→75% кап); счётчик до конца боя.
        // Промахивается только наступательные действия (base + урон-заклинания),
        // не на лечении/баффах. Мана тратится, урон не наносится.
        if ((window.battleState.phalanxMissTurns || 0) > 0 && spellId !== 'dev_kill') {
            const phalanxOffensive = ['base', 'firestorm', 'anti_undead', 'stun_undead', 'release', 'inq_phalanx', 'inq_gaze', 'inq_cathedral'];
            if (phalanxOffensive.includes(spellId)) {
                if (Math.random() < window.battleState.phalanxMissChance) {
                    window.battleState.phalanxMissTurns--;
                    if (typeof window.logBattle === 'function') window.logBattle(`Светозарная фаланга ослепляет вас — <b style="color:#ff7700;">промах!</b> (осталось попыток: ${window.battleState.phalanxMissTurns})`, '#ff7700');
                    window.battleState.spellCooldown = Date.now() + 1000;
                    window.battleState.mana = (window.battleState.wineManaTurns > 0) ? window.battleState.mana : 0;
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                    return;
                }
            }
        }

        // 07.12: Кровопийца тоже дух — в туманной фазе магия проходит сквозь него,
        // а не только меняет его атаку (та же ethereal-механика, что у spirit).
        let isEthereal = ((window.battleState.enemyType === 'spirit' || window.battleState.enemyType === 'bloodsucker') && window.battleState.etherealTurns > 0);
        if (isEthereal && spellId !== 'dev_kill' && ['base', 'stun_undead', 'firestorm', 'anti_undead', 'release'].includes(spellId)) {
            damage = 0;
            if (typeof window.logBattle === 'function') window.logBattle(`Магия проходит сквозь бесплотного духа, не причиняя вреда!`, '#88a3d6');
        }

        let constantaTriggered = false;
        if (damage > 0 && window.battleState.enemyType === 'beast' && spellId !== 'dev_kill') {
            // Пассивки зверей: thick_fur (медведь/кабан) и dodge (лис/паук/орёл)
            let bId = window.battleState.beastId || 'boar';
            if (window.battleState.beastDodgeNext) {
                window.battleState.beastDodgeNext = false;
                let mitig = Math.floor(damage * 0.55);
                damage = Math.max(1, damage - mitig);
                if (typeof window.logBattle === 'function') window.logBattle(`Зверь заметно ослабил ваш удар! −${mitig} урона`, '#ff7700');
            }
            if (bId === 'bear' || bId === 'boar') {
                // thick_fur / armor: 22% урон
                let fur = Math.floor(damage * 0.22);
                damage = Math.max(1, damage - fur);
                if (typeof window.logBattle === 'function') window.logBattle(`Густая шерсть/броня поглощает <b>${fur}</b> урона!`, '#a6a6a6');
            }
            if (bId === 'eagle') {
                // Орёл спорит: 15% резист к магии
                let res = Math.floor(damage * 0.15);
                damage = Math.max(1, damage - res);
            }
        }

        if (damage > 0 && window.battleState.enemyType === 'shard' && spellId !== 'dev_kill') {
            let shA = window.battleState.shardAbility || 'pulse';
            if (shA === 'paralyze' && window.battleState.shardChargeTurn && window.battleState.shardChargeTurn >= 2) {
                // осколок-тюрьма в фазе замирания защищается: +15% резиста
                let res = Math.floor(damage * 0.15);
                damage = Math.max(1, damage - res);
            }
        }

        if (damage > 0 && window.battleState.enemyType === 'arena' && spellId !== 'dev_kill') {
            if (window.battleState.botConstantActive) {
                damage = 1;
                window.battleState.botConstantActive = false;
                constantaTriggered = true;
                if (typeof window.logBattle === 'function') window.logBattle(`Константа фантома сводит ваш урон к 1!`, '#d4af37');
            } else {
                if (window.battleState.botShieldTurns > 0) {
                    damage = Math.floor(damage * 0.5);
                    window.battleState.botShieldTurns--;
                    if (typeof window.logBattle === 'function') window.logBattle(`Барьер фантома поглотил половину урона!`, '#00b3ff');
                }
                if (window.battleState.botSpiritActive) {
                    let absorbed = Math.floor(damage * 0.3);
                    window.battleState.botSpiritAbsorbed = (window.battleState.botSpiritAbsorbed || 0) + absorbed;
                    damage -= absorbed;
                    if (typeof window.logBattle === 'function') window.logBattle(`Дух фантома впитывает ${absorbed} урона!`, '#88a3d6');
                }
            }
        }

        // === Эликсир ярости: +25% к урону заклинаний, пока действует бафф ===
        if (window.battleState.playerRageBuffTurns > 0 && spellId !== 'dev_kill') {
            damage = Math.floor(damage * 1.25);
        }

        // === Клеймо ереси (инквизиция): помеченный враг получает +25% урона от игрока ===
        if (window.battleState.enemyMarkTurns > 0 && damage > 0) {
            damage = Math.floor(damage * (1 + 0.25 * (kirtleCast ? 1.1 : 1)));
        }

        // Мармас-зеркало (12.12): повтор одного заклинания подряд он «перенимает»
        // и гасит — бой про смену тактики, а не про спам одной кнопки.
        if (window.battleState.enemyType === 'galdik_fake' && damage > 0) {
            const lastS = window.battleState.marmasLastSpell || '';
            const rep = (spellId === lastS) ? ((window.battleState.marmasRepeat || 1) + 1) : 1;
            window.battleState.marmasLastSpell = spellId;
            window.battleState.marmasRepeat = rep;
            if (rep >= 2) {
                damage = Math.floor(damage * (rep === 2 ? 0.65 : 0.45));
                if (typeof window.logBattle === 'function') window.logBattle(rep === 2 ? '<b>Мармас:</b> «Интересно... значит, ты держишься на этом». Урон повтора снижен.' : '<b>Мармас:</b> «Я вижу тебя насквозь». Повтор почти не работает.', '#b366ff');
            }
        }

        switch(spellId) {
            case 'dev_kill':
                window.battleState.enemyHp = 0; 
                if (typeof window.logBattle === 'function') window.logBattle(`<b>ПЕРСТ СМЕРТИ (Dev)</b>! Тьма поглощает врага мгновенно.`, '#ff4d4d'); 
                break;

            case 'base':
                // 09.12: Защитник под щитом бьёт сильнее — щит не только защищает.
                if (window.battleState.shieldEndTime > Date.now() && ((window.selectedClass || (typeof selectedClass !== 'undefined' ? selectedClass : '')) === 'Защитник')) {
                    damage = Math.floor(damage * 1.85);
                }
                if (damage > 0 || constantaTriggered || !isEthereal) {
                    window.battleState.enemyHp -= damage; 
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Магический удар</b>! Нанесено <b style="color:#ffcc00;">${damage}</b> урона.`, '#fff');
                }
                break;
            
            case 'shield':
                window.battleState.shieldArmorBonus = sLvl * 0.10; 
                let duration = (12000 * (realManaWeight / 100)) * magicMultiplier * setMultiplier * spellMultiplier; 
                window.battleState.shieldEndTime = Date.now() + duration; window.battleState.shieldBlockReady = true; 
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Элементарный щит</b> на ${(duration/1000).toFixed(1)} сек! Защита усилена.`, '#00ffcc'); 
                break;
            
            case 'constanta':
                let cSuccess = true;
                // Константа не должна гарантированно гасить удары сильных врагов:
                // против всех «опасных» типов действует шанс, растущий с уровнем.
                let cGatedTypes = ['elite', 'spirit', 'arena', 'aristocrat', 'bloodsucker', 'gerard_boss', 'girl', 'invoker', 'road'];
                if (cGatedTypes.includes(window.battleState.enemyType)) {
                    let chance = 0.40 + ((sLvl - 1) * 0.05);
                    if (chance > 0.80) chance = 0.80;
                    if (Math.random() > chance) { cSuccess = false; }
                }
                if (cSuccess) {
                    window.battleState.constantActive = true; 
                    if (typeof window.logBattle === 'function') window.logBattle(`Активирована <b>Константа</b>! Урон следующей атаки сведен к 1.`, '#d4af37'); 
                } else {
                    window.battleState.constantPartial = true;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Константа</b> треснула, но ослабила удар вдвое!`, '#ff4d4d'); 
                }
                break;
            
            case 'heal':
                let healPct = 0.35 + ((sLvl - 1) * 0.05);
                let healAmt = Math.floor(window.battleState.playerMaxHp * healPct * (realManaWeight / 100) * magicMultiplier * setMultiplier * spellMultiplier);
                if (isNaN(healAmt)) healAmt = 0;
                // Потолок: один каст не может вернуть больше 40% макс. HP
                healAmt = Math.min(healAmt, Math.floor(window.battleState.playerMaxHp * 0.60));
                let hpBeforeHeal = window.battleState.playerHp;
                window.battleState.playerHp = Math.min(window.battleState.playerMaxHp, window.battleState.playerHp + healAmt); 
                let actuallyHealed = window.battleState.playerHp - hpBeforeHeal;
                let overheal = healAmt - actuallyHealed;
                if (typeof window.logBattle === 'function') window.logBattle(`Восстановлено <b style="color:#00ff00;">${actuallyHealed}</b> ХП.`, '#00ff00'); 
                // Фолиант Света и Крови: избыточное лечение становится временной бронёй.
                if (overheal > 0 && typeof window.hasArenaTome === 'function' && window.hasArenaTome('tome_light_blood')) {
                    window.battleState.overhealArmor = (window.battleState.overhealArmor || 0) + overheal;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Свет и Кровь:</b> избыток лечения стал бронёй (+${overheal}).`, '#ffd28a');
                }
                break;
            
            case 'inq_brand': {
                let brandTurns = Math.ceil(3 * staffEffMult);
                window.battleState.enemyMarkTurns = brandTurns;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Клеймо ереси!</b> Враг помечен: +25% урона от ваших атак (ходов: ${brandTurns}).`, '#d4af37');
                break;
            }

            case 'inq_litany_def': {
                let litTurns = Math.ceil(3 * staffEffMult);
                window.battleState.playerLitanyTurns = litTurns;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Литания стойкости!</b> Молитва укрепляет тело: +30% брони (ходов: ${litTurns}).`, '#d4af37');
                break;
            }

            case 'inq_litany_heal': {
                let regTurns = Math.ceil(3 * staffEffMult);
                window.battleState.playerRegenTurns = regTurns;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Литания света!</b> Свет затягивает раны: +8% здоровья в конце каждого хода (ходов: ${regTurns}).`, '#00ff88');
                break;
            }

            case 'inq_silence': {
                let silTurns = Math.ceil(2 * staffEffMult * (kirtleCast ? 1.1 : 1));
                window.battleState.enemySilencedTurns = silTurns;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Печать молчания!</b> Враг лишён особых способностей (ходов: ${silTurns}) — только грубая сила.`, '#d4af37');
                break;
            }

            case 'inq_grove': {
                // Повторный каст не должен копить максимум HP: снимаем прошлый бонус.
                if (window.battleState.playerGroveBonus > 0) {
                    window.battleState.playerMaxHp -= window.battleState.playerGroveBonus;
                    if (window.battleState.playerHp > window.battleState.playerMaxHp) window.battleState.playerHp = window.battleState.playerMaxHp;
                }
                let groveBonus = Math.floor(window.battleState.playerMaxHp * 0.15 * staffEffMult * (kirtleCast ? 1.1 : 1));
                window.battleState.playerMaxHp += groveBonus;
                window.battleState.playerHp += groveBonus;
                window.battleState.playerGroveBonus = groveBonus;
                window.battleState.playerGroveTurns = 4;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Благословение чащи!</b> Плоть крепка: +${groveBonus} к макс. здоровью (4 хода).`, '#00ff88');
                break;
            }

            // === SPECIALS: особые заклинания инквизиции (tier-3 Льюиса) ===

            case 'inq_phalanx': {
                if (damage > 0 || constantaTriggered || !isEthereal) {
                    // Чистый урон: в этот момент брони врага в игре нет — кладём напрямую.
                    window.battleState.enemyHp -= damage;
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Светозарная фаланга!</b> Чистый урон <b style="color:#ffcc00;">${damage}</b>.`, '#fff');
                }
                // Побочка: растущий шанс промаха следующих 5 атак (спам бьёт по себе).
                window.battleState.phalanxCasts = (window.battleState.phalanxCasts || 0) + 1;
                window.battleState.phalanxMissChance = Math.min(0.75, 0.30 + 0.15 * (window.battleState.phalanxCasts - 1));
                window.battleState.phalanxMissTurns = 5;
                if (typeof window.logBattle === 'function') window.logBattle(`Фаланга слепит вас: шанс промаха <b style="color:#ff7700;">${Math.round(window.battleState.phalanxMissChance * 100)}%</b> на следующие 5 атак.`, '#ff7700');
                break;
            }

            case 'inq_anathema': {
                window.battleState.anathemaTurns = Math.ceil(3 * staffEffMult);
                window.battleState.anathemaReflect = 0.40;
                // Особые атаки врага не срабатывают (тот же механизм, что у Печати молчания).
                window.battleState.enemySilencedTurns = Math.max(window.battleState.enemySilencedTurns || 0, window.battleState.anathemaTurns);
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Анафема!</b> Враг отлучён: 40% наносимого им урона возвращается ему, особые атаки запрещены (ходов: ${window.battleState.anathemaTurns}).`, '#d4af37');
                break;
            }

            case 'inq_miracle': {
                window.battleState.playerHp = window.battleState.playerMaxHp;
                window.battleState.playerImmuneTurns = 1;
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Чудо Гвендины!</b> Здоровье полностью восстановлено, урон не действует 1 ход.`, '#fff8dc');
                // Побочка: бан лечения на N ходов, окно растёт со спамом (вкл. само чудо).
                window.battleState.miracleCasts = (window.battleState.miracleCasts || 0) + 1;
                window.battleState.miracleHealBanTurns = 3 + window.battleState.miracleCasts; // 4, 5, ...
                if (typeof window.logBattle === 'function') window.logBattle(`Свет не терпит жадности: лечение запрещено на <b style="color:#ffd28a;">${window.battleState.miracleHealBanTurns}</b> хода.`, '#ffd28a');
                break;
            }

            case 'inq_gaze': {
                let gazeSelfDmg = Math.floor((Number(window.battleState.enemyDmg) || 0) * 1.5);
                window.battleState.enemyHp -= gazeSelfDmg;
                window.battleState.enemyStunTurns += 1; // враг теряет ход
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Взгляд Гвендины!</b> Враг обращает усиленный удар на себя: <b style="color:#ff4d4d;">${gazeSelfDmg}</b> урона и теряет ход.`, '#e0a0ff');
                // Побочка: бан заклинаний игрока (только base + предметы), окно растёт со спамом.
                window.battleState.gazeCasts = (window.battleState.gazeCasts || 0) + 1;
                window.battleState.gazeSpellBanTurns = 2 + window.battleState.gazeCasts; // 3, 4, ...
                if (typeof window.logBattle === 'function') window.logBattle(`Богиня смотрит и в вас: заклинания запрещены на <b style="color:#e0a0ff;">${window.battleState.gazeSpellBanTurns}</b> хода.`, '#e0a0ff');
                break;
            }

            case 'inq_cathedral': {
                // Буря корних: DoT-тики в конце хода врага; урон врага −20% пока длится.
                window.battleState.cathedralTurns = Math.ceil(3 * staffEffMult);
                window.battleState.cathedralTickDmg = Math.floor(damage * 0.60);
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Лесной собор!</b> Корни обрушатся тремя ударами по <b style="color:#88cc88;">${window.battleState.cathedralTickDmg}</b>; урон врага −20% (ходов: ${window.battleState.cathedralTurns}).`, '#88cc88');
                // Побочка: лозы пьют ману (−15% в конце хода) — обрабатывается в тик-блоке.
                break;
            }

            case 'stun_undead':
                if (damage > 0 || constantaTriggered || !isEthereal) {
                    if (window.battleState.enemyType === 'undead' || window.battleState.enemyType === 'elite' || window.battleState.enemyType === 'spirit') {
                        // 09.12: без убывающей отдачи «Изгнание» держало врага в вечном
                        // стане (2 хода за каждый каст при одном потерянном ходе врага).
                        // Теперь при повторе подряд: 2 → 1 → 0; окно сбрасывается за 9 с.
                        const nowStun = Date.now();
                        let stunChain = (nowStun - (window.battleState.__lastStunAt || 0) < 9000) ? ((window.battleState.__stunChain || 0) + 1) : 1;
                        window.battleState.__lastStunAt = nowStun;
                        window.battleState.__stunChain = stunChain;
                        let stunDur = stunChain >= 3 ? 0 : (stunChain === 2 ? 1 : 2);
                        window.battleState.enemyStunTurns = Math.max(window.battleState.enemyStunTurns || 0, stunDur);
                        window.battleState.attackCount = 0;
                        window.battleState.nextHitIsCrit = false;
                        if (stunDur < 2 && typeof window.logBattle === 'function') window.logBattle(stunDur === 1 ? 'Нежить сопротивляется: оглушение короче (1 ход).' : 'Нежить вырывается из изгнания — оглушения больше нет.', '#88a3d6');

                        let extraDmg = Math.floor(damage * 0.5 + 100 * spellMultiplier * (realManaWeight / 100));
                        window.battleState.enemyHp -= extraDmg;
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Изгнание</b>! Враг оглушен. Нанесено <b style="color:#ffff00;">${extraDmg}</b> доп. урона!`, '#ffff00');
                        // «Посох Третьего Порядка»: святой свет жжёт оглушённую нечисть
                        if (window.staffEnchant === 'order3') {
                            window.battleState.enemyBurnTurns = 2;
                            window.battleState.enemyBurnDmg = 100;
                            if (typeof window.logBattle === 'function') window.logBattle(`Посох Третьего Порядка: оглушённая нечисть горит <b>святым светом</b> (100 урона в конце её хода, 2 хода)!`, '#ffee88');
                        }
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`Изгнание не подействовало.`, '#88a3d6'); 
                    }
                }
                break;
            
            case 'firestorm':
                if (damage > 0 || constantaTriggered || !isEthereal) {
                    let fsMult = 1.55 + (sLvl * 0.07);
                    damage = Math.floor(damage * fsMult); 
                    window.battleState.enemyHp -= damage; 
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Буря огня</b>! Нанесено <b style="color:#ff6600;">${damage}</b> урона.`, '#ff6600');
                    // Фолиант Цепной Реакции: буря поджигает врага на 3 хода.
                    if (typeof window.hasArenaTome === 'function' && window.hasArenaTome('tome_chain_react') && window.battleState.enemyHp > 0) {
                        let reactDmg = Math.max(1, Math.floor((window.battleState.enemyMaxHp || 0) * 0.10));
                        window.battleState.enemyBurnTurns = Math.max(window.battleState.enemyBurnTurns || 0, 3);
                        window.battleState.enemyBurnDmg = Math.max(window.battleState.enemyBurnDmg || 0, reactDmg);
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Цепная реакция!</b> Буря подожгла врага: −${reactDmg} ХП ещё 3 хода.`, '#ff4400');
                    }
                }
                break;
            
            case 'anti_undead':
                if (damage > 0 || constantaTriggered || !isEthereal) {
                    if (window.battleState.enemyType === 'undead' || window.battleState.enemyType === 'elite' || window.battleState.enemyType === 'spirit') {
                        let auMult = 2.5 + (sLvl * 0.15);
                        let auDmg = Math.floor(damage * auMult);
                        if (typeof window.logBattle === 'function') window.logBattle(`Испепеление испепеляет врага на <b style="color:#ff0000;">${auDmg}</b>!`, '#ff0000');
                        window.battleState.enemyHp -= auDmg;
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`Испепеление наносит <b style="color:#ff6600;">${damage}</b>.`, '#ff6600');
                        window.battleState.enemyHp -= damage;
                    }
                    // «Посох Третьего Порядка»: Испепеление ещё и поджигает
                    if (window.staffEnchant === 'order3') {
                        window.battleState.enemyBurnTurns = 3;
                        window.battleState.enemyBurnDmg = 120;
                        if (typeof window.logBattle === 'function') window.logBattle(`Посох Третьего Порядка: враг охвачен <b>сжиганием</b> (120 урона в конце его хода, 3 хода)!`, '#ff4400');
                    }
                }
                break;
            
            case 'blind':
                // ИСПРАВЛЕНО: раньше урон врага умножался на (1 - reduction) КАЖДЫЙ раз
                // и никогда не восстанавливался. Спам "Ослепления" доводил любого босса
                // до enemyDmg = 1. Теперь снижение считается от исходного урона и не стакается.
                window.battleState.enemyBlindTurns = 1;
                if (typeof window.battleState.enemyBaseDmg === 'undefined') {
                    window.battleState.enemyBaseDmg = window.battleState.enemyDmg;
                }
                let reduction = Math.min(60, 10 + (sLvl * 5));
                let oldDmg = window.battleState.enemyDmg;
                let blindedDmg = Math.floor(window.battleState.enemyBaseDmg * (1 - reduction / 100));
                if (blindedDmg < 1) blindedDmg = 1;
                window.battleState.enemyDmg = blindedDmg;
                window.battleState.blindDebuffTurns = 3; // держится 3 атаки врага, потом урон вернётся
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Ослепление</b>! Враг мажет, его мощь истощена с ${oldDmg} до <b style="color:#ffcc00;">${window.battleState.enemyDmg}</b> (-${reduction}%)!`, '#ccc'); 
                break;
            
            case 'mind_control':
                let canControl = true;
                let reqLvl = 1;
                let lsu = typeof window.librarySpellUpgraded !== 'undefined' && window.librarySpellUpgraded;

                if (window.battleState.enemyType === 'elite') {
                    let cBossIdx = typeof window.currentEliteBossIndex !== 'undefined' ? window.currentEliteBossIndex : 0;
                    if (cBossIdx === 0) reqLvl = 2; 
                    else if (cBossIdx === 1) reqLvl = 3; 
                    else if (cBossIdx === 2) reqLvl = 4; 
                    else if (cBossIdx === 3) reqLvl = 5; 
                    else if (cBossIdx >= 4) reqLvl = 6;  
                    if (sLvl < reqLvl && !lsu) canControl = false;
                } else if (window.battleState.enemyType === 'spirit' || window.battleState.enemyType === 'arena') {
                    reqLvl = 3; 
                    if (sLvl < reqLvl && !lsu) canControl = false;
                } else if (window.battleState.enemyType === 'aristocrat' || window.battleState.enemyType === 'road') {
                    reqLvl = 3; 
                    if (sLvl < reqLvl && !lsu) canControl = false;
                } else if (window.battleState.enemyType === 'bloodsucker') {
                    reqLvl = 4; 
                    if (sLvl < reqLvl && !lsu) canControl = false;
                }

                // Сюжетные боссы полностью невосприимчивы к контролю разума
                let mcImmune = ['gerard_boss', 'girl', 'invoker'];
                if (mcImmune.includes(window.battleState.enemyType)) {
                    canControl = false; reqLvl = 0;
                }

                if (!canControl) {
                    if (reqLvl === 0) {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Контроль сознания</b> провалился! Разум этого врага непоколебим.`, '#ff4d4d');
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`<b>Контроль сознания</b> провалился! Воля врага слишком сильна (Требуется Ур. ${reqLvl}).`, '#ff4d4d');
                    }
                } else {
                    window.battleState.mindControlActive = true; 
                    if (typeof window.logBattle === 'function') window.logBattle(`<b>Контроль сознания</b>! Разум врага захвачен.`, '#d4af37'); 
                }
                break;
            
            case 'spirit':
                window.battleState.spiritAbsorbPct = Math.min(0.70, 0.30 + ((sLvl - 1) * 0.06));
                window.battleState.spiritActive = true; 
                if (typeof window.logBattle === 'function') window.logBattle(`Призван защитный дух!`, '#88a3d6'); 
                if (typeof window.applyWildLink === 'function') window.applyWildLink();
                break;
            
            case 'release':
                if (damage > 0 || constantaTriggered || !isEthereal) {
                    let relDmg = Number(window.battleState.spiritAbsorbed) || 0;
                    relDmg = Math.floor(relDmg * (1.5 + sLvl * 0.5));
                    
                    if (relDmg > 0) {
                        window.battleState.enemyHp -= relDmg;
                        window.battleState.attackCount = 0;
                        window.battleState.nextHitIsCrit = false;
                        // «Посох Третьего Порядка»: часть высвобождённой силы лечит
                        if (window.staffEnchant === 'order3') {
                            let relHeal = Math.max(1, Math.floor(relDmg * 0.2));
                            window.battleState.playerHp = Math.min(window.battleState.playerMaxHp, window.battleState.playerHp + relHeal);
                            if (typeof window.logBattle === 'function') window.logBattle(`Посох Третьего Порядка: природа возвращает <b style="color:#00ff00;">${relHeal}</b> ХП!`, '#00ff00');
                        }
                        if (typeof window.logBattle === 'function') window.logBattle(`Дух обрушивает <b style="color:#ffcc00;">${relDmg}</b> урона, сбивая врага с ног!`, '#ffcc00'); 
                        window.battleState.spiritAbsorbed = 0; 
                        window.battleState.spiritActive = false; 
                    } else { 
                        if (typeof window.logBattle === 'function') window.logBattle(`Дух ещё не впитал урон!`, '#88a3d6'); 
                    } 
                }
                break;
        }
        
        // ВОТ ЗДЕСЬ ПРЯТАЛСЯ ВЕСЬ БАЛАНС: СБРОС МАНЫ В 0!
        if (spellId !== 'dev_kill') {
            if (!(window.battleState.wineManaTurns > 0)) window.battleState.mana = 0; // Вейсмарское: мана не опускается 1 ход
            window.battleState.hasPlayerAttacked = true;
            window.battleState.lastCastTime = Date.now(); 
            window.battleState.spellCooldown = Date.now() + 1000; 
        }
        
        if (typeof window.updateBattleUI === 'function') window.updateBattleUI(); 
        if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
        
    } catch(e) { console.error("Ошибка каста:", e); }
};