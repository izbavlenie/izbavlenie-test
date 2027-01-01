// ============================================================================
// КВЕСТ ЛИНЫ «СВЕЧНЫЕ НОЖИ» (2026-10-01, канон пользователя дословно).
// Лина раскрывает: у Галдика есть личный отряд из 7 убийц-инквизиторов —
// «свечные ножи», внедрённые в жителей Ирисмунда как шпионы (поэтому секта не
// заходит в город; среди жителей окраин ножей нет; сектанты знают их лица со
// службы). План Лины — «мягкое устранение»: вынудить ножей уйти или отступиться
// от Галдика (корень зла — Галдик; ножи набраны из простых инквизиторов).
// ЗАДАНИЕ: узнать, в сговоре ли инквизиция с графом или действует без его
// ведома. Расследование: Лориан (тупик; +реплика Люциана при выполненном
// Иллюминатосе) → Алисия (тупик, если не обижена и не жертва посоха) →
// Каспар (ключ: записку о прибытии инквизиторов он относил в библиотеку
// архивариусу Августе). Записка добывается двумя путями: выкуп у Августы
// (1500 золота, «и никак иначе») или Ковеант Брайль — «непревзойдённый мастер
// ключей» из Нижнего города (дворянский сын, изгнан за подделку ключа к
// казначейству; выгнан бароном из богатого района за взломом архива Ирисмундов
// «от скуки»). Если игрок поддержал Ковеанта при знакомстве — совместный
// ночной взлом (его коронная наглость: «зажги свою магию и подсвечивай мне»);
// иначе — ключ за символические 100 золота и взлом в одиночку. В архиве
// записку стережёт ДУХ-ХРАНИТЕЛЬ (августов страж): щит как у духов Мидлока
// (манаберн уместен), «Мстительное пожирание» (впитывает часть урона и
// возвращает ЧИСТОЙ контратакой) и «Щит страха» (гасит удары, копит ШКАЛУ
// СТРАХА). Записка — в инвентарь; можно прочитать самому (монолог: оторвать
// часть с подписью графа или нет) или отнести Лине не читая. Подпись целая →
// Лина в ярости на графа («я слышала, у него ещё девчонка есть...») — настрой
// против дома Ирисмунд. Подпись оторвана → гнев только на инквизицию.
// Награда в любом исходе: ЛИНА ТОРГУЕТ заклинаниями инквизиции (tier-1
// InqSpellsDB — те самые, что раньше были недостижимы).
// Библиотека поместья — ОТДЕЛЬНЫЙ ХАБ (openLibraryHub) внутри хаба особняка,
// открыт ТОЛЬКО на время квеста (день — Августа, ночь — взлом по ключу/с напарником).
// ФЛАГИ (state.js): linaKnifeStage (''|'active'|'note'|'done'),
//   linaKnifeAskedLorian/Alicia, linaKnifeLead, linaNoteRead, linaSignatureTorn,
//   linaAntiHouse, koveantIntroDone, koveantSupported, koveantJointAgreed,
//   koveantKeyBought.
// Грузится после story_lower.js (обёртки кликов Лины/Алисии/Каспара/Лориана).
// ============================================================================

