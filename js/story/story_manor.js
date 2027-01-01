// ============================================================================
// ОСОБНЯК ГРАФА: НЯНЯ И ЗАПРЕТНОЕ ЛЕКАРСТВО (пролог главы 3, богатый район).
// Канон 2026-09-27: Элеонора — бывшая няня Алисии (имя черновое, из вариантов
// «Элеонора / Марта»). Тёплый приём, тревога: старый граф болен, и церковные
// молитвы инквизиции его хворь не берут. Квест «Запретное лекарство»: тайно
// найти за стенами старого алхимика и принести бальзам из теневых эссенций.
// Стойка с оружием в кабинете — короткий диалог, открывающий каталог
// зачарованных посохов (первое зачарование: «Посох ученика», +5% к силе
// заклинаний). ВРЕМЕННО СКРЫТА из хаба (2026-09-28, откроется позже по
// сюжету): карточка убрана из ui_core.js, приметка в реплике Алисии убрана,
// сам код стойки ниже сохранён для включения. Награды за стойку/квесты — по мере сюжета.
// Структура: карточка «Особняк графа» (irismond-хаб) → startManorMeeting
// (интро с няней, один раз — manorIntroDone) → openManorHub (изолированный
// хаб: Няня / тайная калитка / Выйти). Диалоги повторяемые.
// Флаги: manorIntroDone, nannyQuestActive, nannyBalmKnown,
// nannyQuestMedicineDelivered, staffEnchantUnlocked, staffEnchant.
// Ассет-хуки: icons/nanny_eleonora.png (фолбэк ), icons/staff_stand.webp (фолбэк →).
// Файл грузится после story_alchemy.js; использует ch3SetBg из story_chapter3.js.
// ============================================================================

window.startManorMeeting = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        // АКТ 2, НОЧЬ ПОСЛЕ БАЛА: дом закрыт (story_act2.js).
        if (window.act2NightLock && typeof window.startAct2HouseClosed === 'function') { window.startAct2HouseClosed(); return; }
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.house);
        window.showManorStep(1);
    } catch (e) { console.error('startManorMeeting:', e); }
};

