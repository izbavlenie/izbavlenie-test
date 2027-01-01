// ==========================================
// АВТОПРОХОЖДЕНИЕ (js/debug/auto_runner.js)
// Честный прогон Главы 1 и Главы 2 без dev-телепортов.
// Запуск: Ctrl+Shift+A либо ?autorun=ch1
// ==========================================

(function () {
    'use strict';

    var CONFIG = {
        TICK_MS: 650,
        PHASE_TIMEOUT_MS: 16000,
        ENEMY_DEAD_FAILSAFE_MS: 2500,
        GOD_HP: 999999,
        GOD_MANA: 100,
        MAX_LOG: 500
    };

    // Боссы со скриптованными фазами: их НЕЛЬЗЯ убивать одним ударом,
    // иначе сюжетные триггеры (паралич Румиса, реплики, катсцены) не успеют сработать.
    var SCRIPTED_ENEMIES = ['girl', 'alicia', 'invoker', 'gerard'];

    var AR = window.AutoRunner = window.AutoRunner || {};

    AR.running = false;
    AR.timer = null;
    AR.tickCount = 0;
    AR.log = [];
    AR.lastStep = '';
    AR.lastStepAt = 0;
    AR.lastStepRepeats = 0;
    AR.enemyDeadSince = 0;
    AR.internalRecovery = false;

    // ---------- утилиты ----------

    function $(sel, root) {
        try { return (root || document).querySelector(sel); } catch (e) { return null; }
    }

    function $all(sel, root) {
        try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; }
    }

    function isVisible(el) {
        if (!el) return false;
        var st = window.getComputedStyle(el);
        if (!st) return false;
        if (st.display === 'none' || st.visibility === 'hidden') return false;
        if (parseFloat(st.opacity || '1') < 0.05) return false;
        var r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
    }

    function textOf(el) {
        if (!el) return '';
        return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    }

    function step(name, detail) {
        var now = Date.now();
        if (name === AR.lastStep) {
            AR.lastStepRepeats++;
            return;
        }
        AR.lastStep = name;
        AR.lastStepAt = now;
        AR.lastStepRepeats = 0;
        AR.log.push({ t: now, step: name, detail: detail || '' });
        if (AR.log.length > CONFIG.MAX_LOG) AR.log.shift();
        console.log('[AutoRunner] ' + name + (detail ? ' :: ' + detail : ''));
    }

    function stuckMs() {
        return Date.now() - (AR.lastStepAt || Date.now());
    }

    function click(el, label) {
        if (!el) return false;
        try {
            el.click();
        } catch (e) {
            try {
                el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
            } catch (e2) { return false; }
        }
        if (label) step(label, textOf(el).slice(0, 60));
        return true;
    }

    function clickByText(root, regex, label) {
        var nodes = $all('button, .dialogue-btn, .btn-action, .start-btn, .list-item, .action-card, .alert-btn, div[onclick], span[onclick]', root || document);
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
                try {
                    window[name]();
                    return name;
                } catch (e) {
                    console.warn('[AutoRunner] ошибка вызова ' + name, e);
                }
            }
        }
        return null;
    }

    function flag(name, fallback) {
        var v = window[name];
        return (typeof v === 'undefined') ? fallback : v;
    }

    function goMainTab() {
        if (typeof window.switchTab === 'function') {
            window.switchTab('main', document.getElementById('nav-btn-main'));
        }
        if (typeof window.openSubTab === 'function') window.openSubTab('tab-main');
        if (typeof window.updateMainCards === 'function') window.updateMainCards();
    }

    function goCharacterTab() {
        if (typeof window.switchTab === 'function') {
            window.switchTab('character', document.getElementById('nav-btn-character'));
        }
    }

    // ---------- GodMode ----------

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
        bs.enemyDmg = 0;

        if (typeof window.playerHp !== 'undefined') window.playerHp = CONFIG.GOD_HP;
        if (typeof window.playerMana !== 'undefined') window.playerMana = CONFIG.GOD_MANA;
    }

    function isScripted(bs) {
        var t = String((bs && (bs.enemyType || bs.originalEnemyType)) || '').toLowerCase();
        for (var i = 0; i < SCRIPTED_ENEMIES.length; i++) {
            if (t.indexOf(SCRIPTED_ENEMIES[i]) !== -1) return true;
        }
        return false;
    }

    function oneShotIfAllowed(bs) {
        // Обычных врагов добиваем сразу, скриптованных боссов бьем штатно,
        // чтобы не оборвать их сюжетные фазы.
        if (!bs || isScripted(bs)) return false;
        if (bs.enemyHp > 1) {
            bs.enemyHp = 1;
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        }
        return true;
    }

    function doAttack() {
        var battleTab = document.getElementById('tab-battle');
        if (battleTab) {
            var runes = $all('.rune-btn, .rune, .spell-btn, .attack-btn, .btn-attack, div[onclick*="castRune"], div[onclick*="playerAttack"], div[onclick*="castSpell"]', battleTab)
                .filter(isVisible);
            if (runes.length) return click(runes[0]);
            if (clickByText(battleTab, /(атак|удар|бить|каст)/i)) return true;
        }
        return !!callIfExists('playerAttack', 'attackEnemy', 'doPlayerAttack', 'performAttack');
    }

    // ---------- оверлеи (алерты, ввод имени, диалоги, катсцены) ----------

    function handleOverlays() {
        var alertBox = document.getElementById('alert-box') || document.getElementById('loot-alert');
        if (isVisible(alertBox)) {
            if (clickByText(alertBox, /.+/, 'overlay_alert_confirm')) return true;
            step('overlay_alert_click');
            return click(alertBox);
        }

        var nameInput = $('#name-input, #player-name-input');
        if (isVisible(nameInput)) {
            if (!nameInput.value) {
                nameInput.value = 'Автопрогон';
                try { nameInput.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
            }
            step('name_input_filled', nameInput.value);
            var scope = nameInput.closest('#final-screen, #name-screen, .modal') || document;
            if (clickByText(scope, /(принять|подтверд|далее|начать|продолж|готов)/i, 'name_confirm')) return true;
        }

        var dlg = document.getElementById('dialogue-screen');
        if (isVisible(dlg)) {
            var options = document.getElementById('dlg-options');
            var btns = $all('button, .dialogue-btn', options || dlg).filter(isVisible);
            if (btns.length) {
                // Пропуск обучения не используем: бой с драконом проходим честно.
                var preferred = null;
                for (var i = 0; i < btns.length; i++) {
                    if (/(пропустить|skip)/i.test(textOf(btns[i]))) continue;
                    preferred = btns[i];
                    break;
                }
                return click(preferred || btns[0], 'dialogue_option');
            }
            step('dialogue_wait_options');
            return click(dlg);
        }

        var story = document.getElementById('story-container');
        if (isVisible(story)) {
            if (window.isTransitioning) {
                step('cutscene_transition_wait');
                return true;
            }
            step('cutscene_next_slide', 'idx=' + flag('currentIndex', 0) + ' scene=' + (window.activeCutscene || 'prologue'));
            return click(story);
        }

        var finalScreen = document.getElementById('final-screen');
        if (isVisible(finalScreen)) {
            if (clickByText(finalScreen, /(подтверд|принять|начать|продолж|в путь|далее)/i, 'class_confirm')) return true;
            if (clickByText(finalScreen, /.+/, 'final_screen_click')) return true;
            step('final_screen_wait');
            return true;
        }

        var classScreen = document.getElementById('class-screen');
        if (isVisible(classScreen)) {
            var confirmBtn = document.getElementById('confirm-class-btn');
            if (confirmBtn && confirmBtn.style.pointerEvents === 'auto') {
                return click(confirmBtn, 'class_confirm_btn');
            }
            var card = $('.class-card', classScreen);
            if (card) return click(card, 'class_card_pick');
            step('class_screen_wait');
            return true;
        }

        return false;
    }

    // ---------- бой ----------

    function handleBattle() {
        var bs = window.battleState;
        var battleTab = document.getElementById('tab-battle');
        var inBattle = !!(bs && bs.active) || isVisible(battleTab);
        if (!inBattle) {
            AR.enemyDeadSince = 0;
            return false;
        }

        applyGodMode();

        // Враг мертв: никаких кликов по трупу, ждем штатного завершения боя.
        if (bs && bs.enemyHp <= 0) {
            if (!AR.enemyDeadSince) AR.enemyDeadSince = Date.now();
            if (Date.now() - AR.enemyDeadSince > CONFIG.ENEMY_DEAD_FAILSAFE_MS) {
                step('battle_dead_failsafe', 'принудительный checkBattleEnd');
                AR.enemyDeadSince = Date.now();
                callIfExists('checkBattleEnd');
            } else {
                step('battle_enemy_dead_wait');
            }
            return true;
        }
        AR.enemyDeadSince = 0;

        oneShotIfAllowed(bs);
        step('battle_attack', (bs ? bs.enemyType + ' hp=' + bs.enemyHp : ''));
        doAttack();
        return true;
    }

    // ---------- хаб: честный конечный автомат ----------

    function clickMainCard(regex, label) {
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

    function handleChapter1() {
        // Бандит
        if (!flag('banditDefeated', false)) {
            if (clickMainCard(/бандит|разбойн/i, 'ch1_bandit_card')) return true;
            if (callIfExists('startBanditEncounter', 'startBanditDialogue')) {
                step('ch1_bandit_start_fn');
                return true;
            }
            if (clickMainCard(null, 'ch1_bandit_any_card')) return true;
            step('ch1_bandit_waiting');
            return true;
        }

        // Ратуша и вступительный диалог со старостой
        if (!flag('townHallIntroDone', false)) {
            if (clickMainCard(/ратуш|старост|деревн/i, 'ch1_townhall_card')) return true;
            if (callIfExists('enterTownHall')) {
                step('ch1_townhall_enter_fn');
                return true;
            }
            step('ch1_townhall_waiting');
            return true;
        }

        // Три слабых мертвеца
        if (flag('weakUndeadKilled', 0) < 3 && !flag('elitePhaseActive', false)) {
            if (clickMainCard(/мертвец|нежит|зачист|пустош/i, 'ch1_undead_card')) return true;
            if (typeof window.startBattle === 'function') {
                try {
                    window.startBattle('undead');
                    step('ch1_undead_start_fn', 'killed=' + flag('weakUndeadKilled', 0));
                    return true;
                } catch (e) { /* fallback ниже */ }
            }
            if (clickMainCard(null, 'ch1_undead_any_card')) return true;
            step('ch1_undead_waiting');
            return true;
        }

        // Элита 0..4, затем Некромант (индекс 5)
        var eliteIdx = flag('currentEliteBossIndex', 0);
        if (flag('elitePhaseActive', false) || flag('weakUndeadKilled', 0) >= 3) {
            if (typeof window.startEliteEncounter === 'function' && eliteIdx <= 5) {
                try {
                    window.startEliteEncounter(eliteIdx);
                    step(eliteIdx >= 5 ? 'ch1_necromancer_start' : 'ch1_elite_start', 'index=' + eliteIdx);
                    return true;
                } catch (e) { /* fallback ниже */ }
            }
            if (clickMainCard(/элит|некромант|босс|опасн/i, 'ch1_elite_card')) return true;
            if (clickMainCard(null, 'ch1_elite_any_card')) return true;
            step('ch1_elite_waiting', 'index=' + eliteIdx);
            return true;
        }

        step('ch1_idle', 'ожидание карточек');
        return true;
    }

    function handleChapter2() {
        // Переход в Мидлок после победы над Некромантом
        if (!flag('midlockIntroDone', false)) {
            if (clickMainCard(/мидлок|в путь|дорог/i, 'ch2_midlock_card')) return true;
            if (callIfExists('startMidlockJourney')) {
                step('ch2_midlock_journey');
                return true;
            }
            step('ch2_midlock_waiting');
            return true;
        }

        // Встреча с Алисией
        if (!flag('girlEncounterDone', false)) {
            if (clickMainCard(/девушк|алисия|незнаком/i, 'ch2_girl_card')) return true;
            if (callIfExists('startGirlEncounterDialogue', 'startGirlEncounter')) {
                step('ch2_girl_start');
                return true;
            }
            step('ch2_girl_waiting');
            return true;
        }

        // Два тщедушных духа по квесту Алисии
        if (flag('spiritsKilledForAlicia', 0) < 2 && !flag('invokerEncountered', false)) {
            if (clickMainCard(/дух/i, 'ch2_spirit_card')) return true;
            if (typeof window.startBattle === 'function') {
                try {
                    window.startBattle('spirit');
                    step('ch2_spirit_start_fn', 'killed=' + flag('spiritsKilledForAlicia', 0));
                    return true;
                } catch (e) { /* fallback ниже */ }
            }
            if (clickMainCard(null, 'ch2_spirit_any_card')) return true;
            step('ch2_spirit_waiting');
            return true;
        }

        // Скриптованный бой с Заклинателем и открытие центра Мидлока
        if (!flag('midlockCenterUnlocked', false)) {
            if (clickMainCard(/центр|заклинател|алисия|мидлок/i, 'ch2_center_card')) return true;
            if (callIfExists('startInvokerEncounter', 'startMidlockCenterDialogue', 'startAliciaDialogue')) {
                step('ch2_center_start');
                return true;
            }
            if (clickMainCard(null, 'ch2_center_any_card')) return true;
            step('ch2_center_waiting');
            return true;
        }

        // Обязательный ответ на зов старосты по кристаллу связи (вкладка персонажа)
        if (flag('elderCrystalCallReceived', false) && !flag('elderAmuletDialogueDone', false)) {
            goCharacterTab();
            if (callIfExists('answerElderCrystalCall', 'openCommunicationCrystal')) {
                step('ch2_crystal_answer');
                return true;
            }
            if (clickByText(document, /(кристалл|зов|связ)/i, 'ch2_crystal_click')) return true;
            step('ch2_crystal_waiting');
            return true;
        }

        // Три аристократа
        if (flag('aristocratsKilled', 0) < 3 && !flag('bloodsuckerDefeated', false)) {
            goMainTab();
            if (clickMainCard(/аристократ|дворян|вампир/i, 'ch2_aristocrat_card')) return true;
            if (typeof window.startBattle === 'function') {
                try {
                    window.startBattle('aristocrat');
                    step('ch2_aristocrat_start_fn', 'killed=' + flag('aristocratsKilled', 0));
                    return true;
                } catch (e) { /* fallback ниже */ }
            }
            if (clickMainCard(null, 'ch2_aristocrat_any_card')) return true;
            step('ch2_aristocrat_waiting');
            return true;
        }

        // Кровопийца
        if (!flag('bloodsuckerDefeated', false)) {
            if (clickMainCard(/кровопийц|кровосос/i, 'ch2_bloodsucker_card')) return true;
            if (callIfExists('startBloodsuckerEncounter')) {
                step('ch2_bloodsucker_start');
                return true;
            }
            if (typeof window.startBattle === 'function') {
                try {
                    window.startBattle('bloodsucker');
                    step('ch2_bloodsucker_start_fn');
                    return true;
                } catch (e) { /* fallback ниже */ }
            }
            if (clickMainCard(null, 'ch2_bloodsucker_any_card')) return true;
            step('ch2_bloodsucker_waiting');
            return true;
        }

        // Ратуша Жерара: иллюзия, затем бой до финальной катсцены
        if (!flag('gerardDefeated', false)) {
            if (clickMainCard(/ратуш|жерар|врата/i, 'ch2_gerard_card')) return true;
            if (!flag('townHallIllusionDone', false)) {
                if (callIfExists('enterMidlockTownHall', 'startTownHallIllusion', 'enterTownHall')) {
                    step('ch2_gerard_townhall_enter');
                    return true;
                }
            }
            if (callIfExists('startGerardEncounter', 'startGerardFight')) {
                step('ch2_gerard_start');
                return true;
            }
            if (clickMainCard(null, 'ch2_gerard_any_card')) return true;
            step('ch2_gerard_waiting');
            return true;
        }

        step('run_complete', 'Жерар побежден, главы 1-2 пройдены');
        AR.stop();
        return true;
    }

    function handleHub() {
        // Хаб может быть скрыт во время пролога, катсцен и создания персонажа.
        // Раньше здесь сразу дёргались квестовые функции, и бой с бандитом
        // стартовал прямо поверх экрана выбора класса.
        var hub = document.getElementById('game-hub');
        if (!isVisible(hub)) {
            step('hub_hidden_wait');
            return true;
        }
        goMainTab();
        if (!flag('chapter1Complete', false)) return handleChapter1();
        return handleChapter2();
    }

    // ---------- антизалипание ----------

    function antiStall() {
        if (stuckMs() < CONFIG.PHASE_TIMEOUT_MS) return;

        step('anti_stall', 'фаза зависла, обновляю хаб');
        goMainTab();

        // Возврат прерванной истории штатной механикой, без dev-прыжков.
        if (typeof window.recoverInterruptedStoryState === 'function') {
            try {
                // Помечаем, что откат инициирован самим раннером, иначе санитария
                // состояния остановит прогон.
                AR.internalRecovery = true;
                window.recoverInterruptedStoryState();
                if (typeof window.updateMainCards === 'function') window.updateMainCards();
            } catch (e) { /* игнор */ }
            AR.internalRecovery = false;
        }
        AR.lastStepAt = Date.now();
    }

    // ---------- цикл ----------

    function tick() {
        if (!AR.running) return;
        AR.tickCount++;

        try {
            if (handleOverlays()) return;
            if (handleBattle()) return;
            handleHub();
            antiStall();
        } catch (e) {
            console.error('[AutoRunner] ошибка тика', e);
            step('tick_error', e && e.message ? e.message : String(e));
        }
    }

    AR.start = function () {
        if (AR.running) {
            console.log('[AutoRunner] уже запущен');
            return;
        }
        AR.running = true;
        AR.tickCount = 0;
        AR.lastStep = '';
        AR.lastStepAt = Date.now();
        AR.enemyDeadSince = 0;
        step('runner_started', 'честный прогон глав 1-2');
        AR.timer = setInterval(tick, CONFIG.TICK_MS);
    };

    AR.stop = function () {
        AR.running = false;
        if (AR.timer) clearInterval(AR.timer);
        AR.timer = null;
        step('runner_stopped', 'тиков: ' + AR.tickCount);
    };

    AR.toggle = function () {
        if (AR.running) AR.stop(); else AR.start();
    };

    AR.status = function () {
        return {
            running: AR.running,
            ticks: AR.tickCount,
            lastStep: AR.lastStep,
            repeats: AR.lastStepRepeats,
            chapter1Complete: flag('chapter1Complete', false),
            banditDefeated: flag('banditDefeated', false),
            townHallIntroDone: flag('townHallIntroDone', false),
            weakUndeadKilled: flag('weakUndeadKilled', 0),
            currentEliteBossIndex: flag('currentEliteBossIndex', 0),
            spiritsKilledForAlicia: flag('spiritsKilledForAlicia', 0),
            midlockCenterUnlocked: flag('midlockCenterUnlocked', false),
            aristocratsKilled: flag('aristocratsKilled', 0),
            bloodsuckerDefeated: flag('bloodsuckerDefeated', false),
            gerardDefeated: flag('gerardDefeated', false)
        };
    };

    document.addEventListener('keydown', function (e) {
        if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
            e.preventDefault();
            AR.toggle();
        }
    });

    AR.autoStartPending = false;

    AR.cancelAutoStart = function (reason) {
        if (!AR.autoStartPending) return;
        AR.autoStartPending = false;
        step('autostart_cancelled', reason || 'ручное вмешательство');
    };

    document.addEventListener('DOMContentLoaded', function () {
        var mode = '';
        try {
            mode = new URLSearchParams(window.location.search).get('autorun') || '';
        } catch (e) { mode = ''; }
        if (!mode) return;

        // Чистим адресную строку СРАЗУ: после F5 или «Продолжить игру»
        // автораннер больше не поднимется сам по себе.
        try {
            window.history.replaceState({}, document.title, window.location.pathname);
        } catch (e) { /* игнор */ }

        AR.autoStartPending = true;

        // Если игрок вмешался руками (клик по меню, «Продолжить игру», загрузка
        // обычного сохранения) — автостарт отменяется.
        document.addEventListener('pointerdown', function () {
            AR.cancelAutoStart('игрок кликнул сам');
        }, { once: true, capture: true });

        setTimeout(function () {
            if (!AR.autoStartPending) return;
            if (window.AutoRunnerDisabled === true) {
                AR.cancelAutoStart('автораннер отключен флагом');
                return;
            }
            // Обычное сохранение уже поднято игроком — прогон не навязываем.
            if (flag('gameStartedManually', false) === true) {
                AR.cancelAutoStart('загружено обычное сохранение');
                return;
            }
            AR.autoStartPending = false;

            if (typeof window.startGame === 'function' && !flag('isPrologueActive', false)) {
                try { window.startGame(); } catch (e) { /* игнор */ }
            }
            AR.start();
        }, 1500);
    });

    console.log('[AutoRunner] загружен. Ctrl+Shift+A — старт/стоп, ?autorun=ch1 — автостарт.');
})();

