// ============================================================================
// НИЖНИЙ ИРИСМУНД — ЛОРИАН, БОГАДЕЛЬНЯ, ЦИСТЕРНЫ (квест «Тень над графом»,
// первый акт главы 3). Канон 2026-09-29:
//   • Лориан — ученик старого алхимика, маг школы разрушения (специализация —
//     яды), высокомерен и заносчив. Ненавидит графа за разделение города
//     (из-за него учитель живёт на окраинах, как изгой). Убедить его можно
//     тремя аргументами + угрозой: (а) правда о разделении города — от
//     богадельни или Старого Льюиса (флаг almshouseHeard); (б) слова старого
//     алхимика: хворь графа — болезнь, виноватых нет; (в) угроза. По флакону
//     графского дыхания ставит диагноз СУМРАЧНАЯ ЧАХОТКА — не смертельна,
//     никто не виноват; здесь ЯВНО разоблачается мисдирект няни («свет
//     забирает силы», story_manor.js). Лавка Лориана — только сюжетная:
//     никаких покупок/продаж.
//   • Богадельня — источник правды о разделении города (флаг almshouseHeard).
//   • Цистерны — спуск только ночью, бой с Глоуком (глоуки селятся в
//     канализации Ирисмунда, приходя из Мглистой Пустыни — задел на главу
//     про Пустыню). С победы падает сумеречник (duskcap) — ключевой
//     ингредиент снадобья для графа.
// Стадии цепочки — window.countCureStage (полный цикл сейва в state.js):
// 'balm' → 'diagnosis' → 'lowerOpen' → 'lorianMet' → 'phial' → 'lorianAgreed'
// → 'duskcap' → 'cureBrewed'; финал — countRisen (граф встал) или ballHeld
// (мягкий дедлайн: бал прошёл без выздоровления).
// Ассет-хуки: icons/lorian.png (эмодзи-фолбэк ), icons/glouk.webp (— в
// бою, combat_core); фоны: CH3_BG.lowerWorkshop, CH3_BG.cisterns
// (img/bg_irismond_lower_workshop.webp, img/bg_irismond_cisterns.webp).
// Файл грузится после story_time.js (гейт-хелперы расписания уже на window).
// ============================================================================

