// ============================================================================
// АЛХИМИЯ ИРИСМУНДА (пролог главы 3) — старый алхимик, меню, крафт, фарм.
// Диалог: алхимик цинично зовёт Избавителя «заблудшим ингредиентом», видит
// в нём потенциал и раскрывает, что только варево позволяет изгнанным
// выживать под стенами города. После диалога: alchemyUnlocked=true и на
// главном экране Ирисмунда появляется МЕНЮ АЛХИМИИ (отдельный изолированный
// хаб): три фарм-зоны эссенций, крафт зелий (базовое зелье + эссенция),
// слот зелья под вторым заклинанием, доска ПОВТОРЯЕМЫХ заказов алхимика.
// Эссенции: Опустошённые холмы → нейтральная, Проклятое светлолесье →
// положительная, Алчный провал → отрицательная (дроп с боёв).
// Ассет-хуки: icons/old_alchemist.png (эмодзи-фолбэк ).
// Файл грузится после story_sect.js; использует ch3SetBg из story_chapter3.js.
// ============================================================================

// Рецепты крафта: базовое зелье + эссенция = новое зелье (по канону «и т.д.»
// список будет расширяться — новые базы и новые эссенции добавляются строкой).
window.alchemyRecipes = [
    { id: 'craft_solar',   result: 'potion_solar',   base: 'potion_small_heal', essence: 'essence_positive', name: 'Светозарное зелье' },
    { id: 'craft_maim',    result: 'potion_maim',    base: 'potion_small_heal', essence: 'essence_negative', name: 'Зелье увечий' },
    { id: 'craft_clarity', result: 'potion_clarity', base: 'potion_small_heal', essence: 'essence_neutral',  name: 'Зелье ясности' },
    { id: 'craft_balm',    result: 'nanny_balm',     base: 'potion_small_heal', essence: 'essence_negative', name: 'Запретный бальзам', quest: 'nanny' },
    { id: 'craft_drunk',   result: 'potion_drunk',   base: 'potion_small_heal', essence: 'essence_neutral',  name: 'Опьяняющее зелье', quest: 'cook' },
    { id: 'craft_count_cure', result: 'count_cure',  base: 'potion_small_heal', essence: 'duskcap',          name: 'Снадобье для графа', quest: 'count' }
];

// === Диалог со старым алхимиком (разблокирует меню алхимии) ===

window.startAlchemistMeeting = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.alchemist);
        window.showAlchemistStep(1);
    } catch (e) { console.error('startAlchemistMeeting:', e); }
};

window.showAlchemistStep = function(step) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const alcPortrait = document.getElementById('dlg-portrait');
    if (alcPortrait) alcPortrait.style.opacity = '0';

    if (step === 1) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Хижина у самых стен слеплена из глины, обломков и упрямства. Внутри пахнет уксусом, пеплом и чем-то, от чего ноют зубы. Старик не поднимает головы от колбы — лишь незрячим движением указывает на табурет, будто знал, что ты придёшь.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Присесть)';
        btn.onclick = () => window.showAlchemistStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerText = 'Стой где стоишь. (Втягивает носом воздух.) М-да... Заблудший ингредиент. Сила внутри, не вываренная, не расфасованная — сырьё, бродящее само по себе. Таких через мои двери проходило одиннадцать. Десять я испортил небрежением.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Ингредиент?!';
        btn.onclick = () => window.showAlchemistStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerText = 'Все — ингредиенты, милок. Кто-то — для петель, кто-то — для могил, а кто-то — для великого варева. Город считает тебя мусором за стенами, я вижу в тебе потенциал. Заметь: это я циничнее, но я хотя бы полезен.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showAlchemistStep(4); options.appendChild(btn);
    } else if (step === 4) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerText = 'Знаешь, почему изгнанные ещё дышат под стенами Ирисмунда? Почему те, кому город не дал пристанища, не сдохли в первую же неделю? Варево. Моё варево. Город выбрасывает людей — я подбираю и учу их варить. Здесь алхимия — не ремесло. Здесь она — хлеб и щит.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'И ты научишь меня?';
        btn.onclick = () => window.showAlchemistStep(5); options.appendChild(btn);
    } else if (step === 5) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerHTML = 'Научу тому, что знаю. Но варево начинается с эссенций, а эссенции — в лесах, где твари жрут всё живое. Три места, три силы: <b>Опустошённые холмы</b> дают нейтральную пыль, <b>Проклятое светлолесье</b> — светлые капли, <b>Алчный провал</b> — тёмную жижу. Меню алхимии теперь твоё: ходи, собирай, приноси.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'А квесты будут?';
        btn.onclick = () => window.showAlchemistStep(6); options.appendChild(btn);
    } else if (step === 6) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerText = 'Будут заказы. У меня накопились хотелки, для которых нужны руки помоложе и глупее. Но сначала — эссенции. Разберись с лесом. Меню найдёшь на главном экране. И не разбей мои колбы — я считаю каждую.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Получить доступ к алхимии)';
        btn.onclick = () => window.finishAlchemistMeeting(); options.appendChild(btn);
    }
};