(function () {

    // === БАЛАНС (плейсхолдеры, правятся здесь) ===
    const GUARDIAN_HP = 2600;
    const GUARDIAN_DMG = 140;
    const AUGUSTA_PRICE = 1500;   // выкуп записки у Августы
    const KOVEANT_FEE = 100;      // символическая плата Ковеанту
    const FEAR_PER_HIT = 18;      // прирост Шкалы страха за удар по Щиту страха
    const LINA_SPELL_PRICES = { inq_brand: 900, inq_litany_def: 700, inq_litany_heal: 700, inq_silence: 900, inq_grove: 800 };

    const NOTE_TEXT = '«Информируем уважаемого графа Ирисмунда: по неотложному делу в Ирисмунд прибыли высший инквизитор Галдик, пять его верных слуг и порядка сорока рядовых инквизиторов. С вашего разрешения мы займём определённое количество домов в районе для знати. Помимо прочего, просим не препятствовать в устранении преступников».';
    const NOTE_SIGNATURE = 'Внизу — размашистая, уверенная подпись графа Ирисмунда. Он знал. Он разрешил.';

    function lkBg(bg) {
        const d = document.getElementById('dialogue-screen');
        if (d && bg !== undefined) d.style.background = bg;
    }
    const LK_BG_NIGHT = "linear-gradient(rgba(4,6,14,0.58), rgba(2,3,8,0.76)), url('img/bg_irismond_library.webp') center/cover";
    // Фон библиотеки (арт img/bg_irismond_library.webp) — и днём, и ночью;
    // ночью сцена чуть темнее.
    const LK_BG_LIBRARY = "linear-gradient(rgba(12,10,18,0.44), rgba(4,3,8,0.64)), url('img/bg_irismond_library.webp') center/cover";

    function lkBegin() {
        const d = document.getElementById('dialogue-screen');
        if (!d) return false;
        // Отменить отложенное закрытие (500 мс): в хабе библиотеки игрок
        // входит и выходит из сцен за пару секунд — без этого новая сцена
        // погаснет вслед за таймером предыдущей.
        if (typeof window.cancelDialogueClose === 'function') window.cancelDialogueClose();
        d.style.display = 'flex';
        d.style.zIndex = '1000';
        setTimeout(() => { d.style.opacity = '1'; }, 50);
        return true;
    }
    function lkNarr(t) {
        const portrait = document.getElementById('dlg-portrait');
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (portrait) portrait.style.opacity = '0';
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = t;
    }
    function lkSay(icon, emoji, color, name, t) {
        window.setDialoguePortrait(icon, emoji, color);
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (speaker) { speaker.innerText = name; speaker.style.color = color; }
        if (text) text.innerText = t;
    }
    function lkBtn(label, fn, color) {
        const options = document.getElementById('dlg-options');
        let b = document.createElement('button');
        b.className = 'dialogue-btn';
        b.innerText = label;
        if (color) b.style.color = color;
        b.onclick = fn;
        options.appendChild(b);
        return b;
    }
    function lkClear() { const o = document.getElementById('dlg-options'); if (o) o.innerHTML = ''; }
    function lkClose() {
        lkBg('');
        window.closeDialogueView(true);
        if (typeof updateMainCards === 'function') updateMainCards();
    }
    function lkSave() { if (typeof saveGame === 'function') saveGame(); }

    function getGold() { return (typeof playerGold !== 'undefined') ? playerGold : (window.playerGold || 0); }
    function addGold(delta) {
        if (typeof playerGold !== 'undefined') playerGold += delta; else window.playerGold = (window.playerGold || 0) + delta;
        if (typeof updateResourceUI === 'function') updateResourceUI();
    }

    // ==========================================================================
    // === 1. СЦЕНА ЛИНЫ: «СВЕЧНЫЕ НОЖИ» + ЗАДАНИЕ ===
    // ==========================================================================

    window.startLinaKnifeScene = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            window.showLinaKnifeStep(1);
        } catch (e) { console.error('startLinaKnifeScene:', e); }
    };

    window.showLinaKnifeStep = function (step) {
        try {
            lkClear();
            if (step === 1) {
                lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', 'Раз уж ты ходишь в город, слушай. У Галдика на побегушках есть «свечные ножи» — его личный отряд. Семеро. Убийцы-инквизиторы, которым он спускает самую грязную работу. По моим данным, он ВНЕДРИЛ их в состав жителей Ирисмунда — как шпионов. Потому мы и не рискуем заходить в город.');
                lkBtn('...', () => window.showLinaKnifeStep(2));
            } else if (step === 2) {
                lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', 'Одно я знаю точно: среди жителей окраин «ножей» нет. А лица их мы помним ещё с тех пор, как сами носили мантии. Поэтому — «мягкое устранение»: вынудить их покинуть Ирисмунд или отступиться от Галдика. Корень зла — не они. Корень зла — Галдик с его сумасшедшими догмами бесконечной веры Гвендине. Ножей он набрал из простых инквизиторов, а не растил их с младенчества как убийц.');
                lkBtn('...', () => window.showLinaKnifeStep(3));
            } else if (step === 3) {
                lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', 'Но сначала — информация. Мне нужно знать: инквизиция в сговоре с графом... или действует без его ведома, пользуясь его болезнью? Разузнай. От этого зависит, куда бить.');
                lkBtn('Берусь.', () => {
                    window.linaKnifeStage = 'active';
                    if (typeof linaKnifeStage !== 'undefined') linaKnifeStage = 'active';
                    lkSave();
                    lkClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Квест принят: «Свечные ножи»</b><br><small>Узнай, в сговоре ли инквизиция с графом. Спроси в Нижнем городе (Лориан), у Алисии — или у Каспара на кухне.</small>`);
                    }
                }, '#00ffcc');
                lkBtn('Не сейчас.', () => { lkClose(); }, '#ff9c6b');
            }
        } catch (e) { console.error('showLinaKnifeStep:', e); }
    };

    // ==========================================================================
    // === 2. РАССЛЕДОВАНИЕ: ЛОРИАН / АЛИСИЯ / КАСПАР (обёртки их кликов) ===
    // ==========================================================================

    window.showLinaKnifeAskLorian = function () {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            window.showLinaKnifeAskLorianStep(1);
        } catch (e) { console.error('showLinaKnifeAskLorian:', e); }
    };

    window.showLinaKnifeAskLorianStep = function (step) {
        try {
            lkClear();
            if (step === 1) {
                lkNarr('Лориан не отрывается от верстака. Перчатка с ядовитой пропиткой замирает в воздухе — он слушает, не поворачивая головы.');
                lkBtn('(Спросить про чудиков в мантиях)', () => window.showLinaKnifeAskLorianStep(2));
                lkBtn('Поговорить о деле', () => {
                    lkBg('');
                    window.closeDialogueView(true);
                    if (typeof window.__linaOrigLorianRef === 'function') window.__linaOrigLorianRef();
                });
            } else if (step === 2) {
                window.linaKnifeAskedLorian = true;
                if (typeof linaKnifeAskedLorian !== 'undefined') linaKnifeAskedLorian = true;
                lkSave();
                let extra = (window.lucianQuestDone === true) ? ' Мне инцидента с несчастным иллюминатосом хватило...' : '';
                lkSay('icons/lorian.png', '', '#00ff88', 'Лориан', 'Да, с месяц тут чудики в мантиях из церкви по улицам разгуливают... Видать, ищут кого-то... Меня только в это дело не впутывай.' + extra);
                lkBtn('...', () => { lkClose(); });
            }
        } catch (e) { console.error('showLinaKnifeAskLorianStep:', e); }
    };

    window.showLinaKnifeAskAlicia = function () {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            window.linaKnifeAskedAlicia = true;
            if (typeof linaKnifeAskedAlicia !== 'undefined') linaKnifeAskedAlicia = true;
            lkSave();
            lkSay('icons/alicia_joy_dress.png', '', '#ffccff', 'Алисия', 'Инквизиция вместо обычной стражи?.. (Пожимает плечами.) Странно, конечно. Но я не распорядительница города. Дождёмся выздоровления отца — и спросим у него прямо, что значит это... замещение.');
            lkBtn('...', () => { lkClose(); });
        } catch (e) { console.error('showLinaKnifeAskAlicia:', e); }
    };

    window.showLinaKnifeAskKaspar = function () {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            window.showLinaKnifeAskKasparStep(1);
        } catch (e) { console.error('showLinaKnifeAskKaspar:', e); }
    };

    window.showLinaKnifeAskKasparStep = function (step) {
        try {
            lkClear();
            if (step === 1) {
                lkSay('icons/cook_kaspar.png', '', '#e8a04a', 'Каспар', 'Святоши? Приперлись, а как же... Месяца полтора назад — до того, как госпожа Алисия вернулась. Графу уже тогда здорово нездоровилось, а они в гости: расписались в книге, мол, прибыли такие-то такие-то личности в Ирисмунд с делами государственной важности.');
                lkBtn('...', () => window.showLinaKnifeAskKasparStep(2));
            } else if (step === 2) {
                lkSay('icons/cook_kaspar.png', '', '#e8a04a', 'Каспар', 'От моей стряпни отказались — нос задрали, скажу тебе честно. А граф их на бал позвал: дочь, говорит, вернётся — устроим приём на весь город. Он ещё не знал, что сам уже сляжет...');
                lkBtn('...', () => window.showLinaKnifeAskKasparStep(3));
            } else if (step === 3) {
                lkSay('icons/cook_kaspar.png', '', '#e8a04a', 'Каспар', 'В тот же вечер графу стало совсем плохо. Позвал меня, сунул записку — а я ведь читать не умею! — и велел: в библиотеку поместья, архивариусу Августе. Я отнёс. Августа её в архив убрала — и канула записка в ту келью, как и всё живое.');
                lkBtn('...', () => {
                    window.linaKnifeLead = true;
                    if (typeof linaKnifeLead !== 'undefined') linaKnifeLead = true;
                    lkSave();
                    lkClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>След найден</b><br><small>Записка о прибытии инквизиторов лежит в архиве библиотеки поместья. Днём можно выкупить её у архивариуса Августы Клементы — или ночью проникнуть внутрь (мастер ключей — Ковеант Брайль, Нижний город).</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                });
            }
        } catch (e) { console.error('showLinaKnifeAskKasparStep:', e); }
    };

    // ==========================================================================
    // === 3. КОВЕАНТ БРАЙЛЬ (Нижний город) ===
    // ==========================================================================

    window.ch3KoveantClick = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!window.koveantIntroDone) { window.showKoveantIntroStep(1); return; }
            if (window.linaKnifeStage === 'active' && window.linaKnifeLead && !window.koveantJointAgreed && !window.koveantKeyBought) { window.showKoveantKeyStep(1); return; }
            window.showKoveantIdleStep(1);
        } catch (e) { console.error('ch3KoveantClick:', e); }
    };

    window.showKoveantIntroStep = function (step) {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            lkClear();
            if (step === 1) {
                lkNarr('В Нижнем городе, в зазоре между домами, ютится лавчонка с вывеской «Ключи. Замки. Прочее». За верстаком — молодой человек с ухмылкой человека, которому власть запретила быть гением на свободе.');
                lkBtn('(Подойти)', () => window.showKoveantIntroStep(2));
            } else if (step === 2) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Ковеант Брайль. Непревзойдённый мастер ключей и прочих заменяющих ключи предметов — так писали в столичных ведомствах, пока вообще писали. Дворянский сын, между прочим! Изгнали из столицы красиво: мы с друзьями решили ограбить королевское казначейство. Один ключ — виртуознейшая подделка, между прочим — и всё бы вышло, кабы не честность одного из нас.');
                lkBtn('...', () => window.showKoveantIntroStep(3));
            } else if (step === 3) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Поселили меня в Богатом районе — на бедность, ха! А скучно мне стало, вот в чём беда. И я попытался вскрыть дверь в архив библиотеки поместья Ирисмундов. Не алчности ради и не злобы — проверял себя! И именно в тот вечер у графа гостил ваш любимый барон. Ярость! Гнев! «Вон из богатого района!» Я и вон — здесь, в нижнем городе. Он куда веселее.');
                lkBtn('(Поддержать: скука — уважительная причина)', () => {
                    window.koveantIntroDone = true; window.koveantSupported = true;
                    if (typeof koveantIntroDone !== 'undefined') koveantIntroDone = true;
                    if (typeof koveantSupported !== 'undefined') koveantSupported = true;
                    lkSave();
                    window.showKoveantIntroStep(4);
                }, '#00ffcc');
                lkBtn('(Осудить: чужой архив — не игрушка)', () => {
                    window.koveantIntroDone = true; window.koveantSupported = false;
                    if (typeof koveantIntroDone !== 'undefined') koveantIntroDone = true;
                    if (typeof koveantSupported !== 'undefined') koveantSupported = false;
                    lkSave();
                    window.showKoveantIntroStep(5);
                }, '#ff9c6b');
            } else if (step === 4) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'О! Ну наконец-то нормальный человек в этом городе. Запомнил, напарник. Запомнил.');
                lkBtn('...', () => { lkClose(); });
            } else if (step === 5) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Все вы тут такие правильные... Ладно-ладно, живите со своей правотой. Ключи, кстати, всё равно лучшие в городе.');
                lkBtn('...', () => { lkClose(); });
            }
        } catch (e) { console.error('showKoveantIntroStep:', e); }
    };

    window.showKoveantKeyStep = function (step) {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            lkClear();
            if (step === 1) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Ключ? Ко входу в архив Ирисмундов?.. Ха-ха! Второй раз — это уже не скука, это судьба.');
                if (window.koveantSupported) {
                    lkBtn('(Предложить вскрывать вместе)', () => window.showKoveantKeyStep(2));
                } else {
                    lkBtn('(Спросить о цене)', () => window.showKoveantKeyStep(3));
                }
                lkBtn('Не сейчас.', () => { lkClose(); }, '#ff9c6b');
            } else if (step === 2) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Вместе?.. Слушай, раз уж ты меня тогда поддержал — давай ВМЕСТЕ. Ночью. Ты — магия и глаза, я — руки. Только предупреждение честное: Августа держит в архиве стража. Дух-хранитель. Так что фонарь с кулаками, напарник.');
                lkBtn('Договорились. Ночью.', () => {
                    window.koveantJointAgreed = true;
                    if (typeof koveantJointAgreed !== 'undefined') koveantJointAgreed = true;
                    lkSave();
                    lkClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>План готов</b><br><small>Придите ночью в библиотеку поместья (карточка в доме Ирисмундов) — Ковеант будет ждать.</small>`);
                    }
                }, '#00ffcc');
            } else if (step === 3) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Работа — сто золотых. И не гримасничай: мне не нужны твои деньги, я очень богат, между прочим. Это символическая плата за работу — так порядок.');
                lkBtn(`Заплатить ${KOVEANT_FEE} золота`, () => {
                    if (getGold() < KOVEANT_FEE) {
                        if (typeof showLootAlert === 'function') showLootAlert(`Не хватает золота: нужно ${KOVEANT_FEE}.`);
                        return;
                    }
                    addGold(-KOVEANT_FEE);
                    window.koveantKeyBought = true;
                    if (typeof koveantKeyBought !== 'undefined') koveantKeyBought = true;
                    lkSave();
                    lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Готово — вот, ключ к двери архива. Откроет с первого оборота. Ночью — и только ночью: днём в поместье все глаза да уши. И возьми таланты посерьёзнее: Августа держит в архиве духа-хранителя.');
                    lkBtn('...', () => {
                        lkClose();
                        if (typeof showLootAlert === 'function') {
                            showLootAlert(`<b>Ключ получен</b><br><small>Ночью проникните в библиотеку поместья (карточка в доме Ирисмундов).</small>`);
                        }
                    });
                }, '#00ffcc');
                lkBtn('Не сейчас.', () => { lkClose(); }, '#ff9c6b');
            }
        } catch (e) { console.error('showKoveantKeyStep:', e); }
    };

    window.showKoveantIdleStep = function (step) {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            lkClear();
            if (step === 1) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', window.koveantJointAgreed ? 'Ночью, напарник. Библиотека поместья. Я уже скучаю по адреналину.' : 'Ключи, замки, «прочее» — заходи, если зазудится. В нижнем городе я — король, а в Богатом районе меня ждёт репутация. Пусть ждёт.');
                lkBtn('...', () => { lkClose(); });
            }
        } catch (e) { console.error('showKoveantIdleStep:', e); }
    };

    // ==========================================================================
    // === 4. БИБЛИОТЕКА ПОМЕСТЬЯ (ОТДЕЛЬНЫЙ ХАБ внутри особняка; день/ночь) ===
    // ==========================================================================

    // Хаб библиотеки (паттерн openManorHub): карточки в ui_cards.js, выход —
    // обратно в хаб особняка. Флаг libraryHubActive — runtime (не сохраняется),
    // как и у остальных хабов главы 3.
    window.openLibraryHub = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.closeDialogueView(true);
            window.libraryHubActive = true;
            // Библиотека — внутри особняка: хаб особняка остаётся «под» ним,
            // чтобы «Выйти» возвращал игрока обратно в особняк, а не на улицу.
            window.manorHubActive = true;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'none';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = 'none';
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
            if (typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
        } catch (e) { console.error('openLibraryHub:', e); }
    };

    window.closeLibraryHub = function () {
        try {
            window.libraryHubActive = false;
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
        } catch (e) { console.error('closeLibraryHub:', e); }
    };

    // «Стеллажи» — вторая карточка хаба: обстановка + подсказка (кто и когда
    // стоит на месте, где страж). Возвращает в хаб.
    window.showLibraryShelvesScene = function (step) {
        try {
            if (!lkBegin()) return;
            lkBg(LK_BG_LIBRARY);
            lkClear();
            if (step === 1) {
                lkNarr('Стеллажи до потолка, пыль на корешках, чужие пометки на полях — кто-то перечитывал эти книги по ночам, забыв задуть свечу.');
                lkBtn('...', () => window.showLibraryShelvesScene(2));
            } else if (step === 2) {
                if (window.ch3TimeOfDay === 'night') {
                    lkNarr('В глубине, за рядами книг, тянет холодом. Кто-то очень серьёзно относится к тому, что здесь хранится — и смотрит.');
                } else {
                    lkNarr('За конторкой пахнет чернилами и сушёными травами. Августа на месте — но архив она открывает только за полторы тысячи золота.');
                }
                lkBtn('Вернуться', () => lkClose());
            }
        } catch (e) { console.error('showLibraryShelvesScene:', e); }
    };

    window.ch3LibraryClick = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (window.linaKnifeStage !== 'active' || !window.linaKnifeLead) {
                if (typeof showLootAlert === 'function') showLootAlert('Библиотека пока ничего не даст: сначала продвиньте расследование Лины.');
                return;
            }
            let isNight = (window.ch3TimeOfDay === 'night');
            if (!isNight) { window.showAugustaScene(1); return; }
            if (!window.koveantJointAgreed && !window.koveantKeyBought) {
                if (!lkBegin()) return;
                lkBg(LK_BG_NIGHT);
                lkClear();
                lkNarr('Дверь архива под двойным замком, а дневная архивариусша Августа по ночам запирает и её. Без мастера ключей тут не справиться — Ковеант Брайль, Нижний город.');
                lkBtn('...', () => { lkClose(); });
                return;
            }
            window.showLibraryInfiltrationStep(1);
        } catch (e) { console.error('ch3LibraryClick:', e); }
    };

    window.showAugustaScene = function (step) {
        try {
            if (!lkBegin()) return;
            lkBg(LK_BG_LIBRARY);
            lkClear();
            if (step === 1) {
                lkNarr('Библиотека поместья: стеллажи до потолка, пыль, пахнущая веками, и женщина за конторкой, которая смотрит на вас, как на пятно на чистой странице.');
                lkBtn('...', () => window.showAugustaScene(2));
            } else if (step === 2) {
                lkSay('icons/augusta.png', '', '#b0a890', 'Августа Клемента', 'Библиотека — для своих. Что нужно? Быстрее: у меня переплёт сохнет.');
                lkBtn('(Спросить о записке инквизиторов)', () => window.showAugustaScene(3));
                lkBtn('Уйти.', () => { lkClose(); }, '#ff9c6b');
            } else if (step === 3) {
                lkSay('icons/augusta.png', '', '#b0a890', 'Августа Клемента', 'Записка? В архиве много чего лежит «по делам государственной важности»... (Смотрит поверх очков.) Тысяча пятьсот золотых — и никак иначе. В жизни не поверю, что тебе нужны имена инквизиторов для научной работы.');
                lkBtn(`Заплатить ${AUGUSTA_PRICE} золота`, () => {
                    if (getGold() < AUGUSTA_PRICE) {
                        if (typeof showLootAlert === 'function') showLootAlert(`Не хватает золота: нужно ${AUGUSTA_PRICE}.`);
                        return;
                    }
                    addGold(-AUGUSTA_PRICE);
                    lkSave();
                    window.showAugustaScene(4);
                }, '#00ffcc');
                lkBtn('Уйти.', () => { lkClose(); }, '#ff9c6b');
            } else if (step === 4) {
                lkSay('icons/augusta.png', '', '#b0a890', 'Августа Клемента', '(Выдёргивает ящик картотеки, безошибочно вынимает свиток и бросает на конторку.) Квитанцию не дам. Проваливай — и не хлопай дверью, у меня чернила.');
                lkBtn('...', () => {
                    lkClose();
                    window.linaKnifeNoteObtained(true);
                });
            }
        } catch (e) { console.error('showAugustaScene:', e); }
    };

    window.showLibraryInfiltrationStep = function (step) {
        try {
            if (!lkBegin()) return;
            lkBg(LK_BG_NIGHT);
            lkClear();
            const joint = !!window.koveantJointAgreed;
            if (step === 1) {
                if (joint) {
                    lkNarr('Ночь. Дом Ирисмундов спит — только в библиотеке дрожит лунный свет на корешках. Ковеант открывает дверь архива двумя скрепками и шёпотом: «Второй раз, между прочим. Мой рекорд — восемь секунд».');
                } else {
                    lkNarr('Ночь. Дом Ирисмундов спит. Ключ Ковеанта поворачивается в замке архива с первого оборота — мастер не обманул.');
                }
                lkBtn('...', () => window.showLibraryInfiltrationStep(2));
            } else if (step === 2) {
                if (joint) {
                    lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'А теперь помоги мне, напарник мой... зажги свою магию и подсвечивай мне, чтобы я не копался в темноте.');
                } else {
                    lkNarr('Приходится поджигать ладонь: магический свет дрожит над картотеками, пока пальцы ищут нужный ящик. Августа подписывала корешки почерком летописца — «Дела государственные». Вот он.');
                }
                lkBtn('...', () => window.showLibraryInfiltrationStep(3));
            } else if (step === 3) {
                if (joint) {
                    lkNarr('У Избавителя от такой наглости глаза на лоб лезут: вечно голодная магия, мана на счету — а тут ей работать фитилем. Ковеант лишь расхохочется — и ровно на его смешке вытаскивает из ящика свиток. Записка найдена!');
                } else {
                    lkNarr('Свиток найден — «Дела государственные. О прибытии». Пальцы уже тянут его наружу...');
                }
                lkBtn('...', () => window.showLibraryInfiltrationStep(4));
            } else if (step === 4) {
                lkNarr('И тут свечи не зажглись — но в глубине архива само собой разгорается холодное сияние. Августа оставила здесь стража.');
                lkBtn('(Сразиться с Духом-хранителем)', () => window.startLibraryGuardianBattle(), '#ff8888');
            }
        } catch (e) { console.error('showLibraryInfiltrationStep:', e); }
    };

    // ==========================================================================
    // === 5. БОЙ: ДУХ-ХРАНИТЕЛЬ БИБЛИОТЕКИ ===
    // ==========================================================================

    window.startLibraryGuardianBattle = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            lkBg('');
            window.closeDialogueView(true);
            setTimeout(() => {
                if (typeof window.startBattle === 'function') window.introThenBattle('spirit','enemy');
                const bs = window.battleState;
                if (!bs) return;
                bs.libraryGuardian = true;
                bs.guardAbsorbActive = false;
                bs.guardAbsorbed = 0;
                bs.guardCounterPending = false;
                bs.guardFearShieldTurns = 0;
                bs.playerFear = 0;
                bs.enemyHp = GUARDIAN_HP;
                bs.enemyMaxHp = GUARDIAN_HP;
                bs.enemyDmg = GUARDIAN_DMG;
                bs.enemyBaseDmg = GUARDIAN_DMG;

                let eName = document.getElementById('battle-enemy-name');
                if (eName) eName.innerText = 'Дух-хранитель библиотеки';
                let iconContainer = document.getElementById('battle-enemy-icon-container');
                if (iconContainer) {
                    iconContainer.innerHTML = `<img src="icons/enemy_usurper_spirit.jpg" class="icon-no-frame" alt="">`;
                    iconContainer.style.border = 'none'; iconContainer.style.background = 'transparent';
                    iconContainer.style.boxShadow = '0 0 18px #9932cc';
                }
                let efContainer = document.getElementById('player-fear-container');
                if (efContainer) {
                    efContainer.style.display = 'block';
                    let fBar = document.getElementById('player-fear-bar');
                    if (fBar) fBar.style.width = '0%';
                }
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`<b>ДУХ-ХРАНИТЕЛЬ БИБЛИОТЕКИ!</b> Щит, как у духов Мидлока: копит ману на взрыв — и не брезгует высасывать вашу. Манаберн в меню талантов не помешает!`, '#cc88ff');
                    window.logBattle(`Осторожно: «Мстительное пожирание» возвращает впитанный урон ЧИСТОЙ контратакой, а «Щит страха» копит ШКАЛУ СТРАХА.`, '#9932cc');
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }, 700);
        } catch (e) { console.error('startLibraryGuardianBattle:', e); }
    };

    // Финал боя (перехват из combat_end.js)
    window.libraryGuardianBattleEnd = function (enemyDown, playerDown) {
        try {
            const bs = window.battleState;
            if (!bs || !bs.libraryGuardian) return;
            bs.active = false;
            bs.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            let efContainer = document.getElementById('player-fear-container');
            if (efContainer) efContainer.style.display = 'none';
            if (playerDown) {
                if (typeof window.logBattle === 'function') window.logBattle(`Дух-хранитель вышвыривает вас из архива!`, '#ff4d4d');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                setTimeout(() => {
                    bs.libraryGuardian = false;
                    if (typeof window.endBattleView === 'function') window.endBattleView();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Архив устоял</b><br><small>Дух-хранитель вышвырнул вас за порог. Ключ никуда не делся — попробуйте снова ночью (карточка «Библиотека поместья» в доме Ирисмундов).</small>`);
                    }
                }, 1200);
                return;
            }
            if (enemyDown) {
                if (typeof window.logBattle === 'function') window.logBattle(`<b>ДУХ-ХРАНИТЕЛЬ РАССЕЯН!</b>`, '#ffd700');
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                setTimeout(() => {
                    bs.libraryGuardian = false;
                    let xp = (typeof window.calculateXpReward === 'function') ? window.calculateXpReward(bs.enemyMaxHp || GUARDIAN_HP) : 100;
                    if (typeof window.gainXp === 'function') window.gainXp(xp);
                    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
                    if (typeof window.endBattleView === 'function') window.endBattleView();
                    window.showLibraryAftermath(!!window.koveantJointAgreed ? 1 : 2, xp);
                }, 1200);
            }
        } catch (e) { console.error('libraryGuardianBattleEnd:', e); }
    };

    // ==========================================================================
    // === 6. ПОСЛЕ БОЯ: ПРОЩАНИЕ КОВЕАНТА + ЗАПИСКА В ИНВЕНТАРЬ ===
    // ==========================================================================

    window.showLibraryAftermath = function (step, xp) {
        try {
            if (!lkBegin()) return;
            lkBg(LK_BG_NIGHT);
            lkClear();
            if (step === 1) {
                lkSay('icons/koveant.png', '', '#e0c878', 'Ковеант', '(Выдыхает и вылезает из-за стеллажей.) Фух. Давненько у меня такого приключения не было. Прощай, напарник: ты лучший фонарь в моей карьере. Заходи в мастерскую — подделаю тебе что-нибудь красивое.');
                lkBtn('...', () => window.showLibraryAftermath(3, xp));
            } else if (step === 2) {
                lkNarr('Дух рассеивается, оставляя на картотеке запах остывшего воска. Свиток — ваш.');
                lkBtn('...', () => window.showLibraryAftermath(3, xp));
            } else if (step === 3) {
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Записка архивариуса</b><br><small>${xp ? 'Опыт: +' + xp + '. ' : ''}Записка о прибытии инквизиторов — в инвентаре. Можно прочитать самому... или отнести Лине.</small>`);
                }
                window.linaKnifeNoteObtained(true);
            }
        } catch (e) { console.error('showLibraryAftermath:', e); }
    };

    // Записка добыта (offerRead=true — предложить прочитать сразу)
    window.linaKnifeNoteObtained = function (offerRead) {
        try {
            window.linaKnifeStage = 'note';
            if (typeof linaKnifeStage !== 'undefined') linaKnifeStage = 'note';
            let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            pInv.consumables = pInv.consumables || {};
            pInv.consumables['lina_note'] = (pInv.consumables['lina_note'] || 0) + 1;
            lkSave();
            // Записка добыта — визит в библиотеку окончен: хаб закрываем,
            // иначе игрок остался бы в хабе с мёртвой карточкой «Архив».
            window.libraryHubActive = false;
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof renderInventory === 'function') renderInventory();
            if (offerRead) {
                window.showLinaNoteReading('question', 'close');
            }
        } catch (e) { console.error('linaKnifeNoteObtained:', e); }
    };

    // ==========================================================================
    // === 7. ЧТЕНИЕ ЗАПИСКИ (монолог: оторвать подпись или нет) ===
    // returnTo: 'close' — после чтения закрыть; 'handin' — вернуться к сдаче.
    // ==========================================================================

    window.showLinaNoteReading = function (nextMode, returnTo) {
        try {
            if (!lkBegin()) return;
            lkClear();
            if (nextMode === 'question') {
                lkBg("rgba(0, 0, 0, 0.85)");
                lkNarr('Вы разворачиваете записку. Почерк канцеляриста, сургучная печать по краю — и знакомые слова.');
                lkBtn('...', () => window.showLinaNoteReading('text', returnTo));
                return;
            }
            if (nextMode === 'text') {
                lkNarr(NOTE_TEXT);
                lkBtn('...', () => window.showLinaNoteReading('sign', returnTo));
                return;
            }
            if (nextMode === 'sign') {
                lkNarr(NOTE_SIGNATURE);
                window.linaNoteRead = true;
                if (typeof linaNoteRead !== 'undefined') linaNoteRead = true;
                lkSave();
                lkBtn('(Оторвать часть с подписью)', () => {
                    window.linaSignatureTorn = true;
                    if (typeof linaSignatureTorn !== 'undefined') linaSignatureTorn = true;
                    lkSave();
                    window.showLinaNoteReading('torn', returnTo);
                }, '#00ffcc');
                lkBtn('(Оставить как есть)', () => {
                    window.showLinaNoteReading('intact', returnTo);
                }, '#ff9c6b');
                return;
            }
            if (nextMode === 'torn') {
                lkNarr('Пальцы рвут нижнюю полосу пергамента — размашистая подпись графа оседает на пол, как бумажный снег. Теперь записка говорит: инквизиция пришла сама. Кто это проверит?');
                lkBtn('...', () => {
                    if (returnTo === 'handin') window.showLinaHandinScene();
                    else lkClose();
                });
                return;
            }
            if (nextMode === 'intact') {
                lkNarr('Вы складываете записку — подпись на месте. Пусть та, кому она предназначена, видит всё сама. Или не видит. Ваш ход.');
                lkBtn('...', () => {
                    if (returnTo === 'handin') window.showLinaHandinScene();
                    else lkClose();
                });
                return;
            }
        } catch (e) { console.error('showLinaNoteReading:', e); }
    };

    // ==========================================================================
    // === 8. СДАЧА ЛИНЕ (два исхода) ===
    // ==========================================================================

    window.showLinaHandinScene = function () {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            lkClear();
            lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', 'Ну? Что ты раскопал про графа и его гостей?');
            if (!window.linaNoteRead) {
                lkBtn('(Развернуть записку перед отдачей)', () => window.showLinaNoteReading('question', 'handin'), '#00ffcc');
                lkBtn('(Отдать не читая)', () => window.showLinaHandinResolve());
            } else {
                lkBtn('(Отдать записку)', () => window.showLinaHandinResolve());
            }
        } catch (e) { console.error('showLinaHandinScene:', e); }
    };

    // Шаг 1: реплика Лины по итогу подписи
    window.showLinaHandinResolve = function () {
        try {
            lkClear();
            // Записка уходит Лине (из инвентаря)
            let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            if (pInv.consumables && (pInv.consumables['lina_note'] || 0) > 0) pInv.consumables['lina_note']--;
            lkSave();

            if (window.linaSignatureTorn === true) {
                lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Лина читает и хмурится.) Без подписи графа... Значит, церковные крысы сами себя поселили — дом ни при чём. Хорошо. Значит, «ножей» можно дожимать поодиночке, не оглядываясь на хозяев. Спасибо, друг Алисии. Ты только что сделал их уязвимыми.');
            } else {
                window.linaAntiHouse = true;
                if (typeof linaAntiHouse !== 'undefined') linaAntiHouse = true;
                lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Лина пробегает глазами строки — и её лицо каменеет.) «С вашего разрешения»... Он ЗНАЛ. Впустил. Позволил им сесть в городе — как пиявки на больного. (Сминает записку.) Я слышала, у него ещё девчонка есть. Наверное, такая же сволочь.');
            }
            lkBtn('...', () => window.showLinaHandinStep2());
        } catch (e) { console.error('showLinaHandinResolve:', e); }
    };

    // Шаг 2: финал + награда (магазин открыт)
    window.showLinaHandinStep2 = function () {
        try {
            lkClear();
            window.linaKnifeStage = 'done';
            if (typeof linaKnifeStage !== 'undefined') linaKnifeStage = 'done';
            lkSave();
            lkNarr('Лина отворачивается к очагу, потом бросает через плечо: «С меня — плата. Моя магия теперь и твоя. За деньги, разумеется: я выживаю».');
            lkBtn('...', () => {
                lkClose();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Квест выполнен: «Свечные ножи»</b><br><small>Лина открыла торговлю: заклинания инквизиции со службы — за золото (диалог с Линой).</small>`);
                }
                if (typeof updateMainCards === 'function') updateMainCards();
            });
        } catch (e) { console.error('showLinaHandinStep2:', e); }
    };

    // ==========================================================================
    // === 9. МАГАЗИН ЛИНЫ: заклинания инквизиции (tier-1 InqSpellsDB) ===
    // ==========================================================================

    window.showLinaSpellShop = function () {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            lkClear();
            lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', 'Заклинания инквизиции — со службы. Не благословения: грязные, злые и честные. Свет Гвендины нам больше не снится — а зубы мы о него до сих пор точим. Что брать?');
            const db = (window.InqSpellsDB) || {};
            const learned = (window.learnedInqSpells && Array.isArray(window.learnedInqSpells)) ? window.learnedInqSpells : [];
            let anyLeft = false;
            Object.keys(LINA_SPELL_PRICES).forEach(id => {
                const def = db[id];
                if (!def) return;
                if (learned.includes(id)) return;
                anyLeft = true;
                const price = LINA_SPELL_PRICES[id];
                const b = lkBtn(`${def.name} — ${price} з.`, () => {
                    if (getGold() < price) {
                        if (typeof showLootAlert === 'function') showLootAlert(`Не хватает золота: нужно ${price}.`);
                        return;
                    }
                    addGold(-price);
                    window.learnedInqSpells = (window.learnedInqSpells && Array.isArray(window.learnedInqSpells)) ? window.learnedInqSpells : [];
                    window.learnedInqSpells.push(id);
                    if (typeof learnedInqSpells !== 'undefined') learnedInqSpells = window.learnedInqSpells;
                    lkSave();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Изучено: ${def.name}</b><br><small>${def.desc}<br>Заклинание доступно в меню «Магия».</small>`);
                    }
                    window.showLinaSpellShop();
                });
                b.title = def.desc || '';
            });
            if (!anyLeft) {
                lkNarr('Лина разводит руками: «Всё. Мой арсенал теперь твой. Довольствуйся».');
            }
            lkBtn('Хватит на сегодня.', () => { lkClose(); }, '#ff9c6b');
        } catch (e) { console.error('showLinaSpellShop:', e); }
    };

    // ==========================================================================
    // === 10. ОБЁРТКИ КЛИКОВ (Лина / Алисия / Каспар / Лориан) ===
    // Этот файл грузится ПОСЛЕ story_manor.js / story_lower.js / story_sect.js,
    // так что клики уже определены. castSpell (combat_calc.js) грузится ПОЗЖЕ —
    // его обёртка вешается по DOMContentLoaded.
    // ==========================================================================

    if (typeof window.ch3SectantClick === 'function') {
        const __origSectant = window.ch3SectantClick;
        window.__linaOrigSectantRef = __origSectant;
        window.ch3SectantClick = function (idx) {
            // 07.12: днём сектанты спят — не перехватываем клик у базового гейта.
            if (typeof window.ch3IsOutskirtsAwake === 'function' && !window.ch3IsOutskirtsAwake()) return __origSectant.apply(this, arguments);
            try {
                if (idx === 30 && !(typeof battleState !== 'undefined' && battleState && battleState.active)) {
                    if (window.linaKnifeStage === '') { window.startLinaKnifeScene(); return; }
                    if (window.linaKnifeStage === 'note') { window.showLinaHandinScene(); return; }
                    if (window.linaKnifeStage === 'done') { window.showLinaDoneScene(); return; }
                }
            } catch (e) { console.error('ch3SectantClick[lina]:', e); }
            return __origSectant.apply(this, arguments);
        };
    }

    window.showLinaDoneScene = function () {
        try {
            if (!lkBegin()) return;
            lkBg("rgba(0, 0, 0, 0.85)");
            lkClear();
            lkSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', window.linaAntiHouse
                ? 'Не засиживайся. Я думаю. И чем меньше лишних глаз смотрит на нашу кухню — тем дольше я думаю.'
                : 'Ножи ещё в городе, но теперь мы знаем их цену. Что-нибудь ещё? Заклинания — за золото, как договаривались.');
            lkBtn('Торговать заклинаниями', () => window.showLinaSpellShop(), '#00ffcc');
            lkBtn('Поговорить', () => {
                lkClose();
                if (typeof window.__linaOrigSectantRef === 'function') window.__linaOrigSectantRef(30);
            }, '#cccccc');
        } catch (e) { console.error('showLinaDoneScene:', e); }
    };

    if (typeof window.ch3AliciaClick === 'function') {
        const __origAlicia = window.ch3AliciaClick;
        window.ch3AliciaClick = function () {
            try {
                if (window.linaKnifeStage === 'active' && !window.linaKnifeAskedAlicia &&
                    !window.drunkInsultDone && !window.aliciaHeadache) {
                    window.showLinaKnifeAskAlicia();
                    return;
                }
            } catch (e) { console.error('ch3AliciaClick[lina]:', e); }
            return __origAlicia.apply(this, arguments);
        };
    }

    if (typeof window.ch3CookClick === 'function') {
        const __origCook = window.ch3CookClick;
        window.ch3CookClick = function () {
            try {
                if (window.linaKnifeStage === 'active' && !window.linaKnifeLead && window.kitchenAccess) {
                    window.showLinaKnifeAskKaspar();
                    return;
                }
            } catch (e) { console.error('ch3CookClick[lina]:', e); }
            return __origCook.apply(this, arguments);
        };
    }

    if (typeof window.ch3LorianClick === 'function') {
        const __origLorian = window.ch3LorianClick;
        window.__linaOrigLorianRef = __origLorian;
        window.ch3LorianClick = function () {
            try {
                if (window.linaKnifeStage === 'active' && !window.linaKnifeAskedLorian) {
                    window.showLinaKnifeAskLorian();
                    return;
                }
            } catch (e) { console.error('ch3LorianClick[lina]:', e); }
            return __origLorian.apply(this, arguments);
        };
    }

    // Обёртка castSpell (после загрузки combat_calc.js) — пожирание и щит страха
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { window.initLinaSpellHook(); });
    } else {
        window.initLinaSpellHook();
    }

    window.initLinaSpellHook = function () {
        try {
            if (window.__linaSpellHookBound || typeof window.castSpell !== 'function') return;
            window.__linaSpellHookBound = true;
            const origCast = window.castSpell;
            window.castSpell = function (spellId) {
                const bs = window.battleState;
                const isGuard = !!(bs && bs.libraryGuardian && bs.active && !bs.ended);
                const hpBefore = isGuard ? Number(bs.enemyHp) : 0;
                const res = origCast.apply(this, arguments);
                try {
                    if (isGuard && !bs.ended) {
                        const dealt = Math.max(0, hpBefore - Number(bs.enemyHp));
                        if (dealt > 0 && spellId !== 'dev_kill') {
                            if (bs.guardAbsorbActive) {
                                let siphon = Math.max(1, Math.floor(dealt * 0.5));
                                bs.enemyHp = Math.min(Number(bs.enemyMaxHp) || GUARDIAN_HP, Number(bs.enemyHp) + siphon);
                                bs.guardAbsorbed = (Number(bs.guardAbsorbed) || 0) + siphon;
                                if (typeof window.logBattle === 'function') window.logBattle(`Дух впитывает <b>${siphon}</b> урона (запас: ${bs.guardAbsorbed}).`, '#cc88ff');
                            }
                            if ((bs.guardFearShieldTurns || 0) > 0) {
                                let block = Math.max(1, Math.floor(dealt * 0.5));
                                bs.enemyHp = Math.min(Number(bs.enemyMaxHp) || GUARDIAN_HP, Number(bs.enemyHp) + block);
                                bs.playerFear = Math.min(100, (Number(bs.playerFear) || 0) + FEAR_PER_HIT);
                                if (typeof window.logBattle === 'function') window.logBattle(`Щит страха гасит <b>${block}</b> урона — и шепчет на ухо. Страх: <b style="color:#ff66cc;">${Math.floor(bs.playerFear)}%</b>`, '#ff66cc');
                                if (bs.playerFear >= 100) {
                                    bs.playerHp = 0;
                                    if (typeof window.logBattle === 'function') window.logBattle(`ВАШ РАЗУМ НЕ ВЫДЕРЖАЛ СТРАХА! Архив поглотил ещё одного гостя...`, '#ff0000');
                                    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                                    return res;
                                }
                            }
                            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                        }
                    }
                } catch (eHook) { console.error('linaSpellHook:', eHook); }
                return res;
            };
        } catch (e) { console.error('initLinaSpellHook:', e); }
    };

})();