window.showManorStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const manorPortrait = document.getElementById('dlg-portrait');
    if (manorPortrait) manorPortrait.style.opacity = '0';

    if (step === 1) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Особняк встречает вас теплом камина и запахом воска. На лестнице — женщина с седой прядью и строгой осанкой. Она узнаёт вас мгновенно — и на мгновение забывает выдержку: губы дрожат, руки сами тянутся к Алисии.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showManorStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }
        if (text) text.innerText = 'Алисия, дитя моё... Живая. Целая. (Обнимает её крепко и долго.) А вы — тот самый друг, что спас нашу девочку в Мидлоке? Алисия писала о вас, а я и половины не верила. Но вы здесь, и это лучшая весть для этого дома за многие месяцы.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showManorStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }
        if (text) text.innerText = 'Только... хозяина дома нет. Граф болен. Уже месяц он не встаёт, и день за днём гаснет. Инквизиция молится у его ложа каждое утро — их лучшие молитвы, их святые отцы. И толку ноль. Хворь не отступает ни на волос. Слова — да. Силы — нет.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showManorStep(4); options.appendChild(btn);
    } else if (step === 4) {
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }
        if (text) text.innerText = 'Я выхаживала этот дом тридцать лет и знаю: там, где молитва бессильна, помогает то, о чём молчат. За стенами живёт старый алхимик — изгнанный, еретик, чудак... называйте как хотите. Говорят, его варево поднимает людей, которых уже отпели. Прошу вас: найдите его. Тайно. Если служители света узнают, что этот дом водится с еретиком — беды не миновать.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Взяться за поиск запретного лекарства)';
        btn.onclick = () => window.showManorStep(5); options.appendChild(btn);
    } else if (step === 5) {
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }
        if (text) text.innerText = 'Слава небесам. Возьмите варево по рецепту старика: основа — обычное зелье здоровья, да тёмная, теневая эссенция из Алчного провала. А в саду для вас оставлена тайная калитка — она выводит прямиком к его хижине, мимо всей стражи.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showManorStep(6); options.appendChild(btn);
    } else if (step === 6) {
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Спасибо вам, мой друг. Пока вы здесь, в этом доме хоть на каплю меньше страха. Хозяйничайте — для нас вы не гость.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.finishManorIntro(); options.appendChild(btn);
    }
    } catch (eManor) {
        console.error('showManorStep:', eManor);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// Интро сыграно: manorIntroDone, квест выдан, открываем хаб особняка.
window.finishManorIntro = function() {
    try {
        window.manorIntroDone = true;
        if (typeof manorIntroDone !== 'undefined') manorIntroDone = true;
        window.nannyQuestActive = true;
        if (typeof nannyQuestActive !== 'undefined') nannyQuestActive = true;
        // Квест «Тень над графом»: стадия 1 — бальзам (существующий квест
        // «Запретное лекарство» и есть первая стадия цепочки снадобья).
        window.countCureStage = 'balm';
        if (typeof countCureStage !== 'undefined') countCureStage = 'balm';
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        window.openManorHub();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>НОВЫЙ КВЕСТ: «Запретное лекарство»</b><br><br>Найдите старого алхимика за стенами и принесите Элеоноре бальзам из теневых эссенций. Тайная калитка в саду ведёт к его хижине.`);
        }
    } catch (e) { console.error('finishManorIntro:', e); }
};

// === ХАБ ОСОБНЯКА (изолированный, как хаб изгоев и меню алхимии) ===

window.openManorHub = function() {
    try {
        // АКТ 2, НОЧЬ ПОСЛЕ БАЛА: дом закрыт (story_act2.js).
        if (window.act2NightLock && typeof window.startAct2HouseClosed === 'function') { window.startAct2HouseClosed(); return; }
        window.closeDialogueView(true);
        window.manorHubActive = true;
        window.alchemyHubActive = false;
        window.sectHubActive = false;
        // БАГ (аудит 20.10): ballHubActive не сбрасывался (openBallHub сбрасывает
        // manor/alchemy/sect, а openManorHub — нет). После бала вход в особняк
        // оставлял ballHubActive=true → ветка хаба бала становилась недостижимой
        // навсегда, а гвард «Амулета возврата» (ui_cards.js) прятал карточку.
        window.ballHubActive = false;
        window.dumpHubActive = false;
        window.hutHubActive = false;
        window.libraryHubActive = false;
        let nav = document.querySelector('.bottom-nav');
        if (nav) nav.style.display = 'none';
        let menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = 'none';
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('openManorHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
};

window.closeManorHub = function() {
    try {
        window.manorHubActive = false;
        window.libraryHubActive = false;
        let nav = document.querySelector('.bottom-nav');
        if (nav) nav.style.display = 'flex';
        let menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = '';
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('closeManorHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
};

// Повторный разговор с няней в хабе: статус квеста / сдача бальзама.
window.startNannyTalk = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.house);
        window.showNannyStep(1);
    } catch (e) { console.error('startNannyTalk:', e); }
};

window.showNannyStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const nannyPortrait = document.getElementById('dlg-portrait');
    if (nannyPortrait) nannyPortrait.style.opacity = '0';

    let pInvNanny = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
    pInvNanny.consumables = pInvNanny.consumables || {};
    let hasBalm = (pInvNanny.consumables['nanny_balm'] || 0) > 0;
    let hasCure = (pInvNanny.consumables['count_cure'] || 0) > 0;
    let hasPhial = (pInvNanny.consumables['count_breath_phial'] || 0) > 0;
    let ccStage = window.countCureStage || '';

    if (step === 1) {
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }

        if (!window.nannyQuestMedicineDelivered) {
            // Квест «Запретное лекарство» (стадия 1 цепочки снадобья).
            if (hasBalm) {
                if (text) text.innerText = 'Вы принесли?! Дитя моё, дайте сюда... (Разворачивает свёрток и на мгновение замирает — запах бальзама уже другой, не такой, как у городских снадобий.) Это оно. Настоящее.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = 'Отдать бальзам';
                btn.onclick = () => window.deliverNannyBalm(); options.appendChild(btn);

                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            } else {
                if (text) text.innerText = 'Старик за стенами — единственная надежда графа. Его варево, его эссенции... Инквизиция молится, а ему — молча варить. Только помните: тайно. Если служители узнают, что этот дом водится с изгнанником, нам всем конец.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
                btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
            }
        } else if (!window.countRisen && hasCure && ccStage === 'cureBrewed') {
            // ФИНАЛ квеста «Тень над графом»: снадобье сварено и при вас.
            if (text) text.innerText = 'Это... (Принимает флакон так, будто в нём вся её оставшаяся вера.) Старик и его ученик потрудились? Тогда не теряйте ни минуты — я несу его наверх. Идёмте, друг Алисии. Посмотрите на это своими глазами.';

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
            btn.innerText = '(Идти к ложу графа)';
            btn.onclick = () => window.showNannyStep(20); options.appendChild(btn);

            let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
            btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
        } else if (ccStage === 'diagnosis') {
            // Стадия 2: разгадать хворь. Флакон с образцом дыхания — у няни.
            if (text) text.innerText = 'Что говорит старик за стеной? (Наклоняется ближе.) ...Сумрачная Чахотка, повторяете? Так я и знала, что это не молитвы, не свет. (Вытирает руки о передник.) Возьмите, что просили: вот так я собираю то, чем он дышит у изголовья. Отнесите старому колдуну — пусть скажет точно, умирать нам хозяину или ждать.';

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
            btn.innerText = '(Принять флакон графского дыхания)';
            btn.onclick = () => window.giveCountBreathPhial(); options.appendChild(btn);

            let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
            btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
        } else {
            // Поздние стадии цепочки: обычные реплики + перевыдача флакона.
            let stageLine = window.countRisen
                ? 'Граф ходит по покоям — впервые за месяц слышно его шаги. Спасибо вам, мой друг. Этот дом ваш навсегда.'
                : (ccStage === 'lowerOpen'
                    ? 'Флакон при вас? Тогда к старику... и к его ученику, если старик скажет. Только скорее.'
                    : (ccStage === 'lorianMet' || ccStage === 'phial'
                        ? 'Лориан? Ученик старика? Гордый мальчик, но голова светлая — если кто и разберёт хворь, то он. Только податливым его не назовёшь.'
                        : (ccStage === 'lorianAgreed' || ccStage === 'duskcap'
                            ? 'Столько забот из-за нашего старика... Графу лучше от вашего бальзама, я это вижу. Не остановитесь на полдороге, прошу.'
                            : 'Хозяин всё там же, наверху. Инквизиция — у его постели. Мы — вокруг. Как-нибудь перебьёмся.')));
            if (text) text.innerText = stageLine;

            // Анти-софтлок: флакон графского дыхания потерян/выпит — перевыдача.
            if (!window.countRisen && !hasPhial &&
                (ccStage === 'lowerOpen' || ccStage === 'lorianMet' || ccStage === 'phial')) {
                let btnR = document.createElement('button'); btnR.className = 'dialogue-btn'; btnR.style.color = '#00ffcc';
                btnR.innerText = '(Флакон с образцом дыхания потерялся — взять заново, даром)';
                btnR.onclick = () => window.giveCountBreathPhial(); options.appendChild(btnR);
            }

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
            btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
        }
    } else if (step === 2) {
        // Сдача бальзама: благодарность и крупица правды о болезни графа.
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }
        if (text) text.innerHTML = 'Спасибо, друг Алисии. Спасите ему жизнь — и этот дом ваш навсегда. (Понижает голос.) И вот что странно: хворь графа... она не похожа на хворь. Будто <b>свет день за днём забирает его силы</b>. Чем громче молятся служители — тем хуже ему. Я никому этого не говорила.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showNannyStep(3);
        options.appendChild(btn);
    } else if (step === 3) {
        // После бальзама граф «ожил» (ложный подъём Чахотки — см. диагноз Лориана)
        // — дом назначил бал-маскарад (ballDay). Тон согласован с пьяной веткой
        // («Отец вчера впервые за месяц поднялся с кровати», showDrunkStep 2):
        // подъём был, но ненадолго — о нём и говорит Элеонора.
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }
        if (text) text.innerText = 'И ещё весть, не знаю, радостная ли. После бальзама хозяин впервые за месяц сам поднялся с кровати — на целый день! Алисия на радостях велела готовить бал-маскарад: весь город съедется, и... служители света тоже. (Хмурится.) Только я-то знаю: вчера он опять не встал. Подъём — и снова провал. Найди ты причину хвори, друг наш. Пока молитвы правят бал у его постели — мне неспокойно.';
        // ballDay уже выставлен в deliverNannyBalm (страховка на случай старых сейвов).
        if (!window.ballDay && typeof window.ch3DayCount === 'number') {
            window.ballDay = window.ch3DayCount + 12;
            if (typeof ballDay !== 'undefined') ballDay = window.ballDay;
        }
        if (typeof saveGame === 'function') saveGame();

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
        btn.onclick = () => { window.closeDialogueView(true); if (typeof updateMainCards === 'function') updateMainCards(); };
        options.appendChild(btn);
    } else if (step === 20) {
        // Приём снадобья: у ложа графа (финал квеста «Тень над графом»).
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Комната графа душна от свечей и молитвенных лент. Элеонора осушает флакон в серебряную чашу и подносит её к серым губам хозяина. Минута. Другая. Служители у стены перешёптываются — и осекаются: грудь старика поднимается, ровно и глубоко, как у живого.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showNannyStep(21); options.appendChild(btn);
    } else if (step === 21) {
        window.setDialoguePortrait('icons/nanny_eleonora.png', '', '#e8c07a');
        if (speaker) { speaker.innerText = 'Элеонора'; speaker.style.color = '#e8c07a'; }
        if (text) text.innerText = window.ballAct1Done
            ? 'Ты видишь? Он встаёт. Сам, без кресла... (Плачет и смеётся разом.) Пусть бал прошёл без него — зато теперь он встанет на собственных ногах, когда город в следующий раз соберётся в этом доме. Спасибо тебе, друг наш. Никто из служителей не сделал для него и сотой доли.'
            : 'Ты видишь? Он встаёт. Сам, без кресла, без рук поддерживающих... (Плачет и смеётся разом.) Бал-маскарад теперь будет настоящим — хозяин примет гостей на собственных ногах. Спасибо тебе, друг наш. Никто из служителей не сделал для него и сотой доли.';
        let daysLeft = (window.ballDay && typeof window.ch3DayCount === 'number') ? Math.max(0, window.ballDay - window.ch3DayCount) : 0;
        if (!window.ballAct1Done && window.ballDay) {
            if (text) text.innerText += (daysLeft > 0 ? ' Бал — через ' + daysLeft + ' дн. Готовьтесь: половина города захочет посмотреть на спасителя.' : ' Бал — нынче же. Готовьтесь: половина города захочет посмотреть на спасителя.');
        }

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Принять благодарность)';
        btn.onclick = () => window.finishCountCure(); options.appendChild(btn);
    }
    } catch (eNanny) {
        console.error('showNannyStep:', eNanny);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// Сдача бальзама: предмет расходуется, флаг ставится, показывается шаг благодарности.
window.deliverNannyBalm = function() {
    try {
        let pInvDel = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        if (pInvDel.consumables['nanny_balm'] > 0) pInvDel.consumables['nanny_balm']--;
        window.nannyQuestMedicineDelivered = true;
        if (typeof nannyQuestMedicineDelivered !== 'undefined') nannyQuestMedicineDelivered = true;
        // Квест «Тень над графом»: стадия 2 — разгадать хворь (Элеонора просит).
        window.countCureStage = 'diagnosis';
        if (typeof countCureStage !== 'undefined') countCureStage = 'diagnosis';
        // МЯГКИЙ ДЕДЛАЙН БАЛА: после бальзама граф впервые «ожил» (ложный подъём
        // Чахотки) — дом на радостях назначил бал-маскарад. ballDay = сегодня + 12:
        // если к этому дню граф не встанет, бал пройдёт без выздоровления
        // (ухудшенный вариант, см. ch3AdvanceTime в story_time.js).
        if (!window.ballDay && typeof window.ch3DayCount === 'number') {
            window.ballDay = window.ch3DayCount + 12;
            if (typeof ballDay !== 'undefined') ballDay = window.ballDay;
        }
        // Страховочное объявление: даже если граф не встанет, дом объявит
        // бал за 3 дня до назначенной даты. Иначе ветка «бал без
        // выздоровления» недостижима (объявление ждало countRisen).
        if (!window.ballAnnounceDay && window.ballDay) {
            window.ballAnnounceDay = Math.max((window.ch3DayCount || 1) + 1, window.ballDay - 3);
            if (typeof ballAnnounceDay !== 'undefined') ballAnnounceDay = window.ballAnnounceDay;
        }
        if (typeof saveGame === 'function') saveGame();
        if (typeof updateMainCards === 'function') updateMainCards();
        window.showNannyStep(2);
    } catch (e) { console.error('deliverNannyBalm:', e); }
};

// Флакон графского дыхания: выдача у ложа графа (стадия 'diagnosis' →
// 'lowerOpen'). Перевыдача даром, если предмет потерян (анти-софтлок).
window.giveCountBreathPhial = function() {
    try {
        let pInvPh = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvPh.consumables = pInvPh.consumables || {};
        pInvPh.consumables['count_breath_phial'] = (pInvPh.consumables['count_breath_phial'] || 0) + 1;
        // Чеклист 2.2 (16.10): перевыдача НЕ откатывает прогресс цепочки.
        // 'lowerOpen' ставится только если цепочка ещё не начиналась (старый
        // сейв без флакона); на lorianMet/phial стадия остаётся прежней — раньше
        // безусловный сброс в 'lowerOpen' закручивал петлю без выхода.
        let stPh = window.countCureStage || '';
        if (stPh === '' || stPh === 'balm' || stPh === 'diagnosis') {
            window.countCureStage = 'lowerOpen';
            if (typeof countCureStage !== 'undefined') countCureStage = 'lowerOpen';
        }
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Флакон графского дыхания</b> ×1<br><small>Воздух, собранный у самого ложа графа. Старый алхимик ждал именно его — а дальше отправит к своему ученику в Нижний Ирисмунд.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('giveCountBreathPhial:', e); }
};

// ФИНАЛ квеста «Тень над графом»: граф встаёт (countRisen). Если бал уже
// прошёл без выздоровления (мягкий дедлайн, ballHeld) — сцена и тост идут
// «ухудшенным» вкусом, но граф всё равно встаёт.
window.finishCountCure = function() {
    try {
        let pInvFin = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvFin.consumables = pInvFin.consumables || {};
        if ((pInvFin.consumables['count_cure'] || 0) > 0) pInvFin.consumables['count_cure']--;
        window.countRisen = true;
        if (typeof countRisen !== 'undefined') countRisen = true;
        // Страховка: если бал по какой-то причине ещё не назначен — назначить (через 6 дней).
        if (!window.ballDay && typeof window.ch3DayCount === 'number') {
            window.ballDay = window.ch3DayCount + 6;
            if (typeof ballDay !== 'undefined') ballDay = window.ballDay;
        }
        // === ПОДВОДКА К БАЛУ (01.10; правка 06.10): подводка работает и после
        // мягкого дедлайна — бал ПЕРЕНОСЯТ, а не отменяют (иначе акт 2 в тупике). ===
        if (!window.ballAct1Done) {
            window.ballAnnounceDay = (typeof window.ch3DayCount === 'number' ? window.ch3DayCount : 1) + 1;
            if (typeof ballAnnounceDay !== 'undefined') ballAnnounceDay = window.ballAnnounceDay;
        }
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        let daysLeft = (window.ballDay && typeof window.ch3DayCount === 'number') ? Math.max(0, window.ballDay - window.ch3DayCount) : 0;
        if (typeof showLootAlert === 'function') {
            showLootAlert(window.ballAct1Done
                ? `<b>КВЕСТ ВЫПОЛНЕН: «Тень над графом»</b><br><br>Граф Ирисмунд встал — с опозданием, но встал. Дом Ирисмундов уже отгремел бал без него.<br><small>Срок вы пропустили — квест остаётся помеченным провалом. Но граф жив.</small>`
                : `<b>КВЕСТ ВЫПОЛНЕН: «Тень над графом»</b><br><br>Граф Ирисмунд встал с ложа — впервые за месяц. Диагноз Лориана подтвердился: виноватых не было, была болезнь.<br><br><b>Бал-маскарад объявлен</b>${daysLeft > 0 ? ' — через ' + daysLeft + ' дн.' : '!'}<br><small>Дом Ирисмундов готовится к приёму. Инквизиция тоже будет на балу.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishCountCure:', e); }
};

// === ПОВАР КАСПАР (основной квест алхимика «Крепкое для Каспара»).
// Канон: дом графа Ирисмунда — фамилия рода, давшего городу имя; мать Алисии —
// из рода Вистерион. Каспар — старый друг алхимика, слугам в доме всухую нельзя.
// Развилка: отдать зелье (постоянный проход у ворот, cookDelivered) или
// выпить самому (пьяный скандал, drunkInsultDone — Алисия холодна до бала). ===

window.ch3CookClick = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.house);
        // На кухню ещё нужно попасть: Алисия на пороге, и зубы ей придётся
        // заговаривать с трудом (канон: в дом пускает узнавшая Алисия).
        if (!window.kitchenAccess) {
            window.showKitchenPersuasionStep(1);
            return;
        }
        window.showCookStep(1);
    } catch (e) { console.error('ch3CookClick:', e); }
};

