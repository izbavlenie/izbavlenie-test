// ==========================================
// СИСТЕМА ЕЖЕДНЕВНЫХ ЗАДАНИЙ (js/gameplay/quests.js)
// Динамическая генерация заданий под прогресс
// ==========================================

window.questDatabase = [
    // --- ГЛАВА 1: ДЕРЕВНЯ И ОКРЕСТНОСТИ ---
    {
        id: 'q_undead_1',
        type: 'kill_undead',
        title: "Очищение пустошей",
        desc: "Уничтожьте слабых мертвецов в окрестностях деревни: {target}.",
        minTarget: 2, maxTarget: 5,
        rewardGold: 150, rewardXp: 50,
        scaleGoldPerTarget: 50, scaleXpPerTarget: 18,
        icon: "icons/quest_undead_1.png",
        emoji: "",
        condition: () => !window.midlockIntroDone
    },
    {
        id: 'q_undead_swarm',
        type: 'kill_undead',
        title: "Волна мертвецов",
        desc: "Отбейте наступление из {target} павших воинов на подступах к деревне.",
        minTarget: 4, maxTarget: 8,
        scaleGoldPerTarget: 45, scaleXpPerTarget: 15,
        icon: "icons/quest_undead_1.png",
        emoji: "",
        condition: () => !window.midlockIntroDone
    },
    {
        id: 'q_beast_1',
        type: 'kill_beast',
        title: "Сезон охоты",
        desc: "Одержите победу над дикими зверями в чащобе: {target}.",
        minTarget: 1, maxTarget: 3,
        scaleGoldPerTarget: 180, scaleXpPerTarget: 35,
        icon: "icons/quest_beast_1.png",
        emoji: "",
        condition: () => true
    },
    {
        id: 'q_beast_trophy',
        type: 'kill_beast',
        title: "Трофейная охота",
        desc: "Добудьте трофеи из опасных зверей: {target} — старина ждёт добычу.",
        minTarget: 2, maxTarget: 5,
        scaleGoldPerTarget: 160, scaleXpPerTarget: 30,
        icon: "icons/quest_beast_1.png",
        emoji: "",
        condition: () => true
    },
    {
        id: 'q_shop_1',
        type: 'buy_shop',
        title: "Постоянный клиент",
        desc: "Совершите покупки в магазине редкостей: {target}.",
        minTarget: 1, maxTarget: 3,
        scaleGoldPerTarget: 40, scaleXpPerTarget: 80,
        icon: "icons/quest_shop_1.png",
        emoji: "",
        condition: () => true
    },
    {
        id: 'q_shop_haunt',
        type: 'buy_shop',
        title: "Помешать торговцу",
        desc: "Загляните на рынок и сделайте покупки: {target} — пусть не засиживается.",
        minTarget: 2, maxTarget: 5,
        scaleGoldPerTarget: 35, scaleXpPerTarget: 70,
        icon: "icons/quest_shop_1.png",
        emoji: "",
        condition: () => true
    },

    // --- ЭЛИТНЫЕ МЕРТВЕЦЫ / ФАЗА ЭЛИТ ---
    {
        id: 'q_elite_strike',
        type: 'kill_undead',
        title: "Элитный патруль",
        desc: "Сразите {target} отборных павших, пока элитная фаза активна.",
        minTarget: 3, maxTarget: 6,
        scaleGoldPerTarget: 90, scaleXpPerTarget: 40,
        icon: "icons/quest_undead_1.png",
        emoji: "",
        condition: () => !!window.elitePhaseActive || !!window.chapter1Complete
    },

    // --- АРЕНА (разблокируется вместе с Ареной) ---
    {
        id: 'q_arena_fight',
        type: 'arena_fight',
        title: "Испытание мастерства",
        desc: "Проведите поединки против фантомов на Арене: {target}.",
        minTarget: 2, maxTarget: 5,
        scaleGoldPerTarget: 140, scaleXpPerTarget: 60,
        icon: "icons/quest_arena_fight.png",
        emoji: "",
        condition: () => !!window.arenaUnlocked
    },
    {
        id: 'q_arena_win',
        type: 'arena_win',
        title: "Триумф на песке",
        desc: "Одержите победы в рейтинговом бою Арены: {target}.",
        minTarget: 1, maxTarget: 3,
        scaleGoldPerTarget: 220, scaleXpPerTarget: 120,
        icon: "icons/quest_arena_win.png",
        emoji: "",
        condition: () => !!window.arenaUnlocked
    },
    {
        id: 'q_arena_grind',
        type: 'arena_fight',
        title: "Шлифовка техники",
        desc: "Проведите на Арене упорные тренировочные бои: {target}.",
        minTarget: 4, maxTarget: 8,
        scaleGoldPerTarget: 120, scaleXpPerTarget: 55,
        icon: "icons/quest_arena_fight.png",
        emoji: "",
        condition: () => !!window.arenaUnlocked
    },
    {
        id: 'q_arena_king',
        type: 'arena_win',
        title: "Властелин арены",
        desc: "Добейтесь побед подряд в честных поединках: {target}.",
        minTarget: 2, maxTarget: 5,
        scaleGoldPerTarget: 280, scaleXpPerTarget: 150,
        icon: "icons/quest_arena_win.png",
        emoji: "",
        condition: () => !!window.arenaUnlocked
    },

    // --- ДОРОГИ (разблокируется вместе с Дорогами) ---
    {
        id: 'q_road_done',
        type: 'road_complete',
        title: "В дальний путь",
        desc: "Успешно преодолейте маршруты на Дорогах Галмонда: {target}.",
        minTarget: 1, maxTarget: 3,
        scaleGoldPerTarget: 320, scaleXpPerTarget: 170,
        icon: "icons/quest_road_done.png",
        emoji: "",
        condition: () => !!window.roadsUnlocked
    },
    {
        id: 'q_road_caravan',
        type: 'road_complete',
        title: "Провожатый каравана",
        desc: "Проведите опасные маршруты: {target} — дороги ждут вашей защиты.",
        minTarget: 2, maxTarget: 5,
        scaleGoldPerTarget: 300, scaleXpPerTarget: 160,
        icon: "icons/quest_road_done.png",
        emoji: "",
        condition: () => !!window.roadsUnlocked
    },

    // --- ГЛАВА 2: МИДЛОК ---
    {
        id: 'q_spirit_kill',
        type: 'kill_spirit',
        title: "Упокоение теней",
        desc: "Развоплотите блуждающих духов в руинах Мидлока: {target}.",
        minTarget: 2, maxTarget: 5,
        scaleGoldPerTarget: 150, scaleXpPerTarget: 75,
        icon: "icons/quest_spirit_kill.png",
        emoji: "",
        condition: () => !!window.midlockIntroDone
    },
    {
        id: 'q_spirit_hunt',
        type: 'kill_spirit',
        title: "Теневой патруль",
        desc: "Очистите кварталы Мидлока от блуждающих призраков: {target}.",
        minTarget: 3, maxTarget: 7,
        scaleGoldPerTarget: 130, scaleXpPerTarget: 65,
        icon: "icons/quest_spirit_kill.png",
        emoji: "",
        condition: () => !!window.midlockIntroDone
    },
    {
        id: 'q_aristocrat_kill',
        type: 'kill_aristocrat',
        title: "Гордыня знати",
        desc: "Сокрушите духов-аристократов, преодолев волну страха: {target}.",
        minTarget: 1, maxTarget: 3,
        scaleGoldPerTarget: 450, scaleXpPerTarget: 220,
        icon: "icons/quest_aristocrat_kill.png",
        emoji: "",
        condition: () => !!window.midlockIntroDone
    },
    {
        id: 'q_aristocrat_fear',
        type: 'kill_aristocrat',
        title: "Покоритель страха",
        desc: "Развейте миф о несокрушимости аристократов — убейте {target} духа-аристократа.",
        minTarget: 2, maxTarget: 4,
        scaleGoldPerTarget: 420, scaleXpPerTarget: 200,
        icon: "icons/quest_aristocrat_kill.png",
        emoji: "",
        condition: () => !!window.midlockIntroDone
    },
    {
        id: 'q_shard_drain',
        type: 'absorb_shard',
        title: "Чистая эссенция",
        desc: "Поглотите Осколок Души в катакомбах: {target}.",
        minTarget: 1, maxTarget: 3,
        scaleGoldPerTarget: 240, scaleXpPerTarget: 110,
        icon: "icons/quest_shard_drain.png",
        emoji: "",
        condition: () => !!window.midlockIntroDone
    },
    {
        id: 'q_shard_crucible',
        type: 'absorb_shard',
        desc: "Накопите чистых осколков: {target} — они пригодятся для ритуалов.",
        title: "Тигель осколков",
        minTarget: 2, maxTarget: 6,
        scaleGoldPerTarget: 220, scaleXpPerTarget: 100,
        icon: "icons/quest_shard_drain.png",
        emoji: "",
        condition: () => !!window.midlockIntroDone
    },

    // --- ПОСТ-ЭНДГЕЙМ / ПОСЛЕ НЕКРОМАНТА ---
    {
        id: 'q_arena_legend',
        type: 'arena_win',
        title: "Легенда Арены",
        desc: "Завоюйте {target} побед в высшей лиге Арены Галмонда.",
        minTarget: 5, maxTarget: 10,
        scaleGoldPerTarget: 260, scaleXpPerTarget: 140,
        icon: "icons/quest_arena_win.png",
        emoji: "",
        condition: () => !!window.chapter1Complete && !!window.arenaUnlocked
    },
    {
        id: 'q_shards_storm',
        type: 'absorb_shard',
        title: "Шторм осколков",
        desc: "Вберите осколки эссенции в свои кости после заката: {target}.",
        minTarget: 4, maxTarget: 9,
        scaleGoldPerTarget: 200, scaleXpPerTarget: 95,
        icon: "icons/quest_shard_drain.png",
        emoji: "",
        condition: () => !!window.chapter1Complete
    },
    {
        id: 'q_midlock_sweep',
        type: 'kill_spirit',
        title: "Большой зачист Мидлока",
        desc: "Упокойте {target} заблудших душ в руинах павшего города.",
        minTarget: 6, maxTarget: 12,
        scaleGoldPerTarget: 120, scaleXpPerTarget: 60,
        icon: "icons/quest_spirit_kill.png",
        emoji: "",
        condition: () => !!window.chapter1Complete
    },
    {
        id: 'q_beast_master',
        type: 'kill_beast',
        title: "Зверобой",
        desc: "Одержите верх над {target} сильными лесными тварями.",
        minTarget: 5, maxTarget: 10,
        scaleGoldPerTarget: 150, scaleXpPerTarget: 32,
        icon: "icons/quest_beast_1.png",
        emoji: "",
        condition: () => !!window.chapter1Complete
    },
    {
        id: 'q_undead_final_cull',
        type: 'kill_undead',
        title: "Окончательная зачистка",
        desc: "Добейте остатки орды: {target} мертвецов ждут своего часа.",
        minTarget: 8, maxTarget: 15,
        scaleGoldPerTarget: 40, scaleXpPerTarget: 18,
        icon: "icons/quest_undead_1.png",
        emoji: "",
        condition: () => !!window.chapter1Complete
    },
    {
        id: 'q_road_endless',
        type: 'road_complete',
        title: "Бесконечная дорога",
        desc: "Пройдите маршруты: {target} — путь не имеет конца, пока идете вы.",
        minTarget: 4, maxTarget: 9,
        scaleGoldPerTarget: 290, scaleXpPerTarget: 155,
        icon: "icons/quest_road_done.png",
        emoji: "",
        condition: () => !!window.chapter1Complete && !!window.roadsUnlocked
    }
];

