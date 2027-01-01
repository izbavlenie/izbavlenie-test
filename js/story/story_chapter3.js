// ============================================================================
// ГЛАВА 3 «ИРИСМУНД» (2026-09-26) — первая половина: дорога и ворота.
// Точка входа: карточка «Дорога в Ирисмунд» в хабе (после финала главы 2,
// gerardDefeated) или dev-кнопка forceIrismondGateDev.
// Хроника: разговор с Алисией об итогах битвы с Жераром → уход от Мидлока →
// повозка крестьянина → сон (таинственный дух предупреждает: грубая сила в
// Ирисмунде не сработает) → ворота: двое в мантиях = столичная инквизиция →
// Алисию пропускают, Избавителя стаскивают с повозки → ВЫБОР:
//   «Сопротивляться (Отступничество)» → бой с ДВУМЯ бойцами инквизиции
//     подряд (inq_soldier); победа или поражение — Избавителя в любом случае
//     выгоняют (при победе является барон Штейзер, при поражении — нет);
//   «Смириться (Праведность)» → барон Штейзер (комендант, воспитатель
//     Алисии) выслушивает Алисию и пропускает Избавителя в богатый район.
// Исходы: irismondGateResult 'exiled'|'passed', irismondDistrict
// 'outskirts'|'rich', currentLocation='irismond'. Карма: ±1
// righteousness/apostasy за выбор.
// Файл грузится после story_elder_clue.js; использует window-функции в рантайме.
// ============================================================================

const CH3_BG_ROAD = "linear-gradient(rgba(8,10,20,0.52), rgba(2,3,8,0.72)), url('img/bg_forest.jpg') center/cover";

// === РЕЕСТР ФОНОВ ГЛАВЫ 3 «ИРИСМУНД» (арта пока нет — до дропа работают
// эмодзи-фолбэки и фолбэк-фон; имена зафиксированы в коде) ===
// Улица (4 времени суток, суффикс = window.ch3TimeOfDay):
//   img/bg_irismond_outskirts_{morning,day,evening,night}.webp — окраины за стенами
//   img/bg_irismond_lower_{morning,day,evening,night}.webp     — Нижний Ирисмунд (бедный район)
//   img/bg_irismond_upper_{morning,day,evening,night}.webp     — Верхний Ирисмунд (богатый район)
// Интерьеры (время суток не влияет):
//   img/bg_irismond_house.webp     — дом Алисии
//   img/bg_irismond_sect.webp      — база сектантов (развалины дома)
//   img/bg_irismond_alchemist.webp — лавка старого алхимика
//   img/bg_irismond_lucian.webp    — лавка Люциана
//   img/bg_irismond_lower_workshop.webp — мастерская Лориана (Нижний Ирисмунд)
//   img/bg_irismond_cisterns.webp  — канализационные цистерны (бой с Глоуком)
//   img/bg_irismond_library.webp   — библиотека поместья (квест Лины, хаб)
//   img/bg_misty_desert_edge.webp  — край Мглистой Пустыни (финал ветки неразгадки,
//                                   хаб повозки act3CarriageWaiting; до дропа арта
//                                   остаётся предыдущий фон)
// Вуали подобраны так, чтобы итоговая яркость сцены держалась ~10–20
// (раньше плотные 0.78–0.95 гасили тёмные интерьеры почти в чёрный).
const CH3_BG_GRADIENTS = {
    outskirts: "linear-gradient(rgba(8,10,20,0.52), rgba(2,3,8,0.72))",
    lower:     "linear-gradient(rgba(8,10,20,0.52), rgba(2,3,8,0.72))",
    upper:     "linear-gradient(rgba(10,12,22,0.48), rgba(3,4,10,0.7))",
    house:     "linear-gradient(rgba(12,10,8,0.44), rgba(4,3,2,0.68))",
    sectBase:  "linear-gradient(rgba(10,12,8,0.48), rgba(2,3,2,0.66))",
    alchemist: "linear-gradient(rgba(8,10,6,0.48), rgba(2,3,2,0.66))",
    lucian:    "linear-gradient(rgba(10,8,18,0.44), rgba(3,2,6,0.64))",
    lowerWorkshop: "linear-gradient(rgba(8,10,6,0.5), rgba(2,3,2,0.68))",
    cisterns:  "linear-gradient(rgba(6,10,14,0.5), rgba(1,2,4,0.7))",
    library:   "linear-gradient(rgba(12,10,18,0.44), rgba(4,3,8,0.64))"
};
const CH3_BG_TIME_AREAS = { outskirts: 'outskirts', lower: 'lower', upper: 'upper', castle: 'castle', castle_vist: 'castle_vist', castle_dorm: 'castle_dorm', castle_guest: 'castle_guest' };
const CH3_BG_FILES = { house: 'house', sectBase: 'sect', alchemist: 'alchemist', lucian: 'lucian', lowerWorkshop: 'lower_workshop', cisterns: 'cisterns', library: 'library' };

