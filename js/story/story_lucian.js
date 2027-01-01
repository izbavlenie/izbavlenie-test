// ============================================================================
// ГЛАВА 3 «ИРИСМУНД»: ЛЮЦИАН — ЛАВКА ЗАЧАРОВАННЫХ ПОСОХОВ (богатый район).
// Канон 2026-09-28: местный маг, юноша ~18 лет, которому дико тоскливо в
// глухомани Ирисмунда. Разговорившись с Избавителем и поняв, что тот
// разбирается в магии, дивится его незнанию катализаторов-посохов и открывает
// ему свою лавку. ПЕРВЫЙ ПОСОХ: «Посох слабой помощи» (750 золота) — +5% к
// эффективности заклинаний: целителю лечит на 5% больше, искусителю контроль
// держит на 5% дольше (2→3 хода из-за пошаговой гранулярности), аннигилятору
// бьёт на 5% сильнее, защитнику/друиду баффы крепче/дольше. Введение
// staffEnchant='minor' (значение 'student' — отменённая стойка особняка).
// У Люциана будет СВОЙ КВЕСТ на особый посох для каждого класса (позже).
// С началом акта 2 лавка остаётся, но ПОЛУЧИТЬ ПОСОХ нельзя (TODO: гейт по
// флагу акта 2, когда появится бал).
// Флаги: lucianIntroDone (полный цикл state.js), staffEnchant.
// Ассет-хук: icons/lucian.png (фолбэк ), img/bg_irismond_lucian.webp (фон
// лавки, реестр CH3_BG в story_chapter3.js). Файл грузится после story_time.js.
// ============================================================================

