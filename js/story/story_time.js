// ============================================================================
// ГЛАВА 3 «ИРИСМУНД»: СМЕНА ВРЕМЕНИ СУТОК (2026-09-28).
// Четыре эпизода: утро → день → вечер → ночь (цикл, счётчик дней ch3DayCount).
// ch3TimeOfDay / ch3DayCount — полный цикл сейва в state.js.
// РАСПИСАНИЕ NPC: горожане (особняк, богатый район) спят НОЧЬЮ; жители окраин
// (сектанты «Лишённых света», старый алхимик) отсыпаются ДНЁМ — активны утром,
// вечером и ночью. Монстров лесов расписание не касается.
// ВРЕМЯ ДВИГАЮТ: дорога богатый район ⇄ окраины (+2 эпизода — канонный пример:
// вышел из дома днём, на окраинах ночь), каждый бой за пределами города (+1),
// тайная калитка особняка (+1, тропа мимо стражи). «Пропустить время» в меню
// персонажа — бесплатно вперёд до выбранного эпизода. Вход/выход из домов и
// хабов время не тратит.
// АНТИ-ТРОЛЛЬ: челночные прыжки между районами не крутят часы — возврат в
// район, откуда только что ушёл (без боя/диалога/крафта между переходами),
// проходит бесплатно; любое действие (ch3MarkAction — вызывается из hooks.js
// на setDialoguePortrait, из крафта, из пропуска времени) или ход времени
// сбрасывает «челночную цепочку».
// НИЖНИЙ ИРИСМУНД (квест «Тень над графом»): переходы между тремя районами —
// ch3GoDistrict(dest) (Верхний⇄Нижний = 1 эп., Нижний⇄окраины = 2 эп.,
// Верхний⇄окраины = старый ch3DoCityTransition с воротами). Расписание
// Нижнего: Лориан — утром/вечером/ночью (днём спит), богадельня — утром и
// днём, спуск в цистерны — только ночью. МЯГКИЙ ДЕДЛАЙН БАЛА: ballDay —
// если день бала наступил, а граф не встал (countRisen), бал проходит без
// выздоровления (ballHeld), квест помечается провалом в журнале, но игра
// продолжается и лекарство можно сварить позже.
// Файл грузится после story_manor.js. Новые NPC гейтить через
// ch3IsCityAwake()/ch3IsOutskirtsAwake(); ui_core зовёт клик-хелперы ниже.
// ============================================================================

