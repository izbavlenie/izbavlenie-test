// ============================================================================
// ПОБОЧНАЯ ИСТОРИЯ «ХРОНОВОРД» (2026-09-30) — продолжение зова старосты гл. 3
// (story_elder_call.js) и всей линии «Огонь в деревне» (Радан/Адамас).
//
// ХРОНОЛОГИЯ (канон пользователя, 2026-09-30):
//   1. После первой побочки гл. 3 староста звонит через хрусталь (каркас есть)
//      и приглашает явиться в родную деревню.
//   2. В хабе Ирисмунда появляется карточка «Староста зовёт» (ui_core.js) —
//      бесплатный переход в деревню; в хабе деревни — карточка старосты.
//   3. Староста нашёл в библиотеке своего бывшего лорда книгу «Хроноворд» —
//      она позволяет переместиться в место и время. Согласие / отказ
//      (отказ не закрывает: староста ждёт до точки невозврата акта 2 гл. 3 —
//      TODO(пользователь): точка невозврата ещё не придумана).
//   4. Согласие → кладбище деревни В ПРОШЛОМ. Старосту выбрасывает сразу,
//      Избавитель видит: лорд (бывший хозяин деревни) с двумя солдатами
//      наставляет оружие на молодого некроманта, служителя Нозхога,
//      прижимающего к себе мальчишку. «Шесть новых могил» → солдат
//      протыкает некроманта мечом. «Не плачь, Ради... Помни, чему я тебя
//      учил...» Мальчик (Радан) создаёт некро-сферы.
//   5. БОЙ ЗА РАДАНА (сценарный, без лута): 2000 HP, два слабых солдата.
//        • НЕКРО-СФЕРЫ — урон + шкала «Непременная смерть» под HP солдата:
//          заполнилась — солдат умирает мгновенно.
//        • ТАЛАНТ «НЕКРОЛЕЧЕНИЕ» — удары по Радану копят «Некрозаряд»
//          (полоса маны); активация превращает заряд в иллюзорные HP
//          (отдельная полоса) на 3 хода; объём зависит от заполнения.
//        • «ВОСКРЕШЕННЫЙ ТРЕЛЛ» — открывается после смерти первого солдата:
//          мёртвый встаёт, принимает на себя 90% урона, через 4 хода
//          взрывается, нанося огромный урон живому солдату.
//   6. Лорд пытается успокоить мальчика → «Не говори со мной. Иначе
//      прикончу, как собаку». Лорд бежит. «Я не дам вам так просто
//      пропасть... мастер...» → игрока выбрасывает из книги.
//   7. Староста: «Фух, вы очнулись... Меня выкинуло из книги почти сразу...
//      Что там было?» ПРАВДА → староста мрачнеет, выхватывает книгу:
//      «Надо бы этот бред сжечь». ЛОЖЬ → староста ставит книгу на место:
//      «Надо еще поискать информацию... Я позову вас, когда что-нибудь
//      найду». Отрезок завершён, можно вернуться в Ирисмунд.
//
// ФЛАГИ (state.js, полный цикл): elderChronicleOffered, elderChronicleEntered,
//   elderChronicleDone, elderChronicleChoice ('truth'|'lie'|'').
// АССЕТЫ (необязательны, есть эмодзи-фолбэки): icons/lord_past.png,
//   icons/necro_master.png, icons/young_radan.png.
// Файл грузится после story_elder_call.js. Боевые функции — через window и
// typeof-проверки; ветки врага: combat_core.js (necro_memory_soldier),
// combat_end.js (перехват финала).
// ============================================================================