window.ch3LucianClick = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        // Слепота после опыта на себе: Люциан рядом, время суток не важно —
        // иначе ночной гейт закрывал бы выход из тумана навсегда.
        if (window.lucianBlindActive) {
            const diagB = document.getElementById('dialogue-screen');
            if (!diagB) return;
            diagB.style.display = 'flex';
            diagB.style.opacity = '1';
            if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.lucian);
            window.showLucianStep(20);
            return;
        }
        // Ночное испытание Иллюминатоса: Люциан ждёт на улице богатого района
        // (обход ночного гейта — он не спит, пока идёт эксперимент).
        if (window.lucianIllumAgreed && !window.lucianIllumOutcome && window.ch3TimeOfDay === 'night') {
            const diagN = document.getElementById('dialogue-screen');
            if (!diagN) return;
            diagN.style.display = 'flex';
            diagN.style.opacity = '1';
            if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.upper);
            window.showLucianIllumStep(41);
            return;
        }
        if (typeof window.ch3IsCityAwake === 'function' && !window.ch3IsCityAwake()) {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Лавка заперта</b><br><small>Люциан отсыпается — горожане ложатся с закатом. Он на ногах утром, днём и вечером.</small>`);
            }
            return;
        }
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.lucian);
        if (!window.lucianIntroDone) {
            window.showLucianStep(1);
        } else if (window.lucianIllumOutcome && window.lucianIllumOutcome !== 'fled' && !window.lucianQuestDone) {
            window.showLucianIllumStep(49);
        } else if (window.lucianTestDone && !window.lucianIllumAgreed && !window.lucianIllumOutcome && !window.lucianQuestDone) {
            window.showLucianIllumStep(40);
        } else {
            window.showLucianStep(10);
        }
    } catch (e) { console.error('ch3LucianClick:', e); }
};

window.showLucianStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    // Боевые итоги (32/33) вызываются ИЗ combat_end ПОСЛЕ endBattleView —
    // dialogue-screen остаётся display:none, сцена рендерится в скрытый блок
    // и игрок/бот возвращается в лавку с повторным отчётом (петля 10.10).
    const diagRoot = document.getElementById('dialogue-screen');
    if (diagRoot) { diagRoot.style.display = 'flex'; diagRoot.style.opacity = '1'; }
    options.innerHTML = '';
    const lucPortrait = document.getElementById('dlg-portrait');
    if (lucPortrait) lucPortrait.style.opacity = '0';

    if (step === 1) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Между домами зажата узкая лавчонка с вывеской «Редкости. Честно. Почти». На пороге — юноша лет восемнадцати в дорогом, но помятом камзоле: он лениво жонглирует бледной искрой и смотрит на улицу взглядом человека, забытого богами и географией.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Подойти)';
        btn.onclick = () => window.showLucianStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/lucian_sly.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'О. Живой человек. Не стражник, не ябедник и не просит подаяния — уже праздник. Я Люциан. Столичный маг... «временно прикомандированный» сюда. Знаешь, что бывает с тем, кто на приёме у князя уронил искру на парик его любимицы? Его «прикомандировывают» в Ирисмунд.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showLucianStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/lucian_sly.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Но вот что странно... (Втягивается, щурясь.) В вас есть сила. Настоящая, непонятая — вы сами-то понимаете, что носите? И при этом вы ходите БЕЗ ПОСОХА?! Не знаете про катализаторы?! Н-да. Восток. Ладно. Мне от тоски нужен хоть один разумный посетитель — загляни в мою лавку.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Заглянуть в лавку)';
        btn.onclick = () => window.finishLucianIntro(); options.appendChild(btn);
    } else if (step === 10) {
        // Меню лавки: посох слабой помощи / квест подопытного.
        window.setDialoguePortrait('icons/lucian_sly.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (window.lucianIllumOutcome === 'fled') {
            // Побег от барона: Люциан обижен, но лавка работает, отношения целы.
            if (text) text.innerText = '...Занят. (Не поднимает глаз от верстака.) Испытание, о котором ты спрашивал, больше не обсуждается. Хорошо, что вообще заглянул. Что нужно?';
        } else if (window.staffEnchant === 'order3') {
            if (text) text.innerText = '«Посох Третьего Порядка» — вершина моей работы, и он ваш. Не разменяешь, не продашь. Когда-нибудь сделаю и лучше — когда в этом городе хоть что-нибудь произойдёт.';
        } else if (window.staffEnchant) {
            if (text) text.innerText = '«Посох слабой помощи» уже грел ваши ладони — не разменяешь, не продашь, он ваш. А вот что у меня на верстаке — спроси про особые посохи.';
        } else {
            if (text) text.innerText = 'Смотри. Не роскошь — инструмент. Древко помнит форму заклинания, и заклинание выходит ровнее, крепче, дольше. Первый посох для мастера — как честная ручка для писца. «Посох слабой помощи»: любая ваша магия станет на пять сотых лучше — что лечит, то лечит больше; что держит, то держит дольше; что жжёт — то жжёт злее.';
        }

        if (!window.staffEnchant) {
            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
            btn.innerText = 'Купить «Посох слабой помощи» (750 золота)';
            btn.onclick = () => window.buyMinorStaff(); options.appendChild(btn);
        }
        if (window.lucianQuestActive && window.lucianTestSubject && !window.lucianTestDone) {
            if (window.lucianTestSubject === 'soldier') {
                let btnR = document.createElement('button'); btnR.className = 'dialogue-btn'; btnR.style.color = '#00ffcc';
                btnR.innerText = '(Сообщить, что солдат на месте)';
                btnR.onclick = () => window.showLucianStep(30); options.appendChild(btnR);
            } else {
                let btnR = document.createElement('button'); btnR.className = 'dialogue-btn'; btnR.style.color = '#00ffcc';
                btnR.innerText = '(Сообщить о согласии Алисии)';
                btnR.onclick = () => window.showLucianStep(34); options.appendChild(btnR);
            }
        } else if (window.lucianTestDone) {
            let btnT = document.createElement('button'); btnT.className = 'dialogue-btn';
            btnT.innerText = '(Спросить о дальнейших испытаниях)';
            btnT.onclick = () => window.showLucianStep(35); options.appendChild(btnT);
        } else if (window.lucianQuestActive && !window.lucianTestSubject) {
            // Чеклист 3.9 (16.10): после «Отойти»/подсказок из шага 11 квест
            // активен, субъект не выбран — раньше кнопка «Спросить про особые
            // посохи» исчезала (требовалось !questActive) и путь «Испытать на
            // себе» терялся навсегда.
            let btnQ = document.createElement('button'); btnQ.className = 'dialogue-btn';
            btnQ.innerText = '(Спросить про особые посохи)';
            btnQ.onclick = () => window.showLucianStep(11); options.appendChild(btnQ);
        } else if (!window.lucianQuestActive) {
            let btnQ = document.createElement('button'); btnQ.className = 'dialogue-btn';
            btnQ.innerText = '(Спросить про особые посохи)';
            btnQ.onclick = () => window.showLucianStep(11); options.appendChild(btnQ);
        }

        let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
        btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
    } else if (step === 11) {
        // === КВЕСТ «ПОДОПЫТНЫЙ»: испытать посох Ослепения тремя способами ===
        window.setDialoguePortrait('icons/lucian_focused.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (!window.lucianQuestActive) {
            if (text) text.innerText = 'Особый посох... Ладно, признаюсь. (Понижает голос.) Я почти доделал «Посох Третьего Порядка» — древко, что меняет сами заклинания старшего круга. Жгучее — жжёт по-настоящему. Стоячее — отвечает ударом. Одна беда: я понятия не имею, как оно бьёт по живому человеку, а испытывать на себе... мне. Мне нужен подопытный.';

            let btnA = document.createElement('button'); btnA.className = 'dialogue-btn'; btnA.style.color = '#00ffcc';
            btnA.innerText = '(Иронично: «Дай угадаю — тебе нужен подопытный»)';
            btnA.onclick = () => window.acceptLucianQuest(); options.appendChild(btnA);

            let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
            btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
        } else {
            if (text) text.innerText = 'Итак... кто посмотрит в ослепление во имя науки? Учтите: субъект должен быть живой, разговорчивый и желательно не жалующийся.';

            let btnS = document.createElement('button'); btnS.className = 'dialogue-btn'; btnS.style.color = '#00ffcc';
            btnS.innerText = '(Испытать на себе — что может пойти не так)';
            btnS.onclick = () => window.showLucianStep(12); options.appendChild(btnS);

            let btnA = document.createElement('button'); btnA.className = 'dialogue-btn';
            btnA.innerText = '(Уговорить Алисию)';
            btnA.onclick = () => window.hintLucianSubject('alicia'); options.appendChild(btnA);

            let btnB = document.createElement('button'); btnB.className = 'dialogue-btn';
            btnB.innerText = '(Выпросить солдата у барона)';
            btnB.onclick = () => window.hintLucianSubject('soldier'); options.appendChild(btnB);

            let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = 'Отойти';
            btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
        }
    } else if (step === 12) {
        // Испытание на себе: тестовая вспышка посоха Ослепения.
        window.setDialoguePortrait('icons/lucian_surprised.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Вы?! Серьёзно?! (Хватает посох, руки трясутся.) Стоите? Отлично. Смотрите сюда... точнее НЕ смотрите сюда — (Вспышка.) ...Ну как?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = '(Моргнуть. Вижу три Люциана — один подмигивает)';
        btn.onclick = () => window.setLucianSubject('self'); options.appendChild(btn);
    } else if (step === 20) {
        // === СЛЕПОТА (опыт на себе): весь мир — туман, говорит только Люциан ===
        window.setDialoguePortrait('icons/lucian_focused.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Голос Люциана'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Так-так, не тычете пальцем в глаза — уже хорошо. Рука сюда, на прилавок... вот так. Дышите. Пелена сойдёт сама, я уже записываю: «субъект сохраняет способность к сарказму» — это, между прочим, ценнейший клинический признак.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Моргать, пока мир не соберётся обратно)';
        btn.onclick = () => window.liftLucianBlindness(); options.appendChild(btn);
    } else if (step === 30) {
        // === Испытание на солдате: вспышка — и ярость ===
        window.setDialoguePortrait('icons/lucian_surprised.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Солдат гарнизона?! Прекрасно — казённая плоть, казённая выдержка. Ставьте его сюда... Так. Смотрите сюда, боец — (Вспышка.) ...Э-э. Он чего-то... ревёт.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = '(Ослеплённый стражник с голыми кулаками бросается на вас!)';
        btn.onclick = () => window.startSoldierTestBattle(); options.appendChild(btn);
    } else if (step === 32) {
        // Стражник повержен (путь провокации/добивания — бой до нуля HP).
        window.setDialoguePortrait('icons/lucian_smug.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Ох-хо-хо... (Подхватывает оседающего стражника.) Не убили, не убили — просто вырубили, дышит. Ну вы и... деспот, друг Алисии. Но данные — изумительные: «при болевом шоке пелена держится вдвое дольше». Кто бы мог подумать.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '...';
        btn.onclick = () => window.completeLucianTest('beaten'); options.appendChild(btn);
    } else if (step === 33) {
        // Стражник утихомирен (выдержать 3 удара без магии).
        window.setDialoguePortrait('icons/lucian_smug.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Тихо-тихо, дурачина, данные есть! (Вцепляется стражнику в шиворот и оттаскивает.) И вы... вы даже заклинанием не мазнули, зная, что он ослеплён. Редкая дисциплина, друг Алисии. Наука любит терпеливых.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '...';
        btn.onclick = () => window.completeLucianTest('endured'); options.appendChild(btn);
    } else if (step === 34) {
        // Испытание на Алисии: отчёт Люциана о головной боли.
        window.setDialoguePortrait('icons/lucian_smug.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Алисия — да, я сходил, как договаривались. Вспышку выдержала стойко... первые три секунды. Потом — «мушки», потом — «звёзды», потом она заперлась в комнате и пообещала мне кое-что, чего не делают даже в столице. Голова у неё, ох, болит. До бала не увидите. Но данные — образцовые!';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Сквозь зубы: «Рад за вашу науку»)';
        btn.onclick = () => window.completeAliciaTest(); options.appendChild(btn);
    } else if (step === 35) {
        // Этап 1 завершён: посох ПОКА не выдаётся (канон — только первый этап).
        window.setDialoguePortrait('icons/lucian_smug.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Данные собраны — но не торопите волшебника. «Посох Третьего Порядка» требует ещё кое-чего, прежде чем встанет вам в руку. Оставьте меня с тетрадью — и заглядывайте позже. Наука не терпит суеты, но обожает визиты.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
        btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
    }
    } catch (eLuc) {
        console.error('showLucianStep:', eLuc);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// Взять квест «Подопытный».
window.acceptLucianQuest = function() {
    try {
        window.lucianQuestActive = true;
        if (typeof lucianQuestActive !== 'undefined') lucianQuestActive = true;
        if (typeof saveGame === 'function') saveGame();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>НОВЫЙ КВЕСТ: «Подопытный»</b><br><small>Люциану нужен тот, кто испытает на себе посох Ослепения: отважный солдат гарнизона (через барона), Алисия... или вы сами.</small>`);
        }
        window.showLucianStep(11);
    } catch (e) { console.error('acceptLucianQuest:', e); }
};

