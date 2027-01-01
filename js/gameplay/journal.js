// ==========================================
// ЖУРНАЛ ТЕКУЩИХ ЗАДАНИЙ (js/gameplay/journal.js)
// Плашка «Текущие задания» во вкладке заданий: разделы «Сюжет» и «Побочные».
// Записи ВЫЧИСЛЯЮТСЯ из уже сохранённых сюжетных флагов, а не хранятся
// отдельным списком — поэтому старые сейвы подхватываются без миграции
// и плашка не может разойтись с реальным состоянием игры.
//
// Порядок цепочки сверен с маршрутизатором сюжета:
// бандит -> староста -> 3 слабых мертвеца -> 6 элитных (последний Некромант,
// он и есть финал 1-й главы) -> прощание со старостой и огненная вставка ->
// Мидлок: дух руин -> Алисия -> 2 духа -> центр -> 3 аристократа ->
// кровопийца -> Жерар (конец 2-й главы). Ратуша в цепочку НЕ входит:
// постройка деревни ни чем не гейтится и живёт в «Побочных».
// ==========================================

// Все сюжетные флаги объявлены через var в js/state.js, значит лежат на window.
window.journalFlag = function(name, fallback) {
    return (typeof window[name] !== 'undefined' && window[name] !== null) ? window[name] : fallback;
};

window.journalEliteBosses = function() {
    if (typeof eliteUndead !== 'undefined' && Array.isArray(eliteUndead)) return eliteUndead;
    if (Array.isArray(window.eliteUndead)) return window.eliteUndead;
    return [];
};