window.finishAlchemistMeeting = function() {
    try {
        window.alchemyUnlocked = true;
        if (typeof alchemyUnlocked !== 'undefined') alchemyUnlocked = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>АЛХИМИЯ ОТКРЫТА!</b><br><br>На главном экране Ирисмунда появилось меню алхимии: три места для добычи эссенций и варка новых зелий. У старика позже появятся заказы.`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishAlchemistMeeting:', e); }
};

// === ОСНОВНОЙ КВЕСТ АЛХИМИКА: «Крепкое для Каспара» (повар в доме Ирисмундов).
// Через этот квест игрок с окраин проходит стражу в богатый район:
// зелье невидимости (выпить при переходе у ворот) + доставка опьяняющего
// зелья повару = его слово страже (постоянный проход, cookDelivered).
// Зелье опьянения добывается одним из трёх способов: сварить у алхимика
// за нейтральную эссенцию, сварить самому в меню алхимии, выиграть флягу
// стражи в кости. Ветка «выпить самому» = пьяный скандал (drunkInsultDone). ===

window.startCookQuestDialogue = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.alchemist);
        window.showCookQuestStep(1);
    } catch (e) { console.error('startCookQuestDialogue:', e); }
};

window.showCookQuestStep = function(step) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const cqPortrait = document.getElementById('dlg-portrait');
    if (cqPortrait) cqPortrait.style.opacity = '0';

    if (step === 1) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'У порога вас ждёт не колба, а свёрток — старик явно готовился. Пахнет укропом, дымом и чем-то бочковым.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Присесть)';
        btn.onclick = () => window.showCookQuestStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerHTML = 'Дело есть, милок. Такое, что дешевле рук не найдёшь. <b>Каспар</b>. Повар в доме самого графа Ирисмунда — того, чьим именем город зовут. Тридцать лет дружбы: я его поил отваром от хандры, он меня — супом, от которого не пахнет нищетой. И вот беда: в благородных домах слугам всухую нельзя — закон приличий. А повару с его руками без крепкого никак. Принеси ему варева покрепче.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'А как я войду в город?';
        btn.onclick = () => window.showCookQuestStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerHTML = 'А вот для этого — держи. (Сует мутную флягу.) <b>Зелье невидимости</b>. Те стражники у ворот помнят тебя в лицо — стащили же с повозки. Выпьешь у самых ворот и проскользнёшь мимо них, как утренний туман. В дом тебя Алисия пустит — она тебя помнит. Вот только на кухню ещё пробиться надо: хозяйка насмерть стоит на пороге. А крепкое для Каспара раздобудь как знаешь: у меня — за нейтральную эссенцию, в меню — сам свари, или флягу у стражи в кости обыграй, если они тебя любят.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Взять флягу и взяться за дело)';
        btn.onclick = () => window.finishCookQuestOffer(); options.appendChild(btn);

        let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = '(Отойти)';
        btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
    }
};

window.finishCookQuestOffer = function() {
    try {
        window.cookQuestStarted = true;
        if (typeof cookQuestStarted !== 'undefined') cookQuestStarted = true;
        let pInvCook = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvCook.consumables = pInvCook.consumables || {};
        pInvCook.consumables['potion_invisibility'] = (pInvCook.consumables['potion_invisibility'] || 0) + 1;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>НОВЫЙ КВЕСТ: «Крепкое для Каспара»</b><br><br>Отнесите повару опьяняющее зелье — фляга невидимости пропустит вас через стражу у ворот.<br><small>Подробности и прогресс — в «Заданиях».</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishCookQuestOffer:', e); }
};

// Повторный разговор с алхимиком: варка за эссенции, меню. Тон меняется,
// если Избавитель выпил варево для Каспара (drunkInsultDone).
window.alchemistFollowTalk = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.alchemist);
        window.showAlchemistFollowStep(1);
    } catch (e) { console.error('alchemistFollowTalk:', e); }
};

window.showAlchemistFollowStep = function(step) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const cfPortrait = document.getElementById('dlg-portrait');
    if (cfPortrait) cfPortrait.style.opacity = '0';

    if (step === 1) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        let pInvF = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvF.consumables = pInvF.consumables || {};
        let essCnt = pInvF.consumables['essence_neutral'] || 0;
        let invisCnt = pInvF.consumables['potion_invisibility'] || 0;
        // Фляга невидимости нужна для прохода, пока ворота не улажены.
        // Потерял/выпил/чит сбросил мир — старик перевыдаёт БЕСПЛАТНО,
        // иначе квест «Крепкое для Каспара» становится невыполнимым.
        let needInvis = !window.cookDelivered && !window.gateOpen && invisCnt === 0;

        if (window.drunkInsultDone && !window.cookDelivered) {
            if (text) text.innerHTML = 'А-а-а, ты-ы... (Трясёт колбой, не глядя.) Варево, что я для друга варил, ты собственным горлом слил и перед его господами опозорился. Ладно. Каспару всё равно нужно — он-то не виноват, что посыльный свинья. Но по-доброму больше не жди.';
        } else if (window.cookDelivered) {
            if (text) text.innerHTML = 'Каспар писал... ну, орал через забор, — что доволен. И стража у ворот тебя теперь знает: слово повара весит больше золота. Что нужно, милок?';
        } else {
            let flaskLine = needInvis
                ? '<br>И флягу невидимости ты, я вижу, извёл. (Цокает языком.) Курьер без фляги мне не курьер. На, наливай заново — даром. В следующий раз — за эссенцию.'
                : ' Нейтральная эссенция — на любое из двух варев. Каспар ждёт.';
            if (text) text.innerHTML = 'Что нужно, милок?' + flaskLine + (essCnt > 0 ? '' : '<br><small>(Нейтральной эссенции при тебе нет — она пылится на Опустошённых холмах.)</small>');
        }

        // Квест «Тень над графом» (анти-софтлок): сумеречник потерян/извёден —
        // цистерны не закрываются, глоука можно перебить. Старик подсказывает.
        if ((window.countCureStage === 'lorianAgreed' || window.countCureStage === 'duskcap') &&
            !window.countRisen && !(pInvF.consumables['duskcap'] > 0)) {
            if (text) text.innerHTML += '<br><small>(«Сумеречник твой, я вижу, сгинул. Цистерны под Нижним никуда не делись: ночь, спуск — глоук заведётся снова. Не сумлевайся.»)</small>';
        }

        if (needInvis) {
            let btnG = document.createElement('button'); btnG.className = 'dialogue-btn'; btnG.style.color = '#00ffcc';
            btnG.innerText = '(Взять зелье невидимости заново — даром)';
            btnG.onclick = () => window.alchemistReGiftInvisibility(); options.appendChild(btnG);
        }

        let btnA = document.createElement('button'); btnA.className = 'dialogue-btn';
        btnA.innerText = 'Сварить «Опьяняющее зелье» (Нейтральная эссенция ×1)';
        btnA.onclick = () => window.alchemistBrew('potion_drunk'); options.appendChild(btnA);

        if (!window.gateOpen) {
            let btnB = document.createElement('button'); btnB.className = 'dialogue-btn';
            btnB.innerText = 'Сварить «Зелье невидимости» (Нейтральная эссенция ×1)';
            btnB.onclick = () => window.alchemistBrew('potion_invisibility'); options.appendChild(btnB);
        }

        // Квест «Тень над графом»: варка снадобья у старика (по пометкам Лориана).
        // Тот же рецепт, что и в меню алхимии: малое зелье здоровья + сумеречник.
        let ccBrewOpen = (window.countCureStage === 'lorianAgreed' || window.countCureStage === 'duskcap' || window.countCureStage === 'cureBrewed') && !window.countRisen;
        if (ccBrewOpen) {
            let duskCnt = pInvF.consumables['duskcap'] || 0;
            let healCnt = pInvF.consumables['potion_small_heal'] || 0;
            let btnE = document.createElement('button'); btnE.className = 'dialogue-btn'; btnE.style.color = '#00ffcc';
            btnE.innerText = 'Сварить «Снадобье для графа» (Малое зелье здоровья ×1 + Сумеречник ×1)' + (healCnt >= 1 && duskCnt >= 1 ? '' : ' — не хватает ингредиентов');
            btnE.onclick = () => window.craftAlchemyPotion('craft_count_cure'); options.appendChild(btnE);
        }

        let btnC = document.createElement('button'); btnC.className = 'dialogue-btn'; btnC.style.color = '#00ffcc';
        btnC.innerText = 'Открыть меню алхимии';
        btnC.onclick = () => { window.closeDialogueView(true); if (typeof window.openAlchemyHub === 'function') window.openAlchemyHub(); }; options.appendChild(btnC);

        let btnD = document.createElement('button'); btnD.className = 'dialogue-btn'; btnD.innerText = 'Отойти';
        btnD.onclick = () => { const d = document.getElementById('dialogue-screen'); if (d) d.style.background = ''; window.closeDialogueView(true); }; options.appendChild(btnD);
    }
};

// Варка у алхимика за нейтральную эссенцию: opьяняющее или невидимость.
// Бесплатная перевыдача зелья невидимости: квест активен, ворота не улажены,
// фляги при игроке нет (потерял/выпил/мир сброшен читом) — иначе квест мёртв.
window.alchemistReGiftInvisibility = function() {
    try {
        let pInvR = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvR.consumables = pInvR.consumables || {};
        pInvR.consumables['potion_invisibility'] = (pInvR.consumables['potion_invisibility'] || 0) + 1;
        if (typeof saveGame === 'function') saveGame();
        if (typeof renderInventory === 'function') renderInventory();
        if (typeof updateMainCards === 'function') updateMainCards();
        if (typeof showLootAlert === 'function') showLootAlert(`<b>Зелье невидимости</b> ×1<br><small>«Не благодари. Но к Каспару — без приключений, милок.»</small>`);
        window.showAlchemistFollowStep(1);
    } catch (e) { console.error('alchemistReGiftInvisibility:', e); }
};

// Варка у алхимика за нейтральную эссенцию: opьяняющее или невидимость.
window.alchemistBrew = function(resultId) {
    try {
        let pInvB = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInvB.consumables = pInvB.consumables || {};
        if ((pInvB.consumables['essence_neutral'] || 0) < 1) {
            if (typeof showLootAlert === 'function') showLootAlert(`<b>Не хватает ингредиентов!</b><br><br>Старику нужна <b>Нейтральная эссенция ×1</b> — она пылится на Опустошённых холмах.`);
            return;
        }
        pInvB.consumables['essence_neutral']--;
        pInvB.consumables[resultId] = (pInvB.consumables[resultId] || 0) + 1;
        if (typeof saveGame === 'function') saveGame();
        if (typeof renderInventory === 'function') renderInventory();
        if (typeof updateMainCards === 'function') updateMainCards();
        let nm = ((typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {}))[resultId] || { name: resultId, icon: 'icons/card_alchemy.png', emoji: '' };
        let nmIcon = (typeof window.renderEntityIcon === 'function') ? window.renderEntityIcon(nm, '1.3rem') : '';
        if (typeof showLootAlert === 'function') showLootAlert(`<b>СВАРЕНО: ${nm.name}</b><br><br>${nmIcon} ${nm.name} ×1 теперь у вас.`);
        window.showAlchemistFollowStep(1);
    } catch (e) { console.error('alchemistBrew:', e); }
};

// === Ветка бальзама для няни особняка (квест «Запретное лекарство») ===

window.startAlchemistBalmDialogue = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.alchemist);
        window.showAlchemistBalmStep(1);
    } catch (e) { console.error('startAlchemistBalmDialogue:', e); }
};

window.showAlchemistBalmStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const balmPortrait = document.getElementById('dlg-portrait');
    if (balmPortrait) balmPortrait.style.opacity = '0';

    if (step === 1) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerText = 'Особняк, говоришь... Элеонора. Тридцать лет варила им сиропы от простуды, а в мою дверь ни разу не постучала — пока её господину не стало совсем худо. (Хмыкает.) Ну-ну. Что за варево им нужно?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Няня из особняка просила особое лекарство... То, о чём молчат молитвы.';
        btn.onclick = () => window.showAlchemistBalmStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
        if (text) text.innerText = 'А-а, значит, молитвы кончились. (Помешивает колбу.) Тогда — бальзам по рецепту, которого нет ни в одном городском фолианте: основа — обычное зелье здоровья, да теневая жижа из Алчного провала. И запомни, ингредиент: для особняка я этого не варил. Для тебя — сварю. Молчание — бесплатно.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Получить рецепт бальзама)';
        btn.onclick = () => window.finishAlchemistBalm(); options.appendChild(btn);
    }
    } catch (eBalm) {
        console.error('showAlchemistBalmStep:', eBalm);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

window.finishAlchemistBalm = function() {
    try {
        window.nannyBalmKnown = true;
        if (typeof nannyBalmKnown !== 'undefined') nannyBalmKnown = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        window.openAlchemyHub();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>НОВЫЙ РЕЦЕПТ: «Запретный бальзам»</b><br><br>Малое зелье здоровья ×1 + Отрицательная эссенция ×1.<br><small>Рецепт появился в меню алхимии, пока идёт квест «Запретное лекарство».</small>`);
        }
    } catch (e) { console.error('finishAlchemistBalm:', e); }
};