// Подсказка-направление (Алисия или солдат) — сам способ выполняется в их диалогах.
window.hintLucianSubject = function(which) {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(which === 'alicia'
                ? `<b>Договоритесь с Алисией</b><br><small>Разговор с ней — в доме Ирисмундов. Она падкая на интересные предложения... иногда.</small>`
                : `<b>Солдат — через барона</b><br><small>Дом барона Штейзера в богатом квартале. Комендант не откажет... наверное.</small>`);
        }
    } catch (e) { console.error('hintLucianSubject:', e); }
};

// Испытание на себе: субъект выбран + временная слепота (туман по всему UI).
window.setLucianSubject = function(which) {
    try {
        window.lucianTestSubject = which;
        if (typeof lucianTestSubject !== 'undefined') lucianTestSubject = which;
        if (which === 'self') {
            window.lucianBlindActive = true;
            if (typeof lucianBlindActive !== 'undefined') lucianBlindActive = true;
        }
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Пелена в глазах</b><br><small>Мир расплывается в три слоя. Всё тонет в тумане — остаётся только голос Люциана рядом.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('setLucianSubject:', e); }
};

// Слепота спадает после разговора с Люцианом: этап 1 завершён.
window.liftLucianBlindness = function() {
    try {
        window.lucianBlindActive = false;
        if (typeof lucianBlindActive !== 'undefined') lucianBlindActive = false;
        window.completeLucianTest('self');
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
    } catch (e) { console.error('liftLucianBlindness:', e); }
};