// Сюжетная цепочка: запись видна, только пока все предыдущие выполнены.
window.journalMainChain = [
    {
        id: 'm_bandit', title: 'Деревня в страхе',
        text: 'Бандит-маг обосновался у деревни. Найдите его и положите этому конец.',
        done: () => window.journalFlag('banditDefeated', false)
    },
    {
        id: 'm_elder', title: 'Слово старосты',
        text: 'Поговорите со старостой: он расскажет, чем деревня может ответить беде.',
        done: () => window.journalFlag('beastHuntingUnlocked', false)
    },
    {
        id: 'm_undead', title: 'Туман сгущается',
        text: () => `Одолейте слабых мертвецов в пустоши — старейшины говорят, из тумана выходит кто-то посильнее.<br>Слабые мертвецы: ${window.journalFlag('weakUndeadKilled', 0)} / 3`,
        done: () => window.journalFlag('elitePhaseActive', false) || window.journalFlag('currentEliteBossIndex', 0) > 0
    },
    {
        id: 'm_elite', title: 'Элитная фаза',
        text: () => {
            const idx = window.journalFlag('currentEliteBossIndex', 0);
            const bosses = window.journalEliteBosses();
            const next = bosses[idx] ? bosses[idx].name : 'следующий элитный мертвец';
            return `Элитные мертвецы вышли из тумана. Одолейте всех шестерых — последним вас ждёт Некромант.<br>Сейчас: ${next} (${idx} / 6)`;
        },
        done: () => window.journalFlag('currentEliteBossIndex', 0) >= 6 || window.journalFlag('chapter1Complete', false)
    },
    {
        id: 'm_farewell', title: 'Прощание с деревней',
        text: () => window.journalFlag('burningVillageActive', false)
            ? 'Деревня в огне! Разберитесь с пожаром, прежде чем думать о дороге.'
            : 'Некромант повержен, деревня спасена. Староста хочет проститься — и дорога к руинам Мидлока открыта.',
        done: () => window.journalFlag('midlockIntroDone', false)
    },
    {
        id: 'm_spirit', title: 'Тщедушный дух',
        text: 'В руинах Мидлока неупокоенный дух. Найдите его и развоплотите.',
        done: () => window.journalFlag('midlockSpiritDefeated', false)
    },
    {
        id: 'm_girl', title: 'Чужая в руинах',
        text: 'По Мидлоку ходит кто-то ещё. Найдите незнакомку.',
        done: () => window.journalFlag('girlEncounterDone', false)
    },
    {
        id: 'm_alicia', title: 'Путь в Ирисмунд',
        text: () => `Алисия поведёт вас в столицу, но сначала — добить остатки нежити.<br>Тщедушные духи: ${window.journalFlag('spiritsKilledForAlicia', 0)} / 2`,
        done: () => !window.journalFlag('aliciaQuestActive', false)
    },
    {
        id: 'm_center', title: 'В сердце Мидлока',
        text: () => window.journalFlag('aliciaWaitingInMidlock', false)
            ? 'Алисия хочет обсудить план — найдите её в Мидлоке.'
            : 'Центр города закрыт. Алисия знает, что делать, — поговорите с ней.',
        done: () => window.journalFlag('midlockCenterUnlocked', false)
    },
    {
        id: 'm_aristocrats', title: 'Гордыня знати',
        text: () => `Убейте духов-аристократов в центре Мидлока и поглотите их эктоплазму.<br>Духи-аристократы: ${window.journalFlag('aristocratsKilled', 0)} / 3`,
        done: () => window.journalFlag('aristocratsKilled', 0) >= 3
    },
    {
        id: 'm_bloodsucker', title: 'Кровопийца',
        text: 'В Мидлоке объявился кровосос. Уничтожьте его.',
        done: () => window.journalFlag('bloodsuckerDefeated', false)
    },
    {
        id: 'm_gerard', title: 'Ратуша Мидлока',
        text: () => {
            if (!window.journalFlag('gerardTownHallUnlocked', false)) return 'Следы ведут к Ратуше Мидлока. Выясните, кто там обосновался.';
            if (!window.journalFlag('atTownHallGates', false)) return 'Ратуша открыта. Доберитесь до её ворот.';
            if (!window.journalFlag('townHallIllusionDone', false)) return 'У ворот Ратуши что-то не так. Развейте наваждение.';
            return 'Жерар Лагар перед вами. Покончите с ним.';
        },
        done: () => window.journalFlag('gerardDefeated', false)
    },
    // === Глава 3 «Ирисмунд»: сюжетная цепочка части 1 ===
    {
        id: 'm_irismond', title: 'Путь на восток',
        text: 'Ирисмунд — последний обитаемый город востока Галмонда. Отправляйтесь туда с Алисией.',
        done: () => window.journalFlag('irismondIntroDone', false) || !!window.journalFlag('irismondGateResult', '')
    },
    {
        id: 'm_irismond_gates', title: 'Ворота Ирисмунда',
        text: () => window.journalFlag('irismondGateResult', '') === 'exiled'
            ? 'Стража вышвырнула вас за ворота. Прямой путь закрыт — но город не единственная дорога.'
            : 'Досмотр на воротах. Стражи-инквизиторы решают, пустить ли вас в город.',
        done: () => !!window.journalFlag('irismondGateResult', '')
    },
    {
        id: 'm_manor', title: 'Дом Ирисмундов',
        text: 'В богатом квартале — дом Алисии. Няня её детства встречает гостей... и боится за больного графа.',
        done: () => window.journalFlag('manorIntroDone', false)
    },
    {
        id: 'm_medicine', title: 'Запретное лекарство',
        text: () => window.journalFlag('nannyQuestMedicineDelivered', false)
            ? 'Бальзам доставлен — но хворь графа не отступила: за ней тянется новая тайна («Тень над графом»).'
            : 'Молитвы инквизиции не берут хворь графа. Няня просит тайно раздобыть запретный бальзам из теневых эссенций.',
        // Бальзам мог быть и пропущен (мягкий дедлайн бала) — тогда арка
        // закрывается самим балом, иначе цепочка сюжета застревает навсегда.
        done: () => window.journalFlag('nannyQuestMedicineDelivered', false) || window.journalFlag('ballHeld', false)
    },
    {
        id: 'm_count_cure', title: 'Тень над графом',
        text: () => {
            const st = window.journalFlag('countCureStage', '');
            switch (st) {
                case 'balm': return 'Граф Ирисмунд месяц не встаёт и тает день за днём. Нужен запретный бальзам из теневых эссенций: варит его старый алхимик на окраинах, но дверь заперта, а записка на ней ведёт к хижине изгоев. Разберитесь с сектантами на окраинах — потом вернитесь к алхимику.';
                case 'diagnosis': return 'Элеонора слышала странное: будто свет «забирает силы» графа. Старый алхимик чует Сумрачную Чахотку — нужен образец дыхания графа, чтобы подтвердить.';
                case 'lowerOpen': return 'Образец дыхания у вас. Алхимик отправляет к своему ученику Лориану — тот ушёл в Нижний Ирисмунд.';
                case 'lorianMet': return 'Лориан высокомерен и не верит «графским прихвостням». Соберите доводы — или надавите.';
                case 'phial': return 'Диагноз поставлен: Сумрачная Чахотка, виноватых нет. Дожмите Лориана — оба довода или весомая угроза.';
                case 'lorianAgreed': return 'Лориан согласен помочь. Ночью спуститесь в цистерны под Нижним Ирисмундом — там завёлся глоук, при нём растёт сумеречник.';
                case 'duskcap': return 'Сумеречник добыт. Сварите «Снадобье для графа» в меню алхимии — и отнесите Элеоноре.';
                case 'cureBrewed': return 'Снадобье сварено. Отнесите его Элеоноре в дом Ирисмундов.';
                default: return 'Граф Ирисмунд болен — и молитвы ему не помогают.';
            }
        },
        done: () => window.journalFlag('countRisen', false) || window.journalFlag('ballHeld', false)
    },
    {
        id: 'm_ball', title: 'Бал-маскарад',
        text: () => {
            const ball = window.journalFlag('ballDay', 0);
            const announced = window.journalFlag('ballAnnounced', false);
            // Отсчёт — только после объявления. Иначе журнал обещал бал,
            // на который ещё не пришло приглашение (ballDay ставит бальзам).
            if (!announced || ball <= 0) {
                return 'Дом Ирисмундов готовит бал-маскарад — приглашение ещё не пришло.';
            }
            const day = window.journalFlag('ch3DayCount', 1) || 1;
            const left = Math.max(0, ball - day);
            if (window.journalFlag('countRisen', false)) {
                const leftTxt = left > 0 ? ': осталось ' + left + ' дн.' : ' — он уже объявлен';
                return `Граф на ногах — дом Ирисмундов готовит бал-маскарад${leftTxt}. Инквизиция тоже будет на балу.`;
            }
            if (left <= 0) {
                return 'Бал-маскарад в доме Ирисмундов — сегодня. Граф так и не встал: приём пройдёт без него.';
            }
            return `Бал-маскарад в доме Ирисмундов — до него ${left} дн. Граф ещё не встал, но приём уже объявлен. Инквизиция тоже будет на балу.`;
        },
        // БАГ (аудит 20.10): done считался по ballHeld — а его ставит и мягкий
        // дедлайн (бал перенесён, но НЕ сыгран). Тогда бал исчезал из журнала
        // как цель, хотя акт 2 начинается только после сыгранного бала
        // (ballAct1Done). Ориентируемся на ballAct1Done.
        done: () => window.journalFlag('ballAct1Done', false)
    },
    // === АКТ 2: проникновение в недостроенный замок Вистерионов (04.10) ===
    {
        id: 'm_act2_castle', title: 'Всеми правдами и неправдами',
        text: () => {
            const bits = window.castleTruthBits || 0;
            let lead = '';
            if (window.castleRiddleDeadline && !window.castleExpelled && !window.act2FinaleDone
                && (typeof window.castleTruthCount === 'function' ? window.castleTruthCount() : 0) < 4) {
                const daysLeft = Math.max(0, 16 - (typeof window.castleArcDay === 'function' ? window.castleArcDay() : 1));
                const dd = daysLeft % 10, dh = daysLeft % 100;
                const dayW = (dd === 1 && dh !== 11) ? 'день' : ((dd >= 2 && dd <= 4 && (dh < 12 || dh > 14)) ? 'дня' : 'дней');
                lead = 'До изгнания из замка: <b>' + daysLeft + ' ' + dayW + '</b> — нужно собрать хотя бы 4 куска правды.<br>';
            }
            // Кусочки правды: что уже найдено + куда смотреть за следующим.
            const shards = [
                [1, 'Подслушанный разговор Елены и Фортаса о тайне Нокса'],
                [2, 'Семья Вистерион держит молчание о тайне Нокса'],
                [4, 'Нокс Вистерион — фальшивка: его кормят и греют, как куклу'],
                [8, 'Настоящий Нокс мёртв'],
                [16, 'Дух из Мидлока поселился в замке'],
                [32, 'Над церковью дрожит свет — аномалия'],
                [64, 'Брат Галдик боится заготовок церкви']
            ];
            const found = shards.filter(s => bits & s[0]).map(s => '• ' + s[1]);
            const missing = shards.filter(s => !(bits & s[0]));
            const hints = { 1: 'подслушать у двери покоев Вистерион (или расспросить Горма зодчим)', 2: 'доработать до 3-й смены у основания — сцена с Галдиком у десятника (или показать план Елене зодчим)', 4: 'прочитать дневник в гостевых покоях', 8: 'проникнуть в недостроенное крыло ночью (крюк из вещей рабочего)', 16: 'ночью в спальне рабочих (холод и кольцо)', 32: 'ночью вглядеться в окно над церковью', 64: 'подняться к заготовкам церкви' };
            let note = 'Правда замка: ' + found.length + '/7' + (found.length ? '<br>' + found.join('<br>') : '') + '<br>' + (missing.length ? 'Следующее: ' + hints[missing[0][0]] + '.<br>' : '<b>Ответ надо искать в церкви.</b><br>');
            if (window.castleTruthCount && window.castleTruthCount() >= 4) {
                const list = [];
                if (bits & 1) list.push('Подслушанный разговор: Елена и Фортас прячут тайну Нокса и боятся гнева брата Галдика.');
                if (bits & 2) list.push('Вистерионы связаны между собой и с тайной Нокса — род держит молчание.');
                if (bits & 4) list.push('Нокс Вистерион — фальшивка: его кормят и греют, как куклу.');
                if (bits & 8) list.push('Настоящий Нокс мёртв — в покоях остаётся только кукольный уход.');
                if (bits & 16) list.push('Дух из Мидлока поселился в замке: холод, ледяное кольцо, чужая память.');
                if (bits & 32) list.push('Над недостроенной церковью дрожит свет — там аномалия.');
                if (bits & 64) list.push('Сам брат Галдик пятится от заготовок церкви — он боится.');
                return lead + note + 'Картина собрана.<br>' + list.map(s => '• ' + s).join('<br>');
            }
            if (window.journalFlag('act2ArchitectAgreed', false)) return lead + note + 'Штейзер и Люциан представят вас замку официальным гостем — странствующим архитектором, очарованным гибридом церкви и замка. Вас будут экзаменовать: без знаний не обойтись.';
            if (window.journalFlag('act2MasonEnrolled', false)) return lead + note + 'Вы записаны каменщиком через контору Мессира Блэксвита в Нижнем городе. Днём работайте у основания башни — это тратит день арки и приносит жалованье; ночевать ложитесь в койке в спальне рабочих. В свободные часы обходите ярусы: спальню, покои семьи Вистерион, гостевые комнаты, церковь. Разговоры, ночёвки и находки дают осколки правды (собрано ' + (typeof window.castleTruthCount === 'function' ? window.castleTruthCount() : 0) + ' из 7). Дорога до покоев Галдика будет долгой.';
            return lead + 'Галдик гнездится в недостроенном замке Вистерионов. Два пути: тихий — устроиться каменщиком (контора Мессира Блэксвита в Нижнем городе: на работника не смотрят, но многое закрыто), или дерзкий — явиться официально, странствующим архитектором, которому интересна сама механика возведения замка-церкви: с вас потребуют знания, а без связей (барон Штейзер или Люциан) вас даже не выслушают.';
        },
        done: () => !!window.act2FinaleDone
    },
    // === АКТ 3: погоня на крыше храма (09.10, уточнение) ===
    {
        id: 'm_act3_hunt', title: 'Брат Галдик',
        text: () => {
            if (window.act3FailedEntry) {
                if (window.act3PairDone || window.act3MarmasDone) return 'Оба Галдика повержены — и тот, что настоящий, и тот, кто играл его роль.';
                return 'Галдик обезумел и жжёт город. Он на лесах недостроенного собора' + (window.act3FailedStage === 'church' ? ' — и он не один' : '') + '.';
            }
            if (window.act3RiddleEntry) {
                if (window.act3MarmasRunDone) return 'Обезумевший Галдик ждёт наверху — на лесах недостроенного собора. Поднимайтесь к нему.';
                if (window.act3HutSceneDone) return 'Путь лежит к замку: Галдик ждёт наверху, на лесах недостроенного собора. Мармас пытается его достучаться.';
                return 'Галдик обезумел и жжёт город. Спускайтесь в залитый светом Ирисмунд и ищите путь к нему.';
            }
            if (window.act3MarmasDone) return 'Тот, кто играл брата Галдика, мёртв — обезумевший Галдик убил его и вызвал ливень. Брат ждёт на крыше храма.';
            return 'Брат Галдик ушёл через пролом недостроенной пристройки. Кто-то ждёт на крыше храма. Поднимитесь туда.';
        },
        done: () => !!window.act3FinaleDone
    }
];