// Путь к файлу фона (без затемнения) — им пользуется и глобальный фон хаба
// (updateDynamicBackground в hub-view.js), поэтому функция на window.
window.ch3BgFile = function (key) {
    const time = (typeof window.ch3TimeOfDay === 'string' && window.ch3TimeOfDay) || 'morning';
    // Край Мглистой Пустыни: имя без префикса irismond (арт вне города).
    if (key === 'desertEdge') return 'img/bg_misty_desert_edge.webp';
    // Аудит 24.11: в 3-м акте у верхнего города и окраин свои арты (без разбивки по времени суток).
    const act3 = !!(window.act2FinaleDone || (typeof act2FinaleDone !== 'undefined' && act2FinaleDone));
    if (act3 && key === 'upper') return 'img/bg_irismond_upper_act3.webp';
    if (act3 && key === 'outskirts') return 'img/bg_irismond_outskirts_act3.webp';
    if (CH3_BG_TIME_AREAS[key]) return 'img/bg_irismond_' + CH3_BG_TIME_AREAS[key] + '_' + time + '.webp';
    return 'img/bg_irismond_' + (CH3_BG_FILES[key] || key) + '.webp';
};

const CH3_BG = {
    get outskirts() { return CH3_BG_GRADIENTS.outskirts + ", url('" + window.ch3BgFile('outskirts') + "') center/cover"; },
    get lower()     { return CH3_BG_GRADIENTS.lower + ", url('" + window.ch3BgFile('lower') + "') center/cover"; },
    get upper()     { return CH3_BG_GRADIENTS.upper + ", url('" + window.ch3BgFile('upper') + "') center/cover"; },
    get house()     { return CH3_BG_GRADIENTS.house + ", url('" + window.ch3BgFile('house') + "') center/cover"; },
    get sectBase()  { return CH3_BG_GRADIENTS.sectBase + ", url('" + window.ch3BgFile('sectBase') + "') center/cover"; },
    get alchemist() { return CH3_BG_GRADIENTS.alchemist + ", url('" + window.ch3BgFile('alchemist') + "') center/cover"; },
    get lucian()    { return CH3_BG_GRADIENTS.lucian + ", url('" + window.ch3BgFile('lucian') + "') center/cover"; },
    get lowerWorkshop() { return CH3_BG_GRADIENTS.lowerWorkshop + ", url('" + window.ch3BgFile('lowerWorkshop') + "') center/cover"; },
    get cisterns()  { return CH3_BG_GRADIENTS.cisterns + ", url('" + window.ch3BgFile('cisterns') + "') center/cover"; },
    get library()   { return CH3_BG_GRADIENTS.library + ", url('" + window.ch3BgFile('library') + "') center/cover"; }
};

function ch3SetBg(bg) {
    const diagScreen = document.getElementById('dialogue-screen');
    if (diagScreen) diagScreen.style.background = bg;
}

window.startChapter3Opening = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        ch3SetBg("rgba(0, 0, 0, 0.88)");
        window.showChapter3Step(1);
    } catch (e) { console.error('startChapter3Opening:', e); }
};

