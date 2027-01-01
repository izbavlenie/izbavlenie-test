// ============================================================================
// ПОДВОДКА К БАЛУ (2026-10-01, канон пользователя).
// ТРИГГЕР: снадобье доставлено (countRisen, чистая ветка — без ballHeld);
// через ДЕНЬ Алисия НАХОДИТ героя и объявляет бал-маскарад. Реплики Алисии
// зависят от отношений:
//   • обидели (drunkInsultDone) — холодно-формальное приглашение от отца;
//   • жертва посоха (aliciaHeadache) — «болит голова, но я хочу на бал —
//     надеюсь, ты меня там защитишь»;
//   • добрые отношения — радостное приглашение.
// Избавитель про себя: отличный шанс увидеть Галдика вживую.
// ТАЙМЕР БАЛА: ballDay отматывается на 3 дня от объявления; карточка «Бал-
// маскарад» в доме Алисии с обратным отсчётом. Первый клик — ПРЕДУПРЕЖДЕНИЕ
// (точка невозврата): «дальнейший ход событий может сильно измениться».
//   [Войти на бал] → затемнение → РЕЖИМ КАНУНА (ballPhase='eve'): весь город
//   готовится к балу — лавки заперты, NPC заняты; дверь секты заколочена с
//   запиской «Извини. У нас дела. Похоже, на наш след вышли»; квесты изгоев
//   недоступны. Карточка «Войти в зал» — вход в зал бал-маскарада (Избавитель
//   «изображает самого себя»: дворяне не видели его вживую — канон бала).
// ФЛАГИ: ballAnnounced, ballAnnounceDay, ballPhase (state.js, полный цикл).
// Грузится после story_durrian_armor.js.
// ============================================================================