// Побочные записи: у каждой своё условие появления и свой текст статуса.
window.journalSideEntries = [
    {
        id: 's_skins', title: 'Помощь старосте',
        visible: () => {
            const q = (window.quests || []).find(item => item.id === 'q_elder_skins');
            return !!q && !q.claimed;
        },
        text: () => {
            const q = (window.quests || []).find(item => item.id === 'q_elder_skins');
            return `Отдайте старосте шкуры зверей для обмена.<br>Шкуры: ${q ? q.current : 0} / ${q ? q.target : 3}`;
        }
    },
    {
        id: 's_townhall', title: 'Отстроить деревню',
        visible: () => window.journalFlag('beastHuntingUnlocked', false) && !window.journalFlag('townHallRebuilt', false),
        text: () => 'Носите старосте шкуры: он выменяет на них древесину и камень. Деревне нужны Ратуша, Лесопилка и Каменоломня.'
    },
    {
        id: 's_crystal_call', title: 'Входящий зов',
        // Зов 2-й главы гаснет навсегда с падением Жерара (конец гл. 2) —
        // вместе с линией магослова.
        visible: () => window.journalFlag('elderCrystalCallReceived', false) && !window.journalFlag('elderAmuletDialogueDone', false) && !window.journalFlag('gerardDefeated', false),
        text: () => 'Хрусталь связи тёплый — староста пытается дозваться. Ответьте ему.'
    },
    {
        id: 's_fire_rumors', title: 'Слухи о пожаре',
        // Обещание старосты из вставки «Огонь в деревне» живёт до ЕГО собственного
        // зова в 3-й главе: звонок по кристаллу (гл. 2) — другой звонок, он не гасит
        // слухи. Гаснут слухи только когда староста дозвался по делу (ch3) или
        // рассказал всё (finishCh3ElderCall чистит elderInfoPending).
        visible: () => window.journalFlag('elderInfoPending', false) && !window.journalFlag('ch3ElderCallPending', false) && !window.journalFlag('ch3ElderCallDone', false),
        text: () => 'Юноша, что ходит сквозь огонь, и маг воды из ниоткуда. Дождаться, пока староста соберет информацию — он выйдет на связь через хрусталь.'
    },
    {
        id: 's_galdik_top', title: 'Галдик на самом верху',
        // День 1 каменщика (канон 05.10): Кастория выдала, где гнездится Галдик.
        visible: () => window.journalFlag('castleGaldikTopKnown', false),
        text: () => 'Брат Галдик молится в строящейся на самом верху церкви и ни с кем не разговаривает. Интересно, можно ли туда попасть?'
    },
    {
        id: 's_suspicion', title: 'Подозрения',
        // Механика подозрений (канон 05.10): 3 из 3 = изгнание со стройки
        // (акт 3 с изменённой кат-сценой, правда о Галдике недостижима).
        visible: () => (window.castleSuspicion || 0) > 0,
        text: () => ((window.castleSuspicion || 0) >= 3 || window.journalFlag('castleExpelled', false))
            ? 'Третье подозрение — вас изгнали со стройки Вистерионов. Двери закрылись за вашей спиной.'
            : `Вы привлекли лишнее внимание: подозрений ${window.castleSuspicion} из 3. Третье — изгнание со стройки.`
    },
    {
        id: 's_crystal_call_ch3', title: 'Входящий зов',
        // Зов старосты в главе 3 (после первой побочки гл. 3) — story_elder_call.js.
        visible: () => window.journalFlag('ch3ElderCallPending', false) && !window.journalFlag('ch3ElderCallDone', false),
        text: () => 'Хрусталь связи тёплый — староста наконец собрал то, что обещал разузнать про юношу в огне и мага воды. Ответьте через кристалл связи (меню «Персонаж»).'
    },
    {
        id: 's_elder_chronicle', title: '«Хроноворд»',
        // Продолжение зова: книга из библиотеки бывшего лорда — story_elder_chronicle.js.
        visible: () => window.journalFlag('ch3ElderCallDone', false) && !window.journalFlag('elderChronicleDone', false),
        text: () => 'Староста нашёл в библиотеке бывшего лорда «Хроноворд» — книгу, открывающую путь в любое место и время. Он ждёт вас в родной деревне, чтобы взглянуть на неё вместе.'
    }
];