window.showChapter3Step = function(step) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    // Портрет по умолчанию скрыт: шаги-наррации не показывают «залипший»
    // портрет прошлого диалога. setDialoguePortrait вернёт его.
    const ch3Portrait = document.getElementById('dlg-portrait');
    if (ch3Portrait) ch3Portrait.style.opacity = '0';
    const avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';

    // === Отъезд от Мидлока ===
    if (step === 1) {
        let pNameEl = document.getElementById('profile-player-name');
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if (speaker) { speaker.innerText = pNameEl ? pNameEl.innerText : 'Избавитель'; speaker.style.color = '#00b3ff'; }
        let crystalLine = (window.gerardEnding === 'bad') ? 'Кристалл Оков расколот — его осколки ушли в прах вместе с духами' : 'Кристалл Оков теперь хранится у Алисии — целый, тёплый от её рук';
        if (text) text.innerText = 'Позади остались руины и пепел. ' + crystalLine + ', духи Мидлока рассеялись, а Жерар Лагар... Жерар мёртв. Странно. Я думал, в этот момент почувствую что-то другое.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if (text) text.innerText = 'Мидлок никогда не станет прежним. Но он хотя бы свободен... Пойдём, мой друг. Дорога дальняя, а я хочу, чтобы мой отец посмотрел тебе в глаза и понял, что магия бывает и такой — как у тебя.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'В путь';
        btn.onclick = () => window.showChapter3Step(3); options.appendChild(btn);
    }
    // === Повозка крестьянина: мужик узнаёт АЛИСИЮ (наследницу рода), а
    // Избавителя знает лишь как «моего друга» — канон тайны Румиса (01.10) ===
    else if (step === 3) {
        ch3SetBg(CH3_BG_ROAD);
        window.setDialoguePortrait('icons/peasant.png', '', '#c8b890');
        if (speaker) { speaker.innerText = 'Крестьянин'; speaker.style.color = '#c8b890'; }
        if (text) text.innerText = 'Госпожа Алисия? В мою повозку?! Ну конечно, залезайте, залезайте... А это кто с вами — родня? сватья? Я сам из Ирисмунда, по зерну еду. Дорого, ох, дорого нынче по дорогам Галмонда. Устраивайтесь, там и досидим.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(35); options.appendChild(btn);
    }
    else if (step === 35) {
        window.setDialoguePortrait('icons/alicia_joy.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Не родня и не сват — мой друг. Едет со мной к отцу. (Крестьянин присвистывает, но переспрашивать не смеет. Вам — тише:) Спи в дороге и не вертись — на тракты нынче худо смотрят.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Спасибо, добрый человек. Я немного вздремну.';
        btn.onclick = () => window.showChapter3Step(4); options.appendChild(btn);
    }
    // === Сон: таинственный дух ===
    else if (step === 4) {
        window.setDialoguePortrait('icons/ghost_dialogue.jpg', '', '#b366ff');
        if (speaker) { speaker.innerText = 'Таинственный Дух'; speaker.style.color = '#b366ff'; }
        if (text) text.innerText = 'Странник... Осторожнее. В Ирисмунде твой прежний метод — грубая сила — вряд ли сработает. Этот город живёт не силой, а словами, страхом и деньгами.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Разберусь. А теперь не мешай спать.';
        btn.onclick = () => window.showChapter3Step(5); options.appendChild(btn);
    } else if (step === 5) {
        window.setDialoguePortrait('icons/ghost_dialogue.jpg', '', '#b366ff');
        if (speaker) { speaker.innerText = 'Таинственный Дух'; speaker.style.color = '#b366ff'; }
        if (text) text.innerText = 'Сбежавший от убийцы странник одолел поехавшего некроманта и мага-изгоя, а теперь возомнил себя богом этого мира. Ну-ну.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(6); options.appendChild(btn);
    }
    // === Ворота Ирисмунда ===
    else if (step === 6) {
        ch3SetBg(CH3_BG.outskirts); // ворота Ирисмунда — со стороны окраин
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if (text) text.innerText = 'Просыпайся! Мы у ворот, и тут творится что-то странное. Вон, смотри — двое в мантиях. Досматривают каждую повозку, каждую котомку! Такого в Ирисмунде не было никогда.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Приглядеться)';
        btn.onclick = () => window.showChapter3Step(7); options.appendChild(btn);
    } else if (step === 7) {
        let pNameEl = document.getElementById('profile-player-name');
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if (speaker) { speaker.innerText = pNameEl ? pNameEl.innerText : 'Избавитель'; speaker.style.color = '#00b3ff'; }
        if (text) text.innerText = '(Румис приглядывается и присвистывает.) Столичная инквизиция. Здесь. В далёком городе на востоке, за тысячи вёрст от столицы. Выглядит подозрительно.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(8); options.appendChild(btn);
    } else if (step === 8) {
        window.setDialoguePortrait('icons/inq_soldier.png', '', '#ff6666');
        if (speaker) { speaker.innerText = 'Инквизитор у ворот'; speaker.style.color = '#ff6666'; }
        if (text) text.innerText = 'Так-так... Повозка из Мидлока? Госпожа, ваши документы в порядке — о вас доложено, проходите. А вот ЭТОГО... (грубый рывок) Оборванца с дорожной пылью вместо лица нам никто не докладывал. Слезай.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = 'Смиренно позволить себя стащить (Праведность)';
        btn.onclick = () => window.chapter3GateHumble(); options.appendChild(btn);

        let btnR = document.createElement('button'); btnR.className = 'dialogue-btn'; btnR.style.color = '#ff4d4d';
        btnR.innerText = 'Сопротивляться (Отступничество)';
        btnR.onclick = () => window.chapter3GateResist(); options.appendChild(btnR);
    }
    // === Праведный путь: барон Штейзер пропускает ===
    else if (step === 9) {
        window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#d4af37'; }
        if (text) text.innerText = 'Хм... Стража, отпусти его. Госпожа Алисия говорит со мной достаточно ясно, а её воспитание я знаю лучше, чем вы свои уставы.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(10); options.appendChild(btn);
    } else if (step === 10) {
        window.setDialoguePortrait('icons/alicia_joy.png', '', '#ffccff');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if (text) text.innerText = 'Господин барон, это мой друг. Он спас Мидлок и спас меня — и я хочу представить его отцу. Граф будет говорить с ним лично.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(11); options.appendChild(btn);
    } else if (step === 11) {
        window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#d4af37'; }
        if (text) text.innerText = 'Что ж... Слова госпожи Алисии для меня закон. Проходите, друг госпожи Алисии. Вас проводят в богатый район — дом Алисии ждёт. Но запомните: в Ирисмунде даже у милосердия есть глаза, и сегодня они смотрят на вас.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = 'Войти в Ирисмунд';
        btn.onclick = () => window.finishChapter3Gate('passed'); options.appendChild(btn);
    }
    // === Изгнание после победы над бойцами: барон Штейзер ===
    else if (step === 12) {
        window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#d4af37'; }
        if (text) text.innerText = 'Довольно! Двое бойцов столичной инквизиции лежат у ворот — и всё это в день, когда город и без того на взводе. Объясняйся, Алисия. Быстро.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(13); options.appendChild(btn);
    } else if (step === 13) {
        window.setDialoguePortrait('icons/alicia_angry.png', '', '#ff4d4d');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ff4d4d'; }
        if (text) text.innerText = 'Господин барон, они первые схватили его! Он никого не трогал — его сами стащили с повозки! Он спас Мидлок, он спасал людей, он не мог ненарочно...';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showChapter3Step(14); options.appendChild(btn);
    } else if (step === 14) {
        window.setDialoguePortrait(window.ch3TimeOfDay === 'night' ? 'icons/baron_steizer_night.png' : 'icons/baron_steizer.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#d4af37'; }
        if (text) text.innerText = 'Тишина. «Ненарочно», говоришь? Двое бойцов инквизиции не встают, а толпа запомнила лицо твоего друга. Здесь у него есть только один титул — зачинщик. Стража! Выгнать за ворота. Пусть ошивается на старых окраинах, пока мы не решим, что с ним делать.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff4d4d';
        btn.innerText = 'Уйти с поднятой головой';
        btn.onclick = () => window.finishChapter3Gate('exiled'); options.appendChild(btn);
    }
};

