// ============================================================================
// ГЛАВА 3, АКТ 2 (story_act2.js, 04.10, канон пользователя).
// ОТКРЫТИЕ: после «КОНЕЦ ПЕРВОГО АКТА» затемнение пропадает — и возвращается:
// диалог с ТАИНСТВЕННЫМ ДУХОМ (издёвка про кулаки; «научись нормально
// защищаться» — ключ к минус-резисту Галдика; подсказка: «думай, как
// проникнуть в замок» — Вистерионы, act2-act3-lore).
// НОЧЬ ПОСЛЕ БАЛА (act2NightLock): дом Алисии закрыт (бальная музыка гремит
// наверху), лавки заперты, в одиночку по тёмному городу нельзя (свечные ножи
// помнят лица) — только «Переждать до утра».
// Портрет духа: icons/ghost_dialogue.jpg, цвет #b366ff (как в гл. 3).
// Грузится после story_ball_eve.js.
// ============================================================================

(function () {

    // be-движок перенесён в js/story/story_be.js (глобальные window.beX).

    // ==========================================================================
    // === 1. ДИАЛОГ С ДУХОМ ПОСЛЕ ЗАНАВЕСА (затемнение возвращается) ===
    // ==========================================================================

    window.startAct2SpiritScene = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.96)");
            beClear();
            // Окно открыто — чернильную вуаль занавеса можно снимать.
            const veil = document.getElementById('ball-act1-veil');
            if (veil) veil.remove();
            beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', 'Ну как, нравится? Смотри-ка: почти ничего уже нельзя решить кулаками.');
            beBtn('...', () => window.showAct2SpiritStep(2));
        } catch (e) { console.error('startAct2SpiritScene:', e); }
    };

    window.showAct2SpiritStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beHero('— Что с ним не так? Я почувствовал себя голым перед ним. Мороз по коже.', 'concern');
                beBtn('...', () => window.showAct2SpiritStep(3));
            } else if (step === 3) {
                beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', '(Хмыкает.) Не стоит уделять всё внимание тому, как побеждать врагов. Надо ещё научиться нормально защищаться.');
                beBtn('...', () => window.showAct2SpiritStep(4));
            } else if (step === 4) {
                beHero('— Так что теперь? Тренировка? Или ты просто пришёл посмотреть?');
                beBtn('...', () => window.showAct2SpiritStep(5));
            } else if (step === 5) {
                beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', 'Ой, не смеши меня. Какая тренировка? Я тебе не дух тренировок. Я просто понаблюдаю, сможешь ли ты сам понять, как победить Галдика.');
                beBtn('...', () => window.showAct2SpiritStep(6));
            } else if (step === 6) {
                beHero('— Победить-то ладно. Но сначала до него надо добраться.');
                beBtn('...', () => window.showAct2SpiritStep(7));
            } else if (step === 7) {
                beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', 'Ладно, подскажу. Ты ведь видел замок над богатым районом? Тот, что смотрит на город сверху.');
                beBtn('...', () => window.showAct2SpiritStep(8));
            } else if (step === 8) {
                beHero('— Видел. И что с того?');
                beBtn('...', () => window.showAct2SpiritStep(9));
            } else if (step === 9) {
                beSay('icons/ghost_dialogue.jpg', '', '#b366ff', 'Таинственный Дух', 'А то, что в этот замок тебе никто не откроет дверь. Думай, как войти иначе. ...Удачи, Избавитель. Я буду наблюдать.');
                beBtn('...', () => beClose());
            }
        } catch (e) { console.error('showAct2SpiritStep:', e); }
    };

    // ==========================================================================
    // === 2. НОЧЬ ПОСЛЕ БАЛА: закрытые двери (act2NightLock) ===
    // ==========================================================================

    window.startAct2HouseClosed = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.92)");
            beClear();
            beNarr('Дом закрыт. И сверху, из зала, продолжает греметь бальная музыка — будто ничего и не произошло.');
            beBtn('Отойти', () => beClose());
        } catch (e) { console.error('startAct2HouseClosed:', e); }
    };

    // Маршрут закрытых карточек из ch3EveClick (барон, Люциан и прочие).
    window.act2ClosedToast = function (fnName) {
        try {
            const msgs = {
                ch3BaronClick: '<b>Дом барона закрыт</b><br><small>У дверей встала стража — и смотрит на вас без особой любви. Не сейчас.</small>',
                ch3LucianClick: '<b>Люциана нет в лавке</b><br><small>Он всё ещё на балу: где-то наверху дома Ирисмундов гремит вальс, будто ничего не произошло.</small>'
            };
            const m = msgs[fnName] || '<b>Закрыто</b><br><small>Ночь после бала никого не принимает.</small>';
            if (typeof showLootAlert === 'function') showLootAlert(m);
        } catch (e) { console.error('act2ClosedToast:', e); }
    };

    window.startAct2TravelWarning = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.92)");
            beClear();
            const knowsKnivesNight = (window.linaKnifeStage && window.linaKnifeStage !== '') || window.bartoStage === 'done' || window.bartoDead || window.durrianStage === 'done' || window.durrianNannyAsked;
            beNarr('Улицы пусты. Сунься сейчас в Нижний город или на окраины в одиночку — ' + (knowsKnivesNight ? 'свечные ножи' : 'инквизиторы Галдика') + ' ещё не забыли твоё лицо, а стража смотрит сквозь пальцы на всё, что творят «гости».');
            beBtn('...', () => window.showAct2TravelWarningStep(2));
        } catch (e) { console.error('startAct2TravelWarning:', e); }
    };

    window.showAct2TravelWarningStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beHero('— Ладно, подожду до утра. Надеюсь, до утра меня не прикончат.');
                beBtn('Отойти в темноту', () => beClose());
            }
        } catch (e) { console.error('showAct2TravelWarningStep:', e); }
    };

    window.startCastleLeaveWarning = function (dest) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.92)");
            beClear();
            const daysLeft = Math.max(0, 16 - ((typeof window.castleArcDay === 'function' ? window.castleArcDay() : 1)));
            const dd = daysLeft % 10, dh = daysLeft % 100;
            const dayW = (dd === 1 && dh !== 11) ? 'день' : ((dd >= 2 && dd <= 4 && (dh < 12 || dh > 14)) ? 'дня' : 'дней');
            beNarr('Загадка замка не разгадана, а стройка не терпит бросающих её работников. Прогулка по городу — это дни, которых у меня и так немного.');
            beBtn('...', () => {
                beClear();
                beHero('— До окончания рабочего контракта осталось ' + daysLeft + ' ' + dayW + '. Прогулки — роскошь, которую я пока не заслужил.');
                beBtn('Всё равно выйти', () => {
                    beClose();
                    window.irismondDistrict = dest;
                    window.ch3LastTransOrigin = 'castle';
                    if (typeof showLootAlert === 'function') {
                        const knowsSectToast = (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
                        showLootAlert('<b>Вы покинули замок</b><br><small>Дедлайн замка идёт своим чередом — дни будут идти без вас. Ночёвки вне замка' + (knowsSectToast ? ' (пока Лина не пришла вас прикрыть)' : '') + ' идут в счёт прогулов.</small>');
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
                }, '#ff9c6b');
                beBtn('Остаться', () => beClose(), '#aaffaa');
            });
        } catch (e) { console.error('startCastleLeaveWarning:', e); }
    };

    // ==========================================================================
    // === 3. ПЕРЕЖИДАНИЕ ДО УТРА ===
    // ==========================================================================

    window.act2SkipToMorning = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.act2NightLock = false;
            if (typeof act2NightLock !== 'undefined') act2NightLock = false;
            // Ровно до утра: из любого эпизода (ночь→утро = 1 шаг, день→утро = 2 и т.д.).
            if (typeof window.ch3TimeIndex === 'function') {
                let steps = (4 - (window.ch3TimeIndex() % 4)) % 4;
                // Повтор после F5 в утренней сцене: время уже утро — не проматываем сутки.
                if (steps === 0 && window.act2MorningDone) steps = 4;
                if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(steps, { silent: true });
            }
            if (window.castleExpelled) {
                beSave();
                if (typeof updateMainCards === 'function') updateMainCards();
                return;
            }
            beSave();
            if (typeof updateMainCards === 'function') updateMainCards();
            // Утро встречает Алисией (канон 04.10) — вместо тоста сразу сцена.
            if (typeof window.startAct2MorningScene === 'function') { if (typeof window.setSceneCheckpoint === 'function') window.setSceneCheckpoint('act2_morning'); window.startAct2MorningScene(); return; }
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Утро после бала</b><br><small>Город проснулся. Бальная музыка стихла, двери отворились — но Ирисмунд уже не тот, что был до вчерашнего вечера.</small>`);
            }
        } catch (e) { console.error('act2SkipToMorning:', e); }
    };

    // ==========================================================================
    // === 4. УТРО ПОСЛЕ БАЛА: Алисия (шутка про нищего → король/клевета →
    // фамилия Вистерион и родня → каменщик → сектанты; вилка bartoHelper) ===
    // ==========================================================================

    window.startAct2MorningScene = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.88)");
            beClear();
            beSay('icons/alicia_joy_dress.png', '', '#ffccff', 'Алисия', 'Извините, нищий, вам не подать монетку?');
            beBtn('...', () => window.showAct2MorningStep(2));
        } catch (e) { console.error('startAct2MorningScene:', e); }
    };

    window.showAct2MorningStep = function (step) {
        try {
            beClear();
            const aliciaColor = '#ffccff';
            const aliciaIcon = 'icons/alicia_joy_dress.png';
            if (step === 2) {
                beHero('— (Я смеюсь — впервые за эту ночь по-настоящему.) — Сударыня, отработаю подношение хорошей историей. Кажется, мы ещё никогда не смеялись так вместе... Как вообще прошёл финал бала?', 'joy');
                beBtn('...', () => window.showAct2MorningStep(3));
            } else if (step === 3) {
                if (window.ballStoodUp) { beSay(aliciaIcon, '', aliciaColor, 'Алисия', 'Всех удивили — это точно. Никто не ждал, что «безымянный маг» осмелится поднять руку на брата Галдика. Но Галдик... (Она подбирает слова.) По всей видимости, он не стал делать поспешных выводов.'); } else { beSay(aliciaIcon, '', aliciaColor, 'Алисия', 'Никто не ждал, что «безымянный маг» вообще появится на балу. Галдик весь вечер принюхивался к гостям... (Она подбирает слова.) По всей видимости, он не стал делать поспешных выводов. Но он и не уехал — он здесь, в замке, и он ищет.'); }
                beBtn('...', () => window.showAct2MorningStep(4));
            } else if (step === 4) {
                beSay(aliciaIcon, '', '#e8e0ff', 'Алисия', '(Робко, совсем тихо.) Скажите... а правда ли то, что он объявил? Вы и вправду... убили короля?');
                beBtn('...', () => window.showAct2MorningStep(5));
            } else if (step === 5) {
                beHero('— Это ложь. Это неправда. Всё это — клевета Галдика. (Резко. Слишком резко.) (Про себя: но зачем ему это? Мы не дружили — но и не враждовали. И ещё: если Галдик так ненавидит Избавителей — почему он не узнал меня в лицо? Что у него на уме?)', 'rage');
                beBtn('...', () => window.showAct2MorningStep(6));
            } else if (step === 6) {
                beHero('(Мой взгляд цепляется за очертания недостроенного замка над кварталом.) — Извини, Алисия, а почему у тебя фамилия Вистерион, а у твоего отца — Ирисмунд? Я думал, вы все здесь носите такую. Ты ведь единственная у своего отца.');
                beBtn('...', () => window.showAct2MorningStep(7));
            } else if (step === 7) {
                beSay(aliciaIcon, '', '#e8e0ff', 'Алисия', '(Тихо.) Да, у отца я единственная... Но у моей матери есть родственники. Они не уважают отца настолько, что даже на бал не явились.');
                beBtn('...', () => window.showAct2MorningStep(8));
            } else if (step === 8) {
                beHero('— Родственники?');
                beBtn('...', () => window.showAct2MorningStep(9));
            } else if (step === 9) {
                beSay(aliciaIcon, '', aliciaColor, 'Алисия', 'Дед — Нокс Вистерион, дядя Фортас и тётя Елена — брат и сестра моей матери, Сигминды. Городом всегда правил род Вистерион. А отец был мелким дворянином: ему запретили носить нашу фамилию — вот он и «Ирисмунд». Они живут в недостроенном замке за кварталом: ему быть и их резиденцией... и церковью Гвендины.');
                beBtn('...', () => window.showAct2MorningStep(10));
            } else if (step === 10) {
                beHero('— Что ж. В любом случае мне нужно проникнуть в этот замок.', 'determined');
                beBtn('...', () => window.showAct2MorningStep(11));
            } else if (step === 11) {
                beSay(aliciaIcon, '', '#e8e0ff', 'Алисия', 'Замок ещё не достроен — мало ли что там может быть. И как вы намереваетесь туда проникнуть?');
                beBtn('...', () => window.showAct2MorningStep(12));
            } else if (step === 12) {
                const sectRumor = window.bartoHelper === 'alicia' || (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
                beHero('— Просто. Там идёт строительство — значит, я устроюсь туда каменщиком. И мне нужно проверить культистов: ' + (sectRumor ? 'в ночь перед балом их хижина была закрыта.' : 'говорят, в ночь перед балом их хижина была закрыта.'));
                beBtn('...', () => window.showAct2MorningStep(13));
            } else if (step === 13) {
                // Вилка: приглашал ли игрок Алисию к Барто (bartoHelper).
                if (window.bartoHelper === 'alicia') {
                    beSay(aliciaIcon, '', aliciaColor, 'Алисия', 'Да, я тоже надеюсь, что у них всё хорошо.');
                } else {
                    beSay(aliciaIcon, '', '#e8e0ff', 'Алисия', 'О... О чём вы, Избавитель? Какие культисты?');
                    beBtn('Отмахнуться', () => window.showAct2MorningStep(14));
                    return;
                }
                beBtn('...', () => window.showAct2MorningStep(14));
            } else if (step === 14) {
                if (window.bartoHelper !== 'alicia') {
                    beHero('— Да нет, ни о чём. Неважно.', 'sorrow');
                }
                beBtn('...', () => {
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>ОСНОВНОЙ КВЕСТ ОБНОВЛЁН: «Всеми правдами и неправдами»</b><br><small>Цель — проникнуть в недостроенный замок Вистерионов. Путь каменщика — через контору в Нижнем городе. <br><br><b>Новый квест: «Проверить сектантов»</b> — живы ли «Лишённые света»?</small>`);
                    }
                    window.act2MorningDone = true;
                    if (typeof act2MorningDone !== 'undefined') act2MorningDone = true;
                    if (typeof window.clearSceneCheckpoint === 'function') window.clearSceneCheckpoint();
                    beSave();
                    beClose();
                });
            }
        } catch (e) { console.error('showAct2MorningStep:', e); }
    };

    // F5 посреди утренней сцены: после загрузки перезапускаем её с начала.
    if (typeof window.registerSceneResume === 'function') {
        window.registerSceneResume('act2_morning', function () {
            if (window.act2MorningDone) { window.clearSceneCheckpoint(); return; }
            if (typeof window.startAct2MorningScene === 'function') window.startAct2MorningScene();
        });
    }

    // ==========================================================================
    // === 5. КОНТОРА МЕССИРА БЛЭКСВИТА (Нижний город; путь каменщика) ===
    // ==========================================================================

    window.startBlacksuitOffice = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(0, 0, 0, 0.9)");
            beClear();
            window.ch3SceneMusic('bgm-scene-blacksuit');
            if (window.act2MasonEnrolled) {
                beSay('icons/blacksuit.png', '', '#d4954a', 'Мессир Блэксвит', '— Ты уже в списках, работник. (Зевает.) Иди работай. У меня от твоих вопросов известь в голове застывает.');
                beBtn('Отойти', () => beClose());
                return;
            }
            beNarr('Контора пахнет известью, дёгтем и дешёвым табаком. За конторкой — грузный человек с пером за ухом; счётные доски загораживают стену. Мессир Блэксвит, подрядчик. Он поднимает глаза с видом человека, которого оторвали от дрёмы.');
            beBtn('...', () => window.showBlacksuitStep(2));
        } catch (e) { console.error('startBlacksuitOffice:', e); }
    };

    window.showBlacksuitStep = function (step) {
        try {
            beClear();
            const bsIcon = 'icons/blacksuit.png';
            const bsColor = '#d4954a';
            if (step === 2) {
                beSay(bsIcon, '', bsColor, 'Мессир Блэксвит', '— М-м... Чего надо? А, точно, каменщик. (Лениво, не глядя.) Опыт в строительстве есть?');
                beBtn('...', () => window.showBlacksuitStep(3));
            } else if (step === 3) {
                beHero('— Не строил ничего сложнее деревенской ратуши и лесопилки.');
                beBtn('...', () => window.showBlacksuitStep(4));
            } else if (step === 4) {
                beSay(bsIcon, '', bsColor, 'Мессир Блэксвит', '— (Отмахивается.) Значит, понимаешь, как кирпичи класть. Беру тебя.');
                beBtn('...', () => window.showBlacksuitStep(5));
            } else if (step === 5) {
                beHero('(Про себя: я вообще про работу с ДРЕВЕСИНОЙ говорил. Видимо, Вистерионы не шибко пекутся, кто им дворец возводит, — каменщик или плотник.)');
                beBtn('...', () => {
                    window.act2MasonEnrolled = true;
                    if (typeof act2MasonEnrolled !== 'undefined') act2MasonEnrolled = true;
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Вы в списках у Блэксвита</b><br><small>Стройка замка ждёт. Спросится десятник — и, кажется, стоит навестить Алисию: она не знала о вашем плане.</small>`);
                    }
                    beClose();
                });
            }
        } catch (e) { console.error('showBlacksuitStep:', e); }
    };

    // ==========================================================================
    // === 4б. АЛИСИЯ ПРЕДУПРЕЖДАЕТ (после найма у Блэксвита): родня опасна;
    // мельком — «отец снова принимает посетителей» → открывается кабинет. ===
    // ==========================================================================

    window.startAct2AliciaWarn = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(CH3_BG.house);
            beClear();
            beSay('icons/alicia_angry_dress.png', '', '#e8e0ff', 'Алисия', 'Вы устроились?.. К Блэксвиту? (Она напряжена — руки сжаты так, что белеют костяшки.) Тогда слушайте меня внимательно. Мои родные... я не верю им. Ни деду, ни дяде, ни тёте. Они очень опасны — опаснее, чем вам кажется.');
            beBtn('...', () => window.showAct2AliciaWarnStep(2));
        } catch (e) { console.error('startAct2AliciaWarn:', e); }
    };

    window.showAct2AliciaWarnStep = function (step) {
        try {
            beClear();
            const aIcon = 'icons/alicia_sad_dress.png';
            if (step === 2) {
                beHero('— Из-за отца?');
                beBtn('...', () => window.showAct2AliciaWarnStep(3));
            } else if (step === 3) {
                beSay(aIcon, '', '#e8e0ff', 'Алисия', '(Она не отвечает прямо — только отводит глаза.) ...Кстати. Отец снова принимает посетителей. Попросите няню — она проводит вас в кабинет.');
                beBtn('...', () => {
                    window.act2AliciaWarned = true;
                    if (typeof act2AliciaWarned !== 'undefined') act2AliciaWarned = true;
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            }
        } catch (e) { console.error('showAct2AliciaWarnStep:', e); }
    };

    // ==========================================================================
    // === 6. МУЗЫКА СЦЕН-ВИЗИТОВ (канон 04.10): у дома Штейзера, лавки
    // Люциана и дома Лориана — свои темы на время диалога. Возврат музыки
    // района — в safeHook('closeDialogueView') → playCurrentHubMusic. ===
    // ==========================================================================

    window.ch3SceneMusic = function (trackId) {
        if (window.AudioController) window.AudioController.play(trackId, false);
    };
    const sceneTracks = {
        ch3BaronClick: 'bgm-scene-baron',      // «Устав на стене»
        ch3LucianClick: 'bgm-scene-lucian',    // «Честно. Почти»
        ch3LorianClick: 'bgm-scene-lorian'     // «Запах сумеречника»
    };
    Object.keys(sceneTracks).forEach(function (fn) {
        const orig = window[fn];
        if (typeof orig === 'function') {
            window[fn] = function () {
                window.ch3SceneMusic(sceneTracks[fn]);
                return orig.apply(this, arguments);
            };
        }
    });

    // ==========================================================================
    // === 7. ПУТЬ КАМЕНЩИКА: недостроенный замок (канон 04.10). На работника
    // не смотрят, но многое закрыто; дорога до покоев Галдика — постепенная.
    // Десятник Горм — ИМЯ-ЗАГЛУШКА (пользователь заменит). Стадии-тексты —
    // ЗАГЛУШКИ под будущий канон (Вистерионы/Кастория/Галдик на стройке). ===
    // ==========================================================================

    window.castleStage = function () {
        // Стадии доступа: 0 — нижний ярус (леса), 1 — стены второго яруса,
        // 2 — верхнее крыло ближе к покоям. Растут с отработанными днями.
        return Math.min(3, Math.floor((window.castleDaysWorked || 0) / 2));
    };

    // Работы у основания: первый визит — десятник; дальше — рабочий день.
    // Эвглену — свой движок: обмер и план (утро), жалованье от барона.
    window.startCastleWorks = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (window.act2ArchitectAgreed && window.archExamDone) {
                window.startArchitectWorkDay();
                return;
            }
            if (!window.castleForemanMet) {
                if (!beBegin()) return;
                beBg(beCastleBg('court'));
                beClear();
                beNarr('Стройка встречает грохотом, скрипом лесов и запахом свежего раствора. Надо мной — неоконченные стены в три человеческих роста, и среди рабочих ходит приземистый десятник с вечно хмурыми бровями.');
                beBtn('...', () => window.showCastleForemanStep(2));
                return;
            }
            window.castleDoWorkDay();
        } catch (e) { console.error('startCastleWorks:', e); }
    };

    window.showCastleForemanStep = function (step) {
        try {
            beClear();
            const fmIcon = 'icons/foreman.png';
            const fmColor = '#d4954a';
            if (step === 2) {
                beSay(fmIcon, '', fmColor, 'Десятник Горм', '— Ты от Блэксвита, что ли? Ну-ну. Правила простые, запоминай с первого раза: работай от зари до зари, глаза туда не таращи, куда не велено, с «гостями» наверху не заговаривай.');
                beBtn('...', () => window.showCastleForemanStep(3));
            } else if (step === 3) {
                beSay(fmIcon, '', fmColor, 'Десятник Горм', '— Верхнее крыло — только для своих. Каменщикам туда нельзя: кто полез — тот и предыдущий работник, что пропал. Ясно? Живи тихо — и платить тебе будет Блэксвит, а не вдова.');
                beBtn('Взяться за дело', () => {
                    window.castleForemanMet = true;
                    if (typeof castleForemanMet !== 'undefined') castleForemanMet = true;
                    beSave();
                    // Десятник провёл по правилам — теперь каменщику показывают койку.
                    if (typeof window.castleMaybeFirstTierIntro === 'function') window.castleMaybeFirstTierIntro();
                    beClose();
                });
            }
        } catch (e) { console.error('showCastleForemanStep:', e); }
    };

    // Отработанный день: ТОЛЬКО утром берётся задача (канон 05.10), время до
    // вечера, плата. День 1 — полный сценарий (заставка → монолог → Кастория);
    // дни 2+ — пока короткий тост под будущий канон.
    window.castleDoWorkDay = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            let idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 0;
            if (idx !== 0) {
                if (typeof showLootAlert === 'function') {
                    showLootAlert(idx === 1
                        ? `<b>Задачу выдают с утра</b><br><small>К обеду десятник уже раздал работу — приходи с рассвета.</small>`
                        : `<b>Смена окончена</b><br><small>Приходи с утра — и не опаздывай: десятник не любит опозданий.</small>`);
                }
                return;
            }
            // 4 ОСКОЛКА (правка 18.10): в замок приходит Лина — как только
            // собран порог разгадки (4 из 7); раньше дня 9 она могла не
            // успеть, и игрок выходил к Галдику без сопротивления свету.
            // БАГ (аудит 20.10): флаг castleLinaArrived ставился ДО сцены —
            // F5 во время сцены «съедал» её навсегда, а вместе с ней и
            // тренировки (единственная точка входа openLinaTrainingHub в
            // замке). Теперь флаг ставится В КОНЦЕ сцены (showCastleLinaArrivalStep).
            if (window.castleRiddleDeadline && window.castleTruthCount && window.castleTruthCount() >= 4 &&
                !window.castleLinaArrived && !window.linaTrained) {
                window.castleLinaArrival();
                return;
            }
            // ДЕНЬ 4 (канон 06.10): работу прерывает Галдик — допрос десятника.
            // После дня 9 (Лина) событие уже не играет — помечаем пропущенным.
            if ((window.castleDaysWorked || 0) === 3 && !window.castleDay4Done && window.castleArcDay && window.castleArcDay() >= 9) {
                window.castleDay4Done = true;
                if (typeof castleDay4Done !== 'undefined') castleDay4Done = true;
                beSave();
            }
            if ((window.castleDaysWorked || 0) === 3 && !window.castleDay4Done) {
                window.castleDay4Done = true;
                if (typeof castleDay4Done !== 'undefined') castleDay4Done = true;
                beSave();
                window.startDay4Interrupt();
                return;
            }
            // РОПОТ (точка подозрения): со 2-го дня работ ворчать при страже
            // или молчать. Ропот = +1 подозрение, но рабочие делятся слухами.
            if ((window.castleDaysWorked || 0) >= 1 && !window.castleRumorDone) {
                window.castleRumorDone = true;
                if (typeof castleRumorDone !== 'undefined') castleRumorDone = true;
                beSave();
                window.showCastleRumor();
                return;
            }
            window.castleDaysWorked = (window.castleDaysWorked || 0) + 1;
            if (typeof castleDaysWorked !== 'undefined') castleDaysWorked = window.castleDaysWorked;
            // Не больше 15 оплачиваемых смен (срок контракта): закрывает бесконечную
            // зарплату через бесплатный перевод времени в меню персонажа.
            let wage = (window.castleDaysWorked <= 15) ? 35 : 0;
            if (wage > 0 && typeof window.playerGold === 'number') window.playerGold += wage;
            if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(2, { silent: true }); // утро → вечер
            beSave();
            if (!window.castleCastoriaWaterDone) {
                // ДЕНЬ 1 (канон 05.10): заставка → монолог → Кастория с водой.
                // Флаг ставится в конце сцены (шаг 9), чтобы F5 посреди неё не терял подсказку.
                window.startCastleDay1Work();
            } else {
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(wage > 0
                        ? `<b>День отработан</b><br><small>+${wage} золота от конторы Блэксвита. Стройка подвинулась — и ты вместе с ней.</small>`
                        : `<b>День отработан</b><br><small>Все 15 оплачиваемых смен контракта уже отработаны — дальше работаешь за кров и стол.</small>`);
                }
            }
        } catch (e) { console.error('castleDoWorkDay:', e); }
    };

    // --- Точка подозрения: ропот на построении (день 2+) ---
    window.showCastleRumor = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            beSay('icons/foreman.png', '', '#d4954a', 'Десятник Горм', '— Раствор гуще, ленивые руки тише! (Горм проходит мимо, и как раз тогда из-за недостроенной стены доносится ровно то, о чём я молчу неделю: «...опять одного не стало. Ночью забрали — и никто ничего не видел».)');
            beBtn('Вякнуть при всех: «Людей-то считаете?»', () => window.showCastleRumorStep(2), '#ff9c6b');
            beBtn('Работать молча', () => { beClose(); window.castleDoWorkDay(); });
        } catch (e) { console.error('showCastleRumor:', e); }
    };

    window.showCastleRumorStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(Слова висят в пыльном воздухе дольше, чем следовало бы. Рядом с печкой кашляет стражник — не оборачивается, но слышал. Десятник Горм смотрит без выражения — как на зарубку на стене: лишнюю.)');
                beBtn('...', () => {
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                    if (window.castleExpelled) return;
                    window.showCastleRumorStep(3);
                });
            } else if (step === 3) {
                beNarr('(После смены к моей койке подсаживается старик-работник и шепчет, не глядя в глаза: «Слышал твоё ворчание — значит, свой. Слушай: третью ночь стража тащит наверх запечатанные ящики — не через ворота, через заднюю лестницу. И под подкладкой пропавшего крюк остался — кому он, дневному, был нужен? Считай дни, коль лезешь».)');
                beBtn('...', () => {
                    beClose();
                    window.castleDoWorkDay();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert('<b>Слухи на стройке</b><br><small>Рабочие считают вас своим: ящики по ночам идут через заднюю лестницу — а вещиц пропавшего ищи там, где никто не спит. (+1 подозрение)</small>');
                    }
                });
            }
        } catch (e) { console.error('showCastleRumorStep:', e); }
    };

    // --- Точка подозрения: списки десятника (спальня, день 3+) ---
    window.castleListsTry = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            beNarr('В углу, под крюком для плаща, — стол десятника. Горм ушёл к печке, и на стопке договоров лежит список челяди: двадцать три имени. Три — перечёркнуты.');
            beBtn('Выписать вычеркнутое имя на память', () => window.castleListsTryStep(2), '#ff9c6b');
            beBtn('Пройти мимо', () => beClose());
        } catch (e) { console.error('castleListsTry:', e); }
    };

    window.castleListsTryStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(Перо скребёт бумагу — и над плечом уже дышит десятник: «Списки мои. Глаза туда не таращи, куда не велено» — ровно его же правило со дня прихода.)');
                beBtn('...', () => {
                    window.castleListsTried = true;
                    if (typeof castleListsTried !== 'undefined') castleListsTried = true;
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                    if (window.castleExpelled) return;
                    window.castleListsTryStep(3);
                });
            } else if (step === 3) {
                beNarr('(Горм уносит список, но я успел: «Матвей», вычеркнут в четверг. Так же — двое до него. Все трое числились у покоев наверху. Третий четверг подряд — и я знаю день, когда дом берёт своих.)');
                beBtn('...', () => {
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert('<b>Списки десятника</b><br><small>Трое вычеркнуты — все по четвергам, все с верхнего крыла. Дом берёт своих по расписанию. (+1 подозрение)</small>');
                    }
                    beClose();
                });
            }
        } catch (e) { console.error('castleListsTryStep:', e); }
    };

    // --- Точка подозрения: ночной двор (каменщик, ночь) ---
    window.masonNightYard = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            beNarr('Двор замка спит под фонарём у калитки. Но у задней лестницы — свет: двое в плащах стражи тащат наверх запечатанный ящик. Они ещё не видят меня...');
            beBtn('Пройти мимо фонаря незаметно', () => window.masonNightYardStep(2), '#ff9c6b');
            beBtn('Вернуться в спальню', () => {
                // Ящик тащили эту одну ночь — сцена не повторяется каждую
                // ночь, иначе ломается погружение (фикс 18.10).
                window.castleNightYardDone = true;
                if (typeof castleNightYardDone !== 'undefined') castleNightYardDone = true;
                beSave();
                beClose();
            });
        } catch (e) { console.error('masonNightYard:', e); }
    };

    window.masonNightYardStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(Мой силуэт читается на белёсой стене, как чертёж. Один из стражи оборачивается раньше, чем я успеваю вжаться в тень: «Что ты тут, работник, после отбоя?»)');
                beBtn('...', () => {
                    window.castleNightYardDone = true;
                    if (typeof castleNightYardDone !== 'undefined') castleNightYardDone = true;
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                    if (window.castleExpelled) return;
                    window.masonNightYardStep(3);
                });
            } else if (step === 3) {
                beNarr('(Стража отпускает меня — но теперь я знаю то, чего не должен знать работник: наверх, к недостроенному крылу, по ночам идут ящики. На ящике — холодное клеймо рода Вистерион.)');
                beBtn('...', () => {
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert('<b>Ночь на стройке</b><br><small>Ящики идут через заднюю лестницу — наверх, к крылу, куда стража сама не входит. (+1 подозрение)</small>');
                    }
                    beClose();
                });
            }
        } catch (e) { console.error('masonNightYardStep:', e); }
    };

    // === ДЕНЬ 1 КАМЕНЩИКА (канон 05.10): заставка «очень важное дело» →
    // монолог усталости → Кастория с водой (ветка по балу: утешил — узнаёт
    // сразу; отмахнулся/не подошёл — три отдельных вопроса о вкусах) →
    // подсказка «Галдик на самом верху» → ночь → Горм провожает в спальню. ===

    window.startCastleDay1Work = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            beNarr('Я занимаюсь очень важным делом...');
            setTimeout(function () { window.showCastleDay1Step(2); }, 1400);
        } catch (e) { console.error('startCastleDay1Work:', e); }
    };

    window.showCastleDay1Step = function (step) {
        try {
            beClear();
            const cstIcon = 'icons/casstoria.jpg';
            const cstColor = '#ffd9a0';
            if (step === 2) {
                beBg(beCastleBg('court'));
                beHero('— Да уж. Так я ничего не узнаю. Таскаю камни, как осёл весь день.');
                beBtn('...', () => window.showCastleDay1Step(3));
            } else if (step === 3) {
                beNarr('— Из-за спины возникает девочка с кружкой воды. В пыли и известковой крошке она — единственное чистое, что сегодня видно на стройке.');
                beBtn('...', () => window.showCastleDay1Step(4));
            } else if (step === 4) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— Дяденька-каменщик, вам дать водички?');
                beBtn('Взять воду', () => window.showCastleDay1Step(5));
            } else if (step === 5) {
                if (window.ballGirlComforted) {
                    // Утешил на балу — она узнаёт его сразу (канон 05.10).
                    beSay(cstIcon, '', cstColor, 'Кастория', '— Я вас узнала! Вы же волшебник с праздника, который дядю Галдика испугался! Он за завтраком об этом вспоминал!');
                    beBtn('Спросить, где сейчас Галдик', () => window.showCastleDay1Step(9));
                } else {
                    // Не утешил (или не подходил): наказание юмором (канон 05.10) —
                    // она выставляет свои три «вопроса» ЗА РАЗ, каждый громче.
                    beSay(cstIcon, '', cstColor, 'Кастория', '— Вода так вода... (Вдруг прищуривается.) Постойте-ка. Вы — тот дяденька с праздника! Я к вам тогда с вопросом шла, а вы ОТМАХНУЛИСЬ! (Гордо выпрямляется.) Ну ничего. Раз слушать вы не умеете — говорить буду я. И громко!');
                    beBtn('...', () => window.showCastleDay1Step(6));
                }
            } else if (step === 6) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— Какой у меня, спрашивается, любимый цвет?! ЛАЗОРЁВЫЙ! Как небо над лесами, когда оно сквозь них проглядывает!');
                beBtn('...', () => window.showCastleDay1Step(7));
            } else if (step === 7) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— А любимое время года?! (Громче.) ВЕСНА! Когда в городе пахнет речной водой и даже штукатурка пахнет весной!');
                beBtn('...', () => window.showCastleDay1Step(8));
            } else if (step === 8) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— И ЛЮБИМАЯ СЛАДОСТЬ?! (Совсем громко, на всю стройку.) ЦУКАТЫ В МЁДУ!!! Запомнили?!');
                beBtn('...', () => window.showCastleDay1Step(80));
            } else if (step === 80) {
                beNarr('(Ближайшие работники старательно делают вид, что не слышали ничего. Кастория, довольная собой, поправляет выбившуюся прядь.)');
                beBtn('Спросить про брата Галдика', () => window.showCastleDay1Step(9));
            } else if (step === 9) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— Дядя Галдик? Он наверху, в церкви, которую строят. Он там только и делает, что молится... и со мной болтать не хочет. Я пробовала!');
                beBtn('...', () => {
                    window.castleGaldikTopKnown = true;
                    if (typeof castleGaldikTopKnown !== 'undefined') castleGaldikTopKnown = true;
                    window.castleCastoriaWaterDone = true;
                    if (typeof castleCastoriaWaterDone !== 'undefined') castleCastoriaWaterDone = true;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Запись в заданиях: «Галдик на самом верху»</b><br><small>Интересно, можно ли туда попасть?</small>`);
                    }
                    window.showCastleDay1Step(10);
                });
            } else if (step === 10) {
                // Разговор подошёл к концу — наступает ночь (канон 05.10).
                if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(1, { silent: true }); // вечер → ночь
                beSave();
                if (typeof updateMainCards === 'function') updateMainCards();
                beSay('icons/foreman.png', '', '#d4954a', 'Десятник Горм', '— Чего застыл? Смена давно кончилась. Каменщики ночуют на самом первом этаже — иди отсыпайся, завтра с рассвета.');
                beBtn('Спуститься в спальню рабочих', () => {
                    beClose();
                    if (typeof window.startWorkersDorm === 'function') window.startWorkersDorm();
                });
            }
        } catch (e) { console.error('showCastleDay1Step:', e); }
    };

    // ==========================================================================
    // === 8. КАБИНЕТ ЛОРДА: няня проводит → граф Генрих (Жерар и Сигминда) →
    // Штейзер (только при тёплых отношениях) → предложение пути архитектора.
    // Если пропустить кабинет — лор про Жерара и Сигминду будет утерян. ===
    // ==========================================================================

    function baronIsWarm() {
        const gateExiled = window.irismondGateResult === 'exiled';
        const foughtBaron = window.lucianIllumOutcome === 'stood' || window.lucianIllumOutcome === 'lost';
        const fledOrApolo = window.lucianIllumOutcome === 'fled' || window.lucianIllumOutcome === 'apologized';
        return !gateExiled && !foughtBaron && window.irismondGateResult === 'passed' && fledOrApolo;
    }

    window.startLordCabinet = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(CH3_BG.house);
            beClear();
            beSay('icons/nanny_eleonora.png', '', '#e8c07a', 'Элеонора', '— Извините, господин всё ещё не очень хорошо себя чувствует...');
            beBtn('...', () => window.showLordCabinetStep(2));
        } catch (e) { console.error('startLordCabinet:', e); }
    };

    // Вход в кабинет с произвольного шага (дев-кнопка «К экзамену»: выход
    // от графа с расположенным Штейзером — сразу к предложению архитектора).
    window.startLordCabinetAt = function (step) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(CH3_BG.house);
            beClear();
            window.showLordCabinetStep(step || 2);
        } catch (e) { console.error('startLordCabinetAt:', e); }
    };

    window.showLordCabinetStep = function (step) {
        try {
            beClear();
            const cntIcon = 'icons/count_heinrich_sad.webp'; // грустит: вдовец, вина за Сигминду, «граф не в духе»
            const cntColor = '#d4af37';
            const baronIcon = 'icons/baron_steizer.png';
            const nannyIcon = 'icons/nanny_eleonora.png';
            if (step === 2) {
                beSay(nannyIcon, '', '#e8c07a', 'Элеонора', '— ...Погодите-ка. Милок, вы живы! (Суета, хлопоты — и ни капли упрёка.) А нам тут рассказали: вы вчера НОЧЬЮ из окна прыгнули! С высоты!');
                beBtn('...', () => window.showLordCabinetStep(3));
            } else if (step === 3) {
                beHero('— У меня особые способы избегать общения с неприятными личностями.');
                beBtn('...', () => window.showLordCabinetStep(4));
            } else if (step === 4) {
                beSay(nannyIcon, '', '#e8c07a', 'Элеонора', '— Как можно так про господина Галдика, милок! (Прижимает руки к груди.) ...Хотя он и вправду будто не от мира сего... Ладно, ладно — идите, он вас ждёт. Только тихо: граф сегодня не в духе.');
                beBtn('...', () => window.showLordCabinetStep(5));
            } else if (step === 5) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— А-а, друг Алисии... Проходите. (Мягко, но голос человека, который давно устал.) Простите обстановку — я предпочитаю принимать гостей здесь, где тише.');
                beBtn('...', () => window.showLordCabinetStep(6));
            } else if (step === 6) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— Хотел сказать «хорошо, что вы зашли» — и не соврал бы. Алисия... она свет. Единственное, что я сделал в этой жизни правильно — если судить честно.');
                beBtn('...', () => window.showLordCabinetStep(7));
            } else if (step === 7) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— А ещё я вдовец, который винит себя двадцать лет подряд. Сигминда... моя жена... Будь я тогда поумнее — поговори я нормально... с Жераром, когда тот начал увлекаться духами Мидлока... её бы сегодня здесь не было... то есть — она была бы здесь.');
                beBtn('Спросить про Жерара', () => window.showLordCabinetStep(8));
                beBtn('Помолчать', () => window.showLordCabinetStep(30));
            } else if (step === 8) {
                beHero('— Жерар?.. Неужели вы действительно знали этого мага?');
                beBtn('...', () => window.showLordCabinetStep(9));
            } else if (step === 9) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— (Рассеянно.) Да... Жерар Лагар должен был стать женихом Сигминды. Их сосватали семьи — а она неожиданно полюбила меня. Я сбежал в Ирисмунд от строгих родителей много лет назад, был никем... Жерар после отказа замкнулся в себе.');
                beBtn('...', () => window.showLordCabinetStep(10));
            } else if (step === 10) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— И Сигминда пыталась вернуть ему веру в жизнь. Рассказывала про свои вылазки в Мидлок, про попытки упокоить духов, изгнать их из нашего мира... И Жерар — я как сейчас помню — прямо загорелся идеей взаимодействия с духами. Правда, уже тогда я чувствовал: интересуется он ими не в том ключе, что моя Сигминда. Но запретить ей общаться с ним... я не мог.');
                beBtn('...', () => window.showLordCabinetStep(11));
            } else if (step === 11) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— Она любила только меня. Жерара же держала за друга. А Вистерионы... сначала были против: их сестра ведёт себя не как замужняя дама, а как резвый рыцарь. Корили не переставая — мол, осталась последней дурой с таким мужем, как Генрих, который не строил замков, а старался худо-бедно управлять Ирисмундом.');
                beBtn('...', () => window.showLordCabinetStep(12));
            } else if (step === 12) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— Но чем дальше и дольше шли экспедиции Жерара и Сигминды в Мидлок... тем спокойнее становились её родственники. Подозрительно спокойнее. Потом у неё с Жераром начались конфликты — почти перестали общаться. Сигминда забеременела и родила Алисию.');
                beBtn('...', () => window.showLordCabinetStep(13));
            } else if (step === 13) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— А когда Алисии было четыре года... Жерар неожиданно восстановил общение. Кажется, он что-то наконец нашёл в Мидлоке — и очень хотел, чтобы Сигминда помогла ему с этим... А после... из Мидлока не вернулись ни Сигминда, ни Жерар.');
                beBtn('...', () => window.showLordCabinetStep(14));
            } else if (step === 14) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— Штейзер места себе не находил. Рванул из города на поиски в ночь... А вернулся... будто раздавленный камнем.');
                beBtn('...', () => {
                    if (baronIsWarm()) window.showLordCabinetStep(16);
                    else window.showLordCabinetStep(31);
                });
            } else if (step === 16) {
                beSay(baronIcon, '', '#d4af37', 'Барон Штейзер', '— И это правда. (Входит, не дожидаясь приглашения.) Я увидел... Труп Сигминды, над которым стоял Жерар, что-то бормоча под нос... Я вступил с ним в бой и проиграл. Я вернулся...');
                beBtn('...', () => window.showLordCabinetStep(17));
            } else if (step === 17) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— Штейзер мне прямо с порога крикнул: «Седлайте коня, мой лорд... Жерар... УБИЛ Сигминду...»');
                beBtn('...', () => window.showLordCabinetStep(18));
            } else if (step === 18) {
                beHero('— А вы что?');
                beBtn('...', () => window.showLordCabinetStep(19));
            } else if (step === 19) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— А я не смог. Я просто понял, что... ничего сделать не смогу, и так и не нашёл в себе сил что-то сделать... Любой бы отвернулся...');
                beBtn('...', () => window.showLordCabinetStep(20));
            } else if (step === 20) {
                beSay(baronIcon, '', '#d4af37', 'Барон Штейзер', '— Только не я. (Хмыкает.) Особенно учитывая родственничков Сигминды...');
                beBtn('...', () => window.showLordCabinetStep(21));
            } else if (step === 21) {
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— Давай не будем о них. Они в любом случае сами знают, что делать. Моя цель — выдать Алисию замуж и можно уходить на покой... Если бы не приезд этого Галдика...');
                beBtn('...', () => window.showLordCabinetStep(22));
            } else if (step === 22) {
                beHero('— Я как раз ищу Галдика. У меня к нему очень важный разговор. Он ведь правда в замке?');
                beBtn('...', () => window.showLordCabinetStep(23));
            } else if (step === 23) {
                beSay(baronIcon, '', '#d4af37', 'Барон Штейзер', '— В грубой пародии на замок. (Огрызается.) Ты решил туда устроиться поваром? Или каменщиком?');
                beBtn('...', () => {
                    // Штейзер и Избавитель выходят — разговор продолжается снаружи.
                    window.showLordCabinetStep(24);
                });
            } else if (step === 24) {
                beNarr('(Штейзер и я выходим из кабинета. За дверью — смущённая няня и гул дома.)');
                beBtn('...', () => window.showLordCabinetStep(25));
            } else if (step === 25) {
                beSay(baronIcon, '', '#d4af37', 'Барон Штейзер', '— Послушай. Как видишь, мой друг Генрих совсем раскис после бала. Я с тобой сколько общаюсь — всё замечаю: ты неплохо так разбираешься в устройстве жизни. Может, вместе с Люцианом отправим тебя в замок как странствующего архитектора — невероятно интересующегося гибридом из церкви и замка?');
                beBtn('Согласиться', () => window.showLordCabinetStep(26), '#aaffaa');
                beBtn('Отказаться', () => window.showLordCabinetStep(28), '#ff9c6b');
            } else if (step === 26) {
                beSay(baronIcon, '', '#d4af37', 'Барон Штейзер', '— Разумно. С Люцианом поговорю сам — он обожает ваши «механизмы несущих стен». Он тебя найдёт. И, работник... раз уж ты теперь «архитектор» — держи спину прямой.');
                beBtn('...', () => {
                    window.act2ArchitectAgreed = true;
                    if (typeof act2ArchitectAgreed !== 'undefined') act2ArchitectAgreed = true;
                    window.act2CountMet = true;
                    if (typeof act2CountMet !== 'undefined') act2CountMet = true;
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Путь архитектора</b><br><small>Штейзер и Люциан представят вас замку официальным гостем. Будьте готовы: вас будут экзаменовать.</small>`);
                    }
                    beClose();
                });
            } else if (step === 28) {
                beSay(baronIcon, '', '#d4af37', 'Барон Штейзер', '— Ну и дурак! (Пауза.) Хотя... смысл имеется. Этим Вистерионам лишний раз лучше на глаза не попадаться. В таком случае — иди.');
                beBtn('...', () => {
                    window.act2CountMet = true;
                    if (typeof act2CountMet !== 'undefined') act2CountMet = true;
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            } else if (step === 30) {
                // Помолчал — лор не раскрыт.
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— (Долго молчит, глядя в окно.) Нет... забудьте, что я сказал. Не грузите старика вопросами, на которые сам не нашёл ответа двадцать лет.');
                beBtn('...', () => window.showLordCabinetStep(31));
            } else if (step === 31) {
                // Нейтральные/плохие отношения: Штейзер не входит — граф просит выйти.
                beSay(cntIcon, '', cntColor, 'Граф Генрих Ирисмунд', '— ...Мне нужно побыть одному, друг. Выходите, пожалуйста. И... береги Алисию. Она у нас осталась одна против всех.');
                beBtn('Выйти', () => {
                    window.act2CountMet = true;
                    if (typeof act2CountMet !== 'undefined') act2CountMet = true;
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            }
        } catch (e) { console.error('showLordCabinetStep:', e); }
    };

    // ==========================================================================
    // === 9. ЗАМОК ИЗНУРИ: ЧЕТЫРЕ ЯРУСА (канон 05.10). Сверху вниз: заготовки
    // церкви (наверху живёт Галдик — посетить нельзя), покои семьи Вистерион
    // (Елена, Фортас, Нокс), гостевые покои (Кастория и Густав Ральс; комната
    // архитектора), спальня рабочих (койка каменщика). Архитектор «начинает»
    // с гостевых покоев, каменщик — со спальни (castleMaybeFirstTierIntro:
    // первое прибытие из story_time.js или конец представления десятника).
    // Реплики жильцов — ЗАГЛУШКИ под канон пользователя (как десятник Горм);
    // иконки elena_visterion / fortas_visterion / nox_visterion / castoria_rals /
    // gustav_rals / castle_guard / castle_worker — лист ожидания, фолбэк — эмодзи.
    // ==========================================================================

    function castleCityAwake() {
        return (typeof window.ch3IsCityAwake === 'function') ? window.ch3IsCityAwake() : true;
    }

    // === ХАБЫ ЯРУСОВ (06.10, правка пользователя: ярусы замка — изолированные
    // карточные хабы, как дом Алисии/хижина сектантов, а НЕ диалоговые меню). ===
    window.castleTierHubActive = null; // 'dorm' | 'vist' | 'guest' | 'lina' (не сериализуется)
    window.openTierHub = function (tier) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.closeDialogueView(true);
            window.castleTierHubActive = tier;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'none';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = 'none';
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
        } catch (e) { console.error('openTierHub:', e); }
    };
    window.closeTierHub = function () {
        try {
            window.castleTierHubActive = null;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'flex';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = '';
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
        } catch (e) { console.error('closeTierHub:', e); }
    };
    // Ночной гвард для карточек жильцов (щелчок из хаба).
    window.tierGuard = function (who) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (typeof window.ch3IsCityAwake === 'function' && !window.ch3IsCityAwake()) {
                if (typeof showLootAlert === 'function') {
                    const msgs = {
                        vist: '<b>Покои заперты</b><br><small>Семья Вистерион отдыхает до утра.</small>',
                        guest: '<b>Гостевые покои тихи</b><br><small>Ральсы отошли к себе — до утра.</small>',
                        read: '<b>Кастория уже спит.</b><br><small>Сказку она послушает завтра.</small>',
                        shimmer: '<b>Кастория уже спит.</b><br><small>Разговоры о странностях — не ночью.</small>'
                    };
                    showLootAlert(msgs[who] || 'Ночь. Всем спать.');
                }
                return;
            }
            const map = {
                elena: window.startVistElena, fortas: window.startVistFortas, nox: window.startVistNox,
                castoria: window.startGuestCastoria, gustav: window.startGuestGustav,
                shimmer: window.startCastoriaShimmer, read: window.startCastoriaStory
            };
            if (map[who]) map[who]();
        } catch (e) { console.error('tierGuard:', e); }
    };
    function castleFlag(name) {
        window[name] = true;
        beSave();
    }

    // Сколько кусочков правды собрано (7 всего, канон 05.10).
    window.castleTruthCount = function () {
        let n = window.castleTruthBits || 0, c = 0;
        for (let i = 0; i < 7; i++) { if (n & (1 << i)) c++; }
        return c;
    };

    // Подозрение +1 (канон 05.10): 3 из 3 — изгнание со стройки, акт 3
    // запускается с изменённой кат-сценой, правда о Галдике недостижима.
    window.castleGainSuspicion = function () {
        try {
            // Пока Лина не пришла в замок (4 осколка, правка 18.10) — изгнание
            // по подозрению ещё грозит; после её прихода — нет.
            if (window.castleLinaArrived) {
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Слежка ослабла</b><br><small>С прибытием Лины за вами никто уже так строго не следит — подозрение рассеялось, вас не выгонят.</small>`);
                }
                return;
            }
            window.castleSuspicion = (window.castleSuspicion || 0) + 1;
            if (typeof castleSuspicion !== 'undefined') castleSuspicion = window.castleSuspicion;
                beSave();
                if (typeof updateMainCards === 'function') updateMainCards();
                if (window.castleSuspicion >= 3) {
                    // Третье подозрение = изгнание: сцена по ветке (Горм/Елена)
                    // и две катсцены Галдика (канон 08.10).
                    window.castleExpel('suspicion');
                } else if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Подозрение: ${window.castleSuspicion} из 3</b><br><small>На вас стали смотреть косо. Ещё — и вас выдворят со стройки.</small>`);
            }
        } catch (e) { console.error('castleGainSuspicion:', e); }
    };

    // === ИЗГНАНИЕ (канон 08.10): четыре причины — дедлайн (день 16 при <4
    // осколках: каменщику Мессир Блэксвит, архитектору Фортас) и три
    // подозрения (каменщику Горм, архитектору Елена). После диалога — две
    // катсцены Галдика. Замок становится недоступен (ui_cards по castleExpelled). ===

    window.castleDeadlineExpelCheck = function () {
        try {
            if (!window.castleRiddleDeadline) return;
            if (window.castleExpelled) return;
            if (typeof window.castleArcDay !== 'function' || window.castleArcDay() < 16) return;
            if ((typeof window.castleTruthCount === 'function' ? window.castleTruthCount() : 0) >= 4) return;
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.castleExpel('deadline');
        } catch (e) { console.error('castleDeadlineExpelCheck:', e); }
    };

    window.castleExpel = function (cause) {
        try {
            if (window.castleExpelled) return;
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            window.castleExpelled = true;
            if (typeof castleExpelled !== 'undefined') castleExpelled = true;
            window.castleRiddlesFailed = true;
            if (typeof castleRiddlesFailed !== 'undefined') castleRiddlesFailed = true;
            window.linaCallPending = true;
            if (typeof linaCallPending !== 'undefined') linaCallPending = true;
            window.castleExpelCause = cause || '';
            if (typeof castleExpelCause !== 'undefined') castleExpelCause = window.castleExpelCause;
            // БАГ (аудит 22.10): эти флаги ставились только в конце катсцены
            // (showAct3FailedCurtain), а castleExpelled сохранялся здесь, до
            // диалога. F5 в диалоге/катсцене оставлял игрока с мёртвой
            // карточкой «Изгнан со стройки» и без акта 3. Ветка изгнания
            // должна существовать в сейве с этого момента.
            window.act2FinaleDone = true;
            if (typeof act2FinaleDone !== 'undefined') act2FinaleDone = true;
            window.act3FailedEntry = true;
            if (typeof act3FailedEntry !== 'undefined') act3FailedEntry = true;
            window.act3FailedStage = 'start';
            if (typeof act3FailedStage !== 'undefined') act3FailedStage = 'start';
            window.irismondDistrict = 'rich';
            if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'rich';
            beSave();
            beBg("rgba(0, 0, 0, 0.95)");
            beClear();
            const toCutscene = () => window.startGaldikExpulsionCutscene();
            const arch = !!window.act2ArchitectAgreed;
            if (!arch && cause === 'deadline') {
                beNarr('Во двор замка входит Мессир Блэксвит — со свёрнутым пергаментом и без привычной дремоты в глазах.');
                beBtn('...', () => {
                    beClear();
                    beSay('icons/blacksuit.png', '', '#d4954a', 'Мессир Блэксвит', '— Контракт окончен, работник. Пятнадцать дней — срок, который контора даёт на любое дело. Срок вышел, а работа так и не сделана — только пыль поднимал по лесам. Оставаться тебе здесь больше нечем: покидай замок.');
                    beBtn('Покинуть замок', toCutscene);
                });
            } else if (!arch) {
                beSay('icons/foreman.png', '', '#d4954a', 'Десятник Горм', '— Извини, но нам не нужен работник, который разговаривает с кем не надо и суёт свой нос куда не просят. Для твоей же безопасности я вынужден отстранить тебя от работы.');
                beBtn('Собрать вещи', toCutscene);
            } else if (cause === 'deadline') {
                beSay('icons/fortas_visterion.png', '', '#a89060', 'Фортас Вистерион', '— Знаете, вы у нас тут довольно долго гостите, но нужно и честь знать. Срок контракта вышел, а толку от работы не видно — прошу вас откланяться.');
                beBtn('Откланяться', toCutscene);
            } else {
                beNarr('(Елена не оборачивается от окна.) — Похоже, вам здесь не место. Мне неведомо, ради чего вы сюда пришли, но прошу вас — уходите. Это наш замок, и не позволим чужакам делать в нём что им думается.');
                beBtn('Уйти', toCutscene);
            }
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('castleExpel:', e); }
    };

    window.startGaldikExpulsionCutscene = function () {
        try {
            const d = document.getElementById('dialogue-screen');
            if (d) { d.classList.remove('crystal-call'); d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.background = '#000'; storyContainer.style.display = 'flex'; storyContainer.style.opacity = '1'; }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.currentIndex = 0;
            window.activeCutscene = 'galdik_expulsion';
            window.showGaldikExpulsionSlide();
        } catch (e) { console.error('startGaldikExpulsionCutscene:', e); }
    };

    window.showGaldikExpulsionSlide = function () {
        try {
            const data = (window.galdikExpulsionData || [])[window.currentIndex];
            if (!data) {
                const storyContainer = document.getElementById('story-container');
                if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; }
                window.activeCutscene = null;
                window.act2FinaleDone = true;
                if (typeof act2FinaleDone !== 'undefined') act2FinaleDone = true;
                // === АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО (12.10): изгнан получает занавес
                // «КОНЕЦ ВТОРОГО АКТА» и свой акт 3 (разведка Лины → закрытый
                // город → леса собора → бой с парой Галдик+Мармас). Автозвонок
                // linaCrystalCall здесь НЕ ставим — Лина позвонит из ветки
                // (act3FailedIntel гасит linaCallPending). Fallback на старое
                // поведение, если файл не загрузился.
                if (typeof window.showAct3FailedCurtain === 'function') {
                    if (typeof saveGame === 'function') saveGame();
                    window.showAct3FailedCurtain();
                    return;
                }
                const hub = document.getElementById('game-hub');
                if (hub) { hub.style.display = 'flex'; hub.style.opacity = '1'; }
                if (typeof saveGame === 'function') saveGame();
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof showLootAlert === 'function') {
                    showLootAlert('<b>Замок закрыт для вас</b><br><small>Контракт расторгнут — Вистерионы больше не ваши клиенты, а верхнее крыло осталось с Галдиком. Замок недоступен.</small>');
                }
                if (window.linaCallPending && !window.linaTrained && typeof window.linaCrystalCall === 'function') {
                    setTimeout(() => window.linaCrystalCall(), 2600);
                }
                return;
            }
            window.renderStorySlide(data);
        } catch (e) { console.error('showGaldikExpulsionSlide:', e); }
    };

    // Первое «заселение»: архитектора встречают гостевые покои (его ярус —
    // даже если раньше он приходил каменщиком), каменщика — спальня рабочих.
    window.castleMaybeFirstTierIntro = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            // Таймер тайны замка (канон 05.10, сокращён до 12 — 06.10): дней на
            // разгадку с момента заселения; дедлайн — день календаря (как ballDay),
            // стартует один раз. Внутриигровое объяснение: копия Нокса хрупкая
            // (горячий чай!) — Вистерионы торопятся с вызовом.
            if (!window.castleRiddleDeadline
                && ((window.act2MasonEnrolled && window.castleForemanMet)
                    || (window.act2ArchitectAgreed && window.archExamDone))) {
                window.castleRiddleDeadline = (window.ch3DayCount || 1) + 12;
                if (typeof castleRiddleDeadline !== 'undefined') castleRiddleDeadline = window.castleRiddleDeadline;
                beSave();
            }
            if (window.act2ArchitectAgreed && window.archExamDone && !window.castleGuestIntroDone) {
                setTimeout(function () {
                    if (typeof window.startGuestChambers === 'function') window.startGuestChambers();
                }, 500);
                return;
            }
            if (window.castleTierIntroduced) return;
            if (!(window.act2MasonEnrolled && window.castleForemanMet)) return;
            window.castleTierIntroduced = true;
            if (typeof castleTierIntroduced !== 'undefined') castleTierIntroduced = true;
            beSave();
            setTimeout(function () {
                if (typeof window.startWorkersDorm === 'function') window.startWorkersDorm();
            }, 500);
        } catch (e) { console.error('castleMaybeFirstTierIntro:', e); }
    };

    // --- Верхний ярус: заготовки церкви (заперто; наверху живёт Галдик) ---

    window.startCastleChurchTier = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (window.castleTruthCount && window.castleTruthCount() >= 4 && !window.act2FinaleDone) {
                // Правка 18.10: Лина приходит сразу после сбора 4 осколков —
                // раньше финала, иначе игрок выходит к свету Галдика без
                // сопротивления и сливает бой. Срабатывает, если раньше не
                // успела (работы/открытие яруса).
                if (window.castleRiddleDeadline && !window.castleLinaArrived && !window.linaTrained) {
                    window.castleLinaArrival();
                    return;
                }
                // БАГ 5: осколков хватает — но финал не цепляет силой. Выбор:
                // подняться к тайне замка или отойти и ещё порасследовать.
                if (!beBegin()) return;
                beBg(beCastleBg('church'));
                beClear();
                beNarr('Я стою у пролёта к заготовкам церкви. Осколков уже достаточно — дальше путь к тайне замка. Пока можно подняться... или отойти и ещё порасследовать замок.');
                beBtn('Подняться к тайне', () => window.startAct2Finale(), '#a8d4ff');
                beBtn('Отойти и порасследовать', () => beClose());
                return;
            }
            if (!beBegin()) return;
            beBg(beCastleBg('church'));
            beClear();
            let idxC = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 1;
            if (idxC >= 2) {
                beNarr('У пролёта к заготовкам церкви вечерний засов: лестницы сняты до утра. Часовой небрежно кивает: «Днём объект ваш, зодчий. Ночью замок живёт по уставу». Спуститься во двор можно.');
                beBtn('Вернуться', () => beClose());
                return;
            }
            if (window.act2ArchitectAgreed && window.archExamDone) {
                beNarr('Стражник у пролёта вытягивается: «Зодчий. Госпожа предупредила — проходите. Только у его дверей не задерживайтесь». Я поднимаюсь: недостроенные арки держат небо, и леса здесь мои — теперь каждая доска подписана моей рукой. Наверху, за дверями, живёт ОН.');
                window.showArchChurchMenu();
                return;
            }
            beNarr('Ступени ведут наверх, к заготовкам церкви. Недостроенные арки уже держат небо, и между ними гуляет ветер. У пролёта стоят двое — и это не рабочие, судя по тому, как они держат спины.');
            beBtn('Подняться', () => window.showCastleChurchStep(2));
            beBtn('Вернуться', () => beClose());
        } catch (e) { console.error('startCastleChurchTier:', e); }
    };

    window.startAct2Finale = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            // БАГ 9: разгадка (≥4 осколка) фиксирует ветку разгадки ЗДЕСЬ — до
            // гейта ниже. Иначе act3RiddleEntry никогда не ставился в ручном
            // прохождении (только в дев-прыжках), Мармас не перехватывал до
            // потайной комнаты, а после занавеса ветка свалки не открывалась.
            if (window.castleTruthCount && window.castleTruthCount() >= 4) {
                window.act3RiddleEntry = true;
                if (typeof act3RiddleEntry !== 'undefined') act3RiddleEntry = true;
            }
            // КАНОН 11.10 (ветка разгадки): разгадавший тайну замка (≥4 осколка,
            // прошёл финал акта 2) на пути к аномалии перехватывает Мармас у
            // порога потайной комнаты церкви. Бой отыгрывается до конца, после
            // чего Мармас уходит (не умирает) — дальше акт 3 со свалки.
            // F5 после победы над Мармасом: churchDone уже в сейве, а сцена
            // прощания не успела снять ctx. Чистим его, чтобы бой не считался
            // «церковным» при повторном входе.
            if (window.act3MarmasChurchDone && window.act3MarmasChurchCtx) {
                window.act3MarmasChurchCtx = false;
                if (typeof act3MarmasChurchCtx !== 'undefined') act3MarmasChurchCtx = false;
            }
            if (window.act3RiddleEntry && !window.act3MarmasChurchDone && typeof window.startAct3ChurchMarmas === 'function') {
                window.startAct3ChurchMarmas();
                return;
            }
            if (!beBegin()) return;
            beBg("rgba(4, 4, 10, 0.97)");
            beClear();
            beNarr('Пролёт к заготовкам церкви уходит наверх — и вдруг не туда. Арки смыкаются над головой в свод, которого не было вчера, лестницы исчезают за спиной. Церковь изменилась: меня перенесло в другое пространство.');
            beBtn('...', () => window.showAct2FinaleStep(2));
        } catch (e) { console.error('startAct2Finale:', e); }
    };

    window.showAct2FinaleStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Ты так хотел узнать правду? Пусть он эту правду увидит.');
                beBtn('...', () => window.showAct2FinaleStep(3));
            } else if (step === 3) {
                beBg("rgba(0, 0, 0, 0.99)");
                beNarr('Тьма отпускает меня — я очнулся стоя, но стены полупрозрачны, а голоса гулки, как под водой. Восемь лет назад. Храм. Я в чужой памяти и смотрю со стороны.');
                beBtn('...', () => window.showAct2FinaleStep(4));
            } else if (step === 4) {
                beHero('— Я никогда не сражался с Галдиком в храме. Да и руку на ребёнка я бы никогда не поднял.');
                beBtn('...', () => window.showAct2FinaleStep(5));
            } else if (step === 5) {
                beNarr('У входа в храм стоит мальчик. Он оборачивается — и не отводит взгляд.');
                beBtn('...', () => window.showAct2FinaleStep(6));
            } else if (step === 6) {
                beHero('— Держись, мальчик. Впереди трудное испытание — но ты его выдержишь.', 'concern');
                beBtn('...', () => window.showAct2FinaleStep(7));
            } else if (step === 7) {
                beSay('icons/galdik_child.jpg', '', '#ffd700', 'Мальчик Галдик', '— Испытание?.. Я знаю. Меня сейчас зовут за двери храма — сказали: если я слаб, меня не возьмут.');
                beBtn('...', () => window.showAct2FinaleStep(8));
            } else if (step === 8) {
                beBg("rgba(0, 0, 0, 0.99)");
                beNarr('Свет гаснет — и, когда он возвращается, мальчик отступает на шаг, поражённый шоком:');
                beBtn('...', () => window.showAct2FinaleStep(9));
            } else if (step === 9) {
                beSay('icons/galdik_child_crushed.jpg', '', '#ffd700', 'Мальчик Галдик', '— Хитрая тёмная тварь!.. Ты принял его облик, чтобы я поверил!..');
                beBtn('...', () => window.showAct2FinaleStep(10));
            } else if (step === 10) {
                beNarr('Передо мной мальчик. Он видит перед собой чужой облик Избавителя Румиса — и заливается слезами, крича на того, кто в нём стоит:');
                beBtn('...', () => window.showAct2FinaleStep(11));
            } else if (step === 11) {
                beSay('icons/galdik_child_resolute.jpg', '', '#ffd700', 'Мальчик Галдик', '— Ты тварь, принявшая облик героя Королевства, Избавителя Румиса! Тогда я тебя обязательно одолею!');
                beBtn('Начать бой', () => {
                    beClose();
                    window.introThenBattle('galdik_child','enemy','icons/galdik_child_resolute.jpg');
                });
            }
        } catch (e) { console.error('showAct2FinaleStep:', e); }
    };

    // Эвглен на своём объекте: холод свода (эхо ⑥) и порог — ДНЁМ (⑦,
    // после дрожи над церковью).
    window.showArchChurchMenu = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('church'));
            beClear();
            let idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 1;
            let arcDay = (typeof castleArcDay === 'function') ? castleArcDay() : 1;
            let bits = window.castleTruthBits || 0;
            if (idx === 3) {
                beNarr('Ночью заготовки церкви пусты и темны: работы остановлены, его дверь заперта изнутри. Из-под недостроенного свода тянет холодом — подниматься выше без надобности я не рискую.');
                beBtn('Спуститься во двор', () => beClose());
                return;
            }
            beNarr('Заготовки церкви — мой объект: леса, клети, недостроенный портал. Внутри пусто и чисто, дневной свет падает сквозь арки. Только наверху, из-под недостроенного свода, тянет холодом — не сквозняком. ХОЛОДОМ.');
            if (arcDay >= 8 && (bits & 32) && !(bits & 64)) {
                beBtn('Замерить притолоку портала', () => window.startArchThreshold());
            }
            beBtn('Спуститься во двор', () => beClose());
        } catch (e) { console.error('showArchChurchMenu:', e); }
    };

    window.showCastleChurchStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/castle_guard.png', '', '#8fa3c8', 'Стражник', '— Куда? Наверх — только для своих. Работай внизу, работник, и вопросов не задавай.');
                beBtn('...', () => window.showCastleChurchStep(3));
            } else if (step === 3) {
                beHero('(Про себя: сверху, из недостроенного собора, тянет холодом — и чем-то ещё. Будто оттуда, сверху вниз, на всю стройку смотрят. Брат Галдик.)');
                beBtn('Отойти', () => beClose());
            }
        } catch (e) { console.error('showCastleChurchStep:', e); }
    };

    // --- Покои семьи Вистерион: Елена, Фортас, Нокс ---

    window.startVisterionChambers = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            let idxV = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 1;
            if (idxV >= 2) {
                if (!beBegin()) return;
                beBg(beCastleBg('vist'));
                beClear();
                beNarr('Двери покоев Вистерион заперты на ночь: вечером дом молится и ужинает без гостей. Слуга у сени вежливо откланивается: к зодчему дневной час назначен с утра.');
                beBtn('Вернуться', () => beClose());
                return;
            }
            if (!window.castleVistIntroDone) {
                if (!beBegin()) return;
                beBg(beCastleBg('vist'));
                beClear();
                beNarr('Покои семьи Вистерион. Недостроенная роскошь: свежая штукатурка соседствует с гобеленами, в нишах горят свечи Гвендине. Навстречу поднимается женщина в строгом платье — спина прямая, взгляд взвешивающий.');
                beBtn('Подойти', () => window.showVistIntroStep(2));
                return;
            }
            window.openTierHub('vist');
        } catch (e) { console.error('startVisterionChambers:', e); }
    };

    window.showVistIntroStep = function (step) {
        try {
            beClear();
            const elIcon = 'icons/elena_visterion.png';
            const elColor = '#d8b4fe';
            let viArch = window.act2ArchitectAgreed && window.archExamDone;
            if (step === 2) {
                beSay(elIcon, '', elColor, 'Елена Вистерион', viArch
                    ? '— Зодчий. (Оглядывает вас с головы до ног — медленнее, чем осматривают товар, и быстрее, чем пропускают в дом.) Барон и Люциан за вас ручались. Я — Елена Вистерион. Дом ваш недостроен — а дом наш недостроен вдвойне. Проходите.'
                    : '— Так это ты. Тот самый работник. (Оглядывает вас с головы до ног, как осматривают товар.) Я — Елена Вистерион. Тётя той самой Алисии, о которой шепчется весь город. Работай и не поднимай глаз выше первого яруса.');
                beBtn('...', () => window.showVistIntroStep(3));
            } else if (step === 3) {
                beHero(viArch
                    ? '— Служу дому Вистерион. Стройка — внизу, храм — наверху.'
                    : '— Служу роду Вистерион. Я работаю внизу, у основания.');
                beBtn('...', () => window.showVistIntroStep(4));
            } else if (step === 4) {
                beSay(elIcon, '', elColor, 'Елена Вистерион', viArch
                    ? '— Отец принимает немногих, брат Фортас — ещё меньших. Зодчему дано больше, чем работнику, — и спрос с вас будет больше. В этом доме молчат громче, чем говорят. (Возвращается к свече.) Храм — молитва в камне. Идите.'
                    : '— Служи молча. Отец принимает немногих, брат Фортас — ещё меньших. В этом доме молчат громче, чем говорят. (Возвращается к свече.) Стройка — молитва в камне. Иди.');
                beBtn('Выйти из покоев', () => {
                    castleFlag('castleVistIntroDone');
                    beClose();
                });
            }
        } catch (e) { console.error('showVistIntroStep:', e); }
    };

    window.showVistChambersStep = function (step) {
        try {
            beClear();
            if (step === 'menu') {
                if (!castleCityAwake()) {
                    beNarr('Покои заперты изнутри. За дверями — ровная тишина: семья Вистерион отдыхает до утра.');
                    beBtn('Выйти', () => beClose());
                    return;
                }
                beNarr('Покои Вистерионов: свечи в нишах, чертежи на столах, над недостроенным камином — гобелен с Гвендиной.');
                beBtn('Елена', () => window.startVistElena());
                beBtn('Фортас', () => window.startVistFortas());
                beBtn('Нокс Вистерион', () => window.startVistNox());
                beBtn('Выйти', () => beClose());
            }
        } catch (e) { console.error('showVistChambersStep:', e); }
    };

    window.startVistElena = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('vist'));
            beClear();
            if (!window.castleElenaMet) {
                let elArch = window.act2ArchitectAgreed && window.archExamDone;
                beSay('icons/elena_visterion.png', '', '#d8b4fe', 'Елена Вистерион', elArch
                    ? '— Эвглен. Барон Штейзер не дарит своих рекомендаций — значит, вы кому-то нужны. Я — Елена Вистерион, тётя той самой Алисии, о которой шепчется весь город. Алисия сюда не приходит — и правильно делает. Стройте. И помните: в этом доме молчат громче, чем говорят.'
                    : '— Так это ты. Тот самый работник. (Оглядывает вас с головы до ног, как осматривают товар.) Я — Елена Вистерион. Тётя той самой Алисии, о которой шепчется весь город. Работай и не поднимай глаз выше первого яруса.');
                beBtn('Вернуться', () => { castleFlag('castleElenaMet'); beClose(); });
            } else {
                beSay('icons/elena_visterion_akimbo.png', '', '#d8b4fe', 'Елена Вистерион', '— Не пустословь. Камень не ждёт.');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('startVistElena:', e); }
    };

    window.startVistFortas = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('vist'));
            beClear();
            if (!window.castleFortasMet) {
                let ftArch = window.act2ArchitectAgreed && window.archExamDone;
                beSay('icons/fortas_visterion.png', '', '#a89060', 'Фортас Вистерион', ftArch
                    ? '— Зодчий. (Стискивает вашу руку, как проверяют бревно на гниль.) Крепкая. Рука не каменщика — но пусть. Стройка — дело святое: дом для Гвендины. Не подведите, зодчий: барон за людей не ручается, а я — тем более.'
                    : '— Рабочая косточка? Хм. (Стискивает ваше запястье, как проверяют бревно на гниль.) Крепкая. Стройка — дело святое: дом для Гвендины. Не подведи, работник: Горм за людей не ручается.');
                beBtn('Вернуться', () => { castleFlag('castleFortasMet'); beClose(); });
            } else {
                beSay('icons/fortas_visterion.png', '', '#a89060', 'Фортас Вистерион', '— Работайте. Не заговаривайте зубы.');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('startVistFortas:', e); }
    };

    window.startVistNox = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('vist'));
            beClear();
            if (!window.castleNoxMet) {
                beSay('icons/nox_visterion.png', '', '#9c8f7a', 'Нокс Вистерион', '— ...Здравствуй, гость. (Он сидит у окна, спиной к свету; пауза перед словами выходит чуть длиннее, чем нужно.) Замок будет достроен. Это... главное. Трудись — и не думай лишнего.');
                beBtn('...', () => window.showVistNoxStep(2));
            } else {
                beSay('icons/nox_visterion.png', '', '#9c8f7a', 'Нокс Вистерион', '— Трудись, гость. Гвендина видит каждый камень.');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('startVistNox:', e); }
    };

    window.showVistNoxStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beHero('(Про себя: голос ровный, глаза спокойные. И всё же — будто слова за него подбирает кто-то другой, с запаздыванием на полвздоха.)');
                beBtn('Вернуться', () => { castleFlag('castleNoxMet'); beClose(); });
            }
        } catch (e) { console.error('showVistNoxStep:', e); }
    };

    // --- Гостевые покои: Кастория, Густав Ральс; комната архитектора ---

    window.startGuestChambers = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!window.castleGuestIntroDone) {
                if (!beBegin()) return;
                beBg(beCastleBg('guest'));
                beClear();
                beNarr('Гостевые покои. Чище, чем внизу, но и здесь пахнет свежей штукатуркой. Из-за одной двери доносится недовольный голос, из-за другой — чей-то тихий смех.');
                beBtn('Осмотреться', () => window.showGuestIntroStep(2));
                return;
            }
            window.openTierHub('guest');
        } catch (e) { console.error('startGuestChambers:', e); }
    };

    window.showGuestIntroStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                if (window.act2ArchitectAgreed) {
                    beNarr('Мне указали комнату в конце коридора: стол под чертежи и кровать с чистым бельём — официальному гостю замка положено. Соседи по коридору — Кастория и Густав Ральс.');
                } else {
                    beNarr('Комнат мне здесь не положено — моя койка внизу, в спальне рабочих. Зато теперь я знаю, кто живёт за этими дверями: Кастория и Густав Ральс.');
                }
                beBtn('...', () => {
                    castleFlag('castleGuestIntroDone');
                    beClose();
                });
            }
        } catch (e) { console.error('showGuestIntroStep:', e); }
    };

    window.showGuestChambersStep = function (step) {
        try {
            beClear();
            if (step === 'menu') {
                if (!castleCityAwake()) {
                    if (window.act2ArchitectAgreed && window.archExamDone) {
                        // Эвглен живёт здесь: ночью коридор закрыт для визитов,
                        // но свои покои — открыты (сон и ночные осколки).
                        beNarr('Гостевые покои спят. Ральсы отошли к себе — до утра. Ваша комната — в конце коридора: под дверью неяркий огонёк.');
                        beBtn('Ваши покои', () => window.startArchitectRoom());
                        beBtn('Выйти', () => beClose());
                        return;
                    }
                    beNarr('Гостевые покои тихи. Ральсы отошли к себе — до утра.');
                    beBtn('Выйти', () => beClose());
                    return;
                }
                beNarr('Коридор гостевых покоев: свечи в скобах, свежая штукатурка, за дверями — соседи.');
                beBtn('Кастория', () => window.startGuestCastoria());
                beBtn('Густав Ральс', () => window.startGuestGustav());
                if (window.castleWindowShimmer && ((window.castleTruthBits || 0) & 4) && !((window.castleTruthBits || 0) & 32)) {
                    beBtn('Осторожно — «слышали ли вы странные звуки?»', () => window.startCastoriaShimmer(false));
                    beBtn('Спросить прямо — про церковь', () => window.startCastoriaShimmer(true));
                }
                if (window.castleCastoriaKeyGiven) beBtn('Комната Густава', () => window.startGustavRoom());
                if (window.castleDiaryRead && !window.castleFairyTaleDone) beBtn('Почитать Кастории', () => window.startCastoriaStory());
                if (window.act2ArchitectAgreed) beBtn('Ваши покои', () => window.startArchitectRoom());
                beBtn('Выйти', () => beClose());
            }
        } catch (e) { console.error('showGuestChambersStep:', e); }
    };

    window.startGuestCastoria = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            if (!window.castleCastoriaMet) {
                beSay('icons/casstoria.jpg', '', '#ffd9a0', 'Кастория Ральс', '— О! Вы новый зодчий? (Останавливается, заглядывает прямо в глаза.) Я Кастория! Тсс... не бойтесь папы. Он сегодня уже трижды кричал на каменщиков — но он на всех кричит, это не значит, что вы плохой. Правда, что вы будете церковь строить? Правда-правда?');
                beBtn('Вернуться', () => { castleFlag('castleCastoriaMet'); beClose(); });
            } else {
                beSay('icons/casstoria.jpg', '', '#ffd9a0', 'Кастория Ральс', '— Тсс... Не говорите папе, а? Он запер у себя все книжки со сказками. Говорит — «барская блажь». А там СКАЗКИ были! Синяя, с золотым обрезом... (Вздыхает, потом снова понижает голос.) Если у папы увидите — принесите? Только тихо-тихо.');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('startGuestCastoria:', e); }
    };

    window.startGuestGustav = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            if (!window.castleGustavMet) {
                let guArch = window.act2ArchitectAgreed && window.archExamDone;
                beSay('icons/gustav_rals.png', '', '#c0a030', 'Густав Ральс', guArch
                    ? '— Хм. Зодчий. (Не отрываясь от бумаг.) Штейзер не дарит рекомендаций — значит, вы кому-то нужны. Мне недосуг. Не трогайте мои вещи и не шумите под окнами... (Вдруг мягче.) И если увидите девочку с подоконника — скажите, что цукаты кончаются. Кастории, то есть. Она поймёт.'
                    : '— Хм. Работник. (Не отрываясь от бумаг.) Я делец с Юга: заключаю торговый договор с Вистерионами, мне недосуг. Не трогайте мои вещи и не шумите под окнами... (Вдруг мягче.) И если увидите девочку с подоконника — скажите, что цукаты кончаются. Кастории, то есть. Она поймёт.');
                beBtn('Вернуться', () => { castleFlag('castleGustavMet'); beClose(); });
            } else {
                beSay('icons/gustav_rals.png', '', '#c0a030', 'Густав Ральс', (window.act2ArchitectAgreed && window.archExamDone)
                    ? '— Договор сам себя не подпишет, зодчий. Работайте.'
                    : '— Договор сам себя не подпишет, работник. Работайте.');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('startGuestGustav:', e); }
    };

    // === ПРЕБЫВАНИЕ ЭВГЛЕНА (07.10): покои — хаб жизни зодчего. Зеркало
    // каменщика: тот добирается до правды НОЧЬЮ и тайком, Эвглен — ДНЁМ и
    // легитимно; риск не «подкрадись», а «я на виду». Осколки ⑤⑥④ — те же
    // эхо, добытые из собственной комнаты; ① — от Горма по работе; ② — визит
    // к Елене с планом; ⑦ — порог церкви ДНЁМ. ===

    window.startArchitectRoom = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!window.__archRoomSeen) {
                window.__archRoomSeen = true;
                if (!beBegin()) return;
                beBg(beCastleBg('guest'));
                beClear();
                beNarr('Моя комната: стол, стопка чертежей Люциана с пометками «несущая?? — проверить» и кровать с чистым бельём. Из окна — леса, а выше, в небо, — недостроенные арки церкви.');
                beBtn('Обустроиться', () => window.archRoomMenu());
                return;
            }
            window.archRoomMenu();
        } catch (e) { console.error('startArchitectRoom:', e); }
    };

    window.archRoomMenu = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            let idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 1;
            let arcDay = (typeof castleArcDay === 'function') ? castleArcDay() : 1;
            let bits = window.castleTruthBits || 0;
            if ((bits & 127) === 127 && window.playerInventory && Array.isArray(window.playerInventory.equip) && !window.playerInventory.equip.includes('ring_memory')) {
                window.playerInventory.equip.push('ring_memory');
                if (typeof showLootAlert === 'function') showLootAlert(`<b>Память замка собрана</b><br><br><b>Кольцо Чужой Памяти</b> — семь кусков правды сложились в одно целое. Добавлено в инвентарь.`);
                if (typeof saveGame === 'function') saveGame();
            }
            if (idx === 0) {
                beNarr('Утро в гостевом крыле. Чертежи ждут, внизу гудят леса — зодчий нужен на работах.');
                beBtn('Вниз — обмер и план дня', () => window.startArchitectWorkDay());
            } else if (idx === 3) {
                beNarr('Ночь. Замок затихает — только леса поскрипывают под окном, и наверху, у церкви, стоит холод.');
                if (!window.castleLinaArrived && arcDay >= 5 && !((bits || 0) & 16) &&
                    (window.castleSpiritStage || 0) < 2 &&
                    arcDay >= (window.castleSpiritCooldown || 0)) {
                    let sStage = window.castleSpiritStage || 0;
                    beBtn(sStage === 0 ? 'Не спится — в комнате снова холод' : 'Не спится — холод зовёт', () => window.startCastleSpiritNight());
                }
                if (arcDay >= 6 && !window.castleWindowShimmer && !(bits & 32)) beBtn('Вгляделся в окно', () => window.startCastleWindowNight());
                if (arcDay >= 2 && !window.castleWorkerThingsSearched && !(bits & 8)) beBtn('Спуститься к вещам пропавшего работника', () => window.startCastleWorkerThings());
                if (arcDay >= 7 && window.castleWorkerThingsSearched && !(bits & 8)) beBtn('Недостроенное крыло (крюк работника)', () => window.startCastleInfiltration());
                beBtn('Уснуть до утра', () => window.archSleepNight());
            } else {
                beNarr(idx === 1
                    ? 'День. Из окна — грохот лесов и мерный стук кирок: без зодчего всё же не обошлось.'
                    : 'Вечер. Леса смолкают, работники расходятся по койкам. Ваша комната пахнет бумагой и свежим раствором.');
                beBtn('Чертежи Люциана', () => window.archBlueprints());
            }
            beBtn('Спуститься в коридор', () => beClose());
        } catch (e) { console.error('archRoomMenu:', e); }
    };

    window.archSleepNight = function () {
        try {
            if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(1, { silent: true });
            if (window.castleExpelled) return;
            beSave();
            if (typeof updateMainCards === 'function') updateMainCards();
            if (!window.castleArchFirstMorningDone) {
                // Флаг ставится в конце сцены: F5 посреди неё не теряет её.
                if (typeof window.setSceneCheckpoint === 'function') window.setSceneCheckpoint('arch_first_morning');
                window.startArchFirstMorning();
                return;
            }
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Утро нового дня</b><br><small>День ${(window.ch3DayCount || 1)}. Чертежи сами себя не начертят.</small>`);
            }
            beClose();
        } catch (e) { console.error('archSleepNight:', e); }
    };

    // Первое утро Эвглена: соседка Кастория (зеркало «Кастории с водой» у
    // каменщика — тут она приходит сама, в соседнее крыло).
    window.startArchFirstMorning = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
                            beSay('icons/casstoria.jpg', '', '#ffd9a0', 'Кастория Ральс', '— Стук-стук! Это я. Соседка. (Заглядывает, держа кружку как щит.) Вы правда Эвглен? Гильдия зодчих?! Папа говорит, вам нельзя верить. Он ВСЕМ говорит, что нельзя верить. А я решила проверить сама: вы завтракать любите? Просто... у вас первое утро, а в этом доме по утрам всегда кто-то не проснулся. Так что я пришла.');
            beBtn('...', () => window.showArchFirstMorningStep(2));
        } catch (e) { console.error('startArchFirstMorning:', e); }
    };

    window.showArchFirstMorningStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beHero('— Проверяйте, госпожа Ральс. Кажется, вы первая в этом замке, кто не смотрит на меня как на чертёж.');
                beBtn('...', () => window.showArchFirstMorningStep(3));
            } else if (step === 3) {
                beSay('icons/casstoria.jpg', '', '#ffd9a0', 'Кастория Ральс', '— Как на ЧТО?.. (Смеётся в кулак.) Ой, я вам скажу — из окна тут видно ВСЁ. Отец велит шторы держать закрытыми, а я не держу. Заходите в коридор, если что. И... не спрашивайте папу про церковь. Совсем.');
                beBtn('...', () => {
                    window.castleArchFirstMorningDone = true;
                    if (typeof castleArchFirstMorningDone !== 'undefined') castleArchFirstMorningDone = true;
                    if (typeof window.clearSceneCheckpoint === 'function') window.clearSceneCheckpoint();
                    beSave();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Соседка</b><br><small>Кастория Ральс — первая в замке, кто улыбнулся просто так. Гостевой коридор теперь ваш дом.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            }
        } catch (e) { console.error('showArchFirstMorningStep:', e); }
    };

    if (typeof window.registerSceneResume === 'function') {
        window.registerSceneResume('arch_first_morning', function () {
            if (window.castleArchFirstMorningDone) { window.clearSceneCheckpoint(); return; }
            if (typeof window.startArchFirstMorning === 'function') window.startArchFirstMorning();
        });
    }

    window.archBlueprints = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            beNarr('Чертежи Люциана: размашистый почерк, аккуратные своды — и вдруг чужая рука. Пометка на полях, другим пером, тёмными чернилами: «несущая?? — проверить». Знакомая дрожь в этой надписи, будто писал человек, который боялся. Под стопкой — огрызок угля: кто-то считал дни.');
            beBtn('Вернуться', () => window.archRoomMenu());
        } catch (e) { console.error('archBlueprints:', e); }
    };

    // Работа зодчего: утро = обмер и план (зеркало castleDoWorkDay каменщика).
    // Третий отработанный день = зонд Галдика (зеркало дня 4 каменщика).
    window.startArchitectWorkDay = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            let idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 0;
            if (idx !== 0) {
                if (typeof showLootAlert === 'function') {
                    showLootAlert(idx === 1
                        ? `<b>Обмер — с утра</b><br><small>К обеду Горм уже разогнал мастеров. Зодчий, опаздывающий на собственную стройку, — это скандал.</small>`
                        : `<b>Смена окончена</b><br><small>Работы остановлены до утра. Даже храмы ждут рассвета.</small>`);
                }
                return;
            }
            // 4 ОСКОЛКА (правка 18.10): в замок приходит Лина — весь день её.
            // Флаг castleLinaArrived ставится в конце сцены (не здесь) —
            // иначе перезагрузка посреди сцены теряла тренировки навсегда.
            if (window.castleRiddleDeadline && window.castleTruthCount && window.castleTruthCount() >= 4 &&
                !window.castleLinaArrived && !window.linaTrained) {
                window.castleLinaArrival();
                return;
            }
            if ((window.castleArchDaysWorked || 0) === 3 && !window.galdikProbeDone) {
                window.startGaldikProbe();
                return;
            }
            window.archWorkScene();
        } catch (e) { console.error('startArchitectWorkDay:', e); }
    };

    window.archWorkScene = function () {
        try {
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            let firstDay = !(window.castleArchDaysWorked || 0);
            if (firstDay) {
                beNarr('Первый обмер. Горм встречает меня у основания — и впервые не хмурится: «Зодчий. Десятник к вашим услугам, только не путайте меня в показаниях». Работники косятся и перешёптываются: „Очередная важная шишка. Нам-то что — главное, чтобы платили исправно“. К вечеру ясно: фундамент стоит крепко, стенам второго яруса нужны подпоры.');
            } else {
                beNarr('Обмер и план дня: леса, раствор, снова леса. Горм докладывает коротко и по делу — десятник нашёл, кому докладывать. К вечеру планы подросли ещё на один ярус.');
            }
            if (!window.archGormAsked && window.castleRiddleDeadline && window.castleArcDay && window.castleArcDay() >= 2) {
                beBtn('Расспросить Горма о пропавшем работнике', () => window.startGormMissingTalk());
            }
            beBtn(firstDay ? 'Свести планы к вечеру' : 'Закончить день', () => {
                window.castleArchDaysWorked = (window.castleArchDaysWorked || 0) + 1;
                if (typeof castleArchDaysWorked !== 'undefined') castleArchDaysWorked = window.castleArchDaysWorked;
                // Как и у каменщика: жалованье только за 15 смен контракта.
                let wage = (window.castleArchDaysWorked <= 15) ? 50 : 0;
                if (wage > 0 && typeof window.playerGold === 'number') window.playerGold += wage;
                if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(2, { silent: true }); // утро → вечер
                beSave();
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(wage > 0
                        ? (firstDay
                            ? `<b>Первый день зодчего</b><br><small>+${wage} золота жалованья от барона. В замок взяли мастера из ниоткуда — слухи уже ходят по лесам быстрее вас.</small>`
                            : `<b>День зодчего отработан</b><br><small>+${wage} золота жалованья от барона. Планы подросли.</small>`)
                        : `<b>День зодчего отработан</b><br><small>Жалованье по контракту (15 смен) уже получено — дальше работаешь за кров и стол.</small>`);
                }
                beClose();
            });
        } catch (e) { console.error('archWorkScene:', e); }
    };

    // ① (путь Эвглена): Горм про пропавшего — то же эхо, что у подслушивания
    // каменщика, но легитимно: десятник докладывает зодчему.
    window.startGormMissingTalk = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            beSay('icons/foreman.png', '', '#d4954a', 'Десятник Горм', '— Список челяди я веду сам, зодчий, и список короче, чем был. (Понижает голос.) Один с верхних ярусов не вернулся. Сказали — ушёл. Только вещички его так и остались под койкой. И ночей уже три, как никого. Мне велено не задавать вопросов. Я и не задаю. Я просто считаю.');
            beBtn('...', () => {
                window.archGormAsked = true;
                if (typeof archGormAsked !== 'undefined') archGormAsked = true;
                window.castleTruthBits = (window.castleTruthBits || 0) | 1;
                if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                beSave();
                if (typeof renderJournal === 'function') renderJournal();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Кусочек правды: «Люди исчезают»</b><br><small>Список челяди короче, чем был. Что-то в этом замке забирает людей — и списки это подтверждают. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                }
                if (typeof updateMainCards === 'function') updateMainCards();
                window.archWorkScene();
            });
        } catch (e) { console.error('startGormMissingTalk:', e); }
    };

    // ЗОНД ГАЛДИКА (зеркало дня 4 каменщика): он ищет Избавителя, а в замке
    // из ниоткуда появился «аристократ-зодчий». Двойное дно: вопросы о
    // сводах, а ключи к ответам — те самые правила из учебников, что барон
    // взял назад. Два верных ответа — отбит; один — «запомнил»; ноль —
    // подозрение.
    window.startGaldikProbe = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('church'));
            beClear();
            window.__galdikProbeScore = 0;
            beNarr('Обмер прерван. По лесам идёт ОН — и работники кланяются так, что чуть не в землю. Брат Галдик идёт прямо ко мне. Сегодня — без стражи и без церкви. Просто человек, который хочет посмотреть мне в глаза.');
            beBtn('...', () => window.showGaldikProbeStep(2));
        } catch (e) { console.error('startGaldikProbe:', e); }
    };

    window.showGaldikProbeStep = function (step) {
        try {
            beClear();
            const gIcon = 'icons/galdik.png';
            const gColor = '#d4af37';
            if (step === 2) {
                beSay(gIcon, '', gColor, 'Брат Галдик', '— Зодчий. Наконец-то. В этом доме все смотрят в пол — а вы смотрите в небо: ваш храм его держит. Позвольте вопрос по ремеслу. Окно-розу моей церкви ставят на юг, верно? Так было в столице. Юг — света больше.');
                beBtn('На восток, преподобный. Первый свет Гвендины ложится на алтарь', () => { window.__galdikProbeScore = 1; window.showGaldikProbeStep(3); });
                beBtn('Верно, преподобный. Юг — света больше', () => window.showGaldikProbeStep(3));
                beBtn('Как скажет преподобный — богиня видит каждый камень', () => window.showGaldikProbeStep(3));
            } else if (step === 3) {
                let ok1 = (window.__galdikProbeScore || 0) > 0;
                beSay(gIcon, '', gColor, 'Брат Галдик', ok1
                    ? '— Хм. Хоть один человек в этом доме смотрит на восток. (Едва заметный кивок.) Второй вопрос — уже не про камень. Люди в этом доме исчезают. Дом не достроен. А вы вошли сюда с чертежами — и вам постелили бельё. Почему?'
                    : '— ...В столице — юг. (Долгая пауза; он не отводит глаз.) Что ж. Второй вопрос — уже не про камень. Люди в этом доме исчезают. Дом не достроен. А вы вошли сюда с чертежами — и вам постелили бельё. Почему?');
                beBtn('Меня держат чертежи: у храма есть свод, а у свода — сроки', () => { window.__galdikProbeScore = (window.__galdikProbeScore || 0) + 1; window.showGaldikProbeStep(4); });
                beBtn('Страх — для тех, кому есть что терять. У меня нет ничего', () => window.showGaldikProbeStep(4));
                beBtn('Мне обещали покои и жалованье — этого довольно', () => window.showGaldikProbeStep(4));
            } else if (step === 4) {
                let score = window.__galdikProbeScore || 0;
                window.galdikProbeDone = true;
                if (typeof galdikProbeDone !== 'undefined') galdikProbeDone = true;
                beSave();
                if (score >= 1) {
                    beSay(gIcon, '', gColor, 'Брат Галдик', score >= 2
                        ? '— ...Строй, зодчий. Твой храм ещё пригодится Гвендине. (Он уходит тем же путём — и леса за его спиной вздыхают свободнее.)'
                        : '— Люциан ручался. Штейзер ручался вдвойне. (Он смотрит ещё секунду — дольше, чем нужно.) Пока ручательство держится — строй.');
                    beBtn('...', () => {
                        beClose();
                        if (typeof showLootAlert === 'function') {
                            showLootAlert(score >= 2
                                ? `<b>Зонд отбит</b><br><small>Правила из учебников пригодились раньше, чем жалованье. Галдик ушёл — пока доволен.</small>`
                                : `<b>Зонд отбит... почти</b><br><small>Один ответ был верным, второй — на грани. Галдик запомнил. Отныне будьте безупречны.</small>`);
                        }
                        window.archWorkScene();
                    });
                } else {
                    beSay(gIcon, '', gColor, 'Брат Галдик', '— ...Странный зодчий. Впрочем, странный здесь весь дом. (Он разворачивается — вежливо, как отворачиваются от пустого места.)');
                    beBtn('Отойти', () => {
                        beClose();
                        if (typeof showLootAlert === 'function') {
                            showLootAlert(`<b>Галдик запомнил вас</b><br><small>Странный зодчий, не знающий ни востока, ни цены слов. Подозрение выросло.</small>`);
                        }
                        if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                        if (window.castleExpelled) return;
                        window.archWorkScene();
                    });
                }
            }
        } catch (e) { console.error('showGaldikProbeStep:', e); }
    };

    // Визит Эвглена к Елене с планом работ (кусок правды ② «Вистерионы
    // связаны»): зодчего ПУСКАЮТ туда, куда работник подслушивается.
    window.startArchPlanVisit = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('vist'));
            beClear();
            beSay('icons/elena_visterion.png', '', '#d8b4fe', 'Елена Вистерион', '— План работ. (Листает ваши листы быстро — не хваля и не ругая.) Второй ярус — контрфорсы, верно. Отец любит смотреть на чертежи. Останьтесь: подадите бумаги, когда спросят.');
            beBtn('...', () => window.showArchPlanStep(2));
        } catch (e) { console.error('startArchPlanVisit:', e); }
    };

    window.showArchPlanStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(Я стою у стола с бумагами. Старик у окна перебирает пальцами подлокотник — ровно, как маятник. Елена подносит ему чашку: горячий чай, каждый день в один и тот же час. Фортас входит — и разговор ЗАТИХАЕТ на полуслове. Прежде чем замолчать, брат и сестра успевают обменяться одним взглядом. Так молчат не о стройке.)');
                beBtn('...', () => window.showArchPlanStep(3));
            } else if (step === 3) {
                beSay('icons/fortas_visterion.png', '', '#a89060', 'Фортас Вистерион', '— Зодчий. Хорошо, что вы здесь: с недавних пор в списках людей стало меньше — вы это знаете? Работы не должно останавливать. НИЧЕГО не должно останавливать. (Он говорит это, глядя на сестру, а не на вас.)');
                beBtn('Спросить прямо: «Куда деваются люди?»', () => window.showArchPlanStep(5), '#ff9c6b');
                beBtn('...', () => window.showArchPlanFinish());
            } else if (step === 5) {
                beNarr('(Чашка Елены замирает у её губ. — Зодчий... осторожнее с вопросами, — она говорит это тихо, как читают приговор. — Их задают здесь редко — и всегда вполголоса. Нокс не ест уже четвёртую ночь, а поднос мы всё равно уносим полным... (Фортас кладёт ей руку на запястье.) — Елена. — Она замолкает, но вы услышали ровно то, о чём молчат все Вистерионы.)');
                beBtn('...', () => {
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                    if (window.castleExpelled) return;
                    window.showArchPlanFinish();
                });
            }
        } catch (e) { console.error('showArchPlanStep:', e); }
    };

    window.showArchPlanFinish = function () {
        try {
            beClear();
            window.archPlanVisitDone = true;
            if (typeof archPlanVisitDone !== 'undefined') archPlanVisitDone = true;
            window.castleTruthBits = (window.castleTruthBits || 0) | 2;
            if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
            beSave();
            if (typeof renderJournal === 'function') renderJournal();
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Кусочек правды: «Вистерионы связаны»</b><br><small>Горячий чай в один и тот же час. Взгляд, после которого молчат. Фортас говорит о пропавших — и смотрит на Елену. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
            }
            if (typeof updateMainCards === 'function') updateMainCards();
            beClose();
        } catch (e) { console.error('showArchPlanFinish:', e); }
    };

    // ⑦ (путь Эвглена): порог церкви ДНЁМ. Зодчий работает легитимно; Галдик
    // приходит проверить «свою» церковь — и не может войти. Его прячет то,
    // что возвели по чертежам Эвглена.
    window.startArchThreshold = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('church'));
            beClear();
            beNarr('Притолока портала требует замера. Я работаю с мерным шнуром — когда снизу, по лестнице, поднимается ОН. Один, без стражи. Я отступаю за леса — за ТЕ САМЫЕ леса, что возвёл по моим чертежам. Отсюда видно всё.');
            beBtn('...', () => window.showArchThresholdStep(2));
        } catch (e) { console.error('startArchThreshold:', e); }
    };

    window.showArchThresholdStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(Галдик подходит к порталу — к двери недостроенной церкви. Кладёт руку на притолоку, как положили бы вы... и ЗАМИРАЕТ. Рука дрожит. Он отступает на шаг. Второй. Третий. Великий инквизитор пятится от собственной молитвенной комнаты, как от могилы.)');
                beBtn('...', () => window.showArchThresholdStep(3));
            } else if (step === 3) {
                beSay('icons/galdik.png', '', '#d4af37', 'Брат Галдик', '— (Самому себе, едва слышно.) Не сегодня. Не сегодня... Я знаю, что ты там. Я всё равно приду.');
                beBtn('...', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 64;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «Галдик боится»</b><br><small>Он не может войти в церковь — боится аномалии сильнее, чем чего-либо на свете. И не заметил зодчего за его же лесами. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            }
        } catch (e) { console.error('showArchThresholdStep:', e); }
    };

    // --- Спальня рабочих: rumor-заглушка, койка каменщика ---

    window.startWorkersDorm = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!window.castleDormIntroDone) {
                if (!beBegin()) return;
                beBg(beCastleBg('dorm'));
                beClear();
                beNarr('Спальня рабочих: ряды коек под слоем известковой пыли, запах пота и дёгтя. На стене углём — счёт дней до получки.');
                beBtn('Осмотреться', () => {
                    castleFlag('castleDormIntroDone');
                    window.openTierHub('dorm');
                });
                return;
            }
            window.openTierHub('dorm');
        } catch (e) { console.error('startWorkersDorm:', e); }
    };

    window.showWorkersDormStep = function (step) {
        try {
            beClear();
            if (step === 'menu') {
                let idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 1;
                let hall = (idx <= 1)
                    ? 'Дневной час: спальня пуста, работники на лесах. Только чей-то храп за печкой.'
                    : ((idx === 2)
                        ? 'Вечер: работники возвращаются с ярусов. Кто-то чинит обувь, кто-то режется в кости на угол хлеба.'
                        : 'Ночь: храп на всю спальню. Кто-то бормочет во сне: «держи арку, держи...»');
                beNarr(hall);
                beBtn('Работники', () => window.startDormWorkers());
                if (window.act2MasonEnrolled && !window.act2ArchitectAgreed) {
                    beBtn(idx === 3 ? 'Лечь на кровать — уснуть до утра' : 'Ваша койка', () => window.startMasonBunk());
                }
                // Ночные осколки правды (дни 5-8; усложнены 06.10 — загадки и врата).
                if (idx === 3 && !window.castleLinaArrived) {
                    if (castleArcDay() >= 5 && !((window.castleTruthBits || 0) & 16) &&
                        ((window.castleSpiritStage || 0) < 2 && castleArcDay() >= (window.castleSpiritCooldown || 0))) {
                        let sStage = window.castleSpiritStage || 0;
                        beBtn(sStage === 0 ? 'Не спится — в спальне снова холод' : 'Не спится — холод зовёт', () => window.startCastleSpiritNight());
                    }
                    if (castleArcDay() >= 6 && !window.castleWindowShimmer && !((window.castleTruthBits || 0) & 32)) beBtn('Вгляделся в окно', () => window.startCastleWindowNight());
                }
                if (idx === 3 && castleArcDay() >= 2 && !window.castleWorkerThingsSearched && !((window.castleTruthBits || 0) & 8)) beBtn('Осмотреть вещи пропавшего работника', () => window.startCastleWorkerThings());
                if (idx === 3 && castleArcDay() >= 7 && window.castleWorkerThingsSearched && !((window.castleTruthBits || 0) & 8)) beBtn('Проникнуть в недостроенное крыло (крюк работника)', () => window.startCastleInfiltration());
                if (idx === 3 && castleArcDay() >= 8 && ((window.castleTruthBits || 0) & 32) && !((window.castleTruthBits || 0) & 64)) beBtn('Подкрасться к заготовкам церкви', () => window.startCastleThreshold());
                beBtn('Подняться на следующий этаж', () => window.startDormStairs());
                beBtn('Выйти', () => beClose());
            }
        } catch (e) { console.error('showWorkersDormStep:', e); }
    };

    window.startDormWorkers = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('dorm'));
            beClear();
            if (!window.castleWorkersMet) {
                beSay('icons/castle_worker.png', '', '#b0b0b0', 'Работник', '— Один наш с верхних ярусов не вернулся. Горм сказал — ушёл. (Понижает голос.) Только вещицы его так и остались под койкой. Работай и наверх не смотри — велят.');
                beBtn('Вернуться', () => { castleFlag('castleWorkersMet'); beClose(); });
            } else {
                beSay('icons/castle_worker.png', '', '#b0b0b0', 'Работник', '— Спи давай, каменщик. Раствор сам себя не замесит.');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('startDormWorkers:', e); }
    };

    window.startMasonBunk = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            let idx = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 1;
            if (window.act2MasonEnrolled && idx === 3) {
                // Сон: ночь → утро следующего дня (канон 05.10, цикл дня).
                if (typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(1, { silent: true });
                if (window.castleExpelled) return;
                beSave();
                if (typeof updateMainCards === 'function') updateMainCards();
                // День 2 (канон 05.10): пропавший работник — вещи на соседней койке.
                if (!window.castleWorkerMissingSeen && (window.castleDaysWorked || 0) >= 1) {
                    // Флаг ставится в конце сцены: F5 посреди неё не теряет её.
                    if (typeof window.setSceneCheckpoint === 'function') window.setSceneCheckpoint('castle_day2_morning');
                    window.startCastleDay2Morning();
                    return;
                }
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Утро нового дня</b><br><small>День ${(window.ch3DayCount || 1)}. Раствор сам себя не замесит.</small>`);
                }
                beClose();
                return;
            }
            if (!beBegin()) return;
            beBg(beCastleBg('dorm'));
            beClear();
            beNarr('Ваша койка — у самой стены, дальше всех от сквозняка. Казённое одеяло, табурет вместо столика. Здесь я — просто один из многих. И пока это лучшая из моих масок.');
            beBtn('Вернуться', () => beClose());
        } catch (e) { console.error('startMasonBunk:', e); }
    };

    // Лестница со спальни наверх: на ранних стадиях заперта «для своих»
    // (канон дня 1); отпирается с ростом стадий стройки (castleStage).
    window.startDormStairs = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('dorm'));
            beClear();
            if ((typeof window.castleStage === 'function' ? window.castleStage() : 0) < 1) {
                beNarr('Лестница на следующий этаж перегорожена свежесколоченной дверью с тяжёлым засовом. Никаких надписей — просто крест из планок, забитый тем, кто не хочет проблем.');
                beBtn('...', () => window.showDormStairsStep(2));
            } else if (!window.castleEavesdropDone) {
                // День 3 (канон 05.10): Горм послал с камнем наверх — дверь
                // Вистерионов приоткрыта, изнутри голоса.
                beNarr('Засов на лестнице отброшен: десятник брезгует таскать сам и послал меня с камнем на верхние пролёты. На третьем этаже, где живут Вистерионы, дверь приоткрыта — изнутри доносятся приглушённые голоса.');
                beBtn('Заглянуть', () => window.showEavesdropStep(2));
            } else {
                beNarr('Верхние пролёты закрыты для работников. Если десятник и посылает наверх — то с камнем, а не с праздным любопытством.');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('startDormStairs:', e); }
    };

    window.showDormStairsStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beHero('— (Хмык. И насколько же жестокие люди здесь живут...)');
                beBtn('Вернуться', () => beClose());
            }
        } catch (e) { console.error('showDormStairsStep:', e); }
    };

    // === ДЕНЬ 2 УТРОМ (канон 05.10): на соседней койке — аккуратно сложенные
    // вещи, работника нет; Горм отмахивается дважды и выдаёт про двери и ключи
    // «умных людей». После — утро свободно: город или задача. ===

    window.startCastleDay2Morning = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('dorm'));
            beClear();
            beNarr('Я просыпаюсь с рассветом — и взгляд цепляется за соседнюю койку. На ней лежат аккуратно сложенные вещи: свёрнутая рубаха, пояс, костяной гребень. Вещей много. Работника, которому они принадлежат, нигде нет.');
            beBtn('Разузнать у десятника', () => window.showCastleDay2Step(2));
        } catch (e) { console.error('startCastleDay2Morning:', e); }
    };

    window.showCastleDay2Step = function (step) {
        try {
            beClear();
            const fmIcon = 'icons/foreman.png';
            const fmColor = '#d4954a';
            if (step === 2) {
                beSay(fmIcon, '', fmColor, 'Десятник Горм', '— Работать надо, а не языками молоть. Раствор сам себя не замесит.');
                beBtn('Настоять', () => window.showCastleDay2Step(3));
            } else if (step === 3) {
                beSay(fmIcon, '', fmColor, 'Десятник Горм', '— (Отмахивается.) Койка освободилась — твоя удача. Знамо дело, уволился. На вещи даже не гляди: казённые.');
                beBtn('Настоять ещё раз', () => window.showCastleDay2Step(4));
            } else if (step === 4) {
                beSay(fmIcon, '', fmColor, 'Десятник Горм', '— (Резко понижает голос.) Подумай своей башкой, почему у нас теперь на каждом этаже есть двери, которые отпираются только ключами умных людей, а чтобы такие, как ты, дурни, не лазали, где тебя не просят.');
                beBtn('...', () => window.showCastleDay2Step(5));
            } else if (step === 5) {
                beNarr('(Горм обрывает разговор и уходит к лесам, не оглядываясь. Утро свободно: день можно потратить на город — или снова взяться за задачу.)');
                beBtn('Отойти', () => {
                    window.castleWorkerMissingSeen = true;
                    if (typeof castleWorkerMissingSeen !== 'undefined') castleWorkerMissingSeen = true;
                    if (typeof window.clearSceneCheckpoint === 'function') window.clearSceneCheckpoint();
                    beSave();
                    beClose();
                    if (typeof updateMainCards === 'function') updateMainCards();
                });
            }
        } catch (e) { console.error('showCastleDay2Step:', e); }
    };

    if (typeof window.registerSceneResume === 'function') {
        window.registerSceneResume('castle_day2_morning', function () {
            if (window.castleWorkerMissingSeen) { window.clearSceneCheckpoint(); return; }
            if (typeof window.startCastleDay2Morning === 'function') window.startCastleDay2Morning();
        });
    }

    // === ДЕНЬ 3 (канон 05.10): подслушивание у приоткрытой двери третьего
    // этажа — Елена и Фортас, «горячий чай» Ноксу, пощёчина, страх перед
    // «преподобным Галдиком». Выбор: вжаться в стену (первое подозрение) или
    // тихо уйти (кусочек правды №1 — бит 0 castleTruthBits + заметка в квесте). ===

    window.showEavesdropStep = function (step) {
        try {
            beClear();
            // Взбита/вспылила: сдавленный крик, пощёчина, страх перед Галдиком.
            const elIcon = 'icons/elena_visterion_flustered.png';
            const foIcon = 'icons/fortas_visterion.png';
            const elColor = '#d8b4fe';
            const foColor = '#a89060';
            if (step === 2) {
                beSay(elIcon, '', elColor, 'Елена Вистерион', '— (Сдавленно, сквозь зубы.) Ты куда смотрел?! Зачем ты попытался Ноксу налить горячий чай?! А если бы нас раскрыли?!');
                beBtn('...', () => window.showEavesdropStep(3));
            } else if (step === 3) {
                beSay(foIcon, '', foColor, 'Фортас Вистерион', '— Ну... каждый из нас совершает ошибки.');
                beBtn('...', () => window.showEavesdropStep(4));
            } else if (step === 4) {
                beNarr('(Звонкая пощёчина эхом отдаётся в недостроенном пролёте.)');
                beBtn('...', () => window.showEavesdropStep(5));
            } else if (step === 5) {
                beSay(elIcon, '', elColor, 'Елена Вистерион', '— Да ты же понимаешь, что преподобный Галдик, если узнает то, что мы сделали, никогда нас за это не простит — и не видать нам благословений!');
                beBtn('...', () => window.showEavesdropStep(6));
            } else if (step === 6) {
                beSay(foIcon, '', foColor, 'Фортас Вистерион', '— Извини, сестрица. Я понял.');
                beBtn('...', () => window.showEavesdropStep(7));
            } else if (step === 7) {
                beSay(elIcon, '', elColor, 'Елена Вистерион', '— Начинается эта стройка церк... (Вдруг подозрительно оглядывается.) Прикрой-ка лучше дверь, а то вдруг какой-нибудь из каменщиков сюда загулял.');
                beBtn('Вжаться в стену у двери', () => window.showEavesdropStep(8));
                beBtn('Тихо отойти и уйти вниз', () => window.showEavesdropStep(20));
            } else if (step === 8) {
                // Обнаружение: первое подозрение (канон 05.10).
                beSay(foIcon, '', foColor, 'Фортас Вистерион', '— (Распахивает дверь и орёт в лицо.) Иди-ка отсюда, каменщик! Не мешай господам разговаривать!');
                beBtn('...', () => {
                    window.castleEavesdropDone = true;
                    if (typeof castleEavesdropDone !== 'undefined') castleEavesdropDone = true;
                    beSave();
                    beClose();
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                });
            } else if (step === 20) {
                // Успех: уцелел + кусочек правды №1 (канон 05.10).
                beNarr('(Я бесшумно соскальзываю за угол и спускаюсь по лестнице, неслышно ступая по свежим доскам. За спиной скрипывает дверь — и запирается.)');
                beBtn('...', () => {
                    window.castleEavesdropDone = true;
                    if (typeof castleEavesdropDone !== 'undefined') castleEavesdropDone = true;
                    window.castleTruthBits = (window.castleTruthBits || 0) | 1;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «Горячий чай»</b><br><small>Елена и Фортас прячут что-то, связанное с Ноксом, — и смертельно боятся гнева «преподобного Галдика». Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            }
        } catch (e) { console.error('showEavesdropStep:', e); }
    };

    // ==========================================================================
    // === 10. ДЕНЬ 4 (канон 06.10): работу прерывает Галдик (допрос десятника).
    // Развилка: подслушать = осколок ① «люди действительно пропадают» (бит 1)
    // ИЛИ подняться к скучающей Кастории → игра «в разведчиков» → её
    // изобретение (два стаканчика на верёвке) = тот же разговор снизу →
    // осколок ① + просьба принести книжку из комнаты отца (ключ!).
    // Согласился → комната Густава → дневник дельца с Юга → осколок ③
    // «Нокс — фальшивка» (бит 2) → почитать Кастории: сказка про
    // дракона-людоеда (+1 отступничества) или про девочку-серафиму
    // (+1 праведности) → вечер. Отказы = свободное время без осколков. ===
    // ==========================================================================

    window.startDay4Interrupt = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            beNarr('Утро только разгорается, когда по стройке пробегает шёпот: к десятнику идёт ОН. Брат Галдик — в лёгком облачении, без свиты; идёт так, будто стройка расступается сама.');
            beBtn('...', () => window.showDay4Step(2));
        } catch (e) { console.error('startDay4Interrupt:', e); }
    };

    window.showDay4Step = function (step) {
        try {
            beClear();
            const gldIcon = 'icons/galdik.png';
            if (step === 2) {
                beSay(gldIcon, '', '#d4af37', 'Брат Галдик', '— Доброе утро. (Вежливый жест рукой — в вашу сторону, не глядя.) Погуляй, работник. Не мешай разговору.');
                beBtn('Остаться подслушивать из-за штабеля досок', () => window.startDay4Eavesdrop());
                // Ключ уже получен (шпионская игра сыграна раньше) — повторный
                // проход к Кастории не даёт ничего нового.
                if (!window.castleCastoriaKeyGiven) beBtn('Подняться на второй этаж', () => window.startDay4Castoria());
            }
        } catch (e) { console.error('showDay4Step:', e); }
    };

    // --- Ветка А: подслушивание напрямую ---
    window.startDay4Eavesdrop = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            beNarr('(Я отхожу за штабель свежепиленых досок — ровно настолько, чтобы видеть, и не настолько, чтобы быть замеченным.)');
            beBtn('...', () => window.showDay4EavesdropStep(2));
        } catch (e) { console.error('startDay4Eavesdrop:', e); }
    };

    window.showDay4EavesdropStep = function (step) {
        try {
            beClear();
            const fmIcon = 'icons/foreman.png';
            const gldIcon = 'icons/galdik.png';
            if (step === 2) {
                beSay(fmIcon, '', '#d4954a', 'Десятник Горм', '— ...Блэксвит отвечает за каждого, кого приводит. Списки у него. Кто такой и откуда — спросите у него.');
                beBtn('...', () => window.showDay4EavesdropStep(3));
            } else if (step === 3) {
                beSay(gldIcon, '', '#d4af37', 'Брат Галдик', '— Непременно спрошу. (Спокойно.) А пока спрошу у вас: работник, что пропал на прошлой неделе. Куда он делся?');
                beBtn('...', () => window.showDay4EavesdropStep(4));
            } else if (step === 4) {
                beSay(fmIcon, '', '#d4954a', 'Десятник Горм', '— (Пауза.) Взяли расчёт и ушли. Бывает.');
                beBtn('...', () => window.showDay4EavesdropStep(5));
            } else if (step === 5) {
                beSay(gldIcon, '', '#d4af37', 'Брат Галдик', '— Бывает. (Долгая пауза.) Люди в этом месте пропадают, десятник. Не убегают — пропадают. Я это слышу. И я узнаю, куда они деваются.');
                beBtn('...', () => window.showDay4EavesdropStep(6));
            } else if (step === 6) {
                beNarr('(Галдик кивает и уходит тем же тихим шагом, каким пришёл. Горм стоит не двигаясь, потом срывается на стройку: «Работать!»)');
                beBtn('...', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 2;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «За гранью понимания»</b><br><small>Люди в замке действительно пропадают — и даже Галдик это слышит. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            }
        } catch (e) { console.error('showDay4EavesdropStep:', e); }
    };

    // --- Ветка Б: второй этаж, скучающая Кастория ---
    window.startDay4Castoria = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            beNarr('На втором этаже солнечно и тихо. Кастория сидит на подоконнике, подперев щёку кулаком, — и выглядит так, будто скучает уже третий год.');
            beBtn('...', () => window.showDay4CastoriaStep(2));
        } catch (e) { console.error('startDay4Castoria:', e); }
    };

    window.showDay4CastoriaStep = function (step) {
        try {
            beClear();
            const cstIcon = 'icons/casstoria.jpg';
            const cstColor = '#ffd9a0';
            if (step === 2) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— ВЫ! Волшебник с праздника! (Спрыгивает с подоконника.) Вы тут работаете? Мы теперь соседи! Мне тут ужасно скучно: папа весь день по бумагам, а к лестнице мне запрещают. Сыграйте со мной в разведчиков!');
                beBtn('Сыграть в разведчиков', () => window.showDay4CastoriaStep(3));
                beBtn('Отказаться', () => window.showDay4CastoriaStep(9));
            } else if (step === 3) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— Тогда смотрите! Моё изобретение! (Достаёт два стаканчика, скреплённые верёвкой.) Один стаканчик мы опустим из окна — и будем слышать ВСЁ, что говорят внизу! Разведчики так делают. Наверное.');
                beBtn('...', () => window.showDay4CastoriaStep(4));
            } else if (step === 4) {
                beNarr('Стаканчик уезжает вниз на верёвке. Я прикладываю второй к уху — и сквозь шорох верёвки проступают голоса.');
                beBtn('...', () => window.showDay4CastoriaStep(5));
            } else if (step === 5) {
                beNarr('— «...Взяли расчёт и ушли. Бывает» — десятник. — «Люди в этом месте пропадают, десятник. Не убегают — пропадают. Я это слышу» — голос, от которого у меня холодеет затылок.');
                beBtn('...', () => window.showDay4CastoriaStep(6));
            } else if (step === 6) {
                beNarr('(Кастория смотрит во все глаза и шепчет: «Что он такое говорит?!» — и за её спиной, по верёвке, стаканчик тихонько покачивается.)');
                beBtn('...', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 2;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «За гранью понимания»</b><br><small>Люди в замке действительно пропадают — об этом знают даже наверху. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    window.showDay4CastoriaStep(7);
                });
            } else if (step === 7) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— Раз вы теперь настоящий разведчик — у меня к вам ЗАДАНИЕ. Принесите мне книжку сказок из папиной комнаты! Синюю, с золотым обрезом, на нижней полке. Только папе ни слова: он будет очень сердит.');
                beBtn('Согласиться', () => window.showDay4CastoriaStep(8));
                beBtn('Отказаться', () => window.showDay4CastoriaStep(10));
            } else if (step === 8) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— (Суёт вам маленький ключик.) Держите! Он от папиной комнаты. Папа мне доверяет... И дневник не читайте! Папа будет очень-очень сердит!');
                beBtn('...', () => {
                    window.castleCastoriaKeyGiven = true;
                    if (typeof castleCastoriaKeyGiven !== 'undefined') castleCastoriaKeyGiven = true;
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Комната Густава</b><br><small>Ключ от комнаты Густава. Книжка сказок — синяя, с золотым обрезом. И «дневник не читать»... конечно.</small>`);
                    }
                    beClose();
                });
            } else if (step === 9) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— Ну и ладно. (Надувается и отворачивается к окну.) Взрослые всё портят.');
                beBtn('Вернуться вниз', () => beClose());
            } else if (step === 10) {
                beSay(cstIcon, '', cstColor, 'Кастория', '— (Дуется.) Ладно. Наверное, я слишком многого прошу.');
                beBtn('Вернуться вниз', () => beClose());
            }
        } catch (e) { console.error('showDay4CastoriaStep:', e); }
    };

    // --- Комната Густава: дневник дельца с Юга ---
    window.startGustavRoom = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            beNarr('Комната Густава Ральса: сундук, весы для лота, стопки договоров с сургучными печатями Юга. На нижней полке — синяя книжка сказок с золотым обрезом... а рядом — потрёпанный дневник. Кастория говорила не читать. Дневник раскрыт на вчерашнем дне.');
            beBtn('Заглянуть в дневник', () => window.showGustavRoomStep(2));
            if (!window.castleDiaryRead) beBtn('Обыскать комнату: дневник и кошелёк', () => window.showGustavRoomStep(5), '#ff9c6b');
            beBtn('Взять книжку и уйти', () => window.showGustavRoomStep(4));
        } catch (e) { console.error('startGustavRoom:', e); }
    };

    window.showGustavRoomStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('«Договор почти готов. Только этот Нокс — какой-то ненормальный. Я слышал, он среди них главный... А ведёт себя, как восковая кукла, оживлённая магией. Одно слово за вечер — и то с запозданием. Надо поскорее заключить этот чёртов договор и уезжать домой».');
                beBtn('...', () => window.showGustavRoomStep(3));
            } else if (step === 3) {
                beNarr('(Я закрываю дневник и долго смотрю на дверь, за которой ходит «Нокс Вистерион».)');
                beBtn('...', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 4;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    window.castleDiaryRead = true;
                    if (typeof castleDiaryRead !== 'undefined') castleDiaryRead = true;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «Нокс — фальшивка»</b><br><small>Нокс, которого вы знаете, — ненастоящий: кукла, которую кто-то бережно кормит и греет. Вот почему Вистерионы торопятся — кукла требует ухода. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    window.showGustavRoomStep(4);
                });
            } else if (step === 4) {
                beNarr('(Книжка сказок у меня. Дневник — на месте, страницей к стене.)');
                beBtn('Вернуться в коридор', () => {
                    beClose();
                    
                });
            } else if (step === 5) {
                beNarr('(Под сургучными печатями договоров лежит кошелёк с весовой монетой Юга — 120 золота. Я убираю его в пояс... и только теперь беру дневник в руки целиком.)');
                beBtn('Читать...', () => window.showGustavRoomStep(6), '#ff9c6b');
            } else if (step === 6) {
                beNarr('(На полях, мелким и уже неровным почерком Густава: «Нокс не ел четвёртую ночь. Чай в его комнате остывает нетронутым — а утром на блюде лежат огрызки. Елена забирает поднос сама. Кто-то должен есть за него — но не он».)');
                beBtn('Читать дальше', () => window.showGustavRoomStep(7), '#ff9c6b');
            } else if (step === 7) {
                beNarr('(Дальше — уже наспех, на обрывке листа: «Ночью в верхнем крыле горит свет — не свеча, холодный. Стража тащит туда ящики через заднюю лестницу и не входит сама. Подряд на церковь золотой, а рабочие считают дни, как приговор. Молчание Вистерионов стоит дороже, чем я думал».)');
                beBtn('Закрыть дневник', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 4;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    window.castleDiaryRead = true;
                    if (typeof castleDiaryRead !== 'undefined') castleDiaryRead = true;
                    if (typeof window.playerGold === 'number') window.playerGold += 120;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (window.castleExpelled) return;
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «Нокс — фальшивка»</b><br><small>Дневник прочитан целиком: Нокса кормят за него, а наверх идут ящики. +120 золота из кошелька Густава. Подозрение Густава: страницы сочтены. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    window.showGustavRoomStep(4);
                }, '#ff9c6b');
            }
        } catch (e) { console.error('showGustavRoomStep:', e); }
    };

    // --- Чтение Кастории: шутливый выбор с реальной кармой ---
    window.startCastoriaStory = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            beSay('icons/castoria.jpg', '', '#ffd9a0', 'Кастория', '— Книжка! Дайте сюда... (Листает, вздыхая.) Почитайте мне, а? Немножко. Мне всю жизнь не читали вслух.');
            beBtn('«Сказка про дракона-людоеда»', () => window.showCastoriaStoryStep(2), '#ff9c6b');
            beBtn('«Сказка о девочке-серафиме»', () => window.showCastoriaStoryStep(3), '#aaffaa');
        } catch (e) { console.error('startCastoriaStory:', e); }
    };

    window.showCastoriaStoryStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('Я читаю про дракона, который таскал со двора непослушных детей, — и Кастория заходится хохотом и требует «самое страшное место» ещё раз, и ещё.');
                beBtn('...', () => window.showCastoriaStoryStep(4, 'evil'));
            } else if (step === 3) {
                beNarr('Я читаю про девочку-серафиму, которая разгоняла крыльями ночную тьму. Кастория дослушивает с открытым ртом — а потом долго молчит, глядя в окно, туда, где над стройкой встаёт недостроенная церковь.');
                beBtn('...', () => window.showCastoriaStoryStep(4, 'good'));
            } else if (step === 4) {
                const kind = arguments[1];
                if (kind === 'evil') {
                    window.playerApostasy = (window.playerApostasy || 0) + 1;
                    if (typeof playerApostasy !== 'undefined') playerApostasy = window.playerApostasy;
                } else {
                    window.playerRighteousness = (window.playerRighteousness || 0) + 1;
                    if (typeof playerRighteousness !== 'undefined') playerRighteousness = window.playerRighteousness;
                }
                window.castleFairyTaleDone = true;
                if (typeof castleFairyTaleDone !== 'undefined') castleFairyTaleDone = true;
                // Канон 06.10: после сказки наступает вечер.
                let idxNow = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() : 0;
                let stepsToEvening = Math.max(0, 2 - idxNow);
                if (stepsToEvening > 0 && typeof window.ch3AdvanceTime === 'function') window.ch3AdvanceTime(stepsToEvening, { silent: true });
                beSave();
                if (typeof updateMainCards === 'function') updateMainCards();
                beNarr('(Из окна видно, как тень лесов растянулась через весь двор — вечер накрыл стройку. День 4 подходит к концу: можно идти спать.)');
                beBtn('Спуститься к себе', () => {
                    beClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(kind === 'evil'
                            ? `<b>+1 Отступничество</b><br><small>Дракон-людоед — тоже чья-то правда. Кастория в восторге.</small>`
                            : `<b>+1 Праведность</b><br><small>Серафима разгоняет тьму. Кастория долго смотрела в окно.</small>`);
                    }
                });
            }
        } catch (e) { console.error('showCastoriaStoryStep:', e); }
    };

    // ==========================================================================
    // === 11. ТРИ ГАЛДИКА — обработчики боевых исходов (механика боёв в
    // combat_core/combat_end). ФИНАЛЬНЫЕ СЦЕНЫ (клятва ребёнка, исход
    // Мармаса по канону) вольются блоком 2 — сейчас ЗАГЛУШКИ-тосты. ===
    // ==========================================================================

    // КАНОН 11.10: бой Мармаса на пороге потайной комнаты церкви (ветка разгадки).
    // Игрок идёт к аномалии с ≥4 осколками → Мармас перехватывает. Фон церкви,
    // бой galdik_fake, без madness-прерывания (гейт в combat_core через
    // window.act3MarmasChurchCtx). Проигрыш — повтор с карточки «Развалины храма»,
    // без act3MarmasDone.
    window.startAct3ChurchMarmas = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            window.act3MarmasChurchCtx = true;
            if (typeof act3MarmasChurchCtx !== 'undefined') act3MarmasChurchCtx = true;
            beBg("rgba(10, 8, 14, 0.97)");
            beClear();
            beSay('icons/galdik.png', '', '#d4af37', '???Брат Галдик???', '...');
            beBtn('...', () => window.showAct3ChurchMarmasStep(2));
        } catch (e) { console.error('startAct3ChurchMarmas:', e); }
    };

    window.showAct3ChurchMarmasStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            // Знание «свечных ножей» игрок мог получить только из побочек:
            // квест Лины (любая стадия), бой с Кассианом (Барто спас/погиб),
            // линия Спенсера (Дурриан/няня). Без них Мармас термин вводит,
            // а не использует как знакомый.
            const knowsKnives = (window.linaKnifeStage && window.linaKnifeStage !== '') ||
                window.bartoStage === 'done' || window.bartoDead ||
                window.durrianStage === 'done' || window.durrianNannyAsked;
            if (step === 2) {
                beHero('— Кто ты... Тьма тебя дери?! Ты как Галдик... но другой? Что тебе надо?');
                beBtn('...', () => window.showAct3ChurchMarmasStep(3));
            } else if (step === 3) {
                if (knowsKnives) {
                    beSay('icons/marmas_mock.webp', '', '#b366ff', 'Мармас', '— Очень приятно. Меня зовут... Мармас, и я главный среди Свечных Ножей.');
                } else {
                    beSay('icons/marmas_mock.webp', '', '#b366ff', 'Мармас', '— Очень приятно. Меня зовут... Мармас. Я — главный среди «Свечных Ножей»: тайных людей моего господина, внедрённых в этот город.');
                }
                beBtn('...', () => window.showAct3ChurchMarmasStep(4));
            } else if (step === 4) {
                beHero('— Ты его двойник? Или клон?');
                beBtn('...', () => window.showAct3ChurchMarmasStep(5));
            } else if (step === 5) {
                beSay('icons/marmas_fanatic.webp', '', '#b366ff', 'Мармас', '— Я его зеркало. Я не могу иметь своей воли, так как моя душа повторяет душу моего господина. Он следит за тобой с первого дня, как ты явился сюда, и его воля: испытать тебя, чтобы проверить кое-что... Приготовься!!!');
                beBtn('К бою', () => {
                    beClose();
                    if (typeof window.introThenBattle === 'function') window.introThenBattle('galdik_fake','enemy', null, true);
                    else if (typeof window.startBattle === 'function') window.startBattle('galdik_fake', true);
                }, '#ff9c6b');
            }
        } catch (e) { console.error('showAct3ChurchMarmasStep:', e); }
    };

    window.galdikFakeBattleEnd = function (won, lost) {
        try {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            // КАНОН 11.10: если бой на пороге церкви (act3MarmasChurchCtx), Мармас
            // после исхода уходит — не умирает, madness-прерывание не срабатывает
            // (гейт ctx в combat_core). Старая ветка (купол/мост/безумец) — только
            // для изгнанных/без ctx.
            const churchCtx = !!window.act3MarmasChurchCtx;
            if (!churchCtx) {
                window.act3MarmasDone = true;
                if (typeof act3MarmasDone !== 'undefined') act3MarmasDone = true;
            }
            beSave();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (lost && !won) {
                    if (typeof showLootAlert === 'function') {
                        if (churchCtx) {
                            showLootAlert('<b>Мармас оказался сильнее</b><br><small>Вы упали у порога потайной комнаты. К пролёту заготовок церкви — и снова к нему.</small>');
                        } else {
                            showLootAlert('<b>Маска оказалась сильнее</b><br><small>Вы упали на крыше храма. С карты «Развалины храма» — сразу к безумцу: его переигрывать не придётся.</small>');
                        }
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    return;
                }
                if (churchCtx) {
                    // Победа/исход на пороге: прощание Мармаса и уход (не смерть).
                    if (typeof window.startAct3ChurchMarmasAfter === 'function') window.startAct3ChurchMarmasAfter();
                } else {
                    window.startAct3MadnessIntro();
                }
            }, 1100);
        } catch (e) { console.error('galdikFakeBattleEnd:', e); }
    };

    // КАНОН 11.10: после боя на пороге Мармас уходит, данные собраны, он жив.
    // Дальше — занавес акта 2 → свалка. Флаг act3RiddleEntry к этому моменту
    // уже true (его ставит startAct2Finale — единственный ручной выставлятель).
    window.startAct3ChurchMarmasAfter = function () {
        try {
            window.act3MarmasChurchCtx = false;
            if (typeof act3MarmasChurchCtx !== 'undefined') act3MarmasChurchCtx = false;
            window.act3MarmasChurchDone = true;
            if (typeof act3MarmasChurchDone !== 'undefined') act3MarmasChurchDone = true;
            window.act3MarmasDone = true;
            if (typeof act3MarmasDone !== 'undefined') act3MarmasDone = true;
            // Чеклист §6 «красные линии»: единственный ручной выставлятель
            // act3RiddleEntry=true — startAct2Finale (плюс дев-кнопки). Здесь
            // флаг НЕ ставим (к моменту вызова он уже true — сцена идёт только
            // через гейт startAct2Finale → startAct3ChurchMarmas).
            beSave();
            if (!beBegin()) return;
            beBg("rgba(8, 6, 10, 0.96)");
            beClear();
            beSay('icons/marmas_mock.webp', '', '#b366ff', 'Мармас', '— Очень хорошо. Поразительные способности. Иди же в церковь. Мой господин ждёт.');
            beBtn('...', () => window.showAct3ChurchMarmasAfterStep(2));
        } catch (e) { console.error('startAct3ChurchMarmasAfter:', e); }
    };

    window.showAct3ChurchMarmasAfterStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beHero('— (Мармас растворяется в полумраке церкви. Ножи убраны, маска — тоже. Он уходит живым.)');
                beBtn('...', () => {
                    // БАГИ 9/11: после Мармаса — вход в потайную комнату и финал
                    // акта 2 (прошлое → ребёнок → «КОНЕЦ ВТОРОГО АКТА»), а не
                    // прыжок сразу на занавес/акт 3.
                    beClose();
                    window.startAct2Finale();
                });
            }
        } catch (e) { console.error('showAct3ChurchMarmasAfterStep:', e); }
    };

    window.galdikChildRewind = function () {
        try {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (!beBegin()) return;
                beBg("rgba(0, 0, 0, 0.98)");
                beClear();
                beNarr('(Всё вокруг чернеет. Голос без лица — из ниоткуда:)\n\n«Ты не можешь менять прошлое, Избавитель.»');
                beBtn('...', () => {
                    beClose();
                    // Прошлое не меняется: перемотка в начало испытания.
                    window.playerHp = window.playerMaxHp || window.playerHp;
                    window.startBattle('galdik_child', true);
                });
            }, 1100);
        } catch (e) { console.error('galdikChildRewind:', e); }
    };

    window.galdikChildVictory = function () {
        try {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            beSave();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (!beBegin()) return;
                beBg("rgba(4, 4, 10, 0.97)");
                beClear();
                beNarr('Мальчик падает на колени — свет в его ладонях гаснет, и под обликом героя снова проступает просто ребёнок.');
                beBtn('...', () => window.showGaldikChildAfterStep(2));
            }, 1100);
        } catch (e) { console.error('galdikChildVictory:', e); }
    };

    window.showGaldikChildAfterStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beSay('icons/galdik_child_crushed.jpg', '', '#ffd700', 'Мальчик Галдик', '— Не хочу умирать... Я же почти герой... (сквозь слёзы.) Я проиграл.');
                beBtn('...', () => window.showGaldikChildAfterStep(3));
            } else if (step === 3) {
                beNarr('Дверь храма распахивается. Трое в чёрном входят без стука, опускаются рядом с мальчиком и кладут ему руки на плечи.');
                beBtn('...', () => window.showGaldikChildAfterStep(4));
            } else if (step === 4) {
                beNarr('(Инквизитор, не поднимая глаз:) — Ты держался, мальчик. Довольно. Мы заберём тебя домой.');
                beBtn('...', () => window.showGaldikChildAfterStep(5));
            } else if (step === 5) {
                beNarr('Мальчик сквозь слёзы смотрит прямо сюда. Но взгляды инквизиторов проходят сквозь — восемь лет, и меня здесь нет. Я растворяюсь в тени храма.');
                beBtn('...', () => window.showGaldikChildAfterStep(6));
            } else if (step === 6) {
                beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Идиот. Ты растоптал мечту Галдика.');
                beBtn('...', () => window.showGaldikChildAfterStep(7));
            } else if (step === 7) {
                beHero('— Но я не помню... Мне же никто не менял воспоминания?');
                beBtn('...', () => window.showGaldikChildAfterStep(8));
            } else if (step === 8) {
                beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Конечно, я не настолько жесток. Всё, что ты видел, было правдой. Вот теперь и думай, что это значит.');
                beBtn('...', () => window.showGaldikChildAfterStep(9));
            } else if (step === 9) {
                // Комната трупов под церковью: игрок приходит в себя после боя.
                beBg("linear-gradient(rgba(22, 6, 10, 0.55), rgba(4, 2, 6, 0.78)), url('img/bg_irismond_castle_corpse_room.webp') center/cover, #050308");
                beNarr('Память обрывается. Я на четвереньках на холодном камне: вокруг комната, которой нет на планах, — недостроенная пристройка к церкви. Над головой свежие балки; на них мерно куют двое рабочих.');
                beBtn('...', () => window.showGaldikChildAfterStep(10));
            } else if (step === 10) {
                beHero('— Треклятая аномалия... Сколько же несчастных людей в этом замке она погубила.');
                beBtn('...', () => window.showGaldikChildAfterStep(11));
            } else if (step === 11) {
                beNarr('Внизу, в извести, — тела. Много тел. У самого пола — первая жертва той самой аномалии. И здесь же, у стены, — родовая печать Вистерионов. Рядом лежит мертвец, больно похожий на того, кто ныне ходит по замку под именем Нокса.');
                beBtn('...', () => window.showGaldikChildAfterStep(12));
            } else if (step === 12) {
                beHero('— (Сам себе.) А ты, похоже, и есть Нокс Вистерион... Какие же твои дети трусы, раз не смогли твою смерть обнародовать.');
                beBtn('...', () => window.showGaldikChildAfterStep(13));
            } else if (step === 13) {
                beNarr('У изголовья мертвеца лежит свечной нож. Мармас. Значит, он давно знал, что настоящий Нокс мёртв... и молчал.');
                beBtn('...', () => window.showGaldikChildAfterStep(14));
            } else if (step === 14) {
                beNarr('Сквозь проломы в балках бьёт свет — вниз, и смотрит ОН.');
                beBtn('...', () => window.showGaldikChildAfterStep(15));
            } else if (step === 15) {
                beSay('icons/galdik_hysteria.jpg', '', '#ff6b6b', 'Брат Галдик', '— Ага, вот ты наконец и объявился.');
                beBtn('...', () => window.startAct2EndCutscene());
            }
        } catch (e) { console.error('showGaldikChildAfterStep:', e); }
    };

    window.startAct2EndCutscene = function () {
        try {
            const d = document.getElementById('dialogue-screen');
            if (d) { d.classList.remove('crystal-call'); d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.background = '#000'; storyContainer.style.display = 'flex'; storyContainer.style.opacity = '1'; }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.currentIndex = 0;
            window.activeCutscene = 'act2_end';
            window.showAct2EndSlide();
        } catch (e) { console.error('startAct2EndCutscene:', e); }
    };

    window.showAct2EndSlide = function () {
        try {
            const data = (window.galdikAct2EndData || [])[window.currentIndex];
            if (!data) { window.finishAct2Curtain(); return; }
            window.renderStorySlide(data);
        } catch (e) { console.error('showAct2EndSlide:', e); }
    };

    // Завершение финала акта 2: выполняется и по таймеру занавеса, и при
    // возобновлении прерванной F5 сцены. Награда не дублируется: resume
    // вызывает её только пока act2FinaleDone ещё false.
    window.completeAct2Finale = function () {
        window.act2FinaleDone = true;
        if (typeof act2FinaleDone !== 'undefined') act2FinaleDone = true;
        if (typeof window.gainXp === 'function') window.gainXp(100);
        const hub = document.getElementById('game-hub');
        // Сбрасываем арт боя с юным Галдиком (повешен в ветке enemyType в
        // combat_core): игрок возвращается в штатный хаб.
        if (hub) { hub.style.display = 'flex'; hub.style.opacity = '1'; hub.style.background = ''; }
        if (typeof window.clearSceneCheckpoint === 'function') window.clearSceneCheckpoint();
        if (typeof saveGame === 'function') saveGame();
        if (typeof updateMainCards === 'function') updateMainCards();
    };

    window.finishAct2Curtain = function () {
        try {
            if (!window.act2FinaleDone && typeof window.setSceneCheckpoint === 'function') window.setSceneCheckpoint('act2_finale_end');
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; }
            window.activeCutscene = null;
            const veil = document.createElement('div');
            veil.id = 'act2-curtain-veil';
            veil.style.cssText = 'position:fixed; inset:0; background:#000; z-index:200000; opacity:0; transition: opacity 1.2s ease-in; pointer-events:all; display:flex; align-items:center; justify-content:center;';
            veil.innerHTML = '<div id="act2-curtain-title" style="color:#d4af37; font-family: serif; font-size:1.6rem; letter-spacing:6px; opacity:0; transition: opacity 1.2s;">КОНЕЦ ВТОРОГО АКТА</div>';
            document.body.appendChild(veil);
            setTimeout(() => { veil.style.opacity = '1'; }, 30);
            setTimeout(() => {
                const t = document.getElementById('act2-curtain-title');
                if (t) t.style.opacity = '1';
            }, 1500);
            setTimeout(() => {
                window.completeAct2Finale();
                setTimeout(() => {
                    const tt = document.getElementById('act2-curtain-title');
                    if (tt) tt.style.opacity = '0';
                    veil.style.opacity = '0';
                    setTimeout(() => {
                        if (veil.parentNode) veil.parentNode.removeChild(veil);
                        // БАГ 8 (КАНОН 11.10 пересмотрен): занавес возвращает в
                        // штатный хаб — «возврат в замок», без автопрыжка на
                        // свалку. Ветка разгадки дальше открывается карточкой
                        // «Свалка замка» (замок → свалка → двор → балкон).
                        if (typeof showLootAlert === 'function') {
                            if (window.act3RiddleEntry) {
                                showLootAlert('<b>КОНЕЦ ВТОРОГО АКТА</b><br><small>Занавес опущен. Путь дальше — через замок: у задних ворот начнётся продолжение.</small>');
                            } else {
                                showLootAlert('<b>КОНЕЦ ВТОРОГО АКТА</b><br><small>Занавес опущен. Путь дальше — к развалинам храма, там, где всё началось.</small>');
                            }
                        }
                    }, 1300);
                }, 3400);
            }, 3600);
        } catch (e) { console.error('finishAct2Curtain:', e); }
    };

    // F5 во время занавеса: resume завершает финал без повторного боя.
    if (typeof window.registerSceneResume === 'function') {
        window.registerSceneResume('act2_finale_end', function () {
            if (window.act2FinaleDone) { window.clearSceneCheckpoint(); return; }
            if (typeof window.completeAct2Finale === 'function') window.completeAct2Finale();
            const veil = document.getElementById('act2-curtain-veil');
            if (veil && veil.parentNode) veil.parentNode.removeChild(veil);
            if (typeof showLootAlert === 'function') {
                showLootAlert(window.act3RiddleEntry
                    ? '<b>КОНЕЦ ВТОРОГО АКТА</b><br><small>Занавес опущен. Путь дальше — через замок: у задних ворот начнётся продолжение.</small>'
                    : '<b>КОНЕЦ ВТОРОГО АКТА</b><br><small>Занавес опущен. Путь дальше — к развалинам храма, там, где всё началось.</small>');
            }
        });
    }

    // ==========================================================================
    // === 12. ГАЛДИК В БЕЗУМИИ — финал гл. 3 (канон 06.10). Ярость-прерывание
    // на 50% («ПРОИГРАЙ, ПРОИГРАЙ, ПРОИГРАЙ МНЕ! Хотя бы разок!!!»), шёпот
    // и выбор руки в конце; катсцены-заглушки (10 с рукой / 6 без). ===
    // ==========================================================================

    window.galdikMadnessRage = function () {
        try {
            window.battleState.active = false;
            window.battleState.madnessPhase2 = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            if (typeof window.madnessShieldDeactivate === 'function') window.madnessShieldDeactivate(false);
            setTimeout(() => {
                if (!beBegin()) return;
                beBg("rgba(0, 0, 0, 0.93)");
                beClear();
                beSay('icons/galdik_hysteria.jpg', '', '#ff6b6b', 'Брат Галдик', '(В ПОЛНОЙ ЯРОСТИ, срывая голос.) — ПРОИГРАЙ, ПРОИГРАЙ, ПРОИГРАЙ МНЕ! ХОТЯ БЫ РАЗОК!!!');
                beBtn('...', () => {
                    beClose();
                    if (typeof window.resumeBattle === 'function') window.resumeBattle();
                });
            }, 900);
        } catch (e) { console.error('galdikMadnessRage:', e); }
    };

    window.galdikMadnessFinale = function () {
        try {
            // Аудит 28.11: цепочка идёт непрерывно — карточка «Крепостная
            // стена» скрыта, пока не произойдёт F5 (флаг не сохраняется).
            window.__finaleChainRunning = true;
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            // Аудит 26.11: уборку фона/ливня делает endBattleView (в setTimeout ниже) —
            // дублирующий код здесь убран, чтобы не было раннего «скачка» фона.
            beSave();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (!beBegin()) return;
                beBg("rgba(0, 0, 0, 0.95)");
                beClear();
                beNarr('Дождь хлещет по лесам. Галдик стоит на коленях в луже света и дождя — обессиленный, с улыбкой, которая больше не держится.');
                beBtn('...', () => window.showGaldikMadnessStep(2));
            }, 1100);
        } catch (e) { console.error('galdikMadnessFinale:', e); }
    };

    window.showGaldikMadnessStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/galdik_crushed.jpg', '', '#d4af37', 'Брат Галдик', '— (Обессиленно, шёпотом.) Неужели... ты так и останешься безнаказанным. Убийца короля... Убийца моей мечты...');
                beBtn('...', () => window.showGaldikMadnessStep(3));
            } else if (step === 3) {
                beHero('— Не знаю, кто тебе сказал, что я убил короля. Но я хочу, чтобы ты знал: «прошлое изменить нельзя, но можно изменить настоящее».');
                beBtn('Протянуть руку', () => window.finishGaldikMadness(true), '#aaffaa');
                beBtn('Отказаться', () => window.finishGaldikMadness(false), '#ff9c6b');
            }
        } catch (e) { console.error('showGaldikMadnessStep:', e); }
    };

    window.finishGaldikMadness = function (withHand) {
        try {
            beClose();
            if (withHand) {
                window.playerRighteousness = (window.playerRighteousness || 0) + 1;
                if (typeof playerRighteousness !== 'undefined') playerRighteousness = window.playerRighteousness;
            } else {
                window.playerApostasy = (window.playerApostasy || 0) + 1;
                if (typeof playerApostasy !== 'undefined') playerApostasy = window.playerApostasy;
            }
            if (window.act2ArchitectAgreed && window.archExamDone && !window.archExamFailed && !window.castleExpelled &&
                window.playerInventory && Array.isArray(window.playerInventory.equip) && !window.playerInventory.equip.includes('chapel_kirtle')) {
                window.playerInventory.equip.push('chapel_kirtle');
                if (typeof showLootAlert === 'function') showLootAlert(`<b>Куртка Храмовника</b><br><br>Чистое прохождение замка не осталось незамеченным: риза храма ложится на плечи зодчего. Добавлена в инвентарь.`);
            }
            window.act3FinaleDone = true;
            if (typeof act3FinaleDone !== 'undefined') act3FinaleDone = true;
            beSave();
            window.startGaldikFinaleCutscene(withHand);
        } catch (e) { console.error('finishGaldikMadness:', e); }
    };

    window.startGaldikFinaleCutscene = function (withHand) {
        try {
            // Аудит 27.11: музыка под выбор «протянуть руку» / «не протянуть».
            if (window.AudioController) window.AudioController.play(withHand ? 'bgm-cut-hand' : 'bgm-cut-no-hand');
            const d = document.getElementById('dialogue-screen');
            if (d) { d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.display = 'none';
            const storyContainer = document.getElementById('story-container');
            if (storyContainer) { storyContainer.style.background = '#000'; storyContainer.style.display = 'flex'; storyContainer.style.opacity = '1'; }
            const skipButton = document.getElementById('skip-btn');
            if (skipButton) skipButton.style.display = 'none';
            window.galdikFinaleWithHand = !!withHand;
            window.galdikFinaleData = withHand ? window.galdikFinaleHandData : window.galdikFinaleNoData;
            window.currentIndex = 0;
            window.activeCutscene = withHand ? 'galdik_finale_hand' : 'galdik_finale_no';
            window.showGaldikFinaleSlide();
        } catch (e) { console.error('startGaldikFinaleCutscene:', e); }
    };

    window.showGaldikFinaleSlide = function () {
        try {
            const data = (window.galdikFinaleData || [])[window.currentIndex];
            if (!data) {
                const storyContainer = document.getElementById('story-container');
                if (storyContainer) { storyContainer.style.display = 'none'; storyContainer.style.background = ''; }
                window.activeCutscene = null;
                // 28.11: занавес-катсцена удалена (дублировала кадры вмешательства
                // Гвендины из самой катсцены выбора). act3MadnessCurtainDone теперь
                // просто сохранённая метка «катсцена выбора отыграна» — точка
                // возврата карточки «Крепостная стена» после F5. Хаб не показываем:
                // цепочка непрерывна (showGaldikMadnessStep сам не зовёт beBegin,
                // поэтому экран диалога открываем здесь).
                window.act3MadnessCurtainDone = true;
                if (typeof act3MadnessCurtainDone !== 'undefined') act3MadnessCurtainDone = true;
                beSave();
                if (window.__finaleReturnStep && typeof window.showGaldikMadnessStep === 'function') {
                    const s = window.__finaleReturnStep;
                    window.__finaleReturnStep = null;
                    beBegin();
                    beBg("rgba(0, 0, 0, 0.95)");
                    window.showGaldikMadnessStep(s);
                    return;
                }
                window.act3MadnessFadeToSpirit();
                return;
            }
            window.renderStorySlide(data);
        } catch (e) { console.error('showGaldikFinaleSlide:', e); }
    };

    // ==========================================================================
    // === 12б. АКТ 3 — ПОГОНЯ НА КРЫШЕ ХРАМА (канон 09.10, уточнение).
    // После занавеса акта 2 в хабе — карточка «Развалины храма». У ВСЕХ, кто
    // собрал ≥4 осколка, был бой с ребёнком-Галдиком — именно он провоцирует
    // в акте 3 безумие. Единая цепочка для всех: бой с Мармасом → внезапное
    // прерывание — обезумевший Галдик жестоко убивает Мармаса («Хватит
    // играть. Пора всё кончить.») → ливень → бой с безумцем (9900 HP — сумма
    // сложности Мармаса и настоящего). Поражение — стандартное, возврат
    // с карточки без переигрывания Мармаса.
    // ==========================================================================

    function act3HideToDialogue() {
        const d = document.getElementById('dialogue-screen');
        if (d) { d.classList.remove('crystal-call'); d.style.background = ''; d.style.display = 'none'; d.style.opacity = '0'; }
        const hub = document.getElementById('game-hub');
        if (hub) hub.style.display = 'none';
    }

    window.startAct3Gauntlet = function () {
        try {
            if (window.battleState && window.battleState.active) {
                if (typeof showLootAlert === 'function') showLootAlert('Сейчас бой не закончен — закончите его, прежде чем подниматься на крышу.');
                return;
            }
            if (window.act3FinaleDone) return;
            if (window.act3MarmasDone) { window.startAct3MadnessIntro(); return; }
            window.startAct3BridgeMarmas();
        } catch (e) { console.error('startAct3Gauntlet:', e); }
    };

    // --- Мост: маска играет роль Галдика → бой (прервётся безумием) ---
    window.startAct3BridgeMarmas = function () {
        try {
            act3HideToDialogue();
            if (!beBegin()) return;
            beBg("rgba(2, 3, 10, 0.96)");
            beClear();
            beNarr('Дождь хлещет по развалинам храма. Я выбираюсь на крышу — и он стоит там, посреди строительных лесов, в луже свечного света. Брат Галдик. Или тот, кто его играет.');
            beBtn('...', () => window.showAct3BridgeMarmasStep(2));
        } catch (e) { console.error('startAct3BridgeMarmas:', e); }
    };

    window.showAct3BridgeMarmasStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beSay('icons/galdik.png', '', '#ff6b6b', 'Брат Галдик', '— Наконец-то. Брат поручил: доклад. Или памятник. Решай быстрее, чем я дышу.');
                beBtn('...', () => window.showAct3BridgeMarmasStep(3));
            } else if (step === 3) {
                beHero('— Аура чужая. Дыхание слишком ровное. Ты — не он.');
                beBtn('...', () => window.showAct3BridgeMarmasStep(4));
            } else if (step === 4) {
                beSay('icons/marmas_triumph.webp', '', '#b366ff', '???Брат Галдик???', '— Верно подмечено. Я — роль. А вы — данные. (Маска вспыхивает свечным светом.)');
                beBtn('В бой', () => { beClose(); window.introThenBattle('galdik_fake','enemy'); }, '#ffd700');
            }
        } catch (e) { console.error('showAct3BridgeMarmasStep:', e); }
    };

    // --- Прерывание (канон 09.10): обезумевший Галдик врывается в бой с
    // Мармасом, жестоко убивает его и вызывает ливень → бой с безумцем. ---
    window.galdikMadnessInterrupt = function () {
        try {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            window.act3MarmasDone = true;
            if (typeof act3MarmasDone !== 'undefined') act3MarmasDone = true;
            beSave();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (!beBegin()) return;
                beBg("rgba(2, 3, 10, 0.96)");
                beClear();
                beNarr('Бой обрывается на середине удара: снизу, из-за строительных лесов, доносится хохот. Слишком знакомый. Он врывается на крышу — и без лишних слов жестоко убивает того, кто играл брата. Не как роль — как наказание.');
                beBtn('...', () => window.showAct3InterruptStep(2));
            }, 1100);
        } catch (e) { console.error('galdikMadnessInterrupt:', e); }
    };

    window.showAct3InterruptStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beSay('icons/marmas_despair.webp', '', '#b366ff', '???Брат Галдик???', '(Задыхаясь, в пыли и свечном огне.) — Почему... ты... это делаешь?..');
                beBtn('...', () => window.showAct3InterruptStep(3));
            } else if (step === 3) {
                beSay('icons/galdik_hysteria.jpg', '', '#cc3333', 'Брат Галдик', '(Безумно хохочет.) — Хватит играть! Пора всё кончить!');
                beBtn('...', () => window.showAct3InterruptStep(4));
            } else if (step === 4) {
                beNarr('И начинает лить ливень. По строительным лесам, по развалинам — по нам обоим.');
                beBtn('В бой', () => { beClose(); window.introThenBattle('galdik_madness','enemy'); }, '#ffd700');
            }
        } catch (e) { console.error('showAct3InterruptStep:', e); }
    };

    // --- Вход в безумие (возврат с карточки после поражения; Мармас уже мёртв) ---
    window.startAct3MadnessIntro = function () {
        try {
            act3HideToDialogue();
            if (!beBegin()) return;
            beBg("rgba(2, 3, 10, 0.96)");
            beClear();
            beNarr('Развалины крыши. Ливень хлещет по строительным лесам — тело того, кто играл брата, у балок. Он стоит в луже света: уже не брат Галдик, а обломок того, кем хотел быть.');
            beBtn('В бой', () => { beClose(); window.introThenBattle('galdik_madness','enemy'); }, '#ffd700');
        } catch (e) { console.error('startAct3MadnessIntro:', e); }
    };

    // ==========================================================================

    // === 13. ДНИ 5-9: осколки ⑤⑥④⑦ (ночные сцены спальни, две с риском
    // подозрения), 4 ОСКОЛКА — ЛИНА (приход в замок ИЛИ звонок изгнанному),
    // тренировки со светлыми тварями (свет. резист 50%), варево и квест
    // Люциана на Посох светлой стражи. (Канон 06.10, правка 18.10.) ===
    // ==========================================================================

    // День арки замка: 1 = заселение, 12 = ночь аномалии.
    function castleArcDay() {
        if (!window.castleRiddleDeadline) return 1;
        return Math.max(1, (window.ch3DayCount || 1) - window.castleRiddleDeadline + 13);
    }
    window.castleArcDay = castleArcDay;

    // --- ⑤ Дух Прошлого: трёхступенчатая загадка (холод → кольцо → «чужая память») ---
    window.startCastleSpiritNight = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            let stage = window.castleSpiritStage || 0;
            if (!beBegin()) return;
            beBg(beCastleBg(window.act2ArchitectAgreed && window.archExamDone ? 'guest' : 'dorm'));
            beClear();
            if (stage === 0) {
                // Ступень 1: только холод и подсказка — кольцо на пальце ледяное.
                // Эвглену холод приходит в СОБСТВЕННУЮ комнату (покои гостевого крыла).
                let spArch = window.act2ArchitectAgreed && window.archExamDone;
                beNarr(spArch
                    ? 'Ночь. Я не сплю — и моя комната становится ХОЛОДНОЙ. Дыхание паром, одеяло на постели затянуто инеем. Иней ползёт и по окну — тонкими, похожими на буквы узорами. И только одно во всей комнате горит холодом сильнее льда: старое кольцо на моём пальце.'
                    : 'Ночь. Я не сплю — и спальня становится ХОЛОДНОЙ. Дыхание паром, койки работников затянуты инеем. Иней ползёт и по окну — тонкими, похожими на буквы узорами. И только одно во всей комнате горит холодом сильнее льда: старое кольцо на моём пальце.');
                beBtn('Сжать кольцо и не отпускать', () => window.showCastleSpiritNightStep(2));
                beBtn('Спрятать руку под одеяло', () => { beClose(); });
            } else {
                // Ступень 2: дух является целиком — и загадывает загадку.
                beNarr('Холод сжимается до точки — и из неё, как из проруби, выходит ОН. Целиком. Спокойный, терпеливый, знакомый по Мидлоку. И и по тому сну.');
                beBtn('...', () => window.showCastleSpiritNightStep(3));
            }
        } catch (e) { console.error('startCastleSpiritNight:', e); }
    };

    window.showCastleSpiritNightStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                // Первое явление: полсилы, вопрос и уход.
                beNarr('(Кольцо обжигает холодом — и тьма у дальней стены сгущается в силуэт. Он на полвзгляда: без лица, без голоса, только смысловое давление.)');
                beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Почему ты идёшь вперёд, когда в твоём прошлом осталось то, что не даёт покоя: слом мечты маленького мальчика?');
                beBtn('...', () => window.showCastleSpiritNightStep(21));
            } else if (step === 21) {
                beHero('— Стой! Кто ты? О каком мальчике?! ЭЙ!');
                beBtn('...', () => window.showCastleSpiritNightStep(22));
            } else if (step === 22) {
                beNarr('(Тьма схлопывается. Холод уходит, оставляя на подоконнике иней в форме вопросительного знака.)');
                beBtn('...', () => {
                    window.castleSpiritStage = 1;
                    if (typeof castleSpiritStage !== 'undefined') castleSpiritStage = 1;
                    beSave();
                    if (typeof showLootAlert === 'function') showLootAlert(`<b>«Ты не готов помнить.»</b><br><small>Холод пришёл на ваше кольцо — старое, учителево. Он придёт снова, если снова сжать его в кулак.</small>`);
                    beClose();
                });
            } else if (step === 3) {
                beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Ты готов помнить. Тогда смотри. В тебе три вещи. Две — твои. Одна — чужая. Назови её — и я скажу тебе про аномалию то, чего не знает никто в этом замке.');
                beBtn('...', () => window.showCastleSpiritNightStep(4));
            } else if (step === 4) {
                beNarr('(Тьма разворачивается тремя картинами, как колодой карт.)');
                beBtn('Крыло, рассекающее грозу', () => window.showCastleSpiritNightStep(5, 'dragon'));
                beBtn('Кольцо на пальце стражника', () => window.showCastleSpiritNightStep(5, 'ring'));
                beBtn('Мальчик в дверях храма', () => window.showCastleSpiritNightStep(5, 'boy'));
            } else if (step === 5) {
                let kind = arguments[1];
                if (kind === 'boy') {
                    beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Верно. Мальчик. Единственное, из-за чего ты не можешь плакать, потому что не помнишь. Чужая память — самый тяжёлый груз: её нельзя отложить. (Пауза.) Теперь слушай про аномалию.');
                    beBtn('...', () => window.showCastleSpiritNightStep(6));
                } else {
                    // Цена провала (канон 06.10): дух не придёт два дня.
                    window.castleSpiritCooldown = castleArcDay() + 2;
                    if (typeof castleSpiritCooldown !== 'undefined') castleSpiritCooldown = window.castleSpiritCooldown;
                    beSave();
                    beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Твоё. Это твоё — ты помнишь, даже если отрекаешься. (Холод входит под кожу, как игла.) Приходи, когда научишься отличать своё от чужого. Я не повторяю дважды в одну ночь... и не прощаю пустых ответов быстро.');
                    beBtn('...', () => {
                        if (typeof showLootAlert === 'function') showLootAlert(`<b>Дух истаивает недовольно.</b><br><small>Холод не придёт два дня — загадка требует раздумий, а таймер не ждёт.</small>`);
                        beClose();
                    });
                }
            } else if (step === 6) {
                beSay('icons/spirit_past_irismond.png', '', '#9d8fd4', 'Дух Прошлого', '— Когда старик наверху пытался позвать свою богиню — я был здесь. Я стою там и сейчас. Аномалия — моя незакрытая дверь. И мальчик в её дверях — тот самый, из твоей чужой памяти.');
                beBtn('...', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 16;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «Дух из Мидлока»</b><br><small>Аномалию устроил Дух Прошлого — тот самый, что встречал вас в Мидлоке. А в чужой памяти, что он показал, — мальчик из храма. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            }
        } catch (e) { console.error('showCastleSpiritNightStep:', e); }
    };

    // --- ⑥ Дрожь над церковью: два шага (увидеть → подтвердить у Кастории) ---
    window.startCastleWindowNight = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg(window.act2ArchitectAgreed ? 'guest' : 'dorm'));
            beClear();
            beNarr('Я подолгу смотрю в запотевшее окно. Двор пуст. Над недостроенной церковью... кажется, воздух ДРОЖИТ. Тонкой рябью, как над раскалённым камнем в жаркий полдень. Или это усталость глаз? Без второй пары глаз не отличить.');
            beBtn('...', () => {
                window.castleWindowShimmer = true;
                if (typeof castleWindowShimmer !== 'undefined') castleWindowShimmer = true;
                beSave();
                if (typeof showLootAlert === 'function') showLootAlert(`<b>Дрожь над церковью...</b><br><small>Вы видите её — но не докажете. Нужен второй свидетель... или вторая запись.</small>`);
                beClose();
            });
        } catch (e) { console.error('startCastleWindowNight:', e); }
    };

    window.startCastoriaShimmer = function (clumsy) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('guest'));
            beClear();
            if (clumsy) {
                // ПРОВАЛ: прямой вопрос пугает девочку — и её слышит отец.
                beSay('icons/castoria.jpg', '', '#ffd9a0', 'Кастория', '— Пр-про церковь?.. (Отшатывается.) Папа запрещал! Вы кто такой, чтобы спрашивать?! Я ничего не видела, слышите, НИЧЕГО!');
                beBtn('...', () => {
                    beClear();
                    beSay('icons/gustav_rals.png', '', '#c0a030', 'Густав Ральс', '— (Из-за двери, ледяным тоном.) Кастория. С кем ты говоришь?.. (Вам.) Ходоки к моей дочери у нас отлавливаются быстро, работник. Очень быстро.');
                    beBtn('Отступить', () => {
                        beClose();
                        if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                    });
                });
                return;
            }
            beSay('icons/castoria.jpg', '', '#ffd9a0', 'Кастория', '— Странные звуки? (Понижает голос.) Тс-с... Папа ЗАПРЕТИЛ мне смотреть на церковь по ночам! А я один раз всё равно видела: над крышей воздух дрожал, как над самоваром! И папа записал это в дневник — он ВСЁ записывает. Про куклу писал, и про дрожь писал!');
            beBtn('...', () => {
                window.castleTruthBits = (window.castleTruthBits || 0) | 32;
                if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                beSave();
                if (typeof renderJournal === 'function') renderJournal();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Кусочек правды: «Аномалия в церкви»</b><br><small>Второй свидетель — Кастория. И запись в дневнике Густава. Дрожь над церковью — не усталость глаз. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                }
                if (typeof updateMainCards === 'function') updateMainCards();
                beClose();
            });
        } catch (e) { console.error('startCastoriaShimmer:', e); }
    };

    // --- ④ Вещицы работника → крюк → недостроенное крыло ---
    window.startCastleWorkerThings = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('dorm'));
            beClear();
            beNarr('Я перебираю вещи пропавшего работника: рубаха, пояс, гребень. Под подкладкой рубахи — самодельный КРЮК из согнутого гвоздя, а на табурете изнутри — угольная зарубка: семь чёрточек и одна зачёркнутая. Он тоже считал дни. И собирался наверх.');
            beBtn('Забрать крюк', () => {
                window.castleWorkerThingsSearched = true;
                if (typeof castleWorkerThingsSearched !== 'undefined') castleWorkerThingsSearched = true;
                beSave();
                if (typeof showLootAlert === 'function') showLootAlert(`<b>Крюк работника</b><br><small>Им можно вскрыть дверь без засова. Седьмая чёрточка — зачёркнута. Он так и не поднялся в восьмой день.</small>`);
                beClose();
            });
        } catch (e) { console.error('startCastleWorkerThings:', e); }
    };

    // --- ④ Недостроенное крыло: тело настоящего Нокса (ночь, риск) ---
    window.startCastleInfiltration = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(10, 10, 14, 0.95)");
            beClear();
            beNarr('Недостроенное крыло — туда, куда, по словам десятника, «не просят». Дверь на крюк из вещей пропавшего работника ложится, как влитая: он готовился. Внутри — запах гари и остывшего воска.');
            beBtn('Осторожно, по балкам вдоль стены', () => window.showCastleInfiltrationStep(2));
            beBtn('Быстро, пока темно', () => window.showCastleInfiltrationStep(3));
        } catch (e) { console.error('startCastleInfiltration:', e); }
    };

    window.showCastleInfiltrationStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(Я иду по балкам, ступая на широкую доску, дыша через раз. И вижу: у дальней стены — тело старика в дорогом облачении. Нокс. НАСТОЯЩИЙ Нокс. Пол рядом выжжен идеальным кругом — след чьего-то отчаянного призыва.)');
                beBtn('...', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 8;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «Нокс мёртв»</b><br><small>Настоящий Нокс умер, пытаясь призвать Гвендину. Круг выжига на полу — точка аномалии. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            } else if (step === 3) {
                beNarr('(Я суечусь — и доска под ногами предаёт меня с треском. Фонарь. Голоса. Уходить пришлось бегом, и стража теперь знает лицо.)');
                beBtn('Отступить', () => {
                    beClose();
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                });
            }
        } catch (e) { console.error('showCastleInfiltrationStep:', e); }
    };

    // --- ⑦ Порог церкви: страх чудовища (ночь, максимальный риск) ---
    window.startCastleThreshold = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('church'));
            beClear();
            beNarr('Заготовки церкви наверху — туда, где он живёт. Лестница на верхний пролёт свободна: ночь глушит даже стражу. Оттуда тянет холодом, и в этом холоде что-то ЕСТЬ.');
            beBtn('Прижаться к лесам и ждать', () => window.showCastleThresholdStep(2));
            beBtn('Выйти из укрытия', () => window.showCastleThresholdStep(4));
        } catch (e) { console.error('startCastleThreshold:', e); }
    };

    window.showCastleThresholdStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beNarr('(И он приходит. Брат Галдик — один, без свечей. Подходит к дверям недостроенной церкви... и ЗАМИРАЕТ на пороге. Рука на притолоке дрожит. Он отступает на шаг. Второй. Третий. Великий инквизитор пятится от собственной молитвенной комнаты, как от могилы.)');
                beBtn('...', () => window.showCastleThresholdStep(3));
            } else if (step === 3) {
                beSay('icons/galdik.png', '', '#d4af37', 'Брат Галдик', '— (Самому себе, едва слышно.) Не сегодня. Не сегодня... Я знаю, что ты там. Я всё равно приду.');
                beBtn('...', () => {
                    window.castleTruthBits = (window.castleTruthBits || 0) | 64;
                    if (typeof castleTruthBits !== 'undefined') castleTruthBits = window.castleTruthBits;
                    beSave();
                    if (typeof renderJournal === 'function') renderJournal();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Кусочек правды: «Галдик боится»</b><br><small>Галдик не может войти в церковь — боится аномалии сильнее, чем чего-либо на свете. Кусочков правды: ${window.castleTruthCount ? window.castleTruthCount() : 1} из 7.</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beClose();
                });
            } else if (step === 4) {
                beNarr('(Я выхожу из укрытия — и нос к носу сталкиваюсь с ним. Галдик смотрит долгую секунду. Улыбается. И уходит — не оглядываясь. От этой улыбки хуже, чем от крика.)');
                beBtn('Отойти', () => {
                    beClose();
                    if (typeof window.castleGainSuspicion === 'function') window.castleGainSuspicion();
                });
            }
        } catch (e) { console.error('showCastleThresholdStep:', e); }
    };

    // --- ЛИНА ПРИХОДИТ В ЗАМОК (после сбора 4 осколков, правка 18.10) ---
    window.castleLinaArrival = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(beCastleBg('court'));
            beClear();
            const knowsSectArr = (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
            beNarr(knowsSectArr
                ? 'Утро. Я подхожу к воротам стройки — и застываю: прямо у входа, скрестив руки, стоит ЛИНА. Из «Лишённых света». Здесь. За стенами замка Вистерионов. Она пришла ко мне.'
                : 'Утро. Я подхожу к воротам стройки — и застываю: прямо у входа, скрестив руки, стоит незнакомка с кинжалом на поясе. Здесь. За стенами замка Вистерионов. Она явно ждёт меня.');
            beBtn('...', () => window.showCastleLinaArrivalStep(2));
        } catch (e) { console.error('castleLinaArrival:', e); }
    };

    window.showCastleLinaArrivalStep = function (step) {
        try {
            beClear();
            const lIcon = 'icons/sect_lina.png';
            const lColor = '#c96a6a';
            const bartoDead = !!window.bartoDead;
            const knowsSectArr = (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
            if (step === 2) {
                let who = window.act2ArchitectAgreed ? 'зодчий' : 'работник';
                if (!knowsSectArr) {
                    beSay(lIcon, '', lColor, 'Незнакомка', '— Так это ты. Весь город шепчется: у Вистерионов завёлся безымянный ' + who + ', который слишком умеет попадать в истории. Я Лина, с окраин. У Галдика есть «свечные ножи» — его тайные люди в городе, и они тебя заметили. Я пришла первой — раньше них.');
                } else if (bartoDead) {
                    beSay(lIcon, '', lColor, 'Лина', '— (Подавленно.) Ты жив. Хорошо. Мы все тебя искали, знаешь ли. Весь город шепчется: у Вистерионов завёлся безымянный ' + who + ', который слишком умеет попадать в истории.');
                } else {
                    beSay(lIcon, '', lColor, 'Лина', '— (Оживлённо, почти с порога.) РЫЦАРЬ! Ты жив! А я к тебе пришла — прямо в логово, представляешь? Ножи слышали: у Вистерионов завёлся ' + who + ', который слишком умеет попадать в истории. Я пришла первой.');
                }
                beBtn('...', () => window.showCastleLinaArrivalStep(3));
            } else if (step === 3) {
                beSay(lIcon, '', lColor, 'Лина', '— По делу. Ты собираешься драться с Галдиком — а его свет сожжёт тебя насквозь: у тебя НОЛЬ сопротивления свету. Сегодня весь день — мне. ' + (window.act2ArchitectAgreed ? 'Твой чертёжник подождёт.' : 'Внизу, в спальне. Никаких «у меня работа»: сегодня твоя работа — выжить.'));
                beBtn('К тренировкам', () => {
                    // Флаг «Лина пришла» ставится ЗДЕСЬ (в конце сцены), а не до
                    // неё: перезагрузка посреди сцены больше не отменяет
                    // тренировки навсегда. Карточка «Тренировки Лины» в хабе
                    // замка (ui_cards.js) возвращает в хаб, если игрок закрыл
                    // его, не закончив уроки.
                    window.castleLinaArrived = true;
                    if (typeof castleLinaArrived !== 'undefined') castleLinaArrived = true;
                    beSave();
                    window.openLinaTrainingHub('castle');
                });
            }
        } catch (e) { console.error('showCastleLinaArrivalStep:', e); }
    };

    // --- ЗВОНОК ИЗГНАННОМУ (кристалл, «поработанный» Линой) ---
    window.linaCrystalCall = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            // linaCallPending гасим только после завершения тренировки
            // (showLinaTrainingCompleteStep): F5 в звонке или в хабе не должен
            // отменять обучение. Карточка «Кристалл Лины» остаётся точкой входа.
            const d = document.getElementById('dialogue-screen');
            if (d) d.classList.add('crystal-call');
            if (!beBegin()) return;
            beBg("rgba(6, 8, 20, 0.96)");
            beClear();
            const knowsSectCall = (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
            if (!knowsSectCall) {
                beSay('icons/sect_lina.png', '', '#c96a6a', '??? (хрусталь)', '— Тихо. Не вскидывайся. Это я — Лина, с окраин. Не спрашивай, как я на твой хрусталь попала: скажем так, я умею договариваться с такими вещами. Знаю, что тебя выгнали. Приходи в хижину на окраины. Тебя надо учить.');
            } else if (window.bartoDead) {
                beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина (хрусталь)', '— (Тихо.) Это я. Не спрашивай, как я на твой хрусталь попала... Я «поработала» над ним ещё при первой встрече — на всякий случай. Знаю, что тебя выгнали. Приходи в хижину. Тебя надо учить. Это теперь... всё, что я умею делать как следует.');
            } else {
                beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина (хрусталь)', '— Слышь, рыцарь! Это я. Не спрашивай, как я на твой хрусталь попала — я «поработала» над ним ещё при первой встрече, на всякий случай. Выгнали тебя — знаю. Ноги в руки и в хижину: тебя надо УЧИТЬ, пока тебя не сожгли.');
            }
            beBtn('Идти в хижину (окраины)', () => {
                beClose();
                window.openLinaTrainingHub('outskirts');
            });
        } catch (e) { console.error('linaCrystalCall:', e); }
    };

    // --- ХАБ ТРЕНИРОВОК (замок / окраины) ---
    window.openLinaTrainingHub = function (loc) {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            window.linaTrainingLoc = loc || 'castle';
            window.openTierHub('lina');
        } catch (e) { console.error('openLinaTrainingHub:', e); }
    };

    window.linaStartLesson = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg((window.linaTrainingLoc || 'castle') === 'castle' ? beCastleBg(window.act2ArchitectAgreed ? 'guest' : 'dorm') : "rgba(10, 10, 14, 0.95)");
            beClear();
            let lesson = window.linaLesson || 0;
            const lIcon = 'icons/sect_lina.png';
            const lColor = '#c96a6a';
            if (lesson === 0) {
                beSay(lIcon, '', lColor, 'Лина', '— Слушай первый урок, и слушай один раз. Свет Галдика — не «магия», которую глотает твой резист. Он проверяет СОПРОТИВЛЕНИЕ СВЕТУ. И у тебя его — НОЛЬ. Поэтому его Кольцо жжёт тебя насквозь.');
                beBtn('...', () => { beClose(); window.linaTrainingEnemy = 'light_wisp'; window.introThenBattle('light_wisp','player'); });
            } else if (lesson === 1) {
                beSay(lIcon, '', lColor, 'Лина', '— Второй урок. Свет нельзя перекричать — его можно только ВЫСТОЯТЬ. Вот осколок серафимы: он бьёт светом, как бьют бедой. Стой. Терпи. Не сдохни.');
                beBtn('...', () => { beClose(); window.linaTrainingEnemy = 'light_seraph'; window.introThenBattle('light_seraph','player'); });
            } else {
                beSay(lIcon, '', lColor, 'Лина', '— Последний урок. Доспех света — то, во что рядятся их палачи. Пробей его — и поймёшь: свет боится того, кто не боится стоять.');
                beBtn('...', () => { beClose(); window.linaTrainingEnemy = 'light_aegis'; window.introThenBattle('light_aegis','player'); });
            }
        } catch (e) { console.error('linaStartLesson:', e); }
    };

    window.linaTrainingEnd = function (won, lost) {
        try {
            window.battleState.active = false;
            window.battleState.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            beSave();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (lost) {
                    if (typeof showLootAlert === 'function') showLootAlert(`<b>«Вставай. Заново.»</b><br><small>Лина призывает тварь снова — тренировка не в счёт, пока ты не выдержал.</small>`);
                    setTimeout(() => window.startBattle(window.linaTrainingEnemy || 'light_wisp'), 1200);
                    return;
                }
                window.linaLesson = (window.linaLesson || 0) + 1;
                beSave();
                if (window.linaLesson >= 3) window.linaTrainingComplete();
                else window.openLinaTrainingHub(window.linaTrainingLoc || 'castle');
            }, 1000);
        } catch (e) { console.error('linaTrainingEnd:', e); }
    };

    window.linaTrainingComplete = function () {
        try {
            if (!beBegin()) return;
            beBg((window.linaTrainingLoc || 'castle') === 'castle' ? beCastleBg(window.act2ArchitectAgreed ? 'guest' : 'dorm') : "rgba(10, 10, 14, 0.95)");
            beClear();
            beNarr('Лина тушит ногой остатки мелового круга и смотрит мне прямо в глаза — так она смотрит только на своих.');
            beBtn('...', () => window.showLinaTrainingCompleteStep(2));
        } catch (e) { console.error('linaTrainingComplete:', e); }
    };

    window.showLinaTrainingCompleteStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '— Ты выстоял три света подряд. Значит, выстояшь и его. Отныне в тебе живёт СОПРОТИВЛЕНИЕ СВЕТУ — половина. Половина, слышишь: против его Кольца этого мало. Будешь добирать зельями и посохом.');
                beBtn('...', () => window.showLinaTrainingCompleteStep(3));
            } else if (step === 3) {
                beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '— И ещё. Варево против света варю я — купишь у меня. А навести Люциана: болтун догадался, как вшить световую стражу в посох. Мы познакомились с ним из-за тебя, между прочим. Ступай.');
                beBtn('...', () => {
                    window.linaTrained = true;
                    window.playerLightResist = 0.5;
                    window.linaCallPending = false;
                    if (typeof linaTrained !== 'undefined') linaTrained = true;
                    if (typeof playerLightResist !== 'undefined') playerLightResist = 0.5;
                    if (typeof linaCallPending !== 'undefined') linaCallPending = false;
                    beSave();
                    if (typeof renderMagic === 'function') renderMagic();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>НОВЫЙ ЭФФЕКТ: СОПРОТИВЛЕНИЕ СВЕТУ — 50%</b><br><small>Открыто в меню магии. Лина варит «Снадобье светлой стражи» (+25% на бой, 90 золота). Навестите Люциана: посох светлой стражи (+10%).</small>`);
                    }
                    if (typeof updateMainCards === 'function') updateMainCards();
                    window.openLinaTrainingHub(window.linaTrainingLoc || 'castle');
                });
            }
        } catch (e) { console.error('showLinaTrainingCompleteStep:', e); }
    };

    window.linaBuyLightward = function () {
        try {
            if (!beBegin()) return;
            beClear();
            if ((typeof window.playerGold === 'number' ? window.playerGold : 0) < 90) {
                beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '— Девяносто золотых, работник. Нет денег — иди зарабатывай: это же твоя стройка.');
                beBtn('Вернуться', () => window.openLinaTrainingHub(window.linaTrainingLoc || 'castle'));
                return;
            }
            window.playerGold -= 90;
            let inv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            inv.consumables = inv.consumables || {};
            inv.consumables['potion_lightward'] = (inv.consumables['potion_lightward'] || 0) + 1;
            beSave();
            if (typeof showLootAlert === 'function') showLootAlert(`<b>Снадобье светлой стражи</b> ×1 (−90 золота)<br><small>Выпить в бою: +25% сопротивления свету до конца боя.</small>`);
            window.openLinaTrainingHub(window.linaTrainingLoc || 'castle');
        } catch (e) { console.error('linaBuyLightward:', e); }
    };

    window.showLinaLucianHint = function () {
        try {
            if (!beBegin()) return;
            beClear();
            beSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '— Люциан. Маг из лавки в богатом квартале — «Редкости. Честно. Почти». Мы познакомились с ним из-за тебя, между прочим. Он догадался, как вшить световую стражу в посох. Навести его: скажи, что от меня.');
            beBtn('Вернуться', () => window.openLinaTrainingHub(window.linaTrainingLoc || 'castle'));
        } catch (e) { console.error('showLinaLucianHint:', e); }
    };

    // --- КВЕСТ ЛЮЦИАНА: «ПОСОХ СВЕТЛОЙ СТРАЖИ» (после тренировок Лины) ---
    window.startLucianLightStaff = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(CH3_BG.house);
            beClear();
            const lIcon = 'icons/lucian.png';
            const lColor = '#9fd8ff';
            let stage = window.lucianLightStaffStage || '';
            if (stage === '') {
                beSay(lIcon, '', lColor, 'Люциан', '— Вы?! Лина написала мне — НАСТОЯЩИМ письмом, между прочим! Световая стража в посохе — это гениально и просто: резонансная обмотка на моей... э-э... на базе. Мне нужен ПОЛОЖИТЕЛЬНЫЙ осколок-эссенция: свет на свет, понятно? Принесёте — и посох ваш.');
                beBtn('...', () => {
                    window.lucianLightStaffStage = 'active';
                    if (typeof lucianLightStaffStage !== 'undefined') lucianLightStaffStage = 'active';
                    beSave();
                    beClose();
                });
            } else if (stage === 'active') {
                let inv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                let has = inv && inv.consumables && (inv.consumables['essence_positive'] || 0) > 0;
                if (has) {
                    inv.consumables['essence_positive']--;
                    beSay(lIcon, '', lColor, 'Люциан', '— Осколок! Идеально! (Паяет, бормочет, дважды роняет пинцет.) Готово! «Посох светлой стражи» — носите ЭКИПИРОВАННЫМ: плюс десять к световому сопротивлению, всегда. И скажи Лине... что я не болтун. Я изобретатель.');
                    beBtn('...', () => {
                        // Чеклист 3.10 (16.10): отдельный флаг — больше НЕ
                        // перетирает staffEnchant ('minor'/'order3'/'student').
                        window.lightwardStaff = true;
                        if (typeof lightwardStaff !== 'undefined') lightwardStaff = true;
                        window.lucianLightStaffStage = 'done';
                        if (typeof lucianLightStaffStage !== 'undefined') lucianLightStaffStage = 'done';
                        beSave();
                        if (typeof renderMagic === 'function') renderMagic();
                        if (typeof showLootAlert === 'function') showLootAlert(`<b>Посох светлой стражи</b><br><small>Экипирован: +10% сопротивления свету (видно в меню магии). Эффект Люциана.</small>`);
                        beClose();
                    });
                } else {
                    beSay(lIcon, '', lColor, 'Люциан', '— Положительная эссенция! Одна штука. Их выбивают из светлых тварей в лесах — или купите у старика-алхимика. Я пока... доработаю обмотку.');
                    beBtn('...', () => beClose());
                }
            } else {
                beClose();
            }
        } catch (e) { console.error('startLucianLightStaff:', e); }
    };

    // Перехват визитов к Люциану: после тренировок Лины карточка лавки
    // открывает квест посоха, пока он не выполнен.
    (function () {
        const origLucian = window.ch3LucianClick;
        if (typeof origLucian !== 'function') return;
        window.ch3LucianClick = function () {
            if (window.linaTrained && window.lucianLightStaffStage !== 'done' &&
                !(typeof battleState !== 'undefined' && battleState && battleState.active)) {
                window.startLucianLightStaff();
                return;
            }
            return origLucian.apply(this, arguments);
        };
    })();

    // === Лина приходит и к архитектору (любой ярус замка; порог — 4 осколка) ===
    // Флаг castleLinaArrived ставится В КОНЦЕ сцены (showCastleLinaArrivalStep),
    // а не здесь: перезагрузка посреди сцены не должна «съедать» тренировки.
    const __origOpenTierHub = window.openTierHub;
    window.openTierHub = function (tier) {
        try {
            if (tier !== 'lina' && window.castleRiddleDeadline && window.castleTruthCount &&
                window.castleTruthCount() >= 4 &&
                !window.castleLinaArrived && !window.linaTrained) {
                window.castleLinaArrival();
                return;
            }
        } catch (eT) { console.error(eT); }
        return __origOpenTierHub(tier);
    };

    // === ВЕТКА АРХИТЕКТОРА (06.10, канон): барон с Люцианом дают учебники
    // (манеры + архитектура Галмонда), изучение, ЭКЗАМЕН у барона — 6 вопросов,
    // 3 ПОПЫТКИ; провал всех = ветка закрыта («из избавителя аристократа не
    // выйдет»), успех = презентация Эвглена в замке; учебники барон забирает
    // («скандал будет, если аристократ-зодчий ходит с букварями»). ===

    window.archExamData = [
        { q: 'Вопрос первый. Вы входите в залу, и вас одновременно приветствуют граф и его слуга. Кому вы кланяетесь первым?',
          opts: ['Слуге — он первый меня заметил', 'Графу — старшему по положению', 'Никому — архитектор выше придворного этикета'],
          right: 1,
          fix: 'Откройте том о манерах: ПЕРВЫМ приветствуют старшего по положению — даже если младший заметил вас раньше. Слуга поймёт. Граф — запомнит.' },
        { q: 'Вопрос второй. Свод храма начал распирать стену в стороны. Что вы делаете?',
          opts: ['Стягиваю стену скобами и молюсь Гвендине', 'Ставлю контрфорс — он примет распор на себя', 'Перекладываю стену заново, пока не рухнула'],
          right: 1,
          fix: 'Откройте том о зодчестве: распор свода принимает КОНТРФОРС. Если стена отошла — подпирают контрфорсом, а не саму стену. Стена — следствие, распор — причина.' },
        { q: 'Вопрос третий. Где ставят окно-розу в храмах Гвендины?',
          opts: ['На восток — первый свет богини ложится на алтарь', 'На юг — так больше света на весь день', 'На север — ровное освещение без бликов'],
          right: 0,
          fix: 'Том о зодчестве, страница первая: окно-роза смотрит на ВОСТОК. Первый свет Гвендины ложится на алтарь — всё остальное освещение для её дома суетно.' },
        { q: 'Вопрос четвёртый. Вы кланяетесь дяде графа: он старший по крови, но чином ниже вас. Какой поклон вы выберете?',
          opts: ['Лёгкий наклон головы — он младше по чину', 'Поясной поклон — он старший по крови', 'Полный поклон — вежливость прежде всего'],
          right: 1,
          fix: 'Том о манерах, правило первое: поклон соразмерен положению. Старшим по крови — ПОЯСНОЙ поклон, даже если чином он ниже. Лёгкий наклон — равным, полный — только сюзерену.' },
        { q: 'Вопрос пятый. Граф принимает ваш поклон. Куда смотрит ваш взгляд?',
          opts: ['В пол — взгляд при поклоне опущен', 'Ему в глаза — глядеть в глаза старшему первым почтенно', 'За его плечо — так видна реакция свиты'],
          right: 0,
          fix: 'Том о манерах, правило третье: взгляд при поклоне — в ПОЛ. Глядеть старшему в глаза первым — вызов, а не почтение.' },
        { q: 'Вопрос шестой. Вы ставите несущую арку над алтарём. На какой раствор её садите?',
          opts: ['На сырой — он липче, арка встанет крепче', 'На сырой, если свод лёгкий — храм невелик', 'Несущие арки не ставят на сырой раствор'],
          right: 2,
          fix: 'Том о зодчестве, правило третье: несущие арки не ставят на СЫРОЙ раствор — раствор слабее камня, арка ляжет неровно и треснет по шву.' }
    ];

    window.startArchLessons = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg(CH3_BG.house);
            beClear();
            if (window.archExamFailed) {
                beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— Вы ещё здесь? Мы всё решили: из избавителя «аристократа» не выйдет. Мессир Блэксвит ждёт, каменщик.');
                beBtn('Выйти', () => beClose());
                return;
            }
            if (!window.archBooksGiven) {
                beSay('icons/lucian.png', '', '#9fd8ff', 'Люциан', '— Нашёл! Оба тома: «Хорошие манеры» — там всё про поклоны, взгляды и кто кому что должен; и «Архитектура Галмонда» — правила зодчих, старее самого королевства. Читайте. ПЕРЕчитывайте. Барон будет спрашивать со строгостью экзаменатора Гвендины.');
                beBtn('...', () => window.showArchStep(2));
            } else {
                window.showArchStudyMenu();
            }
        } catch (e) { console.error('startArchLessons:', e); }
    };

    window.showArchStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— И имя. В списки замка впишут «безымянного мага» — беды не миновать. Представитесь ЭВГЛЕНОМ. Звучит как фамилия из старой гильдии зодчих — с таких грамот всё и начинается. Возьмите тома, изучите — и когда будете готовы, я приму экзамен. ТРИ попытки. Потом — никак.');
                beBtn('...', () => window.showArchStep(3));
            } else if (step === 3) {
                beHero('— Три попытки на два тома знаний. Справедливо. Что будет, если я провалюсь?');
                beBtn('...', () => window.showArchStep(4));
            } else if (step === 4) {
                beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— Тогда, видимо, из избавителя «аристократа» не выйдет. Останется идти к Мессиру и таскать кирпичи. (Протягивает тома.) Возьмите.');
                beBtn('Взять учебники', () => {
                    window.archBooksGiven = true;
                    if (typeof archBooksGiven !== 'undefined') archBooksGiven = true;
                    let inv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                    inv.consumables = inv.consumables || {};
                    inv.consumables['arch_book_maners'] = (inv.consumables['arch_book_maners'] || 0) + 1;
                    inv.consumables['arch_book_build'] = (inv.consumables['arch_book_build'] || 0) + 1;
                    beSave();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Учебники архитектора</b> ×2<br><small>«Хорошие манеры» и «Архитектура Галмонда» — в инвентаре. Изучайте через карточку «Уроки архитектора».</small>`);
                    }
                    beClose();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof renderInventory === 'function') renderInventory();
                });
            }
        } catch (e) { console.error('showArchStep:', e); }
    };

    window.showArchStudyMenu = function () {
        try {
            if (!beBegin()) return;
            beBg(CH3_BG.house);
            beClear();
            beNarr('Кабинет барона: оба тома разложены на столе, Люциан переминается у двери, барон ждёт с видом человека, у которого весь день в запасе — и половина уже ушла.');
            beBtn('Изучить: Хорошие манеры', () => window.showArchStudy(1));
            beBtn('Изучить: Архитектура Галмонда', () => window.showArchStudy(2));
            beBtn('Сдать экзамен барону', () => window.startArchExam());
            beBtn('Выйти', () => beClose());
        } catch (e) { console.error('showArchStudyMenu:', e); }
    };

    window.showArchStudy = function (book) {
        try {
            beClear();
            if (book === 1) {
                beSay('icons/lucian.png', '', '#9fd8ff', 'Люциан (читает вслух)', '— «Правило первое: поклон соразмерен положению. Лёгкий наклон головы — равным. Поясной — старшим по крови. Полный — только сюзерену.» ... «Правило второе: первым приветствуют старшего по положению, даже если младший заметил тебя раньше.» ... «Правило третье: взгляд при поклоне — в пол. Глядеть в глаза старшему первым — вызов.»');
                beBtn('...', () => window.showArchStudyMenu());
            } else {
                beSay('icons/lucian.png', '', '#9fd8ff', 'Люциан (читает вслух)', '— «Правило первое: окно-роза храмов Гвендины ставится на восток — первый свет богини ложится на алтарь.» ... «Правило второе: распор свода принимает контрфорс. Если стена отошла — подпирают контрфорсом, а не саму стену.» ... «Правило третье: несущие арки не ставят на сырой раствор — раствор слабее камня, арка ляжет неровно и треснет по шву.»');
                beBtn('...', () => window.showArchStudyMenu());
            }
        } catch (e) { console.error('showArchStudy:', e); }
    };

    window.startArchExam = function () {
        try {
            if (window.archExamDone) { beClose(); return; }
            beClear();
            beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— Экзамен. Шесть вопросов. Одна ошибка — попытка сгорела. (Смотрит на вас поверх тома.) Попытка ' + ((window.archExamAttempts || 0) + 1) + ' из 3.');
            beBtn('...', () => window.showArchExamQ(0));
        } catch (e) { console.error('startArchExam:', e); }
    };

    window.showArchExamQ = function (qi) {
        try {
            beClear();
            let cur = window.archExamData[qi];
            if (!cur) { window.archExamPass(); return; }
            beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— ' + cur.q);
            cur.opts.forEach((o, idx) => {
                beBtn(o, () => {
                    if (idx === cur.right) {
                        if (qi + 1 >= window.archExamData.length) window.archExamPass();
                        else window.showArchExamQ(qi + 1);
                    } else {
                        window.archExamFail(cur.fix);
                    }
                });
            });
        } catch (e) { console.error('showArchExamQ:', e); }
    };

    window.archExamFail = function (fix) {
        try {
            window.archExamAttempts = (window.archExamAttempts || 0) + 1;
            if (typeof archExamAttempts !== 'undefined') archExamAttempts = window.archExamAttempts;
            beClear();
                beSay('icons/baron_steizer_angry.png', '', '#d4af37', 'Барон Штейзер', '— (Холодно.) Неверно. ' + fix);
            beBtn('...', () => {
                beClear();
                if (window.archExamAttempts >= 3) {
                    window.archExamFailed = true;
                    if (typeof archExamFailed !== 'undefined') archExamFailed = true;
                    window.act2ArchitectAgreed = false;
                    if (typeof act2ArchitectAgreed !== 'undefined') act2ArchitectAgreed = false;
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    beSay('icons/baron_steizer_angry.png', '', '#d4af37', 'Барон Штейзер', '— Три попытки. Три. (Закрывает том.) Видно, из избавителя «аристократа» не выйдет — я ошибся в вас, и Люциан ошибся. Остаётся идти к Мессиру Блэксвиту и устраиваться каменщиком. По крайней мере, там платят честные тридцать пять.');
                    beBtn('Выйти', () => {
                        beClose();
                        if (typeof showLootAlert === 'function') {
                            showLootAlert(`<b>Путь архитектора закрыт</b><br><small>Три проваленные попытки. Контора Мессира Блэксвита по-прежнему принимает — путь каменщика открыт.</small>`);
                        }
                        if (typeof updateMainCards === 'function') updateMainCards();
                    });
                } else {
                    beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— Попытка ' + window.archExamAttempts + ' из 3 сгорела. У вас остались ещё. Читайте тома — вопрос вам всё равно зададут тот же.');
                    beBtn('...', () => window.showArchStudyMenu());
                }
            });
        } catch (e) { console.error('archExamFail:', e); }
    };

    window.archExamPass = function () {
        try {
            beClear();
            window.archExamDone = true;
            if (typeof archExamDone !== 'undefined') archExamDone = true;
            if ((window.archExamAttempts || 0) === 0 && window.playerInventory && Array.isArray(window.playerInventory.equip) && !window.playerInventory.equip.includes('seal_architect')) {
                window.playerInventory.equip.push('seal_architect');
                if (typeof showLootAlert === 'function') showLootAlert(`<b>Экзамен сдан с первой попытки!</b><br><br><b>Печать Зодчего</b> — барон не скупится. Добавлена в инвентарь.`);
            }
            beSave();
                            beSay('icons/baron_steizer_joy.png', '', '#d4af37', 'Барон Штейзер', '— (Долго молчит, потом захлопывает том.) Хм. А Люциан был прав насчёт вас. Слушайте главное: вы входите в замок как ЭВГЛЕН — странствующий архитектор из старой гильдии зодчих. Я представляю вас лично. Учебники — мне: скандал будет, если аристократ-зодчий ходит с букварями под мышкой.');
            beBtn('...', () => window.showArchPresentStep(2));
        } catch (e) { console.error('archExamPass:', e); }
    };

    window.showArchPresentStep = function (step) {
        try {
            beClear();
            if (step === 2) {
                // Представление замку идёт во дворе замка — игрок уже не в
                // богатом районе: без смены хаб после сцены оставался rich.
                window.irismondDistrict = 'castle';
                if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'castle';
                if (typeof updateMainCards === 'function') updateMainCards();
                beNarr('(Утро. Леса замка гудят — и расступаются: по двору идёт БАРОН, а рядом — я, под чужим именем. Десятник Горм щурится из-за кладки. У подножия лестницы меня уже ждёт Елена Вистерион — спина прямая, взгляд взвешивающий.)');
                beBtn('...', () => window.showArchPresentStep(3));
            } else if (step === 3) {
                beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— Госпожа Вистерион. ЭВГЛЕН — странствующий архитектор из старой гильдии зодчих. Люциан за него ручается, я — ручаюсь вдвойне. Дом ваш недостроен, а свод вашей церкви заслуживает лучшего из живых.');
                beBtn('...', () => window.showArchPresentStep(4));
            } else if (step === 4) {
                beSay('icons/elena_visterion.png', '', '#d8b4fe', 'Елена Вистерион', '— Эвглен... (Оглядывает вас с головы до ног, но мягче, чем работника.) Гильдия зодчих давно не присылала нам живых мастеров. Покои вам дадут в гостевом крыле. Стройка — внизу, храм — наверху. Гвендина видит каждый камень, зодчий.');
                beBtn('...', () => window.showArchPresentStep(5));
            } else if (step === 5) {
                beSay('icons/baron_steizer.png', '', '#d4af37', 'Барон Штейзер', '— (Тихо, вам.) Последнее. Родня Вистерионов — опасные люди, и я не о кирпичах. Деду не верьте, брата с сестрой — тем более. Ведите ухо востро, Эвглен. (Громче.) Учебники сюда, зодчий. Мне. — И не благодарите.');
                beBtn('Отдать учебники', () => {
                    let inv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                    if (inv.consumables) {
                        delete inv.consumables['arch_book_maners'];
                        delete inv.consumables['arch_book_build'];
                    }
                    // Архитектору предупреждение Алисии не показывается (его карточка
                    // доступна только каменщику), но дорога к замку требует этот флаг.
                    // Каменщику не ставим его здесь — он ещё должен увидеть саму сцену.
                    if (!window.act2MasonEnrolled) {
                        window.act2AliciaWarned = true;
                        if (typeof act2AliciaWarned !== 'undefined') act2AliciaWarned = true;
                    }
                    beSave();
                    if (typeof updateMainCards === 'function') updateMainCards();
                    if (typeof renderInventory === 'function') renderInventory();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>ВЫ — ЭВГЛЕН, АРХИТЕКТОР ЗАМКА</b><br><small>Покои в гостевом крыле ждут. Учебники барон забрал — «скандал будет». И его последнее слово о родне: держите ухо востро.</small>`);
                    }
                    beClose();
                });
            }
        } catch (e) { console.error('showArchPresentStep:', e); }
    };

})();
