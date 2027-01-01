// ============================================================================
// ГЛАВА 3, АКТ 3 — ФИНАЛ ВЕТКИ БЕЗУМИЯ (story_act3_finale.js, 13.10).
// Победа над Галдиком-безумцем (galdik_madness, HP→0): поражённый вопрос →
// выбор «протянуть руку / молча смотреть» → катсцена выбора (5+1 слайда —
// вмешательство Гвендины в кадрах) → реплика героя → дух и дождь → врезка
// «Десятью минутами ранее» (Алисия / Елена / Штейзер) → бегство →
// Грохочущий Город → катсцена стены (3 слайда) → прыжок со стены → дух →
// «Глава 4 в разработке». (28.11: шаг 90 «Довольно!» и занавес-катсцена
// удалены — дублировали кадры катсцены выбора, по решению автора.)
// Переопределяет showGaldikMadnessStep / finishGaldikMadness из story_act2.js
// (поздняя загрузка — верхний define выигрывает).
// Грузится после story_act3_failed.js.
// ============================================================================

(function () {

    // be-движок вынесен в js/story/story_be.js (общие window.beX).

    const FIN_BG = "rgba(0, 0, 0, 0.95)";
    // Фон ветки Алисии (флешбэк «за 10 минут до побега»): подключён заранее,
    // как preload="none" у музыки сцены — пока файла нет, слой прозрачен и
    // виден фон замка; как только img/bg_alicia_branch.webp появится, он
    // подхватится сам, без правок кода.
    const ALICIA_BG = "linear-gradient(rgba(12, 8, 20, 0.55), rgba(6, 4, 12, 0.78)), url('img/bg_alicia_branch.webp') center/cover, url('img/bg_irismond_castle_day.webp') center/cover, url('img/bg_forest.jpg') center/cover";
    const WALL_BG = "linear-gradient(rgba(8, 10, 20, 0.5), rgba(4, 6, 14, 0.74)), url('img/bg_irismond_upper_night.webp') center/cover, url('img/bg_forest.jpg') center/cover";
    const SPIRIT_ICON = 'icons/ghost_dialogue.jpg';
    const SPIRIT_COLOR = '#b366ff';

    // ==========================================================================
    // === 1. ДОИГРОВЫВАНИЕ ПОСЛЕ БОЯ: вопрос, выбор, Гвендина ===
    // ==========================================================================

    window.showGaldikMadnessStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/galdik.png', '', '#d4af37', 'Брат Галдик', '— (Поражённо, с последними искрами ярости.) Неужели... мне так и не суждено победить? Как и тогда — когда я искренне верил в свои силы...');
                beBtn('...', () => window.showGaldikMadnessStep(3));
            } else if (step === 3) {
                beHero('— Прошлое изменить нельзя. Но можно изменить настоящее.', 'determined');
                beBtn('Протянуть руку', () => window.showGaldikMadnessStep(4), '#aaffaa');
                beBtn('Молча смотреть', () => window.showGaldikMadnessStep(10), '#a0a0a0');
            } else if (step === 4) {
                window.finishGaldikMadnessPick(true);
                // Катсцена «Протянуть руку», затем реплика героя (шаг 5) и сцена
                // с духом. 28.11: шаг 90 «Довольно!» и занавес-катсцена удалены —
                // дублировали кадры вмешательства Гвендины из этой катсцены.
                window.__finaleReturnStep = 5;
                window.startGaldikFinaleCutscene(true);
            } else if (step === 5) {
                // Реплика переписана (28.11): старое «Я этого не делал» отвечало
                // на обвинение «убийца короля» из ДО-катсценной версии шага 4 —
                // после вставки катсцены руки обвинение исчезло, и реплика
                // повисла без антецедента (резкий обрыв смысла).
                beHero('— (Темнота. Я не поднимаю рук.) Я не стану с тобой драться, Галдик. Рука, которую я тебе протянул, — настоящая. И сегодня от меня не умрёт никто.', 'concern');
                // 01.12: перед духом — большое затухание (см. act3MadnessFadeToSpirit).
                beBtn('...', () => window.act3MadnessFadeToSpirit());
            } else if (step === 10) {
                window.finishGaldikMadnessPick(false);
                // Катсцена «Молча смотреть» → сразу сцена с духом.
                window.startGaldikFinaleCutscene(false);
            }
        } catch (e) { console.error('showGaldikMadnessStep (finale):', e); }
    };

    // Фиксация выбора и наград ветки — БЕЗ закрытия диалога (продолжаем репликами).
    window.finishGaldikMadnessPick = function (withHand) {
        window.act3MadnessHand = !!withHand;
        if (typeof act3MadnessHand !== 'undefined') act3MadnessHand = !!withHand;
        // Карма выдаётся один раз: после F5 повторный вход в выбор не должен её дублировать.
        if (!window.act3MadnessAtWall) {
            if (withHand) {
                window.playerRighteousness = (window.playerRighteousness || 0) + 1;
                if (typeof playerRighteousness !== 'undefined') playerRighteousness = window.playerRighteousness;
            } else {
                window.playerApostasy = (window.playerApostasy || 0) + 1;
                if (typeof playerApostasy !== 'undefined') playerApostasy = window.playerApostasy;
            }
        }
        if (window.act2ArchitectAgreed && window.archExamDone && !window.archExamFailed && !window.castleExpelled &&
            window.playerInventory && Array.isArray(window.playerInventory.equip) && !window.playerInventory.equip.includes('chapel_kirtle')) {
            window.playerInventory.equip.push('chapel_kirtle');
            if (typeof showLootAlert === 'function') showLootAlert(`<b>Куртка Храмовника</b><br><br>Чистое прохождение замка не осталось незамеченным: риза храма ложится на плечи зодчего. Добавлена в инвентарь.`);
        }
        // act3FinaleDone ставится только в конце главы (act3MadnessChapterEnd /
        // act3DepartureEnd): иначе F5 в цепочке скрывает карточку продолжения.
        // БАГ (аудит 20.10): act3MadnessAtWall ставился ТОЛЬКО в act3MadnessWallHub —
        // в самом конце цепочки (занавес → Льюис → флешбэк → побег). Между
        // победой и концом цепочки ~20 кликов диалогов, и все act-3 карточки
        // скрыты условием !act3FinaleDone. F5 в этом окне = финал главы
        // недостижим навсегда (единственная карточка стены требовала
        // act3MadnessAtWall). Теперь флаг ставится СРАЗУ — карточка «Крепостная
        // стена» есть и после перезагрузки; act3MadnessChainDone отличает
        // «цепь дошла до стены» от «цепь прервана» (см. act3MadnessContinue).
        window.act3MadnessAtWall = true;
        if (typeof act3MadnessAtWall !== 'undefined') act3MadnessAtWall = true;
        beSave();
    };

    // Совместимость: если кто-то зовёт finishGaldikMadness напрямую.
    // Аудит 27.11: НЕ запускаем занавес здесь — его покажет act3MadnessContinue
    // (иначе занавес_duplicates: один раз сразу, второй по кнопке «Продолжить»).
    window.finishGaldikMadness = function (withHand) {
        try {
            window.finishGaldikMadnessPick(withHand);
            beClose();
        } catch (e) { console.error('finishGaldikMadness (finale):', e); }
    };

    // ==========================================================================
    // === 2. ПОСЛЕ КАТСЦЕНЫ ВЫБОРА: дух, дождь, [Льюис — особое заклинание], Алисия ===
    // (28.11: занавес-катсцена «Довольно!» удалена — дублировала кадры
    // вмешательства Гвендины из самой катсцены выбора, по решению автора.)
    // ==========================================================================

    // Выдача особого заклинания инквизиции по классу игрока (tier-3 Льюиса).
    // Вызывается только при «идеальном» финале: Барто спасён + ≥4 осколка +
    // протянута рука Галдику. Guard от повтора — по presence в learnedInqSpells.
    window.grantInqSpecial = function () {
        try {
            const clsMap = {
                'Аннигилятор': 'inq_phalanx',
                'Защитник':    'inq_anathema',
                'Целитель':    'inq_miracle',
                'Искуситель':  'inq_gaze',
                'Друид':       'inq_cathedral'
            };
            const sClass = (typeof window.selectedClass !== 'undefined') ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : 'Защитник');
            const id = clsMap[sClass];
            if (!id) return false;
            const db = window.InqSpellsDB || {};
            const def = db[id];
            if (!def) return false;
            window.learnedInqSpells = (window.learnedInqSpells && Array.isArray(window.learnedInqSpells)) ? window.learnedInqSpells : [];
            if (window.learnedInqSpells.includes(id)) return false; // уже выдано
            window.learnedInqSpells.push(id);
            if (typeof learnedInqSpells !== 'undefined') learnedInqSpells = window.learnedInqSpells;
            if (typeof window.saveGame === 'function') window.saveGame();
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Изучено: ${def.name}</b><br><small>${def.desc}<br>Заклинание доступно в меню «Магия».</small>`);
            }
            return true;
        } catch (e) { console.error('grantInqSpecial:', e); return false; }
    };

    // Затухание перед обращением духа (01.12, по слову автора): между
    // катсценой выбора и репликой Таинственного духа — большая задержка.
    // Сначала экран гаснет в чёрное (последний кадр держится и тает),
    // темнота выдерживается несколько секунд, и только потом из неё
    // проявляется дух. Раньше дух заговаривал мгновенно за последним
    // кадром — без паузы и без затухания.
    window.act3MadnessFadeToSpirit = function () {
        try {
            const veil = document.createElement('div');
            veil.id = 'act3-spirit-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition:opacity 2.2s ease-in; pointer-events:all;';
            document.body.appendChild(veil);
            setTimeout(function () { veil.style.opacity = '1'; }, 40);

            // Гаснет 2.2с → чёрная пауза до отметки 5.8с → дух (1.6с).
            setTimeout(function () {
                const sc = document.getElementById('story-container');
                if (sc) { sc.style.display = 'none'; sc.style.background = ''; }
                window.activeCutscene = null;
                window.act3MadnessAfterCurtain(1);
                veil.style.transition = 'opacity 1.6s ease-out';
                veil.style.opacity = '0';
                setTimeout(function () {
                    if (veil.parentElement) veil.parentElement.removeChild(veil);
                }, 1700);
            }, 5800);
        } catch (e) {
            console.error('act3MadnessFadeToSpirit:', e);
            window.act3MadnessAfterCurtain(1);
        }
    };

    window.act3MadnessAfterCurtain = function (step) {
        try {
            if (!beBegin()) return;
            beBg(FIN_BG);
            beClear();
            step = step || 1;
            if (step === 1) {
                beSay(SPIRIT_ICON, '', SPIRIT_COLOR, 'Таинственный Дух', '— Что ты чувствуешь теперь, Избавитель?');
                beBtn('...', () => window.act3MadnessAfterCurtain(2));
            } else if (step === 2) {
                beHero('— Я чувствую дождь... Только почему капли такие тёплые и солёные?', 'sorrow');
                // Идеальный финал: Барто спасён, ≥4 осколка, рука протянута —
                // Льюис является ДО прихода Алисии и даёт особое заклинание.
                // (Правка 18.10: раньше тут было сырое castleTruthBits >= 3 —
                // сравнение маски, а не счётчика; порог разгадки теперь 4.)
                const perfectFinale = (window.bartoStage === 'done' && !window.bartoDead &&
                    (typeof window.castleTruthCount === 'function' ? window.castleTruthCount() : 0) >= 4 &&
                    window.act3MadnessHand === true);
                if (perfectFinale) {
                    beBtn('...', () => window.act3MadnessAfterCurtain(10), '#ffe9a0');
                } else {
                    beBtn('...', () => window.act3MadnessAfterCurtain(3));
                }
            } else if (step === 3) {
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Идём, Избавитель! Быстро!');
                beBtn('...', () => window.act3MadnessTimeVeil());
            } else if (step === 10) {
                beSay('icons/sect_lewis.png', '', '#c9b458', 'Старый Льюис', '— Не спеши, Избавитель. Дождь никуда не денется. Я ждал этого часа дольше, чем эти глупцы ждали света.');
                beBtn('...', () => window.act3MadnessAfterCurtain(11));
            } else if (step === 11) {
                beSay('icons/sect_lewis.png', '', '#c9b458', 'Старый Льюис', '— Ты спас тех, кого можно было спасти. Ты разглядел правду в стенах, что её прятали. И ты протянул руку даже тому, кто её не заслужил. Такое мы помним.');
                beBtn('...', () => window.act3MadnessAfterCurtain(12));
            } else if (step === 12) {
                beHero('— Что ты хочешь сказать, старик?');
                beBtn('...', () => window.act3MadnessAfterCurtain(13));
            } else if (step === 13) {
                // Выдача особого заклинания по классу игрока.
                window.grantInqSpecial();
                beSay('icons/sect_lewis.png', '', '#c9b458', 'Старый Льюис', '— Возьми. Не святыню — оружие. То, чем инквизиторы когда-то крошили нечисть. Оно потребует от тебя плату за дерзость. Но ты платить умеешь — я это видел.');
                beBtn('...', () => window.act3MadnessAfterCurtain(14), '#ffe9a0');
            } else if (step === 14) {
                beSay('icons/sect_lewis.png', '', '#c9b458', 'Старый Льюис', '— А теперь беги. Свет ещё не закончил с тобой разговор.');
                beBtn('...', () => window.act3MadnessAfterCurtain(3), '#ffe9a0');
            }
        } catch (e) { console.error('act3MadnessAfterCurtain:', e); }
    };

    // Занавес-тайм-скип по образцу «КОНЕЦ ПЕРВОГО АКТА» (story_ball_eve.js).
    window.act3MadnessTimeVeil = function () {
        try {
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            let veil = document.createElement('div');
            veil.id = 'act3-time-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 1.2s ease-in; pointer-events:all; display:flex; align-items:center; justify-content:center;';
            const timeTitle = (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase('ДЕСЯТЬЮ МИНУТАМИ РАНЕЕ') : 'ДЕСЯТЬЮ МИНУТАМИ РАНЕЕ';
            veil.innerHTML = '<div id="act3-time-title" style="color:#d4af37; font-family: serif; font-size:1.5rem; letter-spacing:5px; opacity:0; transition: opacity 1.2s;">' + timeTitle + '</div>';
            document.body.appendChild(veil);
            setTimeout(() => { veil.style.opacity = '1'; }, 30);
            setTimeout(() => {
                const t = document.getElementById('act3-time-title');
                if (t) t.style.opacity = '1';
            }, 1500);
            setTimeout(() => {
                veil.style.opacity = '0';
                setTimeout(() => { if (veil.parentElement) veil.parentElement.removeChild(veil); }, 1300);
                window.act3MadnessFlashback(1);
            }, 4200);
        } catch (e) { console.error('act3MadnessTimeVeil:', e); }
    };

    // ==========================================================================
    // === 4. ФЛЕШБЭК: двор замка — Алисия, Елена, Штейзер ===
    // ==========================================================================

    window.act3MadnessFlashback = function (step) {
        try {
            if (!beBegin()) return;
            // Аудит 26.11: музыка сцены «Алисия против Елены» (за 10 минут до этого).
            if (step === 1 && window.AudioController) window.AudioController.play('bgm-scene-alicia-elena');
            beBg(ALICIA_BG);
            beClear();
            if (step === 1) {
                beNarr('Холл замка. Алисия врывается в холл, бормоча себе под нос.');
                beBtn('...', () => window.act3MadnessFlashback(2));
            } else if (step === 2) {
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Он полез впереди всех. Даже меня не предупредил. Ух, я ему задам!');
                beBtn('...', () => window.act3MadnessFlashback(3));
            } else if (step === 3) {
                beNarr('Она почти налетает на Елену Вистерион.');
                beBtn('...', () => window.act3MadnessFlashback(4));
            } else if (step === 4) {
                beSay('icons/elena_visterion_mocking.png', '', '#d8b4fe', 'Елена Вистерион', '— О, Алисия, явилась? Собирай вещи, пока кара господина Галдика не обрушилась на этот город, недостойный благословенья! Хотя... сомневаюсь, что после этого у тебя останутся какие-либо вещи. Хах.');
                beBtn('...', () => window.act3MadnessFlashback(5));
            } else if (step === 5) {
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Очень приятно, тетушка, что вы выложили как на ладони свои планы! Отец вам никогда не верил! А насчёт этих чертовых столпов... Они не упадут! Избавитель не позволит Галдику совершить задуманное!');
                beBtn('...', () => window.act3MadnessFlashback(6));
            } else if (step === 6) {
                beSay('icons/elena_visterion_mocking.png', '', '#d8b4fe', 'Елена Вистерион', '— Как же жалко. Хорошо, что Избавитель сейчас наверняка бежит прочь из города, как, по словам Галдика, бежал из столицы после убийства короля. Сейчас господин развлекается с тем прохожим магом, что ошивался у нас в замке. Но будь уверена: скоро всё кончится.');
                beBtn('...', () => window.act3MadnessFlashback(7));
            } else if (step === 7) {
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Ты просчиталась, тетушка. Тот человек наверху — и есть Избавитель. Победитель Жерара Лагара и спаситель Мидлока!');
                beBtn('...', () => window.act3MadnessFlashback(8));
            } else if (step === 8) {
                beSay('icons/elena_visterion_flustered.png', '', '#ff6b6b', 'Елена Вистерион', '— Вот дрянь!');
                beBtn('...', () => window.act3MadnessFlashback(9));
            } else if (step === 9) {
                beNarr('Елена пытается схватить Алисию за волосы — но тут появляется Штейзер и перехватывает её руку.');
                beBtn('...', () => window.act3MadnessFlashback(10));
            } else if (step === 10) {
                beSay('icons/baron_steizer.png', '', '#c0a030', 'Штейзер', '— Быстрее беги наверх, Алисия. Твоему другу наверняка понадобится помощь.');
                beBtn('...', () => window.act3MadnessFlashback(11));
            } else if (step === 11) {
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Хорошо. Я иду, Избавитель!');
                beBtn('...', () => window.act3MadnessEscape(1));
            }
        } catch (e) { console.error('act3MadnessFlashback:', e); }
    };

    // ==========================================================================
    // === 5. БЕГСТВО: троица инквизиторов, Грохочущий Город ===
    // ==========================================================================

    window.act3MadnessEscape = function (step) {
        try {
            if (!beBegin()) return;
            beBg(WALL_BG);
            beClear();
            if (step === 1) {
                beNarr('Свет гаснет. Алисия появляется рядом с Избавителем — уже наверху, у края крепостной стены.');
                beBtn('...', () => window.act3MadnessEscape(2));
            } else if (step === 2) {
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Избавитель, нам надо немедленно уходить. Оставшаяся троица высших инквизиторов вот-вот явится. Нам надо пройти по крепостной стене и бежать как можно дальше!');
                beBtn('...', () => window.act3MadnessEscape(3));
            } else if (step === 3) {
                beHero('— В Грохочущий Город. Вольный город магии и механизмов за Мглистой Пустыней. Его хранит... мой соперник. Давным-давно он обещал помочь мне, если я буду в беде.');
                beBtn('...', () => window.act3MadnessEscape(4));
            } else if (step === 4) {
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Ты был в Грохочущем Городе?');
                beBtn('...', () => window.act3MadnessEscape(5));
            } else if (step === 5) {
                beHero('— Всё расскажу потом. Память возвращается ко мне волнами, и мне надо обдумать всё, что я вспомнил — в одиночестве.');
                beBtn('...', () => window.startAct3EscapeCutscene());
            }
        } catch (e) { console.error('act3MadnessEscape:', e); }
    };

    // ==========================================================================
    // === 6. КАТСЦЕНА БЕГСТВА (3 слайда) → СЦЕНА У СТЕНЫ ===
    // ==========================================================================

    window.startAct3EscapeCutscene = function () {
        try {
            // Аудит 27.11: музыка катсцены «троица инквизиторов».
            if (window.AudioController) window.AudioController.play('bgm-cut-inquisitors');
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.background = '#000'; storyContainer.style.display = 'flex'; storyContainer.style.opacity = '1'; }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.currentIndex = 0;
            window.activeCutscene = 'act3_escape';
            window.showAct3EscapeSlide();
        } catch (e) { console.error('startAct3EscapeCutscene:', e); }
    };

    window.showAct3EscapeSlide = function () {
        try {
            const data = (window.act3EscapeData || [])[window.currentIndex];
            if (!data) {
                const storyContainer = document.getElementById('story-container');
                if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; storyContainer.style.position = ''; }
                const lp = document.getElementById('left-panel');
                const rp = document.getElementById('right-panel');
                const tx = document.getElementById('story-text');
                if (lp) lp.style.flex = '';
                if (rp) { rp.style.display = ''; rp.style.position = ''; rp.style.left = ''; rp.style.right = ''; rp.style.bottom = ''; rp.style.top = ''; rp.style.background = ''; rp.style.boxShadow = ''; rp.style.border = ''; rp.style.pointerEvents = ''; rp.style.alignItems = ''; rp.style.justifyContent = ''; }
                if (tx) tx.style.display = '';
                window.activeCutscene = null;
                window.act3MadnessWall(1);
                return;
            }
            window.renderStorySlide(data);
        } catch (e) { console.error('showAct3EscapeSlide:', e); }
    };

    // ==========================================================================
    // === 7. У КРАЯ СТЕНЫ: хаб с одной кнопкой → дух → «Глава 4 в разработке»
    // ==========================================================================

    // F5 в попапе награды или на первых шагах выбора: act3MadnessAtWall уже
    // true, а act3FinaleDone ещё нет. Возвращаем игрока к выбору руки, а не
    // проматываем его и не заставляем переигрывать бой.
    window.resumeGaldikMadnessChoice = function () {
        try {
            if (!beBegin()) return;
            beBg(FIN_BG);
            window.showGaldikMadnessStep(2);
        } catch (e) { console.error('resumeGaldikMadnessChoice:', e); }
    };

    // Диспетчер карточки «Крепостная стена»: продолжает цепочку финала с
    // места, где игрок её оставил (перезагрузка посреди занавеса/флешбэка).
    window.act3MadnessContinue = function () {
        try {
            // Катсцена выбора уже отыграна (act3MadnessCurtainDone ставится в
            // конце катсцены, в showGaldikFinaleSlide) — идём в сцену с духом
            // или сразу к финальному прыжку.
            if (window.act3MadnessCurtainDone) {
                if (window.act3MadnessChainDone) {
                    window.act3MadnessStepOffWall();
                    return;
                }
                // 01.12: точка возврата после F5 — сцена духа тоже открывается
                // через большое затухание, как и в живом прохождении.
                window.act3MadnessFadeToSpirit();
                return;
            }
            // F5 до/во время катсцены выбора — возвращаем к диалогу выбора.
            window.resumeGaldikMadnessChoice();
        } catch (e) { console.error('act3MadnessContinue:', e); }
    };

    window.act3MadnessWall = function (step) {
        try {
            if (!beBegin()) return;
            // Аудит 26.11: музыка после финальной катсцены — герои готовы прыгать со стены.
            if (step === 1 && window.AudioController) window.AudioController.play('bgm-scene-wall-jump');
            beBg(WALL_BG);
            beClear();
            if (step === 1) {
                // Цепь дошла до стены — с этого момента карточка «Шагнуть в
                // пустоту» ведёт сразу к финалу (act3MadnessContinue).
                window.act3MadnessChainDone = true;
                if (typeof act3MadnessChainDone !== 'undefined') act3MadnessChainDone = true;
                if (typeof window.saveGame === 'function') window.saveGame();
                beSay('icons/alicia_act3.png', '', '#99bbcc', 'Алисия', '— Подстрахуешь меня при прыжке? Давненько я с высоты не прыгала...');
                beBtn('...', () => window.act3MadnessWall(2));
            } else if (step === 2) {
                beHero('— Будто у меня есть выбор? Я тебя здесь не оставлю!', 'determined');
                // Аудит 28.11: раньше здесь был хаб с карточкой «Шагнуть в
                // пустоту» — прерывание, которого не было в старых версиях.
                // Идём сразу в финал, цепочка непрерывна.
                beBtn('...', () => window.act3MadnessStepOffWall());
            }
        } catch (e) { console.error('act3MadnessWall:', e); }
    };

    // Хаб «край крепостной стены» — ФИНАЛЬНАЯ ЛОКАЦИЯ ГЛАВЫ (28.11): после
    // прощания с духом игрок остаётся на стене с кнопкой «Сделать шаг»
    // (карточка одна, фон — стена; см. act3WallFinaleActive в ui_cards/hub-view).
    window.act3MadnessWallHub = function () {
        try {
            // Цепочка дошла до интерактива — карточку стены показываем, фон
            // переключаем на стену (act3WallFinaleActive читают ui_cards и
            // updateDynamicBackground; session-флаг — после F5 работает
            // обычная точка возврата).
            window.__finaleChainRunning = false;
            window.act3WallFinaleActive = true;
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            window.act3MadnessAtWall = true;
            if (typeof act3MadnessAtWall !== 'undefined') act3MadnessAtWall = true;
            if (typeof window.saveGame === 'function') window.saveGame();
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'flex';
            // Аудит 23.11: НЕ показываем tab-battle здесь — после победы над
            // безумцем Галдик уже мёртв (0 HP), и старый экран боя с кнопкой
            // «Убить врага» оставался поверх хаба, создавая софтлок.
            const tabBattle = document.getElementById('tab-battle');
            if (tabBattle) tabBattle.style.display = 'none';
            if (typeof window.updateMainCards === 'function') window.updateMainCards();
            if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
            if (typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
        } catch (e) { console.error('act3MadnessWallHub:', e); }
    };

    window.act3MadnessStepOffWall = function () {
        try {
            window.act3MadnessAtWall = false;
            if (typeof act3MadnessAtWall !== 'undefined') act3MadnessAtWall = false;
            if (!beBegin()) return;
            beBg(FIN_BG);
            beClear();
            beSay(SPIRIT_ICON, '', SPIRIT_COLOR, 'Таинственный Дух', '— Пока что твоя история обрывается здесь, Избавитель. Надо ждать, когда пески Мглистой Пустыни наконец расступятся.');
            beBtn('...', () => window.act3MadnessStepOffWall2());
        } catch (e) { console.error('act3MadnessStepOffWall:', e); }
    };

    window.act3MadnessStepOffWall2 = function () {
        try {
            beClear();
            beHero('— Опять твои игры?');
            beBtn('...', () => window.act3MadnessStepOffWall3());
        } catch (e) { console.error('act3MadnessStepOffWall2:', e); }
    };

    window.act3MadnessStepOffWall3 = function () {
        try {
            beClear();
            beSay(SPIRIT_ICON, '', SPIRIT_COLOR, 'Таинственный Дух', '— Кто знает, кто знает...');
            // 28.11: после прощания — финальная локация «Крепостная стена»
            // (кнопка «Сделать шаг» → «Глава 4 в разработке»), не замок.
            beBtn('...', () => window.act3MadnessWallHub());
        } catch (e) { console.error('act3MadnessStepOffWall3:', e); }
    };

    window.act3MadnessChapterEnd = function () {
        try {
            // Аудит 28.11: цепочка завершена — снимаем session-флаг.
            window.__finaleChainRunning = false;
            window.act3FinaleDone = true;
            if (typeof act3FinaleDone !== 'undefined') act3FinaleDone = true;
            beSave();
            beClose();
            // 28.11: вызывается только кнопкой «Сделать шаг» на финальной
            // стене — хаб уже показан act3MadnessWallHub. Фон и музыку стены
            // НЕ трогаем (иначе updateDynamicBackground вернёт фон замка).
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'flex';
            if (typeof window.updateMainCards === 'function') window.updateMainCards();
            if (typeof showLootAlert === 'function') {
                showLootAlert('<b>Продолжение</b><br><br>Глава завершена. Избавитель и Алисия уходят в Грохочущий Город — глава 4 продолжит их историю.');
            }
        } catch (e) { console.error('act3MadnessChapterEnd:', e); }
    };

})();