// --- Выбор у ворот ---

window.chapter3GateResist = function() {
    try {
        // Отступничество: герой бьёт первым. (+1 — голая var и window.* одно
        // и то же поле, вторая строка только синхронизирует, иначе +2.)
        if (!window.ch3GateKarmaGiven) {
            window.ch3GateKarmaGiven = true;
            if (typeof ch3GateKarmaGiven !== 'undefined') ch3GateKarmaGiven = true;
            if (typeof playerApostasy !== 'undefined') playerApostasy += 1;
            if (typeof window.playerApostasy !== 'undefined') window.playerApostasy = playerApostasy;
        }
        window.inqSoldiersDown = 0;
        // Аудит 23.11: бой у ворот Ирисмунда всегда ведёт к изгнанию на окраины —
        // ставим район заранее, иначе фон боя падает в дефолтный Мидлок.
        window.irismondDistrict = 'outskirts';
        if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'outskirts';
        if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof window.startBattle === 'function') window.introThenBattle('inq_soldier','enemy');
    } catch (e) { console.error('chapter3GateResist:', e); }
};

window.chapter3GateHumble = function() {
    try {
        // Праведность: смирение перед несправедливостью. (+1, см. глава выше.)
        if (!window.ch3GateKarmaGiven) {
            window.ch3GateKarmaGiven = true;
            if (typeof ch3GateKarmaGiven !== 'undefined') ch3GateKarmaGiven = true;
            if (typeof playerRighteousness !== 'undefined') playerRighteousness += 1;
            if (typeof window.playerRighteousness !== 'undefined') window.playerRighteousness = playerRighteousness;
        }
        if (typeof saveGame === 'function') saveGame();
        window.showChapter3Step(9);
    } catch (e) { console.error('chapter3GateHumble:', e); }
};