// Иконка задания: картинка из icon + эмодзи-фоллбэк.
// Сюжетные квесты (story_*) и старые сейвы держат эмодзи прямо в icon — там рисуем эмодзи.
window.renderQuestIcon = function(q) {
    let html = '';
    if (typeof window.renderEntityIcon === 'function') html = window.renderEntityIcon(q, '1.8rem');
    else if (q) html = q.emoji || q.icon || '';
    if (html) return html;
    return '<img src="icons/quests.png" class="slot-icon-img" style="width:1.8rem;height:1.8rem;" alt="">';
};

// Ключ текущих суток — задания обновляются раз в день
window.getQuestDayKey = function() {
    let d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

// Стартовые заглушки из state.js — это НЕ сюжетные квесты, их нужно вычищать
window.LEGACY_QUEST_IDS = ['q1', 'q2', 'q3'];

// Сюжетные задания (их нет в questDatabase) не должны стираться при генерации
window.isStoryQuest = function(q) {
    if (!q || !q.id) return false;
    if (window.LEGACY_QUEST_IDS.indexOf(q.id) !== -1) return false;
    return !window.questDatabase.some(d => d.id === q.id);
};

window._randInt = function(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

window._scaleQuestDesc = function(desc, target) {
    if (!desc) return desc;
    return desc.replace(/\{target\}/g, String(target));
};

// Генерация списка из 3 актуальных заданий
window.generateDailyQuests = function(forceRefresh = false) {
    let today = window.getQuestDayKey();

    if (!forceRefresh && window.quests && window.quests.length > 0) {
        // Чеклист 3.12 (16.10): «устаревшими» считаются только те kill_undead,
        // чьё условие в БД больше не выполняется (до-мидлоковские q_undead_1/
        // q_undead_swarm: !midlockIntroDone). Раньше проверялся сам тип — и
        // после мидлока перегенерация сбрасывала прогресс текущих дневных
        // заданий на каждом вызове из-за легитимных q_elite_strike/
        // q_undead_final_cull.
        let hasOutdatedQuest = window.midlockIntroDone && window.quests.some(q => {
            if (q.type !== 'kill_undead' || window.isStoryQuest(q)) return false;
            let defQ = (window.questDatabase || []).find(d => d.id === q.id);
            return !defQ || (typeof defQ.condition === 'function' && !defQ.condition());
        });
        let isNewDay = window.quests.some(q => !window.isStoryQuest(q) && q.day !== today);
        if (!hasOutdatedQuest && !isNewDay) return;
    }

    let storyQuests = (window.quests || []).filter(q => window.isStoryQuest(q) && !q.claimed);
    let availablePool = window.questDatabase.filter(q => q.condition());
    let shuffled = [...availablePool].sort(() => 0.5 - Math.random());
    let selected = shuffled.slice(0, 3);
    // Выполненные, но не забранные дейлики не выбрасываем при перегенерации.
    let doneDailies = (window.quests || []).filter(q => !window.isStoryQuest(q) && !q.claimed && q.current >= q.target && !selected.some(s => s.id === q.id));

    let daily = selected.map(q => {
        let target;
        if (typeof q.minTarget === 'number' && typeof q.maxTarget === 'number') {
            target = window._randInt(q.minTarget, q.maxTarget);
        } else {
            target = q.target;
        }
        let rewardGold;
        if (typeof q.minRewardGold === 'number' && typeof q.maxRewardGold === 'number') {
            rewardGold = window._randInt(q.minRewardGold, q.maxRewardGold);
        } else {
            rewardGold = q.rewardGold;
        }
        let rewardXp;
        if (typeof q.minRewardXp === 'number' && typeof q.maxRewardXp === 'number') {
            rewardXp = window._randInt(q.minRewardXp, q.maxRewardXp);
        } else {
            rewardXp = q.rewardXp;
        }
        if (typeof q.scaleGoldPerTarget === 'number' && q.scaleGoldPerTarget > 0) {
            rewardGold = Math.max(q.rewardGold || q.minRewardGold || 50, Math.floor(target * q.scaleGoldPerTarget));
        }
        if (typeof q.scaleXpPerTarget === 'number' && q.scaleXpPerTarget > 0) {
            rewardXp = Math.max(q.rewardXp || q.minRewardXp || 20, Math.floor(target * q.scaleXpPerTarget));
        }
        let title = q.title;
        let desc = window._scaleQuestDesc(q.desc, target);
        return {
            id: q.id,
            type: q.type,
            title,
            desc,
            target,
            current: 0,
            rewardGold,
            rewardXp,
            icon: q.icon,
            emoji: q.emoji,
            claimed: false,
            day: today
        };
    });

    window.quests = storyQuests.concat(doneDailies, daily);

    if (typeof window.saveGame === 'function') window.saveGame();
};

// Обновление прогресса
window.updateQuestProgress = function(type, amount = 1) {
    if (!window.quests || !Array.isArray(window.quests)) return;

    let updated = false;
    window.quests.forEach(q => {
        if (q.type === type && !q.claimed) {
            let prev = q.current;
            q.current = Math.min(q.target, q.current + amount);
            if (q.current !== prev) updated = true;
        }
    });

    if (updated) {
        if (typeof window.saveGame === 'function') window.saveGame();
        if (typeof window.renderQuests === 'function') window.renderQuests();
    }
};

// Отрисовка вкладки заданий
window.renderQuests = function() {
    const listEl = document.getElementById('quest-list');
    if (!listEl) return;

    if (typeof window.renderJournal === 'function') window.renderJournal();

    if (!window.quests || window.quests.length === 0) {
        window.generateDailyQuests(true);
    }

    // Тексты квестов живут в сейве по-русски, поэтому переводим их при отрисовке.
    const tr = (s) => (window.GameLang && typeof s === 'string') ? window.GameLang.phrase(s) : s;
    let html = '';
    window.quests.forEach((q, idx) => {
        let isDone = q.current >= q.target;
        let btnText = q.claimed ? tr("Получено") : (isDone ? tr("Забрать награду") : `${q.current} / ${q.target}`);
        let btnClass = q.claimed ? "btn-quest disabled" : (isDone ? "btn-quest glint-btn active" : "btn-quest disabled");
        let btnAction = (isDone && !q.claimed) ? `onclick="claimQuestReward('${q.id}')"` : '';

        html += `
        <div class="quest-card" style="margin-bottom: 10px;">
            <div class="quest-icon" style="font-size: 1.8rem;">${window.renderQuestIcon(q)}</div>
            <div class="quest-info">
                <div class="quest-title">${tr(q.title)}</div>
                <div style="color: #88a3d6; font-size: 0.85rem; margin-bottom: 6px; line-height: 1.3;">${tr(q.desc)}</div>
                <div class="quest-reward">${tr(`Награда: ${q.rewardGold} <img src="icons/gold.png" class="ui-icon" style="width:1.1em;height:1.1em;"> + ${q.rewardXp} XP`)}</div>
                <button class="${btnClass}" ${btnAction} style="align-self: flex-start;">${btnText}</button>
            </div>
        </div>`;
    });

    listEl.innerHTML = html;
};

// Сбор награды
window.claimQuestReward = function(indexOrId) {
    if (!window.quests) return;
    // Награда ищется по id: перегенерация дейликов между рендером и кликом
    // больше не выдаёт награду чужого квеста (старый вызов по индексу сохранён).
    let q = (typeof indexOrId === 'string')
        ? window.quests.find(x => x && x.id === indexOrId)
        : window.quests[indexOrId];
    if (!q || q.current < q.target || q.claimed) return;

    q.claimed = true;
    if (window.SoundManager) window.SoundManager.playUI('quest_done');
    if (typeof playerGold !== 'undefined') playerGold += q.rewardGold;
    else if (typeof window.playerGold !== 'undefined') window.playerGold += q.rewardGold;
    if (typeof window.gainXp === 'function') window.gainXp(q.rewardXp);

    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    if (typeof window.saveGame === 'function') window.saveGame();
    window.renderQuests();

    if (typeof window.showLootAlert === 'function') {
        window.showLootAlert(`<b>ЗАДАНИЕ ВЫПОЛНЕНО!</b><br><br>Получено:<br>${q.rewardGold} <img src="icons/gold.png" class="ui-icon"><br>${q.rewardXp} XP`);
    }
};