// Начало боя с ослеплённым стражником (путь солдата).
window.startSoldierTestBattle = function() {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        // Подсказка игроку перед боем (канон): не провоцировать.
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Люциан:</b> «Друг Алисии, лучше НЕ провоцировать стражника!»<br><small>Он ослеплён и в ярости. Можно выдержать его удары молча... или закончить быстро. Люциан — рядом.</small>`);
        }
        if (typeof window.startBattle === 'function') window.introThenBattle('lucian_soldier','player');
    } catch (e) { console.error('startSoldierTestBattle:', e); }
};

// Этап 1 квеста завершён (любой исход испытания). Посох ПОКА не выдаётся —
// «Третий Порядок» потребует ещё кое-чего (этап 2 — позже).
window.completeLucianTest = function(how) {
    try {
        window.lucianTestDone = true;
        if (typeof lucianTestDone !== 'undefined') lucianTestDone = true;
        if (typeof saveGame === 'function') saveGame();
        if (typeof updateMainCards === 'function') updateMainCards();
        // Клик «...» на сцене 32/33 оставлял диалог открытым — следующий тик
        // бота/игрок снова попадал в лавку с отчётом (как completeAliciaTest).
        const diagScreenC = document.getElementById('dialogue-screen');
        if (diagScreenC) diagScreenC.style.background = '';
        if (typeof window.closeDialogueView === 'function') window.closeDialogueView(true);
    } catch (e) { console.error('completeLucianTest:', e); }
};

// Алисия после опыта: мигрень, заперлась в комнате до бала (aliciaHeadache).
window.completeAliciaTest = function() {
    try {
        window.aliciaHeadache = true;
        if (typeof aliciaHeadache !== 'undefined') aliciaHeadache = true;
        window.completeLucianTest('alicia');
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Алисия не выйдет из комнаты</b><br><small>Голова расколота после опыта Люциана. До самого бала разговоров не будет.</small>`);
        }
    } catch (e) { console.error('completeAliciaTest:', e); }
};

