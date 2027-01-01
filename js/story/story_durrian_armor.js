// ============================================================================
// КВЕСТ ДУРРИАНА «БРОНЯ ДЛЯ ИЗГОЯ» (2026-10-01, канон пользователя дословно).
// Дурриан отправляет героя в Нижний город к оружейнику СПЕНСЕРУ: тот обещал
// поправить его броню, но, узнав, что Дурриан изгой (и был им всегда), отказался
// контактировать и УДЕРЖИВАЕТ броню. Квест — о лестнице презрения: нижегородцы,
// уцепившиеся за право жить чуть выше окраин, отвращаются от тех, кто ниже.
// ПОДХОДЫ К СПЕНСЕРУ: с порога гонит («ты не выглядишь как воин»). Варианты:
// соврать (представиться воином) — отказ + ядовитая ремарка про «не воинский»
// вид; сказать правду — отказ. Оба без результата.
// ПУТЬ КОВЕАНТА (всегда отказ): уже пробовал взломать замки Спенсера — тот
// оказался «крепким мужиком» и избил его почти до потери сознания. УКРАСТЬ
// БРОНЮ НЕВОЗМОЖНО — зафиксировано каноном.
// ПУТЬ НЯНИ: она почти не общается со Спенсером, но в детстве росла рядом и
// ЗАЩИЩАЛА ЕГО — Спенсер был хлипким малым. Избавителя наводит на догадку:
// откуда у хлипкого мальчишки гора мышц и злости?
// ТАЙНА (канон): СПЕНСЕР — ОДИН ИЗ СЕМИ «СВЕЧНЫХ НОЖЕЙ» ГАЛДИКА. Настоящее
// имя — ДЖАВЕЛИНС КОУТ. Цель — убить Дурриана. Настоящего Спенсера он убил в
// прошлом и отыгрывает его роль; когда Дурриан приходил за бронёй (дважды),
// в лавке были посетители — при людях убить не мог.
// РАЗОБЛАЧЕНИЕ: Спенсер, поняв, что раскусчен (подруга детства), ухмыляется:
// «раз ты так печёшься о броне для Дурриана — ты его союзник. Союзник того, от
// кого отвернулась сама богиня» → БОЙ. Способности Джавелинса:
//   • базовый удар;
//   • «ПРОЗРЕНИЕ» — читает следующие ходы: атаки героя уворачиваются (70%),
//     при уклонении 40% шанс контратаки; с шансом 30% удар даже под
//     прозрением доходит (прозрение дрогнуло). Лечение и баффы прозрение не
//     задействуют (Целитель лечится безнаказанно);
//   • «УЖАС ПЕРЕД СВЕТОМ» — мощный сжигающий урон + Шкала ужаса героя.
// ПОБЕДА: с Джавелинса ссыпается награда (золото и алмазы), но взять нельзя —
// внезапно появляется «нож» ГРЕЙ (тот самый, что должен был убить Барто):
// ОСЛЕПЛЯЮЩИЕ ИГЛЫ гасят экран, в темноте он забирает тело и уходит.
// У Дурриана: настоящая благодарность (спасли жизнь) + ТАЛАНТ «ЛОЖНОЕ
// БЛАГОСЛОВЕНИЕ» (50%: урон ×1,15, растёт +5% за срабатывание; 50%: −30%
// текущих HP) + ругань на Джавелинса («мы вместе служили»). КАНОН: свечные
// ножи — не каста убийц, а инквизиторы, специализирующиеся на убийствах.
// ВАРИАТИВНОСТЬ С БАРТО: если квест Дурриана выполнен РАНЬШЕ, Дурриан всё
// равно агрессирует на Люциана, но когда за Избавителя вступается сам Люциан,
// Дурриан говорит: «Ладно, я не хочу с тобой драться» — без боя и без 15
// алмазов (вариативность важнее награды — решение пользователя).
// ПРАВИЛО ИМЁН: Спенсер не знает, кто такой Избавитель, — слово «Избавитель»
// в его репликах запрещено.
// ФЛАГИ (state.js): durrianStage (''|'active'|'truth'|'done'),
//   durrianSpencerRefused, durrianKoveantAsked, durrianNannyAsked.
// Грузится после story_barto_despair.js (обёртки поверх её обёрток).
// ============================================================================