(function () {

    // Безопасная запись стадии квеста (window + голая переменная из state.js).
    function setCountStage(v) {
        window.countCureStage = v;
        if (typeof countCureStage !== 'undefined') countCureStage = v;
    }
    function setLorianStance(v) {
        window.lorianStance = v;
        if (typeof lorianStance !== 'undefined') lorianStance = v;
    }
    function setLorianArg(key) {
        let a = (window.lorianArgs && typeof window.lorianArgs === 'object')
            ? window.lorianArgs : { division: false, innocent: false, threat: false };
        a[key] = true;
        window.lorianArgs = a;
        if (typeof lorianArgs !== 'undefined') lorianArgs = a;
    }
    function setAlmshouseHeard() {
        window.almshouseHeard = true;
        if (typeof almshouseHeard !== 'undefined') almshouseHeard = true;
    }

    // === ЛОРИАН: вход (расписание гейтит ch3LorianClick в story_time.js) ===

    window.startLorianMeeting = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.style.display = 'flex';
            diagScreen.style.opacity = '1';
            if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.lowerWorkshop);
            // Первая встреча — только пока Лориан ещё не открыт (стадии переговоров
            // и позже открывают меню сразу).
            let st = window.countCureStage || '';
            if (st === 'lorianMet' || st === 'phial' || st === 'lorianAgreed' ||
                st === 'duskcap' || st === 'cureBrewed' || window.lorianStance || window.countRisen) {
                window.showLorianStep(30);
            } else {
                window.showLorianStep(1);
            }
        } catch (e) { console.error('startLorianMeeting:', e); }
    };

    window.showLorianStep = function (step) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const lorPortrait = document.getElementById('dlg-portrait');
            if (lorPortrait) lorPortrait.style.opacity = '0';

            let pInvLor = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            pInvLor.consumables = pInvLor.consumables || {};
            let hasPhial = (pInvLor.consumables['count_breath_phial'] || 0) > 0;
            let hasDuskcap = (pInvLor.consumables['duskcap'] || 0) > 0;

            if (step === 1) {
                // === Первая встреча: мастерская в Нижнем Ирисмунде ===
                if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
                if (text) text.innerText = 'Мастерская вмазана в стену нижнего яруса: пол в жирных пятнах, над верстаком — склянки с жидкостями всех оттенков лихорадки. Хозяин не оборачивается — молодые руки в перчатках продолжают толочь что-то ядовито-зелёное, и только голос подаётся через плечо: «Дверь была закрыта. Это была не случайность, а намёк».';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
                btn.onclick = () => window.showLorianStep(2); options.appendChild(btn);
            } else if (step === 2) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = '(Оборачивается. Взгляд скользит по вам сверху вниз — и скучнеет.) О. Гость из Верхнего. Причёсанный, накормленный, пахнет углём дорогих каминов. (Снимает перчатку и бросает её в таз.) Таких ко мне не заносит. Графские прихвостни сюда вообще не ходят — сверху видно плохо, а снизу я им не нужен. Что надо «просто гостю дома Ирисмундов» в моей химии?';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '(Рассказать о хвори графа и флаконе дыхания)';
                btn.onclick = () => window.showLorianStep(3); options.appendChild(btn);
            } else if (step === 3) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = '(Смеётся — коротко, без веселья.) Так-так. Старик отправил? Свой ученик, ядовитый отступник, спасать самого графа Ирисмунда?! (Хлопает ладонью по верстаку.) Слушай меня внимательно, прихвостень: Верхний ест — Нижний сдыхает, и твой благодетель ни разу за тридцать лет не спустился ниже мостовой. Пусть сдыхает. Диагноз тебе ставлю прямо здесь: жадность, в терминальной стадии. (Машет рукой.) Дверь за спиной. У тебя хорошая физуха — она тебя вынесет.';

                // Первая встреча сыграна: открываются переговоры «3 аргумента + угроза».
                if ((window.countCureStage || '') === 'lowerOpen') setCountStage('lorianMet');

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = '(Уйти — но вернуться с доводами)';
                btn.onclick = () => window.showLorianStep(30); options.appendChild(btn);

                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            }

            // === ПЕРЕГОВОРЫ: меню аргументов (шаг 30). ===
            else if (step === 30) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                let stage = window.countCureStage || '';
                let args = (window.lorianArgs && typeof window.lorianArgs === 'object')
                    ? window.lorianArgs : { division: false, innocent: false, threat: false };
                let argCount = (args.division ? 1 : 0) + (args.innocent ? 1 : 0) + (args.threat ? 1 : 0);

                // 07.12: доводы уже собраны, а стадия отстала (сейв на lowerOpen,
                // перевыдача флакона) — меню показывало только «Отойти», и игрок
                // застревал, не понимая, что делать дальше. Подтягиваем стадию.
                if (argCount > 0 && (stage === '' || stage === 'lowerOpen')) {
                    setCountStage('lorianMet');
                    stage = 'lorianMet';
                }

                if (window.countRisen) {
                    if (text) text.innerText = 'Граф ходит по покоям, да? (Усмехается, помешивая варево.) Чахотка отступила перед моим диагнозом — запомни, кто был прав: не свет, не молитвы. Химия. Приходи, когда прихвостней начнут жечь за честность — у меня для них варево есть.';
                } else if (stage === 'lorianAgreed' || stage === 'duskcap' || stage === 'cureBrewed') {
                    window.setDialoguePortrait('icons/lorian_friendly.png', '', '#00ff88');
                    let stanceLine = (window.lorianStance === 'threatened')
                        ? 'Ты давишь, прихвостень — и это единственное, что в тебе я уважаю. Сумеречник с тобой?'
                        : 'Хорошо, что зашёл. Сумеречник добыл?';
                    if (stage === 'duskcap' || stage === 'cureBrewed') {
                        stanceLine = hasDuskcap
                            ? 'Гриб при тебе — неси его старику, по моим пометкам сварит и он. Мои руки сейчас заняты заказом, что не прощает суеты.'
                            : 'Гриб, говоришь, был... и сгинул? (Закатывает глаза.) Цистерны, ночь, глоук. Всё по кругу.';
                    }
                    if (text) text.innerText = stanceLine;
                } else {
                    // Переговоры.
                    let baseLine = 'Всё ещё здесь? (Не поднимает головы от верстака.) У тебя есть время ровно на одну умную мысль. Излагай.';
                    if (stage === 'phial') {
                        let agreeable = args.threat || (args.division && args.innocent);
                        if (agreeable) {
                            baseLine = '(Лориан вертит в пальцах пустую склянку и смотрит на вас — впервые без усмешки.) Хм. Доводы ты, оказывается, носишь не в кармане...';
                        } else {
                            baseLine = 'Диагноз ты слышал. Дальше что? (Скучает.) С одной мыслью в голове — как старик с одной эссенцией: варево не выйдет. Дожми: либо второй довод, либо весомая угроза.';
                        }
                    } else if (argCount === 0 && !window.almshouseHeard) {
                        baseLine = 'Доводов? От тебя? (Фыркает.) Ходи пока по своему Верхнему. Или по Нижнему — может, здесь чему-то научишься. Когда соберёшь хотя бы одну умную мысль — возвращайся.';
                    }
                    if (text) text.innerText = baseLine;

                    if (!args.division && window.almshouseHeard) {
                        let btnA = document.createElement('button'); btnA.className = 'dialogue-btn';
                        btnA.innerText = '(Рассказать, что говорят нищие в богадельне и изгои за стеной о разделении города)';
                        btnA.onclick = () => window.showLorianStep(31); options.appendChild(btnA);
                    }
                    if (!args.innocent) {
                        let btnB = document.createElement('button'); btnB.className = 'dialogue-btn';
                        btnB.innerText = '(Передать слова старого алхимика: хворь графа — не заговор и не жадность)';
                        btnB.onclick = () => window.showLorianStep(32); options.appendChild(btnB);
                    }
                    if (!args.threat) {
                        let btnC = document.createElement('button'); btnC.className = 'dialogue-btn'; btnC.style.color = '#ff8800';
                        btnC.innerText = '(Пригрозить: словом барона Штейзера — или просто показать, на что вы способны)';
                        btnC.onclick = () => window.showLorianStep(33); options.appendChild(btnC);
                    }
                    if (argCount >= 1 && stage === 'lorianMet' && hasPhial) {
                        let btnD = document.createElement('button'); btnD.className = 'dialogue-btn'; btnD.style.color = '#00ffcc';
                        btnD.innerText = '(Показать флакон графского дыхания)';
                        btnD.onclick = () => window.showLorianStep(35); options.appendChild(btnD);
                    }
                    if (argCount >= 1 && stage === 'lorianMet' && !hasPhial) {
                        let hint = document.createElement('div');
                        hint.style.cssText = 'color:#aaa; font-size:0.85rem; padding:4px 2px;';
                        hint.innerText = '(Флакон с образцом дыхания потерян — Элеонора в особняке выдаст новый.)';
                        options.appendChild(hint);
                    }
                    let agreeableNow = args.threat || (args.division && args.innocent);
                    if (stage === 'phial' && agreeableNow) {
                        let btnE = document.createElement('button'); btnE.className = 'dialogue-btn'; btnE.style.color = '#00ffcc';
                        btnE.innerText = args.threat ? '(Напомнить о разговоре под давлением)' : '(Дожать: он не устоит перед обоими доводами)';
                        btnE.onclick = () => window.showLorianStep(40); options.appendChild(btnE);
                    }
                }

                let btnOut = document.createElement('button'); btnOut.className = 'dialogue-btn'; btnOut.innerText = 'Отойти';
                btnOut.onclick = () => {
                    // Лориан отказал и после диагноза (ухож без дожима) — фиксируем 'refused'
                    // (переигрывается: переговоры можно продолжить в любой момент).
                    let st2 = window.countCureStage || '';
                    let args2 = (window.lorianArgs && typeof window.lorianArgs === 'object') ? window.lorianArgs : {};
                    if (st2 === 'phial' && !window.lorianStance && !window.countRisen &&
                        !(args2.threat || (args2.division && args2.innocent))) {
                        setLorianStance('refused');
                        if (typeof saveGame === 'function') saveGame();
                    }
                    window.closeDialogueView(true);
                };
                options.appendChild(btnOut);
            }

            // === Аргумент (а): правда о разделении города ===
            else if (step === 31) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = '(Перчатка замирает над тазом.) ...В богадельне так и говорят? «Верхнему городу наш не нужен живым»? (Голос делается тише и злее.) Знаешь, почему учитель варит за стеной, как проклятый? Город выбросил его — а граф ни разу не поднял пера, чтобы отменить изгнание. Ни разу. (Отворачивается к верстаку.) Ладно. Ты, выходит, внизу был. Слушай дальше.';

                setLorianArg('division');
                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '...';
                btn.onclick = () => window.showLorianStep(30); options.appendChild(btn);
            }

            // === Аргумент (б): слова старого алхимика — граф не виноват ===
            else if (step === 32) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = '(Руки останавливаются.) Старик так сказал?.. (Хмыкает — но уже без яда.) Мой учитель вообще-то ненавидит Верхний сильнее моего. Если он говорит, что граф просто болен... (Скрещивает руки.) Он сорок лет не ошибался в хворях. Кроме моего поступления в ученики, разумеется — тут ошибся, фактов не оспоришь.';

                setLorianArg('innocent');
                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '...';
                btn.onclick = () => window.showLorianStep(30); options.appendChild(btn);
            }

            // === Аргумент (в): угроза ===
            else if (step === 33) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                let gateRep = (window.irismondGateResult === 'exiled')
                    ? 'того, кого барон велел вышвырнуть из города, а ты всё равно стоишь здесь'
                    : 'того, кто положил двух бойцов инквизиции у ворот';
                if (text) text.innerText = '(Медленно ставит склянку на стол — так, чтобы вы видели: руки не дрожат.) Пригрозить? Мне? (Улыбка выходит кривой.) В этой лавке половина склянок убивает за один вдох, а я с ними на «ты» с двенадцати лет. Но у барона Штейзера, допустим, есть солдаты, а у тебя, допустим, репутация ' + gateRep + '. (Кладёт перчатку.) ...Записал. Продолжай — раз уж ты из тех, кто в стороне не стоит.';

                setLorianArg('threat');
                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '...';
                btn.onclick = () => window.showLorianStep(34); options.appendChild(btn);
            } else if (step === 34) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = 'Только учти, прихвостень: сговорчивость и доверие — разные вещи. (Возвращается к ступке.) Ты меня не убедил. Ты меня... нейтрализовал. Для одного визита — уже что-то.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '...';
                btn.onclick = () => window.showLorianStep(30); options.appendChild(btn);
            }

            // === Осмотр флакона: ДИАГНОЗ + ЯВНОЕ РАЗОБЛАЧЕНИЕ МИСДИРЕКТА ===
            else if (step === 35) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = '(Вы ставите на верстак флакон графского дыхания. Лориан снимает пробку, втягивает носом — и замирает.) Х-ха. Вот оно что. (Ухмылка делается шире и злее.) Слушай сюда, прихвостень, — слушай, потому что бесплатно такое не рассказывают. Это Сумрачная Чахотка. Гнилостная хворь сырости: её носят подвалы Нижнего города и протекающие крыши над бедняками. Она НЕ заговор. НЕ яд. И «свет» её не забирает — выдумки для перепуганных служанок. Никто. Не. Виноват. Твой граф просто стар, и его лёгкие прослужили своё.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '...';
                btn.onclick = () => window.showLorianStep(36); options.appendChild(btn);
            } else if (step === 36) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = '(Отдаёт флакон, отряхивая руки.) А ваши «чем громче молятся — тем хуже»? Элементарно: над умирающим трое орут на мёртвом языке три раза в день — он не спит, не ест, и хворь свирепеет. И ваш «вчера впервые поднялся с кровати»? Так Чахотка и делает: волна жара, день ложного подъёма — потом больного скручивает вдвое сильнее. Болезнь играет с вами, а вы ищете интригу. (Хмыкает.) Впрочем, вам, верхним, интриги вкуснее правды. Лекарство? Будет. Основа — обычное малое зелье здоровья, но сердце варева — сумеречник: гриб, что растёт там, где сыро, темно и есть высосанная жизнь. В Ирисмунде такое место одно — старые цистерны под Нижним. Там завёлся глоук, тварь из Мглистой Пустыни: высасывает жизнь из всего мелкого, что ползает, а грибы на этом жире растут как на дрожжах. Спустись ночью, убей её, принеси сумеречник. Сварю я — или старик, по моим пометкам.';

                // Диагноз поставлен (этап «флакон» пройден).
                if ((window.countCureStage || '') === 'lorianMet') setCountStage('phial');
                if (typeof saveGame === 'function') saveGame();

                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '...';
                btn.onclick = () => window.showLorianStep(30); options.appendChild(btn);
            }

            // === СОГЛАСИЕ ЛОРИАНА (оба довода или угроза) ===
            else if (step === 40) {
                window.setDialoguePortrait('icons/lorian.png', '', '#00ff88');
                if (speaker) { speaker.innerText = 'Лориан'; speaker.style.color = '#00ff88'; }
                if (text) text.innerText = (window.lorianArgs && window.lorianArgs.threat)
                    ? '(Лориан косится на вашу руку, потом на дверь — оценивает пути. Решает, что не стоит.) ...Ты умеешь давить, графский. Ладно. Сумеречник — из цистерн, ночью. Принесёшь — сварю. Не потому что поверил. Потому что ты страшнее графа.'
                    : '(Лориан молчит долго. Потом фыркает — но без яда.) ...Ладно. Граф не виноват — так даже интереснее: виноватых нет, а спасать всё равно надо. Терпеть не могу, когда история не сходится с моей ненавистью. (Отходит к верстаку.) Принесёшь сумеречник — сварю. Или отдай старику — по моим пометкам сварит и он. И не воображай, что мы теперь друзья: я всё ещё считаю ваш город помойкой. Просто граф — не та помойка, что мне по зубам.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = '(Принять согласие Лориана)';
                btn.onclick = () => window.finishLorianAgreement(); options.appendChild(btn);

                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            }
        } catch (eLor) {
            console.error('showLorianStep:', eLor);
            if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
        }
    };

    // Согласие получено: итог переговоров (lorianStance) + стадия цепочки.
    // ГЛОУК ЕДИНСТВЕНЕН и хитёр (канон 02.10): Лориан выдаёт ПРИКОРМКУ —
    // без неё тварь со дна не поднимется, и бой в цистернах невозможен.
    window.finishLorianAgreement = function () {
        try {
            setLorianStance((window.lorianArgs && window.lorianArgs.threat) ? 'threatened' : 'convinced');
            // Если сумеречник уже добыт (спуск в цистерны до переговоров) — сразу следующая стадия.
            let pInvA = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            pInvA.consumables = pInvA.consumables || {};
            // Прикормка для глоука — пропуск к встрече
            pInvA.consumables['glouk_bait'] = (pInvA.consumables['glouk_bait'] || 0) + 1;
            setCountStage(((pInvA.consumables['duskcap'] || 0) > 0) ? 'duskcap' : 'lorianAgreed');
            if (typeof saveGame === 'function') saveGame();
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) diagScreen.style.background = '';
            window.closeDialogueView(true);
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Лориан согласен помочь</b><br><small>${(window.lorianStance === 'threatened') ? 'Он запомнил давление — и всё равно варит.' : 'Впервые за визит он смотрит на вас без усмешки.'}<br><b>Прикормка для глоука</b> — Лориан суёт вам склянку: «Тварь со дна не постесняешься выманить так вот просто. Прикорми — и она сама поднимется». Спуск — только ночью.</small>`);
            }
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('finishLorianAgreement:', e); }
    };

    // === БОГАДЕЛЬНЯ: правда о разделении города (источник аргумента (а)) ===

    window.startAlmshouseVisit = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.style.display = 'flex';
            diagScreen.style.opacity = '1';
            if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.lower);
            window.showAlmshouseStep(1);
        } catch (e) { console.error('startAlmshouseVisit:', e); }
    };

    window.showAlmshouseStep = function (step) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const almPortrait = document.getElementById('dlg-portrait');
            if (almPortrait) almPortrait.style.opacity = '0';

            if (step === 1) {
                if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
                if (text) text.innerText = 'Богадельня Нижнего города — длинный зал, где стены в пятнах сырости, а кровати стоят вплотную, как доски в гробу. Здесь пахнет снадобьем из овса и чем-то, что уже не лечится. У окна сидит старуха с прямой спиной — единственная прямая вещь в этой комнате.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
                btn.onclick = () => window.showAlmshouseStep(2); options.appendChild(btn);
            } else if (step === 2) {
                window.setDialoguePortrait('icons/peasant.png', '', '#d4c8a8');
                if (speaker) { speaker.innerText = 'Старуха из богадельни'; speaker.style.color = '#d4c8a8'; }
                if (text) text.innerText = 'Гость из Верхнего? Нечасто. (Не спешит вставать.) Хочешь посмотреть, как живёт вторая половина твоего города? Смотри. Верхний ест с золотых тарелок, а наш люд — что со стола выбросят. Налоги вниз не идут: с Нижнего собирают подать и уносят вверх. Стража приходит сюда не охранять, а считать — кому умирать в этом году.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
                btn.onclick = () => window.showAlmshouseStep(3); options.appendChild(btn);
            } else if (step === 3) {
                window.setDialoguePortrait('icons/peasant.png', '', '#d4c8a8');
                if (speaker) { speaker.innerText = 'Старуха из богадельни'; speaker.style.color = '#d4c8a8'; }
                if (text) text.innerText = 'А граф? (Фыркает.) Граф болеет — но подати собирает исправно. Слышала, его молитвами отпаивают? Пусть молятся. Верхнему городу наш не нужен живым — мёртвые не бунтуют. (Отворачивается к окну.) Так и живём: их свет — над нами, наша грязь — под ними. Вот и весь Ирисмунд.';

                setAlmshouseHeard();
                if (typeof saveGame === 'function') saveGame();

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = '(Запомнить услышанное)';
                btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
            }
        } catch (eAlm) {
            console.error('showAlmshouseStep:', eAlm);
            if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
        }
    };

    // === ЦИСТЕРНЫ: спуск к Глоуку (только ночью — гейтит ch3CisternsClick) ===

    window.startCisternsDescent = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.style.display = 'flex';
            diagScreen.style.opacity = '1';
            if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.cisterns);
            window.showCisternsStep(1);
        } catch (e) { console.error('startCisternsDescent:', e); }
    };

    window.showCisternsStep = function (step) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const cisPortrait = document.getElementById('dlg-portrait');
            if (cisPortrait) cisPortrait.style.opacity = '0';

            if (step === 1) {
                if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
                // === ГЛОУК ЕДИНСТВЕНЕН И ТРЕБУЕТ ПРИКОРМКИ (канон 02.10):
                // без прикормки Лориана спуск — пустая прогулка, встреча
                // невозможна; с прикормкой — тварь поднимается со дна. ===
                let pInvC = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                pInvC.consumables = pInvC.consumables || {};
                let hasBait = (pInvC.consumables['glouk_bait'] || 0) > 0;
                if (window.gloukKilled) {
                    if (text) text.innerText = 'Цистерны пусты. Чёрная вода стоит на месте — её больше ничего не втягивает. Только память о том визите: скользкие ступени, далёкий выдох, мокрый блеск сводов. Что бы ни вышло из Мглистой Пустыни — вторым оно не придёт.';

                    let btnAway = document.createElement('button'); btnAway.className = 'dialogue-btn'; btnAway.innerText = 'Отойти';
                    btnAway.onclick = () => window.closeDialogueView(true); options.appendChild(btnAway);
                    return;
                }
                if (!hasBait) {
                    if (text) text.innerText = 'Решётка за мастерской Лориана поддаётся со скрипом. Внутри — сыро, мокро и холодно: чёрная вода по колено, своды в мокром блеске, эхо шагов уходит куда-то слишком далеко. И всё тихо. Делать здесь решительно нечего. Тварь со дна не поднимется без прикормки — знаток химии в Нижнем знает, чем её выманить.';

                    let btnOut = document.createElement('button'); btnOut.className = 'dialogue-btn'; btnOut.style.color = '#00ffcc';
                    btnOut.innerText = '(Выбраться наружу)';
                    btnOut.onclick = () => window.closeDialogueView(true); options.appendChild(btnOut);
                    return;
                }
                if (text) text.innerText = 'Прикормка Лориана пахнет так, что нос морщится даже сквозь застёжку. Едва состав уходит в чёрную воду, у дальнего берега она мелко дрожит: что-то большое поднимается, втягивая воду вместе с жизнью всего, что плывёт.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = '(Спуститься к воде)';
                btn.onclick = () => {
                    const d = document.getElementById('dialogue-screen');
                    if (d) d.style.background = '';
                    // Чеклист 2.1 (16.10): прикормка НЕ списывается здесь. Списание —
                    // только в победной ветке глоука (combat_end): поражение и
                    // reload посреди боя больше не сжигают её (иначе софтлок —
                    // перевыдачи прикормки нет).
                    if (typeof saveGame === 'function') saveGame();
                    window.closeDialogueView(true);
                    if (typeof window.startBattle === 'function') window.introThenBattle('glouk','enemy');
                };
                options.appendChild(btn);

                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            }
        } catch (eCis) {
            console.error('showCisternsStep:', eCis);
            if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
        }
    };

})();