// === КВЕСТ «ТЕНЬ НАД ГРАФОМ»: сцены алхимика (вызовы из ch3AlchemistClick
// в story_time.js по стадиям countCureStage). ===

// Стадия 'diagnosis': по рассказу предполагает Сумрачную Чахотку, но без
// образца дыхания графа диагноз не подтвердить. Диагноз — ДЕЛО ЛОРИАНА.
window.startAlchemistDiagnosis = function () {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.alchemist);
        window.showAlchemistDiagnosisStep(1);
    } catch (e) { console.error('startAlchemistDiagnosis:', e); }
};

window.showAlchemistDiagnosisStep = function (step) {
    try {
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        const options = document.getElementById('dlg-options');
        if (!options) return;
        options.innerHTML = '';
        const adPortrait = document.getElementById('dlg-portrait');
        if (adPortrait) adPortrait.style.opacity = '0';

        if (step === 1) {
            window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
            if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
            if (text) text.innerHTML = 'Граф, говоришь... месяц лежит, тает на глазах, молитвы только хуже делают?.. (Помешивает колбу, не глядя.) Молитвы всегда только хуже делают — от них никто не ел и не спал. По твоим словам похоже на одну хворь, которую я нюхал в подвалах сорок лет назад. <b>Сумрачная Чахотка</b>. Не заговор, не яд и не «свет» — болезнь, старая, как сырость. Но «похоже» — не диагноз, милок. Нос мой уже не тот.';

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
            btn.onclick = () => window.showAlchemistDiagnosisStep(2); options.appendChild(btn);
        } else if (step === 2) {
            window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
            if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
            if (text) text.innerHTML = 'Принеси мне то, чем он дышит у изголовья. <b>Флакон воздуха от самого ложа графа</b> — у нянек особняка спроси, они знают, как это делается. По одному дыханию мой нос ещё чего-то стоит. А подтвердить диагноз должен не я — мой <b>ученик Лориан</b>. Но об этом после. Сначала флакон.';

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
            btn.innerText = '(Запомнить. За флаконом — к Элеоноре)';
            btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
        }
    } catch (eAD) {
        console.error('showAlchemistDiagnosisStep:', eAD);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// Стадия 'lowerOpen' (флакон на руках): старик подтверждает — диагноз ставит
// его ученик Лориан, ушедший в Нижний Ирисмунд. Открывает дорогу в Нижний
// (lowerDistrictOpen). Играется один раз — условие само гаснет после флага.
window.startAlchemistLorianRoute = function () {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.alchemist);
        window.showAlchemistLorianRouteStep(1);
    } catch (e) { console.error('startAlchemistLorianRoute:', e); }
};

