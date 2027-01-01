// ============================================================================
// АКТ 3 — ВЕТКА НЕРАЗГАДАВШЕГО: ИЗГНАНИЕ → ЗАНАВЕС → ГОРОД → ЛЕСА СОБОРА.
//
// Изгнанный из замка (<4 осколков по дедлайну / 3 подозрения) после катсцен
// изгнания (story_data.js galdikExpulsionData) получает занавес «КОНЕЦ
// ВТОРОГО АКТА» и свой акт 3. От ветки разгадки (story_act3_descent.js)
// отличается тем, что игрок НЕ знает правды: про аномалию, про нутро замка
// и про Мармаса — он видит только «Галдик сошёл с ума и жжёт город».
//
// Канон 12.10:
//   • Галдик НЕ торопится: Свет Гвендины опускается над городом медленно
//     (оверлей applyAct3FailedFlood растёт по стадиям), у игрока есть время
//     разведаться — но большинство домов закрыты;
//   • разведку даёт звонок Лины (linaCallPending ставится при изгнании):
//     она считает на лесах ОДНОГО — и ошибается;
//   • финал — леса недостроенного собора, где пару Галдик+Мармас: Мармас
//     («человек без личности», старший из Свечных Ножей) сражает в облике
//     Галдика, но копия не повторяет оригинал — чуть не в такт. Пара
//     считает игрока прохожим магом и только перед смертью понимает,
//     кто он. Игрок уходит, не узнав главного — чувство незавершённости.
//
// Флаги (state.js): act3FailedEntry, act3FailedStage ('start'→'intel'→
// 'outskirts'→'road'→'yard'→'church'), act3PairDone. Бой: galdik_pair
// (combat_core.js / combat_end.js), карточки: ui_cards.js (ветка до
// флуд-ветки разгадки). Грузится ПОСЛЕ story_act3_descent.js.
// ============================================================================