// Сбор актуальных записей: одна текущая сюжетная цель + все видимые побочные.
window.collectJournal = function() {
    const main = [];
    for (const entry of window.journalMainChain) {
        if (entry.done()) continue;
        main.push(entry);
        break; // цепочка строгая: дальше текущей цели не заглядываем
    }

    const side = window.journalSideEntries.filter(entry => entry.visible());

    return {
        main: main.map(entry => ({ id: entry.id, title: entry.title, text: typeof entry.text === 'function' ? entry.text() : entry.text })),
        side: side.map(entry => ({ id: entry.id, title: entry.title, text: typeof entry.text === 'function' ? entry.text() : entry.text })),
        storyFinished: main.length === 0
    };
};

// === ГЛАВА 3 «ИРИСМУНД»: квесты с явным статусом (в работе/выполнено/провалено).
// В отличие от сюжетной цепочки (только текущая цель) здесь видно и завершённое —
// чтобы игрок понимал, что выполнено, а что упущено (канон 2026-09-28). ===
window.journalCh3Quests = [
    {
        id: 'c3_alchemy', title: 'Варево за стенами',
        status: () => {
            if (!window.journalFlag('irismondIntroDone', false) && !window.journalFlag('irismondGateResult', '')) return 'hidden';
            return window.journalFlag('alchemyUnlocked', false) ? 'done' : 'active';
        },
        text: () => 'За стенами города живёт старый алхимик — изгнанники выживают его варевом. Найдите его хижину.'
    },
    {
        id: 'c3_medicine', title: 'Запретное лекарство',
        status: () => {
            if (!window.journalFlag('manorIntroDone', false)) return 'hidden';
            if (window.journalFlag('nannyQuestMedicineDelivered', false)) return 'done';
            return window.journalFlag('nannyQuestActive', false) ? 'active' : 'hidden';
        },
        text: () => window.journalFlag('nannyQuestMedicineDelivered', false)
            ? 'Бальзам доставлен. Графу стало легче — но хворь не отступила: цепочку продолжает «Тень над графом».'
            : 'Няня просит тайно раздобыть запретный бальзам из теневых эссенций. Рецепт откроется у старого алхимика.'
    },
    {
        id: 'c3_count_cure', title: 'Тень над графом',
        status: () => {
            const st = window.journalFlag('countCureStage', '');
            if (!st) return 'hidden';
            if (window.journalFlag('countRisen', false)) return 'done';
            // Мягкий дедлайн: бал прошёл без выздоровления — квест помечен
            // провалом, но игра продолжается и лекарство можно сварить позже.
            if (window.journalFlag('ballHeld', false)) return 'failed';
            return 'active';
        },
        text: () => {
            const st = window.journalFlag('countCureStage', '');
            if (window.journalFlag('countRisen', false)) return 'Граф Ирисмунд встал с ложа: виноватых не было — была Сумрачная Чахотка, и снадобье её сняло. Бал-маскарад объявлен.';
            if (window.journalFlag('ballHeld', false)) {
                const tail = ' Возможность сварить и отнести снадобье остаётся — но бал-маскарад графу уже пришлось пережить на бальзаме, в кресле.';
                switch (st) {
                    case 'balm': case 'diagnosis': return 'Провалено: назначенный день бала настал без лекарства — графа вынесли на приём в кресле.' + tail;
                    case 'lowerOpen': return 'Провалено по срокам: дорога в Нижний Ирисмунд открыта, но день бала настал без лекарства.' + tail;
                    case 'lorianMet': return 'Провалено по срокам: Лориан ещё не дожат, а день бала уже настал.' + tail;
                    case 'phial': return 'Провалено по срокам: диагноз поставлен, но снадобья к балу не было.' + tail;
                    case 'lorianAgreed': return 'Провалено по срокам: сумеречника к балу не было.' + tail;
                    case 'duskcap': return 'Провалено по срокам: сумеречник добыт — но бал граф встретил без лекарства.' + tail;
                    case 'cureBrewed': return 'Провалено по срокам: снадобье готово — отнесите Элеоноре, хоть бал и прошёл без него.';
                    default: return 'Провалено: день бала настал без лекарства.' + tail;
                }
            }
            switch (st) {
                case 'balm': return 'Достаньте у старого алхимика на окраинах запретный бальзам из теневых эссенций и отдайте Элеоноре. Дверь алхимика заперта, пока не разобрались с хижиной изгоев: записка на двери ведёт туда.';
                case 'diagnosis': return 'Элеонора просит разгадать хворь графа: «свет забирает силы» — или нет? Старый алхимик чует Сумрачную Чахотку, но без образца дыхания не подтвердит.';
                case 'lowerOpen': return 'Флакон графского дыхания у вас. Алхимик отправляет к ученику Лориану — он ушёл в Нижний Ирисмунд (дорога вниз открыта).';
                case 'lorianMet': return 'Лориан упрямится: «графский прихвостень». Соберите доводы: богадельня и изгои знают правду о городе, старик — о хвори. Или пригрозите.';
                case 'phial': return 'Диагноз Лориана: Сумрачная Чахотка — не заговор, не яд, «свет» ни при чём, виноватых нет. Дожмите его: оба довода или весомая угроза.';
                case 'lorianAgreed': return 'Лориан согласен варить. Ночью — спуск в цистерны под Нижним Ирисмундом: убейте глоука и добудьте сумеречник.';
                case 'duskcap': return 'Сумеречник добыт. Сварите «Снадобье для графа» в меню алхимии (малое зелье здоровья ×1 + сумеречник ×1).';
                case 'cureBrewed': return 'Снадобье сварено. Отнесите его Элеоноре в дом Ирисмундов — и посмотрите на вставшего графа.';
                default: return 'Граф Ирисмунд болен — и молитвы ему не помогают.';
            }
        }
    },
    // === АКТ 2 (04.10): проверить сектантов — из утреннего диалога с Алисией ===
    {
        id: 'c3_sect_check', title: 'Проверить сектантов',
        status: () => {
            if (!window.journalFlag('act2MorningDone', false)) return 'hidden';
            return window.journalFlag('act2SectChecked', false) ? 'done' : 'active';
        },
        text: () => window.journalFlag('act2SectChecked', false)
            ? 'Развалины на окраинах навещены — судьба «Лишённых света» проясняется.'
            : 'Ходят слухи, что накануне бала хижина сектантов на окраинах была заколочена. Наведайтесь в развалины: живы ли «Лишённые света»?'
    },
    {
        id: 'c3_cook', title: 'Крепкое для Каспара',
        status: () => {
            if (!window.journalFlag('cookQuestStarted', false)) return 'hidden';
            return window.journalFlag('cookDelivered', false) ? 'done' : 'active';
        },
        text: () => {
            if (window.journalFlag('cookDelivered', false)) return 'Каспар получил своё варево. Повар — ваш человек на кухне дома Ирисмундов.';
            const pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            const has = pInv && pInv.consumables && (pInv.consumables['potion_drunk'] || 0) > 0;
            let line = has
                ? 'Зелье при вас. Отнесите его повару Каспару — кухня дома Ирисмундов.'
                : 'Доставьте повару Каспару опьяняющее зелье: сварите у алхимика за эссенцию, сварите сами в меню алхимии или выиграйте флягу стражи в кости.';
            if (window.journalFlag('drunkInsultDone', false)) line += '<br><i>Репутация в доме подмочена: Каспар и Алисия не забудут.</i>';
            return line;
        }
    },
    {
        id: 'c3_gates', title: 'Ворота Ирисмунда',
        status: () => {
            if (!window.journalFlag('kitchenAccess', false) && !window.journalFlag('cookDelivered', false)) return 'hidden';
            return window.journalFlag('gateOpen', false) ? 'done' : 'active';
        },
        text: () => {
            if (window.journalFlag('gateOpen', false)) return 'Дела улажены — стража больше не задерживает вас в воротах.';
            if (window.journalFlag('baronGateQuestActive', false)) return 'Задача барона: убейте любую тварь в лесах за стенами — и страже выйдет приказ.';
            return window.journalFlag('drunkInsultDone', false)
                ? 'После скандала стража не выпускает из города и не пустит обратно. Аудиенция у барона Штейзера — лично.'
                : 'Назад в город стража пустит только «сквозь туман» — зелье невидимости (варит алхимик за нейтральную эссенцию). Уладьте дело словом Каспара — и ворота откроются.';
        }
    },
    {
        id: 'c3_dessert', title: 'Самый вкусный десерт для Алисии',
        status: () => {
            if (window.journalFlag('dessertQuestDone', false)) return 'done';
            if (window.journalFlag('dessertQuestActive', false)) {
                if (window.journalFlag('drunkInsultDone', false)) return 'failed';
                if (window.journalFlag('aliciaHeadache', false) && !window.journalFlag('aliciaDessert', '')) return 'failed';
                return 'active';
            }
            return 'hidden';
        },
        text: () => {
            if (window.journalFlag('dessertQuestDone', false)) return 'Каспар испёк десерт мечты — Алисия в восторге, а вы с «Отваром неуловимости».';
            if (window.journalFlag('drunkInsultDone', false)) return 'Провалено: после пьяного скандала Каспар не станет доверять вам сюрпризы.';
            if (window.journalFlag('aliciaHeadache', false)) return 'Провалено: подопытная Алисия мучается мигренью и не выходит из комнаты.';
            return window.journalFlag('aliciaDessert', '')
                ? `Отнесите Каспару заказ: ${window.journalFlag('aliciaDessert', '')}.`
                : 'Каспар хочет приготовить для Алисии её любимый десерт, но вкусы у неё меняются. Разговорите её о сладком — но не в лоб.';
        }
    },
    {
        id: 'c3_lina', title: 'Свечные ножи',
        status: () => {
            const st = window.journalFlag('linaKnifeStage', '');
            if (!st) return 'hidden';
            if (st === 'done') return 'done';
            return 'active';
        },
        text: () => {
            const st = window.journalFlag('linaKnifeStage', '');
            if (st === 'done') {
                return window.journalFlag('linaAntiHouse', false)
                    ? 'Правда вскрыта: граф сам впустил инквизицию. Лина в ярости на дом Ирисмундов — и торгует заклинаниями инквизиции.'
                    : 'Правда добыта. Лина знает, куда бить, — и торгует заклинаниями инквизиции.';
            }
            if (st === 'note') {
                return window.journalFlag('linaNoteRead', false)
                    ? 'Записка прочитана. Можно отнести Лине... или сначала поработать ножницами.'
                    : 'Записка о прибытии инквизиторов — в инвентаре. Прочитать самому — или отнести Лине, как есть.';
            }
            if (window.journalFlag('linaKnifeLead', false)) {
                return 'Записка о прибытии инквизиторов лежит в архиве библиотеки поместья: выкупить у архивариуса Августы Клементы (1500 з.) — или ночью проникнуть внутрь (мастер ключей Ковеант Брайль, Нижний город).';
            }
            return 'Лина предлагает «мягкое устранение» «свечных ножей» — но сначала узнай, в сговоре ли инквизиция с графом. Спроси Лориана в Нижнем городе, Алисию (если готова говорить) или Каспара на кухне.';
        }
    },
    {
        id: 'c3_barto', title: 'Отчаяние слабоверящего',
        status: () => {
            if (window.journalFlag('bartoDead', false)) return window.journalFlag('bartoStage', '') ? 'failed' : 'hidden';
            const st = window.journalFlag('bartoStage', '');
            if (!st) return 'hidden';
            if (st === 'done') return 'done';
            return 'active';
        },
        text: () => {
            if (window.journalFlag('bartoDead', false)) return 'Барто мёртв: Кассиан Грей, один из «свечных ножей» Галдика, убил того, кто перестал прятаться.' + (window.journalFlag('bartoStage', '') ? ' Четверо стали троими.' : '');
            const st = window.journalFlag('bartoStage', '');
            if (st === 'done') return 'Барто пришёл в себя — и подарил один из своих резных амулетов.';
            if (st === 'helper') {
                return window.journalFlag('bartoHelper', '') === 'alicia'
                    ? 'Алисия согласилась помочь — отправляйтесь с ней на окраины, в дом изгоев.'
                    : 'Люциан согласился помочь — отправляйтесь с ним на окраины, в дом изгоев.';
            }
            return 'Барто на краю: устал прятаться и хочет покончить со всем. Льюис советует искать того, кто умеет говорить с ранеными душами, в богатом районе.' + (window.journalFlag('bartoWithLina', false) ? ' Лина идёт с вами.' : '');
        }
    },
    {
        id: 'c3_test', title: 'Подопытный',
        status: () => {
            if (!window.journalFlag('lucianQuestActive', false)) return 'hidden';
            if (window.journalFlag('lucianQuestDone', false)) return 'done';
            if (window.journalFlag('lucianIllumOutcome', '') === 'fled') return 'failed';
            return 'active';
        },
        text: () => {
            if (window.journalFlag('lucianQuestDone', false)) return '«Посох Третьего Порядка» ваш. Люциан доволен — и с любопытством ждёт новостей о твоей дороге.';
            if (window.journalFlag('lucianIllumOutcome', '') === 'fled') return 'Провалено: вы сбежали от барона. Люциан обижен — Иллюминатос больше не обсуждается.';
            if (window.journalFlag('lucianIllumOutcome', '')) return 'Испытание Иллюминатоса состоялось. Загляните к Люциану в лавку — он держит для вас посох.';
            if (window.journalFlag('lucianIllumAgreed', false)) return 'Иллюминатос ждёт ночи: придите ночью в богатый район — Люциан будет ждать на улице.';
            // lucianTestSubject не очищается после 1-го этапа — без этой ветки
            // журнал навсегда показывает заезженные строки про «испытать посох».
            if (window.journalFlag('lucianTestDone', false)) return 'Первое испытание позади — и Люциану оно ужасно понравилось. Теперь он предлагает кое-что посерьёзнее: «Иллюминатос». Загляните в лавку.';
            const subj = window.journalFlag('lucianTestSubject', '');
            if (subj === 'alicia') return 'Алисия согласилась. Люциан уже идёт к ней с посохом Ослепения...';
            if (subj === 'soldier') return 'Солдат гарнизона отряжен. Испытание — в лавке Люциана. Осторожно: ослеплённый стражник может взбеситься.';
            return 'Люциану нужен тот, кто испытает на себе посох Ослепения: отважный солдат гарнизона (через барона), Алисия... или вы сами.';
        }
    }
];

