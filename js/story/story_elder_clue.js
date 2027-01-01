// ============================================================================
// ПОБОЧНАЯ ИСТОРИЯ «МАГОСЛОВ В ЛЕСУ» (2026-09-26) — углубление в линию
// Адамаса и Радана до Ирисмунда.
// Точка входа: после открытия Амулета возврата (elderAmuletDialogueDone,
// поражение от духа-аристократа) и первого возвращения в деревню в главе 2
// в хабе деревни появляется карточка старосты.
// Хроника: староста нашёл зацепку → поход в чащу → танцующий огонёк-череп
// (магослов) требует пароль (подсказка — в словах старосты; пароль: некромант).
//   отказ идти      → история откладывается (карточка остаётся);
//   неверный пароль → огонёк гаснет, староста: «юношу мы точно не найдём,
//                     а я хотел задать ему трепку за сожжённую деревню»;
//   верный пароль   → магослов обращается к старосте («Где ты был в
//                     Бланк-Вааме, предатель?»), староста тушит его палкой,
//                     Избавитель поражён: обычный староста уничтожает
//                     магословы. «Я пока хочу побыть один.»
// Во всех исходах после можно вернуться в Мидлок через Амулет возврата.
// Флаги: elderClueDone, elderClueOutcome ('wrong'|'right'|'') в state.js.
// Пароль вводится через showCustomPrompt — тот же формат, что «Длань Духа».
// Ассет (необязателен, есть эмодзи-фолбэк ): icons/magoslov.png.
// Файл грузится после story_interlude.js; использует window-функции в рантайме.
// ============================================================================

const ELDER_CLUE_BG_FOREST = "linear-gradient(rgba(5,15,8,0.48), rgba(0,6,2,0.72)), url('img/bg_forest.jpg') center/cover";

function elderClueSetBg(bg) {
    const diagScreen = document.getElementById('dialogue-screen');
    if (diagScreen) diagScreen.style.background = bg;
}

// --- Шаг 1: разговор со старостой в деревне ---

window.startElderClueDialogue = function() {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
        elderClueSetBg("rgba(0, 0, 0, 0.85)");
        window.showElderClueStep(1);
    } catch (e) { console.error('startElderClueDialogue:', e); }
};

window.showElderClueStep = function(step) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Избавитель! Слава небесам, ты вернулся! Пока тебя не было, я расспрашивал окрестных старожилов про того юношу из огня. Помнишь, я обещал собрать сведения? Так вот... есть зацепка.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Какая ещё зацепка?';
        btn.onclick = () => window.showElderClueStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Глубоко в лесу, за старым медвежьим логовом, по ночам танцует огонёк. Сам собой — маленькое пламя в виде черепа! Старожилы зовут такие магословами: бродячие искры чужой воли, посланники с посланием. Этот — странный. Не жжётся, не мечется. Ждёт.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'И что ему нужно?';
        btn.onclick = () => window.showElderClueStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Вот тут-то и загвоздка. Подходишь — он шипит: «Пароль! Назови пароль!» — и всё тут. Я перебрал все слова, какие знаю, — хоть бы что. А потом меня осенило: чей это может быть пароль, как не того, кто повелевал мёртвыми у нас под боком? Ну, ты понял, о ком я. Того, чьё имя теперь и произносить боязно.';

        let btnGo = document.createElement('button'); btnGo.className = 'dialogue-btn'; btnGo.style.color = '#00ffcc';
        btnGo.innerText = 'Идём, староста. Покажешь дорогу.';
        btnGo.onclick = () => window.showElderClueStep(4); options.appendChild(btnGo);

        let btnStay = document.createElement('button'); btnStay.className = 'dialogue-btn'; btnStay.style.color = '#ff9c6b';
        btnStay.innerText = 'Не сейчас. Меня ждёт Мидлок.';
        btnStay.onclick = () => window.showElderClueStep(9); options.appendChild(btnStay);
    }
    // Шаг 4-8 — сцена в лесу; шаг 9 — отказ.
    else if (step === 4) {
        elderClueSetBg(ELDER_CLUE_BG_FOREST);
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Вы шли за старостой, пока деревня не скрылась за холмами. На маленькой поляне, меж корней старого дуба, действительно пляшет огонёк — крошечный череп из пламени, неподвижно уставившийся на вас пустыми глазницами.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Приглядеться';
        btn.onclick = () => window.showElderClueStep(45); options.appendChild(btn);
    } else if (step === 45) {
        // Первое обнаружение магослова: Избавитель замечает следы воды (отсылка на Адамаса).
        let avW = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avW, '', '#00b3ff');
        if (speaker) { speaker.innerText = 'Избавитель'; speaker.style.color = '#00b3ff'; }
        if (text) text.innerText = 'Странно... Он весь покрыт водой. Будто кто-то уже пытался открыть его до нас — и, судя по каплям, этот кто-то неплохо владеет водной магией.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Подойти ближе';
        btn.onclick = () => window.showElderClueStep(5); options.appendChild(btn);
    } else if (step === 5) {
        window.setDialoguePortrait('icons/magoslov.png', '', '#ff9c6b');
        if (speaker) { speaker.innerText = 'Магослов'; speaker.style.color = '#ff9c6b'; }
        if (text) text.innerText = 'Хо-о-о... гости. Давно у меня не было гостей. Назовите пароль — и, может быть, я скажу что-нибудь стоящее. Ошибётесь — погасну. Мне-то что? Я погасну, а вам — вечность гадать.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff9c6b';
        btn.innerText = '(Назвать пароль)';
        btn.onclick = () => window.elderClueAskPassword(); options.appendChild(btn);
    }
    // Шаги 6/7 — исходы, см. elderClueResolve; 45/62/63 — реплики Избавителя и тушение.
    else if (step === 62) {
        let avG = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avG, '', '#00b3ff');
        if (speaker) { speaker.innerText = 'Избавитель'; speaker.style.color = '#00b3ff'; }
        if (text) text.innerText = '(По спине пробегает холодок.) Голос. В точности как у некроманта...';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showElderClueStep(63); options.appendChild(btn);
    } else if (step === 63) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Вы не успеваете и рта раскрыть, как староста с яростным рёвом обрушивает свою палку на поляну. Огонёк гаснет мгновенно, будто его и не было. Только угли глазниц ещё миг отсвечивают сквозь дым.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showElderClueStep(8); options.appendChild(btn);
    }
    else if (step === 8) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if (speaker) { speaker.innerText = 'Избавитель'; speaker.style.color = '#00b3ff'; }
        if (text) text.innerText = 'Староста... неужели обычный деревенский старик может вот так, одним ударом палки, уничтожать магословы?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showElderClueStep(81); options.appendChild(btn);
    } else if (step === 81) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = 'Староста (отворачиваясь)'; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Прости, Избавитель. Не сейчас. Я пока... хочу побыть один.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = 'Вернуться в деревню';
        btn.onclick = () => window.finishElderClue('right'); options.appendChild(btn);
    }
    // Отказ на шаге 3: история откладывается, карточка старосты остаётся.
    else if (step === 9) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Эх... ладно, дело твоё. Мидлок сам себя не очистит. Я пока останусь тут и продолжу собирать информацию. Захочешь — заходи, поляна никуда не денется. Ну... почти.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = 'Вернуться к делам';
        btn.onclick = () => {
            window.closeDialogueView(true);
            if (typeof updateMainCards === 'function') updateMainCards();
        };
        options.appendChild(btn);
    }
};

