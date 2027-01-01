// ============================================================================
// ИРИСМУНД-БОТ (js/debug/irismond_runner.js)
// Автопрогон главы 3 «Ирисмунд» поверх движка AutoRunner (главы 1-2).
// Запуск: Ctrl+Shift+B, из консоли IrismondBot.start(), или ?irismond=1.
//
// ЧТО ДЕЛАЕТ (один «проход»):
//   1. Честно начинает игру (пролог → имя → класс) кликами по оверлеям.
//   2. Открывает «Длань Духа» в Персонаже, шепчет «творец» → инструменты
//      Творца; через «Уровень героя» выставляет максимальные ХП (уровень 100);
//      выдаёт золото промптом «Выдача золота» (на посох и зелья).
//   3. forceIrismondGateDev — отправляется к воротам Ирисмунда.
//   4. Проходит главу 3 по плану прохода (развилки — матрица PLANS ниже):
//      ворота → окраины (алхимик, секта) → Каспар → ворота/барон → няня и
//      бальзам → диагноз → флакон → Нижний Ирисмунд → Лориан → цистерны
//      (Глоук) → снадобье → граф встаёт → Люциан («Подопытный») →
//      Иллюминатос → десерт → зов старосты.
//   5. В конце прохода ведёт книгу покрытия (localStorage
//      izbavlenieIrbLedger): статусы всех квестов гл. 3 + варианты веток.
//      Если квесты не выполнены из-за вариативности (пьяная ветка, исходы
//      Иллюминатоса, субъекты Люциана...) — отправляет себя В САМОЕ НАЧАЛО
//      Ирисмунда: новый проход по следующему плану матрицы. И так, пока
//      всё покрытие не собрано (или не кончатся проходы).
//
// РАСШИРЕНИЕ: новые ветки = новая строка в PLANS + при необходимости своя
// строка-обработчик в цели g_lorian/g_lucian/g_illum. Статус: IrismondBot.status().
// ============================================================================