// Карточка квеста главы 3 с маркером статуса.
window.journalCh3Card = function(q, st) {
    const mark = st === 'done' ? '✓ выполнено' : (st === 'failed' ? 'провалено' : '● в работе');
    const markColor = st === 'done' ? '#7fa650' : (st === 'failed' ? '#ff4d4d' : '#d4af37');
    const style = st === 'done' ? 'opacity: 0.65;' : (st === 'failed' ? 'border-left: 3px solid #ff4d4d;' : '');
    return `
        <div class="quest-card journal-card" style="${style}">
            <div class="quest-icon"><img src="icons/icon_irismond.webp" alt=""></div>
            <div class="quest-info">
                <div class="quest-title">${q.title} <span style="font-size: 0.72rem; color: ${markColor};">— ${mark}</span></div>
                <div class="journal-status">${typeof q.text === 'function' ? q.text() : q.text}</div>
            </div>
        </div>`;
};

window.journalCard = function(icon, entry) {
    const iconSrc = (typeof icon === 'string' && icon.indexOf('/') !== -1) ? icon : 'icons/card_scroll.png';
    return `
        <div class="quest-card journal-card">
            <div class="quest-icon"><img src="${iconSrc}" alt=""></div>
            <div class="quest-info">
                <div class="quest-title">${entry.title}</div>
                <div class="journal-status">${entry.text}</div>
            </div>
        </div>`;
};

