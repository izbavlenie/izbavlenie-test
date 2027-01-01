// ============================================================================
// СЕКТА «ЛИШЁННЫЕ СВЕТА» (пролог главы 3) — развалины дома на окраинах.
// Канон 2026-09-27: ЛИНА (грубая, молодая, недоверчивая; после её квест-цепочки
// будет продавать заклинания инквизиции), БАРТО (депрессивный, не слушает;
// после цепочки — амулеты инквизиторов «Карающее заклятие» и «Святая присяга»),
// ДУРРИАН (агрессивный, цепь; после цепочки — талант «Ложное благословение»:
// 50% → +15% урона до конца боя, растёт по +5% за активацию, либо −30%
// текущего HP Избавителя, фикс.) и СТАРЫЙ ЛЬЮИС — неформальный лидер,
// единственный отказался от благословений ДОБРОВОЛЬНО, изгнан с особой
// жестокостью; НИЧЕГО не даёт — информатор (слабости Галдика, дела
// Инквизиции; диалоги ещё не написаны).
// ВАЖНО: игрок пока НЕ ЗНАЕТ, кто из четырёх высших инквизиторов прибыл в
// Ирисмунд — никакой развилки «раскрыть правду» в сцене нет и быть не может.
// Награды сектантов — за их будущие квест-цепочки (не придуманы пользователем).
// Структура: startSectMeeting = вход (Лина с кинжалом → Дурриан → Льюис) →
// openSectHub() — ОТДЕЛЬНЫЙ ХАБ ИЗГОЕВ (4 диалоговых окна, возврат к окраинам).
// Ассет-хуки: icons/sect_lina.png, icons/sect_barto.png, icons/sect_durrian.png,
//   icons/sect_lewis.png (эмодзи-фолбэки).
// Файл грузится после story_chapter3.js; использует его ch3SetBg в рантайме.
// ============================================================================

window.startSectMeeting = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.sectBase);
        window.showSectStep(1);
    } catch (e) { console.error('startSectMeeting:', e); }
};

// === ВОРОНКА ЗНАКОМСТВА (06.10): хижина культистов заперта для тех, кто
// ещё не прочёл записку на двери алхимика — «без причины» игрок туда не сунется. ===
window.sectHutBlocked = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.outskirts);
        window.showSectHutBlockedStep(1);
    } catch (e) { console.error('sectHutBlocked:', e); }
};

window.showSectHutBlockedStep = function(step) {
    try {
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        const options = document.getElementById('dlg-options');
        if (!options) return;
        options.innerHTML = '';
        const sectPortrait = document.getElementById('dlg-portrait');
        if (sectPortrait) sectPortrait.style.opacity = '0';
        if (step === 1) {
            if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
            if (text) text.innerText = 'Развалины дома на кромке окраин: стены в трещинах, из щелей — дым. Дверь прикрыта, но не заперта. Что-то в этом доме — в темноте за дверью, в тишине без единого звука за ней — удерживает вас от шага внутрь.';
            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти прочь';
            btn.onclick = () => window.closeDialogueView(true); options.appendChild(btn);
        }
    } catch (e) { console.error('showSectHutBlockedStep:', e); }
};