(function () {

    // === БАЛАНС БОЯ (правится здесь, одним местом) ===
    const NM_BOY_HP = 2000;              // HP Радана
    const NM_SPHERE_MIN = 60;            // урон некро-сферы (мин)
    const NM_SPHERE_MAX = 90;            // урон некро-сферы (макс)
    const NM_DEATH_PER_SPHERE = 34;      // % шкалы «Непременная смерть» за сферу
    const NM_SOLDIER_HP = 420;           // HP каждого солдата
    const NM_SOLDIER_DMG_MIN = 40;       // удар солдата (мин)
    const NM_SOLDIER_DMG_MAX = 56;       // удар солдата (макс)
    const NM_CHARGE_PER_HIT = 22;        // % Некрозаряда за удар по Радану
    const NM_HEAL_MIN_CHARGE = 20;       // минимальный заряд для активации таланта
    const NM_ILLUSORY_BASE = 150;        // иллюзорные HP: база
    const NM_ILLUSORY_PER_CHARGE = 5;    // иллюзорные HP: + за каждый % заряда (до 650)
    const NM_THRALL_TANK = 0.9;          // доля урона, которую берёт трелл
    const NM_THRALL_TURNS = 4;           // ходов до взрыва трелла
    const NM_THRALL_BOOM = 350;          // урон взрыва трелла
    const NM_THRALL_BOOM_DEATH = 30;     // % шкалы смерти от взрыва

    const NM_BG_LIBRARY = "linear-gradient(rgba(12,8,2,0.52), rgba(4,2,0,0.74)), url('img/village.webp') center/cover";
    const NM_BG_PAST = "linear-gradient(rgba(6,10,8,0.55), rgba(2,4,3,0.76)), url('img/village.webp') center/cover";

    function nmSetBg(bg) {
        const d = document.getElementById('dialogue-screen');
        if (d) d.style.background = bg;
    }
    function nmRoll(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }

    // ============================================================================
    // === СЦЕНА 1: СТАРОСТА И КНИГА (хаб деревни) ===
    // ============================================================================

    window.startElderChronicleScene = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.style.display = 'flex';
            diagScreen.style.zIndex = '1000';
            nmSetBg("rgba(0, 0, 0, 0.85)");
            setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
            // Хроника уже завершена: не пускаем в повторный бой и эпилог.
            if (window.elderChronicleDone === true) {
                if (typeof showLootAlert === 'function') showLootAlert('Хроника старосты уже прочитана.');
                if (typeof window.closeDialogueView === 'function') window.closeDialogueView(true);
                return;
            }
            // Повторный визит после провала в прошлом — сразу к делу.
            if (window.elderChronicleEntered === true) window.showChronicleStep(9);
            // Магослов потерян навсегда (Жерар пал, огонёк погас): староста
            // начинается с укоризненной вставки — потом обычный разговор.
            else if (window.gerardDefeated === true && window.elderClueDone !== true) window.showChronicleStep(0);
            else window.showChronicleStep(1);
        } catch (e) { console.error('startElderChronicleScene:', e); }
    };

    window.showChronicleStep = function (step) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const portrait = document.getElementById('dlg-portrait');
            if (portrait) portrait.style.opacity = '0';

            const elder = function () {
                window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
                if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
            };
            const narr = function (t) {
                if (portrait) portrait.style.opacity = '0';
                if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
                if (text) text.innerText = t;
            };
            const btn = function (label, fn, color) {
                let b = document.createElement('button');
                b.className = 'dialogue-btn';
                b.innerText = label;
                if (color) b.style.color = color;
                b.onclick = fn;
                options.appendChild(b);
                return b;
            };

            // --- Деревня: староста ведёт к находке ---
            // Укоризна о погасшем магослове: линия «Огонь в деревне» потеряна
            // навсегда с победой над Жераром. Вариант зависит от того, ответил
            // ли Избавитель на зов в Мидлоке и заходил ли к старосте.
            if (step === 0) {
                elder();
                const neverAnsweredCh2 = (window.elderCrystalCallReceived === true) && (window.elderAmuletDialogueDone !== true);
                if (text) text.innerText = neverAnsweredCh2
                    ? 'Избавитель... Позволь старику начать с упрёка. Когда Мидлок ещё стоял, я звал тебя через хрусталь — «Входящий зов», ты ведь видел. Ты не пришёл. А звал я не просто так: в глубине чащи плясал магослов, огонёк-череп. Он знал про юношу, что ходит сквозь огонь, то, чего не ведал никто. Я ждал тебя. Потом Жерар пал — и огонёк погас сам, так и не отдав послание. Такие искры не переносят перемен. Что он хранил — сгорело с ним. Навсегда.'
                    : 'Избавитель... Позволь старику начать с упрёка. Помнишь «Нашёл зацепку»? То был магослов — огонёк-череп в глубине чащи. Он знал про юношу в огне то, чего не ведал никто. Ты в деревню заглядывал, а за мной в лес так и не пошёл. Я ждал. Потом Жерар пал — и огонёк погас сам, без послания. Такие искры не переносят перемен. Что он хранил — сгорело с ним. Навсегда.';
                btn('...', () => window.showChronicleStep(1));
            }
            else if (step === 1) {
                elder();
                if (text) text.innerText = 'Избавитель! Хорошо, что пришли. То, о чём я звонил, по хрусталю не передают — сами знаете почему. Идёмте за мной, показать нужно в тишине.';
                btn('Идти за старостой', () => window.showChronicleStep(2));
            } else if (step === 2) {
                nmSetBg(NM_BG_LIBRARY);
                elder();
                if (text) text.innerText = 'Вот. Пока вы наводили порядок в Ирисмунде, я разбирал старую библиотеку моего бывшего лорда. Пыль, труха, сгнившие счётные книги... и — вот это.';
                btn('Рассмотреть находку', () => window.showChronicleStep(3));
            } else if (step === 3) {
                window.elderChronicleOffered = true;
                if (typeof elderChronicleOffered !== 'undefined') elderChronicleOffered = true;
                if (typeof saveGame === 'function') saveGame();
                elder();
                if (text) text.innerText = 'Старинная книга. Не просто книга — «Хроноворд». Так её подписал сам лорд на форзаце. Говорят, владевший ею мог перенестись в любое место... и в любое время. Она шестнадцать лет пролежала в сундуке — а страницы до сих пор тёплые.';
                btn('Заглянуть внутрь', () => window.showChronicleStep(10), '#00ffcc');
                btn('Отказаться — пока не стоит', () => window.showChronicleStep(5), '#ff9c6b');
            }
            // --- Отказ: староста ждёт (до точки невозврата акта 2 гл. 3 — TODO) ---
            else if (step === 5) {
                elder();
                if (text) text.innerText = 'Эх... Как скажете, как скажете. Я подожду. Только не затягивайте, Избавитель: неизвестно, сколько эта штука продержится запертой — и чьи руки до неё дотянутся первыми.';
                btn('Вернуться к делам', () => {
                    nmSetBg('');
                    window.closeDialogueView(true);
                    if (typeof updateMainCards === 'function') updateMainCards();
                });
            }
            // --- Повторный визит (после провала в прошлом) ---
            else if (step === 9) {
                nmSetBg(NM_BG_LIBRARY);
                elder();
                if (text) text.innerText = 'Опять хотите взглянуть? Что ж... Прошлое, оно никуда не денется. Книга где лежала, там и лежит.';
                btn('Раскрыть книгу снова', () => window.showChronicleStep(10));
            }
            // --- Согласие: перенос в прошлое ---
            else if (step === 10) {
                narr('Староста осторожно раскрывает книгу. Страницы вспыхивают янтарным светом, буквы стекают с них, как вода. Пол уходит из-под ног — и вас засасывает в пожелтевшую бумагу.');
                btn('...', () => window.showChronicleStep(11));
            } else if (step === 11) {
                nmSetBg(NM_BG_PAST);
                narr('Хруст веток под ногами. Холод. Воздух пахнет сырой землёй и воском. Вы стоите на деревенском кладбище — только кладбище это ещё маленькое: пригорок, дюжина холмиков, старая засохшая яблоня. Никакой ограды. И старосты рядом нет.');
                btn('Осмотреться', () => window.showChronicleStep(12));
            } else if (step === 12) {
                narr('Из-за яблони доносятся голоса. Вы приседаете за холмик. Трое: двое в доспехах с обнажёнными мечами — и лорд. Дорогой бархат, тяжёлый перстень, взгляд, от которого стынет кровь. Перед ними, прижимая к себе мальчишку лет десяти, стоит молодой человек в чёрном. Некромант.');
                btn('...', () => window.showChronicleStep(13));
            } else if (step === 13) {
                window.setDialoguePortrait('icons/lord_past.png', '', '#c8b273');
                if (speaker) { speaker.innerText = 'Лорд'; speaker.style.color = '#c8b273'; }
                if (text) text.innerText = 'Поганым слугам Нозхога здесь не рады.';
                btn('...', () => window.showChronicleStep(14));
            } else if (step === 14) {
                window.setDialoguePortrait('icons/necro_master.png', '', '#7fe0a8');
                if (speaker) { speaker.innerText = 'Некромант'; speaker.style.color = '#7fe0a8'; }
                if (text) text.innerText = 'Я не творю зла. Клянусь — я не творю зла! Я хочу лишь жить среди могил, тихо и мирно... как и мой ученик. Оставь нас, лорд. Мы уйдём туда, где нас никто не найдёт.';
                btn('...', () => window.showChronicleStep(15));
            } else if (step === 15) {
                window.setDialoguePortrait('icons/lord_past.png', '', '#c8b273');
                if (speaker) { speaker.innerText = 'Лорд (криво усмехаясь)'; speaker.style.color = '#c8b273'; }
                if (text) text.innerText = 'Жить среди могил? А позволь спросить, могильный крыс... откуда тогда на погосте ШЕСТЬ новых холмиков? Неужели ты изволил расширить кладбище — натаскав в эти могилы крестьян из соседних деревень? Какое милосердие с твоей стороны.';
                btn('...', () => window.showChronicleStep(16));
            } else if (step === 16) {
                window.setDialoguePortrait('icons/lord_past.png', '', '#c8b273');
                if (speaker) { speaker.innerText = 'Лорд'; speaker.style.color = '#c8b273'; }
                if (text) text.innerText = 'Разрыть могилы. Сейчас же. Хочу взглянуть, чем ты их наполнил.';
                btn('...', () => window.showChronicleStep(17));
            } else if (step === 17) {
                window.setDialoguePortrait('icons/necro_master.png', '', '#7fe0a8');
                if (speaker) { speaker.innerText = 'Некромант (кричит)'; speaker.style.color = '#7fe0a8'; }
                if (text) text.innerText = 'НЕТ! Не смейте — они не виноваты! В них просто лежат... ПРОШУ ВАС!!';
                btn('...', () => window.showChronicleStep(18));
            } else if (step === 18) {
                narr('Клинок оказывается быстрее мольбы. На глазах у мальчика один из солдат насквозь протыкает некроманта мечом. Тот оседает на землю, всё ещё заслоняя собой ребёнка.');
                btn('...', () => window.showChronicleStep(19));
            } else if (step === 19) {
                narr('Мальчик пускается в рыдания. Некромант, хрипя, шепчет ему: «Тише, тише... Не плачь, Ради. Помни... чему я тебя учил...» — и его рука безвольно падает в траву.');
                btn('...', () => window.showChronicleStep(20));
            } else if (step === 20) {
                narr('И тогда мир вздрагивает. Вы больше не наблюдатель: чужая ярость вливается в вас, как ледяная вода. Эти руки — ваши. Эти детские руки. Вокруг вас, повинуясь одному лишь желанию, сгущаются гибельные некро-сферы.');
                btn('(Сферы сгущаются...)', () => window.startNecroMemoryBattle(), '#aa88ff');
            }
        } catch (e) { console.error('showChronicleStep:', e); }
    };

    // ============================================================================
    // === БОЙ ЗА РАДАНА: контроллер ===
    // ============================================================================

    window.startNecroMemoryBattle = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.elderChronicleEntered = true;
            if (typeof elderChronicleEntered !== 'undefined') elderChronicleEntered = true;
            if (typeof saveGame === 'function') saveGame();

            nmSetBg('');
            window.closeDialogueView(true);
            setTimeout(() => {
                if (typeof window.startBattle === 'function') window.introThenBattle('necro_memory_soldier','enemy');
                const bs = window.battleState;
                if (!bs) return;

                // Радан вместо Избавителя: свои HP, своё имя, свой облик.
                // Марев Барто не работает: в прошлом дерётся ребёнок, а не носитель амулета.
                bs.marevoPool = 0;
                bs.playerMaxHp = NM_BOY_HP;
                bs.playerHp = NM_BOY_HP;
                bs.mana = 0;
                bs.necroMem = {
                    soldiers: [
                        { hp: NM_SOLDIER_HP, maxHp: NM_SOLDIER_HP, death: 0, alive: true },
                        { hp: NM_SOLDIER_HP, maxHp: NM_SOLDIER_HP, death: 0, alive: true }
                    ],
                    activeIdx: 0,
                    thrall: null,
                    charge: 0,
                    illusory: 0,
                    illusoryTurns: 0,
                    cdSpheres: 0,
                    actionsDirty: true
                };

                let bName = document.getElementById('battle-player-name');
                if (bName) bName.innerText = 'Радан';
                let pIcon = document.getElementById('battle-player-icon');
                if (pIcon) {
                    pIcon.innerHTML = '<img src="icons/young_radan.png" class="icon-no-frame" alt="">';
                    pIcon.style.boxShadow = '0 0 15px #9b4dff';
                }

                window.necroMemoryWrapUI();
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`<b>ДВА СОЛДАТА ЛОРДА!</b> Каждая сфера заполняет шкалу <b>Непременной смерти</b> — заполнится, и солдат умрёт мгновенно.`, '#c8f0c8');
                    window.logBattle(`Вы — <b>Радан</b>. Удары по вам копят <b>Некрозаряд</b>: талант «Некролечение» обратит его в иллюзорные HP.`, '#9b4dff');
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }, 700);
        } catch (e) { console.error('startNecroMemoryBattle:', e); }
    };

    // --- Обёртки UI на время боя (как у всех сюжетных боёв — только на бой) ---
    window.necroMemoryWrapUI = function () {
        if (window.__necroMemWrapped) return;
        window.__necroMemOrig = {
            updateBattleUI: window.updateBattleUI,
            renderBattleSpells: window.renderBattleSpells,
            renderBattleTalents: window.renderBattleTalents
        };
        window.updateBattleUI = function () {
            if (window.__necroMemOrig.updateBattleUI) window.__necroMemOrig.updateBattleUI();
            try { window.necroMemoryRenderExtras(); } catch (e) { console.error('necroMem extras:', e); }
        };
        window.renderBattleSpells = function () {
            const bs = window.battleState;
            if (bs && bs.enemyType === 'necro_memory_soldier' && bs.necroMem) { window.necroMemoryRenderActions(); return; }
            if (window.__necroMemOrig.renderBattleSpells) window.__necroMemOrig.renderBattleSpells();
        };
        window.renderBattleTalents = function () {
            const bs = window.battleState;
            if (bs && bs.enemyType === 'necro_memory_soldier' && bs.necroMem) { window.necroMemoryRenderHealTalent(); return; }
            if (window.__necroMemOrig.renderBattleTalents) window.__necroMemOrig.renderBattleTalents();
        };
        window.__necroMemWrapped = true;
    };

    window.necroMemoryUnwrapUI = function () {
        if (!window.__necroMemWrapped) return;
        if (window.__necroMemOrig.updateBattleUI) window.updateBattleUI = window.__necroMemOrig.updateBattleUI;
        if (window.__necroMemOrig.renderBattleSpells) window.renderBattleSpells = window.__necroMemOrig.renderBattleSpells;
        if (window.__necroMemOrig.renderBattleTalents) window.renderBattleTalents = window.__necroMemOrig.renderBattleTalents;
        window.__necroMemWrapped = false;
        if (window.battleState) window.battleState.necroMem = null;
        // Снести инжектированные панели боя
        ['necro-death-wrap', 'necro-side-panel', 'necro-illusory-wrap'].forEach(id => {
            let el = document.getElementById(id);
            if (el) el.remove();
        });
        let manaBar = document.getElementById('mana-bar');
        if (manaBar) manaBar.style.background = 'linear-gradient(90deg, #0055ff, #00ffff)';
        let manaText = document.getElementById('mana-text');
        if (manaText) manaText.innerText = '0%';
        let manaLabel = document.getElementById('mana-label-text');
        if (manaLabel) { manaLabel.innerText = 'МАНА:'; manaLabel.style.color = ''; }
    };

    // --- Кнопки Радана (руны) ---
    window.necroMemoryRenderActions = function () {
        try {
            const cont = document.getElementById('battle-spells-container');
            if (!cont) return;
            const M = window.battleState && window.battleState.necroMem;
            if (!M) return;
            cont.innerHTML = '';
            // Шкала зелий в бою-воспоминании неуместна — гасим её тоже.
            const pcNecro = document.getElementById('battle-potions-container');
            if (pcNecro) pcNecro.innerHTML = '';

            // Рамка — точно как у боевых рун заклинаний (btn_frame.png),
            // иначе кнопки Радана выглядят чужеродными карточками.
            const runeFrame = 'flex: 0 0 31%; min-width: 0 !important; padding: 6px 2px !important; box-sizing: border-box; border: 12px solid transparent !important; border-image: url(\'img/btn_frame.png\') 28 stretch !important; background-clip: padding-box !important; cursor: pointer; transition: all 0.2s;';

            // 1. Некро-сферы — базовая атака
            let spheres = document.createElement('div');
            spheres.className = 'battle-rune glint-btn';
            spheres.setAttribute('data-necro', 'spheres');
            spheres.style.cssText = runeFrame + 'background: linear-gradient(180deg, rgba(56,20,92,0.9), rgba(22,8,40,0.9));';
            spheres.innerHTML = `
                <div style="width:38px; height:38px; margin:0 auto 6px auto; border-radius:6px; overflow:hidden; border:1px solid #9b4dff; background:#000; display:flex; justify-content:center; align-items:center; font-size:1.5rem; box-shadow:0 0 8px rgba(155,77,255,0.6);"><img src="icons/spell_annihilation.jpg" class="icon-no-frame" alt=""></div>
                <div style="color:#d8c2ff; font-size:0.72rem; font-weight:bold; text-align:center; text-shadow:0 0 4px rgba(155,77,255,0.8);">Некро-сферы</div>
                <div style="color:#a68ccf; font-size:0.62rem; text-align:center;">2 сферы · Смерть +${NM_DEATH_PER_SPHERE}%</div>`;
            spheres.onclick = () => window.necroMemoryCast('spheres');
            cont.appendChild(spheres);

            // 2. Воскрешенный трелл — после смерти первого солдата
            let corpseIdx = M.soldiers.findIndex(s => !s.alive);
            let thrallLocked = (corpseIdx === -1) || !!M.thrall;
            let thrall = document.createElement('div');
            thrall.className = 'battle-rune';
            thrall.setAttribute('data-necro', 'thrall');
            thrall.style.cssText = runeFrame + 'background: linear-gradient(180deg, rgba(16,44,16,0.9), rgba(6,20,6,0.9));' + (thrallLocked ? ' filter: grayscale(100%); opacity:0.55; cursor:default;' : '');
            thrall.innerHTML = `
                <div style="width:38px; height:38px; margin:0 auto 6px auto; border-radius:6px; overflow:hidden; border:1px solid ${thrallLocked ? '#444' : '#7fe08f'}; background:#000; display:flex; justify-content:center; align-items:center; font-size:1.5rem; ${thrallLocked ? '' : 'box-shadow:0 0 8px rgba(127,224,143,0.6);'}">${thrallLocked ? '<img src="icons/ui_lock.png" class="ui-icon" style="width:1em;height:1em;" alt="">' : '<img src="icons/enemy_undead.png" class="icon-no-frame" alt="">'}</div>
                <div style="color:${thrallLocked ? '#888' : '#a8e8a8'}; font-size:0.72rem; font-weight:bold; text-align:center;">Воскрешённый трелл</div>
                <div style="color:#6f9f6f; font-size:0.62rem; text-align:center;">${M.thrall ? 'трелл уже встал' : (corpseIdx === -1 ? 'мёртвый ещё не остыл' : 'танк 90% · взрыв через ' + NM_THRALL_TURNS + ' х.')}</div>`;
            if (!thrallLocked) thrall.onclick = () => window.necroMemoryCast('thrall');
            cont.appendChild(thrall);
        } catch (e) { console.error('necroMemoryRenderActions:', e); }
    };

    // --- Талант «Некролечение» (контейнер талантов) ---
    window.necroMemoryRenderHealTalent = function () {
        try {
            const cont = document.getElementById('battle-talents-container');
            if (!cont) return;
            const M = window.battleState && window.battleState.necroMem;
            if (!M) return;
            cont.innerHTML = '';
            let weak = M.charge < NM_HEAL_MIN_CHARGE;
            let btn = document.createElement('button');
            btn.className = 'talent-btn';
            btn.style.cssText = 'background: linear-gradient(180deg, #2a0a4a, #150526); border: 1px solid #9b4dff; border-radius: 6px; color: #fff; padding: 4px 12px; font-weight: bold; font-size: 0.8rem; cursor: pointer; box-shadow: 0 0 5px #9b4dff; transition: all 0.2s; opacity:' + (weak ? 0.5 : 1) + ';';
            btn.innerHTML = `Некролечение <span style="font-weight:normal; opacity:0.8;">(заряд ${Math.floor(M.charge)}%)</span>`;
            if (weak) {
                btn.style.pointerEvents = 'none';
                btn.title = 'Некрозаряд слишком слаб — позвольте им бить себя';
            } else {
                btn.onclick = () => window.necroMemoryCast('heal');
            }
            cont.appendChild(btn);
        } catch (e) { console.error('necroMemoryRenderHealTalent:', e); }
    };

    // --- Применение способностей Радана ---
    window.necroMemoryCast = function (kind) {
        try {
            const bs = window.battleState;
            const M = bs && bs.necroMem;
            if (!bs || !bs.active || bs.ended || !M) return;

            if (kind === 'spheres') {
                if (Date.now() < M.cdSpheres) return;
                M.cdSpheres = Date.now() + 1000;
                bs.hasPlayerAttacked = true;
                // Первая живая цель — сферы летят в ближайшего солдата.
                let idx = M.soldiers.findIndex(s => s.alive);
                if (idx === -1) return;
                for (let i = 0; i < 2; i++) {
                    let s = M.soldiers[idx];
                    if (!s.alive) break;
                    let dmg = nmRoll(NM_SPHERE_MIN, NM_SPHERE_MAX);
                    s.hp = Math.max(0, s.hp - dmg);
                    s.death = Math.min(100, s.death + NM_DEATH_PER_SPHERE);
                    if (typeof window.logBattle === 'function') {
                        window.logBattle(`Некро-сфера бьёт солдата: <b style="color:#cc88ff;">−${dmg}</b> · <b>Непременная смерть ${Math.floor(s.death)}%</b>`, '#c8b6ff');
                    }
                    if (s.hp <= 0 || s.death >= 100) { window.necroMemorySoldierDown(idx, s.hp <= 0 ? 'hp' : 'death'); return; }
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
            }

            else if (kind === 'heal') {
                if (M.charge < NM_HEAL_MIN_CHARGE) return;
                let amount = Math.floor(NM_ILLUSORY_BASE + M.charge * NM_ILLUSORY_PER_CHARGE);
                M.illusory = amount;
                M.illusoryTurns = 3;
                M.charge = 0;
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`<b>НЕКРОЛЕЧЕНИЕ!</b> Мёртвая земля обвивает Радана иллюзорной плотью: <b style="color:#b06aff;">+${amount} илл. HP</b> (3 хода).`, '#b06aff');
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }

            else if (kind === 'thrall') {
                let corpseIdx = M.soldiers.findIndex(s => !s.alive);
                if (corpseIdx === -1 || M.thrall) return;
                M.thrall = { hp: NM_SOLDIER_HP, maxHp: NM_SOLDIER_HP, turns: NM_THRALL_TURNS, fromIdx: corpseIdx };
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`<b>ВОСКРЕШЕННЫЙ ТРЕЛЛ!</b> Мёртвый солдат встаёт по зову учителя — принимает на себя 90% урона и взорвётся через ${NM_THRALL_TURNS} хода!`, '#7fe08f');
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }
        } catch (e) { console.error('necroMemoryCast:', e); }
    };

    // --- Смерть солдата (от HP, шкалы смерти или взрыва трелла) ---
    window.necroMemorySoldierDown = function (idx, cause) {
        const bs = window.battleState;
        const M = bs && bs.necroMem;
        if (!M) return;
        let s = M.soldiers[idx];
        if (!s || !s.alive) return;
        s.alive = false; s.hp = 0; s.death = 100;
        if (typeof window.logBattle === 'function') {
            window.logBattle(cause === 'death'
                ? `<b>НЕПРЕМЕННАЯ СМЕРТЬ ИСПОЛНЕНА!</b> Солдат падает замертво — сферы выпили из него жизнь.`
                : `Солдат лорда повержен!`, '#7fe08f');
        }
        let aliveIdx = M.soldiers.findIndex(x => x.alive);
        if (aliveIdx === -1) { window.necroMemoryVictory(); return; }
        // Второй солдат перехватывает стойку — он теперь активная цель.
        M.activeIdx = aliveIdx;
        bs.enemyHp = M.soldiers[aliveIdx].hp;
        bs.enemyMaxHp = M.soldiers[aliveIdx].maxHp;
        M.actionsDirty = true;
        if (typeof window.logBattle === 'function') {
            window.logBattle(`Второй солдат перехватывает стойку!`, '#ffb0b0');
        }
        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
    };

    // --- Победа: оба солдата мертвы ---
    window.necroMemoryVictory = function () {
        const bs = window.battleState;
        if (!bs) return;
        bs.active = false;
        bs.ended = true;
        if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
        if (typeof window.logBattle === 'function') window.logBattle(`<b>ОБА СОЛДАТА ПОВЕРЖЕНЫ!</b> Кладбище затихает...`, '#ffd700');
        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        setTimeout(() => {
            window.necroMemoryUnwrapUI();
            if (typeof window.endBattleView === 'function') window.endBattleView();
            window.showChronicleEpilogue(1);
        }, 1200);
    };

    // --- Ход солдат лорда (вызывается из attackFunc в combat_core.js каждые 5с) ---
    window.necroMemoryEnemyTurn = function () {
        try {
            const bs = window.battleState;
            const M = bs && bs.necroMem;
            if (!bs || !bs.active || !M || !bs.hasPlayerAttacked || bs.ended) return;

            // 1. Тик иллюзорной плоти (3 хода = 3 атаки врага)
            if (M.illusoryTurns > 0) {
                M.illusoryTurns--;
                if (M.illusoryTurns === 0 && M.illusory > 0) {
                    M.illusory = 0;
                    if (typeof window.logBattle === 'function') window.logBattle(`Иллюзорная плоть рассеялась.`, '#9b8ab8');
                }
            }

            // 2. Трелл: тик таймера, истощение или взрыв
            if (M.thrall) {
                M.thrall.turns--;
                if (M.thrall.turns <= 0 || M.thrall.hp <= 0) {
                    M.thrall = null;
                    M.actionsDirty = true;
                    let tIdx = M.soldiers.findIndex(s => s.alive);
                    if (tIdx !== -1) {
                        let t = M.soldiers[tIdx];
                        t.hp = Math.max(0, t.hp - NM_THRALL_BOOM);
                        t.death = Math.min(100, t.death + NM_THRALL_BOOM_DEATH);
                        if (typeof window.logBattle === 'function') {
                            window.logBattle(`<b>ТРЕЛЛ ВЗРЫВАЕТСЯ!</b> Гнилой труп разрывает изнутри: солдат получает <b style="color:#ff8800;">${NM_THRALL_BOOM}</b> урона · Смерть +${NM_THRALL_BOOM_DEATH}%!`, '#ff8800');
                        }
                        if (t.hp <= 0 || t.death >= 100) { window.necroMemorySoldierDown(tIdx, t.hp <= 0 ? 'hp' : 'death'); return; }
                    } else {
                        if (typeof window.logBattle === 'function') window.logBattle(`Трелл взрывается впустую — солдат больше нет.`, '#8f8f8f');
                    }
                }
            }

            // 3. Каждый живой солдат атакует Радана
            for (let idx = 0; idx < M.soldiers.length; idx++) {
                let s = M.soldiers[idx];
                if (!s.alive) continue;
                let dmg = nmRoll(NM_SOLDIER_DMG_MIN, NM_SOLDIER_DMG_MAX);
                if (M.thrall) {
                    let toThrall = Math.floor(dmg * NM_THRALL_TANK);
                    M.thrall.hp -= toThrall;
                    dmg -= toThrall;
                    if (typeof window.logBattle === 'function') {
                        window.logBattle(`Трелл принимает удар на себя: <b>−${toThrall}</b>${dmg > 0 ? ` (мимо — ${dmg})` : ''}`, '#7fbf7f');
                    }
                }
                if (dmg > 0) {
                    // Иллюзорные HP поглощают урон первыми
                    if (M.illusory > 0) {
                        let absorbed = Math.min(M.illusory, dmg);
                        M.illusory -= absorbed;
                        dmg -= absorbed;
                        if (absorbed > 0 && typeof window.logBattle === 'function') {
                            window.logBattle(`Иллюзорная плоть рассыпается: <b>−${absorbed}</b> илл. HP`, '#b08aff');
                        }
                    }
                    if (dmg > 0) {
                        bs.playerHp = Math.max(0, bs.playerHp - dmg);
                        M.charge = Math.min(100, M.charge + NM_CHARGE_PER_HIT);
                        if (typeof window.logBattle === 'function') {
                            window.logBattle(`Солдат лорда бьёт Радана: <b style="color:#ff4d4d;">−${dmg}</b> · Некрозаряд ${Math.floor(M.charge)}%`, '#ff9c9c');
                        }
                    }
                }
            }

            bs.attackCount++;
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
        } catch (e) { console.error('necroMemoryEnemyTurn:', e); }
    };

    // --- Перехват финала (combat_end.js): победа/поражение Радана ---
    window.necroMemoryBattleEnd = function (enemyDown, playerDown) {
        try {
            const bs = window.battleState;
            const M = bs && bs.necroMem;
            if (!M) return;
            if (bs.ended && !bs.active) return;
            if (playerDown) {
                // Радан пал — но это прошлое: книга выбрасывает гостя живым.
                bs.active = false;
                bs.ended = true;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                if (typeof window.logBattle === 'function') window.logBattle(`Ярость мальчика гаснет... мир вспыхивает янтарным!`, '#ff4d4d');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                setTimeout(() => {
                    window.necroMemoryUnwrapUI();
                    if (typeof window.endBattleView === 'function') window.endBattleView();
                    window.showChronicleEpilogue(50);
                }, 1200);
                return;
            }
            // Страховка: активный солдат умер вне контроллера — синхронизируем.
            if (enemyDown) {
                let idx = M.activeIdx;
                let s = M.soldiers[idx];
                if (s && s.alive) { window.necroMemorySoldierDown(idx, 'hp'); return; }
                let aliveIdx = M.soldiers.findIndex(x => x.alive);
                if (aliveIdx === -1) window.necroMemoryVictory();
                else {
                    M.activeIdx = aliveIdx;
                    bs.enemyHp = M.soldiers[aliveIdx].hp;
                    bs.enemyMaxHp = M.soldiers[aliveIdx].maxHp;
                    bs.ended = false;
                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                }
            }
        } catch (e) { console.error('necroMemoryBattleEnd:', e); }
    };

    // --- Доп. панели боя: шкалы смерти/некрозаряда/иллюзорной плоти, второй солдат ---
    window.necroMemoryRenderExtras = function () {
        const bs = window.battleState;
        const M = bs && bs.necroMem;
        if (!M) return;

        // Активный солдат → стандартные полосы движка; шкала смерти — под HP-полосой.
        let active = M.soldiers[M.activeIdx];
        if (active && active.alive) {
            bs.enemyHp = active.hp;
            bs.enemyMaxHp = active.maxHp;
        }

        let deathWrap = document.getElementById('necro-death-wrap');
        if (!deathWrap) {
            let eBar = document.getElementById('enemy-hp-bar');
            let tube = eBar ? eBar.closest('.battle-bar-tube') : null;
            if (tube) {
                tube.insertAdjacentHTML('afterend', `
                    <div id="necro-death-wrap" style="margin-top:3px;">
                        <div style="display:flex; justify-content:space-between; font-size:0.58rem; color:#c8f0c8; font-weight:bold; letter-spacing:1px;">
                            <span>НЕПРЕМЕННАЯ СМЕРТЬ</span><span id="necro-death-text">0%</span>
                        </div>
                        <div class="battle-bar-tube small-tube"><div class="battle-bar-channel">
                            <div id="necro-death-bar" style="height:100%; width:0%; background:linear-gradient(90deg,#2f8f2f,#7dff7d); box-shadow:0 0 8px #46ff46;"></div>
                        </div></div>
                    </div>`);
            }
        }
        let deathBar = document.getElementById('necro-death-bar');
        let deathText = document.getElementById('necro-death-text');
        let dPct = active ? Math.floor(active.death) : 0;
        if (deathBar) {
            deathBar.style.width = dPct + '%';
            deathBar.style.background = dPct >= 70 ? 'linear-gradient(90deg,#c22,#ff5544)' : 'linear-gradient(90deg,#2f8f2f,#7dff7d)';
        }
        if (deathText) deathText.innerText = dPct + '%';

        // Трелл — компактная панель под карточкой врага. Второй солдат туда
        // НЕ дублируется: главный экран боя всегда показывает текущую цель
        // (как во всех обычных боях), солдат №2 встаёт в неё после смерти №1.
        let side = document.getElementById('necro-side-panel');
        if (!side) {
            let enemyCard = document.querySelector('#tab-battle .battle-enemy-bg');
            if (enemyCard) {
                enemyCard.insertAdjacentHTML('afterend', `<div id="necro-side-panel" style="flex-shrink:0; margin:0 12px 4px 12px;"></div>`);
                side = document.getElementById('necro-side-panel');
            }
        }
        if (side) {
            let rows = '';
            if (M.thrall) {
                let tPct = Math.max(0, Math.min(100, (M.thrall.hp / M.thrall.maxHp) * 100));
                rows += `<div style="display:flex; align-items:center; gap:6px; margin:3px 0;">
                    <img src="icons/enemy_undead.png" style="width:1rem;height:1rem;object-fit:cover;vertical-align:middle;border-radius:2px;" alt="">
                    <span style="color:#a8e8a8; font-size:0.68rem; font-weight:bold; min-width:104px;">Воскрешённый трелл</span>
                    <div style="flex:1; height:8px; background:#0a0a0a; border:1px solid #2f5a2f; border-radius:4px; overflow:hidden;">
                        <div style="height:100%; width:${tPct}%; background:linear-gradient(90deg,#2f8f2f,#7fe08f);"></div>
                    </div>
                    <span style="color:#ccc; font-size:0.62rem; min-width:52px; text-align:right;">взрыв: ${M.thrall.turns} х.</span>
                </div>`;
            }
            side.style.display = rows ? 'block' : 'none';
            side.innerHTML = rows;
        }

        // Иллюзорная плоть — полоса под HP Радана.
        let illWrap = document.getElementById('necro-illusory-wrap');
        let pBar = document.getElementById('player-hp-bar');
        let pTube = pBar ? pBar.closest('.battle-bar-tube') : null;
        if (!illWrap && pTube) {
            pTube.insertAdjacentHTML('afterend', `
                <div id="necro-illusory-wrap" style="margin-top:3px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.58rem; color:#c8b6ff; font-weight:bold; letter-spacing:1px;">
                        <span>ИЛЛЮЗОРНАЯ ПЛОТЬ</span><span id="necro-illusory-text"></span>
                    </div>
                    <div class="battle-bar-tube small-tube"><div class="battle-bar-channel">
                        <div id="necro-illusory-bar" style="height:100%; width:0%; background:linear-gradient(90deg,#5a2a8f,#b06aff); box-shadow:0 0 8px #9b4dff;"></div>
                    </div></div>
                </div>`);
            illWrap = document.getElementById('necro-illusory-wrap');
        }
        if (illWrap) {
            illWrap.style.display = (M.illusory > 0) ? 'block' : 'none';
            let illBar = document.getElementById('necro-illusory-bar');
            let illText = document.getElementById('necro-illusory-text');
            if (illBar) illBar.style.width = Math.min(100, (M.illusory / NM_BOY_HP) * 100) + '%';
            if (illText) illText.innerText = M.illusory > 0 ? `${M.illusory} · ${M.illusoryTurns} х.` : '';
        }

        // Полоса маны → Некрозаряд (включая статичную подпись «МАНА:»).
        let manaLabel = document.getElementById('mana-label-text');
        if (manaLabel) { manaLabel.innerText = 'НЕКРОЗАРЯД:'; manaLabel.style.color = '#b06aff'; }
        let manaBar = document.getElementById('mana-bar');
        if (manaBar) {
            manaBar.style.width = Math.floor(M.charge) + '%';
            manaBar.style.background = 'linear-gradient(90deg, #4a1a8f, #9b4dff)';
        }
        let manaText = document.getElementById('mana-text');
        if (manaText) manaText.innerHTML = `${Math.floor(M.charge)}%`;

        // Кнопки: перерисовать только при изменении состояния (трелл/цель).
        if (M.actionsDirty) {
            M.actionsDirty = false;
            window.necroMemoryRenderActions();
        }
    };

    // ============================================================================
    // === СЦЕНА 2: ПОСЛЕ БОЯ (эпилог + правда/ложь) ===
    // ============================================================================

    window.showChronicleEpilogue = function (step) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.style.display = 'flex';
            diagScreen.style.zIndex = '1000';
            nmSetBg(NM_BG_PAST);
            setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
            window.showChronicleEpilogueStep(step);
        } catch (e) { console.error('showChronicleEpilogue:', e); }
    };

    window.showChronicleEpilogueStep = function (step) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const portrait = document.getElementById('dlg-portrait');
            if (portrait) portrait.style.opacity = '0';

            const narr = function (t) {
                if (portrait) portrait.style.opacity = '0';
                if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
                if (text) text.innerText = t;
            };
            const elder = function (t, mood) {
                window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
                if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
                if (text) text.innerText = t;
            };
            const lord = function (t) {
                window.setDialoguePortrait('icons/lord_past.png', '', '#c8b273');
                if (speaker) { speaker.innerText = 'Лорд'; speaker.style.color = '#c8b273'; }
                if (text) text.innerText = t;
            };
            const boy = function (t) {
                window.setDialoguePortrait('icons/young_radan.png', '', '#9b4dff');
                if (speaker) { speaker.innerText = 'Мальчик'; speaker.style.color = '#b08aff'; }
                if (text) text.innerText = t;
            };
            const btn = function (label, fn, color) {
                let b = document.createElement('button');
                b.className = 'dialogue-btn';
                b.innerText = label;
                if (color) b.style.color = color;
                b.onclick = fn;
                options.appendChild(b);
            };

            // --- Победа Радана ---
            if (step === 1) {
                narr('Всё кончено так же быстро, как началось. Некро-сферы гаснут одна за другой, и на кладбище снова становится тихо. Слишком тихо.');
                btn('...', () => window.showChronicleEpilogueStep(2));
            } else if (step === 2) {
                lord('Мальчик... Мальчик, успокойся. Я не хотел... Мы могли бы договориться... стой...');
                btn('...', () => window.showChronicleEpilogueStep(3));
            } else if (step === 3) {
                boy('Не говори со мной. Иначе прикончу, как собаку.');
                btn('...', () => window.showChronicleEpilogueStep(4));
            } else if (step === 4) {
                narr('Лорд бледнеет так, что становится видна старческая жилка на виске. Он пятится, спотыкается о могильный холмик — то самое расширение погоста, о котором он так криво усмехался — и бежит. Прочь, спотыкаясь, даже не оглянувшись на своих мёртвых солдат.');
                btn('...', () => window.showChronicleEpilogueStep(5));
            } else if (step === 5) {
                boy('Я не дам вам так просто пропасть... мастер...');
                btn('...', () => window.showChronicleEpilogueStep(6));
            } else if (step === 6) {
                narr('Мальчик плачет над телом учителя, уронив голову на грудь мертвеца. А затем — янтарная вспышка. Страницы захлопываются, и вас ВЫБРАСЫВАЕТ из книги — прямо на пол библиотеки. Пахнет пылью и старой бумагой. Староста тормошит вас за плечо.');
                btn('Очнуться', () => window.showChronicleEpilogueStep(7));
            } else if (step === 7) {
                nmSetBg("rgba(0, 0, 0, 0.85)");
                elder('Фух, вы очнулись... Меня выкинуло из книги почти сразу — стар я для таких аттракционов. Что там было?');
                btn('Рассказать правду', () => window.showChronicleEpilogueStep(10), '#00ffcc');
                btn('Солгать', () => window.showChronicleEpilogueStep(12), '#ff9c6b');
            }
            // --- ПРАВДА: староста мрачнеет и выхватывает книгу ---
            else if (step === 10) {
                narr('Вы рассказываете — про лорда, про некроманта, который хотел лишь жить среди могил, про мальчика и шесть холмиков. Староста слушает, не перебивая. Лицо его темнеет с каждым словом.');
                btn('...', () => window.showChronicleEpilogueStep(101));
            } else if (step === 101) {
                narr('Не говоря ни слова, староста выхватывает книгу из ваших рук и прижимает её к груди, как ядовитую змею.');
                btn('...', () => window.showChronicleEpilogueStep(102));
            } else if (step === 102) {
                elder('Лорд... наш лорд... — Надо бы этот бред сжечь. Да. Именно так. Надо бы этот бред сжечь.');
                btn('Отойти в сторону', () => window.finishChronicle('truth'), '#00ffcc');
            }
            // --- ЛОЖЬ: староста ставит книгу на место ---
            else if (step === 12) {
                narr('Вы трясёте головой: ничего особенного. Туман, тени, чьё-то давнее кладбищенское горе — книга показала старые похороны, не более. Староста долго смотрит вам в глаза... и машет рукой, ставя книгу на место.');
                btn('...', () => window.showChronicleEpilogueStep(122));
            } else if (step === 122) {
                elder('Надо ещё поискать информацию... Я позову вас, когда что-нибудь найду.');
                btn('Кивнуть', () => window.finishChronicle('lie'), '#00ffcc');
            }
            // --- ПОРАЖЕНИЕ РАДАНА: книга выбрасывает гостя живым ---
            else if (step === 50) {
                narr('Некро-сферы гаснут. Земля качается под детскими ногами... и мир вспыхивает янтарным. Вас ВЫБРАСЫВАЕТ из книги — прямо на пол библиотеки. Староста тормошит вас за плечо.');
                btn('Очнуться', () => window.showChronicleEpilogueStep(51));
            } else if (step === 51) {
                elder('Фух! Вы бледны как мел... Книга вытолкнула вас — а туда, говорят, легко войти, а вот выйти целиком — не всегда. Но вы здесь, и это главное.');
                btn('Снова войти в книгу', () => window.startNecroMemoryBattle(), '#aa88ff');
                btn('Позже', () => {
                    nmSetBg('');
                    window.closeDialogueView(true);
                    if (typeof updateMainCards === 'function') updateMainCards();
                });
            }
        } catch (e) { console.error('showChronicleEpilogueStep:', e); }
    };

    // --- Завершение отрезка (исходы truth/lie) ---
    window.finishChronicle = function (choice) {
        try {
            window.elderChronicleDone = true;
            if (typeof elderChronicleDone !== 'undefined') elderChronicleDone = true;
            window.elderChronicleChoice = choice;
            if (typeof elderChronicleChoice !== 'undefined') elderChronicleChoice = choice;
            if (typeof saveGame === 'function') saveGame();

            nmSetBg('');
            window.closeDialogueView(true);
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof showLootAlert === 'function') {
                if (choice === 'truth') {
                    showLootAlert(`<b>Отрезок завершён</b><br><small>Староста унёс «Хроноворд» — сжигать. Хотя книги такие, кажется, не горят.</small>`);
                } else {
                    showLootAlert(`<b>Отрезок завершён</b><br><small>Староста продолжает искать. «Хроноворд» ждёт своего часа на библиотечной полке.</small>`);
                }
            }
        } catch (e) { console.error('finishChronicle:', e); }
    };

})();