(function () {

    const _epSvg = (paths) => `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
    const EPISODES = [
        { id: 'morning', label: 'Утро', icon: _epSvg('<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 4v3M4.9 9.4l2.1 2.1M19.1 9.4L17 11.5"/>') },
        { id: 'day',     label: 'День', icon: _epSvg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>') },
        { id: 'evening', label: 'Вечер', icon: _epSvg('<path d="M3 16h18M6.5 16a5.5 5.5 0 0 0 11 0M6 20h12M12 4l-1.4 4M4.9 7.4l3 2.3M19.1 7.4l-3 2.3"/>') },
        { id: 'night',   label: 'Ночь', icon: _epSvg('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>') }
    ];
    window.CH3_EPISODES = EPISODES;

    // Эпизод-стоимость — единственная точка настройки баланса времени.
    const COST_ROAD = 2;              // богатый район ⇄ окраины; окраины ⇄ Нижний Ирисмунд
    const COST_SECRET_GATE = 1;       // тайная калитка особняка
    const COST_WILDERNESS_BATTLE = 1; // бой за пределами города (исп. в combat_end)
    const COST_LOWER_ROAD = 1;        // богатый район ⇄ Нижний Ирисмунд

    // Дорога через Нижний Ирисмунд (квест «Тень над графом»): замена
    // бинарного ch3DoCityTransition для маршрутов с участием Нижнего.
    // Стоимости: Верхний⇄Нижний = 1, Нижний⇄окраины = 2, Верхний⇄окраины = 2
    // (последняя — старый бинарный переход с воротами и зельем невидимости).
    // Нижний город — внутри стен, ворот для него не нужно; к окраинам из
    // Нижнего ведут проломы в гнилой стене (без стражи). Анти-тролль bounce
    // работает так же, как на старой дороге.
    window.ch3GoDistrict = function (dest) {
        try {
            if (window.currentLocation !== 'irismond') return;
            // АКТ 2, НОЧЬ ПОСЛЕ БАЛА: в одиночку по тёмному городу — нельзя
            // (свечные ножи помнят лица); только пережидание (story_act2.js).
            if (window.act2NightLock) {
                if (typeof window.startAct2TravelWarning === 'function') window.startAct2TravelWarning();
                return;
            }
            const from = (window.irismondDistrict === 'lower') ? 'lower' : ((window.irismondDistrict === 'outskirts') ? 'outskirts' : ((window.irismondDistrict === 'castle') ? 'castle' : 'rich'));
            const destN = (dest === 'lower' || dest === 'outskirts' || dest === 'castle') ? dest : 'rich';
            if (destN === from) return;
            // АКТ 2: замок Вистерионов — отдельная локация (связь с rich).
            // Чеклист 3.5 (16.10): направление ЗАМОК → НИЖНИЙ не входит в эту
            // бесплатную ветку — иначе обходилась проверка допуска (line 92)
            // и тратился на телепорт изгнанного с тостом «богатый район».
            if (destN === 'castle' || (from === 'castle' && destN !== 'lower' && destN !== 'outskirts')) {
                if (from === 'castle' && destN !== 'castle'
                    && window.castleRiddleDeadline && !window.castleExpelled && !window.act2FinaleDone) {
                    if (typeof window.startCastleLeaveWarning === 'function') window.startCastleLeaveWarning(destN);
                    return;
                }
                window.irismondDistrict = destN;
                window.ch3LastTransOrigin = from;
                // Канон 05.10: замок — «за кварталом» богатого района, дорога
                // пешая и времени НЕ ест (таймер тайны замка не жжётся на коммьюте).
                if (typeof window.showLootAlert === 'function') {
                    window.showLootAlert(`<b>${destN === 'castle' ? 'Вы подошли к недостроенному замку Вистерионов' : 'Вы вернулись в богатый район'}</b><br><small>Пешком за квартал — времени почти не заняло.</small>`);
                }
                // Канон 05.10: первое прибытие встречает игрока «его» ярусом —
                // архитектора в гостевых покоях, каменщика в спальне рабочих.
                // АКТ 3 (флуд): актовые 2-е сцены не запускаем — замок принадлежит
                // засаде Елены / церкви.
                if (destN === 'castle' && !window.act3LightFlood && typeof window.castleMaybeFirstTierIntro === 'function') {
                    window.castleMaybeFirstTierIntro();
                }
                // БАГ (аудит 20.10): ветка «замок» меняла район, но НЕ перерисовывала
                // карточки и НЕ сохраняла сейв. Игрок оставался на карточках
                // богатого района, а повторный клик упирался в
                // `if (destN === from) return;` (мёртвая кнопка, тихий no-op).
                // Работало только первое посещение — случайно, через авто-интро
                // яруса (closeTierHub зовёт updateMainCards).
                if (typeof window.updateMainCards === 'function') { try { window.updateMainCards(); } catch (eU) { console.error(eU); } }
                if (typeof window.saveGame === 'function') { try { window.saveGame(); } catch (eS) { console.error(eS); } }
                return;
            }
            // === ДОПУСК В НИЖНИЙ ИРИСМУНД (канон 02.10): выгнанному бароном
            // весь город закрыт. Пропуск — «прошёл ворота по воле Алисии»
            // (irismondGateResult='passed') или разрешение на пребывание
            // (gateOpen: слово Каспара / выполненное дело барона). ===
            if (destN === 'lower' && window.irismondGateResult !== 'passed' && !window.gateOpen && !window.act3LightFlood) {
                if (typeof window.showLootAlert === 'function') {
                    window.showLootAlert(`<b>Нижний Ирисмунд за стеной</b><br><small>А стены для вас пока закрыты: у ворот приказ — «выгнанного не впускать». Нужен допуск на пребывание в городе: пусть за вас замолвят слово (дом Ирисмундов) — или решите дело с бароном.</small>`);
                }
                return;
            }
            // Верхний ⇄ окраины — прежний переход со всей логикой ворот.
            if (from !== 'lower' && destN !== 'lower') {
                window.ch3DoCityTransition();
                return;
            }
            const bounced = (destN === window.ch3LastTransOrigin);
            if (bounced) {
                window.irismondDistrict = destN;
                window.ch3LastTransOrigin = from;
                if (typeof window.showLootAlert === 'function') {
                    window.showLootAlert(`<b>Знакомая дорога</b><br><small>Вы только что прошли её — время почти не сдвинулось.</small>`);
                }
                if (typeof window.updateMainCards === 'function') { try { window.updateMainCards(); } catch (eU) { console.error(eU); } }
                if (typeof window.saveGame === 'function') { try { window.saveGame(); } catch (eS) { console.error(eS); } }
                return;
            }
            window.irismondDistrict = destN;
            window.ch3LastTransOrigin = from;
            const destLabel = { lower: 'Нижний Ирисмунд', rich: 'богатый район', outskirts: 'окраины' }[destN] || destN;
            window.ch3TravelAdvance(destN === 'lower' ? 'Вы спустились в Нижний Ирисмунд' : 'Вы добрались до ' + destLabel);
        } catch (e) { console.error('ch3GoDistrict:', e); }
    };

    // === ВРЕМЯ ДОРОГИ (канон 01.10): «эпизоды-заглушки» заменены временем
    // ПРИБЫТИЯ — маршрут не важен (и богатый⇄Нижний, и окраины⇄Верхний).
    // Утром вышел — к полудню на месте; днём — к вечеру; вечером — дорога
    // ложится через всю ночь, прибытие утром (день +1); ночью — дороги те же,
    // прибудешь ночью же (ночные окраины/цистерны остаются доступны). ===
    window.ch3TravelShift = function () {
        switch (EPISODES[window.ch3TimeIndex()].id) {
            case 'morning': return { delta: 1, word: 'днём',    journey: 'Вы вышли утром — дорога заняла остаток утра' };
            case 'day':     return { delta: 1, word: 'вечером', journey: 'Вы вышли днём — на месте будете к вечеру' };
            // 13.12: вечер больше не проглатывает всю ночь (+2), иначе в нужный
            // район нельзя было попасть НОЧЬЮ (ночной спуск в цистерны недоступен).
            case 'evening': return { delta: 1, word: 'ночью',   journey: 'Вы вышли вечером — к ночи будете на месте' };
            case 'night':   return { delta: 0, word: 'ночью',   journey: 'Вы вышли ночью — ночью дороги и приведут' };
        }
        return { delta: 1, word: 'днём', journey: 'Вы вышли утром' };
    };
    window.ch3TravelHint = function () { return window.ch3TravelShift().word; };
    window.ch3TravelAdvance = function (title, extra) {
        try {
            const sh = window.ch3TravelShift();
            if (sh.delta > 0) window.ch3AdvanceTime(sh.delta, { silent: true });
            // БАГ (аудит 20.10): ночью ch3TravelShift() отдаёт delta:0 → ch3AdvanceTime
            // не вызывается → updateMainCards()/saveGame() (единственные места
            // перерисовки/сохранения в пути) не выполнялись. Район менялся, но
            // карточки оставались от прежнего, а повторный клик давал тихий no-op
            // (`destN === from`) — шаг флуд-маршрута акта 3 «окраины → Нижний»
            // не проходился. Обновляем карточки и сейв БЕЗУСЛОВНО.
            if (sh.delta <= 0) {
                if (typeof window.updateMainCards === 'function') { try { window.updateMainCards(); } catch (eU) { console.error(eU); } }
                if (typeof window.saveGame === 'function') { try { window.saveGame(); } catch (eS) { console.error(eS); } }
            }
            const ep = EPISODES[window.ch3TimeIndex()];
            if (typeof window.showLootAlert === 'function') {
                // Переводим каждый кусок отдельно: подряд идущие ${...} иначе
                // нельзя однозначно разбить регулярным шаблоном.
                const tr = (s) => (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase(s) : s;
                const dayPart = (window.ch3DayCount || 1) > 1 ? ' · День ' + window.ch3DayCount : '';
                window.showLootAlert(`<b>${title}</b><br><small>${tr(sh.journey)}${tr(' — вы прибудете ')}${tr(sh.word)}: ${ep.icon} ${tr(ep.label).toLowerCase()}${tr(dayPart)}${extra || ''}</small>`);
            }
        } catch (e) { console.error('ch3TravelAdvance:', e); }
    };

    window.ch3TimeIndex = function () {
        let i = EPISODES.findIndex(e => e.id === (window.ch3TimeOfDay || 'morning'));
        return i < 0 ? 0 : i;
    };

    // Прогул ночи (канон 06.10): при переходе суток каменщик, НЕ ночевавший
    // в замке, получает прогул; три — увольнение (двери Вистерионов закрыты).
    window.castleNightAbsenceCheck = function () {
        try {
            if (!window.act2MasonEnrolled || window.act2ArchitectAgreed || !window.castleForemanMet) return;
            if (window.castleExpelled) return;
            // Пока Лина не пришла в замок (4 осколка, правка 18.10) увольнение
            // за ночные прогулы ещё грозит; после её прихода — нет.
            if (window.castleLinaArrived) return;
            const atCastle = window.currentLocation === 'irismond' && window.irismondDistrict === 'castle';
            if (atCastle) return;
            window.castleNightAbsences = (window.castleNightAbsences || 0) + 1;
            if (typeof castleNightAbsences !== 'undefined') castleNightAbsences = window.castleNightAbsences;
            if (typeof saveGame === 'function') saveGame();
            if (window.castleNightAbsences >= 3) {
                // Канонический путь изгнания со сценой, а не прямой скачок в акт 3.
                if (typeof window.castleExpel === 'function') window.castleExpel('absence');
                if (!window.castleExpelled) {
                    // Фолбэк: сцену начать не удалось (бой/диалог) — ветка изгнания должна существовать.
                    window.castleExpelled = true;
                    if (typeof castleExpelled !== 'undefined') castleExpelled = true;
                    window.castleRiddlesFailed = true;
                    if (typeof castleRiddlesFailed !== 'undefined') castleRiddlesFailed = true;
                    window.linaCallPending = true;
                    if (typeof linaCallPending !== 'undefined') linaCallPending = true;
                    window.act2FinaleDone = true;
                    if (typeof act2FinaleDone !== 'undefined') act2FinaleDone = true;
                    if (typeof saveGame === 'function') saveGame();
                    if (typeof window.showLootAlert === 'function') {
                        window.showLootAlert(`<b>Договор расторгнут</b><br><small>Третий раз тебя нет на стройке ночью: работник, который шляется непонятно где, Блэксвиту не нужен. Двери Вистерионов закрылись за твоей спиной.</small>`);
                    }
                }
                if (window.linaCallPending && !window.linaTrained && typeof window.linaCrystalCall === 'function') {
                    setTimeout(() => window.linaCrystalCall(), 2600);
                }
                if (typeof window.updateMainCards === 'function') { try { window.updateMainCards(); } catch (eU) { console.error(eU); } }
            } else if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Замок остался без тебя на ночь</b><br><small>Работник, который шляется непонятно где, теряет доверие. Прогулов ночи: ${window.castleNightAbsences} из 3.</small>`);
            }
        } catch (e) { console.error('castleNightAbsenceCheck:', e); }
    };
    window.ch3TimeLabel = function () { return EPISODES[window.ch3TimeIndex()].label; };
    window.ch3TimeIcon = function () { return EPISODES[window.ch3TimeIndex()].icon; };
    // Города спят ночью (индекс 3), окраины — днём (индекс 1).
    window.ch3IsCityAwake = function () { return window.ch3TimeIndex() !== 3; };
    window.ch3IsOutskirtsAwake = function () { return window.ch3TimeIndex() !== 1; };

    // Ход времени на N эпизодов вперёд. silent — без собственного тоста
    // (вызывающий вплетает время в свой alert, как combat_end на фарме).
    window.ch3AdvanceTime = function (steps, opts) {
        try {
            steps = Math.max(0, steps | 0);
            if (steps <= 0) return;
            let i = window.ch3TimeIndex();
            let day = (typeof window.ch3DayCount === 'number' && window.ch3DayCount >= 1) ? window.ch3DayCount : 1;
            const prevDay = day;
            i += steps;
            while (i > 3) { i -= 4; day++; }
            window.ch3TimeOfDay = EPISODES[i].id;
            window.ch3DayCount = day;
            // Ночь вне замка (канон 06.10): три прогула ночи — увольнение каменщика.
            // День 16 при <4 осколках — изгнание по дедлайну (канон 08.10).
            if (day > prevDay) {
                window.castleNightAbsenceCheck();
                if (typeof window.castleDeadlineExpelCheck === 'function') window.castleDeadlineExpelCheck();
            }
            window.ch3LastTransOrigin = null; // ход времени сбрасывает челночную цепочку
            // === МЯГКИЙ ДЕДЛАЙН БАЛА (квест «Тень над графом»): день бала
            // наступил, а граф ещё не встал — бал ПЕРЕНОСЯТ (не отменяют):
            // сюжет продолжается в любом случае, снадобье ещё можно сварить —
            // тогда бал сыграется с графом на ногах (журнал помечает провал).
            // БАГ (аудит 20.10): ballDay мог быть выставлен и БЕЗ объявления бала
            // (story_manor.js: +12/+6 дней от снадобья/лечения), и тогда мягкий
            // дедлайн «переносил» несуществующий бал: ballHeld=true → журнал
            // закрывал ветку бала как провал, а bartoDead раскрывался ДО бала.
            // Теперь перенос срабатывает только для объявленного бала. ===
            if (window.ballAnnounced && window.ballDay > 0 && !window.countRisen && !window.ballHeld && day >= window.ballDay) {
                window.ballHeld = true;
                if (typeof ballHeld !== 'undefined') ballHeld = true;
                if (window.bartoStage && window.bartoStage !== 'done') {
                    window.bartoDead = true;
                    if (typeof bartoDead !== 'undefined') bartoDead = true;
                    window.bartoCassianPending = true;
                }
                if (typeof saveGame === 'function') saveGame();
                if (typeof window.showLootAlert === 'function') {
                    window.showLootAlert(`<b>Бал-маскарад — сегодня</b><br><small>Граф так и не встал. Дом Ирисмундов не отменил приём: гости съезжаются, а хозяин будет принимать в кресле. Лекарство ещё можно сварить — но бал уже не остановить.</small>`);
                }
            }
            if (!opts || !opts.silent) {
                if (typeof window.showLootAlert === 'function') {
                    window.showLootAlert(`${EPISODES[i].icon} <b>${EPISODES[i].label}</b><br><small>Время суток сменилось${day > 1 ? ' · День ' + day : ''}</small>`);
                }
            }
            if (typeof window.saveGame === 'function') { try { window.saveGame(); } catch (eS) { console.error(eS); } }
            if (typeof window.updateMainCards === 'function') { try { window.updateMainCards(); } catch (eU) { console.error(eU); } }
            if (typeof window.updateDynamicBackground === 'function') { try { window.updateDynamicBackground(); } catch (eB) { console.error(eB); } }
            if (typeof window.ch3UpdateTimeMenu === 'function') window.ch3UpdateTimeMenu();
        } catch (e) { console.error('ch3AdvanceTime:', e); }
    };

    // «Живое» действие (диалог, крафт...) сбрасывает челночную цепочку.
    window.ch3MarkAction = function () { window.ch3LastTransOrigin = null; };

    // Дорога между частями города (карточка перехода в хабе Ирисмунда).
    // Врата города: обратно (окраины → богатый район) стража пускает либо
    // «своих» (слово повара Каспара, cookDelivered), либо выпившего зелье
    // невидимости (1 шт. за проход). Мгновенный челночный возврат (bounce)
    // бесплатен и без расхода зелья.
    window.ch3DoCityTransition = function () {
        try {
            if (window.currentLocation !== 'irismond') return;
            const origin = (window.irismondDistrict === 'outskirts') ? 'outskirts' : 'rich';
            const dest = (origin === 'rich') ? 'outskirts' : 'rich';
            const bounced = (dest === window.ch3LastTransOrigin);
            let invisUsed = false;
            // Ворота Ирисмунда держат Избавителя В ОБЕ стороны, пока дело не
            // улажено (gateOpen: Каспар словом перед бароном либо выполненная
            // баронская задача). На время баронской задачи (baronGateQuestActive)
            // стража пропускает — таков приказ барона Штейзера. Вход — только
            // просочившись с зельем невидимости; челночный bounce — бесплатен.
            let smuggleNote = '';
            if (!bounced && !window.gateOpen && !window.baronGateQuestActive) {
                if (dest === 'rich') {
                    if (window.gateSmuggled) {
                        // === Контрабандный маршрут (канон 01.10): первый удачный
                        // проход с зельем запомнил слепые зоны патрулей — дальше
                        // инквизиторы проходятся без зелий. ===
                        smuggleNote = '<br>Слепые зоны патрулей вы знаете наизусть — инквизиция смотрит сквозь вас.';
                    } else {
                        const pInvGate = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                        pInvGate.consumables = pInvGate.consumables || {};
                        if ((pInvGate.consumables['potion_invisibility'] || 0) > 0) {
                            pInvGate.consumables['potion_invisibility']--;
                            if (typeof saveGame === 'function') { try { saveGame(); } catch (eS) { console.error(eS); } }
                            invisUsed = true;
                            window.gateSmuggled = true;
                            if (typeof gateSmuggled !== 'undefined') gateSmuggled = true;
                            smuggleNote = '<br>Зелье невидимости выпито у ворот: стража смотрела сквозь вас.<br>Ход запомнился — больше зелья не нужно.';
                        } else {
                            window.ch3GateGuardScene(false);
                            return;
                        }
                    }
                } else if (window.drunkInsultDone) {
                    // Выход перекрыт ТОЛЬКО в пьяной ветке (канон: «в противном
                    // случае через ворота на окраины не пустят») — до задачи барона.
                    // В доброй ветке выход свободен: варево для Каспара добывается
                    // за стенами, иначе квест soft-lock.
                    window.ch3GateGuardScene(true);
                    return;
                }
            }
            if (bounced) {
                // Анти-тролль: мгновенный возврат туда, откуда только что ушёл.
                window.irismondDistrict = dest;
                window.ch3LastTransOrigin = origin;
                if (typeof window.showLootAlert === 'function') {
                    window.showLootAlert(`<b>Знакомая дорога</b><br><small>Вы только что прошли её — время почти не сдвинулось.</small>`);
                }
                if (typeof window.updateMainCards === 'function') { try { window.updateMainCards(); } catch (eU) { console.error(eU); } }
                if (typeof window.saveGame === 'function') { try { window.saveGame(); } catch (eS) { console.error(eS); } }
                return;
            }
            window.irismondDistrict = dest;
            window.ch3LastTransOrigin = origin;
            window.ch3TravelAdvance(dest === 'outskirts' ? 'Вы добрались до окраин' : 'Вы вернулись в богатый район', smuggleNote);
        } catch (e) { console.error('ch3DoCityTransition:', e); }
    };

    // === СТРАЖА У ВОРОТ: сцена для игрока, которого ворота не пускают.
    // fromInside=true — игрок внутри и стража не выпускает на окраины
    // (есть опция «позволить себя выпроводить»). Здесь же — кости: способ
    // добыть «Опьяняющее зелье» (фляга стражи). ===
    window.ch3GateGuardScene = function (fromInside) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.style.display = 'flex';
            diagScreen.style.opacity = '1';
            diagScreen.style.background = ''; // сцена у ворот — без фона предыдущей сцены
            window.showGateGuardStep(1, !!fromInside);
        } catch (e) { console.error('ch3GateGuardScene:', e); }
    };

    window.showGateGuardStep = function (step, fromInside) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const gPortrait = document.getElementById('dlg-portrait');
            if (gPortrait) gPortrait.style.opacity = '0';

            if (step === 1) {
                if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
                if (text) text.innerText = (fromInside
                    ? 'У ворот — те самые серые мантии. «Куда собрался? — старший кладёт ладонь на древко. — Приказа о тебе не было. Стой тут или убирайся в город». Напарник лениво гремит костями в пригоршне.'
                    : 'У ворот — те самые серые мантии, что стащили вас с повозки' + (window.irismondGateResult === 'exiled' ? ' и вышвырнули прочь' : ' ещё при прибытии') + '. «Опять ты? — щурится старший. — Для тебя здесь ворот нет. И не мелькай, а то на столб насажаем». Его напарник, впрочем, уже третий раз зевает и гремит костями в пригоршне.');

                let gold = (typeof playerGold !== 'undefined') ? playerGold : (window.playerGold || 0);
                if (gold >= 50) {
                    let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                    btn.innerText = 'Сыграть с ними в кости (50 золота)';
                    btn.onclick = () => window.ch3GateDiceRoll(fromInside); options.appendChild(btn);
                } else {
                    let btnNo = document.createElement('button'); btnNo.className = 'dialogue-btn';
                    btnNo.innerText = 'Костей не выйдет — нет 50 золота';
                    btnNo.onclick = () => {}; options.appendChild(btnNo);
                }
                if (fromInside) {
                    let btnOut = document.createElement('button'); btnOut.className = 'dialogue-btn'; btnOut.style.color = '#ff9d5c';
                    btnOut.innerText = '(Позволить страже выпроводить себя на окраины)';
                    btnOut.onclick = () => window.ch3GateEject(); options.appendChild(btnOut);
                }
                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            }
        } catch (e) { console.error('showGateGuardStep:', e); }
    };

    // Стража выпроваживает Избавителя за ворота (без траты времени).
    window.ch3GateEject = function () {
        try {
            window.irismondDistrict = 'outskirts';
            window.ch3LastTransOrigin = null;
            const d = document.getElementById('dialogue-screen');
            if (d) d.style.background = '';
            window.closeDialogueView(true);
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Стража выпроваживает вас за ворота</b><br><small>«И не мелькай!» — вслед летят комья грязи. До хижины алхимика — рукой подать.</small>`);
            }
            if (typeof window.updateMainCards === 'function') { try { window.updateMainCards(); } catch (eU) { console.error(eU); } }
            if (typeof window.saveGame === 'function') { try { window.saveGame(); } catch (eS) { console.error(eS); } }
        } catch (e) { console.error('ch3GateEject:', e); }
    };

    // Кости со стражей: ставка 50 золота, шанс 50% — выигрыш: их фляга
    // («Опьяняющее зелье» ×1). Проигрыш: золото уходит страже.
    window.ch3GateDiceRoll = function (fromInside) {
        try {
            if (typeof playerGold === 'undefined') return;
            if (playerGold < 50) {
                if (typeof showLootAlert === 'function') showLootAlert(`<b>Не хватает золота!</b><br><small>Ставка — 50 золота.</small>`);
                return;
            }
            playerGold -= 50;
            if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
            if (Math.random() < 0.5) {
                const pInvD = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                pInvD.consumables = pInvD.consumables || {};
                pInvD.consumables['potion_drunk'] = (pInvD.consumables['potion_drunk'] || 0) + 1;
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>ВЫИГРЫШ!</b><br><br>Кости ложатся один к одному. Стража глухо матерится и суёт вам свою флягу.<br><br><b>Опьяняющее зелье</b> ×1`);
                }
            } else {
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>ПРОИГРЫШ</b><br><br>Кости не ваши сегодня. 50 золота перекочёвывают в пригоршню стражника.<br><small>Можно попробовать ещё раз.</small>`);
                }
            }
            if (typeof saveGame === 'function') { try { saveGame(); } catch (eS) { console.error(eS); } }
            window.showGateGuardStep(1, !!fromInside);
        } catch (e) { console.error('ch3GateDiceRoll:', e); }
    };

    // === БАРОН ШТЕЙЗЕР (пьяная ветка): «к барону придётся идти лично» —
    // небольшая побочка. Задача: убить тварь за стеной (любой фарм-бой);
    // пока задача активна, стража пропускает в обе стороны (приказ барона). ===
    window.ch3BaronClick = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.style.display = 'flex';
            diagScreen.style.opacity = '1';
            diagScreen.style.background = '';
            // Пьяная ветка (ворота закрыты) — задача барона; иначе — обычный визит.
            if (window.drunkInsultDone && !window.gateOpen) {
                window.showBaronGateStep(1);
            } else {
                window.showBaronGateStep(30);
            }
        } catch (e) { console.error('ch3BaronClick:', e); }
    };

    window.showBaronGateStep = function (step) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const bPortrait = document.getElementById('dlg-portrait');
            if (bPortrait) bPortrait.style.opacity = '0';

            if (step === 1) {
                window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#8fa3c8');
                if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
                if (window.baronGateQuestActive) {
                    if (text) text.innerText = 'Тварь у стены всё ещё дышит, наёмник. Иди и покажи, чего стоишь.';
                    let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
                    btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
                    return;
                }
                if (text) text.innerText = 'Ты. После истории в доме Ирисмундов у тебя хватает дерзости являться ко мне?.. Девочка за тебя заступилась — единожды. Второй раз не проси.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn';
                btn.innerText = '(Настаивать: город держит вас в воротах, как пленника)';
                btn.onclick = () => window.showBaronGateStep(2); options.appendChild(btn);

                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            } else if (step === 2) {
                window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#8fa3c8');
                if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
                if (text) text.innerText = 'Хм... Стража жалуется: у южной стены завелась тварь — режет курьеров и скот. Солдаты на дежурстве, наёмники дороги. Убьёшь тварь за стеной — прикажу страже забыть твоё лицо. Нет — и не приходи. Пока идёт дело, у ворот тебя пропустят: моё слово.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = '(Принять задачу)';
                btn.onclick = () => window.acceptBaronGateQuest(); options.appendChild(btn);

                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            } else if (step === 30) {
                // === Обычный визит к барону (комендант, воспитатель Алисии) ===
                window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#8fa3c8');
                if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
                if (text) text.innerText = window.gateOpen
                    ? 'Стража доносит, что ты больше не мелькаешь где попало. Хороший знак. Алисия отзывается о тебе тепло — не знал, что девочка способна привязаться к кому-то, кроме лошадей.'
                    : 'Итак, гость дома Ирисмундов. Алисия отзывается о тебе тепло — не знал, что девочка способна привязаться к кому-то, кроме лошадей. Пока город терпит тебя. Не давай ему повода.';

                if (window.lucianQuestActive && !window.lucianTestSubject) {
                    let btnS = document.createElement('button'); btnS.className = 'dialogue-btn'; btnS.style.color = '#9fd8ff';
                    btnS.innerText = '(Попросить отважного солдата гарнизона для опыта Люциана)';
                    btnS.onclick = () => window.showBaronGateStep(31); options.appendChild(btnS);
                }
                let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
                btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
            } else if (step === 31) {
                window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#8fa3c8');
                if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
                if (text) text.innerText = 'Магу-недоучку — солдата гарнизона?.. (Смотрит долго.) Хм. У ротного как раз есть один, который за прошлый месяц вызвался проверить на себе и новые сапоги, и подозрительное вино. Идеальный кандидат. Отряди его твоему магу.';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = '(Вернуться к Люциану с солдатом)';
                btn.onclick = () => window.agreeBaronSoldier(); options.appendChild(btn);
            }
        } catch (e) { console.error('showBaronGateStep:', e); }
    };

    // Солдат гарнизона испытывает посох Ослепения Люциана (способ 1 из 3).
    window.agreeBaronSoldier = function () {
        try {
            window.lucianTestSubject = 'soldier';
            if (typeof lucianTestSubject !== 'undefined') lucianTestSubject = 'soldier';
            if (typeof saveGame === 'function') saveGame();
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) diagScreen.style.background = '';
            window.closeDialogueView(true);
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Солдат отряжен</b><br><small>Отважный (и очень доверчивый) боец гарнизона отправлен в лавку Люциана подопытным. Люциан ждёт.</small>`);
            }
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('agreeBaronSoldier:', e); }
    };

    window.acceptBaronGateQuest = function () {
        try {
            window.baronGateQuestActive = true;
            if (typeof baronGateQuestActive !== 'undefined') baronGateQuestActive = true;
            if (typeof saveGame === 'function') saveGame();
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) diagScreen.style.background = '';
            window.closeDialogueView(true);
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>ЗАДАЧА БАРОНА</b><br><br>Убейте любую тварь в лесах за стенами — и стража по приказу барона перестанет вас задерживать.<br><small>Пока задача активна, ворота пропускают в обе стороны.</small>`);
            }
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('acceptBaronGateQuest:', e); }
    };

    // Тайная калитка особняка: короткая тропа к хижине алхимика.
    window.ch3UseSecretGate = function () {
        try {
            window.irismondDistrict = 'outskirts';
            window.ch3TravelAdvance('Вы просочились через тайную калитку');
        } catch (e) { console.error('ch3UseSecretGate:', e); }
    };

    // «Пропустить время» (меню персонажа): вперёд до начала выбранного эпизода.
    window.ch3SkipTimeTo = function (targetId) {
        try {
            const t = EPISODES.findIndex(e => e.id === targetId);
            if (t < 0) return;
            const steps = (t - window.ch3TimeIndex() + 4) % 4;
            if (steps === 0) return;
            window.ch3AdvanceTime(steps);
        } catch (e) { console.error('ch3SkipTimeTo:', e); }
    };

    // === Клик-хелперы карточек с гейтом расписания (использует ui_core) ===

    window.ch3NannyClick = function () {
        if (!window.ch3IsCityAwake()) {
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Элеонора спит</b><br><small>Горожане ложатся с закатом. Загляните утром, днём или вечером.</small>`);
            }
            return;
        }
        if (typeof window.startNannyTalk === 'function') window.startNannyTalk();
    };

    window.ch3SectantClick = function (stepId) {
        if (!window.ch3IsOutskirtsAwake()) {
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Сектанты отсыпаются</b><br><small>Днём развалины пусты. «Лишённые света» на ногах утром, вечером и ночью.</small>`);
            }
            return;
        }
        if (typeof window.showSectStep === 'function') window.showSectStep(stepId);
    };

    window.ch3SectEntry = function () {
        // === ВОРОНКА ЗНАКОМСТВА (06.10): пока игрок не прочёл записку на
        // запертой двери алхимика, хижину культистов он открывать не решится. ===
        if (!window.sectIntroDone && !window.alchemistDoorSeen) {
            if (typeof window.sectHutBlocked === 'function') window.sectHutBlocked();
            return;
        }
        if (!window.sectIntroDone) {
            if (typeof window.startSectMeeting === 'function') window.startSectMeeting();
            return;
        }
        // Квест «Проверить сектантов» (акт 2): визит в хижину закрывает его.
        if (window.act2MorningDone && !window.act2SectChecked) {
            window.act2SectChecked = true;
            if (typeof act2SectChecked !== 'undefined') act2SectChecked = true;
            if (typeof saveGame === 'function') saveGame();
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Квест выполнен: «Проверить сектантов»</b><br><small>«Лишённые света» живы — и, кажется, ждали тебя.</small>`);
            }
        }
        if (!window.ch3IsOutskirtsAwake()) {
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>В развалинах тихо</b><br><small>Сектанты отсыпаются после ночных дел. Загляните утром, вечером или ночью.</small>`);
            }
            return;
        }
        if (typeof window.openSectHub === 'function') window.openSectHub();
    };

    window.ch3AlchemistClick = function () {
        // === ВОРОНКА ЗНАКОМСТВА (06.10): первая дверь окраин, которую игрок
        // пробует, — алхимика. Она заперта запиской «Я дома у друзей» —
        // и именно она даёт повод заглянуть в хижину культистов. ===
        if (!window.sectIntroDone && !window.alchemyUnlocked) {
            if (typeof window.alchemistDoorNote === 'function') window.alchemistDoorNote();
            return;
        }
        if (!window.ch3IsOutskirtsAwake()) {
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Мастерская заперта</b><br><small>Старик отсыпается после ночной варки. Он на ногах утром, вечером и ночью.</small>`);
            }
            return;
        }
        // Роутинг: первое знакомство → предложение основного квеста (повар) →
        // повторный разговор (варка за эссенции, меню алхимии).
        if (!window.alchemyUnlocked) {
            if (typeof window.startAlchemistMeeting === 'function') window.startAlchemistMeeting();
            return;
        }
        // Квест «Тень над графом»: разгадать хворь графа → отправить к Лориану
        // (открывает Нижний Ирисмунд). Играется раньше побочного квеста повара.
        if (window.countCureStage === 'diagnosis' && typeof window.startAlchemistDiagnosis === 'function') {
            window.startAlchemistDiagnosis();
            return;
        }
        if (window.countCureStage === 'lowerOpen' && !window.lowerDistrictOpen && typeof window.startAlchemistLorianRoute === 'function') {
            window.startAlchemistLorianRoute();
            return;
        }
        if (!window.cookQuestStarted) {
            if (typeof window.startCookQuestDialogue === 'function') window.startCookQuestDialogue();
            return;
        }
        if (typeof window.alchemistFollowTalk === 'function') window.alchemistFollowTalk();
        else if (typeof window.openAlchemyHub === 'function') window.openAlchemyHub();
    };

    // === НИЖНИЙ ИРИСМУНД (квест «Тень над графом»): клик-хелперы карточек.
    // Лориан — утром, вечером, ночью (днём спит); богадельня — утром и днём;
    // спуск в цистерны — только ночью (глоук активен в темноте). ===

    window.ch3LorianClick = function () {
        if (window.ch3TimeOfDay === 'day') {
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Мастерская заперта</b><br><small>Лориан отсыпается после ночных опытов. Он на ногах утром, вечером и ночью.</small>`);
            }
            return;
        }
        if (typeof window.startLorianMeeting === 'function') window.startLorianMeeting();
    };

    window.ch3AlmshouseClick = function () {
        if (window.ch3TimeOfDay !== 'morning' && window.ch3TimeOfDay !== 'day') {
            if (typeof window.showLootAlert === 'function') {
                window.showLootAlert(`<b>Богадельня закрыта</b><br><small>Умирающих пускают лишь засветло — утром и днём.</small>`);
            }
            return;
        }
        if (typeof window.startAlmshouseVisit === 'function') window.startAlmshouseVisit();
    };

    window.ch3CisternsClick = function () {
        if (window.ch3TimeOfDay !== 'night') {
            if (typeof window.showLootAlert === 'function') {
                // Без спойлеров: имя Глоука знает только тот, кому его назвал Лориан
                window.showLootAlert(`<b>Не время для спуска</b><br><small>Цистерны открываются только ночью. Возвращайтесь с темнотой.</small>`);
            }
            return;
        }
        if (typeof window.startCisternsDescent === 'function') window.startCisternsDescent();
    };

    // Обновление блока времени в меню персонажа (дергается из hooks.js на
    // каждом updateMainCards и из ch3AdvanceTime).
    window.ch3UpdateTimeMenu = function () {
        try {
            const block = document.getElementById('ch3-time-block');
            if (!block) return;
            const inIrismond = window.currentLocation === 'irismond';
            block.style.display = inIrismond ? '' : 'none';
            if (!inIrismond) return;
            const line = document.getElementById('ch3-time-line');
            if (line) line.innerHTML = `${window.ch3TimeIcon()} <b>${window.ch3TimeLabel()}</b> · День ${window.ch3DayCount || 1}`;
            const btns = document.querySelectorAll('#ch3-time-btns [data-ch3-skip]');
            for (let k = 0; k < btns.length; k++) {
                const isCur = btns[k].getAttribute('data-ch3-skip') === window.ch3TimeOfDay;
                btns[k].disabled = isCur;
                btns[k].style.opacity = isCur ? '0.45' : '1';
            }
        } catch (e) { console.error('ch3UpdateTimeMenu:', e); }
    };

})();