// === ВОРОНКА ЗНАКОМСТВА (06.10): первая проба двери алхимика — заперта
// запиской «Я дома у друзей». Единственное подобие жилья вокруг — хижина
// культистов: теперь у игрока есть повод её открыть. ===
window.alchemistDoorNote = function() {
    try {
        if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if (!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        if (typeof ch3SetBg === 'function') ch3SetBg(CH3_BG.outskirts);
        window.showAlchemistDoorNoteStep(1);
    } catch (e) { console.error('alchemistDoorNote:', e); }
};

window.showAlchemistDoorNoteStep = function(step) {
    try {
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        const options = document.getElementById('dlg-options');
        if (!options) return;
        options.innerHTML = '';
        const sectPortrait = document.getElementById('dlg-portrait');
        if (sectPortrait) sectPortrait.style.opacity = '0';
        if (step === 1) {
            if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
            if (text) text.innerText = 'Лачуга старика, пахнущая травами и гарью. Дверь заперта изнутри — не взломать. К косяку на гвоздике прибита записка, написанная корявым, но твёрдым почерком: «Я дома у друзей». (Друзья? Здесь? Единственное подобие жилья вокруг — та развалюха поодаль, у самой кромки. Значит — там и надо его искать.)';
            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отправиться к хижине';
            btn.onclick = () => {
                window.alchemistDoorSeen = true;
                if (typeof alchemistDoorSeen !== 'undefined') alchemistDoorSeen = true;
                if (typeof saveGame === 'function') saveGame();
                window.closeDialogueView(true);
            };
            options.appendChild(btn);
        }
    } catch (e) { console.error('showAlchemistDoorNoteStep:', e); }
};

window.showSectStep = function(step) {
    try {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    // Портрет по умолчанию скрыт — шаги-наррации не показывают «залипший»
    // портрет прошлого диалога. setDialoguePortrait вернёт его.
    const sectPortrait = document.getElementById('dlg-portrait');
    if (sectPortrait) sectPortrait.style.opacity = '0';

    if (step === 1) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = 'Развалины дома на самой кромке окраин — стены в трещинах, крыша держится на честном слове. Ты только переступаешь порог, как холодный клинок упирается тебе в горло. Хмурая девушка смотрит на тебя без страха и без надежды — как на помеху, которую лень убирать.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showSectStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/sect_lina.png', '', '#c96a6a');
        if (speaker) { speaker.innerText = 'Лина'; speaker.style.color = '#c96a6a'; }
        if (text) text.innerText = 'Ты не из инквизиции? (Принюхивается, не опуская клинка.) Конечно нет. От этих придурков так и несёт елеем — за версту слышно. Проваливай, пока дырка в тебе не стала сквозняком. — (Кинжал не дрожит. Она не блефует.)';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showSectStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/sect_durrian.png', '', '#ff8800');
        if (speaker) { speaker.innerText = 'Дурриан'; speaker.style.color = '#ff8800'; }
        if (text) text.innerText = '(Из темноты выходит юноша, перебирая тяжёлую цепь.) Лина, чего возиться?! Дай я ему башку проломлю с порога — быстрей закончится.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showSectStep(4); options.appendChild(btn);
    } else if (step === 4) {
        window.setDialoguePortrait('icons/sect_lewis.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Старый Льюис'; speaker.style.color = '#d4af37'; }
        if (text) text.innerText = '(Из глубины дома раздаётся старческий кашель.) Хватит, дети. Убивать его смысла нет — пока нет. Заходи, друг Алисии, раз уж пришёл. Только руки на виду держи. Я — Льюис. Эти двое — Лина и Дурриан. А вон тот, в углу, — Барто. Он с тобой разговаривать не станет, не обессудь.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showSectStep(5); options.appendChild(btn);
    } else if (step === 5) {
        window.setDialoguePortrait('icons/sect_lewis.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Старый Льюис'; speaker.style.color = '#d4af37'; }
        if (text) text.innerText = 'Мы четверо — те, кого инквизиция вышвырнула за ненадобностью. Благословения Гвендины к нам больше не приходят. Лину и Дурриана списали, когда свет перестал им сниться, Барто — просто в расход. А я... я отказался от благословений сам, добровольно. За такой отказ в наших рядах изгоняют с особой жестокостью — Галдик лично захотел показать остальным, что бывает с усомнившимися.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showSectStep(6); options.appendChild(btn);
    } else if (step === 6) {
        window.setDialoguePortrait('icons/sect_lina.png', '', '#c96a6a');
        if (speaker) { speaker.innerText = 'Лина'; speaker.style.color = '#c96a6a'; }
        if (text) text.innerText = 'И вот теперь он здесь. Галдик приехал за нами — выжечь по одному, лишить не только света, но и жизни. Мы это знаем. И мы умрём здесь, но не сдадимся.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showSectStep(7); options.appendChild(btn);
    } else if (step === 7) {
        window.setDialoguePortrait('icons/sect_lewis.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Старый Льюис'; speaker.style.color = '#d4af37'; }
        if (text) text.innerText = 'Тишина, Лина. (Старик глядит на угли в очаге, потом — на тебя.) Пока — убивать тебя смысла нет. Ты нам даже любопытен: город шепчется, что кто-то уложил двух наших... кхм... действующих бойцов у ворот. Подойди сюда, друг Алисии. Поговори с остальными изгоями — Лина, Дурриан, Барто. У каждого свои счёты и свой язык.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Оглядеть изгоев)';
        btn.onclick = () => window.showSectStep(75); options.appendChild(btn);
    }
    // === ВОРОНКА ЗНАКОМСТВА (06.10): в конце знакомства игрок замечает
    // рядом с Льюисом ещё одного старика — алхимика, который «дома у друзей». ===
    else if (step === 75) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = '(Вы уже готовы кивнуть изгоям и обойти их — и только теперь замечаете в дальнем углу, среди пучков сушёных трав и склянок, ЕЩЁ ОДНОГО старика. Босого, с обожжёнными пальцами химика. Того самого, чья лачуга стоит запертой.)';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => window.showSectStep(76); options.appendChild(btn);
    } else if (step === 76) {
        window.setDialoguePortrait('icons/alchemist.png', '', '#8fa650');
        if (speaker) { speaker.innerText = 'Старый алхимик'; speaker.style.color = '#8fa650'; }
        if (text) text.innerText = '— А, гость... Не смотрите так: я здесь у друзей. Варить в одиночной лачуге — что разговаривать в гробу: сказал — и сам не услышал. (Вздыхает, перебирая склянки.) Ладно. Раз уж вы тут обжились — я вернусь к своему котлу. Заглядывайте: обсудим, что держит вас на плаву.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Проводить старика взглядом)';
        btn.onclick = () => window.showSectStep(77); options.appendChild(btn);
    } else if (step === 77) {
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = '(Алхимик бережно складывает склянки в мешок и уходит через пролом в стене — короткой, привычной тропой к своей хижине. Теперь его дверь точно откроется.)';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '...';
        btn.onclick = () => {
            if (typeof showLootAlert === 'function') {
                window.showLootAlert(`<b>Старый алхимик вернулся в свою хижину</b><br><small>Алхимия Ирисмунда ждёт: варево — выживание изгнанных.</small>`);
            }
            window.openSectHub();
        };
        options.appendChild(btn);
    }
    // === Диалоги из хаба изгоев ===

    // Лина: грубая отмашка (её квест-цепочка и лавка заклинаний — впереди).
    else if (step === 30) {
        window.setDialoguePortrait('icons/sect_lina.png', '', '#c96a6a');
        if (speaker) { speaker.innerText = 'Лина'; speaker.style.color = '#c96a6a'; }
        if (text) text.innerText = 'Опять ты? У меня дел нет — я выживаю. Хочешь выслушать, как свет уходит из людей, — приходи, когда у меня будет настроение. А сегодня настроение ножом точить.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
        btn.onclick = () => window.openSectHub(); options.appendChild(btn);
    }
    // Барто: депрессивное молчание (его цепочка и амулеты — впереди).
    else if (step === 31) {
        window.setDialoguePortrait('icons/sect_barto.png', '', '#8899aa');
        if (speaker) { speaker.innerText = 'Барто'; speaker.style.color = '#8899aa'; }
        if (text) text.innerText = '(Барто не поднимает головы. Огонёк отражается в пустых зрачках.) — ...';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
        btn.onclick = () => window.openSectHub(); options.appendChild(btn);
    }
    // Дурриан: агрессивная отмашка (его цепочка и талант — впереди).
    else if (step === 32) {
        window.setDialoguePortrait('icons/sect_durrian.png', '', '#ff8800');
        if (speaker) { speaker.innerText = 'Дурриан'; speaker.style.color = '#ff8800'; }
        if (text) text.innerText = 'Я не болтун, я боец. Хочешь слов — к Льюису, он их как кости перебирает. Хочешь цепь по рёбрам — оставайся.';

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Отойти';
        btn.onclick = () => window.openSectHub(); options.appendChild(btn);
    }
    // Льюис (повтор из хаба): информатор. Рассказывает правду о разделении
    // города — источник аргумента для Лориана (квест «Тень над графом»,
    // флаг almshouseHeard — его же ставит богадельня Нижнего Ирисмунда).
    else if (step === 33) {
        window.setDialoguePortrait('icons/sect_lewis.png', '', '#d4af37');
        if (speaker) { speaker.innerText = 'Старый Льюис'; speaker.style.color = '#d4af37'; }
        if (text) text.innerHTML = 'Собираю вести о нашем госте. Кое-что проясняется... но не сегодня. (Кашляет.) А вот что прояснилось про сам город, если тебе это нужнее. Этот Ирисмунд стоит на двух этажах: верхний ест с золотых тарелок, нижний — что со стола выронят. Налоги вниз не текут, стража внизу только подать считает, а больные мрут — при живом-то графе. Разделение тут не случайность, а закон, и граф его не отменял ни разу за тридцать лет. Кто бы что ни говорил — запомни это: <b>в Нижнем всё это знают, а в Верхнем делают вид, что нет</b>.';
        if (!window.almshouseHeard) {
            window.almshouseHeard = true;
            if (typeof almshouseHeard !== 'undefined') almshouseHeard = true;
            if (typeof saveGame === 'function') saveGame();
        }

        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = '(Запомнить. И отойти)';
        btn.onclick = () => window.openSectHub(); options.appendChild(btn);
    }
    } catch (eStep) {
        console.error('showSectStep:', eStep);
        // Аварийный выход: возвращаем навигацию, чтобы игрок не застрял.
        if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
    }
};