window.showAlchemistLorianRouteStep = function (step) {
    try {
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        const options = document.getElementById('dlg-options');
        if (!options) return;
        options.innerHTML = '';
        const alPortrait = document.getElementById('dlg-portrait');
        if (alPortrait) alPortrait.style.opacity = '0';

        if (step === 1) {
            window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
            if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
            if (text) text.innerHTML = '(Нюхает флакон долго, с закрытыми глазами.) Сырость, старость и... да. Ставлю на Чахотку. Но с точностью у меня уже туго — а ошибиться на графе тебе не дадут. (Отдаёт флакон.) Есть один нос лучше моего. <b>Лориан</b>. Мой ученик. Заносчивый, ядовитый — в обоих смыслах, — да ещё и графа вашего ненавидит так, что готов чертить его имя на выгребной стенке. Но диагност он из моих. Лучший.';

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'И где его искать?';
            btn.onclick = () => window.showAlchemistLorianRouteStep(2); options.appendChild(btn);
        } else if (step === 2) {
            window.setDialoguePortrait('icons/old_alchemist.png', '', '#7fa650');
            if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#7fa650'; }
            if (text) text.innerHTML = 'Ушёл из моих окраин вниз — в <b>Нижний Ирисмунд</b>, варит свою ядовитую химию. (Машет рукой.) Спуски туда открыты: из богатого квартала вниз — один эпизод, с окраин через проломы в гнилой стене — два. Скажи, что от меня, — он всё равно выгонит, но хотя бы дослушает.';

            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
            btn.innerText = '(Запомнить путь к ученику)';
            btn.onclick = () => window.finishAlchemistLorianRoute(); options.appendChild(btn);
        }
    } catch (eAL) {
        console.error('showAlchemistLorianRouteStep:', eAL);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

window.finishAlchemistLorianRoute = function () {
    try {
        window.lowerDistrictOpen = true;
        if (typeof lowerDistrictOpen !== 'undefined') lowerDistrictOpen = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>ДОРОГА В НИЖНИЙ ИРИСМУНД ОТКРЫТА</b><br><small>Из богатого района вниз — 1 эпизод времени, с окраин через проломы — 2. Мастерская Лориана ждёт: постучите и будьте готовы к словам, которые лечат хуже яда.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishAlchemistLorianRoute:', e); }
};

// === МЕНЮ АЛХИМИИ (изолированный хаб, как хаб изгоев) ===

window.openAlchemyHub = function() {
    try {
        window.closeDialogueView(true);
        window.manorHubActive = false; window.libraryHubActive = false;
        window.ballHubActive = false; window.castleTierHubActive = false;
        window.alchemyHubActive = true;
        window.sectHubActive = false;
        let nav = document.querySelector('.bottom-nav');
        if (nav) nav.style.display = 'none';
        let menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = 'none';
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('openAlchemyHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
};

window.closeAlchemyHub = function() {
    try {
        window.alchemyHubActive = false;
        let nav = document.querySelector('.bottom-nav');
        if (nav) nav.style.display = 'flex';
        let menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = '';
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('closeAlchemyHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
};

// === КРАФТ: базовое зелье + эссенция = новое зелье ===

window.craftAlchemyPotion = function(recipeId) {
    try {
        let recipe = (window.alchemyRecipes || []).find(r => r.id === recipeId);
        if (!recipe) return;
        let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInv.consumables = pInv.consumables || {};
        let db = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
        let baseName = (db[recipe.base] && db[recipe.base].name) || recipe.base;
        let essName = (db[recipe.essence] && db[recipe.essence].name) || recipe.essence;
        let baseCnt = pInv.consumables[recipe.base] || 0;
        let essCnt = pInv.consumables[recipe.essence] || 0;

        if (baseCnt < 1 || essCnt < 1) {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Не хватает ингредиентов!</b><br><br>Нужно: ${baseName} ×1 (есть ${baseCnt}) и ${essName} ×1 (есть ${essCnt}).<br><small>Эссенции добываются в трёх лесах за стенами.</small>`);
            }
            return;
        }

        // Крафт = живое действие: сбрасывает челночную цепочку дорог (story_time.js).
        if (typeof window.ch3MarkAction === 'function') window.ch3MarkAction();
        pInv.consumables[recipe.base]--;
        pInv.consumables[recipe.essence]--;
        pInv.consumables[recipe.result] = (pInv.consumables[recipe.result] || 0) + 1;
        // «Снадобье для графа» сварено: стадия квеста «Тень над графом»
        // сдвигается на «нести Элеоноре».
        if (recipe.id === 'craft_count_cure' && !window.countRisen) {
            // Цепочка лечения: balm → diagnosis → lorianAgreed → duskcap.
            // Не перескакиваем диагноз/согласие Лориана, если зелье сварили раньше.
            if ((window.countCureStage || '') === 'duskcap') {
                window.countCureStage = 'cureBrewed';
                if (typeof countCureStage !== 'undefined') countCureStage = 'cureBrewed';
            }
        }
        if (typeof saveGame === 'function') saveGame();
        if (typeof renderInventory === 'function') renderInventory();
        if (typeof updateMainCards === 'function') updateMainCards();

        let resName = (db[recipe.result] && db[recipe.result].name) || recipe.name;
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>ВАРЕВО ГОТОВО!</b><br><br>${baseName} ×1 + ${essName} ×1 →<br><b style="color:#7fa650;">${resName} ×1</b>`);
        }
    } catch (e) { console.error('craftAlchemyPotion:', e); }
};

// === Слот зелья (боевой слот под вторым заклинанием) ===

window.setBattlePotionSlot = function(itemId) {
    try {
        let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        let cnt = (pInv && pInv.consumables && pInv.consumables[itemId]) || 0;
        if (cnt <= 0) return;
        window.battlePotionSlot = itemId;
        if (typeof battlePotionSlot !== 'undefined') battlePotionSlot = itemId;
        if (typeof saveGame === 'function') saveGame();
        if (typeof renderBattleSpells === 'function') renderBattleSpells();
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('setBattlePotionSlot:', e); }
};

window.clearBattlePotionSlot = function() {
    try {
        window.battlePotionSlot = '';
        if (typeof battlePotionSlot !== 'undefined') battlePotionSlot = '';
        if (typeof saveGame === 'function') saveGame();
        if (typeof renderBattleSpells === 'function') renderBattleSpells();
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('clearBattlePotionSlot:', e); }
};

// === ПОВТОРЯЕМЫЕ ЗАКАЗЫ АЛХИМИКА (доска в хабе) ===
// Каждый заказ сжигает эссенции (утилизатор фарма) и платит золотом плюс
// редкими зельями. Заказы вращаются случайно, без немедленного повтора
// последнего. Флаги: alchOrderActive ('' = заказа нет), alchOrderLastId,
// alchOrderDone (state.js).

window.alchOrderPool = [
    { id: 'order_heal_supply',  title: 'Лекарство для окраин', req: { essence_neutral: 2 },                              rewardGold: 200, rewardItems: { potion_small_heal: 2 } },
    { id: 'order_light_test',   title: 'Свет на проверку',     req: { essence_positive: 3 },                             rewardGold: 260, rewardItems: { potion_solar: 1 } },
    { id: 'order_dark_extract', title: 'Тёмный экстракт',      req: { essence_negative: 3 },                             rewardGold: 260, rewardItems: { potion_maim: 2 } },
    { id: 'order_three_forces', title: 'Три силы',             req: { essence_neutral: 1, essence_positive: 1, essence_negative: 1 }, rewardGold: 320, rewardItems: { potion_clarity: 1, potion_solar: 1 } },
    { id: 'order_panic_stock',  title: 'Панический запас',     req: { essence_positive: 2, essence_negative: 2 },         rewardGold: 380, rewardItems: { potion_solar: 1, potion_maim: 1 } },
    { id: 'order_exp_probes',   title: 'Пробы опыта',          req: { essence_neutral: 4 },                              rewardGold: 300, rewardItems: { potion_clarity: 2 } }
];

window.getAlchOrder = function(orderId) {
    let id = (typeof orderId !== 'undefined' && orderId) ? orderId : window.alchOrderActive;
    if (!id) return null;
    return (window.alchOrderPool || []).find(o => o.id === id) || null;
};

window.rollAlchOrder = function(excludeId) {
    try {
        let pool = (window.alchOrderPool || []).filter(o => o && o.id && o.id !== excludeId);
        if (!pool.length) {
            // Чеклист 3.8/4.1: пустой пул ИЛИ нет альтернативы последнему
            // заказу — чистим active, а не выдаём excludeId повторно,
            // иначе доска застревает на одном и том же заказе.
            window.alchOrderActive = '';
            if (typeof alchOrderActive !== 'undefined') alchOrderActive = '';
            return '';
        }
        let pick = pool[Math.floor(Math.random() * pool.length)];
        window.alchOrderActive = pick.id;
        if (typeof alchOrderActive !== 'undefined') alchOrderActive = pick.id;
        if (typeof saveGame === 'function') saveGame();
        return pick.id;
    } catch (e) { console.error('rollAlchOrder:', e); return ''; }
};

window.takeAlchOrder = function() {
    try {
        if (window.alchOrderActive && window.getAlchOrder(window.alchOrderActive)) return;
        if (window.alchOrderActive) {
            // Чеклист 3.8: id из старого сейва не найден в пуле — сбрасываем,
            // иначе guard выше навсегда блокирует новые заказы.
            window.alchOrderActive = '';
            if (typeof alchOrderActive !== 'undefined') alchOrderActive = '';
        }
        window.rollAlchOrder(window.alchOrderLastId || '');
        if (typeof showLootAlert === 'function') {
            let o = window.getAlchOrder();
            if (o) showLootAlert(`<b>ЗАКАЗ ВЗЯТ: ${o.title}</b><br><small>Принесите старику нужные эссенции — награда ждёт на доске.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('takeAlchOrder:', e); }
};

window.completeAlchOrder = function() {
    try {
        let order = window.getAlchOrder();
        if (!order) return;
        let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
        pInv.consumables = pInv.consumables || {};
        let db = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});

        let missing = [];
        Object.keys(order.req).forEach(essId => {
            let need = order.req[essId];
            let have = pInv.consumables[essId] || 0;
            if (have < need) {
                let n = (db[essId] && db[essId].name) || essId;
                missing.push(`${n} ×${need - have}`);
            }
        });
        if (missing.length) {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>НЕ ХВАТАЕТ ЭССЕНЦИЙ!</b><br><br>Добрать: ${missing.join(', ')}.<br><small>Эссенции — в трёх фарм-зонах алхимии.</small>`);
            }
            return;
        }

        // Чеклист 3.7 (16.10): двойной клик «Сдать» — rollAlchOrder меняет
        // active синхронно, и второй вызов сдавал уже следующий заказ.
        // Кулдаун на успешную сдачу (как spellCooldown в бою).
        let nowAlch = Date.now();
        if (nowAlch - (window.__alchLastSubmit || 0) < 1500) return;
        window.__alchLastSubmit = nowAlch;

        Object.keys(order.req).forEach(essId => { pInv.consumables[essId] -= order.req[essId]; });
        if (typeof playerGold !== 'undefined') playerGold += order.rewardGold;
        if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;

        let rewardLines = [];
        Object.keys(order.rewardItems || {}).forEach(itemId => {
            let amt = order.rewardItems[itemId];
            pInv.consumables[itemId] = (pInv.consumables[itemId] || 0) + amt;
            let inf = db[itemId] || { name: itemId, emoji: '' };
            let infIcon = (typeof window.renderEntityIcon === 'function' && db[itemId]) ? window.renderEntityIcon(inf, '1.2rem') : '';
            rewardLines.push(`${infIcon} ${inf.name} ×${amt}`);
        });

        let doneId = order.id;
        window.alchOrderDone = (window.alchOrderDone || 0) + 1;
        if (typeof alchOrderDone !== 'undefined') alchOrderDone = window.alchOrderDone;
        window.alchOrderLastId = doneId;
        if (typeof alchOrderLastId !== 'undefined') alchOrderLastId = doneId;
        window.rollAlchOrder(doneId);
        if (typeof saveGame === 'function') saveGame();
        if (typeof renderInventory === 'function') renderInventory();

        let next = window.getAlchOrder();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>ЗАКАЗ ВЫПОЛНЕН: ${order.title}</b><br><br>+${order.rewardGold} золота<br>${rewardLines.join('<br>')}<br><small>${next ? 'Новый заказ уже на доске: ' + next.title : ''}</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('completeAlchOrder:', e); }
};