// --- Ввод пароля (формат — как «Длань Духа»: showCustomPrompt) ---

window.elderClueAskPassword = function() {
    try {
        window.showCustomPrompt('Магослов', '', 'Назовите пароль...', function (val) {
            let code = val ? val.trim().toLowerCase() : '';
            if (code === 'некромант') window.elderClueResolve(true);
            else window.elderClueResolve(false);
        });
    } catch (e) { console.error('elderClueAskPassword:', e); }
};

// --- Исходы введённого пароля ---

window.elderClueResolve = function(isRight) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';

    if (!isRight) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Огонёк вздрагивает, пламя съёживается, будто задутый сквозняком огарок... и гаснет. Осталась лишь струйка дыма, тающая меж корней старого дуба.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = function () {
            const sp = document.getElementById('dlg-speaker');
            const tx = document.getElementById('dlg-text');
            const op = document.getElementById('dlg-options');
            if (op) op.innerHTML = '';
            window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
            if (sp) { sp.innerText = 'Староста (чертыхаясь)'; sp.style.color = '#ccc'; }
            if (tx) tx.innerText = 'Тьфу, пропасть! Погас, окаянный... Теперь-то мы уж точно не найдём этого юношу. А я ведь, старый дурак, хотел задать ему трепку за сожжённую деревню!';

            let btnEnd = document.createElement('button'); btnEnd.className = 'dialogue-btn'; btnEnd.style.color = '#00ffcc';
            btnEnd.innerText = 'Вернуться в деревню';
            btnEnd.onclick = () => window.finishElderClue('wrong');
            op.appendChild(btnEnd);
        };
        options.appendChild(btn);
        return;
    }

    // Верный пароль: магослов обращается не к Избавителю...
    window.setDialoguePortrait('icons/magoslov.png', '', '#ff9c6b');
    if (speaker) { speaker.innerText = 'Магослов'; speaker.style.color = '#ff9c6b'; }
    if (text) text.innerText = 'Верно-о-о... А ты, значит, и есть местный старейшина? Ну надо же. А скажи-ка мне, любезный... где ты был в Бланк-Вааме, предатель?';

    let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff4d4d';
    btn.innerText = '(Не успеть и слова сказать)';
    btn.onclick = () => window.showElderClueStep(62);
    options.appendChild(btn);
};

// --- Завершение побочки (исходы wrong/right; отказ ничего не ставит) ---

window.finishElderClue = function(outcome) {
    try {
        window.elderClueDone = true;
        if (typeof elderClueDone !== 'undefined') elderClueDone = true;
        window.elderClueOutcome = outcome;
        if (typeof elderClueOutcome !== 'undefined') elderClueOutcome = outcome;
        if (typeof saveGame === 'function') saveGame();

        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof updateMainCards === 'function') updateMainCards();
        // Записи атласа о магословах и Бланк-Вааме появляются сразу после сцены.
        if (typeof window.checkNewAtlasEntries === 'function') window.checkNewAtlasEntries();
    } catch (e) { console.error('finishElderClue:', e); }
};
