// ============================================================================
// ЗОВ СТАРОСТЫ В ГЛАВЕ 3 — каркас (2026-09-30, канон деталей ЖДЁТ ОТ
// ПОЛЬЗОВАТЕЛЯ — ничего не выдумывать, урок Бланк-Ваама). Продолжение линии
// «Огонь в деревне»: староста обещал собрать слухи о «юноше в огне» (Радане)
// и «маге воды» (Адамас — канон 2026-09-27: Радан преследуем Адамасом
// Грейнфолом из Совета Сохранения). elderInfoPending держится с той вставки.
// КАНОН 2026-09-28: звонок происходит в ЧАСТИ 1 главы 3, выполнить дело можно
// до старта акта 3 — БАЛОМ НЕ ЗАКРЫВАЕТСЯ (живёт через весь акт 2).
// МЕХАНИКА («как и раньше», по образцу звонка об Амулете из 2-й главы):
//   1. ch3ElderCallCheck() — вызывается из safeHook('updateMainCards') в
//      hooks.js. Когда выполнена хотя бы одна побочка гл. 3 (список ниже —
//      легко расширить по слову пользователя) и зов ещё не был — ставит
//      ch3ElderCallPending=true: хрусталь в меню «Персонаж» горит
//      «Входящий зов!», в журнале появляется запись.
//   2. Модалка кристалла (story_core.js, openCrystalCommunication) при
//      pending показывает «Ответить на зов» → window.startCh3ElderCall().
//   3. Сцена звонка — класс .crystal-call (окно звонка не прижимается к низу).
//      ШАГИ 1–3 — ЗАГОТОВКА: короткий нейтральный дозвон без раскрытия
//      канона («разузнал, не по хрусталю»); содержание сообщений старосты,
//      поручение и продолжение линии — впишутся по деталям пользователя
//      (править showCh3ElderCallStep, каркас не трогать).
// Флаги (полный цикл в state.js): ch3ElderCallPending, ch3ElderCallDone.
// По завершении звонка elderInfoPending гаснет — обещание старосты выполнено.
// Ассет-хук: icons/elder.png (фолбэк ) — как в предыдущих звонках.
// Файл грузится после story_time.js.
// ============================================================================