(function () {

    // be-движок перенесён в js/story/story_be.js (глобальные window.beX).

    // Фон зала бала: отдельный файл img/ball_hall.webp (верхний слой);
    // пока ассет не дропнут, просвечивает нижний слой-заглушка village.webp.
    const BALL_BG_HALL = "linear-gradient(rgba(30,10,50,0.55), rgba(10,4,20,0.78)), url('img/ball_hall.webp') center/cover, url('img/village.webp') center/cover";

    // ==========================================================================
    // === 1. АЛИСИЯ НАХОДИТ ГЕРОЯ: ОБЪЯВЛЕНИЕ БАЛА (3 варианта реплик) ===
    // ==========================================================================

    window.startBallAnnouncement = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.9)");
            beClear();
            window.ballAnnounced = true;
            if (typeof ballAnnounced !== 'undefined') ballAnnounced = true;
            // БАГ (аудит 20.10): ballDay ставился только на шаге 3 объявления —
            // перезагрузка между шагами оставляла ballAnnounced=true без
            // дедлайна (мягкий дедлайн бала не срабатывал, бал доступен в любой
            // день). Ставим дату сразу вместе с флагом; шаг 3 обновит её тем же
            // значением (день за три клика не меняется).
            window.ballDay = (typeof window.ch3DayCount === 'number' ? window.ch3DayCount : 1) + 3;
            if (typeof ballDay !== 'undefined') ballDay = window.ballDay;
            beSave();
            beNarr('Утро едва успело наступить, как в вашу дверь трижды стучат. Алисия — сияющая, нарядная не по погоде, с приглашениями в руках.');
            beBtn('...', () => window.showBallAnnouncementStep(2));
        } catch (e) { console.error('startBallAnnouncement:', e); }
    };

    window.showBallAnnouncementStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                // Реплика по отношениям: пьяная ветка → жертва посоха → добрые.
                // Если граф ещё не встал (мягкий дедлайн), бал всё равно
                // объявляют: иначе ветка «бал без выздоровления» недостижима.
                if (!window.countRisen) {
                    if (window.drunkInsultDone) {
                        beSay('icons/alicia_cold_dress.png', '', '#99bbcc', 'Алисия', '(Холодно, по-протокольному.) Бал будет. Отец снова слег, но приглашения уже разосланы — дом Ирисмундов не отменит приём. Соблаговолите явиться.');
                    } else if (window.aliciaHeadache) {
                        beSay('icons/alicia_sad_dress.png', '', '#ffcccc', 'Алисия', 'Бал-маскарад... Отец так и не встал, но приём уже не отменить: гости приглашены. Приходите, пожалуйста, — мне будет нужна поддержка.');
                    } else {
                        beSay('icons/alicia_sad_dress.png', '', '#ffcccc', 'Алисия', 'Бал-маскарад... Отец снова слег, но приглашения уже разосланы, и дом Ирисмундов не может отменить приём. Приходите, хорошо? Весь город уже знает.');
                    }
                } else if (window.drunkInsultDone) {
                    beSay('icons/alicia_cold_dress.png', '', '#99bbcc', 'Алисия', '(Холодно, по-протокольному.) Друг. Отец встал — и в нашем доме будет бал-маскарад. Мой отец также приглашает вас. Соблаговолите явиться — маска обязательна.');
                } else if (window.aliciaHeadache) {
                    beSay('icons/alicia_sad_dress.png', '', '#ffcccc', 'Алисия', 'Бал-маскарад. В нашем доме. (Слабая улыбка.) Несмотря на то, что у меня до сих пор ужасно болит голова, я всё равно хочу поучаствовать в бале. Надеюсь, ты меня там защитишь.');
                } else {
                    beSay('icons/alicia_joy_dress.png', '', '#ffccff', 'Алисия', 'БАЛ-МАСКАРАД! Отец встал — и в нашем доме будет бал! Весь город съедется: маски, музыка, шествие... Вы придёте, да? Обещайте, что придёте — я без вас туда не пойду!');
                }
                beBtn('...', () => window.showBallAnnouncementStep(3));
            } else if (step === 3) {
                beNarr('(Про себя: бал-маскарад. Весь город — в одном зале. Маски на лицах и служители света среди гостей. Отличный шанс увидеть Галдика вживую.)');
                beBtn('...', () => {
                    window.ballDay = (typeof window.ch3DayCount === 'number' ? window.ch3DayCount : 1) + 3;
                    if (typeof ballDay !== 'undefined') ballDay = window.ballDay;
                    beSave();
                    beClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Бал-маскарад объявлен!</b><br><small>Через три дня в доме Ирисмундов. Карточка бала — в особняке. Весь город готовится... и служители света уже присматривают маски.</small>`);
                    }
                });
            }
        } catch (e) { console.error('showBallAnnouncementStep:', e); }
    };

    // ==========================================================================
    // === 2. КАРТОЧКА БАЛА: предупреждение (точка невозврата) → канун ===
    // ==========================================================================

    window.startBallEntryWarning = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            // БАГ (аудит 20.10): гварда на «бал уже был» не было. Карточка бала
            // не гасилась после праздника (ui_cards.js проверял только
            // ballAnnounced, который не сбрасывается) → игрок мог снова войти в
            // зал: ballEntered=true → openBallHub → хаб бала без карточки
            // «Выйти» и со скрытой навигацией = ловушка без выхода.
            // Гвард по ballAct1Done (бал СЫГРАН), а не по ballHeld: мягкий
            // дедлайн тоже ставит ballHeld, но бал ещё не состоялся — в него
            // можно войти позже (после лекарства графу).
            if (window.ballAct1Done) {
                if (typeof showLootAlert === 'function') {
                    showLootAlert('<b>Бал уже позади</b><br><small>Маски убраны, гости разъехались. Дом Ирисмундов ждёт вас завтра — с новыми делами.</small>');
                }
                return;
            }
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.92)");
            beClear();
            beNarr('Слуги выносят последние корзины, у ворот шипят повозки с вином. В зале уже гудят голоса — бал вот-вот начнётся.');
            beBtn('...', () => window.showBallEntryWarning(2));
        } catch (e) { console.error('startBallEntryWarning:', e); }
    };

    window.showBallEntryWarning = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/alicia_ball.png', '', '#ffccff', 'Алисия', 'Вы пришли! Погодите — просто скажите: вы готовы? После того, как вы войдёте в зал, дальнейший ход событий может сильно измениться. Вы желаете войти — или вы закончите свои старые дела?');
                beBtn('Войти на бал', () => window.enterBallEve(), '#ff8888');
                beBtn('Закончить старые дела', () => beClose(), '#ff9c6b');
            }
        } catch (e) { console.error('showBallEntryWarning:', e); }
    };

    // Точка невозврата: затемнение → режим кануна
    window.enterBallEve = function () {
        try {
            let veil = document.createElement('div');
            veil.id = 'ball-eve-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 0.6s ease-in; pointer-events:all;';
            document.body.appendChild(veil);
            setTimeout(() => { veil.style.opacity = '1'; }, 30);
            setTimeout(() => {
                window.ballPhase = 'eve';
                if (typeof ballPhase !== 'undefined') ballPhase = 'eve';
                // === Судьба Барто (канон 01.10): пока Избавитель на балу — в
                // первую встречу с Галдиком в этом теле — Барто вышел из дома, и
                // троица ушла его искать (записка на двери). Не спасён — Кассиан
                // Грей убивает его именно в эту ночь; раскрытие — после бала. ===
                if (window.bartoStage !== 'done' && !window.bartoDead) {
                    window.bartoDead = true;
                    if (typeof bartoDead !== 'undefined') bartoDead = true;
                    window.bartoCassianPending = true;
                }
                beSave();
                const d = document.getElementById('dialogue-screen');
                if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
                if (typeof updateMainCards === 'function') updateMainCards();
                setTimeout(() => {
                    veil.style.transition = 'opacity 1s ease-out';
                    veil.style.opacity = '0';
                    setTimeout(() => { veil.remove(); }, 1050);
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Канун бал-маскарада</b><br><small>Весь город встал на уши: маски, вино, пригласительные. Лавки заперты — все готовятся. Ночь ещё ваша... но бал уже не остановить.</small>`);
                    }
                }, 1100);
            }, 1600);
        } catch (e) { console.error('enterBallEve:', e); }
    };

    // Занятость NPC в канун (головной тост для карточек)
    window.ch3BallEveBusy = function (msg) {
        try {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>${msg}</b><br><small>Весь город на ногах перед бал-маскарадом.</small>`);
            }
        } catch (e) { console.error('ch3BallEveBusy:', e); }
    };

    // Единый клик-гейт карточек: в канун всё занято балом, иначе — оригинал
    window.ch3EveClick = function (fnName, msg) {
        try {
            if (window.ballPhase === 'eve') { window.ch3BallEveBusy(msg); return; }
            // АКТ 2, НОЧЬ ПОСЛЕ БАЛА: все уличные визиты закрыты (story_act2.js).
            if (window.act2NightLock && typeof window.act2ClosedToast === 'function') { window.act2ClosedToast(fnName); return; }
            if (typeof window[fnName] === 'function') window[fnName]();
        } catch (e) { console.error('ch3EveClick:', e); }
    };

    // Дверь секты в канун: заколочена + записка
    window.ch3SectNoteScene = function () {
        try {
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.92)");
            beClear();
            beNarr('Дверь в развалины заколочена снаружи свежими досками. В щель под дверью — записка, написанная торопливым, ломаным почерком: «Извини. У нас дела. Похоже, на наш след вышли.»');
            beBtn('...', () => beClose());
        } catch (e) { console.error('ch3SectNoteScene:', e); }
    };

    // ==========================================================================
    // === 3. ВХОД В ЗАЛ И ХАБ БАЛА (канон 02.10: Алисия-дракон → граф Генрих →
    // меню бала: вино / барон / Люциан / «Тень у порога») ===
    // ==========================================================================

    // Наррация с HTML (карточная игра Люциана: показать карту Избавителя).
    function beCardNarr(html) {
        const portrait = document.getElementById('dlg-portrait');
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (portrait) portrait.style.opacity = '0';
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerHTML = html;
    }

    // Открытие хаба бала (изолированный, как хаб особняка/изгоев/алхимии).
    window.openBallHub = function () {
        try {
            window.closeDialogueView(true);
            window.ballEntered = true;
            if (typeof ballEntered !== 'undefined') ballEntered = true;
            window.ballHubActive = true;
            window.manorHubActive = false;
            window.alchemyHubActive = false;
            window.sectHubActive = false;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'none';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = 'none';
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof saveGame === 'function') saveGame();
        } catch (e) { console.error('openBallHub:', e); }
    };

    // Выход из хаба бала. БАГ (аудит 20.10): карточки «Выйти» в хабе бала не
    // было вовсе, а openBallHub прячет нижнюю навигацию и меню → вход в зал
    // после бала запирал игрока в хабе без единого способа выйти (F5 — только
    // выход, и карточка ловила снова).
    window.closeBallHub = function () {
        try {
            window.ballHubActive = false;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'flex';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = '';
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('closeBallHub:', e); }
    };

    window.startBallHallEntrance = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            // Повторный вход (возврат после перезагрузки) — сразу в меню бала.
            if (window.ballEntered) { window.openBallHub(); return; }
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            beNarr('Герольд возвещает: «Дом Ирисмундов приветствует гостей бал-маскарада!» Свет люстр, музыка, гул знати, запах воска и дорогих духов. И у самых дверей меня уже ждёт Алисия: чешуя костюма ловит отблески люстр, за спиной — шлейф сложенных крыльев. Дракониха в маске.');
            beBtn('...', () => window.showBallEntryScene(2));
        } catch (e) { console.error('startBallHallEntrance:', e); }
    };

    window.showBallEntryScene = function (step) {
        try {
            beClear();
            if (step === 2) {
                // Алисия спрашивает, кого изображает Избавитель. Интонация —
                // по отношениям акта 1 (как в объявлении бала).
                if (window.drunkInsultDone) {
                    beSay('icons/alicia_ball_angry.png', '', '#99bbcc', 'Алисия', '(Холодно, по-протокольному, сквозь маску дракона.) Раз мы оба здесь — потрудитесь ответить до того, как вас заметят: кого вы сегодня изображаете?');
                } else if (window.aliciaHeadache) {
                    beSay('icons/alicia_ball.png', '', '#ffcccc', 'Алисия', '(Слабая улыбка из-под маски дракона.) Голова гудит с самого утра, но бал есть бал... Скажите — кого вы изображаете? Мне важно знать, как вас сегодня представлять.');
                } else {
                    beSay('icons/alicia_ball.png', '', '#ffccff', 'Алисия', '(Кружится на месте — чешуя звенит в такт музыке.) Ну скорее же, скажите! Весь зал будет ломать головы, кого привела дочь графа, — а я хочу знать первой! Кого вы изображаете?');
                }
                beBtn('...', () => window.showBallEntryScene(3));
            } else if (step === 3) {
                beHero('— Я изображу самого себя. (Мрачно, вполголоса.) У меня на этом балу одна цель — выследить Галдика. Дворяне никогда не видели Избавителя вживую: решат, что какой-то маг просто вдохновляется его образом.');
                beBtn('...', () => window.showBallEntryScene(4));
            } else if (step === 4) {
                // Граф Генрих Ирисмунд — впервые как персонаж. Если снадобья не
                // было (мягкий дедлайн), граф принимает в кресле, на бальзаме.
                if (window.countRisen) {
                    beSay('icons/count_heinrich_joy.webp', '', '#d4af37', 'Граф Генрих Ирисмунд', '(Голос, который не слышали месяцами, — негромкий, но зал оборачивается.) Алисия. Иди к отцу. Хватит гостям играть в догадки — пусть видят сами: дом Ирисмундов снова стоит на ногах.');
                } else {
                    beSay('icons/count_heinrich_sad.webp', '', '#d4af37', 'Граф Генрих Ирисмунд', '(Голос, который не слышали месяцами, — слабый, но зал затихает.) Алисия. Иди к отцу. Хватит гостям играть в догадки — пусть видят сами: дом Ирисмундов принял гостей, как положено.');
                }
                beBtn('...', () => window.showBallEntryScene(5));
            } else if (step === 5) {
                beSay('icons/alicia_ball.png', '', '#ffccff', 'Алисия', (window.countRisen ? '(Отец. Здоровый, на ногах, в парадном — глаза блестят.)' : '(Отец. Бледный, в парадном, в кресле — держится на бальзаме и силе воли.)') + ' — Она летит к нему, наполовину забыв о вас, и бросает через плечо: — Осмотрись пока на балу! Я обязательно тебя найду!');
                beBtn('...', () => {
                    beClose();
                    window.openBallHub();
                });
            }
        } catch (e) { console.error('showBallEntryScene:', e); }
    };

    // ==========================================================================
    // === 4. СТОЛИК С ВИНОМ: Вейсмарское (лимит 3; четвёртая — Элеонора) ===
    // ==========================================================================

    window.ballTakeWine = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            // Элеонора считает РЕАЛЬНЫЕ бутылки в инвентаре, а не взятые со столика:
            // выпил в бою — можно взять снова, но больше трёх за пазухой не даст.
            let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            pInv.consumables = pInv.consumables || {};
            let held = pInv.consumables['weismar_wine'] || 0;
            if (held >= 3) { window.ballEleonoraWineScene(); return; }
            pInv.consumables['weismar_wine'] = held + 1;
            beSave();
            // Аудит 23.11: счётчик «Взять бутылку (N/3)» запекается в карточке
            // при рендере — без перерисовки он остаётся 0/3 после взятия.
            if (typeof window.updateMainCards === 'function') window.updateMainCards();
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Вейсмарское вино (${held + 1}/3)</b><br><small>Бутылка за кадром перекочевала в инвентарь. В бою вернёт магию до предела и не даст ей опуститься до конца хода. За чужим столом никто не считает... пока не начинает Элеонора.</small>`);
            }
        } catch (e) { console.error('ballTakeWine:', e); }
    };

    window.ballEleonoraWineScene = function () {
        try {
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            beSay('icons/nanny_eleonora.png', '', '#e8c07a', 'Элеонора', window.ballShadowDone
                ? '(Оказывается рядом — с укоризной и ухмылкой одновременно.) Кажется, четвёртая, милок. Три в карманах — и одну за пазуху? Если ты сейчас полностью напьёшься — пропустишь всё самое интересное. Уж я-то знаю.'
                : '(Оказывается рядом — с укоризной и ухмылкой одновременно.) Кажется, четвёртая, милок. Если ты сейчас полностью напьёшься — пропустишь особого гостя. А он придёт с минуты на минуту, уж я-то знаю.');
            beBtn('...', () => beClose());
        } catch (e) { console.error('ballEleonoraWineScene:', e); }
    };

    // ==========================================================================
    // === 5. БАРОН ШТЕЙЗЕР НА БАЛУ: холод / почти радушный приём ===
    // Холод: драка с инквизиторами у ворот ('exiled') или бой с бароном в
    // квесте Иллюминатоса ('stood'/'lost'). Тёплый приём: позволил себя
    // стащить ('passed') И (сбежал 'fled' ИЛИ признал вину 'apologized').
    // ==========================================================================

    window.ballTalkSteizer = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.ballTalkedBaron = true;
            if (typeof ballTalkedBaron !== 'undefined') ballTalkedBaron = true;
            beSave();
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            let gateExiled = window.irismondGateResult === 'exiled';
            let foughtBaron = window.lucianIllumOutcome === 'stood' || window.lucianIllumOutcome === 'lost';
            let fledOrApolo = window.lucianIllumOutcome === 'fled' || window.lucianIllumOutcome === 'apologized';
            if (gateExiled || foughtBaron) {
                let reason = gateExiled
                    ? 'У ворот моего города до сих пор помнят, как лежали бойцы столичной инквизиции.'
                    : 'После вашего ночного «эксперимента» я неделю объяснялся с магистратом, почему над кварталом висело второе солнце.';
                beSay('icons/baron_steizer_ball_angry.webp', '', '#d4af37', 'Барон Штейзер', '(Холодно, не глядя.) Вы. ' + reason + ' Сегодня вы гость моей воспитанницы, не мой. Пользуйтесь её покровительством — но со мной не заговаривайте.');
                beBtn('Отойти', () => beClose());
            } else if (window.irismondGateResult === 'passed' && fledOrApolo) {
                beSay('icons/baron_steizer_ball.png', '', '#d4af37', 'Барон Штейзер', window.ballShadowDone
                    ? '(Почти радушно; поднимает кубок.) А ты всё-таки пришёл. Признаюсь: был бы неприятно удивлён, не найдя тебя здесь. На этом балу собрались только достойные — и, как ни странно, ты среди них. Наслаждайся вечером.'
                    : '(Почти радушно; поднимает кубок.) А ты всё-таки пришёл. Признаюсь: был бы неприятно удивлён, не найдя тебя здесь. На этом балу собрались только достойные — и, как ни странно, ты среди них. ...И совет человеку, которому я, кажется, должен один: сегодня сюда явится «особый гость». Как бы ни сладко лился вечер — не попадись ему на глаза первым.');
                if (window.ballShadowDone) {
                    beBtn('Отойти', () => beClose());
                } else {
                    beBtn('...', () => window.showBallSteizerAfter(2));
                }
            } else {
                beSay('icons/baron_steizer_ball.png', '', '#d4af37', 'Барон Штейзер', window.ballShadowDone
                    ? '(Сдержанно.) Друг моей воспитанницы. Наслаждайтесь вечером.'
                    : '(Сдержанно.) Друг моей воспитанницы. Наслаждайтесь вечером. И держитесь подальше от того гостя, которого все ждут, — вас это не касается.');
                beBtn('Отойти', () => beClose());
            }
        } catch (e) { console.error('ballTalkSteizer:', e); }
    };

    window.showBallSteizerAfter = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(Про себя: странно. За то, что инквизиторы Галдика стоят на воротах, я вменял в вину барону — решил, что он в сговоре. И вот этот человек предупреждает меня о каком-то «особом госте». Если гость — Галдик, зачем сговорщику выдавать хозяина? Картина, которую я себе нарисовал, треснула — и из трещины дует холодом. «Особый гость». Кто же ты?)');
                beBtn('...', () => beClose());
            }
        } catch (e) { console.error('showBallSteizerAfter:', e); }
    };

    // ==========================================================================
    // === 6. ЛЮЦИАН НА БАЛУ: карточная игра «Вершины» или отповедь ===
    // Дружелюбие: квест Люциана завершён, либо герой был на его стороне в
    // Иллюминатосе ('apologized'/'stood'/'lost'). 'fled' — обижен.
    // ==========================================================================

    window.ballTalkLucian = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.ballTalkedLucian = true;
            if (typeof ballTalkedLucian !== 'undefined') ballTalkedLucian = true;
            beSave();
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            let lucianFriendly = window.lucianQuestDone || window.lucianIllumOutcome === 'apologized' || window.lucianIllumOutcome === 'stood' || window.lucianIllumOutcome === 'lost';
            if (!lucianFriendly) {
                beSay('icons/lucian_ball.png', '', '#8fa3c8', 'Люциан', '(Не поднимает глаз от бокала.) А, это ты. Не сейчас, ладно? У меня сложный вечер: вино, музыка и люди, которые задают вопросы. Поговорим как-нибудь потом.');
                beBtn('Отойти', () => beClose());
                return;
            }
            beSay('icons/lucian_ball.png', '', '#8fa3c8', 'Люциан', '(Дьявольски довольный, разматывает с запястья колоду.) Скучно, знаешь ли. Сыграем? «Вершины» — дворянская забава, правила проще некуда: каждому выпадает одна случайная карта, выкладываем друг напротив друга — и смотрим на старшинство. Виверна бьёт грифона, дракон бьёт виверну. Ну и... особые карты. Тянуть будешь ты.');
            beBtn('Тянуть карту', () => window.showBallLucianGame(2));
        } catch (e) { console.error('ballTalkLucian:', e); }
    };

    window.showBallLucianGame = function (step) {
        try {
            beClear();
            if (step === 2) {
                // Карта Избавителя: показываем, насколько идеализирован образ.
                beCardNarr(
                    '<div style="max-width:290px; margin:4px auto; padding:12px 14px; border:2px solid #ffd700; border-radius:10px; background:linear-gradient(180deg, rgba(45,32,8,0.9), rgba(15,10,4,0.95)); text-align:center;">' +
                    '<div style="font-size:1.9rem; line-height:1;"><img src="icons/card_crown.png" class="ui-icon" style="width:1em;height:1em;" alt=""></div>' +
                    '<div style="font-weight:bold; letter-spacing:2px; color:#ffd700; margin-top:2px;">ИЗБАВИТЕЛЬ</div>' +
                    '<div style="font-size:0.85em; margin-top:4px; color:#ffe9a8;">«Свет, не требующий доказательств»</div>' +
                    '<div style="font-size:0.82em; margin-top:6px; color:#ffffff;">Побеждает всё сущее. Старшинство — вне шкалы.</div>' +
                    '<div style="font-size:0.75em; margin-top:6px; color:#c9b87a;">Редкость: единственная в колоде</div>' +
                    '</div>' +
                    '<div style="margin-top:8px;">Карты легли на стол друг напротив друга. Идеализированный до неприличия образ: глаза светятся, плащ развевается от ветра, которого нет в помещении. Кто-то очень старался.</div>'
                );
                beBtn('...', () => window.showBallLucianGame(3));
            } else if (step === 3) {
                beSay('icons/lucian_ball.png', '', '#8fa3c8', 'Люциан', '(Переворачивает свою карту с театральным замахом.) ДРАКОН! (Торжественно.) Дракон бьёт виверну, дракон бьёт грифона... а по правилам «Вершин» дракон бьёт и Избавителя! Я победил. Вопрос закрыт. Признавай поражение!');
                beBtn('...', () => window.showBallLucianGame(4));
            } else if (step === 4) {
                beHero('(Тихо и очень ровно — так, что Люциан впервые поднимает на вас глаза.)\n\n— Это бред. Виверна бьёт грифона, дракон бьёт виверну — но над драконом стоит тот, кто драконов укладывает. Ваши правила поставили Избавителя ниже дракона. Это оскорбительно.\n\n(Про себя: серебряный дракон из той ночи пал почти без усилий. Вы знаете это точнее любой колоды. Но хвастаться этим на балу — глупость.)');
                beBtn('...', () => window.showBallLucianGame(5));
            } else if (step === 5) {
                beSay('icons/lucian_ball.png', '', '#8fa3c8', 'Люциан', '(Прищуривается — слишком долго и слишком внимательно.) Хм. А почему ты ТАК уверен, что Избавитель сильнее дракона? Слишком уверенно для человека, который просто «изображает образ»...');
                beBtn('...', () => window.showBallLucianGame(6));
            } else if (step === 6) {
                beHero('— Я с детства восхищаюсь Избавителями. Поэтому и на маскарад пришёл в их образе. И в книгах писали: сто лет назад Избавитель Лотус одолел дракона по прозвищу «Дымчатая смерть». Один на один.\n\n(Про себя: про серебряного дракона он знать не может. И не узнает.)');
                beBtn('...', () => window.showBallLucianGame(7));
            } else if (step === 7) {
                beSay('icons/lucian_ball.png', '', '#8fa3c8', 'Люциан', '(Откидывается, неожиданно довольный.) Лотус! «Дымчатая смерть» — это же редчайшая глава, её и в Третьем Порядке не всякий помнит... Ладно. Принимаю поправку: Избавитель бьёт дракона. Но не жди от меня какой-то награды за это — ты и так слишком серьёзно относишься к карточной игре.');
                beBtn('...', () => beClose());
            }
        } catch (e) { console.error('showBallLucianGame:', e); }
    };

    // ==========================================================================
    // === 7. ФИНАЛ АКТА 1: «ТЕНЬ У ПОРОГА» — БРАТ ГАЛДИК (канон 02.10) ===
    // Тень → речь → Генрих → объявление о Румисе и короле Дианоре III →
    // Люциан дерзит → выбор игрока → бой (Кольцо приговора) → вторая часть
    // зала (Кастория) → Алисия и дворянин → (бой за Барто, если спасён) →
    // аура Румиса → Правосудие Гвендины → прыжок в окно → КОНЕЦ ПЕРВОГО АКТА.
    // ==========================================================================

    window.ballShadowStep = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            beNarr('Незнакомец ступает в бальный зал из полутьмы прихожей — и вы невольно делаете шаг назад.');
            // Тень: портрет Галдика затемнён почти до силуэта
            window.setDialoguePortrait('icons/galdik_ball.png', '', '#d46a6a');
            let shImg = document.querySelector('#dlg-portrait img');
            if (shImg) shImg.style.filter = 'brightness(0.18) contrast(1.3)';
            beBtn('...', () => window.showGaldikBallScene(2));
        } catch (e) { console.error('ballShadowStep:', e); }
    };

    window.showGaldikBallScene = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(Медленно обводит вас взглядом — от маски до самых рук. Сердце колотится так, что вы почти не слышите музыки.) — Хороший костюм ты на бал выбрал, незнакомец. А знаешь ли ты, что натворил твой кумир в столице месяц назад?');
                beBtn('...', () => window.showGaldikBallScene(3));
            } else if (step === 3) {
                beSay('icons/count_heinrich_sad.webp', '', '#d4af37', 'Граф Генрих Ирисмунд', '(Приветствует с дрожью в голосе, кланяясь чуть ниже положенного.) — Брат Галдик... Добро пожаловать в наш дом. Простите, что встречаю вас в таком виде — хворь приковала меня на долгие месяцы... Позвольте спросить прямо: что вообще значит появление инквизиторов в Ирисмунде? И почему барон Штейзер, которого я оставил за главного, позволил им разгуливать по городу, как у себя дома?');
                beBtn('...', () => window.showGaldikBallScene(4));
            } else if (step === 4) {
                beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(Скорбное выражение лица — почти искреннее. Он говорит в зал, и музыка стихает сама.) — Слушайте меня, дворяне Ирисмунда! С королевством нашим беда: месяц назад Избавитель Румис совершил непоправимый грех святотатства и убил короля нашего, Дианора Третьего, гнусно сбежав из столицы в попытке скрыться.');
                beBtn('...', () => window.showGaldikBallScene(5));
            } else if (step === 5) {
                beSay('icons/count_heinrich_angry.webp', '', '#d4af37', 'Граф Генрих Ирисмунд', '(Белеет под маской.) — Что за чепуха...');
                beBtn('...', () => window.showGaldikBallScene(6));
            } else if (step === 6) {
                beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '— Молчать! Здесь пока говорю только я. (И уже тише, но так, что слышно каждому.) Милостью нашей богини Гвендины, заботливой и милосердной, мы с моими соратниками прибыли туда, где может скрываться осквернённый грехом Избавитель: ваш город. Я прибыл на этот бал, чтобы подружиться со всеми вами — и чтобы вы помогли мне найти предателя королевства. Иначе последствия для вас, если до меня дойдёт весть, что вы укрываете предателя, будут... очень серьёзными.');
                beBtn('...', () => window.showGaldikBallScene(7));
            } else if (step === 7) {
                beSay('icons/lucian_angry.png', '', '#8fa3c8', 'Люциан', '(Поперхнувшись вином.) — Пф-ф... Кхм! И давно ли в Ирисмунде гостям позволено вести себя, подобно хозяину? Кто дал тебе такое право?');
                beBtn('...', () => window.showGaldikBallScene(8));
            } else if (step === 8) {
                beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(В его руке бесшумно загорается шар света. Музыка, кажется, становится тише.) — ...Что ты сказал, маг?');
                beBtn('Вступиться за Люциана', () => { window.ballStoodUp = true; window.startGaldikIntroBattle(); }, '#ff8888');
                beBtn('Промолчать', () => window.showGaldikBallScene(10), '#aaaaaa');
            } else if (step === 9) {
                // После «Кольца приговора»: Галдик милостиво отпускает.
                beNarr('(Под нос: надо найти Алисию... Может, она в других покоях?)');
                beBtn('...', () => {
                    window.ballShadowDone = true;
                    if (typeof ballShadowDone !== 'undefined') ballShadowDone = true;
                    beSave();
                    beClose();
                });
            } else if (step === 10) {
                // Промолчал: Галдик гасит шар с усмешкой.
                beNarr('(Шар в руке Галдика гаснет так же беззвучно, как загорелся. — Разумно, — говорит он почти ласково. — Запомни это чувство, маг.) (Под нос: надо найти Алисию... Может, она в других покоях?)');
                beBtn('...', () => {
                    window.ballShadowDone = true;
                    if (typeof ballShadowDone !== 'undefined') ballShadowDone = true;
                    beSave();
                    beClose();
                });
            }
        } catch (e) { console.error('showGaldikBallScene:', e); }
    };

    // Бой с Галдиком: сценарный — «Кольцо приговора» (см. combat_core/combat_end).
    window.startGaldikIntroBattle = function () {
        try {
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) diagScreen.style.background = '';
            window.closeDialogueView(true);
            if (typeof window.startBattle === 'function') window.introThenBattle('galdik_intro','enemy');
        } catch (e) { console.error('startGaldikIntroBattle:', e); }
    };

    // Исход боя: Галдик исцеляет Избавителя и отпускает («низкая драка»).
    window.galdikMercyScene = function () {
        try {
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(Ласково, почти по-отечески; кольцо света мягко окутывает вас — и здоровье возвращается до предела.) — Ну вот. Нельзя портить бал низкой дракой, юноша. К тому же я пока просто хочу осмотреться на балу. Не скучайте.');
            beBtn('...', () => window.showGaldikBallScene(9));
        } catch (e) { console.error('galdikMercyScene:', e); }
    };

    // ==========================================================================
    // === 8. ВТОРАЯ ЧАСТЬ БАЛЬНОГО ЗАЛА: Кастория Ральс → Алисия ===
    // ==========================================================================

    window.ballSecondHall = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            if (window.ballGirlComforted) {
                beNarr('Вторая часть зала — тише и светлее: фуршет, гирлянды, хрустальный смех. Здесь меня больше ничего не держит.');
                beBtn('Вернуться', () => beClose());
                return;
            }
            if (window.ballGirlBrushed) {
                // Отмахнулся — легитимная ветка: она больше не преграждает путь,
                // но передумать и утешить можно в любой момент.
                beNarr('Девочка в маске котёнка больше не преграждает путь: стоит у дальней колонны и смотрит издалека — без обиды, скорее с любопытством.');
                beBtn('Подойти к ней', () => window.showBallGirlScene(2), '#aaffaa');
                beBtn('Пройти мимо', () => beClose());
                return;
            }
            beNarr('Вторая часть бального зала. Здесь тише: фуршет, гирлянды, полутьма между арками. И меня уже ждут — маленькая девочка в маске котёнка дёргает меня за рукав.');
            beBtn('Что надо?', () => window.showBallGirlScene(2));
            beBtn('Отмахнуться', () => { window.ballGirlBrushed = true; if (typeof ballGirlBrushed !== 'undefined') ballGirlBrushed = true; beSave(); beClose(); });
        } catch (e) { console.error('ballSecondHall:', e); }
    };

    window.showBallGirlScene = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/kastoria.png', '', '#ffd9ec', 'Кастория Ральс', '(Чуть не плача, шёпотом.) Дядя-избавитель... Скажите правду: он и вправду злой? Мама говорила, он самый добрый из всех, а этот дядя-инквизитор говорит... говорит такое...');
                beBtn('Утешить', () => window.showBallGirlScene(3), '#aaffaa');
                beBtn('Отмахнуться', () => { window.ballGirlBrushed = true; if (typeof ballGirlBrushed !== 'undefined') ballGirlBrushed = true; beSave(); beClose(); });
            } else if (step === 3) {
                beNarr('— Возможно, всё это ложь дяди-инквизитора. (Я присаживаюсь на корточки, чтобы глаза были вровень.) Но запомни, Кастория: не подходи к нему. Никогда. Что бы он ни говорил. (Девочка серьёзно кивает — и убегает между колонн, маска котёнка скачет у неё на затылке.)');
                beBtn('...', () => {
                    window.ballGirlComforted = true;
                    if (typeof ballGirlComforted !== 'undefined') ballGirlComforted = true;
                    beSave();
                    beClose();
                });
            }
        } catch (e) { console.error('showBallGirlScene:', e); }
    };

    window.ballAliciaScene = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            window.showBallAliciaStep(1);
        } catch (e) { console.error('ballAliciaScene:', e); }
    };

    window.showBallAliciaStep = function (step) {
        try {
            beClear();
            if (step === 1) {
                beSay('icons/alicia_ball_angry.png', '', '#ffccff', 'Алисия', '(У дальней колонны — и собеседник в бархатной маске стоит слишком близко.) — Нет. Я не хочу с вами общаться.');
                beBtn('...', () => window.showBallAliciaStep(2));
            } else if (step === 2) {
                beSay('icons/ball_noble.png', '', '#c9a6ff', 'Наглый дворянин', '(Негромко, но с нажимом — уже без обиняков.) — Дочь графа обязана быть любезной. Вся в отца — в его упрямстве. Так и останешься одна, если продолжишь отгонять каждого, кто оказывает тебе знаки внимания.');
                beBtn('...', () => window.showBallAliciaStep(3));
            } else if (step === 3) {
                beSay('icons/alicia_ball_angry.png', '', '#ff8888', 'Алисия', '(Отступая на шаг, ладонь на эфесе.) Не смейте меня трогать! У меня есть друг — и он вас остановит.');
                beBtn('...', () => window.showBallAliciaStep(4));
            } else if (step === 4) {
                beNarr('— Уберите от неё руки. (Я уже рядом; голос ровный, а сердце стучит в кулаки.)');
                beBtn('...', () => window.showBallAliciaStep(5));
            } else if (step === 5) {
                beSay('icons/ball_noble.png', '', '#c9a6ff', 'Наглый дворянин', '(Оглядывает вас с ног до головы и хохочет.) — И что же ты мне сделаешь, «дружок»? Кулаками меня не возьмёшь: у меня защита от физических атак. Остановит ли это тебя?');
                beBtn('...', () => window.showBallAliciaStep(6));
            } else if (step === 6) {
                beNarr('— Сейчас увидишь. (Удар будет не совсем обычным.)');
                beBtn('В бой', () => window.startBallNobleBattle(), '#ff8888');
            }
        } catch (e) { console.error('showBallAliciaStep:', e); }
    };

    window.startBallNobleBattle = function () {
        try {
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) diagScreen.style.background = '';
            window.closeDialogueView(true);
            if (typeof window.startBattle === 'function') window.introThenBattle('ball_noble','enemy');
        } catch (e) { console.error('startBallNobleBattle:', e); }
    };

    // После мгновенной победы: дворянин вопит — и подходит Галдик (вилка Барто).
    window.ballNobleAfterScene = function () {
        try {
            window.ballNobleDone = true;
            if (typeof ballNobleDone !== 'undefined') ballNobleDone = true;
            beSave();
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            beSay('icons/ball_noble.png', '', '#c9a6ff', 'Наглый дворянин', '(Вцепившись в грудь, вопит на весь зал.) А-а-а! Что ж это за удары такие?! Моя защита!.. Она же... она же от физики была!');
            beBtn('...', () => window.showBallGaldikFork(2));
        } catch (e) { console.error('ballNobleAfterScene:', e); }
    };

    // ==========================================================================
    // === 9. ВИЛКА СУДЬБЫ БАРТО: если Барто спасён — бой против Кассиана Грея
    // (за Барто, проиграть невозможно). Если нет — обычное недоумение Галдика,
    // гибель Барто раскроется после бала (bartoCassianPending). ===
    // ==========================================================================

    // Возврат в финал бала после F5: ballNobleDone уже сохранён, но
    // ballAct1Done ещё нет. Открываем диалог заново и продолжаем с развилки,
    // не переигрывая бой с дворянином (см. карточку «Финал бала»).
    window.resumeBallFinale = function () {
        try {
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            window.showBallGaldikFork(2);
        } catch (e) { console.error('resumeBallFinale:', e); }
    };

    window.showBallGaldikFork = function (step) {
        try {
            beClear();
            if (step === 2) {
                if (window.bartoDead) {
                    beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(Подходит неторопливо — и толпа сама расступается.) — Позвольте, господа, что это значит? Бал, приличный дом — и драка на глазах у всех?');
                    beBtn('...', () => window.showBallAuraScene(2));
                } else {
                    beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(Внезапно обрывается на полуслове и смотрит куда-то сквозь стены, будто услышал далёкий звон.) — Что за дела?..');
                    beBtn('...', () => window.showBartoGrayIntro(1));
                }
            }
        } catch (e) { console.error('showBallGaldikFork:', e); }
    };

    window.showBartoGrayIntro = function (step) {
        try {
            beClear();
            if (step === 1) {
                beBg("rgba(0, 0, 0, 0.93)");
                beNarr('Действие переносится в развалины на окраинах — туда, где бал не звучит. Барто встал между изгнанниками и гостем в серой мантии. Кассиан Грей.');
                beBtn('...', () => window.showBartoGrayIntro(2));
            } else if (step === 2) {
                beSay('icons/sect_barto.png', '', '#8899aa', 'Барто', '(Не отступая ни на шаг.) Впервые со дня изгнания вера во мне кипит с такой силой, что я чувствую её движение по венам. Ты пришёл закончить историю — но сегодня её закончу я.');
                beBtn('...', () => window.showBartoGrayIntro(3));
            } else if (step === 3) {
                beSay('icons/cassian_gray_mocking.png', '', '#9aa8b8', 'Кассиан Грей', '(Мрачно и без интереса.) Меня не интересуют бредни отчаявшегося. Историю неудачного инквизитора Барто пора окончить.');
                beBtn('...', () => window.startBartoGrayBattle());
            }
        } catch (e) { console.error('showBartoGrayIntro:', e); }
    };

    // Бой ЗА Барто: три его способности вместо заклинаний Избавителя.
    window.startBartoGrayBattle = function () {
        try {
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) diagScreen.style.background = '';
            window.closeDialogueView(true);
            if (typeof window.startBattle === 'function') window.introThenBattle('cassian_gray','enemy');
            window.battleState.bartoFight = true;
            // В этом бою бьётся БАРТО, а не Избавитель: имя и портрет бойца — его.
            let bN = document.getElementById('battle-player-name');
            if (bN) bN.innerText = 'Барто';
            let pI = document.getElementById('battle-player-icon');
            if (pI) {
                pI.innerHTML = `<img src="icons/sect_barto.png" class="icon-no-frame" style="width:100%; height:100%; border-radius:8px; object-fit:cover; transform: scale(1.05);">`;
                pI.style.boxShadow = '0 0 15px #8899aa';
            }
            if (typeof window.renderBattleSpells === 'function') window.renderBattleSpells();
        } catch (e) { console.error('startBartoGrayBattle:', e); }
    };

    window.bartoGrayVictoryScene = function () {
        try {
            window.battleState.bartoFight = false;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.93)");
            beClear();
            beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Обнимает Барто — впервые за месяцы не пряча лица.) Впервые за последние три месяца я вижу, как ты улыбаешься. Оказывается, ты не разучился.');
            beBtn('...', () => window.showBartoGrayAfter(2));
        } catch (e) { console.error('bartoGrayVictoryScene:', e); }
    };

    window.showBartoGrayAfter = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/sect_lewis.png', '', '#d4af37', 'Старый Льюис', '(Обращается к поверженному Кассиану — негромко и без злобы.) — Кассиан Грей. Либо ты даёшь Клятву Гвендины — ту, что сжигает душу поклявшегося при нарушении, — и покидаешь Ирисмунд навсегда... либо я добью тебя прямо здесь. Выбирай.');
                beBtn('...', () => window.showBartoGrayAfter(3));
            } else if (step === 3) {
                beNarr('(Кассиан молчит долго. Потом — мрачно, как проглатывают раскалённый уголь, — соглашается. Свет Клятвы обвивает его запястья и гаснет.) (Я снова в бальном зале.)');
                beBtn('...', () => window.showBallAuraScene(2));
            }
        } catch (e) { console.error('showBartoGrayAfter:', e); }
    };

    // ==========================================================================
    // === 10. АУРА РУМИСА → ПРАВОСУДИЕ ГВЕНДИНЫ → ПРЫЖОК → КОНЕЦ ПЕРВОГО АКТА ===
    // ==========================================================================

    window.showBallAuraScene = function (step) {
        try {
            beBg(BALL_BG_HALL);
            beClear();
            if (step === 2) {
                beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', window.bartoDead
                    ? '(Внимательно смотрит на вас — дольше, чем позволяют приличия.) — Странно. Аура, которую я от тебя почувствовал... напоминает мне одного человека. По имени... Румис.'
                    : '(Хмыкает — так, будто где-то далеко отозвался шрам. И обращается к вам, и только к вам.) — Аура, которую я почувствовал в этом зале... напоминает мне одного человека. По имени... Румис.');
                beBtn('...', () => window.showBallAuraScene(3));
            } else if (step === 3) {
                beHero('— Ты меня с кем-то путаешь. (Злобно. Слишком злобно для «просто мага в чужом костюме».)');
                beBtn('...', () => window.showBallAuraScene(4));
            } else if (step === 4) {
                beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(Ухмылка. Пальцы уже сплетают печать, воздух звенит от света.) — Повторишь это под «Правосудием Гвендины»? Заклинание простое: душа жертвы заговорит правду — на один вопрос. Или сгорит.');
                beBtn('Прыгнуть в окно', () => window.startBallJumpCutscene(), '#ffd700');
            }
        } catch (e) { console.error('showBallAuraScene:', e); }
    };

    // === Катсцена прыжка: слайд в формате межглавковых переходов
    // (story-container: слева картинка, справа текст; renderStorySlide).
    // Ассет img/cutscenes/ball_jump.jpg ждём от пользователя; пока —
    // фолбэк village.webp. ===
    window.ballJumpData = [
        { img: 'img/cutscenes/ball_jump.jpg', fallback: 'img/village.webp', text: 'Порой бегство — единственный путь, помимо поражения.' }
    ];

    window.startBallJumpCutscene = function () {
        try {
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) {
                storyContainer.style.background = '#000';
                storyContainer.style.display = 'flex';
                storyContainer.style.opacity = '1';
            }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.currentIndex = 0;
            window.activeCutscene = 'ball_jump';
            window.showBallJumpSlide();
        } catch (e) { console.error('startBallJumpCutscene:', e); }
    };

    window.showBallJumpSlide = function () {
        try {
            const data = window.ballJumpData[window.currentIndex];
            if (!data) {
                const storyContainer = document.getElementById('story-container');
                if (storyContainer) {
                    storyContainer.style.display = 'none';
                    storyContainer.style.background = '';
                }
                window.activeCutscene = null;
                const hub = document.getElementById('game-hub');
                if (hub) { hub.style.display = 'flex'; hub.style.opacity = '1'; }
                window.showBallGaldikMonolog(1);
                return;
            }
            window.renderStorySlide(data);
        } catch (e) { console.error('showBallJumpSlide:', e); }
    };

    window.showBallGaldikMonolog = function (step) {
        try {
            // Сцена открывается заново после слайд-катсцены — нужен beBegin.
            if (!beBegin()) return;
            beBg(BALL_BG_HALL);
            beClear();
            if (step === 1) {
                beSay('icons/galdik_ball.png', '', '#d46a6a', 'Галдик', '(У опустевшего окна, самому себе.) — Не могу быть точно уверен, что это он. Аура Румиса, когда мы встречались, была совсем другой. Да и прыгнуть он мог, потому что испугался меня... Я и вправду слегка перегнул палку. В одном я могу быть уверен: аура, которую я почувствовал, — несомненно аура Избавителя. И я непременно докопаюсь до правды. Во имя Галмонда. Во имя Гвендины.');
                beBtn('...', () => window.finishBallAct1());
            }
        } catch (e) { console.error('showBallGaldikMonolog:', e); }
    };

    // Занавес акта 1: затемнение → «КОНЕЦ ПЕРВОГО АКТА» → улицы богатого района.
    window.finishBallAct1 = function () {
        try {
            let veil = document.createElement('div');
            veil.id = 'ball-act1-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 1.2s ease-in; pointer-events:all; display:flex; align-items:center; justify-content:center;';
            const actTitle = (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase('КОНЕЦ ПЕРВОГО АКТА') : 'КОНЕЦ ПЕРВОГО АКТА';
            veil.innerHTML = '<div id="ball-act1-title" style="color:#d4af37; font-family: serif; font-size:1.6rem; letter-spacing:6px; opacity:0; transition: opacity 1.2s;">' + actTitle + '</div>';
            document.body.appendChild(veil);
            setTimeout(() => { veil.style.opacity = '1'; }, 30);
            setTimeout(() => {
                const t = document.getElementById('ball-act1-title');
                if (t) t.style.opacity = '1';
            }, 1500);
            setTimeout(() => {
                window.ballAct1Done = true;
                if (typeof ballAct1Done !== 'undefined') ballAct1Done = true;
                window.ballHeld = true;
                if (typeof ballHeld !== 'undefined') ballHeld = true;
                window.ballPhase = '';
                if (typeof ballPhase !== 'undefined') ballPhase = '';
                window.ballHubActive = false;
                // Канон: прыжок из окна — НОЧЬ бала. Иначе «переждать до утра»
                // ломается об утро (баг прогона 04.10).
                window.ch3TimeOfDay = 'night';
                // АКТ 2, НОЧЬ ПОСЛЕ БАЛА: город заперт до перемотки на утро
                // (story_act2.js: дом закрыт, лавки заперты, в одиночку — нельзя).
                window.act2NightLock = true;
                if (typeof act2NightLock !== 'undefined') act2NightLock = true;
                const d = document.getElementById('dialogue-screen');
                if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
                let nav = document.querySelector('.bottom-nav');
                if (nav) nav.style.display = 'flex';
                let menu = document.querySelector('#tab-main .menu-list');
                if (menu) menu.style.display = '';
                if (typeof updateMainCards === 'function') updateMainCards();
                beSave();
                setTimeout(() => {
                    const tt = document.getElementById('ball-act1-title');
                    if (tt) tt.style.opacity = '0';
                    // Затемнение пропадает — и ВОЗВРАЩАЕТСЯ: акт 2 открывает
                    // диалог с Таинственным духом (story_act2.js).
                    veil.style.transition = 'opacity 1.5s ease-out';
                    veil.style.opacity = '0';
                    setTimeout(() => {
                        veil.style.transition = 'opacity 0.8s ease-in';
                        veil.style.opacity = '1';
                        setTimeout(() => {
                            if (typeof window.startAct2SpiritScene === 'function') window.startAct2SpiritScene();
                            else veil.remove();
                        }, 850);
                    }, 1500);
                }, 2600);
            }, 2200);
        } catch (e) { console.error('finishBallAct1:', e); }
    };

})();