window.renderJournal = function() {
    const panel = document.getElementById('journal-panel');
    if (!panel) return;

    let html;
    try {
        const data = window.collectJournal();

        html = '<div class="journal-section-title">Сюжет</div>';
        if (data.main.length) {
            html += data.main.map(entry => window.journalCard('icons/quests.png', entry)).join('');
        } else {
            html += '<div class="journal-empty">Все известные главы пройдены — впереди лишь охота, арена и дороги.</div>';
        }

        if (data.side.length) {
            html += '<div class="journal-section-title">Побочные</div>';
            html += data.side.map(entry => window.journalCard('icons/card_scroll.png', entry)).join('');
        }

        // Глава 3: квесты с явным статусом (в работе / выполнено / провалено).
        if (Array.isArray(window.journalCh3Quests)) {
            const ch3 = window.journalCh3Quests
                .map(q => ({ q, st: q.status() }))
                .filter(x => x.st !== 'hidden');
            if (ch3.length) {
                html += '<div class="journal-section-title">Глава 3 · Ирисмунд</div>';
                html += ch3.map(x => window.journalCh3Card(x.q, x.st)).join('');
            }
        }
    } catch (e) {
        console.error('renderJournal:', e);
        panel.innerHTML = '';
        return;
    }

    panel.innerHTML = html;
};