(function () {

    // === ТРИГГЕР: выполнена ли хотя бы одна побочка главы 3.
    // Список сознательно открыт — пользователь подтвердит состав
    // («например, квеста Люциана»). Главный квест «Тень над графом»
    // (бальзам/снадобье) сюда НЕ входит — он не побочный. ===
    window.ch3SideQuestDoneCount = function () {
        let n = 0;
        if (window.cookDelivered === true) n++;            // «Крепкое для Каспара»
        if (window.dessertQuestDone === true) n++;         // «Самый вкусный десерт для Алисии»
        if (window.lucianTestDone === true) n++;           // «Подопытный», этап 1
        if (window.lucianQuestDone === true) n++;          // «Подопытный», посох получен
        if (window.linaKnifeStage === 'done') n++;         // «Свечные ножи» (Лина)
        if (window.bartoStage === 'done') n++;             // «Отчаяние слабоверящего» (Барто)
        if (window.durrianStage === 'done') n++;           // «Броня для изгоя» (Дурриан)
        return n;
    };

    // Проверка зова на каждом updateMainCards (hooks.js). Не звонит в бою,
    // не дублируется, после сцены больше не срабатывает.
    window.ch3ElderCallCheck = function () {
        try {
            if (window.ch3ElderCallPending || window.ch3ElderCallDone) return;
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (window.ch3SideQuestDoneCount() < 1) return;
            window.ch3ElderCallPending = true;
            if (typeof ch3ElderCallPending !== 'undefined') ch3ElderCallPending = true;
            if (typeof saveGame === 'function') saveGame();
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Хрусталь связи тёплый...</b><br><small>Староста пытается дозваться — в меню «Персонаж» у кристалла связи горит «Входящий зов!».</small>`);
            }
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('ch3ElderCallCheck:', e); }
    };

    // === СТАРТ ЗВОНКА (по образцу startElderAmuletDialogue, глава 2):
    // класс .crystal-call — окно звонка не прижимается к низу экрана. ===
    window.startCh3ElderCall = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            const diagScreen = document.getElementById('dialogue-screen');
            if (!diagScreen) return;
            diagScreen.classList.add('crystal-call');
            // Возврат экрана диалога на родное место в хабе (стандарт «окно
            // у низа экрана» поднимал его в <body> — звонок живёт в хабе).
            if (window.__dlgHomeParent && diagScreen.parentElement !== window.__dlgHomeParent) {
                window.__dlgHomeParent.insertBefore(diagScreen, window.__dlgHomeNext || null);
                diagScreen.style.position = ''; diagScreen.style.top = ''; diagScreen.style.left = '';
                diagScreen.style.width = ''; diagScreen.style.height = ''; diagScreen.style.zIndex = '';
            }
            diagScreen.style.display = 'flex';
            diagScreen.style.background = 'rgba(0, 0, 0, 0.85)';
            setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
            window.showCh3ElderCallStep(1);
        } catch (e) { console.error('startCh3ElderCall:', e); }
    };

    // === ЗАГОТОВКА ЗВОНКА: нейтральный дозвон без раскрытия канона.
    // TODO(пользователь): содержание сведений старосты (Радан/Адамас),
    // поручение и продолжение линии — вписать сюда дополнительными шагами
    // (4, 5, ...), финал звонка — finishCh3ElderCall(). ===
    window.showCh3ElderCallStep = function (step) {
        try {
            const speaker = document.getElementById('dlg-speaker');
            const text = document.getElementById('dlg-text');
            const options = document.getElementById('dlg-options');
            if (!options) return;
            options.innerHTML = '';
            const elderPortrait = document.getElementById('dlg-portrait');
            if (elderPortrait) elderPortrait.style.opacity = '0';

            if (step === 1) {
                window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
                if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#a6a6a6'; }
                if (text) text.innerText = 'Хрусталь теплеет, и сквозь треск проступает знакомый старческий голос. «Избавитель? Слышно меня?.. Это я. Не перебивай — таких слов у меня накопилось немного, и я не уверен, что хрусталь их донесёт целиком».';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
                btn.onclick = () => window.showCh3ElderCallStep(2); options.appendChild(btn);
            } else if (step === 2) {
                window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
                if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#a6a6a6'; }
                if (text) text.innerText = '«Ты просил разузнать про юношу, что сквозь огонь ходит, — и про мага воды из ниоткуда. Я разузнал. И вот что скажу сразу: такие вещи по хрусталю не передают. Перехватить могут. А то, что я узнал... оно того не стоит».';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
                btn.onclick = () => window.showCh3ElderCallStep(3); options.appendChild(btn);
            } else if (step === 3) {
                window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
                if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#a6a6a6'; }
                if (text) text.innerText = '«Так что не рассиживайся. Слушай, когда буду готов говорить, — и держи хрусталь при себе. Он теперь тёплый чаще, чем хотелось бы.» (Связь обрывается — хрусталь в ладони медленно остывает.)';

                let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
                btn.innerText = '(Отвесить поклон хрусталю)';
                btn.onclick = () => window.finishCh3ElderCall(); options.appendChild(btn);
            }
        } catch (eCall) {
            console.error('showCh3ElderCallStep:', eCall);
            if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
        }
    };

    // Звонок сыгран: гасим зов и «Слухи о пожаре» — обещание старосты
    // получило продолжение. Продолжение линии (поручение) — по деталям
    // пользователя; балом звонок не закрывается (канон 2026-09-28).
    window.finishCh3ElderCall = function () {
        try {
            window.ch3ElderCallPending = false;
            if (typeof ch3ElderCallPending !== 'undefined') ch3ElderCallPending = false;
            window.ch3ElderCallDone = true;
            if (typeof ch3ElderCallDone !== 'undefined') ch3ElderCallDone = true;
            window.elderInfoPending = false;
            if (typeof elderInfoPending !== 'undefined') elderInfoPending = false;
            if (typeof saveGame === 'function') saveGame();
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) diagScreen.style.background = '';
            window.closeDialogueView(true);
            // Звонок отвечали из меню «Персонаж» — возвращаем игрока на главный
            // экран, иначе он остаётся висеть в меню с закрытым диалогом.
            if (typeof window.switchTab === 'function') {
                window.switchTab('main', document.getElementById('nav-btn-main'));
            }
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Зов принят</b><br><small>Староста нашёл то, что обещал разузнать, — и пока не сказал этого по хрусталю. Слушайте, когда он будет готов говорить.</small>`);
            }
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('finishCh3ElderCall:', e); }
    };

})();