// --- Исходы у ворот ---

// Поражение у ворот: барон не появляется, просто выгоняют на окраины.
window.startChapter3Exile = function() {
    try {
        window.finishChapter3Gate('exiled');
    } catch (e) { console.error('startChapter3Exile:', e); }
};

// Победа над обоими бойцами: является барон Штейзер, Алисию не слушают, героя гонят.
window.startChapter3SteizerExile = function() {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        ch3SetBg(CH3_BG.outskirts); // ворота Ирисмунда — со стороны окраин
        window.showChapter3Step(12);
    } catch (e) { console.error('startChapter3SteizerExile:', e); }
};

// Финал стадии ворот: ставит флаги, переводит игрока в Ирисмунд.
window.finishChapter3Gate = function(result) {
    try {
        // Страховка: если исход ворот достигнут из боя, закрываем боевой экран.
        if (typeof window.endBattleView === 'function') window.endBattleView();
        window.irismondIntroDone = true;
        if (typeof irismondIntroDone !== 'undefined') irismondIntroDone = true;
        window.irismondGateResult = result;
        if (typeof irismondGateResult !== 'undefined') irismondGateResult = result;
        window.irismondDistrict = (result === 'passed') ? 'rich' : 'outskirts';
        if (typeof irismondDistrict !== 'undefined') irismondDistrict = window.irismondDistrict;
        window.currentLocation = 'irismond';
        if (typeof currentLocation !== 'undefined') currentLocation = 'irismond';
        window.currentLocationVisual = null;
        if (typeof currentLocationVisual !== 'undefined') currentLocationVisual = null;
        if (typeof saveGame === 'function') saveGame();

        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof updateMainCards === 'function') updateMainCards();
        if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
        if (typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
    } catch (e) { console.error('finishChapter3Gate:', e); }
};