(function () {

    // === БАЛАНС (плейсхолдеры, правятся здесь) ===
    const JAV_HP = 2200;
    const JAV_DMG = 105;
    const DREAD_MULT = 1.7;      // «Ужас перед светом»: множитель урона
    const DREAD_FEAR = 25;       // прирост Шкалы ужаса
    const FORESIGHT_DODGE = 0.7; // шанс уклониться под Прозрением
    const FORESIGHT_COUNTER = 0.4; // шанс контратаки после уклонения
    const COUNTER_DMG = 80;      // урон контратаки
    const FB_PROSE_LIST = ['base', 'firestorm', 'anti_undead', 'stun_undead', 'release']; // что читает Прозрение

    function daBg(bg) {
        const d = document.getElementById('dialogue-screen');
        if (d && bg !== undefined) d.style.background = bg;
    }
    function daBegin() {
        const d = document.getElementById('dialogue-screen');
        if (!d) return false;
        d.style.display = 'flex';
        d.style.zIndex = '1000';
        setTimeout(() => { d.style.opacity = '1'; }, 50);
        return true;
    }
    function daNarr(t) {
        const portrait = document.getElementById('dlg-portrait');
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (portrait) portrait.style.opacity = '0';
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = t;
    }
    function daSay(icon, emoji, color, name, t) {
        window.setDialoguePortrait(icon, emoji, color);
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (speaker) { speaker.innerText = name; speaker.style.color = color; }
        if (text) text.innerText = t;
    }
    function daBtn(label, fn, color) {
        const options = document.getElementById('dlg-options');
        let b = document.createElement('button');
        b.className = 'dialogue-btn';
        b.innerText = label;
        if (color) b.style.color = color;
        b.onclick = fn;
        options.appendChild(b);
        return b;
    }
    function daClear() { const o = document.getElementById('dlg-options'); if (o) o.innerHTML = ''; }
    function daClose() {
        daBg('');
        window.closeDialogueView(true);
        if (typeof updateMainCards === 'function') updateMainCards();
    }
    function daSave() { if (typeof saveGame === 'function') saveGame(); }

    // ==========================================================================
    // === 1. ДУРРИАН: ЗАДАНИЕ / ПОДСКАЗКИ / БЛАГОДАРНОСТЬ (хаб секты, 32) ===
    // ==========================================================================

    window.startDurrianQuestScene = function () {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.9)");
            daClear();
            daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'Спенсер. Оружейник в Нижнем городе. Месяц назад обещал поправить мою броню — я заплатил вперёд. А потом узнал, откуда я. Не «стал» изгоем — был им всегда. И всё: броня теперь пылится у него. Не продал — просто ДЕРЖИТ, как трофей.');
            daBtn('...', () => window.showDurrianQuestStep(2));
        } catch (e) { console.error('startDurrianQuestScene:', e); }
    };

    window.showDurrianQuestStep = function (step) {
        try {
            daClear();
            if (step === 2) {
                daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'Знаешь, что смешно? Эти нижегородские — живут на позволении. Им разрешили дышать чуть выше окраин — и они уже смотрят на нас сверху вниз. Их самих можно столкнуть в грязь одним словом патруля. Но они готовы грызть НАС — чтобы не быть похожими на нас.');
                daBtn('...', () => window.showDurrianQuestStep(3));
            } else if (step === 3) {
                daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'Сходи к нему. Узнай, что он намерен делать с моей бронёй. Верни её — или верни хотя бы внятный ответ. И осторожно: мужик он... громкий.');
                daBtn('Берусь.', () => {
                    window.durrianStage = 'active';
                    if (typeof durrianStage !== 'undefined') durrianStage = 'active';
                    daSave();
                    daClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Квест принят: «Броня для изгоя»</b><br><small>Оружейник Спенсер — Нижний город. Откажет — ищите обходные пути: Ковеант знает замки, няня знает людей.</small>`);
                    }
                }, '#00ffcc');
                daBtn('Не сейчас.', () => { daClose(); }, '#ff9c6b');
            }
        } catch (e) { console.error('showDurrianQuestStep:', e); }
    };

    window.showDurrianHintScene = function (mode) {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.9)");
            daClear();
            if (mode === 'truth') {
                daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'Хлипкий малый, говоришь, а стоит горой?.. (Цепь тихо звенит в его руке.) Хм. Вернись к Спенсеру и договори то, что начал. Мне нужен ответ — любой.');
            } else if (mode === 'helper') {
                daNarr('(Дурриан не отвечает. Помощник ждёт у двери — ведите его внутрь, к Барто.)');
            } else {
                daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'Ну? Спенсер что — броню так и держит? Обходные пути ищи: мастер ключей в Нижнем... или спроси у няни в особняке, она этого выродка с пелёнок знает.');
            }
            daBtn('...', () => daClose());
        } catch (e) { console.error('showDurrianHintScene:', e); }
    };

    window.showDurrianThanks = function () {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.9)");
            daClear();
            daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', '(Он смотрит на вас долго — и впервые не отводит взгляд.) Я всё знаю. Спенсер... Джавелинс. Он приходил ко мне ДВАЖДЫ. Оба раза в лавке были люди — и оба раза он стоял и улыбался, а я забирал деньги за несделанную работу. Если бы не ты...');
            daBtn('...', () => window.showDurrianThanksStep2(2));
        } catch (e) { console.error('showDurrianThanks:', e); }
    };

    window.showDurrianThanksStep2 = function (step2) {
        try {
            daClear();
            if (step2 === 2) {
                daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'И вот что, раз уж мы честны: ножи — они не каста какая. Это инквизиторы, специализация — убийство. Такие же, как я был, только их свет не кончился — а почернел. Я знал Джавелинса. Мы вместе служили. Пусть Грей его и забрал — я всё равно рад, что этот «Спенсер» сдох.');
                daBtn('...', () => window.showDurrianThanksStep2(3));
            } else if (step2 === 3) {
                daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'Держи. То, что я умею лучше всего. Я называю это Ложным благословением. Молись не искренне — молись ЗЛО. В половине случаев — благословение вплетёт в твой удар чужую силу, и с каждым разом её всё больше. Половина — заберёт твоё. Тридцать процентов, как обрез. Азарт? Вот и я о том же.');
                daBtn('...', () => {
                    window.durrianStage = 'done';
                    window.playerTalents = window.playerTalents || {};
                    window.playerTalents.false_blessing = true;
                    if (typeof durrianStage !== 'undefined') durrianStage = 'done';
                    if (typeof playerTalents !== 'undefined') { playerTalents.false_blessing = true; }
                    daSave();
                    daClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Новый талант: «Ложное благословение»</b><br><small>Выберите его в меню «Таланты». Каждый боевой каст: 50% — урон ×1,15 и ещё +5% за каждое срабатывание в этом бою; 50% — вы теряете 30% текущего здоровья. Азартная игра с Дуррианом.</small>`);
                    }
                    if (typeof window.renderTalentsMenu === 'function') window.renderTalentsMenu();
                }, '#00ffcc');
            }
        } catch (e) { console.error('showDurrianThanks(2):', e); }
    };

    // ==========================================================================
    // === 2. СПЕНСЕР (Нижний город): дверной отказ / разоблачение / пусто ===
    // ==========================================================================

    window.ch3SpencerClick = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (window.durrianStage === 'done') { window.showSpencerClosed(1); return; }
            if (window.durrianStage === 'javelinsDown') { window.showGreyAmbush(0); return; }
            if (window.durrianStage === 'truth') { window.showSpencerConfrontation(1); return; }
            if (window.durrianStage === 'active') { window.showSpencerDoorstep(1); return; }
            window.showSpencerIdle(1);
        } catch (e) { console.error('ch3SpencerClick:', e); }
    };

    window.showSpencerIdle = function (step) {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.85)");
            daClear();
            if (step === 1) {
                daNarr('Мастерская Спенсера: подставки с латами, запах стали и масла. Хозяин точит клинок у верстака и даже не поднимает головы.');
                daBtn('...', () => window.showSpencerIdle(2));
            } else if (step === 2) {
                daSay('icons/spencer.png', '', '#c8b890', 'Спенсер', 'А. Ещё один. (Не отрываясь от точила.) Прайс — на стене, но тебе он не нужен: я чую окраины за версту. Ничего не продаю тем, от кого несёт псиной и отсидкой. И латать нечего — у тебя и так всё целое. Ничего ценного.');
                daBtn('...', () => window.showSpencerIdle(3));
            } else if (step === 3) {
                daNarr('Он сплёвывает под верстак и возвращается к точилу. Разговор окончен раньше, чем начался: купить здесь нельзя, спросить некогда — дверь за спиной открывается в обе стороны.');
                daBtn('...', () => daClose());
            }
        } catch (e) { console.error('showSpencerIdle:', e); }
    };

    window.showSpencerDoorstep = function (step) {
        try {
            daClear();
            if (step === 1) {
                if (!daBegin()) return;
                daBg("rgba(0, 0, 0, 0.85)");
                daSay('icons/spencer.png', '', '#c8b890', 'Спенсер', '(Гора мышц у верстака поднимает взгляд и сразу морщится.) Чего надо? Броня, латание, продажа — всё по прайсу. Но если ты из этих... с окраин — проваливай. У меня очередь из приличных людей.');
                daBtn('(Соврать: представиться воином)', () => window.showSpencerDoorstep(2), '#ff9c6b');
                daBtn('(Сказать правду)', () => window.showSpencerDoorstep(3), '#00ffcc');
            } else if (step === 2) {
                window.durrianSpencerRefused = true;
                if (typeof durrianSpencerRefused !== 'undefined') durrianSpencerRefused = true;
                daSave();
                daSay('icons/spencer.png', '', '#c8b890', 'Спенсер', 'Воин? (Обходит вас по кругу, как клячу на ярмарке.) Ха. Воины хотя бы стоят прямо — от брони, а не из-за неё. И рука у тебя, друг, писарская. Иди сказки писать туда, откуда пришёл. — (Дверь закрывается у вас перед носом.)');
                daBtn('...', () => {
                    daClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Спенсер непреклонен</b><br><small>Ищите обходные пути: Ковеант знает замки (Нижний город), няня знает людей (особняк).</small>`);
                    }
                });
            } else if (step === 3) {
                window.durrianSpencerRefused = true;
                if (typeof durrianSpencerRefused !== 'undefined') durrianSpencerRefused = true;
                daSave();
                daSay('icons/spencer.png', '', '#c8b890', 'Спенсер', 'Правду? (Смеётся в кулак.) Правда — что я держу железку на бунтаря с окраин? Это не правда, это коммерция. Твоя правда мне не товар. Иди работай. — (Дверь закрывается у вас перед носом.)');
                daBtn('...', () => {
                    daClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Спенсер непреклонен</b><br><small>Ищите обходные пути: Ковеант знает замки (Нижний город), няня знает людей (особняк).</small>`);
                    }
                });
            }
        } catch (e) { console.error('showSpencerDoorstep:', e); }
    };

    window.showSpencerConfrontation = function (step) {
        try {
            daClear();
            if (step === 1) {
                if (!daBegin()) return;
                daBg("rgba(0, 0, 0, 0.85)");
                daNarr('Я снова в мастерской. Спенсер поднимает глаза — и впервые за все встречи не хмурится. Просто ждёт.');
                daBtn('...', () => window.showSpencerConfrontation(2));
            } else if (step === 2) {
                daNarr('Я говорю о хлипком мальчишке из двора за Нижним. О девочке, которая ломала за него кулаки. О том, что хлипкие так внезапно не раздаются — гора мышц и злости появилась позже. Как маска. Как чужая кожа.');
                daBtn('...', () => window.showSpencerConfrontation(3));
            } else if (step === 3) {
                daSay('icons/spencer.png', '', '#c8b890', 'Спенсер', '(Спенсер молчит долго. Потом медленно улыбается — и улыбка эта хуже его хмури.) Надо же. Подруга детства. Один разговор — и всё сошлось, да? (Он сбрасывает фартук на верстак.) Раз ты так печёшься о броне для Дурриана — значит, ты его союзник. Союзник того, от кого отвернулась сама богиня. Что ж... (Руки ложатся на верстак.) Клеёная лавка — хорошее место умирать.');
                daBtn('(Вступить в бой)', () => window.startSpencerJavelinsBattle(), '#ff8888');
            }
        } catch (e) { console.error('showSpencerConfrontation:', e); }
    };

    window.showSpencerClosed = function (step) {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.85)");
            daClear();
            daNarr('Мастерская заколочена изнутри. Верстак пуст, подставки с латами — пусты. На полу темнеет пятно, которое хозяин уже никогда не вымоет.');
            daBtn('...', () => daClose());
        } catch (e) { console.error('showSpencerClosed:', e); }
    };

    // ==========================================================================
    // === 3. КОВЕАНТ: «УКРАСТЬ БРОНЮ НЕВОЗМОЖНО» (канон) ===
    // ==========================================================================

    window.showKoveantSpencerRefusal = function () {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.85)");
            daClear();
            window.durrianKoveantAsked = true;
            if (typeof durrianKoveantAsked !== 'undefined') durrianKoveantAsked = true;
            daSave();
            daSay('icons/koveant_distrustful.png', '', '#e0c878', 'Ковеант', 'Спенсер?.. (Мрачнеет и потирает рёбра.) Я уже пробовал. Год назад — из спортивного интереса. Замки там не то что детские — они ЗЛЫЕ. А сам Спенсер оказался мужиком покрепче своих замков: я для виду ключи повертел — а он для виду... нет, не для виду — меня едва до лавки домой донесли.');
            daBtn('...', () => window.showKoveantSpencerRefusal2(2));
        } catch (e) { console.error('showKoveantSpencerRefusal:', e); }
    };

    window.showKoveantSpencerRefusal2 = function (step2) {
        try {
            if (step2 === 2) {
                daClear();
                daSay('icons/koveant.png', '', '#e0c878', 'Ковеант', 'Я к нему больше ни ногой. Ни за какие деньги, слышишь? Ни за какие. Даже за твои. А они, между прочим, пригодились бы мне... И даже если ТЫ когда-то вытащил меня из одного архива — даже тогда. Нет.');
                daBtn('...', () => {
                    daClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Украсть броню не выйдет</b><br><small>Ковеант наотрез отказался: замки Спенсера злые, а сам он ещё злее. Оставьте законные пути — спросите тех, кто знает Спенсера давно.</small>`);
                    }
                });
            }
        } catch (e) { console.error('showKoveantSpencerRefusal(2):', e); }
    };

    // ==========================================================================
    // === 4. НЯНЯ: «Я ЕГО ЗАЩИЩАЛА» (канон) → тайна Джавелинса ===
    // ==========================================================================

    window.showNannySpencerScene = function () {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.85)");
            daClear();
            daSay('icons/nanny_eleonora.png', '', '#e8c07a', 'Элеонора', 'Спенсер?.. (Отворачивается к тесту.) Мы почти не говорим теперь — разные у нас дороги, у него — сталь, у меня — тесто. Но в детстве мы росли рядом, в одном дворе за Нижним. И знаешь, что странно, друг Алисии? Это Я его защищала.');
            daBtn('...', () => window.showNannySpencerScene2(2));
        } catch (e) { console.error('showNannySpencerScene:', e); }
    };

    window.showNannySpencerScene2 = function (step2) {
        try {
            if (step2 === 2) {
                daClear();
                daSay('icons/nanny_eleonora.png', '', '#e8c07a', 'Элеонора', 'Спенсер был хлипким малым — ветром сшибало, зубы выбивало по три раза за зиму. Я кулаки о его обидчиков ломала, а он в углу стоял и... запоминал. Ох, как он запоминал.');
                daBtn('...', () => {
                    window.durrianStage = 'truth';
                    if (typeof durrianStage !== 'undefined') durrianStage = 'truth';
                    daSave();
                    daClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Что-то не сходится</b><br><small>Хлипкий мальчишка — и гора мышц с злостью, которую вы видели. Что-то сдвинулось в этом Спенсере. Вернитесь к нему и договорите то, что начали.</small>`);
                    }
                }, '#00ffcc');
            }
        } catch (e) { console.error('showNannySpencerScene(2):', e); }
    };

    // ==========================================================================
    // === 5. БОЙ: ДЖАВЕЛИНС КОУТ (Прозрение / Ужас перед светом) ===
    // ==========================================================================

    window.startSpencerJavelinsBattle = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            daBg('');
            window.closeDialogueView(true);
            setTimeout(() => {
                if (typeof window.startBattle === 'function') window.introThenBattle('spencer_javelins','enemy');
                const bs = window.battleState;
                if (!bs) return;
                bs.enemyHp = JAV_HP;
                bs.enemyMaxHp = JAV_HP;
                bs.enemyDmg = JAV_DMG;
                bs.enemyBaseDmg = JAV_DMG;
                bs.javForesight = 0;
                bs.playerFear = 0;
                let eName = document.getElementById('battle-enemy-name');
                if (eName) eName.innerText = 'Джавелинс Коут';
                let iconContainer = document.getElementById('battle-enemy-icon-container');
                if (iconContainer) {
                    iconContainer.innerHTML = `<img src="icons/card_hammer.png" class="icon-no-frame" alt="">`;
                    iconContainer.style.border = 'none'; iconContainer.style.background = 'transparent';
                    iconContainer.style.boxShadow = '0 0 15px #ff6644';
                }
                let efContainer = document.getElementById('player-fear-container');
                if (efContainer) {
                    efContainer.style.display = 'block';
                    let fBar = document.getElementById('player-fear-bar');
                    if (fBar) fBar.style.width = '0%';
                }
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`<b>ДЖАВЕЛИНС КОУТ!</b> Свечной нож Галдика в маске оружейника.`, '#ff6644');
                    window.logBattle(`Остерегайтесь «Прозрения» — он читает атаки (уклонение + контратаки). Лечение и баффы применяются безнаказанно.`, '#88ccee');
                    window.logBattle(`«Ужас перед светом» жжёт и копит ШКАЛУ УЖАСА.`, '#ff4d4d');
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }, 700);
        } catch (e) { console.error('startSpencerJavelinsBattle:', e); }
    };

    // Финал боя (перехват из combat_end.js)
    window.spencerJavelinsEnd = function (enemyDown, playerDown) {
        try {
            const bs = window.battleState;
            if (!bs) return;
            bs.active = false;
            bs.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            let efContainer = document.getElementById('player-fear-container');
            if (efContainer) efContainer.style.display = 'none';
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (playerDown) {
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Джавелинс оказался сильнее</b><br><small>Вы выбрались из лавки живым — но броня Дурриана всё ещё у него. Вернитесь, когда будете готовы (карточка «Мастерская Спенсера»).</small>`);
                    }
                } else if (enemyDown) {
                    let xp = (typeof window.calculateXpReward === 'function') ? window.calculateXpReward(bs.enemyMaxHp || JAV_HP) : 150;
                    if (typeof window.gainXp === 'function') window.gainXp(xp);
                    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
                    // Промежуточная стадия: после F5 в сцене Грея босс не фармится заново.
                    window.durrianStage = 'javelinsDown';
                    if (typeof durrianStage !== 'undefined') durrianStage = 'javelinsDown';
                    if (typeof saveGame === 'function') saveGame();
                    window.showGreyAmbush(xp);
                }
            }, 1100);
        } catch (e) { console.error('spencerJavelinsEnd:', e); }
    };

    // === ГРЕЙ: ослепляющие иглы, экран гаснет, тело забрано ===
    window.showGreyAmbush = function (xp) {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.95)");
            daClear();
            daNarr('Джавелинс валится наземь — гора мышц сдувается за один выдох. С его пояса ссыпается кошель: звякает золото, катается пара алмазов. Я делаю шаг к добыче...');
            daBtn('...', () => {
                daClear();
                // Ослепляющие иглы: экран полностью гаснет
                let veil = document.createElement('div');
                veil.id = 'grey-needle-veil';
                veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 0.5s ease-in; pointer-events:all;';
                document.body.appendChild(veil);
                setTimeout(() => { veil.style.opacity = '1'; }, 30);
                setTimeout(() => {
                    daBg('');
                    window.closeDialogueView(true);
                    // В темноте — смена текста и снятие вуали
                    setTimeout(() => {
                        veil.style.transition = 'opacity 0.9s ease-out';
                        veil.style.opacity = '0';
                        setTimeout(() => { veil.remove(); }, 950);
                        if (typeof showLootAlert === 'function') {
                            showLootAlert(`<b>ОСЛЕПЛЯЮЩИЕ ИГЛЫ!</b><br><small>Воздух свистит — и экран гаснет полностью. Когда зрение возвращается, мастерская пуста: ни тела, ни кошеля, ни золота с алмазами. На пороге — тонкая игла с серой лентой. <b>Грей</b>, тот самый «нож», забрал своего и скрылся. Награда осталась при нём.</small>`);
                        }
                        // Канон: после кражи Дурриан настигает героя — благодарность
                        // и талант «Ложное благословение». Прежде цепочка
                        // showDurrianThanks не вызывалась нигде — квест висел на 'truth'.
                        setTimeout(() => { if (typeof window.showDurrianThanks === 'function') window.showDurrianThanks(); }, 2200);
                    }, 1400);
                }, 1100);
            });
        } catch (e) { console.error('showGreyAmbush:', e); }
    };

    // ==========================================================================
    // === 6. ОБЁРТКИ (Дурриан / Ковеант / няня) ===
    // ==========================================================================

    if (typeof window.ch3SectantClick === 'function') {
        const __origSectantD = window.ch3SectantClick;
        window.ch3SectantClick = function (idx) {
            // 07.12: днём сектанты спят — не перехватываем клик у базового гейта.
            if (typeof window.ch3IsOutskirtsAwake === 'function' && !window.ch3IsOutskirtsAwake()) return __origSectantD.apply(this, arguments);
            try {
                if (idx === 32 && !(typeof battleState !== 'undefined' && battleState && battleState.active)) {
                    if (window.bartoDead) {
                        window.showDurrianBlocked();
                        return;
                    }
                    if (window.durrianStage === '') { window.startDurrianQuestScene(); return; }
                    if (window.durrianStage === 'active') { window.showDurrianHintScene('quest'); return; }
                    if (window.durrianStage === 'javelinsDown') { window.showDurrianHintScene('truth'); return; }
                    if (window.durrianStage === 'truth') { window.showDurrianHintScene('truth'); return; }
                    if (window.durrianStage === 'done') { window.showDurrianDoneScene(); return; }
                }
            } catch (e) { console.error('ch3SectantClick[durrian]:', e); }
            return __origSectantD.apply(this, arguments);
        };
    }

    window.showDurrianBlocked = function () {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.92)");
            daClear();
            daNarr('(Дурриан сидит, уткнувшись в цепь, и не поднимает глаз. После гибели Барто он не говорит ни о чём, кроме мести — и ни с кем не говорит вовсе.)');
            daBtn('...', () => daClose());
        } catch (e) { console.error('showDurrianBlocked:', e); }
    };

    window.showDurrianDoneScene = function () {
        try {
            if (!daBegin()) return;
            daBg("rgba(0, 0, 0, 0.9)");
            daClear();
            daSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', 'Броню я забрал. Сам — из мастерской, пока та пустовала. Пусть Грей забирает трупы, железки мои. А я... я думаю. Про свет, который почернел. Про тебя. Захочешь испытать Ложное благословение — оно в меню Талантов.');
            daBtn('...', () => daClose());
        } catch (e) { console.error('showDurrianDoneScene:', e); }
    };

    if (typeof window.ch3KoveantClick === 'function') {
        const __origKoveantD = window.ch3KoveantClick;
        window.ch3KoveantClick = function () {
            try {
                // Порядок каноничен: СНАЧАЛА знакомство с Ковеантом (интро),
                // и только потом перехват «про замки Спенсера» — иначе отказ
                // звучал раньше представления (канон 02.10).
                if (window.koveantIntroDone &&
                    (window.durrianStage === 'active' || window.durrianStage === 'truth') &&
                    !window.durrianKoveantAsked) {
                    window.showKoveantSpencerRefusal();
                    return;
                }
            } catch (e) { console.error('ch3KoveantClick[durrian]:', e); }
            return __origKoveantD.apply(this, arguments);
        };
    }

    if (typeof window.ch3NannyClick === 'function') {
        const __origNannyD = window.ch3NannyClick;
        window.ch3NannyClick = function () {
            // 07.12: ночью горожане спят — не перехватываем клик у базового гейта.
            if (typeof window.ch3IsCityAwake === 'function' && !window.ch3IsCityAwake()) return __origNannyD.apply(this, arguments);
            try {
                if ((window.durrianStage === 'active' || window.durrianStage === 'truth') && !window.durrianNannyAsked) {
                    window.durrianNannyAsked = true;
                    if (typeof durrianNannyAsked !== 'undefined') durrianNannyAsked = true;
                    daSave();
                    window.showNannySpencerScene();
                    return;
                }
                // Чеклист 2.3 (16.10): reload посреди сцены — флаг durrianNannyAsked
                // уже сейвнут, а durrianStage ещё 'active' (truth ставится только в
                // конце сцены). Без этой ветки квест навсегда застревает на 'active':
                // переигрываем сцену, она доведёт stage до 'truth'.
                if (window.durrianStage === 'active' && window.durrianNannyAsked) {
                    window.showNannySpencerScene();
                    return;
                }
            } catch (e) { console.error('ch3NannyClick[durrian]:', e); }
            return __origNannyD.apply(this, arguments);
        };
    }

    // ==========================================================================
    // === 7. ПРОЗРЕНИЕ (обёртка castSpell): уклонение 70% + контратака 40% ===
    // ==========================================================================

    window.initDurrianCombatHooks = function () {
        try {
            if (typeof window.castSpell === 'function' && !window.__durrianCastHook) {
                window.__durrianCastHook = true;
                const origCastD = window.castSpell;
                window.castSpell = function (spellId) {
                    const bs = window.battleState;
                    if (bs && bs.enemyType === 'spencer_javelins' && bs.active && !bs.ended &&
                        (bs.javForesight || 0) > 0 && FB_PROSE_LIST.indexOf(spellId) !== -1) {
                        bs.javForesight--;
                        if (Math.random() < 0.30) {
                            if (typeof window.logBattle === 'function') window.logBattle(`Прозрение дрогнуло — удар дошёл!`, '#88ccee');
                            // проваливаемся в оригинал: атака проходит
                        } else {
                            if (typeof window.logBattle === 'function') window.logBattle(`<b>ПРОЗРЕНИЕ!</b> Джавелинс уходит от удара, как читал.`, '#88ccee');
                            if (Math.random() < FORESIGHT_COUNTER) {
                                bs.playerHp = Math.max(0, bs.playerHp - COUNTER_DMG);
                                if (typeof window.logBattle === 'function') window.logBattle(`Контратака из темноты: <b style="color:#ff4d4d;">−${COUNTER_DMG}</b>!`, '#ff4d4d');
                                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                                if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                            }
                            return;
                        }
                    }
                    return origCastD.apply(this, arguments);
                };
            }
        } catch (e) { console.error('initDurrianCombatHooks:', e); }
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { window.initDurrianCombatHooks(); });
    } else {
        window.initDurrianCombatHooks();
    }

})();