// === УВЕДОМЛЕНИЯ ЖУРНАЛА (по образцу атласа): красная точка на «Заданиях» +
// всплывающая плашка, когда любой квест изменился — принят, выполнен, провален
// или сдвинулся прогресс. Сигнатура = снимок всех записей журнала; сравнивается
// с ch3QuestSeen (обновляется, когда игрок открывает «Задания»). ===

window.questJournalSignature = function() {
    try {
        const sig = {};
        const data = window.collectJournal();
        data.main.forEach(e => { sig[e.id] = e.text; });
        data.side.forEach(e => { sig[e.id] = e.text; });
        (window.journalCh3Quests || []).forEach(q => {
            const st = q.status();
            if (st !== 'hidden') sig[q.id] = st + '|' + (typeof q.text === 'function' ? q.text() : q.text);
        });
        return sig;
    } catch (eSig) { return {}; }
};

window.checkQuestNotifyDot = function() {
    try {
        // Загрузка/инициализация: не保存 и не трогаем seen — иначе
        // saveGame внутри syncQuestSeen затирает реальный сейв пустым
        // состоянием до того, как loadGame успеет его прочитать.
        if (window.__gameLoading === true) return;

        const cur = window.questJournalSignature();
        let seen = {};
        try { seen = window.ch3QuestSeen ? JSON.parse(window.ch3QuestSeen) : {}; } catch (eParse) { seen = {}; }

        // Первый запуск (старые сейвы/новая игра): зафиксировать молча, без шума.
        if (!window.ch3QuestSeen) {
            window.syncQuestSeen(true);
            return;
        }

        // Точка: горит, пока игрок не откроет «Задания» (seen обновляется там).
        let seenChanged = false;
        const allIds = new Set(Object.keys(cur).concat(Object.keys(seen)));
        for (const id of allIds) {
            if ((seen[id] || null) !== (cur[id] || null)) { seenChanged = true; break; }
        }
        const dot = document.getElementById('quests-notify-dot');
        if (dot) dot.style.display = seenChanged ? 'block' : 'none';

        // Плашка: имя записи, изменившейся ПОСЛЕ ПОСЛЕДНЕГО ОБЪЯВЛЕНИЯ (а не
        // после открытия вкладки) — иначе одно старое несмотренное изменение
        // перекрикивало бы каждое новое событие («Каспар» при прогрессе других).
        let announced = {};
        try { announced = window.__questToastAnnouncedSig ? JSON.parse(window.__questToastAnnouncedSig) : seen; } catch (eAnn) { announced = seen; }
        let changedTitle = '';
        const allIds2 = new Set(Object.keys(cur).concat(Object.keys(announced)));
        for (const id of allIds2) {
            if ((announced[id] || null) !== (cur[id] || null)) {
                const q = (window.journalCh3Quests || []).find(x => x.id === id);
                const chain = (window.journalMainChain || []).find(x => x.id === id);
                const side = (window.journalSideEntries || []).find(x => x.id === id);
                changedTitle = (q && q.title) || (chain && chain.title) || (side && side.title) || 'Журнал обновлён';
                break;
            }
        }

        const curStr = JSON.stringify(cur);
        if (changedTitle && window.__questToastAnnouncedSig !== curStr) {
            const toast = document.getElementById('quest-toast');
            const titleEl = document.getElementById('quest-toast-title');
            if (toast && titleEl) {
                titleEl.innerText = changedTitle;
                clearTimeout(window.__questToastTimer);
                clearTimeout(window.__questToastHideTimer);
                toast.style.visibility = 'visible';
                toast.setAttribute('aria-hidden', 'false');
                void toast.offsetWidth;
                toast.style.right = '20px';
                window.__questToastTimer = setTimeout(() => {
                    toast.style.right = '-350px';
                    toast.setAttribute('aria-hidden', 'true');
                    window.__questToastHideTimer = setTimeout(() => {
                        if (toast.style.right === '-350px' || toast.style.right === '') toast.style.visibility = 'hidden';
                    }, 520);
                }, 4500);
            }
        }
        window.__questToastAnnouncedSig = curStr;
    } catch (e) { console.error('checkQuestNotifyDot:', e); }
};

// Игрок открыл «Задания»: зафиксировать увиденное и погасить точку.
window.syncQuestSeen = function(silentOnly) {
    try {
        window.ch3QuestSeen = JSON.stringify(window.questJournalSignature());
        if (typeof ch3QuestSeen !== 'undefined') ch3QuestSeen = window.ch3QuestSeen;
        const dot = document.getElementById('quests-notify-dot');
        if (dot) dot.style.display = 'none';
        // Во время loadGame сохранение запрещено — иначе затирает сейв.
        if (window.__gameLoading !== true && typeof saveGame === 'function') saveGame();
    } catch (e) { console.error('syncQuestSeen:', e); }
};