// === Проникновение на кухню: Алисия подозревает, Избавитель выкручивается. ===
window.showKitchenPersuasionStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const kpPortrait = document.getElementById('dlg-portrait');
    if (kpPortrait) kpPortrait.style.opacity = '0';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Кухня?.. (Становится между вами и дверью.) Зачем вам кухня? Через неё идёт весь приём, повар на ногах с рассвета, а у вас вид человека, которому на кухне делать нечего.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Врать про интерес к кухонному искусству)';
        btn.onclick = () => window.showKitchenPersuasionStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = '«Кухонное искусство»... (Складывает руки.) Вы даже не знаете, где у нас солонка. Ладно. Вот вам последняя нитка: у Каспара нынче горе — сухой закон, старик мается. Говорите с ним о том, что понимаете, — если такое найдётся.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(С трудом, но заговорить зубы)';
        btn.onclick = () => window.finishKitchenPersuasion(); options.appendChild(btn);
    }
    } catch (eKP) {
        console.error('showKitchenPersuasionStep:', eKP);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

window.finishKitchenPersuasion = function() {
    try {
        window.kitchenAccess = true;
        if (typeof kitchenAccess !== 'undefined') kitchenAccess = true;
        if (typeof saveGame === 'function') saveGame();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Кухня дома Ирисмундов открыта</b><br><small>Алисия отступила от двери, ворча, что «воспитанные люди ходят в гостиные». Каспар — там, за дымом и сковородами.</small>`);
        }
        window.showCookStep(1);
    } catch (e) { console.error('finishKitchenPersuasion:', e); }
};

window.showCookStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const cookPortrait = document.getElementById('dlg-portrait');
    if (cookPortrait) cookPortrait.style.opacity = '0';

    if (step === 1) {
        window.setDialoguePortrait('icons/cook_kaspar.png', '', '#e8a04a');
        if (speaker) { speaker.innerText = 'Каспар'; speaker.style.color = '#e8a04a'; }
        let pInvC = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvC.consumables = pInvC.consumables || {};
        let hasDrunk = (pInvC.consumables['potion_drunk'] || 0) > 0;

        if (window.drunkInsultDone) {
            // После пьяного скандала Каспар холоден: варево-то для него варили.
            if (!window.cookDelivered) {
                if (hasDrunk) {
                    if (text) text.innerText = '...Это оно? (Забирает флягу, не глядя вам в глаза.) Дельно. Иди, друг госпожи Алисии. Мы друг друга поняли.';
                    let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                    btn.innerText = 'Отдать зелье (молча)';
                    btn.onclick = () => window.finishCookDelivery(); options.appendChild(btn);
                } else {
                    if (text) text.innerText = '...Я тебе ничего не должен, посыльный. Но если старик варил — неси. Мне всё равно, чьи руки донесут.';
                }
            } else {
                if (text) text.innerText = 'Занят. (Молотит тесто молча.)';
            }
            let btnOut = document.createElement('button'); btnOut.className = 'dialogue-btn'; btnOut.innerText = 'Отойти';
            btnOut.onclick = () => window.closeDialogueView(true); options.appendChild(btnOut);
        } else if (window.cookDelivered) {
            if (text) text.innerText = 'О, посыльный! Держись меня — я у графской кухни первый после самого господа.';
            if (!window.dessertQuestDone) {
                if (!window.dessertQuestActive) {
                    let btnD = document.createElement('button'); btnD.className = 'dialogue-btn';
                    btnD.innerText = '(Спросить, что его тяготит)';
                    btnD.onclick = () => window.showCookStep(10); options.appendChild(btnD);
                } else if (!window.aliciaDessert) {
                    let btnD2 = document.createElement('button'); btnD2.className = 'dialogue-btn';
                    btnD2.innerText = '«Ну что, выведал?»';
                    btnD2.onclick = () => window.closeDialogueView(true); options.appendChild(btnD2);
                } else {
                    let btnD3 = document.createElement('button'); btnD3.className = 'dialogue-btn'; btnD3.style.color = '#00ffcc';
                    btnD3.innerText = '(Назвать нынешнюю слабость Алисии)';
                    btnD3.onclick = () => window.showCookStep(11); options.appendChild(btnD3);
                }
            }
            let btnOut2 = document.createElement('button'); btnOut2.className = 'dialogue-btn'; btnOut2.innerText = 'Отойти';
            btnOut2.onclick = () => window.closeDialogueView(true); options.appendChild(btnOut2);
        } else if (hasDrunk) {
            if (text) text.innerText = 'Ну?.. (Втягивает носом.) Пахнет бочковым! Не томи, мил человек — старик три года сухой стоит, в доме у господ сухой закон.';

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
            btn.innerText = 'Отдать зелье повару';
            btn.onclick = () => window.deliverCookPotion(); options.appendChild(btn);

            let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.style.color = '#ff8800';
            btn2.innerText = 'Выпить самому';
            btn2.onclick = () => window.showDrunkStep(1); options.appendChild(btn2);

            let btn3 = document.createElement('button'); btn3.className = 'dialogue-btn'; btn3.innerText = 'Отойти';
            btn3.onclick = () => window.closeDialogueView(true); options.appendChild(btn3);
        } else {
            if (text) text.innerText = 'Ты от старика? (Мечется по кухне.) Тогда ты знаешь: без крепкого я здесь помру. Слугам нельзя — закон приличий, господа пьют в три горла. Достанешь варева покрепче: у алхимика за нейтральную эссенцию, в его меню — сам свари, или флягу стражи в кости обыграй. (Машет рукой.) Ворота выпустят — назад возьмут сквозь зелье невидимости, старик варит его за ту же эссенцию.';
            let btnLeave = document.createElement('button'); btnLeave.className = 'dialogue-btn'; btnLeave.innerText = 'Отойти';
            btnLeave.onclick = () => window.closeDialogueView(true); options.appendChild(btnLeave);
        }
    } else if (step === 2) {
        // Доставка: Каспар осушил флягу и спрашивает, как игрок пробился.
        window.setDialoguePortrait('icons/cook_kaspar.png', '', '#e8a04a');
        if (speaker) { speaker.innerText = 'Каспар'; speaker.style.color = '#e8a04a'; }
        if (text) text.innerText = 'О-о, вот это варево!.. (Отхлёбывает и замирает.) Слушай... а как ты сюда вообще пробился? Стражники-то у ворот — те ещё псы. Тебя же с повозки, говорят, за шкирку таскали.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = '(Рассказать про ворота и серые мантии)';
        btn.onclick = () => window.showCookStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/cook_kaspar.png', '', '#e8a04a');
        if (speaker) { speaker.innerText = 'Каспар'; speaker.style.color = '#e8a04a'; }
        if (text) text.innerText = 'Эх... вижу, парень ты хороший. Ладно. Поговорю с бароном Штейзером — он мне за тридцать лет ни разу супа не вернул, слово придержит. Скажу: этот — наш. Не тормознут больше.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Поблагодарить)';
        btn.onclick = () => window.finishCookDeliveryGood(); options.appendChild(btn);
    } else if (step === 10) {
        // Квест «Самый вкусный десерт для Алисии»: Каспар хочет сюрприза.
        window.setDialoguePortrait('icons/cook_kaspar.png', '', '#e8a04a');
        if (speaker) { speaker.innerText = 'Каспар'; speaker.style.color = '#e8a04a'; }
        if (text) text.innerText = 'Дело есть... (Понижает голос.) Хочу порадовать Алисию — я её с тех пор знаю, как она по этой кухне бегала босиком. Приготовить её любимый десерт, как прежде. Беда одна: вкусы у девочки меняются, как погода в Мглистых горах, а самому подходить и спрашивать нельзя — сюрприз сгинет. Разговори её, выведай, чего ей нынче хочется. По-хитрому.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Взяться за дело)';
        btn.onclick = () => window.acceptDessertQuest(); options.appendChild(btn);

        let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
        btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
    } else if (step === 11) {
        window.setDialoguePortrait('icons/cook_kaspar.png', '', '#e8a04a');
        if (speaker) { speaker.innerText = 'Каспар'; speaker.style.color = '#e8a04a'; }
        if (text) text.innerText = window.aliciaDessert + '! Ну конечно — как же я сам... (Хватает фартук.) Спасибо, посыльный. Ты не просто ноги носишь — ты сердце понимаешь. Держи: варил для себя, да достойнее отдать гостю дома.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Принять благодарность)';
        btn.onclick = () => window.finishDessertQuest(); options.appendChild(btn);
    }
    } catch (eCook) {
        console.error('showCookStep:', eCook);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// Доставка повару (холодная ветка после скандала): фляга молча, без слов.
window.finishCookDelivery = function() {
    try {
        let pInvD = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        if ((pInvD.consumables['potion_drunk'] || 0) > 0) pInvD.consumables['potion_drunk']--;
        window.cookDelivered = true;
        if (typeof cookDelivered !== 'undefined') cookDelivered = true;
        if (typeof playerGold !== 'undefined') playerGold += 100;
        if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>КВЕСТ ВЫПОЛНЕН: «Крепкое для Каспара»</b><br><br>Каспар взял флягу молча. +100 золота за доставку.<br><br><small>Ворота эти молчанием не откроются: придётся идти к барону Штейзеру лично.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishCookDelivery:', e); }
};

// Доставка повару (добрая ветка, финал): Каспар обещает слово перед бароном —
// ворота открываются СРАЗУ (канон: «Каспар словом перед бароном → gateOpen»).
// Отдельная функция: холодная finishCookDelivery (пьяная ветка) ворота НЕ открывает.
window.finishCookDeliveryGood = function() {
    try {
        window.gateOpen = true;
        if (typeof gateOpen !== 'undefined') gateOpen = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>КВЕСТ ВЫПОЛНЕН: «Крепкое для Каспара»</b><br><br>Каспар держит слово: стража у ворот больше не задерживает вас — ни в город, ни наружу.<br><small>«Господа наверху — это одно. А свои на кухне — это совсем другое.»</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishCookDeliveryGood:', e); }
};

// Доставка повару (добрая ветка): Каспар обещает слово перед бароном.
window.deliverCookPotion = function() {
    try {
        let pInvD = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        if ((pInvD.consumables['potion_drunk'] || 0) > 0) pInvD.consumables['potion_drunk']--;
        window.cookDelivered = true;
        if (typeof cookDelivered !== 'undefined') cookDelivered = true;
        if (typeof saveGame === 'function') saveGame();
        if (typeof updateMainCards === 'function') updateMainCards();
        window.showCookStep(2);
    } catch (e) { console.error('deliverCookPotion:', e); }
};

// === Квест «Самый вкусный десерт для Алисии» ===

window.acceptDessertQuest = function() {
    try {
        window.dessertQuestActive = true;
        if (typeof dessertQuestActive !== 'undefined') dessertQuestActive = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>НОВЫЙ КВЕСТ: «Самый вкусный десерт для Алисии»</b><br><br>Каспар хочет приготовить любимый десерт Алисии, но её вкусы меняются, а спрашивать в лоб нельзя — сюрприз. Разговорите Алисию по-хитрому и выведайте, чего ей нынче хочется.`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('acceptDessertQuest:', e); }
};

// Список нынешних слабостей Алисии к сладкому (вкусы меняются — берётся случайная).
window.ch3DessertList = [
    'Миндальные пирожные с глазурью',
    'Медовые соты с грецким орехом',
    'Ягодный пудинг на сливках',
    'Карамелизированные груши с корицей',
    'Шоколадные завитки с морской солью'
];

window.finishDessertQuest = function() {
    try {
        window.dessertQuestDone = true;
        if (typeof dessertQuestDone !== 'undefined') dessertQuestDone = true;
        let pInvR = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvR.consumables = pInvR.consumables || {};
        pInvR.consumables['potion_elusive'] = (pInvR.consumables['potion_elusive'] || 0) + 1;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>КВЕСТ ВЫПОЛНЕН: «Самый вкусный десерт для Алисии»</b><br><br>Каспар принял рецепт как драгоценность. Отношения с домом Ирисмундов крепнут.<br><br><b>Отвар неуловимости</b> ×1<br><small>Уникальное варево Каспара — продать нельзя. В бою: +10% макс. ХП и 2 хода Неуловимости — враг не может взять Избавителя в цель (кроме АоЕ заклинаний).</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishDessertQuest:', e); }
};

// Пьяная ветка: выпил варево для повара сам → наговорил глупостей Алисии.
// Последствия (канон 2026-09-28): Алисия холодна до бала; алхимик обижен;
// все 3 побочных задания части 1 блокируются (гейтится drunkInsultDone).
window.showDrunkStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const drPortrait = document.getElementById('dlg-portrait');
    if (drPortrait) drPortrait.style.opacity = '0';

    if (step === 1) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Рука сама находит пробку. «Одного глотка», — врёшь себе ты. Через минуту фляга пуста, кухня плывёт, и голос твой стал громче, чем прилично даже для корчмы.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showDrunkStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = window.countRisen
            ? '...Отец вчера впервые за месяц поднялся с кровати, а ты — что это ты делаешь на его кухне? И почему ты так стоишь?'
            : '...Отец сегодня опять не выходил из своих покоев. А ты — что это ты делаешь на его кухне? И почему ты так стоишь?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Что-то невнятное про столицу и дворян)';
        btn.onclick = () => window.showDrunkStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/alicia_cold_dress.png', '', '#99bbcc');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#99bbcc'; }
        if (text) text.innerText = 'Довольно. (Отворачивается.) Я просила помощи, а не... этого. Идите отсыпайтесь, «друг».';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff6a6a';
        btn.innerText = '(Проснуться на полу кухни)';
        btn.onclick = () => window.finishDrunkInsult(); options.appendChild(btn);
    }
    } catch (eDr) {
        console.error('showDrunkStep:', eDr);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

window.finishDrunkInsult = function() {
    try {
        let pInvDr = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        if ((pInvDr.consumables['potion_drunk'] || 0) > 0) pInvDr.consumables['potion_drunk']--;
        window.drunkInsultDone = true;
        if (typeof drunkInsultDone !== 'undefined') drunkInsultDone = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>СКАНДАЛ В ДОМЕ ИРИСМУНДОВ</b><br><br>Вы выпили варево, варившееся для Каспара, и наговорили лишнего его госпоже.<br><br>• <b>Алисия</b> не найдёт для вас слов до самого бала.<br>• <b>Алхимик</b> в ярости — заказы его больше не ваши.<br>• <b>Побочные задания города</b> закроются для вас.<br><br><small>Доставить зелье повару всё ещё можно: добудьте другое — у алхимика, в меню алхимии или выиграйте флягу стражи в кости.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishDrunkInsult:', e); }
};

// === АЛИСИЯ (в доме до самого бала). После пьяного скандала — холодна. ===

window.ch3AliciaClick = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        if (typeof window.ch3IsCityAwake === 'function' && !window.ch3IsCityAwake()) {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Алисия спит</b><br><small>Ночь в доме тихая. Горожане ложатся с закатом.</small>`);
            }
            return;
        }
        if (window.aliciaHeadache) {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Алисия заперлась в комнате</b><br><small>После опыта Люциана мушки и звёзды перед глазами не лечатся разговорами. До самого бала её не увидеть.</small>`);
            }
            return;
        }
        if (window.drunkInsultDone) {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Алисия отвернулась</b><br><small>После того вечера она не находит для вас слов. Может, сам бал что-то изменит.</small>`);
            }
            return;
        }
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.house);
        // Первый спокойный разговор: Алисия впервые спрашивает о прошлом
        // (канон 2026-09-28: Избавитель просит хранить его тайну).
        if (!window.aliciaSecretDone) {
            window.showAliciaHouseStep(10);
            return;
        }
        window.showAliciaHouseStep(1);
    } catch (e) { console.error('ch3AliciaClick:', e); }
};

window.showAliciaHouseStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const alPortrait = document.getElementById('dlg-portrait');
    if (alPortrait) alPortrait.style.opacity = '0';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Отец дышит ровнее — я слышу это через стену. Няня весь день натирает свечи, повар колдует над списком блюд... В доме Ирисмундов давно не было таких приготовлений.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'По поводу бала?';
        btn.onclick = () => window.showAliciaHouseStep(2); options.appendChild(btn);

        if (window.dessertQuestActive && !window.aliciaDessert) {
            let btnS = document.createElement('button'); btnS.className = 'dialogue-btn'; btnS.style.color = '#ffccff';
            btnS.innerText = '(Невзначай заговорить о сладком)';
            btnS.onclick = () => window.showAliciaHouseStep(3); options.appendChild(btnS);
        }
        if (window.lucianQuestActive && !window.lucianTestSubject) {
            let btnL = document.createElement('button'); btnL.className = 'dialogue-btn'; btnL.style.color = '#9fd8ff';
            btnL.innerText = '(Невзначай рассказать про опыты Люциана)';
            btnL.onclick = () => window.showAliciaHouseStep(20); options.appendChild(btnL);
        }
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Когда отец встанет — будет приём. Весь город ползёт в наш дом, включая... инквизицию. Сам брат Галдик, говорят, почтит бал визитом. (Сжимает губы.) Будь начеку, мой друг.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
        btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
    } else if (step === 3) {
        // Разговор о сладком: выведать нынешнюю слабость Алисии для Каспара.
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        const list = window.ch3DessertList || [];
        const pick = list.length ? list[Math.floor(Math.random() * list.length)] : 'Миндальные пирожные';
        if (text) text.innerText = 'Сладкое?.. (Оживляется.) Каспар меня балует с детства, но сейчас — вот беда — повар затеял какую-то тайну и на расспросы только усмехается. А мне бы сейчас... впрочем, вам расскажу: ' + pick.toLowerCase() + '. Тает во рту, если сделано по-нашему, по-ирисмундски. Только Каспару ни слова — хочу посмотреть на его лицо, когда сам догадается!';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Запомнить. И никому не говорить)';
        btn.onclick = () => window.learnAliciaDessert(pick); options.appendChild(btn);
    } else if (step === 10) {
        // === ТАЙНА ИЗБАВИТЕЛЯ (первый спокойный разговор, канон 2026-09-28) ===
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Можно... можно вопрос? (Смотрит в сторону.) Вы ведь не всегда были... таким. Меня воспитывали на рассказах об Ордене, я знаю, как выглядят его люди — и вы не из них. Откуда вы? Как вас занесло в наши места — так далеко на восток?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = '(Хмуро бросить: «Так получилось»)';
        btn.onclick = () => window.showAliciaHouseStep(11); options.appendChild(btn);
    } else if (step === 11) {
        window.setDialoguePortrait('icons/alicia_cold_dress.png', '', '#99bbcc');
        if (speaker) { speaker.innerText = 'Избавитель'; speaker.style.color = '#cccccc'; }
        if (text) text.innerText = '...Так получилось. (Хмурится, и по лицу видно: дальше идти он не намерен.) И прошу вас — пока никому. Ни слугам, ни страже, ни барону. Пусть новый гость дома Ирисмундов остаётся просто гостем.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = '...';
        btn.onclick = () => window.showAliciaHouseStep(12); options.appendChild(btn);
    } else if (step === 12) {
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = '...Хорошо. Я ничего не знаю и ничего не слышала. Но однажды — когда будете готовы — вы расскажете. Мне, не барону.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Обещать. Когда-нибудь)';
        btn.onclick = () => window.finishAliciaSecret(); options.appendChild(btn);
    } else if (step === 20) {
        // Согласие Алисии быть подопытной для посоха Ослепения Люциана.
        window.setDialoguePortrait('icons/alicia_joy_dress.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Люциан? Этот юнец с лавкой? (Усмехается.) Он хочет испытать на мне своё... ослепление? Ладно. Но если у меня после этого ещё и завтра будут бегать мушки — он варит мне отвар за свой счёт. И вы, мой друг, будете при этом стоять рядом.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Вернуться к Люциану с ответом)';
        btn.onclick = () => window.agreeAliciaTest(); options.appendChild(btn);
    }
    } catch (eAl) {
        console.error('showAliciaHouseStep:', eAl);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

window.finishAliciaSecret = function() {
    try {
        window.aliciaSecretDone = true;
        if (typeof aliciaSecretDone !== 'undefined') aliciaSecretDone = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Тайна принята</b><br><small>Алисия теперь хранит вашу главную тайну. Между вами стало на один вопрос меньше — и на одно обещание больше.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishAliciaSecret:', e); }
};

window.agreeAliciaTest = function() {
    try {
        window.lucianTestSubject = 'alicia';
        if (typeof lucianTestSubject !== 'undefined') lucianTestSubject = 'alicia';
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Алисия согласилась</b><br><small>С условием: отвар за счёт Люциана и вы — рядом во время опыта. Люциан ждёт в лавке.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('agreeAliciaTest:', e); }
};

window.learnAliciaDessert = function(dessertName) {
    try {
        window.aliciaDessert = dessertName;
        if (typeof aliciaDessert !== 'undefined') aliciaDessert = dessertName;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Разузнали!</b><br><small>Нынче Алисия мечтает о: <b>${dessertName}</b>. Каспар ждёт на кухне.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('learnAliciaDessert:', e); }
};

// === Стойка зачарованных посохов (кабинет графа) ===

window.startStaffStand = function() {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.house);
        window.showStaffStep(1);
    } catch (e) { console.error('startStaffStand:', e); }
};

window.showStaffStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const staffPortrait = document.getElementById('dlg-portrait');
    if (staffPortrait) staffPortrait.style.opacity = '0';

    if (step === 1) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Кабинет графа: карты, свечи и длинная стойка у стены, на которой покоятся посохи работы покойной госпожи Вистерион — матери Алисии. Дерево, кость и тонкие нити света, вплетённые в древко. Алисия осторожно проводит пальцем вдоль одного из них.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showStaffStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_sad_dress.png', '', '#ffcccc');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if (text) text.innerText = 'Мама говорила: зачарованный посох в умелых руках честнее любого благословения — он усиливает то, что маг несёт в себе, и не требует ничего взамен. Возьмите один, мой друг. Она бы позволила.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Взять «Посох ученика»)';
        btn.onclick = () => window.unlockStaffEnchant(); options.appendChild(btn);
    }
    } catch (eStaff) {
        console.error('showStaffStep:', eStaff);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// Первое зачарование: «Посох ученика» — +5% к силе заклинаний. Каталог
// будет пополняться в следующих главах/квестах.
window.unlockStaffEnchant = function() {
    try {
        window.staffEnchantUnlocked = true;
        if (typeof staffEnchantUnlocked !== 'undefined') staffEnchantUnlocked = true;
        if (!window.staffEnchant) {
            window.staffEnchant = 'student';
            if (typeof staffEnchant !== 'undefined') staffEnchant = 'student';
        }
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        window.openManorHub();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>ЗАЧАРОВАННЫЙ ПОСОХ: «Посох ученика»</b><br><br>Сила заклинаний: <b style="color:#00ffcc;">+5%</b> (постоянно).<br><small>Каталог стойки будет пополняться.</small>`);
        }
    } catch (e) { console.error('unlockStaffEnchant:', e); }
};