(function () {

    // --- be-движок (локальная копия, как в story_act3_descent.js) ---
    // be-движок перенесён в js/story/story_be.js (глобальные window.beX).
    function inBattle() {
        return (typeof battleState !== 'undefined' && battleState && battleState.active);
    }

    // ==========================================================================
    // === 1. ЗАНАВЕС «КОНЕЦ ВТОРОГО АКТА» → СТАРТ ВЕТКИ ===
    // Вызывается из showGaldikExpulsionSlide (story_act2.js), когда слайды
    // galdikExpulsionData кончились. Тайминги — как у finishAct2Curtain.
    // ==========================================================================

    window.showAct3FailedCurtain = function () {
        try {
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; }
            window.activeCutscene = null;
            window.act2FinaleDone = true;
            if (typeof act2FinaleDone !== 'undefined') act2FinaleDone = true;
            // БАГ (аудит 20.10): act3FailedEntry ставился только через 3.6 с (под
            // занавесом), а act2FinaleDone — сразу. F5 в этом окне оставлял в
            // сейве act2FinaleDone=true при act3FailedEntry=false → карточка
            // «Развалины храма» (ui_cards.js) уводила изгнанного в ветку
            // НЕРАЗГАДАВШЕГО (чужой сюжет: без звонка Лины, без хижины, без
            // пары и утешительного приза). Ставим флаги ветки ДО занавеса.
            window.act3FailedEntry = true;
            if (typeof act3FailedEntry !== 'undefined') act3FailedEntry = true;
            window.act3FailedStage = 'start';
            if (typeof act3FailedStage !== 'undefined') act3FailedStage = 'start';
            if (typeof saveGame === 'function') saveGame();
            const veil = document.createElement('div');
            veil.id = 'act2-curtain-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 1.2s ease-in; pointer-events:all; display:flex; align-items:center; justify-content:center;';
            veil.innerHTML = '<div id="act2-curtain-title" style="color:#d4af37; font-family: serif; font-size:1.6rem; letter-spacing:6px; opacity:0; transition: opacity 1.2s;">КОНЕЦ ВТОРОГО АКТА</div>';
            document.body.appendChild(veil);
            setTimeout(() => { veil.style.opacity = '1'; }, 30);
            setTimeout(() => {
                const t = document.getElementById('act2-curtain-title');
                if (t) t.style.opacity = '1';
            }, 1500);
            setTimeout(() => {
                window.act3FailedEntry = true;
                if (typeof act3FailedEntry !== 'undefined') act3FailedEntry = true;
                window.act3FailedStage = 'start';
                if (typeof act3FailedStage !== 'undefined') act3FailedStage = 'start';
                window.irismondDistrict = 'rich';
                if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'rich';
                const hub = document.getElementById('game-hub');
                if (hub) { hub.style.display = 'flex'; hub.style.opacity = '1'; }
                if (typeof saveGame === 'function') saveGame();
                if (typeof window.applyAct3FailedBg === 'function') window.applyAct3FailedBg();
                if (typeof window.applyAct3FailedFlood === 'function') window.applyAct3FailedFlood();
                if (typeof updateMainCards === 'function') updateMainCards();
                setTimeout(() => {
                    const tt = document.getElementById('act2-curtain-title');
                    if (tt) tt.style.opacity = '0';
                    veil.style.opacity = '0';
                    setTimeout(() => {
                        if (veil.parentNode) veil.parentNode.removeChild(veil);
                        if (typeof showLootAlert === 'function') {
                            showLootAlert('<b>КОНЕЦ ВТОРОГО АКТА</b><br><small>Вас выгнали из замка. Свет над городом опускается медленно — и у вас ещё есть время.</small>');
                        }
                    }, 1300);
                }, 3400);
            }, 3600);
        } catch (e) { console.error('showAct3FailedCurtain:', e); }
    };

    // Занавес конца главы (после боя с парой). Тот же ритуал, что у второго
    // акта: чёрный экран, золотая надпись, возврат в хаб без актовых карточек.
    window.showAct3ChapterCurtain = function () {
        try {
            const veil = document.createElement('div');
            veil.id = 'act3-chapter-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 1.2s ease-in; pointer-events:all; display:flex; align-items:center; justify-content:center;';
            veil.innerHTML = '<div id="act3-chapter-title" style="color:#d4af37; font-family: serif; font-size:1.6rem; letter-spacing:6px; opacity:0; transition: opacity 1.2s;">КОНЕЦ ТРЕТЬЕГО АКТА</div>';
            document.body.appendChild(veil);
            setTimeout(() => { veil.style.opacity = '1'; }, 30);
            setTimeout(() => {
                const t = document.getElementById('act3-chapter-title');
                if (t) t.style.opacity = '1';
            }, 1500);
            setTimeout(() => {
                const hub = document.getElementById('game-hub');
                if (hub) { hub.style.display = 'flex'; hub.style.opacity = '1'; hub.style.background = ''; }
                if (typeof window.applyAct3FailedFlood === 'function') window.applyAct3FailedFlood();
                if (typeof saveGame === 'function') saveGame();
                if (typeof updateMainCards === 'function') updateMainCards();
                setTimeout(() => {
                    const tt = document.getElementById('act3-chapter-title');
                    if (tt) tt.style.opacity = '0';
                    veil.style.opacity = '0';
                    setTimeout(() => {
                        if (veil.parentNode) veil.parentNode.removeChild(veil);
                        if (typeof showLootAlert === 'function') {
                            showLootAlert('<b>КОНЕЦ ТРЕТЬЕГО АКТА</b><br><small>Свет опустился, но город стоит. Вы не разобрали, кем были те двое.</small>');
                        }
                    }, 1300);
                }, 3400);
            }, 3600);
        } catch (e) { console.error('showAct3ChapterCurtain:', e); }
    };

    // ==========================================================================
    // === 2. ФОН И МЕДЛЕННЫЙ СВЕТ ГВЕНДИНЫ ===
    // Оверлей не флудит город разом (как в ветке разгадки): лучи опускаются
    // стадиями — чем дальше по ветке, тем гуще.
    // ==========================================================================

    window.applyAct3FailedBg = function () {
        try {
            const hub = document.getElementById('game-hub');
            if (!hub) return;
            const st = window.act3FailedStage || 'start';
            // Аудит 24.11: фон изгнания — тот же верхний Ирисмунд с затемнением,
            // что и обычный rich-район (градиент один без арта давал пустой фон).
            const upperBg = (typeof window.ch3BgFile === 'function')
                ? window.ch3BgFile('upper') : 'img/bg_irismond_upper_day.webp';
            if (st === 'start' || st === 'intel') {
                hub.style.background = 'linear-gradient(180deg, rgba(10,12,22,0.72), rgba(3,4,10,0.9)), url("' + upperBg + '") center/cover';
            } else if (st === 'outskirts') {
                hub.style.background = 'linear-gradient(180deg, #2a2e24 0%, #161a12 50%, #0c0e08 100%)';
            } else if (st === 'road') {
                hub.style.background = 'linear-gradient(180deg, #38322a 0%, #1e1a14 50%, #100e0a 100%)';
            } else if (st === 'yard') {
                hub.style.background = 'radial-gradient(ellipse at 50% 10%, rgba(255,248,214,0.32) 0%, rgba(30,26,20,0.9) 55%), linear-gradient(180deg, #2a2620 0%, #100e0a 100%)';
            } else if (st === 'church') {
                hub.style.background = 'radial-gradient(ellipse at 50% 0%, rgba(255,252,225,0.6) 0%, rgba(210,190,130,0.3) 30%, rgba(18,16,12,0.95) 70%), linear-gradient(180deg, #3a3428 0%, #12100c 100%)';
            }
        } catch (e) { console.error('applyAct3FailedBg:', e); }
    };

    window.applyAct3FailedFlood = function () {
        try {
            if (!window.act3FailedEntry || window.act3FinaleDone) {
                const old = document.getElementById('act3-failed-overlay');
                if (old && old.parentNode) old.parentNode.removeChild(old);
                return;
            }
            let ov = document.getElementById('act3-failed-overlay');
            if (!ov) {
                ov = document.createElement('div');
                ov.id = 'act3-failed-overlay';
                ov.style.cssText = 'position:fixed; inset:0; pointer-events:none; z-index:900; transition: opacity 1.2s ease, background 1.2s ease;';
                document.body.appendChild(ov);
            }
            const st = window.act3FailedStage || 'start';
            if (st === 'start') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,250,225,0.06) 0%, rgba(255,250,225,0.02) 60%, rgba(0,0,0,0.18) 100%)';
            } else if (st === 'intel') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,250,225,0.10) 0%, rgba(255,250,225,0.04) 60%, rgba(0,0,0,0.18) 100%)';
            } else if (st === 'outskirts') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,250,225,0.12) 0%, rgba(255,250,225,0.05) 60%, rgba(0,0,0,0.17) 100%)';
            } else if (st === 'road') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,250,225,0.18) 0%, rgba(255,250,225,0.08) 60%, rgba(0,0,0,0.16) 100%)';
            } else if (st === 'yard') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,250,225,0.28) 0%, rgba(255,248,220,0.13) 60%, rgba(0,0,0,0.14) 100%)';
            } else {
                ov.style.background = 'linear-gradient(180deg, rgba(255,252,230,0.42) 0%, rgba(255,248,220,0.19) 55%, rgba(10,10,8,0.35) 100%)';
            }
            ov.style.opacity = '1';
        } catch (e) { console.error('applyAct3FailedFlood:', e); }
    };

    // Смена стадии: сохранение + фон + свет + перерисовка карточек.
    function act3FailedSetStage(stage) {
        window.act3FailedStage = stage;
        if (typeof act3FailedStage !== 'undefined') act3FailedStage = stage;
        beSave();
        window.applyAct3FailedBg();
        window.applyAct3FailedFlood();
        if (typeof updateMainCards === 'function') updateMainCards();
    }

    // ==========================================================================
    // === 3. СЦЕНЫ ВЕТКИ (по карточкам из ui_cards.js) ===
    // Флоу: start (осмотр) → intel (звонок Лины) → outskirts (хижина,
    // подготовка) → road (нижний + богатый район) → yard (Елена) →
    // church (церковь) → бой с парой.
    // ==========================================================================

    // --- Стадия 'start': богатый район, первые признаки каста света ---
    window.act3FailedLook = function () {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beBg('rgba(10, 10, 12, 0.96)');
            beClear();
            if ((window.act3FailedStage || 'start') === 'start') {
                beNarr('Богатый район. Ставни вбиты, двери на засовах, из щелей — голоса. И всё это — не из-за темноты: над крышами висит ровный молочный свет. Не заря, не пожар. Кто-то колдует — медленно, размеренно, миллиметр за миллиметром опуская свет на город.');
                beBtn('...', () => window.showAct3FailedLookStep(2));
            } else {
                beNarr('Богатый район. Ставни вбиты, двери заперты. Свет над крышами — чуть ниже, чем час назад.');
                beBtn('Отойти', () => beClose());
            }
        } catch (e) { console.error('act3FailedLook:', e); }
    };

    window.showAct3FailedLookStep = function (step) {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beHero('— Что это за свет? Эти столпы света... Чёрт, это же Галдик! Что надо этому придурку — он ведь всех убьёт!');
                beBtn('...', () => {
                    act3FailedSetStage('intel');
                    beClose();
                });
            }
        } catch (e) { console.error('showAct3FailedLookStep:', e); }
    };

    // --- Стадия 'intel': звонок Лины — Галдик рехнулся ---
    window.act3FailedIntel = function () {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            const d = document.getElementById('dialogue-screen');
            if (d) d.classList.add('crystal-call');
            beBg('rgba(6, 8, 20, 0.96)');
            beClear();
            const knowsSectCall = (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
            beSay('icons/sect_lina.png', '', '#c96a6a', knowsSectCall ? 'Лина (хрусталь)' : '??? (хрусталь)', knowsSectCall
                ? '— Слышь. Хрусталь сам завёлся — не мой это план. Выгнали, знаю. И не оглядывайся на ворота: замок тебе больше не дом. Но это не главное. Галдик... похоже, совсем рехнулся.'
                : '— Тихо. Не вскидывайся. Хрусталь сам завёлся — не мой это план. Я Лина, с окраин. Выгнали, знаю. И не оглядывайся на ворота: замок тебе больше не дом. Но это не главное. Галдик... похоже, совсем рехнулся.');
            beBtn('...', () => window.showAct3FailedIntelStep(2));
        } catch (e) { console.error('act3FailedIntel:', e); }
    };

    window.showAct3FailedIntelStep = function (step) {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beClear();
            const lIcon = 'icons/sect_lina.png';
            if (step === 2) {
                beSay(lIcon, '', '#c96a6a', 'Лина (хрусталь)', '— Свет над городом падает неспешно — он держит заклинание сверху, на лесах собора. Дома позапирали, стражи разбежались. Он ждёт кого-то. И пока ждёт — жжёт.');
                beBtn('...', () => window.showAct3FailedIntelStep(3));
            } else if (step === 3) {
                beHero('— Я остановлю его.');
                beBtn('...', () => window.showAct3FailedIntelStep(4));
            } else if (step === 4) {
                beSay(lIcon, '', '#c96a6a', 'Лина (хрусталь)', '— Это безумие. Ты — просто прохожий маг, а Галдик — инквизитор. С ним не сравнится даже тот, кто всю жизнь ему служил. Что уж говорить о тебе.');
                beBtn('...', () => window.showAct3FailedIntelStep(5));
            } else if (step === 5) {
                beHero('— Других вариантов попросту нет.');
                beBtn('...', () => window.showAct3FailedIntelStep(6));
            } else if (step === 6) {
                beSay(lIcon, '', '#c96a6a', 'Лина (хрусталь)', '— ...Ладно. Слышишь меня — молодец. Но хотя бы подготовься. Приходи на окраины: хижина открыта, ' + (window.bartoDead ? 'мы все на месте' : 'все четверо на месте') + '. Бери, что есть, и только потом лезь наверх.');
                beBtn('...', () => {
                    window.linaCallPending = false;
                    if (typeof linaCallPending !== 'undefined') linaCallPending = false;
                    act3FailedSetStage('outskirts');
                    beClose();
                });
            }
        } catch (e) { console.error('showAct3FailedIntelStep:', e); }
    };

    // --- Стадия 'outskirts': хижина сектантов, все четверо, Льюис ---
    window.act3FailedOutskirts = function () {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beBg('rgba(14, 16, 10, 0.95)');
            beClear();
            beNarr('Окраины. Хижина сектантов — дверь не заперта. Внутри тесно, душно и пахнет травами. ' + (window.bartoDead ? 'Трое на месте: Лина у окна, Дурриан у стены — и Льюис посреди, с палкой.' : 'Все четверо на месте: Лина у окна, Дурриан у стены, Барто в углу — и Льюис посреди, с палкой.'));
            beBtn('...', () => window.showAct3FailedOutskirtsStep(2));
        } catch (e) { console.error('act3FailedOutskirts:', e); }
    };

    window.showAct3FailedOutskirtsStep = function (step) {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beClear();
            const lIcon = 'icons/sect_lewis.png';
            if (step === 2) {
                beSay(lIcon, '', '#b366ff', 'Льюис', '— Избавитель. (Он не здоровается — только качает головой.) Галдик рехнулся, слышали. Свет падает — город ждёт. И ты собрался идти на него с голыми руками.');
                beBtn('...', () => window.showAct3FailedOutskirtsStep(3));
            } else             if (step === 3) {
                const cassianDone = window.bartoStage === 'done' && !window.bartoDead;
                const javelinDone = window.durrianStage === 'done';
                let knivesTxt;
                if (cassianDone && javelinDone) {
                    knivesTxt = 'Из трёх Свечных Ножей побеждены только двое — Кассиан и ещё один. А где третий — никто не знает.';
                } else if (cassianDone || javelinDone) {
                    knivesTxt = 'Из трёх Свечных Ножей побеждён только один — ' + (cassianDone ? 'Кассиан' : 'Джавелинс') + '. Остальные живы, и где они — никто не знает.';
                } else {
                    knivesTxt = 'Свечных Ножей ты пока не трогал. Трое известных мне живы, и один из них пропал с глаз.';
                }
                beSay(lIcon, '', '#b366ff', 'Льюис', '— Будь осторожнее. ' + knivesTxt + ' Может, он уже здесь. Может, он следит. Держи уши открыты.');
                beBtn('...', () => window.showAct3FailedOutskirtsStep(4));
            } else if (step === 4) {
                beSay(lIcon, '', '#b366ff', 'Льюис', '— Лина — заклинаниями. Дурриан — снаряжением. Забирай всё, что нужно. Потом — наверх, через нижний город и богатый район. Елена тебя встретит у замка. (Пауза.) И возвращайся живым.');
                beBtn('...', () => {
                    window.act3FailedHutActive = true;
                    // Чеклист 3.3 (16.10): синхронизация голых var — иначе saveGame
                    // пишет false и флаги живут только до перезагрузки.
                    if (typeof act3FailedHutActive !== 'undefined') act3FailedHutActive = true;
                    if (typeof saveGame === 'function') saveGame();
                    beClose();
                });
            }
        } catch (e) { console.error('showAct3FailedOutskirtsStep:', e); }
    };

    // --- Хаб хижины: Лина (заклинания) / Дурриан (снаряжение) / выход ---
    window.openAct3FailedHutHub = function () {
        try {
            if (window.act3FailedHutLeft) return;
            window.act3FailedHutActive = true;
            if (typeof act3FailedHutActive !== 'undefined') act3FailedHutActive = true;
            // БАГ (аудит 20.10): хаб не прятал нижнюю навигацию и меню (в отличие
            // от хаба хижины алхимика, descent.js) — игрок мог уйти из Ирисмунда,
            // оставив act3FailedHutActive=true, и хаб «прилипал» к нему.
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'none';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = 'none';
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('openAct3FailedHutHub:', e); }
    };

    window.closeAct3FailedHutHub = function () {
        try {
            window.act3FailedHutActive = false;
            window.act3FailedHutLeft = true;
            if (typeof act3FailedHutActive !== 'undefined') act3FailedHutActive = false;
            if (typeof act3FailedHutLeft !== 'undefined') act3FailedHutLeft = true;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'flex';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = '';
            if (typeof saveGame === 'function') saveGame();
            act3FailedSetStage('road');
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('closeAct3FailedHutHub:', e); }
    };

    // --- Льюис: предупреждение о третьем Свечном Ноже ---
    window.showAct3FailedHutLewis = function () {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beBg('rgba(14, 16, 10, 0.95)');
            beClear();
            const lIcon = 'icons/sect_lewis.png';
            const cassianDone = window.bartoStage === 'done' && !window.bartoDead;
            const javelinDone = window.durrianStage === 'done';
            const defeatTxt = (cassianDone && javelinDone) ? 'Кассиан Грей — в прошлом. Второй — тоже.'
                : (cassianDone ? 'Кассиан Грей — в прошлом. Джавелинс — нет, он жив.'
                : (javelinDone ? 'Джавелинс — в прошлом. Кассиан Грей — нет, он жив.'
                : 'Кассиан Грей жив. Джавелинс — тоже.'));
            const lewisLine = '— Третий Свечной Нож. (Он трёт палкой пол.) ' + defeatTxt + ' А третий... мы его даже не видели. Только слышали, что он был. Может, он в городе. Может, уже наверху. Держи уши открыты.';
            beSay(lIcon, '', '#b366ff', 'Льюис', window.GameLang ? window.GameLang.phrase(lewisLine) : lewisLine);
            beBtn('...', () => window.showAct3FailedHutLewisStep(2));
        } catch (e) { console.error('showAct3FailedHutLewis:', e); }
    };

    window.showAct3FailedHutLewisStep = function (step) {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beClear();
            const lIcon = 'icons/sect_lewis.png';
            if (step === 2) {
                beSay(lIcon, '', '#b366ff', 'Льюис', '— Галдик рехнулся — это видно. Но рехнулся не просто так. Он что-то нашёл наверху. И теперь ищет того, кто скрылся на балу. (Пауза.) Ты ведь не из тех, кто прячется, правда?');
                // Чеклист 2.4 (16.10): без beClose() диалог-модал оставался
                // поверх хаба — игрок запирался в нём (нет крестика/Esc).
                beBtn('...', () => { window.openAct3FailedHutHub(); beClose(); });
            }
        } catch (e) { console.error('showAct3FailedHutLewisStep:', e); }
    };

    // --- Магазин Дурриана: снаряжение ---
    window.showAct3FailedDurrianShop = function () {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beBg('rgba(20, 14, 8, 0.95)');
            beClear();
            const dIcon = 'icons/sect_durrian.png';
            beSay(dIcon, '', '#ff8800', 'Дурриан', '— Хм. Идёшь на него. (Он снимает со стены потрёпанный мешок и ставит перед тобой.) Бери. Свечные Ножи точили сталь на таком — она знает цену свету.');
            const db = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
            const pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            const gear = [
                { id: 'durrian_edge_blade', name: 'Клинок Свечного Ножа', desc: 'Урон +12. Освящённая сталь.', price: 300, emoji: '', icon: 'icons/equip_def_weapon.png', bonusDmg: 12, bonusArmor: 0, bonusHp: 0, slot: 'weapon' },
                { id: 'durrian_ward_mail', name: 'Кольчуга Оберега', desc: 'Броня +6, ХП +200.', price: 280, emoji: '', icon: 'icons/equip_def_body.png', bonusDmg: 0, bonusArmor: 6, bonusHp: 200, slot: 'body' },
                { id: 'durrian_sight_ring', name: 'Перстень Прозрения', desc: 'Урон +15, Броня +2.', price: 220, emoji: '', icon: 'icons/item_ring_ember.png', bonusDmg: 15, bonusArmor: 2, bonusHp: 0, slot: 'ring' }
            ];
            gear.forEach(g => {
                if (!db[g.id]) {
                    db[g.id] = { id: g.id, type: 'equip', slot: g.slot, name: g.name, desc: g.desc, emoji: g.emoji, icon: g.icon || '', bonusDmg: g.bonusDmg, bonusArmor: g.bonusArmor, bonusHp: g.bonusHp };
                }
                const owned = pInv && Array.isArray(pInv.equip) && pInv.equip.includes(g.id);
                if (owned) return;
                const b = beBtn(`${g.name} — ${g.price} з.`, () => {
                    const gold = (typeof window.playerGold !== 'undefined') ? window.playerGold : 0;
                    if (gold < g.price) {
                        if (typeof showLootAlert === 'function') showLootAlert(`Не хватает золота: нужно ${g.price}.`);
                        return;
                    }
                    if (typeof window.playerGold !== 'undefined') window.playerGold -= g.price;
                    if (typeof playerGold !== 'undefined') playerGold = window.playerGold;
                    if (!pInv.equip) pInv.equip = [];
                    pInv.equip.push(g.id);
                    if (typeof saveGame === 'function') saveGame();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>${g.name}</b><br><small>${g.desc}<br>Предмет в инвентаре.</small>`);
                    }
                    window.showAct3FailedDurrianShop();
                });
                b.title = g.desc;
            });
            beBtn('Хватит.', () => { window.openAct3FailedHutHub(); beClose(); }, '#ff9c6b');
        } catch (e) { console.error('showAct3FailedDurrianShop:', e); }
    };

    // --- Стадия 'road': через нижний Ирисмунд и богатый район к замку ---
    window.act3FailedGoGate = function () {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beBg('rgba(12, 11, 10, 0.95)');
            beClear();
            beNarr('Нижний Ирисмунд. Мастерская Лориана закрыта, богадельня пуста, цистерны молчат. Свет ложится на мокрый камень — тонко, но уже заметно. Через нижний город — к богатому району, к замку.');
            beBtn('...', () => window.showAct3FailedGateStep(2));
        } catch (e) { console.error('act3FailedGoGate:', e); }
    };

    window.showAct3FailedGateStep = function (step) {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beHero('— Закрыто. Закрыто. Закрыто. (Один за другим.) Дома будто выдохнули и перестали впускать. Но путь к замку открыт — стражей нет.');
                beBtn('...', () => {
                    act3FailedSetStage('yard');
                    beClose();
                });
            }
        } catch (e) { console.error('showAct3FailedGateStep:', e); }
    };

    // --- Стадия 'yard': Елена у замка, проводит в церковь ---
    window.act3FailedYard = function () {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beBg('rgba(14, 13, 11, 0.95)');
            beClear();
            beNarr('Двор замка пуст. Стройка брошена: леса стоят, раствор засох, тачки ржавеют. И — Елена. Она стоит у подножия лестницы, будто ждала именно меня.');
            beBtn('...', () => window.showAct3FailedYardStep(2));
        } catch (e) { console.error('act3FailedYard:', e); }
    };

    window.showAct3FailedYardStep = function (step) {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beClear();
            const eIcon = 'icons/elena_visterion_mocking.png'; // раньше была битая «elena» без суффикса (16.10)
            if (step === 2) {
                const spyCause = window.castleExpelCause === 'suspicion';
                beSay(eIcon, '', '#c9a0a0', 'Елена', '— А. Неудачливый ' + (spyCause ? 'шпион' : 'гость') + ' явился развлекать Галдика. (Она оглядывает тебя — без злобы, с любопытством.) Пока он ждёт того, кто ему нужен — ему есть с кем поиграть. За мной. В церковь.');
                beBtn('...', () => window.showAct3FailedYardStep(3));
            } else if (step === 3) {
                beHero('— Церковь? Не на леса?');
                beBtn('...', () => window.showAct3FailedYardStep(4));
            } else if (step === 4) {
                beSay(eIcon, '', '#c9a0a0', 'Елена', '— В церкви господину будет сподручнее сражаться. Не бойся — я просила его не убивать пока никого. Единственный, кто умрёт сегодня, — Избавитель, предавший королевство.');
                beBtn('...', () => {
                    act3FailedSetStage('church');
                    beClose();
                });
            }
        } catch (e) { console.error('showAct3FailedYardStep:', e); }
    };

    // --- Стадия 'church': церковь — вход, Галдик ждёт → бой ---
    // «Почему их двое?» и хор Галдиков — интро ПОСЛЕ startBattle (act3PairIntro).
    // stopCombatIntervals перед startBattle — страховка от мусорных таймеров.
    window.act3FailedChurch = function () {
        try {
            if (inBattle()) return;
            // Пара уже побеждена (флаг ставится в combat_end до лута):
            // после F5 возвращаемся в сцену победы, а не переигрываем бой.
            if (window.act3PairDone) {
                if (typeof window.act3PairVictory === 'function') window.act3PairVictory();
                return;
            }
            if (!beBegin()) return;
            beBg('rgba(8, 8, 10, 0.96)');
            beClear();
            beNarr('Церковь недостроенного собора. Столб света падает сквозь купол — густой, почти осязаемый. Внизу, у алтаря, стоит Галдик. И рядом — второй. Одинаковые. Почти.');
            beBtn('...', () => window.showAct3FailedChurchStep(2));
        } catch (e) { console.error('act3FailedChurch:', e); }
    };

    window.showAct3FailedChurchStep = function (step) {
        try {
            if (inBattle()) return;
            if (!beBegin()) return;
            beClear();
            const gIcon = 'icons/galdik.png';
            if (step === 2) {
                beSay(gIcon, '', '#d4af37', 'Брат Галдик', '— Опять кто-то лезет. (Не поворачивая головы — второму.) Видишь? Они лезут все. Я ищу Румиса — а они лезут.');
                beBtn('В бой', () => {
                    // БАГ (аудит 20.10): интро пары открывалось ПОВЕРХ уже идущего
                    // боя (startBattle → setTimeout 600 мс): враг успевал нанести
                    // 1-2 удара по 180 урона, пока игрок читал диалог. Теперь интро
                    // играется ДО старта боя (бой поднимается в конце интро).
                    window.__act3PairIntroPreBattle = true;
                    window.act3PairIntro();
                }, '#ffd700');
            }
        } catch (e) { console.error('showAct3FailedChurchStep:', e); }
    };

    // --- Интро боя с парой: диалог ПЕРЕД боевым UI ---
    // Игрок внезапно замечает двоих; Галдики хором: «Пора наконец мне
    // увидеть твои силы... Незнакомец». После интро — бой начинается.
    // БАГ (аудит 20.10): раньше интро вызывалось из startBattle (combat_core)
    // через 600 мс — то есть ПОВЕРХ уже идущего боя: враг бил, пока игрок
    // читал диалог. Теперь интро идёт ДО боя (story_act3_failed.js:
    // showAct3FailedChurchStep → 'В бой'), а вызов из startBattle оставлен
    // лишь как страховка (если бой начали мимо сцены — дев-прыжок).
    window.act3PairIntro = function () {
        try {
            if (!beBegin()) return;
            window.act3PairIntroShown = true;
            beBg('rgba(4, 4, 8, 0.92)');
            beClear();
            beHero('— (Двое. Одинаковые. Свет ложится на обоих — и на обоих лежит один и тот же узор.) Почему их двое?..');
            beBtn('...', () => window.showAct3PairIntroStep(2));
        } catch (e) { console.error('act3PairIntro:', e); }
    };

    window.showAct3PairIntroStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            const gIcon = 'icons/galdik.png';
            if (step === 2) {
                beSay(gIcon, '', '#d4af37', 'Брат Галдик', '— Пора наконец мне увидеть твои силы, которые ты скрыл на балу. Незнакомец.');
                beBtn('...', () => window.showAct3PairIntroStep(3));
            } else if (step === 3) {
                const d = document.getElementById('dialogue-screen');
                if (d) { d.style.display = 'none'; d.style.opacity = '0'; d.classList.remove('crystal-call'); }
                // Интро шло ДО боя → теперь запускаем бой. Если бой уже идёт
                // (страховка из startBattle) — просто закрываем диалог.
                if (window.__act3PairIntroPreBattle) {
                    window.__act3PairIntroPreBattle = false;
                    if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                    window.introThenBattle('galdik_pair','enemy');
                }
            }
        } catch (e) { console.error('showAct3PairIntroStep:', e); }
    };

    // ==========================================================================
    // === 4. ПОБЕДА НАД ПАРОЙ: осознание перед смертью → занавес главы ===
    // ==========================================================================

    window.act3PairVictory = function () {
        try {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            // Аудит 26.11: уборку фона/ливня делает endBattleView (в setTimeout ниже).
            // Скрыть индикатор pairVulnerable (если остался от последнего хода).
            try { let warnEl = document.getElementById('crit-warning'); if (warnEl) warnEl.style.display = 'none'; } catch (eW) {}
            beSave();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (!beBegin()) return;
                beBg('rgba(4, 4, 8, 0.97)');
                beClear();
                beNarr('Двое падают вместе — свет в их ладонях гаснет, как свеча на сквозняке. Леса оседают тишиной.');
                beBtn('...', () => window.showAct3PairVictoryStep(2));
            }, 1100);
        } catch (e) { console.error('act3PairVictory:', e); }
    };

    window.showAct3PairVictoryStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            const gIcon = 'icons/galdik.png';
            if (step === 2) {
                beNarr('Первый ещё держится на коленях. Второй — рядом, и лицо его на глазах становится чужим: будто воск, который слишком долго держал форму.');
                beBtn('...', () => window.showAct3PairVictoryStep(3));
            } else if (step === 3) {
                beSay(gIcon, '', '#e8c860', 'Брат Галдик', '— (Голос ломается — становится тем, каким он никогда не пользовался.) ...Ты — Избавитель?.. А я всю жизнь думал, что знаю, каким он бывает.');
                beBtn('...', () => window.showAct3PairVictoryStep(4));
            } else if (step === 4) {
                beSay(gIcon, '', '#d4af37', 'Брат Галдик', '— Румис... (Не крик — удивление.) Столько лет я искал — и не увидел, что ты был под самым носом.');
                beBtn('...', () => window.showAct3PairVictoryStep(5));
            } else if (step === 5) {
                beHero('— Подождите! Скажите, что всё это знач— (Второй уже не дышит. И лицо его — чужое. То, которого он никогда не имел.)');
                beBtn('...', () => window.showAct3PairVictoryStep(6));
            } else if (step === 6) {
                beNarr('Второй рассыпается — будто воск, который слишком долго держал форму. Первый оседает на землю, истекая кровью, и смотрит уже другими глазами.');
                beBtn('...', () => window.showAct3PairVictoryStep(7));
            } else if (step === 7) {
                beHero('— Так кто же из вас всё-таки был настоящим?');
                beBtn('...', () => window.startAct3PairRevealCutscene());
            }
        } catch (e) { console.error('showAct3PairVictoryStep:', e); }
    };

    // ==========================================================================
    // === 5. ПОСЛЕ ПОБЕДЫ: катсцена-слайд → Алисия/Штейзер/Люциан → Генрих ===
    // ==========================================================================

    window.startAct3PairRevealCutscene = function () {
        try {
            // Аудит 27.11: музыка катсцены «Галдик и Мармас погибают вместе».
            if (window.AudioController) window.AudioController.play('bgm-cut-pair-death');
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.background = '#000'; storyContainer.style.display = 'flex'; storyContainer.style.opacity = '1'; }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.currentIndex = 0;
            window.activeCutscene = 'act3_pair_reveal';
            window.showAct3PairRevealSlide();
        } catch (e) { console.error('startAct3PairRevealCutscene:', e); }
    };

    window.showAct3PairRevealSlide = function () {
        try {
            const data = (window.act3PairRevealData || [])[window.currentIndex];
            if (!data) {
                const storyContainer = document.getElementById('story-container');
                if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; storyContainer.style.position = ''; }
                const lp = document.getElementById('left-panel');
                const rp = document.getElementById('right-panel');
                const tx = document.getElementById('story-text');
                if (lp) lp.style.flex = '';
                if (rp) { rp.style.display = ''; rp.style.position = ''; rp.style.left = ''; rp.style.right = ''; rp.style.bottom = ''; rp.style.top = ''; rp.style.background = ''; rp.style.boxShadow = ''; rp.style.border = ''; rp.style.pointerEvents = ''; rp.style.alignItems = ''; rp.style.justifyContent = ''; }
                if (tx) tx.style.display = '';
                window.activeCutscene = null;
                window.act3PairAftermath(1);
                return;
            }
            window.renderStorySlide(data);
        } catch (e) { console.error('showAct3PairRevealSlide:', e); }
    };

    // Финальный разговор ветки: Алисия, Штейзер с Люцианом, граф Генрих.
    window.act3PairAftermath = function (step) {
        try {
            if (!beBegin()) return;
            beBg('rgba(6, 6, 10, 0.97)');
            beClear();
            const aIcon = 'icons/alicia_act3.png';
            const sIcon = 'icons/baron_steizer.png';
            const lIcon = 'icons/lucian.png';
            const hIcon = 'icons/count_heinrich.png';
            if (step === 1) {
                beSay(aIcon, '', '#99bbcc', 'Алисия', '— Так, получается, ты победил?');
                beBtn('...', () => window.act3PairAftermath(2));
            } else if (step === 2) {
                beSay(sIcon, '', '#d4af37', 'Барон Штейзер', '— Дела плохи, Избавитель. Трое оставшихся высших инквизиторов уже в пути — и едут сюда.');
                beBtn('...', () => window.act3PairAftermath(3));
            } else if (step === 3) {
                beSay(sIcon, '', '#d4af37', 'Барон Штейзер', '— Бежим. Пока они едут — часы идут.');
                beBtn('...', () => window.act3PairAftermath(4));
            } else if (step === 4) {
                const knowsLucian = window.lucianIntroDone || window.ballTalkedLucian || window.bartoHelper === 'lucian';
                beSay(lIcon, '', '#9fd8ff', knowsLucian ? 'Люциан' : 'Молодой маг', '— Бегство — признание вины. Пока улик нет, они не решатся стрелять в графа.');
                beBtn('...', () => window.act3PairAftermath(5));
            } else if (step === 5) {
                beSay(sIcon, '', '#d4af37', 'Барон Штейзер', '— Они решатся. Ведь Галдик убит — их брат.');
                beBtn('...', () => window.act3PairAftermath(6));
            } else if (step === 6) {
                const knowsLucian2 = window.lucianIntroDone || window.ballTalkedLucian || window.bartoHelper === 'lucian';
                beSay(lIcon, '', '#9fd8ff', knowsLucian2 ? 'Люциан' : 'Молодой маг', '— ...Тогда Мглистая Пустыня. Грохочущий Город не подчиняется королевству — а эти дороги я знаю. Иначе они объявят охоту по всему королевству.');
                beBtn('...', () => window.act3PairAftermath(7));
            } else if (step === 7) {
                beSay(sIcon, '', '#d4af37', 'Барон Штейзер', '— Генрих ждёт у ворот. Он не бежит — остаётся принимать инквизиторов. Один.');
                beBtn('...', () => window.act3PairAftermath(8));
            } else if (step === 8) {
                beHero('— Грохочущий Город... Как будто меня там кто-то ждёт. Не могу вспомнить, совсем не могу, но кто-то очень знакомый. Кто-то почти равный мне.');
                beBtn('...', () => window.act3PairAftermath(9));
            } else if (step === 9) {
                beSay(hIcon, '', '#d4af37', 'Граф Генрих Ирисмунд', '— (Обнимает Алисию. Говорит ровно — как приказ.) Я остаюсь. Отдам инквизиторам отчёт — это мой город. Повозка довезёт вас до края Мглистой Пустыни. Дальше — самим. Избавитель... защити мою дочь.');
                beBtn('...', () => window.act3PairAftermath(10));
            } else if (step === 10) {
                beHero('— Одному мне действительно не справиться.');
                beBtn('...', () => window.startAct3DepartureCutscene());
            }
        } catch (e) { console.error('act3PairAftermath:', e); }
    };

    // ==========================================================================
    // === 6. КАТСЦЕНА ОТЪЕЗДА (3 слайда) → занавес главы ===
    // ==========================================================================

    window.startAct3DepartureCutscene = function () {
        try {
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.background = '#000'; storyContainer.style.display = 'flex'; storyContainer.style.opacity = '1'; }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.currentIndex = 0;
            window.activeCutscene = 'act3_departure';
            window.showAct3DepartureSlide();
        } catch (e) { console.error('startAct3DepartureCutscene:', e); }
    };

    window.showAct3DepartureSlide = function () {
        try {
            const data = (window.act3DepartureData || [])[window.currentIndex];
            if (!data) {
                const storyContainer = document.getElementById('story-container');
                if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; storyContainer.style.position = ''; }
                const lp = document.getElementById('left-panel');
                const rp = document.getElementById('right-panel');
                const tx = document.getElementById('story-text');
                if (lp) lp.style.flex = '';
                if (rp) { rp.style.display = ''; rp.style.position = ''; rp.style.left = ''; rp.style.right = ''; rp.style.bottom = ''; rp.style.top = ''; rp.style.background = ''; rp.style.boxShadow = ''; rp.style.border = ''; rp.style.pointerEvents = ''; rp.style.alignItems = ''; rp.style.justifyContent = ''; }
                if (tx) tx.style.display = '';
                window.activeCutscene = null;
                window.act3DepartureEnd();
                return;
            }
            window.renderStorySlide(data);
        } catch (e) { console.error('showAct3DepartureSlide:', e); }
    };

    window.act3DepartureEnd = function () {
        try {
            window.act3PairDone = true;
            if (typeof act3PairDone !== 'undefined') act3PairDone = true;
            window.act3FinaleDone = true;
            if (typeof act3FinaleDone !== 'undefined') act3FinaleDone = true;
            window.act3CarriageWaiting = true;
            if (typeof act3CarriageWaiting !== 'undefined') act3CarriageWaiting = true;
            // БАГ (аудит 20.10): флаги ставились БЕЗ beSave() — первый сейв был
            // через 3.6-7 с (в act3ConsolationCall / showAct3ChapterCurtain).
            // F5 в этом окне терял act3PairDone/act3FinaleDone/act3CarriageWaiting/
            // act3ConsolationGranted → игрок ПОВТОРНО проходил бой с парой и
            // повторно получал утешительный приз (800 зол + 600 XP + нож +
            // 3×potion_lightward + 150 зол + 20 алмазов).
            if (typeof saveGame === 'function') saveGame();
            // Утешительный приз ветки неразгадавшего: если Барто спасён, Лина
            // присылает через хрусталь провиант в пустыню (один раз).
            if (window.bartoStage === 'done' && !window.bartoDead && !window.act3ConsolationGranted) {
                window.act3ConsolationGranted = true;
                if (typeof act3ConsolationGranted !== 'undefined') act3ConsolationGranted = true;
                if (typeof saveGame === 'function') saveGame();
                window.act3ConsolationCall();
                return;
            }
            window.showAct3ChapterCurtain();
        } catch (e) { console.error('act3DepartureEnd:', e); }
    };

    // Звонок Лины (хрусталь): благодарность за спасённого Барто + провиант в пустыню.
    window.act3ConsolationCall = function () {
        try {
            if (!beBegin()) { window.showAct3ChapterCurtain(); return; }
            beBg('linear-gradient(180deg, #241a12 0%, #120c08 55%, #080604 100%)');
            const d = document.getElementById('dialogue-screen');
            if (d) d.classList.add('crystal-call');
            beClear();
            beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина (хрусталь)', '— Слышь. Хрусталь сам завёлся — не мой план, но ладно. Ты вылетел из замка с пустыми руками... но не с пустой головой. И — Барто жив. Это ты сделал. Спасибо.');
            beBtn('...', () => window.showAct3ConsolationStep(2));
        } catch (e) { console.error('act3ConsolationCall:', e); }
    };

    window.showAct3ConsolationStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина (хрусталь)', '— Мы не богатые, но своих не забываем. Лови: три варева против света — в пустыне они пригодятся. И гроши припрятай, на чёрный день. Дорога длинная.');
                // Выдача провианта: 3× снадобье светлой стражи + 150 золота + 20 алмазов.
                try {
                    let pInv = window.playerInventory || (typeof playerInventory !== 'undefined' ? playerInventory : null);
                    if (pInv && pInv.consumables) pInv.consumables['potion_lightward'] = (pInv.consumables['potion_lightward'] || 0) + 3;
                    window.playerGold = (window.playerGold || 0) + 150;
                    if (typeof playerGold !== 'undefined') playerGold = window.playerGold;
                    window.playerDiamonds = (window.playerDiamonds || 0) + 20;
                    if (typeof playerDiamonds !== 'undefined') playerDiamonds = window.playerDiamonds;
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Провиант секты</b><br><small>Снадобье светлой стражи ×3<br>+150 золота<br>+20 алмазов<br><br>Лина: «Не пропадай в песках.»</small>`);
                    }
                } catch (err) { console.error('act3Consolation gift:', err); }
                // F5 после выдачи провианта не должен терять награду: сохраняем сразу.
                if (typeof saveGame === 'function') saveGame();
                beBtn('...', () => window.showAct3ConsolationStep(3));
            } else if (step === 3) {
                beHero('— Передай всем... спасибо. И Барто — береги себя.');
                beBtn('...', () => window.showAct3ConsolationStep(4));
            } else if (step === 4) {
                beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина (хрусталь)', '— Передам. А ты — живи. Мы ещё увидимся, рыцарь. Хрусталь замолк.');
                beBtn('...', () => {
                    beSave();
                    beClose();
                    window.showAct3ChapterCurtain();
                });
            }
        } catch (e) { console.error('showAct3ConsolationStep:', e); }
    };

    // ==========================================================================
    // === 7. ПОВОЗКА У КРАЯ ПУСТЫНИ: «Задремать» → дух → «Глава 4» ===
    // ==========================================================================

    window.act3CarriageSleep = function () {
        try {
            if (window.act3CarriageTalkDone) {
                // Повторное «Задремать»: пророчество Города и червей (один раз),
                // после него — только заглушка «Глава 4».
                if (!window.act3DesertEndDone) {
                    window.startAct3DesertEndCutscene();
                    return;
                }
                if (typeof showLootAlert === 'function') {
                    showLootAlert('<b>Продолжение</b><br><br>Глава завершена. Повозка трогается — путь через Мглистую Пустыню продолжится в главе 4.');
                }
                return;
            }
            if (!beBegin()) return;
            beBg('linear-gradient(180deg, #2a2418 0%, #14100a 55%, #0a0806 100%)');
            beClear();
            beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', '— Какие впечатления у Избавителя от битвы с Галдиком?');
            beBtn('...', () => window.showAct3CarriageSleepStep(2));
        } catch (e) { console.error('act3CarriageSleep:', e); }
    };

    window.showAct3CarriageSleepStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beHero('— Такое чувство, будто я не понял чего-то важного о тех, с кем сражался. Что-то очень горькое.');
                beBtn('...', () => window.showAct3CarriageSleepStep(3));
            } else if (step === 3) {
                beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', '— Ну, прошлого не изменить. А сейчас лучше поспи — путь предстоит неблизкий.');
                beBtn('...', () => window.showAct3CarriageSleepStep(4));
            } else if (step === 4) {
                beHero('— Похоже, всё повторяется. Месяц назад я так же задремал в повозке безвестного крестьянина по пути из Мидлока в Ирисмунд — ещё не зная, что меня ждёт. Да и сейчас я ровным счётом ничего не знаю о пустыне.');
                beBtn('...', () => window.showAct3CarriageSleepStep(5));
            } else if (step === 5) {
                beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', '— Твоя история всё равно продолжится любым путём.');
                beBtn('...', () => {
                    window.act3CarriageTalkDone = true;
                    if (typeof act3CarriageTalkDone !== 'undefined') act3CarriageTalkDone = true;
                    beSave();
                    beClose();
                });
            }
        } catch (e) { console.error('showAct3CarriageSleepStep:', e); }
    };

    // ==========================================================================
    // === 8. ПРОРОЧЕСТВО: силуэт Города → тьма и черви → голос духа → конец ===
    // ==========================================================================

    window.startAct3DesertEndCutscene = function () {
        try {
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.background = '#000'; storyContainer.style.display = 'flex'; storyContainer.style.opacity = '1'; }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.currentIndex = 0;
            window.activeCutscene = 'act3_desert_end';
            window.showAct3DesertEndSlide();
        } catch (e) { console.error('startAct3DesertEndCutscene:', e); }
    };

    window.showAct3DesertEndSlide = function () {
        try {
            const data = (window.act3DesertEndData || [])[window.currentIndex];
            if (!data) {
                const storyContainer = document.getElementById('story-container');
                if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; storyContainer.style.position = ''; }
                const lp = document.getElementById('left-panel');
                const rp = document.getElementById('right-panel');
                const tx = document.getElementById('story-text');
                if (lp) lp.style.flex = '';
                if (rp) { rp.style.display = ''; rp.style.position = ''; rp.style.left = ''; rp.style.right = ''; rp.style.bottom = ''; rp.style.top = ''; rp.style.background = ''; rp.style.boxShadow = ''; rp.style.border = ''; rp.style.pointerEvents = ''; rp.style.alignItems = ''; rp.style.justifyContent = ''; }
                if (tx) tx.style.display = '';
                window.activeCutscene = null;
                window.act3DesertEndVoice();
                return;
            }
            window.renderStorySlide(data);
        } catch (e) { console.error('showAct3DesertEndSlide:', e); }
    };

    // Голос духа поверх тьмы — отдельной репликой (full-слайды скрывают текст).
    window.act3DesertEndVoice = function () {
        try {
            if (!beBegin()) return;
            beBg('rgba(0, 0, 0, 0.99)');
            beClear();
            beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', '— Тебя ждут в Грохочущем Городе. Однако в пустыне живёт нечто древнее, тёмное — то, что пришло будто из тьмы веков, — и оно не хочет видеть чужаков в своих владениях.');
            beBtn('...', () => window.act3DesertEndVeil());
        } catch (e) { console.error('act3DesertEndVoice:', e); }
    };

    // Финальный занавес главы: чёрный экран, титул, возврат в хаб с повозкой.
    window.act3DesertEndVeil = function () {
        try {
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            window.act3DesertEndDone = true;
            if (typeof act3DesertEndDone !== 'undefined') act3DesertEndDone = true;
            if (typeof window.saveGame === 'function') window.saveGame();
            const veil = document.createElement('div');
            veil.id = 'act4-soon-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 1.2s ease-in; pointer-events:all; display:flex; align-items:center; justify-content:center;';
            veil.innerHTML = '<div id="act4-soon-title" style="color:#d4af37; font-family: serif; font-size:1.1rem; letter-spacing:4px; opacity:0; transition: opacity 1.2s;">ГЛАВА 4 В РАЗРАБОТКЕ</div>';
            document.body.appendChild(veil);
            setTimeout(() => { veil.style.opacity = '1'; }, 30);
            setTimeout(() => {
                const t = document.getElementById('act4-soon-title');
                if (t) t.style.opacity = '1';
            }, 1500);
            setTimeout(() => {
                const hub = document.getElementById('game-hub');
                if (hub) { hub.style.display = 'flex'; hub.style.opacity = '1'; hub.style.background = ''; }
                if (typeof window.updateMainCards === 'function') window.updateMainCards();
                setTimeout(() => {
                    const tt = document.getElementById('act4-soon-title');
                    if (tt) tt.style.opacity = '0';
                    veil.style.opacity = '0';
                    setTimeout(() => {
                        if (veil.parentNode) veil.parentNode.removeChild(veil);
                    }, 1300);
                }, 3400);
            }, 3600);
        } catch (e) { console.error('act3DesertEndVeil:', e); }
    };

})();