window.finishLucianIntro = function() {
    try {
        window.lucianIntroDone = true;
        if (typeof lucianIntroDone !== 'undefined') lucianIntroDone = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Лавка Люциана открыта</b><br><small>«Редкости. Честно. Почти» — в богатом районе. Первый посох уже ждёт на витрине.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('finishLucianIntro:', e); }
};

window.buyMinorStaff = function() {
    try {
        if (window.staffEnchant) return;
        if (typeof playerGold === 'undefined') return;
        if (playerGold < 750) {
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Не хватает золота!</b><br><small>«Посох слабой помощи» стоит 750 золота.</small>`);
            }
            return;
        }
        playerGold -= 750;
        if (typeof window.playerGold !== 'undefined') window.playerGold = playerGold;
        window.staffEnchant = 'minor';
        if (typeof staffEnchant !== 'undefined') staffEnchant = 'minor';
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>ПОСОХ СЛАБОЙ ПОМОЩИ</b><br><br>Эффективность заклинаний: <b style="color:#00ffcc;">+5%</b> (постоянно).<br>• Аннигилятор — заклинания бьют на 5% сильнее<br>• Целитель — лечение на 5% больше, Литания света дольше<br>• Искуситель — контроль держит дольше<br>• Защитник — Литания стойкости дольше<br>• Друид — Благословение чащи крепче<br><small>Особые посохи у Люциана — позже.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('buyMinorStaff:', e); }
};

// ============================================================================
// ЭТАП 2 КВЕСТА: ИЛЛЮМИНАТОС (канон 2026-09-29). Ночное испытание секретного
// посоха, чертежи которого Люциан кроил ещё до высылки. Исходы у барона:
// fled (сбежал — Люциан обижен, посоха нет) / apologized (взяла вину, бой
// оборвался, извинился — прощение) / lost (проиграл дуэль — презрение барона) /
// stood (довёл барона до 50% HP — тот сам прекратил). Утром — Посох Третьего
// Порядка + вопрос о дороге (Край Ваммар = +1 праведности). Предложение открыто
// до бала (TODO: гейт по флагу акта 2).
// ============================================================================

// Шаги Иллюминатоса после боёв: экран диалога мог быть закрыт endBattleView —
// переоткрываем перед рендером (иначе шаг 46-48 рисуется в скрытый экран).
window.showLucianIllumStepSafe = function(step) {
    try {
        const d = document.getElementById('dialogue-screen');
        if (d) { d.style.display = 'flex'; d.style.opacity = '1'; }
    } catch (e) { console.error('showLucianIllumStepSafe:', e); }
    window.showLucianIllumStep(step);
};

window.showLucianIllumStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const ilPortrait = document.getElementById('dlg-portrait');
    if (ilPortrait) ilPortrait.style.opacity = '0';

    if (step === 40) {
        // Оффер (лавка): согласиться или отказаться (предложение остаётся до бала).
        window.setDialoguePortrait('icons/lucian_sly.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Есть дело. Секретное. (Оглядывается и запирает дверь лавки.) Иллюминатос. Посох, чертежи которого я кроил ещё ДО высылки — а достроил уже здесь, из занавесочной тяги и наглости. Днём он игрушка. А вот ночью... ночью он требует испытания. Поможешь?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Согласиться)';
        btn.onclick = () => window.acceptIllumTest(); options.appendChild(btn);

        let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.innerText = '(Отказаться — пока)';
        btn2.onclick = () => window.closeDialogueView(true); options.appendChild(btn2);
    } else if (step === 41) {
        // Ночная улица: Люциан ждёт с Иллюминатосом.
        window.setDialoguePortrait('icons/lucian_focused.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Ты пришёл! (Не скрывает восторга.) Смотри: Иллюминатос. Секрет — не в том, что он светит. Секрет — в том, ЧТО он светит. Ну что... начнём?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Начать испытание)';
        btn.onclick = () => window.startIllumTest(); options.appendChild(btn);
    } else if (step === 42) {
        // Вспышка: внезапно день. Над городом — маленькое солнце. Барон выходит.
        window.setDialoguePortrait('icons/baron_steizer_robe.png', '', '#8fa3c8');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
        if (text) text.innerText = 'Люциан вскидывает посох. Небо вспыхивает — и внезапно наступает день: над крышами Ирисмунда висит маленькое упрямое солнышко. И здесь же — топот сапог. Барон Штейзер выходит из дома в халате, но с мечом. ЛЮЦИАН! Ты сошёл с ума?! Посреди НОЧИ — светить над МОИМ городом?! А ты... — (замечает вас) — а ты, я вижу, соучастник.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff8800';
        btn.innerText = '(Сбежать)';
        btn.onclick = () => window.fleeIllumTest(); options.appendChild(btn);

        let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn';
        btn2.innerText = '(Остаться)';
        btn2.onclick = () => window.showLucianIllumStep(44); options.appendChild(btn2);
    } else if (step === 44) {
        window.setDialoguePortrait('icons/baron_steizer_robe.png', '', '#8fa3c8');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
        if (text) text.innerText = 'Ну?! Объясняйтесь, пока я не поднял тревогу на весь квартал!';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = '(Взять всю вину на себя)';
        btn.onclick = () => window.showLucianIllumStep(45); options.appendChild(btn);

        let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.style.color = '#ff8800';
        btn2.innerText = '(Сбежать)';
        btn2.onclick = () => window.fleeIllumTest(); options.appendChild(btn2);
    } else if (step === 45) {
        const avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#cccccc');
        if (speaker) { speaker.innerText = 'Избавитель'; speaker.style.color = '#cccccc'; }
        if (text) text.innerText = '— Виноват только я. Мой заказ, мой опыт и моя наглость. (Незаметно для барона — рука ложится на эфес.)';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn';
        btn.innerText = '(Начинается бой...)';
        btn.onclick = () => window.startBaronFlashBattle(); options.appendChild(btn);
    } else if (step === 46) {
        // Флеш-бой прерван самим бароном.
        window.setDialoguePortrait('icons/baron_steizer_robe.png', '', '#8fa3c8');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
        if (text) text.innerText = 'Погоди, не напрягайся. (Опускает меч.) Алисия меня просветила... что ты блуждающий маг. Но ты ведь понимаешь, что у нас такие эксперименты ставить нельзя посреди ночи, так ещё и втягивать в это дело нашего единственного боевого мага?';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Признать вину и извиниться)';
        btn.onclick = () => window.apologizeIllum(); options.appendChild(btn);

        let btn2 = document.createElement('button'); btn2.className = 'dialogue-btn'; btn2.style.color = '#ff4d4d';
        btn2.innerText = '(Не извиняться)';
        btn2.onclick = () => window.startBaronRealBattle(); options.appendChild(btn2);
    } else if (step === 47) {
        // Исход «стоял»: барон сам прекратил бой на половине здоровья.
        window.setDialoguePortrait('icons/baron_steizer_robe.png', '', '#8fa3c8');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
        if (text) text.innerText = 'Хватит. (Тяжело дышит, опускает меч.) Ты хорошо держишься, друг Алисии... но продолжение бессмысленно: бой на виду у всего квартала привлечёт ненужное внимание. Разойдёмся. И, Люциан, — погаси эту дрянь!';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
    } else if (step === 48) {
        // Исход «проиграл»: презрение барона.
        window.setDialoguePortrait('icons/baron_steizer_robe.png', '', '#8fa3c8');
        if (speaker) { speaker.innerText = 'Барон Штейзер'; speaker.style.color = '#8fa3c8'; }
        if (text) text.innerText = 'Пфф. Похоже, Алисия преувеличила заслуги своего «дружка-мага». (Убирает меч.) Ступайте по домам. И чтобы к утру — ни огонька.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
    } else if (step === 49) {
        // Утро, лавка: вручение посоха (флейвор по исходу испытания).
        window.setDialoguePortrait('icons/lucian_smug.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        let outcomeLine = '';
        if (window.lucianIllumOutcome === 'apologized') outcomeLine = 'Барон отчитал меня до рассвета, но... простил. И, знаешь, ты повёл себя достойно — взял вину на себя, как приличный человек.';
        else if (window.lucianIllumOutcome === 'lost') outcomeLine = 'Пекарь уже разнёс: тебя уложил сам барон... Ничего. Все первые дуэли — обучающие. Зато испытание состоялось, и данные — великолепные!';
        else outcomeLine = 'ТЫ СРАЖАЛСЯ С БАРОНОМ! (Машет тетрадью, как безумный.) До половины! Он сам остановил бой — сам! Понимаешь, что это значит? Ты первый, кто заставил его устать!';
        if (text) text.innerText = outcomeLine + ' (Суёт вам в руки длинный посох в ремнях.) Когда мой учитель провожал меня в эту дыру, он вручил мне этот посох — на случай, если придётся её защищать от чудовищ. Посох улучшает заклинания, и не просто делает их сильнее — слегка меняет их суть. Однако эти напыщенные дураки так мной дорожат, что в бои не пускают. А ты, как я вижу, десятка не робкого — барона не испугался. Значит, бери: у тебя на лице написано, что ждёт дорога.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Принять посох)';
        btn.onclick = () => window.grantOrder3Staff(); options.appendChild(btn);
    } else if (step === 50) {
        // Финальный вопрос о дороге (после принятия посоха).
        window.setDialoguePortrait('icons/lucian_sly.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Ну? Куда, кстати, путь держишь?';

        let btnA = document.createElement('button'); btnA.className = 'dialogue-btn';
        btnA.innerText = '«Не твоё дело!»';
        btnA.onclick = () => window.kraiAnswer('refused'); options.appendChild(btnA);

        let btnB = document.createElement('button'); btnB.className = 'dialogue-btn'; btnB.style.color = '#00ffcc';
        btnB.innerText = '«В столицу»';
        btnB.onclick = () => window.kraiAnswer('capital'); options.appendChild(btnB);
    } else if (step === 51) {
        // «Не твоё дело»: Люциан не обижается, лишь хмыкает.
        window.setDialoguePortrait('icons/lucian_sly.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'Хм. Гордый. Что ж — твоя дорога, твоя тайна. Только не помри на половине пути, посох зря пропадёт.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
        btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
    } else if (step === 52) {
        // «В столицу»: привет наставнику, мастеру-волшебнику Краю Ваммару (+1 праведности).
        window.setDialoguePortrait('icons/lucian_smug.webp', '', '#9fd8ff');
        if (speaker) { speaker.innerText = 'Люциан'; speaker.style.color = '#9fd8ff'; }
        if (text) text.innerText = 'В столицу?! ...Что ж. Раз так — передай привет моему наставнику. Мастер-волшебник Край Ваммар. Скажи: ученик помнит уроки.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc';
        btn.innerText = '(Обещать передать)';
        btn.onclick = () => window.kraiFarewell(); options.appendChild(btn);
    }
    } catch (eIll) {
        console.error('showLucianIllumStep:', eIll);
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// Согласие на ночное испытание Иллюминатоса.
window.acceptIllumTest = function() {
    try {
        window.lucianIllumAgreed = true;
        if (typeof lucianIllumAgreed !== 'undefined') lucianIllumAgreed = true;
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Иллюминатос</b><br><small>Придите ночью в богатый район — Люциан будет ждать на улице.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('acceptIllumTest:', e); }
};

// Начало испытания: вспышка — внезапно наступает день (Иллюминатос = солнце).
window.startIllumTest = function() {
    try {
        // Вспышка — только визуальная: календарное время не трогаем,
        // иначе ночные гейты Ирисмунда (цистерны, библиотека, ложа барона) ломаются навсегда.
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Иллюминатос вспыхнул!</b><br><small>Над ночным Ирисмундом зажглось маленькое упрямое солнышко.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
        window.showLucianIllumStep(42);
    } catch (e) { console.error('startIllumTest:', e); }
};

// Побег от барона: Люциан обижен, посоха не будет (но отношения целы).
window.fleeIllumTest = function() {
    try {
        window.lucianIllumOutcome = 'fled';
        if (typeof lucianIllumOutcome !== 'undefined') lucianIllumOutcome = 'fled';
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Испытание сорвано</b><br><small>Вы ушли в темноту переулка. Люциан остался один против бароновой тирады — и, похоже, запомнил это.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('fleeIllumTest:', e); }
};

// Флеш-бой: бой с бароном начинается и тут же прерывается им самим.
window.startBaronFlashBattle = function() {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof window.startBattle === 'function') window.introThenBattle('baron_steizer','player');
        setTimeout(() => {
            if (window.battleState && window.battleState.active) {
                window.battleState.active = false;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            }
            if (typeof window.endBattleView === 'function') window.endBattleView();
            window.showLucianIllumStepSafe(46);
        }, 1800);
    } catch (e) { console.error('startBaronFlashBattle:', e); }
};

// Настоящая дуэль (после отказа извиниться): исходы — checkBattleEnd (50%) и defeat.
window.startBaronRealBattle = function() {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof window.startBattle === 'function') window.introThenBattle('baron_steizer','enemy');
    } catch (e) { console.error('startBaronRealBattle:', e); }
};

// Извинение: барон прощает (всю вину взял Избавитель — Люциан молчал).
window.apologizeIllum = function() {
    try {
        window.lucianIllumOutcome = 'apologized';
        if (typeof lucianIllumOutcome !== 'undefined') lucianIllumOutcome = 'apologized';
        if (typeof saveGame === 'function') saveGame();
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Прощение</b><br><small>Барон принял извинения. Инцидент исчерпан — но ночь была длинной. Утром загляните к Люциану: он держит для вас посох.</small>`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('apologizeIllum:', e); }
};

// Вручение «Посоха Третьего Порядка» (модификации + манакост +15%).
window.grantOrder3Staff = function() {
    try {
        window.staffEnchant = 'order3';
        if (typeof staffEnchant !== 'undefined') staffEnchant = 'order3';
        window.lucianQuestDone = true;
        if (typeof lucianQuestDone !== 'undefined') lucianQuestDone = true;
        if (typeof saveGame === 'function') saveGame();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>ПОСОХ ТРЕТЬЕГО ПОРЯДКА</b><br><br>Модификации заклинаний Третьего Порядка:<br>• Испепеление — поджигает врага (120 урона, 3 хода)<br>• Константа — контратакует магическим ударом<br>• Изгнание нежити — оглушённая нечисть горит светом<br>• Контроль сознания — враг бьёт себя в 1.5 раза сильнее<br>• Высвобождение — возвращает 20% урона здоровьем<br><br>Цена силы: манакост <b>всех</b> заклинаний <b style="color:#ff8800;">+15%</b>.`);
        }
        if (typeof updateMainCards === 'function') updateMainCards();
        window.showLucianIllumStep(50);
    } catch (e) { console.error('grantOrder3Staff:', e); }
};

// Ответ на «куда путь держишь»: «не твоё дело» или привет Краю Ваммару.
window.kraiAnswer = function(which) {
    try {
        window.lucianKraiGreeting = which;
        if (typeof lucianKraiGreeting !== 'undefined') lucianKraiGreeting = which;
        if (which === 'capital') {
            if (typeof playerRighteousness !== 'undefined') playerRighteousness += 1;
            if (typeof window.playerRighteousness !== 'undefined') window.playerRighteousness = playerRighteousness;
            if (typeof saveGame === 'function') saveGame();
            window.showLucianIllumStep(52);
        } else {
            if (typeof saveGame === 'function') saveGame();
            window.showLucianIllumStep(51);
        }
    } catch (e) { console.error('kraiAnswer:', e); }
};

// Прощание после обещания передать привет Краю Ваммару.
window.kraiFarewell = function() {
    try {
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>+1 к праведности</b><br><small>Слово изгнанника — тоже оружие. Вы запомните: мастер-волшебник Край Ваммар.</small>`);
        }
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = '';
        window.closeDialogueView(true);
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('kraiFarewell:', e); }
};