(function () {
    'use strict';

    var CONFIG = {
        TICK_MS: 700,
        PHASE_TIMEOUT_MS: 22000,
        GOD_HP: 999999,
        GOD_MANA: 100,
        MAX_LOG: 600,
        MAX_PASSES: 10,
        ENEMY_DEAD_FAILSAFE_MS: 2500,
        HINT_TIMEOUT_MS: 1600,
        LEDGER_KEY: 'izbavlenieIrbLedger'
    };

    // Скриптованные враги, которых нельзя валить одним ударом (сюжетные фазы).
    var SCRIPTED_ENEMIES = ['girl', 'alicia', 'invoker', 'gerard'];

    // === МАТРИЦА ПРОХОЖДЕНИЙ (вариативность главы 3 + акт 2). Расширяется строками. ===
    // act2-поля:
    //   path: 'mason' | 'architect' | 'arch_fail' — путь в замке
    //   end:  'finale' | 'expel_suspicion' | 'expel_deadline' | 'expel_night'
    //   bits: 'min3' | 'all7' | 'none' — стратегия сбора осколков правды
    //     (порог разгадки — 4 осколка, правка 18.10; 'min3' = «хватит порога»)
    //   fairy: 'evil' | 'right' | null — выбор сказки Кастории (только при ключе)
    //   day4: 'eavesdrop' | 'castoria' — ветка дня 4 (каменщик)
    //   lina: true/false — пройти тренировки Лины
    //   lucian: 'soldier_endure' | 'soldier_beaten' | 'alicia' | 'self'
    //     ВНИМАНИЕ: 'alicia' (согласие в доме Ирисмундов) НЕДОСТИЖИМА при
    //     cook:'drink' — drunkInsultDone закрывает Алисию до бала (алерт
    //     «отвернулась» вместо диалога). Поэтому 'alicia' закреплён за
    //     планами с cook:'deliver', а пьяные планы берут другие субъекты.
    var PLANS = [
        { id: 'A_добрая',  gate: 'humble', cook: 'deliver', lorian: 'convinced',  lucian: 'soldier_endure', illum: 'apologized', dessert: true,  krai: 'capital',
          act2: { path: 'architect', end: 'finale', bits: 'all7', fairy: 'right', day4: 'castoria', lina: true } },
        { id: 'B_пьяная',  gate: 'resist', cook: 'drink',   lorian: 'threatened', lucian: 'self',           illum: 'stood',      dessert: false, krai: 'refused',
          act2: { path: 'mason', end: 'expel_suspicion', bits: 'none', fairy: null, day4: 'eavesdrop', lina: false } },
        { id: 'C_себя',    gate: 'humble', cook: 'deliver', lorian: 'convinced',  lucian: 'alicia',         illum: 'fled',       dessert: true,  krai: 'capital',
          act2: { path: 'architect', end: 'finale', bits: 'min3', fairy: 'evil', day4: 'eavesdrop', lina: true } },
        { id: 'D_дуэль',   gate: 'resist', cook: 'drink',   lorian: 'threatened', lucian: 'soldier_beaten', illum: 'lost',       dessert: false, krai: 'refused',
          act2: { path: 'mason', end: 'expel_deadline', bits: 'none', fairy: null, day4: 'eavesdrop', lina: false } },
        { id: 'E_прогулы', gate: 'humble', cook: 'deliver', lorian: 'convinced',  lucian: 'soldier_endure', illum: 'apologized', dessert: true,  krai: 'capital',
          act2: { path: 'mason', end: 'expel_night', bits: 'none', fairy: null, day4: 'eavesdrop', lina: false } },
        { id: 'F_провал',  gate: 'humble', cook: 'deliver', lorian: 'convinced',  lucian: 'soldier_beaten', illum: 'fled',       dessert: true,  krai: 'capital',
          act2: { path: 'arch_fail', end: 'expel_deadline', bits: 'none', fairy: null, day4: 'eavesdrop', lina: false } },
        { id: 'G_кам_казка', gate: 'humble', cook: 'deliver', lorian: 'convinced', lucian: 'soldier_endure', illum: 'apologized', dessert: true,  krai: 'capital',
          act2: { path: 'mason', end: 'finale', bits: 'min3', fairy: 'evil', day4: 'castoria', lina: true } }
    ];

    // Ключи покрытия: квесты (journalCh3Quests) считаются по статусу 'done';
    // ветки — по исходам. Дополняется по мере расширения PLANS.
    var BRANCH_KEYS = [
        'gate_humble', 'gate_resist',
        'cook_good', 'cook_drunk',
        'lorian_convinced', 'lorian_threatened',
        'lucian_soldier_endure', 'lucian_soldier_beaten', 'lucian_alicia', 'lucian_self',
        'illum_apologized', 'illum_stood', 'illum_fled', 'illum_lost',
        'dessert_done', 'dessert_failed',
        'count_risen', 'ball_degraded', 'elder_call_done',
        'lina_done', 'barto_done', 'durrian_done', 'chronicle_done', 'ball_act1',
        // === АКТ 2 ===
        'a2_mason', 'a2_architect', 'a2_arch_fail',
        'a2_finale', 'a2_expel_suspicion', 'a2_expel_deadline', 'a2_expel_night',
        'a2_lina_trained', 'a2_fairy_evil', 'a2_fairy_right',
        'a2_bits_min3', 'a2_castoria_key', 'a2_diary',
        'a2_gorm_talk', 'a2_plan_visit', 'a2_probe'
    ];

    var IRB = window.IrismondBot = window.IrismondBot || {};

    IRB.running = false;
    IRB.timer = null;
    IRB.tickCount = 0;
    IRB.log = [];
    IRB.lastStep = '';
    IRB.lastStepAt = 0;
    IRB.lastStepRepeats = 0;
    IRB.enemyDeadSince = 0;
    IRB.endureWaitSince = 0;
    IRB.stepCounts = {};       // счётчики шагов текущего прохода (отчёт)
    IRB.passStartTick = 0;     // tickCount на старте прохода
    IRB.dessertBlocked = false; // десерт закрыт провалом (мигрень Алисии)
    IRB.lastPassReport = null; // отчёт последнего прохода

    IRB.phase = 'boot';       // boot → cheat → jump → gates → ch3 → pass_end
    IRB.passIndex = 0;
    IRB.plan = PLANS[0];
    IRB.goal = '';
    IRB.choices = [];         // очередь подсказок выбора для диалогов (regex | null)
    IRB.promptAnswer = null;  // ответ для #dev-prompt-modal (если ждём промпт)
    IRB.passStartAt = 0;

    // ---------- утилиты (как в auto_runner) ----------

    function $(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
    function $all(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }

    function isVisible(el) {
        if (!el) return false;
        var st = window.getComputedStyle(el);
        if (!st) return false;
        if (st.display === 'none' || st.visibility === 'hidden') return false;
        if (parseFloat(st.opacity || '1') < 0.05) {
            // Карточки хаба проявляются каскадом (cardStaggerIn, задержка по
            // --card-i): сразу после updateMainCards() их computed opacity = 0,
            // хотя клик по ним уже работает. Без этой поблажки goMainTab() +
            // clickMainCard() в одном тике (Хроноворд: «Староста зовёт» — третья
            // карточка) перерисовывали хаб и вечно не видели цель.
            var entering = false;
            try {
                var anims = el.getAnimations ? el.getAnimations() : [];
                for (var ai = 0; ai < anims.length; ai++) {
                    if (anims[ai].animationName === 'cardStaggerIn' && anims[ai].playState === 'running') { entering = true; break; }
                }
            } catch (eAnim) {}
            if (!entering) return false;
        }
        var r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
    }

    function textOf(el) { if (!el) return ''; return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim(); }

    function step(name, detail) {
        var now = Date.now();
        // Статистика прохода: считаем ВСЕ вызовы, до дедупликации.
        IRB.stepCounts[name] = (IRB.stepCounts[name] || 0) + 1;
        if (name === IRB.lastStep) { IRB.lastStepRepeats++; return; }
        IRB.lastStep = name;
        IRB.lastStepAt = now;
        IRB.lastStepRepeats = 0;
        IRB.log.push({ t: now, step: name, detail: detail || '' });
        if (IRB.log.length > CONFIG.MAX_LOG) IRB.log.shift();
        console.log('[IrismondBot] ' + name + (detail ? ' :: ' + detail : ''));
    }

    function stuckMs() { return Date.now() - (IRB.lastStepAt || Date.now()); }

    function dlgOpen() { var d = document.getElementById('dialogue-screen'); return d && d.style.display === 'flex' && d.getBoundingClientRect().width > 0; }

    function click(el, label) {
        if (!el) return false;
        try { el.click(); } catch (e) {
            try { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); } catch (e2) { return false; }
        }
        // Клик цели ставит ту же паузу, что и матч/default: экран может смениться
        // синхронно (принять квест → экран субъекта), и без паузы дефолт-клик на
        // следующем тике брал бы pool[0] («Испытать на себе», неверный ответ
        // экзамена), пока цель не успела вооружить очередь — гонка при
        // задержке тика > 1400 мс (спящая вкладка).
        IRB.holdUntil = Date.now() + 1400;
        if (label) step(label, textOf(el).slice(0, 60));
        return true;
    }

    function clickByText(root, regex, label) {
        var nodes = $all('button, .dialogue-btn, .btn-action, .start-btn, .list-item, .action-card, div[onclick], span[onclick]', root || document);
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            if (!isVisible(el)) continue;
            if (regex.test(textOf(el))) return click(el, label);
        }
        return false;
    }

    function callIfExists() {
        for (var i = 0; i < arguments.length; i++) {
            var name = arguments[i];
            if (typeof window[name] === 'function') {
                try { window[name](); return name; } catch (e) { console.warn('[IrismondBot] ошибка вызова ' + name, e); }
            }
        }
        return null;
    }

    function flag(name, fallback) { var v = window[name]; return (typeof v === 'undefined') ? fallback : v; }

    function setFlag(name, val) {
        try { window[name] = val; } catch (e) {}
        try { if (typeof window[name] !== 'undefined') eval(name + ' = window[name];'); } catch (e) {}
    }

    function save() { if (typeof window.saveGame === 'function') { try { window.saveGame(); } catch (e) {} } }

    function goMainTab() {
        if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
        if (typeof window.openSubTab === 'function') window.openSubTab('tab-main');
        if (typeof window.updateMainCards === 'function') window.updateMainCards();
    }
    function goCharacterTab() {
        if (typeof window.switchTab === 'function') window.switchTab('character', document.getElementById('nav-btn-character'));
    }

    function clickMainCard(regex, label) {
        // Диалог открыт — сцена в процессе: клик по карточке перезапустил бы её
        // (цели теперь получают тики и во время диалогов).
        if (dlgOpen()) return false;
        var section = document.getElementById('main-cards-section') || document;
        var cards = $all('.action-card', section).filter(isVisible);
        for (var i = 0; i < cards.length; i++) {
            if (!regex || regex.test(textOf(cards[i]))) {
                var btn = $('.btn-action', cards[i]);
                if (btn && isVisible(btn)) return click(btn, label);
            }
        }
        if (!regex) {
            var anyBtn = $all('.btn-action', section).filter(isVisible);
            if (anyBtn.length) return click(anyBtn[0], label);
        }
        return false;
    }

    function hasCard(regex) {
        var section = document.getElementById('main-cards-section') || document;
        return $all('.action-card', section).filter(isVisible).some(function (c) { return regex.test(textOf(c)); });
    }

    function inv(id) {
        var p = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        p.consumables = p.consumables || {};
        return p.consumables[id] || 0;
    }

    function giveInv(id, n) {
        var p = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        p.consumables = p.consumables || {};
        p.consumables[id] = (p.consumables[id] || 0) + n;
        save();
    }

    // ---------- GodMode и бой ----------

    function applyGodMode() {
        var bs = window.battleState;
        if (!bs || !bs.active) return;
        bs.playerHp = CONFIG.GOD_HP;
        bs.playerMaxHp = CONFIG.GOD_HP;
        bs.mana = CONFIG.GOD_MANA;
        bs.spellCooldown = 0;
        bs.playerParalyzed = false;
        bs.playerExhausted = false;
        bs.playerFear = 0;
        bs.playerBlindTurns = 0;
        bs.playerMindControlTurns = 0;
        bs.playerBurnTurns = 0;
        bs.lockedSpellTurns = 0; // Обжорство Глоука не мешает боту
    }

    function isScripted(bs) {
        var t = String((bs && (bs.enemyType || bs.originalEnemyType)) || '').toLowerCase();
        for (var i = 0; i < SCRIPTED_ENEMIES.length; i++) if (t.indexOf(SCRIPTED_ENEMIES[i]) !== -1) return true;
        return false;
    }

    function doAttack() {
        var battleTab = document.getElementById('tab-battle');
        if (battleTab) {
            var runes = $all('div[onclick*="castSpell"]', battleTab).filter(isVisible);
            for (var i = 0; i < runes.length; i++) {
                if (/dev_kill/.test(runes[i].getAttribute('onclick') || '')) continue;
                return click(runes[i], 'battle_cast');
            }
            if (clickByText(battleTab, /(атак|удар|бить|каст)/i)) return true;
        }
        return !!callIfExists('castSpell');
    }

    function handleBattle() {
        var bs = window.battleState;
        var battleTab = document.getElementById('tab-battle');
        // Зомби-вкладка: бой уже завершён (active=false), а #tab-battle остаётся
        // display:flex — isVisible держал бот в dead-wait вечно, и цели не
        // получали ни одного тика (цикл варки у алхимика, 03.10).
        if (bs && !bs.active) {
            if (bs.enemyType === 'lucian_soldier') IRB.soldierBattleEndedAt = Date.now();
            IRB.enemyDeadSince = 0; IRB.endureWaitSince = 0; IRB.deadFailsafeCount = 0;
            // Зомби-вкладка: бой кончился, а #tab-battle остался открыт и
            // #tab-main скрыт — карточки нулевой ширины, все клики молча
            // проваливаются (финал акта 2, 10.10).
            var btZ = document.getElementById('tab-battle');
            var tmZ = document.getElementById('tab-main');
            if (btZ && tmZ && getComputedStyle(btZ).display !== 'none' && getComputedStyle(tmZ).display === 'none') {
                goMainTab(); step('battle_tab_restore');
            }
            return false;
        }
        var inBattle = !!(bs && bs.active) || isVisible(battleTab);
        if (!inBattle) { IRB.enemyDeadSince = 0; IRB.endureWaitSince = 0; return false; }
        if (!bs) return true;

        var et = String(bs.enemyType || '');

        // Путь «выдержать 3 удара ослеплённого стражника» (Люциан): не кастуем
        // магию (provoked) — но ходы боя идут только от действий игрока, молчание
        // замораживало бой на двух ударах. Базовая атака двигает ходы; 3-й удар
        // стражника = сценарное прерывание Люцианом.
        if (et === 'lucian_soldier' && IRB.plan && IRB.plan.lucian === 'soldier_endure') {
            applyGodMode();
            var hitsNow = bs.lucianSoldierHits || 0;
            if (hitsNow !== IRB.endureLastHits) { IRB.endureLastHits = hitsNow; IRB.endureStallSince = Date.now(); }
            if (!IRB.endureStallSince) IRB.endureStallSince = Date.now();
            step('lucian_endure_wait', 'hits=' + hitsNow + ' provoked=' + !!bs.lucianSoldierProvoked);
            if (!bs.lucianSoldierProvoked && Date.now() - IRB.endureStallSince > 8000) {
                IRB.endureStallSince = Date.now();
                doAttack();
            }
            if (Date.now() - IRB.endureWaitSince > 45000) {
                // Страховка: прерывание не сработало — фиксируем исход beaten САМИ
                // (completeLucianTest + гашение боя): сцена 32 приходит с гонкой
                // отчёта, которая перезапускала бой по кругу.
                IRB.plan.lucian = 'soldier_beaten';
                IRB.endureWaitSince = 0;
                if (typeof window.completeLucianTest === 'function') { try { window.completeLucianTest('beaten'); } catch (eCL) {} }
                if (typeof window.stopCombatIntervals === 'function') { try { window.stopCombatIntervals(); } catch (eSI) {} }
                if (typeof window.endBattleView === 'function') { try { window.endBattleView(); } catch (eEV) {} }
                return true;
            }
            return true;
        }
        IRB.endureWaitSince = 0; IRB.endureLastHits = 0;

        // Хроноворд: бой за Радана (кастомные руны Некро-сфер). Сферы каждый
        // тик — шкала Непременной смерти убивает солдат.
        if (et === 'necro_memory_soldier') {
            if (typeof window.necroMemoryCast === 'function') { try { window.necroMemoryCast('spheres'); } catch (eNM) {} }
            step('necro_mem_cast', 'charge=' + Math.floor((bs.necroMem && bs.necroMem.charge) || 0));
            return true;
        }
        // Галдик (интро бала): НЕ атаковать и не ронять его ХП — сценарий
        // держится на его ответном «Кольце приговора» (galdikStruck).
        if (et === 'galdik_intro') {
            applyGodMode();
            if (!IRB.galdikWaitSince) IRB.galdikWaitSince = Date.now();
            step('galdik_intro_wait', 'galdikStruck=' + !!bs.galdikStruck);
            // Тень бьёт ТОЛЬКО ответом («Сделай первый шаг к врагу») — без
            // хода игрока бой стоит: раз в 6с делаем ход сами.
            if (!bs.galdikStruck && Date.now() - IRB.galdikWaitSince > 6000) {
                IRB.galdikWaitSince = Date.now();
                doAttack();
            }
            return true;
        }
        // Flash-бой Иллюминатоса (план apologized): НЕ атаковать — сценарный
        // срыв через 1.8с сам прервёт бой; god-удар уронил бы барона до 'stood'.
        if (et === 'baron_steizer' && IRB.plan && IRB.plan.illum === 'apologized') {
            applyGodMode();
            step('baron_flash_wait');
            return true;
        }
        // Ветвь «проиграть дуэль» (Иллюминатос 'lost'): бог-режим выключаем.
        if (et === 'baron_steizer' && IRB.plan && IRB.plan.illum === 'lost') {
            if (!bs.hasPlayerAttacked) {
                step('baron_lost_start');
                doAttack();
                return true;
            }
            if (bs.playerHp > 5) bs.playerHp = 5;
            step('baron_lost_losing', 'hp=' + bs.playerHp);
            if (typeof window.checkBattleEnd === 'function' && bs.playerHp <= 0) window.checkBattleEnd();
            return true;
        }

        applyGodMode();

        // Враг мертв: ждём штатного завершения, страховка — checkBattleEnd,
        // вторая страховка — прямой endBattleView (залипший стейт).
        if (bs.enemyHp <= 0) {
            if (!IRB.enemyDeadSince) IRB.enemyDeadSince = Date.now();
            if (Date.now() - IRB.enemyDeadSince > CONFIG.ENEMY_DEAD_FAILSAFE_MS) {
                step('battle_dead_failsafe');
                IRB.enemyDeadSince = Date.now();
                IRB.deadFailsafeCount = (IRB.deadFailsafeCount || 0) + 1;
                if (IRB.deadFailsafeCount >= 2 && typeof window.endBattleView === 'function') {
                    IRB.deadFailsafeCount = 0;
                    try { window.endBattleView(); step('battle_force_end'); } catch (eF) { callIfExists('checkBattleEnd'); }
                } else callIfExists('checkBattleEnd');
            } else step('battle_enemy_dead_wait');
            return true;
        }
        IRB.enemyDeadSince = 0; IRB.deadFailsafeCount = 0;

        // Обычных врагов роняем до 1 ХП и добиваем кастом (он же звенит checkBattleEnd).
        if (!isScripted(bs) && bs.enemyHp > 1) {
            bs.enemyHp = 1;
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        }
        step('battle_attack', et + ' hp=' + bs.enemyHp);
        doAttack();
        return true;
    }

    // ---------- оверлеи ----------

    function handleOverlays() {
        // Промпт Творца (dev-prompt-modal): ответ готовится заранее в IRB.promptAnswer.
        var promptModal = document.getElementById('dev-prompt-modal');
        if (window.IRBTrace) window.IRBTrace.push({ m: 'PROMPT_CHECK', exists: !!promptModal, vis: promptModal ? isVisible(promptModal) : '-', disp: promptModal ? window.getComputedStyle(promptModal).display : '-' });
        if (isVisible(promptModal)) {
            var input = document.getElementById('dev-prompt-input');
            var okBtn = document.getElementById('dev-prompt-ok-btn');
            if (input && okBtn) {
                var answer = (IRB.promptAnswer !== null && IRB.promptAnswer !== undefined) ? String(IRB.promptAnswer) : '';
                if (input.value !== answer) {
                    input.value = answer;
                    try { input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
                    step('prompt_filled', answer);
                    return true;
                }
                step('prompt_confirm', answer);
                IRB.promptAnswer = null;
                return click(okBtn, 'prompt_ok');
            }
        }

        // Алерты (награды, тосты): жмём первую кнопку.
        // Фриз вкладки рвёт CSS-переход: display=flex, rect>0, а computed
        // opacity застрял на 0 — isVisible=false, алерт висит вечно.
        var alertBox = document.getElementById('alert-box') || document.getElementById('loot-alert');
        if (alertBox && alertBox.style.display !== 'none'
            && parseFloat(window.getComputedStyle(alertBox).opacity || '1') < 0.05
            && alertBox.getBoundingClientRect().width > 0) {
            try {
                alertBox.style.transition = 'none';
                alertBox.style.opacity = '1';
                void alertBox.offsetHeight;
                alertBox.style.transition = '';
            } catch (eOA) {}
            step('alert_opacity_recover');
        }
        if (isVisible(alertBox)) {
            if (clickByText(alertBox, /.+/, 'alert_confirm')) return true;
            return click(alertBox, 'alert_click');
        }

        // Диалоги: очередь выбора цели → первая подходящая кнопка; иначе первая не-«пропустить».
        // Подсказка, не нашедшая кнопку за 6 секунд, сбрасывается — чужие сценарии
        // (пробуждение гл. 1 перерисовывает экран с задержкой) не должны блокировать бот.
        var dlg = document.getElementById('dialogue-screen');
        // Гонка прозрачности (канон 02.10): inline opacity=1, а computed=0 —
        // re-insertion диалога хуками сбрасывает CSS-transition. Бот судит по
        // INLINE display и геометрии, не по computed opacity.
        var dlgBotVisible = dlg && dlg.style.display === 'flex' && dlg.getBoundingClientRect().width > 0;
        if (dlgBotVisible && dlg.style.opacity !== '1') {
            try { dlg.style.opacity = '1'; } catch (e) {}
        }
        if (dlgBotVisible) {
            // Бой поверх диалога (Спенсер: повторный клик «Вступить в бой» при
            // активном бое — guard сцены выходит ДО closeDialogueView): гасим
            // диалог, иначе кликер жмёт его каждый тик, а бой не получает тиков.
            var bsDlg = window.battleState;
            if (bsDlg && bsDlg.active) {
                try { if (typeof window.closeDialogueView === 'function') window.closeDialogueView(true); } catch (eCB) {}
                step('dialogue_over_battle');
                return true;
            }
            // Пассивный режим: цель просила не трогать диалог — она сама его закроет.
            if (IRB.dialogueMode === 'passive') { step('dialogue_passive'); return false; }
            if (window.IRBTrace) window.IRBTrace.push({ m: 'PASSIVE' });
            var options = document.getElementById('dlg-options');
            var btns = $all('button, .dialogue-btn', options || dlg).filter(isVisible);
            // Пробуждение гл. 1 (startWakeUpMonologue из finishSetup): шаг 3 даёт
            // 3 кнопки — sticky-очередь цели (меню Лориана) никогда не совпадёт,
            // дефолт-клик заблокирован липкостью → вечный dialogue_hint_wait.
            // Прогоняем чужой сценарий сами: «Пропустить наставление» (закрывает
            // и помечает туториал сделанным) либо «Выйти на дорогу».
            if (btns.length) {
                var wakeBtn = btns.filter(function (b) { return /Пропустить наставление/i.test(textOf(b)); })[0]
                    || btns.filter(function (b) { return /Выйти на дорогу/i.test(textOf(b)); })[0];
                if (wakeBtn) {
                    step('wake_dialogue_advance', textOf(wakeBtn).slice(0, 18));
                    return click(wakeBtn, 'wake_dialogue_btn');
                }
            }
            // Гонка экрана субъекта: клик «Дай угадаю» открывает 4 кнопки выбора
            // в том же тике, а очередь уже пуста — пока цель перевооружилась,
            // дефолт-клик брал pool[0] «Испытать на себе» (терялись ветки
            // lucian=alicia/soldier; проход C_себя ушёл в self). Страхуем до
            // матчера: очередь вооружается, матч того же тика кликает верно.
            if (btns.length && !window.lucianTestSubject && !window.lucianTestDone && !IRB.choices.length) {
                var subjScreenBtn = null;
                for (var si = 0; si < btns.length; si++) {
                    if (/Испытать на себе/i.test(textOf(btns[si]))) { subjScreenBtn = btns[si]; break; }
                }
                if (subjScreenBtn) {
                    IRB.choices = [(IRB.plan.lucian === 'alicia') ? /Алиси/i
                        : (IRB.plan.lucian === 'self') ? /на себе/i : /солдат/i];
                    IRB.sticky = true;
                    step('subject_screen_guard', IRB.plan.lucian);
                }
            }
            if (btns.length) {
                if (window.IRBTrace) window.IRBTrace.push({ t: (Date.now() / 1000) % 10000, n: btns.length, spk: ((document.getElementById('dlg-speaker') || {}).innerText || '').slice(0, 14), texts: btns.map(function (b) { return textOf(b).slice(0, 18); }), ch: IRB.choices.map(String), hws: IRB.hintWaitSince ? 'stale' : 'fresh', exp: !!IRB.expect });
                var nonSkip = btns.filter(function (b) { return !/(пропустить|skip)/i.test(textOf(b)); });
                var pool = nonSkip.length ? nonSkip : btns;
                if (window.IRBTrace) window.IRBTrace.push({ t: ((Date.now()/1000)%10000).toFixed(1), spk: ((document.getElementById('dlg-speaker')||{}).innerText||'').slice(0,12), btns: btns.map(function(b){ return textOf(b).slice(0,14); }), ch: IRB.choices.length, hwsAge: IRB.hintWaitSince ? Math.round(Date.now()-IRB.hintWaitSince) : 0, hold: Date.now() < (IRB.holdUntil||0) });
                // Чужой сценарий на экране, когда бот ждёт СВОЙ диалог, — прогоняем
                // без вежливых ожиданий (пробуждение гл. 1 перерисовывает экран).
                var spkNow = ((document.getElementById('dlg-speaker') || {}).innerText || '');
                if (IRB.expect && IRB.expect.speaker && IRB.choices.length &&
                    !IRB.expect.speaker.test(spkNow)) {
                    IRB.choices = [];
                    IRB.hintWaitSince = 0;
                    step('dialogue_foreign_advance', spkNow.slice(0, 20));
                }
                // Матчер «любая подсказка»: кликаем первую кнопку, совпавшую с
                // ЛЮБОЙ подсказкой очереди, и сбрасываем очередь — цель
                // перевооружит её на своём тике. FIFO-голова здесь опасна:
                // не совпавшая голова блокировала бы хвост (интро Лины перед
                // «Берусь»). Совпадений нет — ждём: для ветко-определяющих
                // очередей (sticky) дефолт-клик взял бы первую (добрую) кнопку
                // и ветка не собралась бы; зависание снимает antiStall.
                if (IRB.choices.length) {
                    for (var i = 0; i < pool.length; i++) {
                        var tI = textOf(pool[i]);
                        for (var h = 0; h < IRB.choices.length; h++) {
                            if (IRB.choices[h] === null || IRB.choices[h].test(tI)) {
                                IRB.choices = [];
                                IRB.sticky = false; // очередь израсходована — не тянуть липкость дальше
                                IRB.hintWaitSince = 0;
                                IRB.holdUntil = Date.now() + 1400; // цель перевооружит подсказки
            if (window.IRBTrace) window.IRBTrace.push({ m: 'CHOICE_CLICK' });
                                return click(pool[i], 'dialogue_choice');
                            }
                        }
                    }
                    // Совпадений нет. Единственная кнопка на экране — переход
                    // сцены (какой бы текст ни был: «...», «В путь», фраза-прощание):
                    // выбора нет, жмём и ждём выбора дальше (очередь и sticky
                    // сохраняются). Много кнопок = точка решения — ждём подсказку.
                    if (pool.length === 1 || /^(\.{3}|в путь|отойти|дальше|продолжить|далее)$/i.test(textOf(pool[0]).trim())) {
                        IRB.holdUntil = Date.now() + 900;
            if (window.IRBTrace) window.IRBTrace.push({ m: 'DOTS_CLICK' });
                        return click(pool[0], 'dialogue_dots');
                    }
                    if (!IRB.hintWaitSince) IRB.hintWaitSince = Date.now();
                    // Липкая очередь (ветко-определяющий выбор) — ждём кнопку:
                    // дефолт-клик взял бы первую (добрую) и ветка не собралась бы.
                    // Обычная очередь: подсказка не появилась за таймаут — сцена
                    // линейная, дефолт-клик продолжает (наррации «...» и т.п.).
                    if (!IRB.sticky && Date.now() - IRB.hintWaitSince > CONFIG.HINT_TIMEOUT_MS) {
                        IRB.choices = [];
                        IRB.hintWaitSince = 0;
                        step('dialogue_hint_fallthrough');
                    } else {
                        step('dialogue_hint_wait', String(IRB.choices[0]));
            if (window.IRBTrace) window.IRBTrace.push({ m: 'HINT_WAIT' });
                        // false: цели получают тик и перевооружают очередь сами.
                        return false;
                    }
                }
                IRB.hintWaitSince = 0;
                if (Date.now() < (IRB.holdUntil || 0)) { step('dialogue_hold'); return false; }
            if (window.IRBTrace) window.IRBTrace.push({ m: 'HOLD_RETURN' });
                // 2) дефолт: первая не-«пропустить». Один и тот же текст кнопки
                //    5 тиков подряд = бот топчется в меню — отдаём тик цели.
                var defText = textOf(pool[0]).slice(0, 40);
                IRB.defaultClickStreak = (defText === IRB.lastDefaultText) ? (IRB.defaultClickStreak || 0) + 1 : 0;
                IRB.lastDefaultText = defText;
                // Каждому дефолт-клику — пауза до следующего: цель получает тик
                // перевооружить подсказки (убеждение → меню повара и т.п.).
                IRB.holdUntil = Date.now() + 900;
                if (IRB.defaultClickStreak > 7) {
                    IRB.dialogueMode = 'passive';
                    IRB.passiveUntil = Date.now() + 1500;
                    IRB.defaultClickStreak = 0;
                    step('dialogue_to_passive', defText);
                    return false;
                }
                return click(pool[0], 'dialogue_option');
            if (window.IRBTrace) window.IRBTrace.push({ m: 'DEFAULT_CLICK' });
            }
            step('dialogue_wait_options');
            return click(dlg);
            if (window.IRBTrace) window.IRBTrace.push({ m: 'NO_OPTIONS_CLICK_DLG' });
        }

        // Пролог/катсцены: жмём «Пропустить» — боту содержание пролога не нужно.
        var story = document.getElementById('story-container');
        if (isVisible(story)) {
            if (window.isTransitioning) { step('cutscene_transition_wait'); return true; }
            var skipBtn = document.getElementById('skip-btn');
            if (isVisible(skipBtn)) return click(skipBtn, 'prologue_skip');
            step('cutscene_next_slide', 'idx=' + flag('currentIndex', 0));
            return click(story);
        }

        var finalScreen = document.getElementById('final-screen');
        if (isVisible(finalScreen)) {
            if (clickByText(finalScreen, /(подтверд|принять|начать|продолж|в путь|далее)/i, 'class_confirm')) return true;
            return clickByText(finalScreen, /.+/, 'final_screen_click');
        }

        var classScreen = document.getElementById('class-screen');
        if (isVisible(classScreen)) {
            var confirmBtn = document.getElementById('confirm-class-btn');
            if (confirmBtn && confirmBtn.style.pointerEvents === 'auto') return click(confirmBtn, 'class_confirm_btn');
            var card = $('.class-card', classScreen);
            if (card) {
                // selectClass(this, 'Имя') из onclick — надёжнее визуального клика
                // (фейд экрана класса рвёт клик при анти-залипании).
                var mOcc = (card.getAttribute('onclick') || '').match(/'([^']+)'/);
                if (mOcc && typeof window.selectClass === 'function') {
                    try { window.selectClass(card, mOcc[1]); step('class_card_pick_fn', mOcc[1]); } catch (eSC) { console.error(eSC); }
                    if (confirmBtn) return click(confirmBtn, 'class_confirm_direct');
                }
                return click(card, 'class_card_pick');
            }
            return true;
        }

        // === Boot-recovery: тупик между проходами ===
        // а) Главное меню поверх пустого экрана (сейв удалён в pass_end) —
        //    жмём «Новая игра»: сброс → пролог → класс → хаб.
        var menuScr = document.getElementById('main-menu-screen');
        // Занавесы (act2-curtain-veil, ball-*-veil, grey-needle-veil) прячут хаб:
        // клик «Новая игра» сквозь veil (programmatic .click() игнорирует
        // pointer-events) вызывал сброс посреди катсцены → зависание рендерера.
        var curtainVeil = document.querySelector('[id$="-veil"]');
        if (isVisible(menuScr) && !isVisible(document.getElementById('game-hub')) && !isVisible(story) && !curtainVeil) {
            var ngBtn = document.getElementById('btn-new-game');
            if (ngBtn && click(ngBtn, 'menu_new_game')) return true;
        }
        // б) class-screen показан (display:flex), но фейд оборван: inline opacity=1,
        //    а CSS-переход (1s) застрял «running» на 0 (вкладка фризилась) —
        //    computed остаётся 0, isVisible=false. Гасим переход принудительно.
        if (classScreen && classScreen.style.display === 'flex'
            && parseFloat(window.getComputedStyle(classScreen).opacity || '0') < 0.05
            && !isVisible(document.getElementById('game-hub'))) {
            try {
                classScreen.style.transition = 'none';
                classScreen.style.opacity = '1';
                void classScreen.offsetHeight;
                classScreen.style.transition = '';
            } catch (eC2) {}
            step('class_screen_recover');
            return true;
        }

        return false;
    }

    // ---------- фаза: чит-подготовка (творец → уровень → золото → ворота) ----------

    function handleCheat() {
        // Возобновление после остановки: читы уже стоят, ворота пройдены — вперёд.
        if (flag('isDevModeUnlocked', false) && (flag('playerLevel', 0) || 0) >= 100 && flag('irismondIntroDone', false)) {
            IRB.phase = 'ch3';
            step('cheat_resume_skip');
            return true;
        }
        // Hold после кликов (шёпот → промпт через 600мс): НЕ перезапускать сцену
        // Длани Духа в этом окне — иначе шёпот кликается по кругу, а промпт тонет.
        if (Date.now() < (IRB.holdUntil || 0)) { step('cheat_hold'); return true; }
        goCharacterTab();

        // 1. Длань Духа → шёпот «творец». Чужие диалоги (интро главы) сначала
        //    прогоняем дефолтными кликами — они перебивают экран.
        if (!flag('isDevModeUnlocked', false)) {
            var dlg = document.getElementById('dialogue-screen');
            var dlgOpen = dlg && isVisible(dlg);
            var dlgIsSpirit = dlgOpen && /Таинственный дух/i.test((document.getElementById('dlg-speaker') || {}).innerText || '');
            if (dlgOpen && !dlgIsSpirit) {
                IRB.choices = [];
                step('cheat_wait_other_dialogue');
                return true; // оверлеи прогонят его дефолтными кликами
            }
            // Промпт «Длань Духа» открывается ботом напрямую: страничные таймеры
            // троттлятся в скрытой вкладке, и цепочка «шёпот → промпт через 600мс»
            // тонет. UI тот же (тот же showCustomPrompt, та же проверка слова).
            if (document.getElementById('dev-prompt-modal')) {
                var rT = IRB.fillPrompt();
                step('cheat_prompt_' + rT, 'творец');
                return true;
            }
            if (typeof window.showCustomPrompt === 'function') {
                window.showCustomPrompt('Длань Духа', '', 'Произнесите Истинное Имя...', (val) => {
                    var code = (val || '').trim().toLowerCase();
                    if (code === 'dev' || code === 'творец') {
                        window.isDevModeUnlocked = true;
                        if (typeof isDevModeUnlocked !== 'undefined') isDevModeUnlocked = true;
                        if (typeof saveGame === 'function') saveGame();
                        if (typeof window.updateDevUI === 'function') window.updateDevUI();
                        if (typeof showLootAlert === 'function') showLootAlert('ПЕЧАТЬ СНЯТА: инструменты Творца разблокированы!');
                    }
                });
                IRB.promptAnswer = 'творец';
                step('cheat_prompt_direct');
                return true;
            }
            step('cheat_spirit_waiting');
            return true;
        }

        IRB.expect = null; // Длань Духа пройдена
        // 2. «Изменить уровень (Dev)» → 100 (максимальные ХП через меню уровня).
        if ((flag('playerLevel', 1) || 1) < 100) {
            IRB.promptAnswer = '100';
            if (document.getElementById('dev-prompt-modal')) {
                var rL = IRB.fillPrompt();
                step('cheat_level_prompt', rL);
                return true;
            }
            if (typeof window.devSetLevel === 'function') { window.devSetLevel(); step('cheat_level_fn'); return true; }
            step('cheat_level_waiting');
            return true;
        }

        // 3. Золото на посох Люциана и зелья.
        if ((flag('playerGold', 0) || 0) < 6000) {
            IRB.promptAnswer = '6000';
            if (document.getElementById('dev-prompt-modal')) {
                var rG = IRB.fillPrompt();
                step('cheat_gold_prompt', rG);
                return true;
            }
            if (typeof window.devSetGold === 'function') { window.devSetGold(); step('cheat_gold_fn'); return true; }
            step('cheat_gold_waiting');
            return true;
        }

        // 4. К воротам Ирисмунда.
        IRB.phase = 'gates';
        step('cheat_done_jump_to_gates');
        // Очередь ворот готовим ДО прыжка: forceIrismondGateDev открывает диалог
        // мгновенно, кликер сработает раньше handleGates и дефолт-клик взял бы
        // «Смиренно» (ветка gate_resist терялась в каждом проходе B/D).
        IRB.choices = [IRB.plan.gate === 'humble' ? /Смиренно/i : /Сопротивляться/i];
        IRB.sticky = true;
        callIfExists('forceIrismondGateDev');
        return true;
    }

    // ---------- фаза: ворота Ирисмунда ----------

    function handleGates() {
        // Открытие уже стартовано forceIrismondGateDev — диалоги/выбор/бои
        // разбирают оверлеи; выбор за план (choices ставит цель ниже).
        if (flag('irismondIntroDone', false)) { IRB.phase = 'ch3'; step('gates_done', flag('irismondGateResult', '')); return true; }
        // Диалог открыт: выбор у ворот по плану, остальное — дефолт.
        if (IRB.choices.length === 0) {
            IRB.choices = [IRB.plan.gate === 'humble' ? /Смиренно/i : /Сопротивляться/i];
            IRB.sticky = true; // выбор ворот = ветка прохода (gate_humble/gate_resist)
        }
        step('gates_scene_wait', flag('irismondGateResult', ''));
        // Открытие не стартовало (pass 1: forceIrismondGateDev не поднял сцену) —
        // карточка «Дорога в Ирисмунд» снова на хабе, жмём её вручную.
        // Клик ТОЛЬКО когда диалога нет: иначе startChapter3Opening перезапускает
        // сцену с шага 1 и ворота зацикливаются.
        var gDlg = document.getElementById('dialogue-screen');
        var gDlgOpen = gDlg && gDlg.style.display === 'flex' && gDlg.getBoundingClientRect().width > 0;
        if (!gDlgOpen && clickMainCard(/Дорога в Ирисмунд/i, 'gates_road_card')) return true;
        return true; // оверлеи кликают
    }

    // ---------- helpers главы 3 ----------

    function ensureDistrict(dest) {
        if (flag('irismondDistrict', '') === dest) return true;
        // Уходим из открытого диалога: цель ведёт игрока в другой район.
        if (typeof window.closeDialogueView === 'function') { try { window.closeDialogueView(true); } catch (e) {} }
        if (dest === 'lower') {
            // Ворота закрыты (exiled && !gateOpen): ch3GoDistrict покажет алерт
            // и НЕ сменит район — если вернуть true, цель откроет сцену поверх,
            // а следующий тик закроет её снова (петля lorian_menu ⇄ alert).
            if (flag('irismondGateResult', '') !== 'passed' && !flag('gateOpen', false)) return false;
            if (typeof window.ch3GoDistrict === 'function') { window.ch3GoDistrict('lower'); step('travel_lower'); return flag('irismondDistrict', '') === 'lower'; }
            return false;
        }
        if (dest === 'rich') { if (typeof window.ch3GoDistrict === 'function') { window.ch3GoDistrict('rich'); step('travel_rich'); return flag('irismondDistrict', '') === 'rich'; } return false; }
        if (dest === 'outskirts') {
            if (typeof window.ch3GoDistrict === 'function') { window.ch3GoDistrict('outskirts'); step('travel_outskirts'); return flag('irismondDistrict', '') === 'outskirts'; }
            return false;
        }
        return false;
    }

    function skipTo(episode) {
        if (window.ch3TimeOfDay === episode) return true;
        if (typeof window.ch3SkipTimeTo === 'function') { window.ch3SkipTimeTo(episode); step('skip_time', episode); }
        return window.ch3TimeOfDay === episode;
    }

    // Горожане (няня, Алисия, Каспар, Люциан) спят ночью — дождаться утра.
    function ensureCityAwake() {
        if (typeof window.ch3IsCityAwake === 'function' && !window.ch3IsCityAwake()) {
            skipTo('morning');
            return false;
        }
        return true;
    }

    // Богатый район: ворота требуют флягу невидимости (пока не gateOpen),
    // а старик перевыдаёт её даром. Вызывается ДО ensureDistrict('rich').
    function ensureInRich() {
        if (flag('irismondDistrict', '') === 'rich') return true;
        if (inv('potion_invisibility') < 1 && !flag('gateOpen', false) && !flag('gateSmuggled', false)) {
            if (!ensureDistrict('outskirts')) return true;
            if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return false; }
            IRB.choices = [/невидимости заново/i];
            if (typeof window.ch3AlchemistClick === 'function') { if (!dlgOpen()) window.ch3AlchemistClick(); step('regift_invisibility'); return false; }
            return false;
        }
        return ensureDistrict('rich');
    }

    function enterManor() {
        if (window.manorHubActive) return true;
        if (flag('manorIntroDone', false)) {
            if (typeof window.openManorHub === 'function') { window.openManorHub(); step('manor_hub_open'); return true; }
        }
        if (typeof window.startManorMeeting === 'function') { if (!dlgOpen()) window.startManorMeeting(); step('manor_intro_start'); return true; }
        return false;
    }

    function enterAlchemyHub() {
        if (window.alchemyHubActive) return true;
        if (typeof window.openAlchemyHub === 'function') { window.openAlchemyHub(); step('alchemy_hub_open'); return true; }
        return false;
    }

    // Хаб библиотеки (отдельный хаб внутри особняка, квест Лины).
    function enterLibraryHub() {
        if (window.libraryHubActive) return true;
        if (typeof window.openLibraryHub === 'function') { window.openLibraryHub(); step('library_hub_open'); return true; }
        return false;
    }

    function farmZone(zone) {
        // Бой фарм-зоны (god-режим роняет тварь, combat_end даёт эссенции и +1 эпизод).
        if (typeof window.startBattle === 'function') { window.startBattle(zone); step('farm_battle', zone); return true; }
        return false;
    }

    function needEssence(ess) { return inv(ess) < 1; }

    // ---------- фаза: глава 3 (машина целей) ----------

    function handleCh3() {
        var plan = IRB.plan;
        // (Цели выполняются всегда: открыватели гейтятся на !dlgOpen(),
        //  подсказки перевооружаются при каждом тике.)

        // === 0. Ворота (если проход стартует с изгнания — уже на окраинах). ===

        // === 1. Алхимик: знакомство (окраины, не днём). ===
        if (!flag('alchemyUnlocked', false)) {
            if (!ensureDistrict('outskirts')) return true;
            if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
            // Воронка: записка на двери → хижина культистов (sectIntroDone).
            if (flag('alchemistDoorSeen', false) && !flag('sectIntroDone', false)) {
                if (dlgOpen()) return true; // закрытие записи оверлеем
                if (typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_entry_from_note'); return true; }
            }
            IRB.choices = [];
            if (typeof window.ch3AlchemistClick === 'function') { if (!dlgOpen()) window.ch3AlchemistClick(); step('alchemist_meeting'); return true; }
            return true;
        }

        // === 2. Квест Каспара: взять задание (+фляга невидимости). ===
        if (!flag('cookQuestStarted', false)) {
            if (!ensureDistrict('outskirts')) return true;
            if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
            IRB.choices = [];
            if (!dlgOpen() && typeof window.ch3AlchemistClick === 'function') window.ch3AlchemistClick();
            step('cook_quest_start');
            return true;
        }

        // === 2.5. План «пьяная», но ветка сорвалась: Каспар уже получил зелье
        // (дефолт-клик «Отдать зелье повару» щёлкнул до вооружения очереди —
        // алерт «кухня открыта» съедает tick, и handleCh3 не успевает).
        // Точка развилки восстановима: cookDelivered без drunkInsultDone =
        // только deliverCookPotion. Без сброса drink-ветка недостижима, а
        // gateOpen из неё не открыть (барон требует drunkInsultDone). ===
        if (plan.cook === 'drink' && flag('cookDelivered', false) && !flag('drunkInsultDone', false)) {
            window.cookDelivered = false;
            if (typeof cookDelivered !== 'undefined') cookDelivered = false;
            if (typeof saveGame === 'function') { try { saveGame(); } catch (eSR) {} }
            if (typeof updateMainCards === 'function') { try { updateMainCards(); } catch (eUC) {} }
            step('recover_cook_rebranch');
            return true;
        }

        // === 3. Каспар: добрая ветка (кухня → доставка) или пьяная. ===
        if (!flag('cookDelivered', false)) {
            if (plan.cook === 'drink' && !flag('drunkInsultDone', false)) {
                // Пьяная: нужен фляга → «Выпить самому» в кухне дома.
                if (inv('potion_drunk') < 1) return farmOrBrew();
                if (!ensureInRich()) return true;
                if (!enterManor()) return true;
                if (!flag('kitchenAccess', false)) {
                    // Очередь drink вооружаем ЗДЕСЬ, а не после: persuasion →
                    // showCookStep(1) рисуется синхронно в том же клике, а алерт
                    // «кухня открыта» даёт handleOverlays тик без handleCh3 —
                    // пустая очередь = дефолт «Отдать зелье повару» (срыв ветки).
                    // Пошаговые сцены persuasion — однокнопочные, sticky не мешает.
                    IRB.choices = [/Выпить самому/i, /\.\.\./, /невнятное/i, /Проснуться/i];
                    IRB.sticky = true;
                    if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('kitchen_persuasion'); return true; }
                    return true;
                }
                if (inv('potion_drunk') < 1) {
                    // Варево у алхимика за нейтральную эссенцию (фляга ушла при входе).
                    IRB.choices = [];
                    return farmOrBrew();
                }
                IRB.choices = [/Выпить самому/i, /\.\.\./, /невнятное/i, /Проснуться/i];
                IRB.sticky = true; // ветка cook_drunk: иначе дефолт унесёт «Отдать повару»
                if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('cook_drink_scene'); return true; }
                return true;
            }
            if (plan.cook === 'drink' && flag('drunkInsultDone', false)) {
                // Холодная доставка: ещё одна фляга → Каспару молча.
                if (inv('potion_drunk') < 1) return farmOrBrew();
                if (!ensureInRich()) return true;
                if (!enterManor()) return true;
                IRB.choices = [/Отдать зелье \(молча\)/i];
                if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('cook_cold_delivery'); return true; }
                return true;
            }
            // Добрая: кухня → доставка (ворота от слова Каспара).
            if (inv('potion_drunk') < 1) return farmOrBrew();
            if (!ensureInRich()) return true;
            if (!ensureCityAwake()) return true;
            if (!enterManor()) return true;
            if (!flag('kitchenAccess', false)) {
                IRB.choices = [];
                if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('kitchen_persuasion'); return true; }
                return true;
            }
            IRB.choices = [/Отдать зелье повару/i, /Рассказать про ворота/i, /Поблагодарить/i];
            if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('cook_good_delivery'); return true; }
            return true;
        }

        // === 4. Пьяная ветка: задача барона на ворота. ===
        if (plan.cook === 'drink' && flag('drunkInsultDone', false) && !flag('gateOpen', false)) {
            // Задача принята: «убейте любую тварь за стенами» — фарм-бой гасит
            // её (combat_end открывает ворота). Без этой ветки бот вечного
            // «Отойти» у барона не покидал.
            if (flag('baronGateQuestActive', false)) {
                if (!window.alchemyHubActive) enterAlchemyHub();
                return farmZone('farm_hills');
            }
            if (!ensureDistrict('rich')) return true;
            IRB.choices = [/Настаивать/i, /Принять задачу/i];
            IRB.sticky = true;
            if (typeof window.ch3BaronClick === 'function') { if (!dlgOpen()) window.ch3BaronClick(); step('baron_task'); return true; }
            return true;
        }

        // === 5. Бальзам няни (стадия 1 главного квеста). ===
        if (!flag('nannyQuestMedicineDelivered', false)) {
            if (!ensureDistrict('rich')) return true;
            if (!ensureCityAwake()) return true;
            // Крафт — в меню алхимии ДО входа в особняк: openAlchemyHub сбрасывает
            // manorHubActive, а openManorHub — alchemyHubActive. Если открывать
            // особняк до крафта, бот пинг-понгит хабами и никогда не варит бальзам.
            // Ингредиенты: отрицательная эссенция (фарм) + малое зелье (магазин).
            if (needEssence('essence_negative')) { if (!window.alchemyHubActive) enterAlchemyHub(); return farmZone('farm_pit'); }
            if (inv('potion_small_heal') < 2) { buyPotionQuiet('potion_small_heal'); return true; }
            if (inv('nanny_balm') < 1) {
                if (!window.alchemyHubActive) { enterAlchemyHub(); return true; }
                if (typeof window.craftAlchemyPotion === 'function') { window.craftAlchemyPotion('craft_balm'); step('craft_balm'); return true; }
                return true;
            }
            if (!enterManor()) return true;
            IRB.choices = [/Отдать бальзам/i];
            if (typeof window.ch3NannyClick === 'function') { if (!dlgOpen()) window.ch3NannyClick(); step('balm_deliver'); return true; }
            return true;
        }

        // === 6. Диагноз у старика (после сдачи бальзама, до флакона). ===
        // Сцена повторяема роутингом — играем ОДИН РАЗ на стадию, иначе бот
        // крутится в ней до взятия флакона у няни.
        if (flag('countCureStage', '') === 'diagnosis' && !flag('lowerDistrictOpen', false) && inv('count_breath_phial') < 1 && IRB.diagSeenFor !== 'diagnosis') {
            if (!ensureDistrict('outskirts')) return true;
            if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
            IRB.choices = [/Запомнить/i];
            IRB.diagSeenFor = 'diagnosis';
            if (!dlgOpen() && typeof window.ch3AlchemistClick === 'function') window.ch3AlchemistClick();
            step('alchemist_diagnosis');
            return true;
        }

        // === 7. Флакон у няни. ===
        if (flag('countCureStage', '') === 'diagnosis' && inv('count_breath_phial') < 1) {
            if (!ensureDistrict('rich')) return true;
            if (!ensureCityAwake()) return true;
            if (!enterManor()) return true;
            IRB.choices = [/Принять флакон/i];
            if (typeof window.ch3NannyClick === 'function') { if (!dlgOpen()) window.ch3NannyClick(); step('take_phial'); return true; }
            return true;
        }

        // === 8. Алхимик отправляет к Лориану (открывает Нижний). ===
        if (flag('countCureStage', '') === 'lowerOpen' && !flag('lowerDistrictOpen', false)) {
            if (!ensureDistrict('outskirts')) return true;
            if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
            IRB.choices = [/И где его искать/i, /Запомнить путь/i];
            if (!dlgOpen() && typeof window.ch3AlchemistClick === 'function') window.ch3AlchemistClick();
            step('lorian_route');
            return true;
        }

        // === 9. Лориан: интро → аргументы → флакон → согласие. ===
        if (flag('lowerDistrictOpen', false) && !flag('lorianStance', '') && (flag('countCureStage', '') === 'lowerOpen' || flag('countCureStage', '') === 'lorianMet' || flag('countCureStage', '') === 'phial')) {
            // Аргумент (а) — ПЕРВЫМ делом (он на окраинах, не гонять челноком).
            if (!flag('almshouseHeard', false)) {
                IRB.choices = [];
                return hearDivisionTruth();
            }
            if (!ensureDistrict('lower')) return true;
            if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
            // Одна ветка на всю встречу: подсказки меню вооружаем ВСЕГДА.
            // Раньше ветка интро (st='lowerOpen') сбрасывала очередь в пустоту
            // каждый тик — меню жило на дефолт-кликах, и «Пригрозить» (первая
            // кнопка после аргументов) уводило проход в threatened.
            var st = flag('countCureStage', '');
            var lorianChoices = [];
            // Мост интро→меню: «(Уйти — но вернуться с доводами)» ведёт на шаг 30.
            lorianChoices.push(/вернуться с доводами/i);
            if (!flag('lorianArgs', {}).division) lorianChoices.push(/нищие в богадельне/i);
            if (!flag('lorianArgs', {}).innocent) lorianChoices.push(/слова старого алхимика/i);
            if (plan.lorian === 'threatened' && !flag('lorianArgs', {}).threat) lorianChoices.push(/Пригрозить/i);
            if ((st === 'lorianMet' || st === 'phial') && inv('count_breath_phial') > 0) lorianChoices.push(/Показать флакон/i);
            if (st === 'phial') {
                var args = flag('lorianArgs', {});
                if (args.threat || (args.division && args.innocent)) {
                    lorianChoices.push(/Напомнить о разговоре/i);
                    lorianChoices.push(/Дожать/i);
                    lorianChoices.push(/Принять согласие/i);
                }
            }
            IRB.choices = lorianChoices;
            IRB.sticky = true; // ветка lorian_convinced/threatened: меню решает исход
            if (typeof window.startLorianMeeting === 'function') { if (!dlgOpen()) window.startLorianMeeting(); step('lorian_menu', 'st=' + st + ' q=' + lorianChoices.length + ' ' + JSON.stringify(flag('lorianArgs', {}))); return true; }
            return true;
        }

        // === 10. Цистерны ночью: Глоук → сумеречник. ===
        if (flag('countCureStage', '') === 'lorianAgreed' || (flag('countCureStage', '') === 'duskcap' && inv('duskcap') < 1)) {
            if (!ensureDistrict('lower')) return true;
            if (window.ch3TimeOfDay !== 'night') { skipTo('night'); return true; }
            if (window.gloukKilled) { step('glouk_already_dead'); return true; }
            IRB.choices = [/Спуститься к воде/i];
            if (typeof window.ch3CisternsClick === 'function') { if (!dlgOpen()) window.ch3CisternsClick(); step('cisterns_descend'); return true; }
            return true;
        }

        // === 11. Сварить снадобье → отнести Элеоноре. ===
        if (flag('countCureStage', '') === 'duskcap' && inv('count_cure') < 1) {
            if (inv('potion_small_heal') < 1) { buyPotionQuiet('potion_small_heal'); return true; }
            if (typeof window.craftAlchemyPotion === 'function') { window.craftAlchemyPotion('craft_count_cure'); step('craft_cure'); return true; }
            return true;
        }
        if (flag('countCureStage', '') === 'cureBrewed' && !flag('countRisen', false)) {
            if (!ensureDistrict('rich')) return true;
            if (!ensureCityAwake()) return true;
            if (!enterManor()) return true;
            IRB.choices = [/Идти к ложу графа/i, /\.\.\./, /Принять благодарность/i];
            if (typeof window.ch3NannyClick === 'function') { if (!dlgOpen()) window.ch3NannyClick(); step('cure_deliver'); return true; }
            return true;
        }

        // === 15. Десерт для Алисии (не пьяная ветка). Переносим раньше
        // Люциана: испытание на Алисии ставит aliciaHeadache («заперлась до
        // бала») — десерт после него недостижим и ветка dessert_done терялась
        // в планах lucian=alicia (C/F). ===
        if (plan.dessert && !IRB.dessertBlocked && !flag('drunkInsultDone', false) && flag('cookDelivered', false) && !flag('dessertQuestDone', false)) {
            if (flag('aliciaHeadache', false)) {
                // Мигрень не проходит до бала — цель закрыта как провал
                // (dessert_failed досчитает currentPassResults). Без флага
                // машина целей висла на dessert_blocked_headache до anti_stall.
                step('dessert_blocked_headache');
                markBranch('dessert_failed');
                IRB.dessertBlocked = true;
                return true;
            }
            if (!ensureDistrict('rich')) return true;
            if (!enterManor()) return true;
            if (!flag('dessertQuestActive', false)) {
                IRB.choices = [/что его тяготит/i, /Взяться за дело/i];
                if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('dessert_accept'); return true; }
                return true;
            }
            if (!flag('aliciaDessert', '')) {
                // Тайна Алисии перебивает клик (обёртка): не посвящённая — её
                // диалог идёт первым, липкая «о сладком» его бы заблокировала.
                if (!flag('aliciaSecretDone', false)) {
                    IRB.choices = [/Так получилось/i, /\.\.\./, /Обещать/i, /\.\.\./, /\.\.\./];
                    IRB.sticky = true;
                    if (typeof window.ch3AliciaClick === 'function') { if (!dlgOpen()) window.ch3AliciaClick(); step('dessert_secret_first'); return true; }
                    return true;
                }
                IRB.choices = [/о сладком/i, /Запомнить/i];
                IRB.sticky = true;
                if (typeof window.ch3AliciaClick === 'function') { if (!dlgOpen()) window.ch3AliciaClick(); step('dessert_learn'); return true; }
                return true;
            }
            IRB.choices = [/нынешнюю слабость/i, /Принять благодарность/i];
            if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('dessert_deliver'); return true; }
            return true;
        }

        // === 12. Люциан: интро → лавка → посох → квест «Подопытный». ===
        if (!flag('lucianIntroDone', false)) {
            if (!ensureDistrict('rich')) return true;
            if (!ensureCityAwake()) return true;
            IRB.choices = [];
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('lucian_intro'); return true; }
            return true;
        }
        if (!flag('staffEnchant', '')) {
            if (!ensureDistrict('rich')) return true;
            if (window.ch3TimeOfDay === 'night') { skipTo('morning'); return true; }
            IRB.choices = [/Купить «Посох слабой помощи»/i];
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('lucian_buy_staff'); return true; }
            return true;
        }
        if (!flag('lucianQuestActive', false) && !flag('lucianTestDone', false)) {
            if (!ensureDistrict('rich')) return true;
            if (window.ch3TimeOfDay === 'night') { skipTo('morning'); return true; }
            // Выбор СУБЪЕКТА испытания сидит прямо в диалоге принятия квеста —
            // вооружаем по плану, иначе дефолт берёт «Испытать на себе» (pool[0]).
            var subjHint = (IRB.plan.lucian === 'alicia') ? /Алиси/i
                : (IRB.plan.lucian === 'self') ? /на себе/i : /солдат/i;
            IRB.choices = [/про особые посохи/i, /Дай угадаю/i, subjHint];
            IRB.sticky = true;
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('lucian_quest_accept'); return true; }
            return true;
        }

        // === 12.5. ГАРД ЭКРАНА СУБЪЕКТА: кнопки выбора на экране, субъект
        // не выбран — очередь решает план (дефолт берёт «на себе» — pool[0],
        // из-за этой гонки терялись endure/beaten/alicia в каждом проходе).
        if (!flag('lucianTestSubject', '') && !flag('lucianTestDone', false)) {
            var dlgSubj = document.getElementById('dialogue-screen');
            if (dlgSubj && dlgSubj.style.display === 'flex') {
                var subjBtns = $all('button, .dialogue-btn', document.getElementById('dlg-options') || dlgSubj).filter(isVisible);
                for (var sb = 0; sb < subjBtns.length; sb++) {
                    if (/Испытать на себе/i.test(textOf(subjBtns[sb]))) {
                        var hintSubj = (plan.lucian === 'alicia') ? /Алиси/i
                            : (plan.lucian === 'self') ? /на себе/i : /солдат/i;
                        IRB.choices = [hintSubj];
                        IRB.sticky = true;
                        step('subject_screen_guard', plan.lucian);
                        return true;
                    }
                }
            }
        }

        // === 13. Подопытный: субъект по плану. ===
        if (flag('lucianQuestActive', false) && !flag('lucianTestSubject', '') && !flag('lucianTestDone', false)) {
            return runLucianSubject();
        }
        if (flag('lucianQuestActive', false) && flag('lucianTestSubject', '') && !flag('lucianTestDone', false)) {
            return finishLucianSubject();
        }

        // === 14. Иллюминатос. ===
        if (flag('lucianTestDone', false) && !flag('lucianIllumAgreed', false) && !flag('lucianIllumOutcome', '') && !flag('lucianQuestDone', false)) {
            if (!ensureDistrict('rich')) return true;
            if (window.ch3TimeOfDay === 'night') { skipTo('morning'); return true; }
            IRB.choices = [/Согласиться/i];
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('illum_offer'); return true; }
            return true;
        }
        if (flag('lucianIllumAgreed', false) && !flag('lucianIllumOutcome', '')) {
            // Флеш-бой или диалог шага 42-46 открыты — НЕ перезапускать испытание:
            // очередь подсказок докликивает (Порядок = хронология шагов).
            if (dlgOpen()) {
                if (IRB.choices.length === 0) {
                    // Вся цепочка экранов испытания: «Остаться» → «вину»/«Не извиняться»;
                    // для побега — сразу «Сбежать». Матчер кликает то, что на экране.
                    // Шаг 44 (барон): «Взять всю вину на себя»/«Сбежать» — без
                    // подсказки «вину на себя» sticky-очередь виснет тут навечно.
                    IRB.choices = (plan.illum === 'fled') ? [/Сбежать/i]
                        : (plan.illum === 'apologized') ? [/Остаться/i, /вину на себя/i, /вину и извиниться/i]
                        : [/Остаться/i, /вину на себя/i, /Не извиняться/i]; // stood и lost — через дуэль
                    IRB.sticky = true; // исход Иллюминатоса = ветка illum_*
                }
                step('illum_dialogue_wait');
                return true;
            }
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return true;
            if (window.ch3TimeOfDay !== 'night') { skipTo('night'); return true; }
            if (!ensureDistrict('rich')) return true;
            IRB.choices = (plan.illum === 'fled') ? [/Начать испытание/i, /Сбежать/i]
                : (plan.illum === 'apologized') ? [/Начать испытание/i, /Остаться/i, /вину на себя/i, /вину и извиниться/i]
                : [/Начать испытание/i, /Остаться/i, /вину на себя/i, /Не извиняться/i]; // stood/lost — дуэль
            IRB.sticky = true;
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('illum_test', plan.illum); return true; }
            return true;
        }
        if (flag('lucianIllumOutcome', '') && flag('lucianIllumOutcome', '') !== 'fled' && !flag('lucianQuestDone', false)) {
            if (!ensureDistrict('rich')) return true;
            if (window.ch3TimeOfDay === 'night') { skipTo('morning'); return true; }
            IRB.choices = [/Принять посох/i, /В столицу/i, /Обещать/i];
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('illum_morning_staff'); return true; }
            return true;
        }

        // === 16. Зов старосты (каркас story_elder_call.js). ===
        if (flag('ch3ElderCallPending', false) && !flag('ch3ElderCallDone', false)) {
            goCharacterTab();
            IRB.choices = [];
            if (typeof window.openCrystalCommunication === 'function') {
                if (dlgOpen()) return true; // звонок уже идёт — не переоткрывать кристалл
                window.openCrystalCommunication();
                var answerBtn = $all('[onclick]').filter(isVisible).find(function (b) { return /startCh3ElderCall/.test(b.getAttribute('onclick') || ''); });
                if (answerBtn) { click(answerBtn, 'elder_call_answer'); return true; }
                step('elder_call_modal_wait');
                return true;
            }
            return true;
        }

        // === 17. ЛИНА «Свечные ножи» (квест секты, 01.10). Обёртки кликов
        // Лориана/Алисии/Каспара перехватывают их сцены, пока stage='active'. ===
        var lkStage = flag('linaKnifeStage', '');
        if (lkStage !== 'done' && window.ballPhase !== 'eve' && !window.ballAct1Done) {
            // Квест не принят: Лина в хабе изгоев (окраины, не днём).
            if (lkStage === '') {
                if (!ensureDistrict('outskirts')) return true;
                if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
                if (!flag('sectIntroDone', false)) {
                    if (!dlgOpen() && typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_intro'); }
                    return true;
                }
                if (!window.sectHubActive && typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_hub_open'); return true; }
                // Без подсказок: сперва длинное интро Лины (дефолт-клики «...»),
                // «Берусь.» — первая кнопка финального меню. Липкая подсказка
                // здесь блокировала бы интро (неэксклюзивный выбор).
                IRB.choices = [];
                IRB.sticky = false;
                if (typeof window.ch3SectantClick === 'function') { if (!dlgOpen()) window.ch3SectantClick(30); step('lina_accept'); }
                return true;
            }
            // Активен, зацепки нет: Каспар (кухня — обёртка даёт след за один разговор).
            if (lkStage === 'active' && !flag('linaKnifeLead', false)) {
                if (!ensureInRich()) return true;
                if (!ensureCityAwake()) return true;
                if (!enterManor()) return true;
                IRB.choices = [];
                if (typeof window.ch3CookClick === 'function') { if (!dlgOpen()) window.ch3CookClick(); step('lina_ask_kaspar'); }
                return true;
            }
            // След есть: библиотека (особняк, ДНЁМ) → хаб библиотеки → Августа → выкуп 1500з.
            if (lkStage === 'active' && flag('linaKnifeLead', false)) {
                if (!ensureDistrict('rich')) return true;
                if (!ensureCityAwake()) return true;
                if (!enterManor()) return true;
                if (!enterLibraryHub()) return true;
                IRB.choices = [/Спросить о записке инквизиторов/i, /Заплатить/i, /\.{3}/, /\.{3}/, /Оторвать часть с подписью/i, /\.{3}/];
                if (typeof window.ch3LibraryClick === 'function') { if (!dlgOpen()) window.ch3LibraryClick(); step('lina_augusta'); }
                return true;
            }
            // Записка в инвентаре: сдать Лине (хаб изгоев).
            if (lkStage === 'note') {
                if (!ensureDistrict('outskirts')) return true;
                if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
                if (!window.sectHubActive && typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_hub_open'); return true; }
                IRB.choices = [/Отдать записку/i, /Развернуть записку перед отдачей/i];
                if (typeof window.ch3SectantClick === 'function') { if (!dlgOpen()) window.ch3SectantClick(30); step('lina_handin'); }
                return true;
            }
        }

        // === 18. БАРТО «Отчаяние слабоверящего» (квест секты, 01.10). ===
        var btStage = flag('bartoStage', '');
        if (btStage !== 'done' && !flag('bartoDead', false) && window.ballPhase !== 'eve' && !window.ballAct1Done) {
            // Не принят: три подхода к Барто (карточка хаба изгоев).
            // Навигация внутри веток: еда в окраины ЗАКРЫВАЕТ открытый диалог,
            // из-за чего сцена помощника перерисовывалась с нуля каждый тик.
            if (btStage === '') {
                if (!ensureDistrict('outskirts')) return true;
                if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
                if (!flag('sectIntroDone', false)) {
                    if (!dlgOpen() && typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_intro'); }
                    return true;
                }
                if (!window.sectHubActive && typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_hub_open'); return true; }
                IRB.choices = [];
                if (typeof window.ch3SectantClick === 'function') { if (!dlgOpen()) window.ch3SectantClick(31); step('barto_approach', String(flag('bartoApproachCount', 0))); }
                return true;
            }
            // Исповедован: помощник — Алисия (обёртка клика).
            // Мигрень Алисии (испытание Иллюминатоса, aliciaHeadache) запирает её
            // до бала — обёртка уходит в обычный диалог; тогда помощник — Люциан.
            // Пьяный скандал (drunkInsultDone) так же делает Алисию недоступной
            // (обёртка barto требует !drunkInsultDone, иначе — алерт «отвернулась»
            // по кругу) — помощник тоже Люциан.
            if (btStage === 'confessed') {
                if (flag('aliciaHeadache', false) || flag('drunkInsultDone', false)) {
                    if (!ensureDistrict('rich')) return true;
                    if (!ensureCityAwake()) return true;
                    // Оплата прошла, но диалог оборвали до шага 2: на перерисовке
                    // step 1 прячет «Заплатить» (paid) и показывает лишь «Не сейчас.» —
                    // петля открытия/закрытия. Доводим до step 2 («Люциан согласился»).
                    if (window.bartoLucianPaid && !window.bartoHelper) {
                        if (dlgOpen() && typeof window.showBartoAskLucianStep === 'function') {
                            IRB.choices = []; IRB.sticky = false;
                            window.showBartoAskLucianStep(2);
                            step('barto_helper_lucian_step2');
                        } else if (!dlgOpen() && typeof window.ch3LucianClick === 'function') {
                            window.ch3LucianClick();
                            step('barto_helper_lucian');
                        }
                        return true;
                    }
                    IRB.choices = [/(Заплатить|Напомнить об Иллюминатосе)/i];
                    IRB.sticky = true;
                    if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('barto_helper_lucian'); }
                    return true;
                }
                if (!ensureInRich()) return true;
                if (!ensureCityAwake()) return true;
                if (!enterManor()) return true;
                IRB.choices = [];
                if (typeof window.ch3AliciaClick === 'function') { if (!dlgOpen()) window.ch3AliciaClick(); step('barto_helper_alicia'); }
                return true;
            }
            // Помощник есть: исцеление → спарринг с Дуррианом → награда.
            // Исцеление триггерится ВХОДОМ в секту (обёртка ch3SectEntry):
            // карточка Барто при этой стадии показывает лишь подсказку-заглушку,
            // из-за которой бот гонял диалог по кругу. Выходим из хаба и входим.
            if (btStage === 'helper') {
                // Sticky-подсказки из ветки найма («Заплатить/Напомнить») висят
                // на экране выбора амулета и не дают дефолт-клику выбрать награду.
                if (IRB.choices.length) { IRB.choices = []; IRB.sticky = false; }
                if (window.sectHubActive) {
                    if (typeof window.closeSectHub === 'function') { window.closeSectHub(); step('sect_hub_close'); }
                    return true;
                }
                if (!ensureDistrict('outskirts')) return true;
                if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
                if (typeof window.ch3SectEntry === 'function') { if (!dlgOpen()) window.ch3SectEntry(); step('barto_healing'); }
                return true;
            }
        }

        // === 19. ДУРРИАН «Броня для изгоя» (квест секты, 01.10). ===
        var drStage = flag('durrianStage', '');
        if (drStage !== 'done' && window.ballPhase !== 'eve' && !window.ballAct1Done) {
            // Не принят: Дурриан в хабе изгоев.
            if (drStage === '') {
                if (!ensureDistrict('outskirts')) return true;
                if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
                if (!flag('sectIntroDone', false)) {
                    if (!dlgOpen() && typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_intro'); }
                    return true;
                }
                if (!window.sectHubActive && typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('sect_hub_open'); return true; }
                // Без подсказок: интро Дурриана идёт дефолт-кликами, «Берусь.» —
                // первая кнопка финального меню (неэксклюзивный выбор).
                IRB.choices = [];
                IRB.sticky = false;
                if (typeof window.ch3SectantClick === 'function') { if (!dlgOpen()) window.ch3SectantClick(32); step('durrian_accept'); }
                return true;
            }
            // Спенсер (Нижний, день): дверной отказ любым ответом (pool[0] = Соврать).
            if (drStage === 'active' && !flag('durrianSpencerRefused', false)) {
                if (!ensureDistrict('lower')) return true;
                IRB.choices = [];
                if (typeof window.ch3SpencerClick === 'function') { if (!dlgOpen()) window.ch3SpencerClick(); step('durrian_spencer_door'); }
                return true;
            }
            // Отказ получен: няня выдаёт тайну. Обёртка няни взводит флаг на
            // ПЕРВОМ же клике и дальше пускает в обычный диалог — сцену тайны
            // докликиваем напрямую, пока стадия не сменится на 'truth'.
            if (drStage === 'active' && flag('durrianSpencerRefused', false)) {
                if (!ensureDistrict('rich')) return true;
                if (!ensureCityAwake()) return true;
                if (!enterManor()) return true;
                IRB.choices = [];
                if (typeof window.showNannySpencerScene === 'function') { if (!dlgOpen()) window.showNannySpencerScene(); step('durrian_nanny_truth'); }
                return true;
            }
            // Тайна известна (стадия 'truth'): Спенсер снова → конфронтация → бой → засада Грея.
            if (flag('durrianStage', '') === 'truth') {
                if (!ensureDistrict('lower')) return true;
                IRB.choices = [];
                if (typeof window.ch3SpencerClick === 'function') { if (!dlgOpen()) window.ch3SpencerClick(); step('durrian_confrontation'); }
                return true;
            }
        }

        // === 20. ХРОНОВОРД (второй зов старосты, 01.10): деревня → книга →
        // прошлое → бой за Радана (спец-обработчик в handleBattle) → правда. ===
        if (flag('ch3ElderCallDone', false) && !flag('elderChronicleDone', false)) {
            // Карточка «Староста зовёт» скрыта в изолированных хабах — выходим.
            if (window.libraryHubActive && typeof window.closeLibraryHub === 'function') { window.closeLibraryHub(); step('chronicle_library_close'); return true; }
            if (window.manorHubActive && typeof window.closeManorHub === 'function') { window.closeManorHub(); return true; }
            if (window.sectHubActive && typeof window.closeSectHub === 'function') { window.closeSectHub(); return true; }
            if (window.alchemyHubActive && typeof window.closeAlchemyHub === 'function') { window.closeAlchemyHub(); return true; }
            if (window.castleTierHubActive && typeof window.closeTierHub === 'function') { window.closeTierHub(); step('chronicle_tier_close'); return true; }
            if (window.ballHubActive) { window.ballHubActive = false; }
            if (flag('currentLocation', '') !== 'village') {
                goMainTab();
                if (clickMainCard(/Староста зовёт/i, 'chronicle_go_village')) return true;
                step('chronicle_card_wait');
                return true;
            }
            goMainTab();
            if (IRB.choices.length === 0) IRB.choices = [/Заглянуть внутрь/i, /Идти за старостой/i];
            if (clickMainCard(/Староста/i, 'chronicle_elder')) return true;
            step('chronicle_elder_wait');
            return true;
        }
        // Хроноворд завершён — вернуться из деревни в Ирисмунд (дальнейшие
        // цели живут там; ensureDistrict из деревни не работает).
        if (flag('elderChronicleDone', false) && flag('currentLocation', '') !== 'irismond') {
            goMainTab();
            if (clickMainCard(/Ирисмунд|Продолжение пути/i, 'chronicle_return')) return true;
            step('chronicle_return_wait');
            return true;
        }

        // === 21. БАЛ-МАСКАРАД (финал акта 1, 02.10): подводка Алисии →
        // точка невозврата → канун → хаб бала → арка (вино/барон/Люциан/
        // Тень=Галдик → вторая часть → Алисия vs дворянин → бой за Барто →
        // прыжок) → ballAct1Done. ===
        if (flag('countRisen', false) && !flag('ballAct1Done', false)) {
            // Подводка: карточка «Алисия разыскивает вас» появляется на следующий
            // день после снадобья — если её ещё нет, сутки пролетают.
            if (!flag('ballAnnounced', false) && !flag('ballPhase', '')) {
                if (!ensureDistrict('rich')) return true;
                if (!ensureCityAwake()) return true;
                enterManor();
                if (hasCard(/Алисия разыскивает вас/i)) {
                    IRB.choices = [];
                    if (clickMainCard(/Алисия разыскивает вас/i, 'ball_announce')) return true;
                }
                if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(4, { silent: true });
                step('ball_announce_wait');
                return true;
            }
            // Канун не наступил: ждать дня бала (сутки за тик), затем карточка бала
            // → предупреждение → enterBallEve (точка невозврата: несохранённый
            // Барто гибнет — бот проходит его квест заранее, goal 18).
            if (window.ballPhase !== 'eve') {
                if (!ensureDistrict('rich')) return true;
                if (!ensureCityAwake()) return true;
                enterManor();
                var bLeft = (window.ballDay && typeof window.ch3DayCount === 'number') ? window.ballDay - window.ch3DayCount : 0;
                if (bLeft > 0) {
                    if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(Math.min(4, bLeft * 4), { silent: true });
                    step('ball_wait_days', 'осталось ' + bLeft);
                    return true;
                }
                IRB.choices = [];
                if (clickMainCard(/Бал-маскарад/i, 'ball_eve_enter')) return true;
                step('ball_card_wait');
                return true;
            }
            // Канун: вход в зал (сцена входа → хаб бала).
            if (!window.ballEntered && !window.ballHubActive) {
                if (hasCard(/Бал-маскарад/i)) {
                    IRB.choices = [];
                    if (clickMainCard(/Бал-маскарад/i, 'ball_hall_enter')) return true;
                }
                step('ball_entry_wait');
                return true;
            }
            // Вошли, но вывалились из хаба бала (выход/перезагрузка): возврат в зал.
            // Иначе ходок жмёт первую карточку особняка — «бесконечные дерганья няни».
            if (window.ballEntered && !window.ballHubActive) {
                if (!ensureDistrict('rich')) return true;
                if (!enterManor()) return true;
                if (hasCard(/Бал-маскарад/i)) {
                    IRB.choices = [];
                    if (clickMainCard(/Бал-маскарад/i, 'ball_reenter')) return true;
                }
                step('ball_reenter_wait');
                return true;
            }
            // Хаб бала: линейная арка — жмём первую доступную карточку (гейты
            // флагов сами ведут: вино/барон/Люциан → Тень → вторая часть →
            // Кастория/девочка → Алисия vs дворянин → бой за Барто → прыжок).
            if (dlgOpen()) return true; // сцена в процессе — карточки не трогаем
            goMainTab();
            IRB.choices = [];
            // Вино: одной бутылки хватает (Элеонора «по инвентарю») — после неё
            // карта вина пропускается, иначе ходок зацикливается на 3/3.
            var wineCnt = inv('weismar_wine') || 0;
            var cardsAll = Array.prototype.slice.call(document.querySelectorAll('#main-cards-section .action-card')).filter(function (c) { return c.getBoundingClientRect().width > 0; });
            for (var ci = 0; ci < cardsAll.length; ci++) {
                var cTxt = textOf(cardsAll[ci]);
                if (/Взять бутылку/i.test(cTxt) && wineCnt >= 1) continue;
                if (/Выйти|Покинуть/i.test(cTxt)) continue;
                var bAct = cardsAll[ci].querySelector('.btn-action');
                if (bAct) return click(bAct, 'ball_hub_walk', cTxt.slice(0, 24));
            }
            // Бой-оверлей (Кассиан/дворянин) гасит dialogue-screen через
            // closeDialogueView, а сцена ауры продолжает жить в скрытом
            // экране с кнопкой «...» — карточек нет, диалог невидим: тупик.
            // Возвращаем экран — handleOverlays доведёт «...» до «Прыгнуть в окно».
            var dBall = document.getElementById('dialogue-screen');
            if (dBall && dBall.style.display !== 'flex' && $all('button, .dialogue-btn', dBall).length) {
                try { dBall.style.display = 'flex'; dBall.style.opacity = '1'; dBall.style.zIndex = '1000'; } catch (eBR) {}
                step('ball_dlg_restore');
                return true;
            }
            step('ball_hub_no_cards');
            return true;
        }

        // === 17. АКТ 2: после бала (ballAct1Done) — новая машина целей. ===
        if (flag('ballAct1Done', false) && !flag('act2FinaleDone', false)) {
            return handleAct2();
        }

        // === 18. Проход завершён — книга покрытия. ===
        mergeCoverage();
        IRB.phase = 'pass_end';
        step('pass_goals_done', plan.id);
        return true;
    }

    // ---------- фаза: акт 2 (машинa целей) ----------

    // Правильные ответы экзамена архитектора (archExamData.right).
    var ARCH_EXAM_RIGHT = [1, 1, 0, 1, 0, 2];

    function ensureDistrictCastle() {
        // Если открыт под-хаб особняка — закрыть, чтобы увидеть карточки района.
        // Замковые tier-хабы (общага/гостевые) НЕ закрываем: они часть ночного цикла.
        if (window.manorHubActive && typeof window.closeManorHub === 'function') {
            window.closeManorHub(); step('close_manor_hub'); return true;
        }
        if (flag('irismondDistrict', '') === 'castle') {
            // Tier-хаб открыт — мы уже внутри замка, ночной цикл работает.
            if (window.castleTierHubActive) return true;
            // Флаг может рассинхронизироваться с UI (экзамен-фейл и т.п.) —
            // проверяем, что карточки замка реально отрисованы.
            if (hasCard(/Работы у основания|Спальня рабочих|Гостевые покои|Заготовки церкви/i)) return true;
            // Скрытая под-вкладка (зомби #tab-battle после боя): карточки
            // нулевой ширины, hasCard ложный, а ниже closeDialogueView гасил
            // открытые сюжетные сцены (финал акта 2 зациклился, 10.10).
            var tabMainEl = document.getElementById('tab-main');
            if (tabMainEl && getComputedStyle(tabMainEl).display === 'none') {
                goMainTab(); step('castle_tab_restore'); return true;
            }
            // Карточек нет при открытой сцене — не гасим её, ждём (antiStall
            // восстановит хаб, если тупик).
            if (dlgOpen()) { step('castle_scene_hold'); return true; }
            // Карточек замка нет — принудительно едем.
        }
        if (typeof window.closeDialogueView === 'function') { try { window.closeDialogueView(true); } catch (e) {} }
        if (typeof window.ch3GoDistrict === 'function') { window.ch3GoDistrict('castle'); step('travel_castle'); return true; }
        return false;
    }

    function act2SkipNightLock() {
        if (!flag('act2NightLock', false)) return true;
        if (clickMainCard(/Ночь после бала/i, 'act2_night_lock_card')) return true;
        // Карточка не видна — вызываем напрямую.
        if (!dlgOpen() && typeof window.act2SkipToMorning === 'function') { window.act2SkipToMorning(); step('act2_skip_morning_fn'); return true; }
        step('act2_night_lock_wait');
        return true;
    }

    // Вербовка каменщика: нижний район → контора Блэксвита → нанят.
    function act2EnrollMason() {
        if (flag('act2MasonEnrolled', false)) return true;
        if (!ensureDistrict('lower')) return true;
        if (clickMainCard(/Контора Мессира Блэксвита/i, 'act2_blacksuit_card')) return true;
        step('act2_blacksuit_wait');
        return true;
    }

    // Предупреждение Алисии: богатый район → особняк → карточка предупреждения.
    function act2AliciaWarn() {
        if (flag('act2AliciaWarned', false)) return true;
        if (!ensureDistrict('rich')) return true;
        if (!enterManor()) return true;
        // Карточка предупреждения Алисии (в хабе особняка / main cards).
        if (clickMainCard(/Алисия/i, 'act2_alicia_warn_card')) return true;
        // Фолбэк: прямой вызов сцены.
        if (!dlgOpen() && typeof window.startAct2AliciaWarn === 'function') { window.startAct2AliciaWarn(); step('act2_alicia_warn_fn'); return true; }
        step('act2_alicia_warn_wait');
        return true;
    }

    // Кабинет лорда → предложение архитектора (только warm-барон).
    function act2LordCabinet() {
        if (flag('act2ArchitectAgreed', false) || flag('act2CountMet', false)) return true;
        if (!ensureDistrict('rich')) return true;
        if (!enterManor()) return true;
        if (clickMainCard(/Кабинет лорда/i, 'act2_cabinet_card')) return true;
        if (!dlgOpen() && typeof window.startLordCabinet === 'function') { window.startLordCabinet(); step('act2_cabinet_fn'); return true; }
        step('act2_cabinet_wait');
        return true;
    }

    // Уроки архитектора: учебники → изучение → экзамен.
    function act2LessonsAndExam() {
        if (flag('archExamDone', false) || flag('archExamFailed', false)) return true;
        var wantFail = IRB.plan.act2 && IRB.plan.act2.path === 'arch_fail';
        // БАГ (20.10): prefixes был объявлен ВНУТРИ ветки «провал» (var — это
        // function-scope, но присваивание выполнялось только там). В ветке
        // «успех» prefixes === undefined → prefixes[qj] кидал TypeError
        // («Cannot read properties of undefined (reading '0')») — тик падал
        // ДО клика по «Сдать экзамен», и бот бесконечно крутил менюкнига.
        var prefixes = ['первый', 'второй', 'третий', 'четвёртый', 'пятый', 'шестой'];
        var qj = 0;
        if (!ensureDistrict('rich')) return true;
        goMainTab();
        // Меню изучения содержит «Изучить» (pool[0]) и «Сдать экзамен» — без
        // подсказки handleOverlays жмёт изучение и кружит менюкнига. Армируем
        // очередь до появления меню, чтобы матчер сразу взял экзамен.
        // БАГ (20.10): армирование очереди было ТОЛЬКО для ветки «провал»
        // (wantFail). В ветке «успех» бот без подсказки жал pool[0]
        // («Изучить: Хорошие манеры») по кругу менюкнига и до экзамена
        // не доходил никогда — планы A/C/G зависали на «Уроках архитектора».
        // Армируем в обоих случаях: книги читать не обязательно (экзамен их
        // не проверяет — showArchStudyMenu → startArchExam без флагов).
        if (!dlgOpen()) IRB.choices = [/Сдать экзамен/i];
        if (clickMainCard(/Уроки архитектора/i, 'act2_lessons_card')) return true;
        // Фолбэк: карточка не видна (под-хаб открыт?) — прямой вызов сцены.
        if (!dlgOpen() && typeof window.startArchLessons === 'function') {
            window.startArchLessons();
            step('act2_lessons_fn');
            return true;
        }
        // Сцена уроков: если книги ещё не даны — ждём. Если даны — меню изучения.
        // Меню: «Изучить: Хорошие манеры» / «Изучить: Архитектура» / «Сдать экзамен».
        // Экзамен: кликаем по ответам. Провал 3× → archExamFailed.
        if (dlgOpen()) {
            var dlg = document.getElementById('dialogue-screen');
            var btns0 = $all('#dlg-options button, .dialogue-btn', dlg || document).filter(isVisible);
            if (wantFail) {
                // Меню изучения: сразу к экзамену — иначе handleOverlays щёлкает
                // pool[0] «Изучить» и мы кружим менюкнига без сдачи.
                var examBtn = btns0.filter(function (b) { return /Сдать экзамен/i.test(textOf(b)); })[0];
                if (examBtn) {
                    IRB.choices = []; IRB.sticky = false; IRB.holdUntil = Date.now() + 900;
                    step('arch_exam_start_click');
                    return click(examBtn, 'arch_exam_start');
                }
                // Вопрос экзамена: кликаем НЕправильный ответ (провал 3×).
                var dlgTxt = textOf(document.getElementById('dlg-speaker') || {}) + textOf(dlg);
                if (/Вопрос/i.test(dlgTxt) && btns0.length >= 2) {
                    var qIdx = -1;
                    for (qj = 0; qj < 6; qj++) {
                        if (new RegExp('Вопрос ' + prefixes[qj], 'i').test(dlgTxt)) { qIdx = qj; break; }
                    }
                    if (qIdx >= 0) {
                        var wrongIdx = ARCH_EXAM_RIGHT[qIdx] === 0 ? 1 : 0;
                        if (btns0[wrongIdx]) {
                            IRB.holdUntil = Date.now() + 900;
                            step('arch_exam_wrong', 'q' + qIdx);
                            return click(btns0[wrongIdx], 'arch_exam_wrong');
                        }
                    }
                    step('arch_exam_wait_q');
                    return true;
                }
                // «...» (начало попытки / после ошибки / чтение книги) — пролистать.
                if (btns0.length === 1) {
                    IRB.holdUntil = Date.now() + 900;
                    return click(btns0[0], 'arch_exam_dots');
                }
                step('arch_exam_fail_wait');
                return true;
            }
            // Успешная сдача: кликаем правильные ответы.
            var dlgTxt2 = textOf(document.getElementById('dlg-speaker') || {}) + textOf(dlg);
            if (/Вопрос|экзамен|попытка/i.test(dlgTxt2)) {
                var btns2 = $all('#dlg-options button, .dialogue-btn', document.getElementById('dialogue-screen') || document).filter(isVisible);
                if (btns2.length >= 2) {
                    var qIdx2 = -1;
                    for (qj = 0; qj < 6; qj++) {
                        if (new RegExp('Вопрос ' + prefixes[qj], 'i').test(dlgTxt2)) { qIdx2 = qj; break; }
                    }
                    if (qIdx2 >= 0) {
                        var right2 = ARCH_EXAM_RIGHT[qIdx2];
                        if (btns2[right2]) return click(btns2[right2], 'arch_exam_right', 'q' + qIdx2);
                    }
                }
            }
            // Меню изучения: «Сдать экзамен».
            if (clickByText(document.getElementById('dialogue-screen'), /Сдать экзамен/i, 'arch_exam_start')) return true;
            step('arch_exam_menu_wait');
            return true;
        }
        step('act2_lessons_wait');
        return true;
    }

    // Работы у основания: утро → рабочий день. Вечер/ночь → ждать утро или спать.
    function act2DoWorks() {
        if (!ensureDistrictCastle()) return true;
        var idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 0;
        if (idx === 3) {
            // Ночь: спать (каменщик) или арх-покои.
            var a2 = IRB.plan.act2 || {};
            if (a2.path === 'architect' || (a2.path === 'arch_fail' && flag('archExamDone', false))) {
                // Архитектор: гостевые покои → свои покои → уснуть.
                if (clickMainCard(/Гостевые покои/i, 'act2_guest_night')) return true;
                if (dlgOpen()) {
                    if (clickByText(document.getElementById('dialogue-screen'), /Ваши покои/i, 'act2_arch_room')) return true;
                    if (clickByText(document.getElementById('dialogue-screen'), /Уснуть до утра/i, 'act2_arch_sleep')) return true;
                    step('act2_arch_night_wait');
                    return true;
                }
                step('act2_arch_night_card_wait');
                return true;
            }
            // Каменщик: спальня рабочих → лечь на кровать.
            if (clickMainCard(/Спальня рабочих/i, 'act2_dorm_night')) return true;
            if (dlgOpen()) {
                if (clickByText(document.getElementById('dialogue-screen'), /Лечь на кровать|Уснуть/i, 'act2_mason_sleep')) return true;
                step('act2_mason_night_wait');
                return true;
            }
            step('act2_mason_night_card_wait');
            return true;
        }
        if (idx !== 0) {
            // Не утро: карточка работ неактивна. Пропускаем время до утра
            // через ch3AdvanceTime (день→вечер→ночь→утро).
            var stepsToMorning = (4 - idx) % 4;
            if (stepsToMorning === 0) stepsToMorning = 4;
            if (typeof window.ch3AdvanceTime === 'function') {
                window.ch3AdvanceTime(stepsToMorning, { silent: true });
                step('act2_advance_to_morning', 'idx=' + idx + '→0');
                return true;
            }
            step('act2_works_wait_time', 'idx=' + idx);
            return true;
        }
        // Утро: если открыт ярус-хаб (спальня/гостевые) — закрыть, иначе
        // карточка работ не видна (рисуется только вне хаба).
        if (window.castleTierHubActive && typeof window.closeTierHub === 'function') {
            window.closeTierHub(); step('act2_tier_close'); return true;
        }
        // Утро: кликаем карточку работ / обмера.
        // Если сцена работ уже открыта — сначала Горм (бит 1, день≥2), потом «Закончить день».
        if (dlgOpen()) {
            var dlg = document.getElementById('dialogue-screen');
            var a2w = IRB.plan.act2 || {};
            if ((a2w.path === 'architect' || a2w.path === 'arch_fail') && !flag('archGormAsked', false)) {
                if (clickByText(dlg, /Расспросить Горма/i, 'act2_arch_gorm')) return true;
            }
            if (clickByText(dlg, /Закончить день|Свести планы к вечеру/i, 'act2_work_end')) return true;
            // Прочие be*-кнопки сцены (первая реплика и т.п.).
            return true;
        }
        if (clickMainCard(/Работы у основания|Обмер и план|Взяться за задачу/i, 'act2_works_card')) return true;
        step('act2_works_wait');
        return true;
    }

    // Сбор осколков правды (каменщик, ночь): вещи → проникновение → дух → окно → порог.
    // Стратегия bits: 'min3' — собрать 4 (порог); 'all7' — все; 'none' — не собирать.
    function act2CollectBitsMasonNight() {
        var a2 = IRB.plan.act2 || {};
        if (a2.bits === 'none') return false;
        var bits = flag('castleTruthBits', 0) || 0;
        var arcDay = (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 1;
        var idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 3;
        if (idx !== 3) return false; // только ночью
        var wantCount = a2.bits === 'all7' ? 7 : 4;
        if ((typeof window.castleTruthCount === 'function' ? window.castleTruthCount() : 0) >= wantCount) return false;

        // Открыть спальню.
        if (!dlgOpen() && !flag('__act2DormOpen', false)) {
            if (clickMainCard(/Спальня рабочих/i, 'act2_dorm_bits_open')) { setFlag('__act2DormOpen', true); return true; }
            return false;
        }
        if (!dlgOpen()) return false;
        var dlg = document.getElementById('dialogue-screen');

        // Приоритеты ночи (по кнопкам showWorkersDormStep):
        // 0. Лестница → подслушивание (день≥3, нет castleEavesdropDone): «Тихо отойти» = бит 1.
        //    (Стадия castleStage≥1 = 2+ отработанных дня.)
        if ((typeof window.castleStage === 'function' ? window.castleStage() : 0) >= 1 && !flag('castleEavesdropDone', false)) {
            if (clickByText(dlg, /Подняться на следующий этаж/i, 'act2_bit_stairs')) return true;
        }
        // Выбор подслушивания: тихо уйти = бит 1 (без suspicion).
        if (clickByText(dlg, /Тихо отойти и уйти вниз/i, 'act2_bit_eaves_quiet')) return true;
        // 1. Вещи пропавшего (день≥2, нет бита 8, не searched) → «Осмотреть вещи»
        if (arcDay >= 2 && !flag('castleWorkerThingsSearched', false) && !(bits & 8)) {
            if (clickByText(dlg, /Осмотреть вещи/i, 'act2_bit_things')) return true;
        }
        // 2. Дух (день≥5, нет бита 16, cooldown) → «Не спится — холод»
        if (arcDay >= 5 && !(bits & 16) && arcDay >= (flag('castleSpiritCooldown', 0) || 0)) {
            if (clickByText(dlg, /Не спится/i, 'act2_bit_spirit')) return true;
        }
        // 3. Окно (день≥6, нет бита 32) → «Вгляделся в окно»
        if (arcDay >= 6 && !flag('castleWindowShimmer', false) && !(bits & 32)) {
            if (clickByText(dlg, /Вгляделся в окно/i, 'act2_bit_window')) return true;
        }
        // 4. Проникновение (день≥7, searched, нет бита 8) → «Проникнуть»
        if (arcDay >= 7 && flag('castleWorkerThingsSearched', false) && !(bits & 8)) {
            if (clickByText(dlg, /Проникнуть|недостроенное крыло/i, 'act2_bit_infil')) return true;
        }
        // 5. Порог (день≥8, бит 32, нет бита 64) → «Подкрасться к заготовкам»
        if (arcDay >= 8 && (bits & 32) && !(bits & 64)) {
            if (clickByText(dlg, /Подкрасться|заготовкам церкви/i, 'act2_bit_threshold')) return true;
        }
        return false;
    }

    // Сбор осколков (архитектор, ночь в гостевых/покоях).
    function act2CollectBitsArchNight() {
        var a2 = IRB.plan.act2 || {};
        if (a2.bits === 'none') return false;
        var bits = flag('castleTruthBits', 0) || 0;
        var arcDay = (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 1;
        var wantCount = a2.bits === 'all7' ? 7 : 4;
        if ((typeof window.castleTruthCount === 'function' ? window.castleTruthCount() : 0) >= wantCount) return false;

        // Гостевые покои ночью: «Ваши покои» → archRoomMenu → кнопки битов.
        if (!dlgOpen()) return false;
        var dlg = document.getElementById('dialogue-screen');
        // В арх-покоях (archRoomMenu) ночью: вещи → дух → окно → проникновение.
        if (arcDay >= 2 && !flag('castleWorkerThingsSearched', false) && !(bits & 8)) {
            if (clickByText(dlg, /вещам пропавшего|Спуститься к вещам/i, 'act2_abit_things')) return true;
        }
        if (arcDay >= 5 && !(bits & 16) && arcDay >= (flag('castleSpiritCooldown', 0) || 0)) {
            if (clickByText(dlg, /Не спится/i, 'act2_abit_spirit')) return true;
        }
        if (arcDay >= 6 && !flag('castleWindowShimmer', false) && !(bits & 32)) {
            if (clickByText(dlg, /Вгляделся в окно/i, 'act2_abit_window')) return true;
        }
        if (arcDay >= 7 && flag('castleWorkerThingsSearched', false) && !(bits & 8)) {
            if (clickByText(dlg, /Недостроенное крыло/i, 'act2_abit_infil')) return true;
        }
        return false;
    }

    // Сказка Кастории (после дневника, в гостевых): zлая = дракон (+1 apostasy),
    // добрая = серафим (+1 righteousness). Выбор по плану a2.fairy.
    function act2FairyTale() {
        var a2 = IRB.plan.act2 || {};
        if (!a2.fairy) return false;
        if (flag('castleFairyTaleDone', false)) return false;
        if (!flag('castleDiaryRead', false)) return false;
        if (!dlgOpen()) return false;
        var dlg = document.getElementById('dialogue-screen');
        if (a2.fairy === 'evil') {
            IRB.choices = [/дракона-людоеда/i];
        } else {
            IRB.choices = [/девочке-серафиме/i];
        }
        IRB.sticky = true;
        if (clickByText(dlg, /Почитать Кастории/i, 'act2_fairy_open')) return true;
        step('act2_fairy_choice', a2.fairy);
        return true;
    }

    // Дневные осколки (каменщик): ропот (suspicion), списки (suspicion), ночной двор.
    // Для expel_suspicion намеренно набираем подозрение.
    function act2CollectSuspicionMason() {
        var a2 = IRB.plan.act2 || {};
        if (a2.end !== 'expel_suspicion') return false;
        var susp = flag('castleSuspicion', 0) || 0;
        if (susp >= 3) return false;
        var idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 0;
        var arcDay = (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 1;
        if (dlgOpen()) {
            var dlg = document.getElementById('dialogue-screen');
            // Ропот: «Вякнуть при всех» → +1 suspicion.
            if (clickByText(dlg, /Вякнуть/i, 'act2_susp_rumor')) return true;
            // Списки (спальня, день≥3): «Выписать вычеркнутое имя».
            if (arcDay >= 3 && clickByText(dlg, /Выписать|вычеркнут/i, 'act2_susp_lists')) return true;
            // Ночной двор: «Пройти мимо фонаря».
            if (idx === 3 && clickByText(dlg, /Пройти мимо/i, 'act2_susp_yard')) return true;
            // Подслушивание (день3): «Вжаться в стену» → +1 suspicion.
            if (clickByText(dlg, /Вжаться в стену/i, 'act2_susp_eaves')) return true;
            // Проникновение: «Быстро» → +1 suspicion.
            if (clickByText(dlg, /Быстро, пока темно/i, 'act2_susp_infil')) return true;
            // Порог: «Выйти из укрытия» → +1 suspicion.
            if (clickByText(dlg, /Выйти из укрытия/i, 'act2_susp_threshold')) return true;
            // Сказка: злая (+1 apostasy, не suspicion) — не трогаем здесь.
            return false;
        }
        // Открыть спальню для списков/ночного двора.
        if (idx === 3 || (arcDay >= 3 && idx <= 1)) {
            if (clickMainCard(/Спальня рабочих/i, 'act2_susp_dorm_open')) return true;
        }
        return false;
    }

    // Тренировки Лины (после прихода — 4 осколка): хаб → 3 урока → lightResistBuff.
    function act2LinaTraining() {
        if (flag('linaTrained', false)) return true;
        // Лина пришла в замок (порог 4 осколка): хаб тренировок.
        if (flag('castleLinaArrived', false) || flag('linaCallPending', false)) {
            // Если pending звонок — ждём сцену (оверлеи разберут).
            if (dlgOpen()) return true;
            // Хаб Лины открыт (tier-hub) — кликаем карточку урока.
            if (window.castleTierHubActive === 'lina') {
                if (clickMainCard(/Урок \d|Заключительный урок Лины/i, 'act2_lina_lesson')) return true;
                step('act2_lina_lesson_wait');
                return true;
            }
            // Хаб Лины: кликаем карточку/кнопку тренировок.
            if (clickMainCard(/Тренировк|Лина/i, 'act2_lina_hub')) return true;
            // Прямой вызов хаба.
            if (!dlgOpen() && typeof window.openLinaTrainingHub === 'function') {
                window.openLinaTrainingHub(flag('castleExpelled', false) ? 'outskirts' : 'castle');
                step('act2_lina_hub_fn');
                return true;
            }
            step('act2_lina_wait');
            return true;
        }
        // Звонок после изгнания: сцена ловится оверлеем.
        if (flag('linaCallPending', false)) return true;
        step('act2_lina_not_yet');
        return false;
    }

    // Финал: ≥4 осколка → карточка «Заготовки церкви» → startAct2Finale → бой galdik_child.
    function act2Finale() {
        if (flag('act2FinaleDone', false)) return true;
        var bitsCnt = (typeof window.castleTruthCount === 'function') ? window.castleTruthCount() : (flag('castleTruthBits', 0) ? 1 : 0);
        var a2 = IRB.plan.act2 || {};
        if (a2.end !== 'finale') return false;
        if (bitsCnt < 4) return false; // не хватает осколков
        // Сначала сцена: ensureDistrictCastle при ложном hasCard гасил её
        // closeDialogueView (финал зациклился, 10.10).
        if (dlgOpen()) return true; // сцена финала идёт — оверлеи кликают
        if (!ensureDistrictCastle()) return true;
        // Открытый ярус-хаб прячет карточку «Заготовки церкви».
        if (window.castleTierHubActive && typeof window.closeTierHub === 'function') { window.closeTierHub(); step('act2_finale_tier_close'); return true; }
        if (clickMainCard(/Заготовки церкви/i, 'act2_church_tier')) return true;
        step('act2_finale_wait', 'bits=' + bitsCnt);
        return true;
    }

    // Изгнание по дедлайну: ждать день 16 при <4 осколках. castleDeadlineExpelCheck
    // вызывается игрой автоматически при смене времени; бот просто ждёт.
    function act2WaitDeadlineExpel() {
        var a2 = IRB.plan.act2 || {};
        if (a2.end !== 'expel_deadline') return false;
        if (flag('castleExpelled', false) || flag('act2FinaleDone', false)) return true;
        var arcDay = (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 1;
        step('act2_deadline_wait', 'arcDay=' + arcDay + '/16');
        // Не собираем осколки (bits:'none') — просто ждём. Продолжаем цикл работ/сна.
        return false;
    }

    // Изгнание по прогулкам (expel_night): спать ВНЕ замка 3 ночи, пока Лина
    // не пришла (4 осколка) — с её приходом прогулы больше не караются.
    // castleNightAbsenceCheck срабатывает при смене суток, если не в castle.
    function act2NightAbsenceExpel() {
        var a2 = IRB.plan.act2 || {};
        if (a2.end !== 'expel_night') return false;
        if (flag('castleExpelled', false) || flag('act2FinaleDone', false)) return true;
        var absences = flag('castleNightAbsences', 0) || 0;
        if (absences >= 3) return true; // уже выгнан (флаг поставлен check-ом)
        // Ночь: НЕ идти в замок. Уезжаем на окраины и ждём смену суток.
        var idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 3;
        if (idx === 3) {
            // Предупреждение о выходе из замка («Всё равно выйти»/«Остаться»).
            // НЕ ensureDistrict: тот зовёт closeDialogueView, чей setTimeout(500)
            // гасит display только что открытой сцены → диалог «закрыт» для
            // dlgOpen()/handleOverlays, а кнопки остаются в #dlg-options — петля.
            // beClose НЕ чистит #dlg-options (чистит только beClear): кнопки в
            // display:none — остаток предыдущей сцены, их трогать нельзя.
            var dlg = document.getElementById('dialogue-screen');
            var opts = document.getElementById('dlg-options');
            var sceneLive = !!dlg && dlg.style.display === 'flex' && dlg.getBoundingClientRect().width > 0;
            var leaveBtn = null, stayBtn = null;
            if (sceneLive && opts) {
                var all = opts.querySelectorAll('button');
                for (var bi = 0; bi < all.length; bi++) {
                    var bt = textOf(all[bi]);
                    if (/^Всё равно выйти$/i.test(bt)) leaveBtn = all[bi];
                    else if (/^Остаться$/i.test(bt)) stayBtn = all[bi];
                }
            }
            if (sceneLive && leaveBtn) {
                click(leaveBtn, 'act2_night_abs_leave_click');
                return true;
            }
            if (flag('irismondDistrict', '') === 'outskirts') {
                if (typeof window.ch3AdvanceTime === 'function') {
                    window.ch3AdvanceTime(1, { silent: true });
                    step('act2_night_abs_advance', absences + '/3');
                }
                return true;
            }
            // Ещё в замке. Живая сцена на шаге «...» (только stayBtn/одна кнопка)
            // или предупреждение ещё не открыто.
            if (sceneLive && stayBtn) {
                IRB.choices = [/Всё равно выйти/i];
                step('act2_night_abs_warn_wait');
                return true;
            }
            if (sceneLive) {
                step('act2_night_abs_warn_wait');
                return true;
            }
            // Сцены нет (или она мертва) — открываем напрямую, без
            // closeDialogueView. ch3GoDistrict сам покажет предупреждение.
            if (typeof window.ch3GoDistrict === 'function') {
                window.ch3GoDistrict('outskirts');
                step('act2_night_abs_warn_open');
            }
            return true;
        }
        // День: работаем в замке как обычно (чтобы foremanMet был), но ночуем вне.
        step('act2_night_abs_wait', absences + '/3');
        return false;
    }

    function handleAct2() {
        var plan = IRB.plan;
        var a2 = plan.act2 || {};
        var dlg = document.getElementById('dialogue-screen');
        var idxNow = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 0;

        // === 0. Терминальные исходы: изгнание или финал пройден → конец прохода. ===
        // Без этого секции веток expel_* возвращают true вечно и pass_end не наступает.
        if (flag('castleExpelled', false) || flag('act2FinaleDone', false)) {
            // Мержим ДО концовки-катсцены: финал запускает ролик, который
            // сбрасывает флаги (act2FinaleDone/lucianTestSubject/...) раньше,
            // чем passEnd() прочитает их — ветки пропускались.
            mergeCoverage();
            IRB.phase = 'pass_end';
            step('act2_pass_end', 'expelled=' + flag('castleExpelled', false) + ' finale=' + flag('act2FinaleDone', false) + ' cause=' + flag('castleExpelCause', ''));
            return true;
        }

        // === 0. Ночной лок после бала → утро. ===
        if (flag('act2NightLock', false)) {
            act2SkipNightLock();
            return true;
        }

        // Утренняя сцена (Алисия) — оверлеи разберут; ждём act2MorningDone.
        if (!flag('act2MorningDone', false)) {
            step('act2_morning_wait');
            return true; // оверлеи кликают be*-сцену
        }

        // === 0.5. Догоняем установку дедлайна тайны замка после экзамена ===
        // castleRiddleDeadline ставит castleMaybeFirstTierIntro() — штатные
        // триггеры: travel в замок (story_time:81) и разговор с десятником.
        // Бот после экзамена может оказаться в гостевых без travel'а (dl=0 →
        // castleArcDay() навсегда 1 → ночные биты arcDay>=2 не открываются →
        // вечная петля «сон → act2_finale_bits_wait(bits=1)» без роста day).
        // Вызов идемпотентен: для архитектора с done-intro функция ставит dl,
        // beSave() и сразу возвращается (гостевые уже показывались).
        if (window.act2ArchitectAgreed && window.archExamDone && !window.castleRiddleDeadline
            && !(typeof battleState !== 'undefined' && battleState && battleState.active)
            && typeof window.castleMaybeFirstTierIntro === 'function') {
            window.castleMaybeFirstTierIntro();
            step('act2_deadline_fix', 'dl=' + window.castleRiddleDeadline);
        }

        // === 1. Вербовка: каменщик (всегда) или архитектор (warm). ===
        if (!flag('act2MasonEnrolled', false)) {
            act2EnrollMason();
            return true;
        }
        // Предупреждение Алисии нужно ВСЕМ (дорога к замку требует act2AliciaWarned).
        if (!flag('act2AliciaWarned', false)) {
            act2AliciaWarn();
            return true;
        }

        // === 0.6. Квест «Проверить сектантов»: визит в хижину (окраины). ===
        // ch3SectEntry ставит act2SectChecked при входе (act2MorningDone уже true).
        // Выезд из замка требует подтверждения («Всё равно выйти»); чужие
        // сюжетные диалоги не блокируем — иначе петля act2_sect_ingress_wait.
        // Если замок не отпускает («загадка не разгадана») — после 150 тиков
        // сдаёмся и не дёргаем флоу (IRB.sectTries сбрасывается до morning).
        if (!flag('act2MorningDone', false)) IRB.sectTries = 0;
        if (a2.end !== 'expel_night' && flag('act2MorningDone', false) && !flag('act2SectChecked', false)
            && flag('irismondDistrict', '') === 'castle' && (IRB.sectTries || 0) <= 150) {
            IRB.sectTries = (IRB.sectTries || 0) + 1;
            if (window.sectHubActive) { step('act2_sect_ingress_wait'); return true; }
            if (dlgOpen()) {
                if (clickByText(document.getElementById('dialogue-screen'), /Всё равно выйти/i, 'act2_sect_leave_confirm')) return true;
            } else if (ensureDistrict('outskirts')) {
                if (typeof window.ch3SectEntry === 'function') { window.ch3SectEntry(); step('act2_sect_visit'); return true; }
            }
        }
        if (flag('act2SectChecked', false) && flag('irismondDistrict', '') === 'outskirts') {
            if (dlgOpen()) { step('act2_sect_leave_wait'); return true; }
            if (window.sectHubActive && typeof window.closeSectHub === 'function') { window.closeSectHub(); step('act2_sect_close'); return true; }
            ensureDistrictCastle();
            step('act2_sect_return');
            return true;
        }

        // === 2. Архитекторская ветка (если план). ===
        if (a2.path === 'architect' || a2.path === 'arch_fail') {
            // Кабинет лорда → согласие.
            if (!flag('act2ArchitectAgreed', false) && !flag('act2CountMet', false)) {
                act2LordCabinet();
                return true;
            }
            // Если барон не warm (step 31) — путь архитектора закрыт, идём каменщиком.
            if (!flag('act2ArchitectAgreed', false)) {
                // act2CountMet=true, но не согласился — каменщик.
                step('act2_arch_declined_mason');
                // Продолжаем как каменщик (ниже).
            } else {
                // Уроки и экзамен.
                if (!flag('archExamDone', false) && !flag('archExamFailed', false)) {
                    act2LessonsAndExam();
                    return true;
                }
                // Провал экзамена (arch_fail): act2ArchitectAgreed сброшен игрой → каменщик.
                if (flag('archExamFailed', false)) {
                    step('act2_arch_failed_fallback');
                    // Продолжаем как каменщик.
                } else {
                    // Экзамен сдан → презентация (оверлеи) → district=castle автоматически.
                    if (dlgOpen()) { step('act2_present_wait'); return true; }
                    // После презентации район уже castle — идём в замок.
                }
            }
        }

        // === 3. Дорога в замок (если ещё не там). ===
        // expel_night: ночуем ВНЕ замка — раньше ensureDistrictCastle/секции ночи,
        // иначе бот вернётся в dorm и castleNightAbsences не вырастет.
        if (a2.end === 'expel_night') {
            if (act2NightAbsenceExpel()) return true;
            // День/вечер: работаем в замке как обычно (foremanMet), ночуем вне.
            if (idxNow !== 0 && !dlgOpen()) {
                if (typeof window.ch3AdvanceTime === 'function') {
                    window.ch3AdvanceTime(1, { silent: true });
                    step('act2_night_abs_advance', (flag('castleNightAbsences', 0) || 0) + '/3');
                }
                return true;
            }
            if (dlgOpen()) {
                // act2NightAbsenceExpel мог вооружить очередь («Всё равно выйти»)
                // — не сбрасываем её, иначе предупреждение зациклится.
                if (!IRB.choices.length) { IRB.sticky = false; IRB.hintWaitSince = 0; }
                step('act2_night_abs_dlg');
                return true;
            }
            // Утро: работаем.
            act2DoWorks();
            return true;
        }
        if (!ensureDistrictCastle()) return true;

        // === 4. Первое прибытие: работы → десятник → заселение. ===
        // castleMaybeFirstTierIntro сам запускает dorm/guest при foremanMet.
        // Просто кликаем работы, пока foremanMet не станет true.
        if (a2.path === 'architect' && flag('archExamDone', false)) {
            // Архитектор: гостевые покои → заселение.
            if (!flag('castleGuestIntroDone', false)) {
                if (dlgOpen()) return true; // сцена заселения
                if (clickMainCard(/Гостевые покои/i, 'act2_arch_settle')) return true;
                step('act2_arch_settle_wait');
                return true;
            }
        } else {
            // Каменщик: работы → десятник.
            if (!flag('castleForemanMet', false)) {
                act2DoWorks(); // откроет сцену десятника
                return true;
            }
        }

        // === 5. Зонд Галдика (архитектор, 3-й день работ). ===
        // Сцена запускается игрой из startArchitectWorkDay — боту нужно только
        // дождаться её (dlgOpen), ответить верно и не перехватывать карточку работ.
        if ((flag('castleArchDaysWorked', 0) || 0) === 3 && !flag('galdikProbeDone', false) && (a2.path === 'architect') && dlgOpen()) {
            // Верные ответы: восток + чертежи/своды/сроки.
            IRB.choices = [/восток.*Гвендин/i, /чертежи.*свод.*сроки/i];
            IRB.sticky = true;
            step('act2_probe_wait');
            return true;
        }

        // === 6. День 4 (каменщик): прерывание Галдика — eavesdrop/castoria. ===
        if ((flag('castleDaysWorked', 0) || 0) === 3 && !flag('castleDay4Done', false) && a2.path !== 'architect') {
            if (dlgOpen()) {
                // Выбор: подслушать (eavesdrop) или Кастория (castoria).
                if (a2.day4 === 'castoria') {
                    IRB.choices = [/Подняться на второй этаж/i];
                } else {
                    IRB.choices = [/Остаться подслушивать/i];
                }
                IRB.sticky = true;
                step('act2_day4_choice', a2.day4);
                return true;
            }
            // Сцена ещё не запущена — кликаем карточку работ: startMasonWorkDay
            // сам запустит startDay4Interrupt при castleDaysWorked===3.
            // Если не утро — сначала спим (продвижение к утру).
            if (idxNow === 0) { act2DoWorks(); return true; }
            if (idxNow === 3) {
                if (dlgOpen()) {
                    if (clickByText(dlg, /Лечь на кровать|Уснуть/i, 'act2_d4_sleep')) return true;
                }
                if (clickMainCard(/Спальня рабочих/i, 'act2_d4_dorm')) return true;
            }
            // Вечер/день: пропуск до ночи/утра через ch3AdvanceTime.
            if (typeof window.ch3AdvanceTime === 'function') { window.ch3AdvanceTime(1, { silent: true }); step('act2_d4_advance'); return true; }
            step('act2_day4_wait');
            return true;
        }

        // === 6b. План работ для Елены (архитектор, bit 2 «Вистерионы связаны»). ===
        if ((a2.path === 'architect') && flag('archExamDone', false) && !flag('archPlanVisitDone', false) && idxNow !== 3) {
            if (dlgOpen()) {
                // Сцена визита: ждём оверлеи; выбор «Спросить прямо» даёт +1 suspicion — пропускаем.
                if (clickByText(dlg, /\.\.\./i, 'act2_plan_ellipsis')) return true;
                step('act2_plan_visit_wait');
                return true;
            }
            // Карта визита — внутри хаба «Покои семьи Вистерион» (tier=vist),
            // на главной карте её нет → сначала открываем покои. Из чужого
            // ярус-хаба (guest/dorm) карточка «Покои семьи Вистерион» не
            // рисуется — выходим в главный хаб замка.
            if (window.castleTierHubActive && window.castleTierHubActive !== 'vist') {
                if (typeof window.closeTierHub === 'function') { window.closeTierHub(); step('act2_plan_tier_close'); return true; }
            }
            if (window.castleTierHubActive !== 'vist') {
                if (clickMainCard(/Покои семьи Вистерион/i, 'act2_plan_vist_open')) return true;
                step('act2_plan_vist_wait');
                return true;
            }
            if (clickMainCard(/План работ для Елены/i, 'act2_plan_visit_card')) return true;
            step('act2_plan_visit_card_wait');
            return true;
        }

        // === 6c. Кастория (день≥4) → ключ → дневник Густава (бит 4). ===
        // Карточки живут в гостевом хабе; без них a2_castoria_key/a2_diary/
        // сказка Кастории недостижимы. Только день/вечер (утро — работы:
        // гром/проба), и только если карточка реально может появиться —
        // иначе цикл без продвижения времени.
        if ((a2.path === 'architect') && flag('archExamDone', false) && idxNow !== 3 && a2.bits !== 'none') {
            var wantC = a2.bits === 'all7' ? 7 : 3;
            var cntC = (typeof window.castleTruthCount === 'function') ? window.castleTruthCount() : 0;
            var arcC = (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 1;
            if (cntC < wantC) {
                if (!flag('castleCastoriaKeyGiven', false)) {
                    // Ключ Кастория отдаёт только с 4-го дня — раньше карточки нет.
                    if (arcC >= 4 && idxNow !== 0) {
                        if (dlgOpen()) {
                            // Кнопки по порядку сцены: «Сыграть…» → «…» → «Согласиться».
                            IRB.choices = [/Сыграть в разведчиков/i, /Согласиться/i];
                            step('act2_castoria_scene');
                            return true;
                        }
                        if (window.castleTierHubActive && window.castleTierHubActive !== 'guest') {
                            if (typeof window.closeTierHub === 'function') { window.closeTierHub(); step('act2_castoria_tier_close'); return true; }
                        }
                        if (window.castleTierHubActive !== 'guest') {
                            if (clickMainCard(/Гостевые покои/i, 'act2_castoria_guest_open')) return true;
                            step('act2_castoria_guest_wait');
                            return true;
                        }
                        if (clickMainCard(/Кастория зовёт в разведчики/i, 'act2_castoria_card')) return true;
                        step('act2_castoria_card_wait');
                        return true;
                    }
                } else if (!flag('castleDiaryRead', false)) {
                    if (dlgOpen()) {
                        IRB.choices = [/Заглянуть в дневник/i, /Закрыть дневник/i, /Вернуться в коридор/i];
                        step('act2_gustav_scene');
                        return true;
                    }
                    if (window.castleTierHubActive && window.castleTierHubActive !== 'guest') {
                        if (typeof window.closeTierHub === 'function') { window.closeTierHub(); step('act2_gustav_tier_close'); return true; }
                    }
                    if (window.castleTierHubActive !== 'guest') {
                        if (clickMainCard(/Гостевые покои/i, 'act2_gustav_guest_open')) return true;
                        step('act2_gustav_guest_wait');
                        return true;
                    }
                    if (clickMainCard(/Комната Густава/i, 'act2_gustav_card')) return true;
                    step('act2_gustav_card_wait');
                    return true;
                }
            }
            // === Сказка Кастории: после дневника, ВНЕ условия набора битов ===
            // (иначе a2_fairy_evil/right недостижимы: цепочка 6c закрывалась).
            if (flag('castleDiaryRead', false) && a2.fairy && !flag('castleFairyTaleDone', false)) {
                if (dlgOpen()) {
                    if (act2FairyTale()) return true;
                    step('act2_fairy_guest_wait');
                    return true;
                }
                if (window.castleTierHubActive && window.castleTierHubActive !== 'guest') {
                    if (typeof window.closeTierHub === 'function') { window.closeTierHub(); step('act2_fairy_tier_close'); return true; }
                }
                if (window.castleTierHubActive !== 'guest') {
                    if (clickMainCard(/Гостевые покои/i, 'act2_fairy_guest_open')) return true;
                    step('act2_fairy_guest_wait');
                    return true;
                }
                if (clickMainCard(/Почитать Кастории/i, 'act2_fairy_card')) return true;
                step('act2_fairy_card_wait');
                return true;
            }
        }

        // === 7. Сбор осколков / подозрение (ночь). ===
        if (idxNow === 3) {
            if (a2.path === 'architect' && flag('archExamDone', false)) {
            // Архитектор: открыть гостевые → свои покои → биты.
            if (dlgOpen()) {
                if (act2FairyTale()) return true;
                if (act2CollectBitsArchNight()) return true;
                // Сон.
                if (clickByText(dlg, /Уснуть до утра/i, 'act2_arch_sleep')) return true;
                if (clickByText(dlg, /Ваши покои/i, 'act2_arch_room_enter')) return true;
                step('act2_arch_night_idle');
                return true;
            }
            // Открытый ярус-хаб (vist после визита к Елене, dorm) прячет
            // главные карточки — ночная цель зависает на act2_arch_night_card.
            if (window.castleTierHubActive && window.castleTierHubActive !== 'guest') {
                if (typeof window.closeTierHub === 'function') { window.closeTierHub(); step('act2_night_tier_close'); return true; }
            }
            if (clickMainCard(/Гостевые покои/i, 'act2_guest_bits_open')) return true;
            // Уже внутри guest-хаба → «Ваши покои» (startArchitectRoom).
            if (window.castleTierHubActive === 'guest') {
                if (clickMainCard(/Ваши покои/i, 'act2_arch_room')) return true;
                step('act2_guest_room_wait');
                return true;
            }
            step('act2_arch_night_card');
            return true;
        }
        // Каменщик.
        if (dlgOpen()) {
            var dlgM = document.getElementById('dialogue-screen');
            // Загадка духа (startCastleSpiritNight): дефолт-клик берёт первую
            // кнопку «Крыло…» → провал и cooldown; верный ответ — «Мальчик».
            // «Спрятать руку» просто закрывает сцену без бита → тоже цикл.
            if (clickByText(dlgM, /Мальчик в дверях храма/i, 'act2_spirit_boy')) return true;
            if (clickByText(dlgM, /Сжать кольцо и не отпускать/i, 'act2_spirit_ring')) return true;
            if (act2FairyTale()) return true;
            if (act2CollectBitsMasonNight()) return true;
            if (act2CollectSuspicionMason()) return true;
            // Сон.
            if (clickByText(dlg, /Лечь на кровать/i, 'act2_mason_sleep')) return true;
            step('act2_mason_night_idle');
            return true;
        }
        // Уже внутри dorm-хаба → «Ваши покои» (startMasonBunk).
        if (window.castleTierHubActive === 'dorm') {
            // expel_suspicion: до сна надо взять ночной двор (+1 подозрение),
            // иначе койка уводит в сон и подозрение никогда не доходит до 3.
            if (a2.end === 'expel_suspicion' && (flag('castleSuspicion', 0) || 0) < 3 && !flag('castleNightYardDone', false)) {
                if (clickMainCard(/Ночной двор/i, 'act2_susp_yard_hub')) return true;
            }
            // Сбор битов: карточки ночи лежат В dorm-хабе (не в диалоге!) —
            // без этого койка уносила в сон до нужных битов и finale
            // не набирал min3 до дедлайна. Подозрения не трогаем (finale).
            if (a2.bits !== 'none' && a2.end === 'finale') {
                var bitsN = flag('castleTruthBits', 0) || 0;
                var wantN = a2.bits === 'all7' ? 7 : 3;
                var cntN = (typeof window.castleTruthCount === 'function') ? window.castleTruthCount() : 0;
                var arcN = (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 1;
                if (cntN < wantN) {
                    if (arcN >= 2 && !flag('castleWorkerThingsSearched', false) && !(bitsN & 8)) {
                        if (clickMainCard(/ВЕЩИЦЫ|Вещи пропавшего/i, 'act2_bit_things_card')) return true;
                    }
                    if (arcN >= 3 && !flag('castleEavesdropDone', false)) {
                        if (clickMainCard(/Подняться на следующий этаж/i, 'act2_bit_stairs_card')) return true;
                    }
                    if (arcN >= 5 && !(bitsN & 16)) {
                        if (clickMainCard(/Не спится/i, 'act2_bit_spirit_card')) return true;
                    }
                    if (arcN >= 6 && !(bitsN & 32)) {
                        if (clickMainCard(/Вгляделся в окно/i, 'act2_bit_window_card')) return true;
                    }
                    if (arcN >= 7 && flag('castleWorkerThingsSearched', false) && !(bitsN & 8)) {
                        if (clickMainCard(/Проникнуть|недостроенное крыло/i, 'act2_bit_infil_card')) return true;
                    }
                }
            }
            if (clickMainCard(/Ваша койка/i, 'act2_mason_bunk')) return true;
            step('act2_dorm_bunk_wait');
            return true;
        }
        // Открыть спальню (или гостевые для сказки).
        if (a2.fairy && !flag('castleFairyTaleDone', false) && flag('castleDiaryRead', false)) {
            if (clickMainCard(/Гостевые покои/i, 'act2_fairy_guest_open')) return true;
        }
        if (clickMainCard(/Спальня рабочих/i, 'act2_dorm_open')) return true;
        step('act2_mason_night_card');
        return true;
        }

        // === 8. Подозрение днём (expel_suspicion): ропот/списки. ===
        if (a2.end === 'expel_suspicion' && idxNow !== 3) {
            if (dlgOpen()) {
                if (act2CollectSuspicionMason()) return true;
                // Если нет точек подозрения — ждём ночи/работ.
                step('act2_susp_idle');
                return true;
            }
        }

        // === 9. Лина (после прихода — 4 осколка): тренировки. ===
        if (a2.lina) {
            var linaReady = flag('castleLinaArrived', false) ||
                (typeof window.castleTruthCount === 'function' && window.castleTruthCount() >= 4) ||
                flag('linaCallPending', false);
            if (linaReady && !flag('linaTrained', false)) {
                if (act2LinaTraining()) return true;
                // Если ещё не пришла — работаем дальше.
            }
        }

        // === 10. Финал (bits≥4, end=finale). ===
        if (a2.end === 'finale') {
            if (act2Finale()) return true;
            // Не хватает осколков — продолжаем сбор (ночь) и работы (утро).
            step('act2_finale_bits_wait', 'bits=' + ((typeof window.castleTruthCount === 'function') ? window.castleTruthCount() : 0));
            // Продолжаем цикл: работы утром, сбор ночью.
            if (idxNow === 0) { act2DoWorks(); return true; }
            // День/вечер: время стоит — доводим до ночи (сбор) или утра (работы).
            if (idxNow === 1 || idxNow === 2) {
                if (typeof window.ch3AdvanceTime === 'function') {
                    window.ch3AdvanceTime(1, { silent: true }); step('act2_finale_advance', 'idx=' + idxNow);
                }
                return true;
            }
            return true;
        }

        // === 11. Изгнание по дедлайну/прогулкам. ===
        if (a2.end === 'expel_deadline') {
            if (flag('castleExpelled', false) || flag('act2FinaleDone', false)) return true;
            // Цикл: работы + сон (без сбора осколков).
            if (idxNow === 0) { act2DoWorks(); return true; }
            if (idxNow === 3) {
                if (dlgOpen()) {
                    if (clickByText(dlg, /Лечь на кровать/i, 'act2_deadline_sleep')) return true;
                    step('act2_deadline_night_idle');
                    return true;
                }
                if (clickMainCard(/Спальня рабочих/i, 'act2_deadline_dorm')) return true;
                step('act2_deadline_night_card');
                return true;
            }
            // День/вечер: диалоги (шёпот старика и т.п.) разобрать, время
            // довести до ночи (сон) — иначе вечная петля act2_deadline_cycle.
            if (dlgOpen()) {
                step('act2_deadline_dlg_idle');
                return true;
            }
            if (typeof window.ch3AdvanceTime === 'function') {
                window.ch3AdvanceTime(1, { silent: true });
                step('act2_deadline_advance', 'idx=' + idxNow);
                return true;
            }
            step('act2_deadline_cycle', 'arcDay=' + ((typeof window.castleArcDay === 'function') ? window.castleArcDay() : '?'));
            return true;
        }
        if (a2.end === 'expel_night') {
            if (act2NightAbsenceExpel()) return true;
            // Днём работаем (foremanMet), ночью уезжаем.
            if (idxNow === 0) { act2DoWorks(); return true; }
            // День/вечер: открытый диалог (шёпот старика и т.п.) — снять
            // липкую очередь и довести сцену, иначе петля act2_night_abs_wait.
            if (dlgOpen()) {
                IRB.choices = []; IRB.sticky = false; IRB.hintWaitSince = 0;
                var dotsBtn = $all('#dlg-options button, #dlg-options .dialogue-btn').filter(isVisible)
                    .filter(function (b) { return /^\s*\.\.\.\s*$/i.test(textOf(b)); })[0];
                if (dotsBtn) { step('act2_night_abs_dots'); return click(dotsBtn, 'act2_night_abs_dots_click'); }
                step('act2_night_abs_dlg');
                return true;
            }
            if (typeof window.ch3AdvanceTime === 'function') {
                window.ch3AdvanceTime(1, { silent: true });
                step('act2_night_abs_advance', (flag('castleNightAbsences', 0) || 0) + '/3');
                return true;
            }
            return true;
        }
        if (a2.end === 'expel_suspicion') {
            if (flag('castleExpelled', false) || flag('act2FinaleDone', false)) return true;
            // Цикл: работы + набор подозрения (нужно 3: ропот уже взят;
            // списки десятника и ночной двор — карточки хаба, их надо кликать
            // ДО работ/сна, иначе подозрение стоит на 1 и изгнание приходит
            // по дедлайну, а не по suspicion).
            var suspNow = flag('castleSuspicion', 0) || 0;
            if (suspNow < 3 && !dlgOpen()) {
                if (clickMainCard(/Списки десятника/i, 'act2_susp_lists_card')) return true;
                if (clickMainCard(/Ночной двор/i, 'act2_susp_yard_card')) return true;
            }
            if (idxNow === 0) { act2DoWorks(); return true; }
            if (idxNow === 3) {
                if (dlgOpen()) {
                    if (act2CollectSuspicionMason()) return true;
                    if (clickByText(dlg, /Лечь на кровать/i, 'act2_susp_sleep')) return true;
                    step('act2_susp_night_idle');
                    return true;
                }
                if (window.castleTierHubActive === 'dorm' && suspNow < 3) {
                    if (clickMainCard(/Ночной двор/i, 'act2_susp_yard_hub')) return true;
                }
                if (clickMainCard(/Спальня рабочих/i, 'act2_susp_dorm')) return true;
                step('act2_susp_night_card', 'susp=' + suspNow + ' yard=' + flag('castleNightYardDone', false) + ' lists=' + flag('castleListsTried', false) + ' hub=' + (window.castleTierHubActive || '-'));
                return true;
            }
            // День/вечер: точки подозрения (списки) открываются из диалога,
            // а время без продвижения стояло на месте — петля act2_susp_cycle.
            if (dlgOpen()) {
                if (act2CollectSuspicionMason()) return true;
                step('act2_susp_idle');
                return true;
            }
            if (act2CollectSuspicionMason()) return true;
            if (typeof window.ch3AdvanceTime === 'function') { window.ch3AdvanceTime(1, { silent: true }); step('act2_susp_advance', 'idx=' + idxNow); return true; }
            step('act2_susp_cycle');
            return true;
        }

        // === 12. Fallback: работаем/спим до наступления нужного исхода. ===
        if (idxNow === 0) { act2DoWorks(); return true; }
        step('act2_idle_fallback', 'end=' + a2.end);
        return true;
    }

    // Хелпер: правда о разделении города — Льюис в секте (окраины, не день).
    function hearDivisionTruth() {
        if (!ensureDistrict('outskirts')) return true;
        if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
        if (!flag('sectIntroDone', false)) {
            // Интро уже играет — оверлей сам шагает (не перезапускать сцену).
            if (dlgOpen()) { IRB.choices = []; return true; }
            if (typeof window.ch3SectEntry === 'function') { if (!dlgOpen()) window.ch3SectEntry(); step('sect_intro'); return true; }
            return true;
        }
        if (!window.sectHubActive) {
            if (typeof window.ch3SectEntry === 'function') { if (!dlgOpen()) window.ch3SectEntry(); step('sect_hub_open'); return true; }
            return true;
        }
        IRB.choices = [/Запомнить/i];
        if (typeof window.ch3SectantClick === 'function') { window.ch3SectantClick(33); step('lewis_truth'); return true; }
        return true;
    }

    // Хелпер: фляга опьяняющего — фарм нейтральной эссенции → варка у старика.
    function farmOrBrew() {
        if (needEssence('essence_neutral')) {
            if (!window.alchemyHubActive) enterAlchemyHub();
            return farmZone('farm_hills');
        }
        if (!ensureDistrict('outskirts')) return true;
        if (window.ch3TimeOfDay === 'day') { skipTo('evening'); return true; }
        IRB.choices = [/Сварить «Опьяняющее зелье»/i];
        if (typeof window.ch3AlchemistClick === 'function') { if (!dlgOpen()) window.ch3AlchemistClick(); step('brew_drunk'); return true; }
        return true;
    }

    // Хелпер: тихая покупка зелья (магазин, золото уже выдано Творцом).
    function buyPotionQuiet(id) {
        if (typeof window.buyPotion === 'function') {
            try { window.buyPotion(id); step('shop_buy', id); } catch (e) { step('shop_buy_err', id); }
        }
        return true;
    }

    // Хелпер: субъект «Подопытного».
    function runLucianSubject() {
        var mode = IRB.plan.lucian;
        if (!ensureDistrict('rich')) return true;
        if (window.ch3TimeOfDay === 'night') { skipTo('morning'); return true; }
        if (mode === 'soldier_endure' || mode === 'soldier_beaten') {
            // Через барона: обычный визит → солдат → report в лавке.
            // /солдата/i — под текущую кнопку «(Выпросить солдата у барона)».
            IRB.choices = [/солдата/i, /Вернуться к Люциану/i];
            IRB.sticky = true;
            if (typeof window.ch3BaronClick === 'function') { if (!dlgOpen()) window.ch3BaronClick(); step('lucian_baron_soldier'); return true; }
            return true;
        }
        if (mode === 'alicia') {
            // Согласие Алисии берётся дома Ирисмундов («про опыты Люциана» →
            // agreeAliciaTest), а НЕ в лавке: там после принятия квеста меню без
            // субъекта даёт одну «Отойти» — старая петля lucian_hint_alicia не
            // ставила lucianTestSubject и зависала навечно (проход C_себя).
            return finishLucianSubject();
        }
        // self
        IRB.choices = [/про особые посохи/i, /Испытать на себе/i, /три Люциана/i];
        IRB.sticky = true;
        if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('lucian_self'); return true; }
        return true;
    }

    function finishLucianSubject() {
        var mode = IRB.plan.lucian;
        var subj = flag('lucianTestSubject', '');
        // Случайный субъект (дефолт-клик в меню Люциана) — доводим ФАКТИЧЕСКИй:
        // testDone важнее совпадения с планом, недостающие ветки покроет след. проход.
        // НО: игра знает только subj='soldier' — endure/beaten уточняет ПЛАН,
        // перезапись mode='soldier' ломала ветку (бот вечного self_wait ждал).
        if (subj && subj !== mode && !(subj === 'soldier' && (mode === 'soldier_endure' || mode === 'soldier_beaten'))) mode = subj;
        if (mode === 'soldier_endure' || mode === 'soldier_beaten') {
            // Солдат отряжен бароном (subj='soldier') — ДОСТАВИТЬ его Люциану:
            // «(Сообщить, что солдат на месте)» запускает тест-бой. Прежний
            // код ждал боя, не начав его (subj !== 'soldier' — перевёрнуто).
            if (!flag('lucianTestDone', false)) {
                // После конца боя с стражником игра 1.1с вешает сцену итога
                // (32 beaten / 33 endured) — не врываться в меню с повторным
                // отчётом, иначе бой перезапускается по кругу.
                if (Date.now() - (IRB.soldierBattleEndedAt || 0) < 2500) {
                    step('lucian_postbattle_wait');
                    return true;
                }
                if (!ensureDistrict('rich')) return true;
                if (window.ch3TimeOfDay === 'night') { skipTo('morning'); return true; }
                IRB.choices = [/солдат/i];
                IRB.sticky = true;
                if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('lucian_report_soldier'); return true; }
                return true;
            }
            // Бой разберёт battle-хендлер (endure — ждём, beaten — валим).
            step('lucian_soldier_battle_wait');
            return true;
        }
        if (mode === 'alicia') {
            if (!ensureDistrict('rich')) return true;
            if (window.ch3TimeOfDay === 'night') { skipTo('morning'); return true; }
            // Алисия: сперва тайна (если не сыграна), потом согласие; затем отчёт Люциану.
            if (!flag('aliciaSecretDone', false) || !flag('lucianTestSubject', '') || subj !== 'alicia') {
                if (!enterManor()) return true;
                IRB.choices = [/Так получилось/i, /\.\.\./, /Обещать/i, /про опыты Люциана/i, /Вернуться к Люциану/i];
                IRB.sticky = true; // ветка lucian_alicia: согласие Алисии
                if (typeof window.ch3AliciaClick === 'function') { if (!dlgOpen()) window.ch3AliciaClick(); step('lucian_alicia_agree'); return true; }
                return true;
            }
            IRB.choices = [/о согласии Алисии/i, /Рад за вашу науку/i];
            IRB.sticky = true;
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('lucian_alicia_report'); return true; }
            return true;
        }
        // self: слепота → разговор с Люцианом.
        if (flag('lucianBlindActive', false)) {
            IRB.choices = [/Моргать/i];
            if (typeof window.ch3LucianClick === 'function') { if (!dlgOpen()) window.ch3LucianClick(); step('lucian_blind_talk'); return true; }
            return true;
        }
        step('lucian_self_wait');
        return true;
    }

    // ---------- книга покрытия и проходы ----------

    function currentPassResults() {
        var res = { quests: {}, branches: {} };
        (window.journalCh3Quests || []).forEach(function (q) {
            var st = 'hidden';
            try { st = q.status(); } catch (e) {}
            res.quests[q.id] = st;
        });
        if (flag('irismondGateResult', '') === 'humble' || flag('irismondGateResult', '') === 'passed') res.branches.gate_humble = true;
        if (flag('irismondGateResult', '') === 'exiled') res.branches.gate_resist = true;
        if (flag('cookDelivered', false) && !flag('drunkInsultDone', false)) res.branches.cook_good = true;
        if (flag('drunkInsultDone', false)) res.branches.cook_drunk = true;
        var stance = flag('lorianStance', '');
        if (stance) res.branches['lorian_' + stance] = true;
        var subj = flag('lucianTestSubject', '');
        var illum = flag('lucianIllumOutcome', '');
        if (subj === 'soldier') res.branches[(IRB.plan.lucian === 'soldier_beaten') ? 'lucian_soldier_beaten' : 'lucian_soldier_endure'] = true;
        if (subj === 'alicia') res.branches.lucian_alicia = true;
        if (subj === 'self') res.branches.lucian_self = true;
        if (illum) res.branches['illum_' + illum] = true;
        if (flag('dessertQuestDone', false)) res.branches.dessert_done = true;
        if (flag('drunkInsultDone', false) || (flag('aliciaHeadache', false) && !flag('dessertQuestDone', false))) res.branches.dessert_failed = true;
        if (flag('countRisen', false)) res.branches.count_risen = true;
        if (flag('ballHeld', false)) res.branches.ball_degraded = true;
        if (flag('ch3ElderCallDone', false)) res.branches.elder_call_done = true;
        if (flag('linaKnifeStage', '') === 'done') res.branches.lina_done = true;
        if (flag('bartoStage', '') === 'done') res.branches.barto_done = true;
        if (flag('durrianStage', '') === 'done') res.branches.durrian_done = true;
        if (flag('elderChronicleDone', false)) res.branches.chronicle_done = true;
        if (flag('ballAct1Done', false)) res.branches.ball_act1 = true;
        // === АКТ 2 ===
        if (flag('act2MasonEnrolled', false) && flag('castleForemanMet', false)) res.branches.a2_mason = true;
        if (flag('act2ArchitectAgreed', false) && flag('archExamDone', false)) res.branches.a2_architect = true;
        if (flag('archExamFailed', false)) res.branches.a2_arch_fail = true;
        if (flag('act2FinaleDone', false) && !flag('castleRiddlesFailed', false)) res.branches.a2_finale = true;
        if (flag('castleExpelCause', '') === 'suspicion') res.branches.a2_expel_suspicion = true;
        if (flag('castleExpelCause', '') === 'deadline') res.branches.a2_expel_deadline = true;
        if ((flag('castleNightAbsences', 0) || 0) >= 3) res.branches.a2_expel_night = true;
        if (flag('linaTrained', false)) res.branches.a2_lina_trained = true;
        if (flag('castleFairyTaleDone', false) && (flag('playerApostasy', 0) || 0) > 0) res.branches.a2_fairy_evil = true;
        if (flag('castleFairyTaleDone', false) && (flag('playerRighteousness', 0) || 0) > 0) res.branches.a2_fairy_right = true;
        var bitsCnt2 = (typeof window.castleTruthCount === 'function') ? window.castleTruthCount() : 0;
        if (bitsCnt2 >= 4) res.branches.a2_bits_min3 = true;
        if (flag('castleCastoriaKeyGiven', false)) res.branches.a2_castoria_key = true;
        if (flag('castleDiaryRead', false)) res.branches.a2_diary = true;
        if (flag('archGormAsked', false)) res.branches.a2_gorm_talk = true;
        if (flag('archPlanVisitDone', false)) res.branches.a2_plan_visit = true;
        if (flag('galdikProbeDone', false)) res.branches.a2_probe = true;
        return res;
    }

    function markBranch(key) {
        try {
            var led = getLedger();
            led.branches[key] = true;
            setLedger(led);
        } catch (e) {}
    }

    function getLedger() {
        try { return JSON.parse(localStorage.getItem(CONFIG.LEDGER_KEY)) || { quests: {}, branches: {} }; }
        catch (e) { return { quests: {}, branches: {} }; }
    }
    function setLedger(led) {
        try { localStorage.setItem(CONFIG.LEDGER_KEY, JSON.stringify(led)); } catch (e) {}
    }

    function mergeCoverage() {
        var led = getLedger();
        var res = currentPassResults();
        Object.keys(res.quests).forEach(function (k) { if (res.quests[k] === 'done') led.quests[k] = true; });
        Object.keys(res.branches).forEach(function (k) { if (res.branches[k]) led.branches[k] = true; });
        setLedger(led);
        return led;
    }

    function coverageGaps(led) {
        var missingQuests = (window.journalCh3Quests || [])
            .map(function (q) { return q.id; })
            .filter(function (id) { return !led.quests[id]; });
        // Ветки, которых требует хотя бы один план матрицы, но ещё нет в книге.
        var wanted = {};
        PLANS.forEach(function (p) {
            wanted[p.gate === 'humble' ? 'gate_humble' : 'gate_resist'] = true;
            wanted[p.cook === 'drink' ? 'cook_drunk' : 'cook_good'] = true;
            wanted['lorian_' + p.lorian] = true;
            if (p.lucian === 'soldier_endure') wanted.lucian_soldier_endure = true;
            if (p.lucian === 'soldier_beaten') wanted.lucian_soldier_beaten = true;
            if (p.lucian === 'alicia') wanted.lucian_alicia = true;
            if (p.lucian === 'self') wanted.lucian_self = true;
            wanted['illum_' + p.illum] = true;
            wanted[p.dessert ? 'dessert_done' : 'dessert_failed'] = true;
        });
        wanted.count_risen = true;
        wanted.elder_call_done = true;
        wanted.lina_done = true;
        wanted.barto_done = true;
        wanted.durrian_done = true;
        wanted.chronicle_done = true;
        wanted.ball_act1 = true;
        // === АКТ 2: хочет все ветки, которые заявлены в PLANS. ===
        PLANS.forEach(function (p) {
            var a2 = p.act2 || {};
            if (a2.path === 'mason') wanted.a2_mason = true;
            if (a2.path === 'architect') wanted.a2_architect = true;
            if (a2.path === 'arch_fail') wanted.a2_arch_fail = true;
            if (a2.end === 'finale') wanted.a2_finale = true;
            if (a2.end === 'expel_suspicion') wanted.a2_expel_suspicion = true;
            if (a2.end === 'expel_deadline') wanted.a2_expel_deadline = true;
            if (a2.end === 'expel_night') wanted.a2_expel_night = true;
            if (a2.lina) wanted.a2_lina_trained = true;
            if (a2.fairy === 'evil') wanted.a2_fairy_evil = true;
            if (a2.fairy === 'right') wanted.a2_fairy_right = true;
            if (a2.bits === 'min3' || a2.bits === 'all7') wanted.a2_bits_min3 = true;
            if (a2.day4 === 'castoria') wanted.a2_castoria_key = true;
        });
        // Универсальные: ключ/дневник доступны в castoria-ветке; gorm/probe — архитектор.
        wanted.a2_gorm_talk = true;
        wanted.a2_probe = true;
        wanted.a2_plan_visit = true;
        // Дневник — через ключ Кастории (castoria-планы); ключ уже wanted выше.
        PLANS.forEach(function (p) {
            var a2 = p.act2 || {};
            if (a2.day4 === 'castoria') wanted.a2_diary = true;
        });
        var missingBranches = BRANCH_KEYS.filter(function (k) { return wanted[k] && !led.branches[k]; });
        return { quests: missingQuests, branches: missingBranches };
    }

    function pickNextPlan(gaps) {
        // Выбор плана, чья фирменная ветка (ch3 ИЛИ act2) ещё не собрана.
        var justDone = IRB.plan ? IRB.plan.id : '';
        for (var i = 0; i < PLANS.length; i++) {
            var p = PLANS[i];
            if (p.id === justDone) continue;
            var key = (p.lucian === 'soldier_endure') ? 'lucian_soldier_endure'
                : (p.lucian === 'soldier_beaten') ? 'lucian_soldier_beaten'
                : (p.lucian === 'alicia') ? 'lucian_alicia' : 'lucian_self';
            if (gaps.branches.indexOf(key) !== -1 || gaps.branches.indexOf('illum_' + p.illum) !== -1) return i;
            // act2-ветки плана.
            var a2 = p.act2 || {};
            var a2Keys = [];
            if (a2.path === 'architect') a2Keys.push('a2_architect');
            if (a2.path === 'arch_fail') a2Keys.push('a2_arch_fail');
            if (a2.end === 'finale') a2Keys.push('a2_finale');
            if (a2.end === 'expel_suspicion') a2Keys.push('a2_expel_suspicion');
            if (a2.end === 'expel_deadline') a2Keys.push('a2_expel_deadline');
            if (a2.end === 'expel_night') a2Keys.push('a2_expel_night');
            if (a2.fairy === 'evil') a2Keys.push('a2_fairy_evil');
            if (a2.fairy === 'right') a2Keys.push('a2_fairy_right');
            if (a2.lina) a2Keys.push('a2_lina_trained');
            for (var ak = 0; ak < a2Keys.length; ak++) {
                if (gaps.branches.indexOf(a2Keys[ak]) !== -1) return i;
            }
        }
        return IRB.passIndex + 1;
    }

    // Отчёт прохода: длительность, тики, собранные квесты/ветки, акт 2,
    // топ шагов. Пишется в IRB.lastPassReport, localStorage (led.passHistory)
    // и консоль — один раз, в конце каждого прохода.
    function buildPassReport(reason, led, gaps) {
        var res = currentPassResults();
        var qDone = Object.keys(res.quests).filter(function (k) { return res.quests[k] === 'done'; });
        var bDone = Object.keys(res.branches).filter(function (k) { return res.branches[k]; });
        var sc = IRB.stepCounts || {};
        var totalSteps = 0;
        var top = Object.keys(sc).map(function (n) { totalSteps += sc[n]; return [n, sc[n]]; })
            .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);
        var a2 = IRB.plan.act2 || {};
        var startAt = IRB.passStartAt || Date.now();
        return {
            pass: IRB.passIndex + 1,
            plan: IRB.plan.id,
            reason: reason,
            startedAt: new Date(startAt).toISOString(),
            endedAt: new Date().toISOString(),
            durationSec: Math.round((Date.now() - startAt) / 1000),
            ticks: IRB.tickCount - (IRB.passStartTick || 0),
            questsDone: qDone,
            branchesDone: bDone,
            stepsTotal: totalSteps,
            topSteps: top,
            act2: {
                path: a2.path || '', end: a2.end || '',
                bits: (typeof window.castleTruthCount === 'function') ? window.castleTruthCount() : 0,
                arcDay: (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 0,
                finale: !!flag('act2FinaleDone', false),
                expelled: !!flag('castleExpelled', false),
                cause: flag('castleExpelCause', '')
            },
            book: {
                quests: Object.keys((led && led.quests) || {}).length,
                branches: Object.keys((led && led.branches) || {}).length,
                gapsQuests: gaps.quests.length,
                gapsBranches: gaps.branches.length
            }
        };
    }

    function writePassReport(reason, led, gaps) {
        try {
            var rep = buildPassReport(reason, led, gaps);
            IRB.lastPassReport = rep;
            led.passHistory = led.passHistory || [];
            led.passHistory.push(rep);
            while (led.passHistory.length > 50) led.passHistory.shift();
            setLedger(led);
            console.log('[IrismondBot] PASS_REPORT ' + JSON.stringify(rep));
            step('pass_report', 'проход ' + rep.pass + ' (' + rep.plan + ') · ' +
                Math.floor(rep.durationSec / 60) + 'м ' + (rep.durationSec % 60) + 'с · ' +
                rep.ticks + ' тиков · веток +' + rep.branchesDone.length + ' · ' +
                'квестов ' + rep.questsDone.length + ' · книга ' + rep.book.branches + ' веток · пробелов ' + rep.book.gapsBranches);
            return rep;
        } catch (e) { console.error('[IrismondBot] pass report:', e); return null; }
    }

    function passEnd() {
        var led = mergeCoverage();
        var gaps = coverageGaps(led);
        var doneAll = gaps.quests.length === 0 && gaps.branches.length === 0;
        var hitLimit = IRB.passIndex + 1 >= CONFIG.MAX_PASSES;
        // Отчёт — до stop/рестарта, пока флаги прохода живы.
        writePassReport(doneAll ? 'goals_done' : (hitLimit ? 'max_passes' : 'continue'), led, gaps);
        step('pass_end', 'проход ' + IRB.plan.id + ' · квестов не собрано: ' + gaps.quests.length + ' · веток: ' + gaps.branches.length);
        if (doneAll || hitLimit) {
            step('all_done_or_limit', 'проходов: ' + (IRB.passIndex + 1));
            IRB.stop();
            return true;
        }
        // Новый проход: с самого начала Ирисмунда — свежая игра, следующий план.
        IRB.passIndex = pickNextPlan(gaps);
        IRB.plan = PLANS[IRB.passIndex % PLANS.length];
        IRB.phase = 'boot';
        IRB.goal = '';
        IRB.choices = [];
        IRB.promptAnswer = null;
        IRB.passStartAt = Date.now();
        IRB.passStartTick = IRB.tickCount;
        IRB.stepCounts = {};
        IRB.dessertBlocked = false;
        IRB.lastStep = '';
        step('new_pass', IRB.plan.id);
        // Не теряем прогресс игрока: первый сейв до прогона сохраняется в отдельный dev-ключ.
        try {
            const __s = localStorage.getItem('izbavlenieSave');
            if (__s && !localStorage.getItem('izbavlenieSave_devBackup')) localStorage.setItem('izbavlenieSave_devBackup', __s);
        } catch (e) {}
        try { localStorage.removeItem('izbavlenieSave'); } catch (e) {}
        if (typeof window.resetGameState === 'function') window.resetGameState(true);
        if (typeof window.startGame === 'function') window.startGame();
        return true;
    }

    // ---------- хаб и цикл ----------

    function handleHub() {
        var hub = document.getElementById('game-hub');
        var hubRect = hub ? hub.getBoundingClientRect() : { width: 0, height: 0 };
        if (!hub || hubRect.width === 0 || hubRect.height === 0) { step('hub_hidden_wait'); return true; }

        if (IRB.phase === 'boot') { IRB.phase = 'cheat'; step('phase_cheat'); }

        if (IRB.phase === 'cheat') return handleCheat();
        if (IRB.phase === 'gates') return handleGates();
        if (IRB.phase === 'ch3') return handleCh3();
        if (IRB.phase === 'pass_end') return passEnd();
        return true;
    }

    function antiStall() {
        if (stuckMs() < CONFIG.PHASE_TIMEOUT_MS) return;
        step('anti_stall', 'фаза ' + IRB.phase + ' зависла, обновляю хаб');
        // Подсказка выбора, которая так и не появилась, — неверное ожидание:
        // сбрасываем очередь, дефолтный клик продолжит движение.
        IRB.choices = [];
        IRB.sticky = false;
        // Чит-фаза: гонка с пробуждением гл. 1 гасит диалог — скрываем и кликаем заново.
        if (IRB.phase === 'cheat') { try { var dC = document.getElementById('dialogue-screen'); if (dC) { dC.style.display = 'none'; dC.style.opacity = '0'; } } catch (eC) {} }
        goMainTab();
        if (typeof window.recoverInterruptedStoryState === 'function') {
            try {
                IRB.internalRecovery = true;
                window.recoverInterruptedStoryState();
                if (typeof window.updateMainCards === 'function') window.updateMainCards();
            } catch (e) {}
            IRB.internalRecovery = false;
        }
        IRB.lastStepAt = Date.now();
    }

    function tick() {
        if (!IRB.running) return;
        IRB.tickCount++;
        try {
            // Периодический мерж покрытия: финальная катсцена/перезапуск игры
            // сбрасывают флаги (act2FinaleDone, lucianTestSubject, ...) раньше,
            // чем passEnd() прочитает их — ветки прохода терялись. Пишем, пока
            // флаги живы (каждые ~25 тиков ≈ 18 с).
            if (IRB.phase === 'ch3' && IRB.tickCount % 25 === 0) mergeCoverage();
            // Пассивный режим — временный (цель гасит диалог/переезжает), автовосстановление.
            if (IRB.dialogueMode === 'passive' && Date.now() > (IRB.passiveUntil || 0)) IRB.dialogueMode = 'auto';
            if (handleOverlays()) return;
            if (handleBattle()) return;
            handleHub();
            antiStall();
        } catch (e) {
            console.error('[IrismondBot] ошибка тика', e);
            // Стек — иначе затык внутри тика невозможно диагностировать.
            if (e && e.stack) console.error('[IrismondBot] стек тика: ' + String(e.stack).split('\n').slice(0, 6).join(' | '));
            step('tick_error', e && e.message ? e.message : String(e));
        }
    }

    // Заполнить открытый промпт (dev-prompt-modal): 'filled' → ждём след. тик,
    // 'ok' → подтверждено, 'no-input' → модалки/инпута нет.
    IRB.fillPrompt = function () {
        var pi = document.getElementById('dev-prompt-input');
        var pok = document.getElementById('dev-prompt-ok-btn');
        if (!pi || !pok) return 'no-input';
        var ans = IRB.promptAnswer || '';
        if (pi.value !== ans) {
            pi.value = ans;
            try { pi.dispatchEvent(new Event('input', { bubbles: true })); } catch (eI) {}
            return 'filled';
        }
        IRB.promptAnswer = null;
        pok.click();
        return 'ok';
    };

    IRB.start = function (planIndex) {
        // Трассировка шёпота (временно): кто не срабатывает.
        try {
            window.__wtrace = [];
            const t0 = Date.now();
            const wLog = (m) => window.__wtrace.push(((Date.now() - t0) / 1000).toFixed(1) + ' ' + m);
            const oSCP = window.showCustomPrompt;
            window.showCustomPrompt = function () { wLog('showCustomPrompt(' + (arguments[0] || '') + ')'); return oSCP.apply(this, arguments); };
            const oCDV = window.closeDialogueView;
            window.closeDialogueView = function () { wLog('closeDialogueView'); return oCDV.apply(this, arguments); };
            const oSSHD = window.startSpiritHandDialogue;
            window.startSpiritHandDialogue = function () { wLog('startSpiritHandDialogue'); return oSSHD.apply(this, arguments); };
        } catch (eT) {}
        if (IRB.running) { console.log('[IrismondBot] уже запущен'); return; }
        IRB.running = true;
        IRB.tickCount = 0;
        IRB.lastStep = '';
        IRB.lastStepAt = Date.now();
        IRB.passIndex = (typeof planIndex === 'number') ? planIndex : 0;
        IRB.plan = PLANS[IRB.passIndex % PLANS.length];
        IRB.phase = 'boot';
        IRB.choices = [];
        IRB.promptAnswer = null;
        IRB.passStartAt = Date.now();
        IRB.passStartTick = IRB.tickCount;
        IRB.stepCounts = {};
        IRB.dessertBlocked = false;
        step('runner_started', 'план: ' + IRB.plan.id);
        // === ТАЙМЕР ЧЕРЕЗ WEB WORKER (02.10): IAB-вкладка троттлит setInterval,
        // когда на неё не смотрят — бот замирает между опросами. Воркер не
        // троттлится: тик бота идёт из worker.onmessage. Фолбэк — setInterval. ===
        try {
            if (IRB.worker) { IRB.worker.terminate(); IRB.worker = null; }
            var wCode = 'setInterval(function(){ postMessage(0); }, ' + CONFIG.TICK_MS + ');';
            var wBlob = new Blob([wCode], { type: 'application/javascript' });
            IRB.worker = new Worker(URL.createObjectURL(wBlob));
            IRB.worker.onmessage = function () { if (IRB.running) tick(); };
            step('worker_timer_on');
        } catch (eW) {
            // === IAB: воркер запрещён, setInterval троттлится в неактивной
            // вкладке. CSS-анимации фоном НЕ троттлятся — тик бота из
            // animationiteration. ===
            try {
                var tickEl = document.createElement('div');
                tickEl.id = 'irb-ticker';
                tickEl.style.cssText = 'position:fixed;width:0;height:0;opacity:0;pointer-events:none;';
                tickEl.innerHTML = '<style>@keyframes irbTick { to { opacity: 0.001; } } #irb-ticker { animation: irbTick ' + CONFIG.TICK_MS + 'ms linear infinite; }</style>';
                document.body.appendChild(tickEl);
                tickEl.addEventListener('animationiteration', function () { if (IRB.running) tick(); });
                IRB.cssTicker = tickEl;
                step('css_timer_on');
            } catch (eC) {
                console.warn('[IrismondBot] CSS-тикер недоступен, фолбэк setInterval:', eC);
                IRB.timer = setInterval(tick, CONFIG.TICK_MS);
            }
        }
        // Честное начало игры: новая партия (пролог → имя → класс → хаб).
        // Перед стиранием сейва — явное подтверждение: бот не должен
        // молча убивать прогресс игрока при случайном Ctrl+Shift+Alt+B.
        try {
            var hasSave = !!localStorage.getItem('izbavlenieSave');
            if (hasSave && !window.confirm('IrismondBot стирает текущее сохранение и начинает новую партию. Продолжить?')) {
                IRB.running = false;
                step('start_cancelled', 'игрок отказался стирать сейв');
                return;
            }
            localStorage.removeItem('izbavlenieSave');
        } catch (e) {}
        if (typeof window.resetGameState === 'function') window.resetGameState(true);
        if (typeof window.startGame === 'function') window.startGame();
        // Таймер уже заведён: воркер (предпочтительно), CSS-тикер или
        // setInterval-фолбэк внутри catch. Раньше здесь стоял второй
        // безусловный setInterval — два источника тиков одновременно.
    };

    IRB.stop = function () {
        IRB.running = false;
        if (IRB.timer) clearInterval(IRB.timer);
        IRB.timer = null;
        if (IRB.worker) { try { IRB.worker.terminate(); } catch (eW) {} IRB.worker = null; }
        if (IRB.cssTicker) { try { IRB.cssTicker.remove(); } catch (eC) {} IRB.cssTicker = null; }
        step('runner_stopped', 'тиков: ' + IRB.tickCount);
    };

    IRB.toggle = function () { if (IRB.running) IRB.stop(); else IRB.start(); };

    IRB.status = function () {
        var led = getLedger();
        return {
            running: IRB.running,
            phase: IRB.phase,
            pass: IRB.passIndex,
            plan: IRB.plan ? IRB.plan.id : '',
            goal: IRB.goal,
            lastStep: IRB.lastStep,
            repeats: IRB.lastStepRepeats,
            ticks: IRB.tickCount,
            timeOfDay: window.ch3TimeOfDay,
            district: window.irismondDistrict,
            countCureStage: window.countCureStage,
            ledger: led
        };
    };

    IRB.logTail = function (n) {
        n = n || 25;
        return IRB.log.slice(-n);
    };

    IRB.resetLedger = function () { setLedger({ quests: {}, branches: {} }); step('ledger_reset'); };

    document.addEventListener('keydown', function (e) {
        // Ctrl+Shift+Alt+B — тройной модификатор: случайно нажать почти невозможно.
        // Прежний Ctrl+Shift+B (браузерная панель закладок!) стартовал бота и
        // стирал сейв незаметно для игрока.
        if (e.ctrlKey && e.shiftKey && e.altKey && (e.key === 'B' || e.key === 'b')) {
            e.preventDefault();
            IRB.toggle();
        }
    });

    console.log('[IrismondBot] загружен. Ctrl+Shift+Alt+B — старт/стоп (не нажимай случайно — бот стирает сейв!), IrismondBot.start(0..3) — план, ?irismond=1 — автостарт.');
})();