// === ХАБ ИЗГОЕВ: изолированное меню (без нижней навигации и списка меню),
// 4 диалоговых окна секты + выход к окраинам. ===

window.openSectHub = function() {
    try {
        window.closeDialogueView(true);
        // Чужие хабы не должны оставаться «активными» поверх нового.
        window.manorHubActive = false; window.alchemyHubActive = false;
        window.libraryHubActive = false; window.ballHubActive = false; window.castleTierHubActive = false;
        window.sectHubActive = true;
        // Интро играется один раз на сейв: повторные заходы — сразу в хаб.
        window.sectIntroDone = true;
        if (typeof sectIntroDone !== 'undefined') sectIntroDone = true;
        // Изоляция: прячем нижнюю навигацию и список меню игры.
        let nav = document.querySelector('.bottom-nav');
        if (nav) nav.style.display = 'none';
        let menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = 'none';
        if (typeof saveGame === 'function') saveGame();
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('openSectHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
};

window.closeSectHub = function() {
    try {
        window.sectHubActive = false;
        // Возвращаем обвязку игры.
        let nav = document.querySelector('.bottom-nav');
        if (nav) nav.style.display = 'flex';
        let menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = '';
        if (typeof saveGame === 'function') saveGame();
        if (typeof updateMainCards === 'function') updateMainCards();
    } catch (e) { console.error('closeSectHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
};
