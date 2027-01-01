// ==========================================
// БИБЛИОТЕКА ЗНАНИЙ (js/data.js)
// Здесь хранятся все статические данные игры
// ==========================================

const SCENE_REGISTRY = window.SCENE_REGISTRY = {
    elder: {
        interrupt: {
            step1: 'Стой, Избавитель! Эти мертвецы... они другие. Из тумана выходят Павшие рыцари, закованные в броню. Тебе не выстоять против них голыми руками!',
            step1Button: 'Я справлюсь. Отойди.',
            step2: 'Нет! Послушай старика. Без крепкой опоры за спиной у тебя ничего не выйдет. Нам нужно развить деревню, чтобы мы могли торговать, и ты смог покупать книги заклинаний и броню.',
            step2Button: 'И как мне это сделать?',
            step3: 'В лесах бродят дикие звери. Охоться на них. Шкуры, которые ты добудешь, приноси мне — я обменяю их на древесину и камень в соседних поселениях. Нам нужно отстроить Ратушу, а затем Лесопилку и Каменоломню.',
            step3Button: 'Хорошо. Я добуду шкуры.'
        },
        undeadLoss: {
            step1: 'Господин, вы еле живы! Я вовремя вас вытащил... Эти мертвецы слишком сильны. Но послушайте, когда местный дворянин бежал от некроманта, он бросил в ратуше старые магические фолианты!',
            step1Button: 'Показывай. Любая магия сейчас будет кстати.'
        },
        townHall: {
            step1: 'Г-господин! Вы живой?! Ох, святые угодники... Год назад... этот проклятый некромант... он поднял наших мертвецов! Превратил их в послушных солдат и начал набеги. Кто-то примкнул к этому безумцу от страха, кто-то сбежал... А я не могу. Всю жизнь деревню эту строил, каждую доску сам вытесывал. Как же я её брошу?',
            step1Button: 'Успокойся. Я всё исправлю.',
            heroPlan: 'Я намерен восстановить эту деревню. И покончить с некромантом, потому что я Изба... нет, потому что по-другому нельзя. Мертвые должны упокоиться, а тот, кто совершил святотатство, должен познать мощь правосудия.',
            heroPlanKilled: ' И я убью его за это. Без малейших сомнений.',
            heroPlanSpared: ' Я найду его и заставлю ответить за содеянное. Накажу по всей строгости... правда, пока не решил как именно.',
            heroPlanButton: 'Приступить к восстановлению',
            step3: 'Мы готовы к работе, господин Избавитель. Ждём ваших указаний по восстановлению зданий. Откройте вкладку Домен!',
            step3Button: 'Я зайду позже.'
        },
        blockedMidlock: 'Я не готов двигаться дальше. Надо восстановить деревню и одолеть некроманта.',
        amulet: {
            step1: 'Избавитель! Ты слышишь меня? Кристалл связи, что я дал тебе в деревне, запульсировал древней магией! Он связал наши души способностью обратного перемещения.',
            step1Button: 'Да, староста, я слышу тебя. Что происходит?',
            step2: 'Аристократы в центре Мидлока слишком опасны, их аура страха убьёт тебя без должной подготовки! Но теперь ты можешь использовать этот амулет, чтобы в любой момент вернуться обратно в безопасную деревню.',
            step2Button: 'Зачем мне возвращаться?',
            step3: 'В окрестностях деревни всё ещё полно диких зверей. Охота на них принесёт тебе ресурсы, на которых можно заработать много золота для покупки мощной экипировки в местном магазине! Возвращайся, наберись сил, купи защиту от страха, и только потом штурмуй центр!',
            step3Button: 'Спасибо за совет, староста. Я понял.'
        },
        ringTransition: {
            step1: 'Теперь пора двигаться дальше.',
            step1Button: 'Далее',
            request: 'Господин, подождите! Я вижу у вас кольцо этого чудовища... Прошу, отдайте его мне как знак победы над злом, чтобы мы сохранили его в назидание потомкам. Обещаю, я дам вам взамен нашу семейную реликвию.',
            giveButton: 'Хорошо, держи. Оно мне ни к чему.',
            keepButton: 'Нет. Это мой трофей, он останется у меня.',
            given: 'Безмерно благодарен! Как и обещал, вот Крест Старосты. Он защитит вас.',
            givenButton: 'Спасибо.',
            kept: 'Как скажете, господин. Ваше право.',
            noRing: 'Я хотел бы отблагодарить вас...',
            keptButton: 'Далее',
            farewell: 'Смотрите, что я ещё нашёл! Это кристалл из поместья нашего бывшего хозяина. С его помощью вы сможете всегда вернуться в деревню, куда бы вас ни забросила судьба. Берегите себя!',
            warmButton: 'Прощай, старый друг. Береги деревню. (Тепло попрощаться)',
            coldButton: 'Молча забрать кристалл и уйти. (Проигнорировать)'
        }
    },
    necromancer: {
        preBattle: {
            step1: 'Ты добрался до меня... Значит, трое мертвецов не смогли остановить последнего из тех, кто ещё называет себя Избавителем.',
            step1Button: 'Как тебя зовут?',
            step2: 'Имя? Какая в сущности разница. Избавителей больше нет. Значит, каждый волен решать сам, что ему делать.',
            step2Button: 'Зачем ты делаешь это?',
            step3: 'Я делаю то, что считаю нужным. Когда старые клятвы сгнили, остаётся только самому выбрать, во что превратить свою силу.',
            step3Button: 'Румис отвечает',
            step4: 'Ошибаешься. Потому что я... всё ещё Избавитель.',
            step4Button: 'В бой!'
        }
    },
    midlockArrival: [
        { img: 'img/midlock_entrance.jpg', fallback: 'img/bg_midlock.webp', text: 'С наступлением ночи Избавитель достиг руин города Мидлок.' },
        { img: 'img/spirit_entrance.jpg', fallback: 'img/bg_midlock_center.webp', text: 'Внезапно, из руин начали появляться призраки Мидлока — его вечные стражи.' }
    ]
};

// Рендер иконки сущности: картинка из icons/ (без текстового эмодзи-фоллбэка).
window.renderEntityIcon = function(obj, size) {
    if (!obj) return '';
    let file = (typeof obj.icon === 'string' && obj.icon.indexOf('icons/') === 0) ? obj.icon : '';
    if (!file) return '';

    let imgStyle = size ? ` style="width:${size}; height:${size};"` : '';
    return `<img src="${file}" class="slot-icon-img"${imgStyle} alt="" onerror="this.style.display='none';">`;
};

const ClassDictionary = {
    "Защитник": {
        icon: "icons/class_defender.png",
        emoji: "",
        baseStats: { hp: 500, shield: 1 },
        spells: [
            { id: 'base', name: "Магический удар", desc: "Мощная атака чистой магией. Урон зависит от маны.", icon: "icons/spell_strike.png", emoji: "" },
            { id: 'shield', name: "Элементарный щит", desc: "Поглощает 50% урона.", icon: "icons/spell_shield.jpg", emoji: "" },
            { id: 'constanta', name: "Константа", desc: "Снижает урон до 1. Против сильных врагов может не выдержать их мощи.", icon: "icons/spell_constanta.png", emoji: "", isLibrary: true }
        ]
    },
    "Целитель": {
        icon: "icons/class_healer.png",
        emoji: "",
        baseStats: { hp: 600, shield: 0 },
        spells: [
            { id: 'base', name: "Магический удар", desc: "Мощная атака чистой магией. Урон зависит от маны.", icon: "icons/spell_strike.png", emoji: "" },
            { id: 'heal', name: "Исцеление", desc: "Восстанавливает часть здоровья за счет маны.", icon: "icons/spell_heal.jpg", emoji: "" },
            { id: 'stun_undead', name: "Изгнание нежити", desc: "Оглушает нежить на 2 атаки. Не работает на других.", icon: "icons/spell_stun_undead.png", emoji: "", isLibrary: true }
        ]
    },
    "Аннигилятор": {
        icon: "icons/class_annihilator.png",
        emoji: "",
        baseStats: { hp: 400, shield: 0 },
        spells: [
            { id: 'base', name: "Магический удар", desc: "Мощная атака чистой магией. Урон зависит от маны.", icon: "icons/spell_strike.png", emoji: "" },
            { id: 'firestorm', name: "Буря огня", desc: "Наносит примерно вдвое больше урона. Растёт с уровнем навыка.", icon: "icons/spell_firestorm.png", emoji: "" },
            { id: 'anti_undead', name: "Испепеление", desc: "Огромный доп. урон по нежити.", icon: "icons/spell_anti_undead.png", emoji: "", isLibrary: true }
        ]
    },
    "Искуситель": {
        icon: "icons/class_tempter.png",
        emoji: "",
        baseStats: { hp: 400, shield: 0 },
        spells: [
            { id: 'base', name: "Магический удар", desc: "Мощная атака чистой магией. Урон зависит от маны.", icon: "icons/spell_strike.png", emoji: "" },
            { id: 'blind', name: "Ослепление", desc: "Враг промахнется следующей атакой.", icon: "icons/spell_blind.jpg", emoji: "" },
            { id: 'mind_control', name: "Контроль сознания", desc: "Враг нанесёт следующий удар самому себе.", icon: "icons/spell_mind_control.png", emoji: "", isLibrary: true }
        ]
    },
    "Друид": {
        icon: "icons/class_druid.png",
        emoji: "",
        baseStats: { hp: 450, shield: 0 },
        spells: [
            { id: 'base', name: "Магический удар", desc: "Мощная атака чистой магией. Урон зависит от маны.", icon: "icons/spell_strike.png", emoji: "" },
            { id: 'spirit', name: "Призыв духа", desc: "Защитный дух принимает 30% урона на себя.", icon: "icons/spell_spirit.png", emoji: "" },
            { id: 'release', name: "Высвобождение", desc: "Дух обрушивает впитанный урон на врага.", icon: "icons/spell_release.png", emoji: "", isLibrary: true }
        ]
    }
};

// === СПЕЛЛЫ ИЗБАВИТЕЛЯ 50-ГО УРОВНЯ (ОБУЧЕНИЕ) ===
window.tutorialSpells = [
    { id: 'tut_strike', name: "Магический шквал", desc: "Первозданная магия Избавителя высшего круга. Наносит 4 000+ урона.", icon: "icons/spell_strike.png", emoji: "", cost: 25 },
    { id: 'tut_constanta', name: "Абсолютная Константа", desc: "Древнейший барьер Ордена. Сводит любой входящий урон к 1.", icon: "icons/spell_constanta.png", emoji: "", cost: 20 },
    { id: 'tut_meteor', name: "Карающий метеорит", desc: "Ультимативное заклинание. Испепеляет древних титанов и драконов.", icon: "icons/spell_anti_undead.png", emoji: "", cost: 50 }
];

const beasts = [
    { id: 'boar',   name: "Дикий кабан",   icon: "icons/boar.png",   emoji: "", hp: 720, dmg: 58, ability: "charge",     passive: "armor",    desc: "Густая шерсть. Каждые 3 хода — таран." },
    { id: 'wolf',   name: "Дикий волк",    icon: "icons/wolf.png",   emoji: "", hp: 560, dmg: 72, ability: "pack",       passive: "crit",     desc: "Критический урон растёт после каждого нападения." },
    { id: 'fox',    name: "Дикий лис",     icon: "icons/fox.png",    emoji: "", hp: 420, dmg: 88, ability: "evasion",    passive: "regen",    desc: "Воскрешает себе 3% HP и иногда уворачивается." },
    { id: 'eagle',  name: "Хищный орел",   icon: "icons/eagle.png",  emoji: "", hp: 500, dmg: 82, ability: "divebomb",   passive: "speed",    desc: "Часто бьёт первым. Раз в 4 хода — смертоносное пикирование." },
    { id: 'bear',   name: "Бурый медведь", icon: "icons/boar.png",   emoji: "", hp: 1100, dmg: 66, ability: "maul",       passive: "thick_fur",desc: "Толстый мех снижает урон. Пробуждает ярость ниже 40% HP." },
    { id: 'spider', name: "Гигантский паук", icon: "icons/wolf.png", emoji: "", hp: 480, dmg: 74, ability: "venom",      passive: "web",      desc: "Накладывает яд, который тикает 3 хода подряд." }
];

const shardTypes = [
    { id: 'pulse',   name: "Пульсирующий осколок",  icon: "icons/spirit_weak.png", emoji: "", hp: 1100, dmg: 46, ability: "pulse",     desc: "Наращивает защитный панцирь и взрывается им." },
    { id: 'hungry',  name: "Алчный осколок",         icon: "icons/spirit_weak.png", emoji: "", hp: 880,  dmg: 54, ability: "drain",     desc: "Крадёт часть здоровья при каждом ударе." },
    { id: 'rage',    name: "Неистовый осколок",     icon: "icons/spirit_weak.png", emoji: "", hp: 760,  dmg: 62, ability: "frenzy",    desc: "С каждым ходом становится злее: к концу боя урон ×1.8." },
    { id: 'prison',  name: "Осколок-тюрьма",        icon: "icons/spirit_weak.png", emoji: "", hp: 980,  dmg: 50, ability: "paralyze",  desc: "Замирает, копит энергию — оглушает следующим ходом." }
];

const eliteUndead = [
    { id: 'boss_anni', name: "Мертвец-Аннигилятор", icon: "icons/undead_annig.png", emoji: "", hp: 900, dmg: 80, rewardGold: 300, rewardXp: 150, ability: "exhaustion", drop: "ring_ember" },
    { id: 'boss_def', name: "Мертвец-Защитник", icon: "icons/undead_safe.png", emoji: "", hp: 1400, dmg: 120, rewardGold: 500, rewardXp: 220, ability: "shield", drop: "rusty_chest" },
    { id: 'boss_druid', name: "Мертвец-Друид", icon: "icons/undead_druo.png", emoji: "", hp: 1700, dmg: 140, rewardGold: 800, rewardXp: 300, ability: "spirit", drop: "amulet_absorb" },
    { id: 'boss_tempter', name: "Мертвец-Искуситель", icon: "icons/undead_tempter.png", emoji: "", hp: 2000, dmg: 150, rewardGold: 1200, rewardXp: 400, ability: "blind", drop: "eye_truth" },
    { id: 'boss_healer', name: "Мертвец-Целитель", icon: "icons/undead_healer.png", emoji: "", hp: 2400, dmg: 80, rewardGold: 2000, rewardXp: 600, ability: "rot", drop: "tome_deliverer" },
    { id: 'boss_necromancer', name: "Некромант", icon: "icons/necromage.jpg", emoji: "", hp: 2400, dmg: 160, rewardGold: 5000, rewardXp: 2000, ability: "all", drop: "" }
];

const itemsDB = {
    "beast_skin": { id: "beast_skin", type: "resource", name: "Шкура зверя", desc: "Обменяйте у старосты на стройматериалы или продайте.", icon: "icons/item_beast_skin.png", emoji: "" },
    "potion_small_heal": { id: "potion_small_heal", type: "consumable", name: "Малое зелье здоровья", desc: "Восстанавливает 100 HP + 10% от макс. HP. Можно выпить прямо в бою.", icon: "icons/item_potion_small_heal.png", emoji: "" },
    "potion_mid_heal": { id: "potion_mid_heal", type: "consumable", name: "Среднее зелье здоровья", desc: "Восстанавливает 300 HP + 25% от макс. HP. Можно выпить прямо в бою.", icon: "icons/item_potion_mid_heal.webp", emoji: "" },
    "potion_big_heal": { id: "potion_big_heal", type: "consumable", name: "Большое зелье здоровья", desc: "Полностью восстанавливает здоровье. Можно выпить прямо в бою.", icon: "icons/item_potion_big_heal.webp", emoji: "" },
    "potion_mana": { id: "potion_mana", type: "consumable", name: "Зелье маны", desc: "Мгновенно восстанавливает 50% маны. Можно выпить прямо в бою.", icon: "icons/item_potion_mana.webp", emoji: "" },
    "elixir_rage": { id: "elixir_rage", type: "consumable", name: "Эликсир ярости", desc: "+25% к урону заклинаний на 3 хода. Можно выпить прямо в бою.", icon: "icons/item_elixir_rage.webp", emoji: "" },
    "elixir_stone": { id: "elixir_stone", type: "consumable", name: "Эликсир каменной кожи", desc: "+30% к броне на 3 хода. Можно выпить прямо в бою.", icon: "icons/item_elixir_stone.webp", emoji: "" },
    "elixir_purge": { id: "elixir_purge", type: "consumable", name: "Эликсир очищения", desc: "Снимает ВСЕ дебаффы: ожог, паралич, страх, истощение маны и Выжигание души. Можно выпить прямо в бою.", icon: "icons/item_elixir_purge.webp", emoji: "" },
    "scroll_retreat": { id: "scroll_retreat", type: "consumable", name: "Свиток отступления", desc: "Позволяет бесследно покинуть любой бой.", icon: "icons/item_scroll_retreat.webp", emoji: "" },

    // === СНАРЯЖЕНИЕ ДУРРИАНА (глава 3, ветка изгнания) ===
    // БАГ (аудит 20.10): эти три предмета регистрировались в itemsDB только
    // в рантайме (story_act3_failed.js, магазин Дурриана). itemsDB не
    // сериализуется, а playerInventory.equip — сериализуется: после reload
    // купленное и надетое снаряжение исчезало из инвентаря и из статов
    // (getEquipStats возвращал нули) — 300 золота за оружие пропадали.
    "durrian_edge_blade": { id: "durrian_edge_blade", type: "equip", slot: "weapon", name: "Клинок Свечного Ножа", desc: "Урон +12. Освящённая сталь.", icon: "icons/equip_def_weapon.png", emoji: "", bonusDmg: 12, bonusArmor: 0, bonusHp: 0 },
    "durrian_ward_mail": { id: "durrian_ward_mail", type: "equip", slot: "body", name: "Кольчуга Оберега", desc: "Броня +6, ХП +200.", icon: "icons/equip_def_body.png", emoji: "", bonusDmg: 0, bonusArmor: 6, bonusHp: 200 },
    "durrian_sight_ring": { id: "durrian_sight_ring", type: "equip", slot: "ring", name: "Перстень Прозрения", desc: "Урон +15, Броня +2.", icon: "icons/item_ring_ember.png", emoji: "", bonusDmg: 15, bonusArmor: 2, bonusHp: 0 },

    // === АЛХИМИЯ ИРИСМУНДА (глава 3): эссенции и зелья старого алхимика ===
    "essence_positive": { id: "essence_positive", type: "consumable", name: "Положительная эссенция", desc: "Дрожащий сгусток светлой силы из Проклятого светлолесья. Основа варева старого алхимика.", icon: "icons/essence_positive.webp", emoji: "" },
    "essence_negative": { id: "essence_negative", type: "consumable", name: "Отрицательная эссенция", desc: "Тяжёлая тёмная жижа из Алчного провала. Основа варева старого алхимика.", icon: "icons/essence_negative.webp", emoji: "" },
    "essence_neutral":  { id: "essence_neutral",  type: "consumable", name: "Нейтральная эссенция", desc: "Пыль с Опустошённых холмов, не тяготеет ни к свету, ни к тьме. Основа варева старого алхимика.", icon: "icons/essence_neutral.webp", emoji: "" },
    "potion_solar":   { id: "potion_solar",   type: "consumable", name: "Светозарное зелье", desc: "Восстанавливает 200 ХП + 15% макс. ХП и смывает Выжигание души (свет сильнее молитвы). Пить в бою.", icon: "icons/potion_solar.webp", emoji: "" },
    "potion_maim":    { id: "potion_maim",    type: "consumable", name: "Зелье увечий", desc: "Враг получает 250 урона в конце каждого своего хода, 3 хода. Пить в бою.", icon: "icons/potion_maim.webp", emoji: "" },
    "potion_clarity": { id: "potion_clarity", type: "consumable", name: "Зелье ясности", desc: "Возвращает 50% маны и снимает паралич и страх. Пить в бою.", icon: "icons/potion_clarity.webp", emoji: "" },
    "nanny_balm": { id: "nanny_balm", type: "resource", name: "Запретный бальзам", desc: "Особый сбор из теневых эссенций по рецепту старого алхимика. То, чего не даёт инквизиционная молитва.", icon: "icons/nanny_balm.webp", emoji: "" },
    "potion_invisibility": { id: "potion_invisibility", type: "consumable", name: "Зелье невидимости", desc: "Мутная жидкость пепельного цвета. Выпитое у ворот города делает выпившего незаметным для стражи на время одного прохода. Не для боя.", icon: "icons/potion_invisibility.webp", emoji: "" },
    "potion_drunk": { id: "potion_drunk", type: "consumable", name: "Опьяняющее зелье", desc: "Крепкое варево: у алхимика — из нейтральной эссенции, у стражи — честная фляжная брага. Слугам в благородном доме нельзя, повару — очень нужно. Или выпей сам, если не дорожишь репутацией.", icon: "icons/potion_drunk.webp", emoji: "" },
    "potion_elusive": { id: "potion_elusive", type: "consumable", name: "Отвар неуловимости", desc: "Уникальный подарок повара Каспара (продать нельзя). В бою: +10% макс. ХП и 2 хода «Неуловимости» — враг не может взять Избавителя в цель, кроме АоЕ заклинаний.", icon: "icons/potion_elusive.webp", emoji: "", noSell: true },

    // === КВЕСТ «ТЕНЬ НАД ГРАФОМ» (первый акт главы 3): Лориан, Глоук, снадобье ===
    "count_breath_phial": { id: "count_breath_phial", type: "consumable", name: "Флакон графского дыхания", desc: "Воздух, собранный у самого ложа графа Ирисмунда, — то, чем он дышит в болезни. По одному дыханию нос старого алхимика ещё чего-то стоит, а точный диагноз ставит только его ученик. Продать нельзя.", icon: "icons/count_breath_phial.webp", emoji: "", noSell: true },
    "duskcap": { id: "duskcap", type: "consumable", name: "Сумеречник", desc: "Гриб-падальщик из старых цистерн под Нижним Ирисмундом: растёт там, где сыро, темно и есть высосанная жизнь. Ключевой ингредиент снадобья для графа. Продать нельзя.", icon: "icons/duskcap.webp", emoji: "", noSell: true },
    "count_cure": { id: "count_cure", type: "consumable", name: "Снадобье для графа", desc: "Варево по пометкам Лориана: малое зелье здоровья да сумеречник, впитавший высосанную жизнь. То, чего не смогли молитвы инквизиции. Нести Элеоноре в дом Ирисмундов. Продать нельзя.", icon: "icons/count_cure.webp", emoji: "", noSell: true },
    // === КВЕСТ ЛИНЫ «СВЕЧНЫЕ НОЖИ» ===
    "lina_note": { id: "lina_note", type: "consumable", name: "Записка архивариуса", desc: "Канцелярская записка, которую больной граф отдал Каспару: о прибытии в Ирисмунд «лиц с делами государственной важности». Лежала в архиве библиотеки под стражей духа-хранителя. Нести Лине — или прочитать самому, если рука не дрогнет. Продать нельзя.", icon: "icons/lina_note.webp", emoji: "", noSell: true },
    // === ВЕТКА АРХИТЕКТОРА (акт 2): учебники Эвглена ===
    "arch_book_maners": { id: "arch_book_maners", type: "consumable", name: "Учебник хороших манер", desc: "Толстый том о поклонах и приветствиях: поклон соразмерен положению; первым приветствуют старшего по положению; взгляд при поклоне — в пол. Перечитывайте — экзаменатор строг. Продать нельзя.", icon: "icons/lucian.png", emoji: "", noSell: true },
    "arch_book_build": { id: "arch_book_build", type: "consumable", name: "Учебник по архитектуре Галмонда", desc: "Свод правил зодчих: окно-роза храмов Гвендины смотрит на восток; распор свода принимает контрфорс; несущие арки не ставят на сырой раствор. Перечитывайте — экзаменатор строг. Продать нельзя.", icon: "icons/lucian.png", emoji: "", noSell: true },
    // === ДЕНЬ 9 (акт 2): варево Лины против света Гвендины ===
    "potion_lightward": { id: "potion_lightward", type: "consumable", name: "Снадобье светлой стражи", desc: "Варево Лины из «Лишённых света»: на один бой усиливает СОПРОТИВЛЕНИЕ СВЕТУ на +25%. Против света Гвендины и её слуг не спасёт ничего, кроме этого. В Ирисмунде врагов света нет — сберегите на дорогу дальше. Продать нельзя.", icon: "icons/potion_lightward.webp", emoji: "", noSell: true },
    // === ГЛОУК ЕДИНСТВЕНЕН: встреча только с прикормкой Лориана ===
    "glouk_bait": { id: "glouk_bait", type: "consumable", name: "Прикормка для глоука", desc: "Мутная гремучая мешанина по рецепту Лориана: пахнет так, что тварь из Мглистой Пустыни поднимется со дна. Без неё глоук не покажется и не подохнет. Продать нельзя.", icon: "icons/glouk_bait.webp", emoji: "", noSell: true },
    // === БАЛ: Вейсмарское вино со столика (лимит 3; боевое зелье + взятка) ===
    "weismar_wine": { id: "weismar_wine", type: "consumable", name: "Вейсмарское вино", desc: "Густое янтарное вино с бала-маскарада. В бою мгновенно возвращает магию до предела и не даёт ей опуститься на один ход. А ещё некоторые особенно упрямые личности не откажутся от бокала. Продать нельзя.", icon: "icons/weismar_wine.png", emoji: "", noSell: true },
    // === ТРОФЕИ ГЛАВНЫХ БОССОВ (вариант С, 15.10): меренный лут боёв
    // Мармаса и Галдика вместо экипировки с боссов (золото/опыт выдаёт
    // combat_end.js, предметы — сюда). ===
    "trophy_marmas_mask": { id: "trophy_marmas_mask", type: "resource", name: "Маска брата", desc: "Обличие, в котором Мармас носил имя Галдика. Под маской не было другого лица — только выученная роль и чужой голос в горле. Продать нельзя.", icon: "icons/galdik_ball.png", emoji: "", noSell: true },
    "trophy_candle_knife": { id: "trophy_candle_knife", type: "resource", name: "Свечной нож", desc: "Нож из ордена Свечных Ножей, оплавленный в безумии последнего боя. Сталь помнит свет, даже когда рука забыла, кому она служила. Продать нельзя.", icon: "icons/spencer.png", emoji: "", noSell: true },
    // === КВЕСТ БАРТО «ОТЧАЯНИЕ СЛАБОВЕРЯЩЕГО»: награда-выбор ===
    "amulet_empty_chalice": { id: "amulet_empty_chalice", type: "equip", slot: "amulet", name: "Амулет Пустой чаши", desc: "Резьба Барто: враг в бою входит в неё, как в чашу, — макс. здоровье врага −5%.", bonusDmg: 3, bonusArmor: 2, icon: "icons/item_amulet_chalice.webp", emoji: "" },
    "amulet_marevo": { id: "amulet_marevo", type: "equip", slot: "amulet", name: "Амулет Марева", desc: "Резьба Барто: +500 иллюзорного здоровья в бою. Вражеский контроль срывает марево — и бьёт на 200.", bonusDmg: 3, bonusArmor: 2, icon: "icons/item_amulet_marevo.webp", emoji: "" },

    "magic_book": { id: "magic_book", type: "skill_book", name: "Книга магии", desc: "Прокачивает Магический удар. Обычная.", icon: "icons/item_magic_book.png", emoji: "" },
    "book_shield": { id: "book_shield", type: "skill_book", name: "Книга Элементарного щита", desc: "Редкая.", icon: "icons/item_book_shield.png", emoji: "" },
    "book_heal": { id: "book_heal", type: "skill_book", name: "Книга Исцеления", desc: "Редкая.", icon: "icons/item_book_heal.png", emoji: "" },
    "book_firestorm": { id: "book_firestorm", type: "skill_book", name: "Книга Бури огня", desc: "Редкая.", icon: "icons/item_book_firestorm.png", emoji: "" },
    "book_blind": { id: "book_blind", type: "skill_book", name: "Книга Ослепления", desc: "Редкая.", icon: "icons/item_book_blind.png", emoji: "" },
    "book_spirit": { id: "book_spirit", type: "skill_book", name: "Книга Призыва духа", desc: "Редкая.", icon: "icons/item_book_spirit.png", emoji: "" },
    "book_constanta": { id: "book_constanta", type: "skill_book", name: "Трактат Константы", desc: "Эпическая.", icon: "icons/item_book_constanta.png", emoji: "" },
    "book_stun_undead": { id: "book_stun_undead", type: "skill_book", name: "Трактат Изгнания", desc: "Эпическая.", icon: "icons/item_book_stun_undead.png", emoji: "" },
    "book_anti_undead": { id: "book_anti_undead", type: "skill_book", name: "Трактат Свергающего огня", desc: "Эпическая.", icon: "icons/item_book_anti_undead.png", emoji: "" },
    "book_mind_control": { id: "book_mind_control", type: "skill_book", name: "Трактат Контроля сознания", desc: "Эпическая.", icon: "icons/item_book_mind_control.png", emoji: "" },
    "book_release": { id: "book_release", type: "skill_book", name: "Трактат Высвобождения", desc: "Эпическая.", icon: "icons/item_book_release.png", emoji: "" },
    "tome_of_mind": { id: "tome_of_mind", type: "consumable", name: "Тайный трактат: Подчинение", desc: "Позволяет применять Контроль сознания на элитных боссах.", icon: "icons/item_tome_of_mind.png", emoji: "" },
    "tome_deliverer": { id: "tome_deliverer", type: "consumable", name: "Том Избавителя", desc: "Открывает легендарную магию.", icon: "icons/item_tome_deliverer.png", emoji: "" },
    
    "fear_amulet": { id: "fear_amulet", type: "equip", slot: "amulet", name: "Амулет Бесстрашия", desc: "Снижает накопление Страха на 30%.", bonusDmg: 5, bonusArmor: 2, icon: "icons/item_fear_amulet.png", emoji: "" },
    "ring_necromancer": { id: "ring_necromancer", type: "equip", slot: "ring", name: "Кольцо Некроманта", desc: "Спасает от смертельного удара. Ломается при снятии.", bonusDmg: 0, bonusArmor: 0, icon: "icons/item_ring_necromancer.png", emoji: "" },
    "ring_memory": { id: "ring_memory", type: "equip", slot: "ring", name: "Кольцо Чужой Памяти", desc: "Память чужого опыта: +5% эффективности заклинаний — Аннигилятору на удар, Целителю на лечение, Искусителю на контроль, Защитнику на литании, Друиду на благословение.", bonusDmg: 10, bonusArmor: 4, bonusHp: 150, icon: "icons/item_ring_necromancer.png", emoji: "" },
    "seal_architect": { id: "seal_architect", type: "equip", slot: "amulet", name: "Печать Зодчего", desc: "Страх копится на 10% медленнее, выжигание маны бьёт на 10% слабее. Только отрицательные эффекты — магические и световые резисты не растут.", bonusDmg: 5, bonusArmor: 2, icon: "icons/item_amulet_elder_cross.png", emoji: "" },
    "chapel_kirtle": { id: "chapel_kirtle", type: "equip", slot: "body", name: "Куртка Храмовника", desc: "Сила храмовника: заклинания инквизиции на 10% сильнее — Клеймо ереси, Литании стойкости и света, Печать молчания, Благословение чащи.", bonusDmg: 5, bonusArmor: 4, bonusHp: 120, icon: "icons/item_rusty_chest.png", emoji: "" },
    "amulet_elder_cross": { id: "amulet_elder_cross", type: "equip", slot: "amulet", name: "Крест Старосты", desc: "+250 Здоровья. Бонус растет с уровнем.", bonusDmg: 0, bonusArmor: 0, icon: "icons/item_amulet_elder_cross.png", emoji: "" },
    "ring_ember": { id: "ring_ember", type: "equip", slot: "ring", name: "Кольцо Тлеющего Угля", desc: "+15 к магическому урону.", bonusDmg: 15, bonusArmor: 0, icon: "icons/item_ring_ember.png", emoji: "" },
    "ring_archmage": { id: "ring_archmage", type: "equip", slot: "ring", name: "Кольцо Архимага", desc: "+25 к магическому урону. Редчайшая работа Ордена.", bonusDmg: 25, bonusArmor: 0, icon: "icons/item_ring_archmage.png", emoji: "" },
    "rusty_chest": { id: "rusty_chest", type: "equip", slot: "body", name: "Ржавый Нагрудник Ордена", desc: "+5 к Броне, +200 к Здоровью.", bonusDmg: 0, bonusArmor: 5, bonusHp: 200, icon: "icons/item_rusty_chest.png", emoji: "" },
    "amulet_absorb": { id: "amulet_absorb", type: "equip", slot: "amulet", name: "Амулет Поглощения", desc: "Сопротивление Истощению.", bonusDmg: 5, bonusArmor: 0, icon: "icons/item_amulet_absorb.png", emoji: "" },
    "eye_truth": { id: "eye_truth", type: "equip", slot: "head", name: "Око Истины", desc: "Иммунитет к ослеплению, шанс на крит.", bonusDmg: 10, bonusArmor: 2, icon: "icons/item_eye_truth.png", emoji: "" },
    
    "weak_def_head": { id: "weak_def_head", type: "equip", slot: "head", name: "Шляпа слабого защитника", desc: "Часть сета Защитника.", bonusDmg: 2, bonusArmor: 1, icon: "icons/equip_def_head.png", emoji: "" },
    "weak_def_feet": { id: "weak_def_feet", type: "equip", slot: "feet", name: "Сапоги слабого защитника", desc: "Часть сета Защитника.", bonusDmg: 1, bonusArmor: 1, icon: "icons/equip_def_feet.png", emoji: "" },
    "weak_def_body": { id: "weak_def_body", type: "equip", slot: "body", name: "Мантия слабого защитника", desc: "Часть сета Защитника.", bonusDmg: 2, bonusArmor: 2, icon: "icons/equip_def_body.png", emoji: "" },
    "weak_def_weapon": { id: "weak_def_weapon", type: "equip", slot: "weapon", name: "Посох слабого защитника", desc: "Часть сета Защитника.", bonusDmg: 5, bonusArmor: 0, icon: "icons/equip_def_weapon.png", emoji: "" },
    
    "weak_heal_head": { id: "weak_heal_head", type: "equip", slot: "head", name: "Шляпа слабого целителя", desc: "Часть сета Целителя.", bonusDmg: 2, bonusArmor: 1, icon: "icons/equip_heal_head.png", emoji: "" },
    "weak_heal_feet": { id: "weak_heal_feet", type: "equip", slot: "feet", name: "Сапоги слабого целителя", desc: "Часть сета Целителя.", bonusDmg: 1, bonusArmor: 1, icon: "icons/equip_heal_feet.png", emoji: "" },
    "weak_heal_body": { id: "weak_heal_body", type: "equip", slot: "body", name: "Мантия слабого целителя", desc: "Часть сета Целителя.", bonusDmg: 2, bonusArmor: 2, icon: "icons/equip_heal_body.png", emoji: "" },
    "weak_heal_weapon": { id: "weak_heal_weapon", type: "equip", slot: "weapon", name: "Посох слабого целителя", desc: "Часть сета Целителя.", bonusDmg: 5, bonusArmor: 0, icon: "icons/equip_heal_weapon.png", emoji: "" },

    "weak_anni_head": { id: "weak_anni_head", type: "equip", slot: "head", name: "Шляпа слабого аннигилятора", desc: "Часть сета Аннигилятора.", bonusDmg: 2, bonusArmor: 1, icon: "icons/equip_anni_head.png", emoji: "" },
    "weak_anni_feet": { id: "weak_anni_feet", type: "equip", slot: "feet", name: "Сапоги слабого аннигилятора", desc: "Часть сета Аннигилятора.", bonusDmg: 1, bonusArmor: 1, icon: "icons/equip_anni_feet.png", emoji: "" },
    "weak_anni_body": { id: "weak_anni_body", type: "equip", slot: "body", name: "Мантия слабого аннигилятора", desc: "Часть сета Аннигилятора.", bonusDmg: 2, bonusArmor: 2, icon: "icons/equip_anni_body.png", emoji: "" },
    "weak_anni_weapon": { id: "weak_anni_weapon", type: "equip", slot: "weapon", name: "Посох слабого аннигилятора", desc: "Часть сета Аннигилятора.", bonusDmg: 5, bonusArmor: 0, icon: "icons/equip_anni_weapon.png", emoji: "" },

    "weak_temp_head": { id: "weak_temp_head", type: "equip", slot: "head", name: "Шляпа слабого искусителя", desc: "Часть сета Искусителя.", bonusDmg: 2, bonusArmor: 1, icon: "icons/equip_temp_head.png", emoji: "" },
    "weak_temp_feet": { id: "weak_temp_feet", type: "equip", slot: "feet", name: "Сапоги слабого искусителя", desc: "Часть сета Искусителя.", bonusDmg: 1, bonusArmor: 1, icon: "icons/equip_temp_feet.png", emoji: "" },
    "weak_temp_body": { id: "weak_temp_body", type: "equip", slot: "body", name: "Мантия слабого искусителя", desc: "Часть сета Искусителя.", bonusDmg: 2, bonusArmor: 2, icon: "icons/equip_temp_body.png", emoji: "" },
    "weak_temp_weapon": { id: "weak_temp_weapon", type: "equip", slot: "weapon", name: "Посох слабого искусителя", desc: "Часть сета Искусителя.", bonusDmg: 5, bonusArmor: 0, icon: "icons/equip_temp_weapon.png", emoji: "" },

    "weak_druid_head": { id: "weak_druid_head", type: "equip", slot: "head", name: "Шляпа слабого друида", desc: "Часть сета Друида.", bonusDmg: 2, bonusArmor: 1, icon: "icons/equip_druid_head.png", emoji: "" },
    "weak_druid_feet": { id: "weak_druid_feet", type: "equip", slot: "feet", name: "Сапоги слабого друида", desc: "Часть сета Друида.", bonusDmg: 1, bonusArmor: 1, icon: "icons/equip_druid_feet.png", emoji: "" },
    "weak_druid_body": { id: "weak_druid_body", type: "equip", slot: "body", name: "Мантия слабого друида", desc: "Часть сета Друида.", bonusDmg: 2, bonusArmor: 2, icon: "icons/equip_druid_body.png", emoji: "" },
    "weak_druid_weapon": { id: "weak_druid_weapon", type: "equip", slot: "weapon", name: "Посох слабого друида", desc: "Часть сета Друида.", bonusDmg: 5, bonusArmor: 0, icon: "icons/equip_druid_weapon.png", emoji: "" }
};

// === АЛХИМИЯ: витрина зелий в магазине ===
// currency: 'gold' | 'diamond'. Все боевые расходники: 1 зелье за ход.
window.potionShop = [
    { id: "potion_small_heal", currency: "gold",    price: 50 },
    { id: "potion_mid_heal",   currency: "diamond", price: 3 },
    { id: "potion_big_heal",   currency: "diamond", price: 8 },
    { id: "potion_mana",       currency: "diamond", price: 3 },
    { id: "elixir_rage",       currency: "diamond", price: 5 },
    { id: "elixir_stone",      currency: "diamond", price: 5 },
    { id: "elixir_purge",      currency: "diamond", price: 4 },
    { id: "scroll_retreat",    currency: "diamond", price: 2 }
];

// === МАГАЗИН АЛМАЗОВ: наборы для реальных покупок ===
// priceRub — справочная цена для витрины; фактические цены задаются в консоли
// платёжной платформы (Яндекс Игры / агрегатор). bonus — бонусные алмазы,
// items — предметы, выдаваемые вместе с набором (стартовый набор).
// Витрина — у «+» рядом со счётчиком алмазов в HUD (openResShop('diamond')).
window.iapPacks = [
    { id: "pack_dia_100", title: "Горсть алмазов",  diamonds: 100, bonus: 0,   priceRub: 99  },
    { id: "pack_dia_300", title: "Мешочек алмазов", diamonds: 300, bonus: 30,  priceRub: 249 },
    { id: "pack_dia_700", title: "Сундук алмазов",  diamonds: 700, bonus: 200, priceRub: 499 },
    { id: "pack_starter", title: "Стартовый набор", diamonds: 150, bonus: 0,   priceRub: 149, items: { elixir_rage: 2, elixir_purge: 1 } }
];

// === МАГАЗИН ЗОЛОТА: наборы для реальных покупок (у «+» рядом со счётчиком золота) ===
window.goldPacks = [
    { id: "pack_gold_5000",  title: "Кошель золота", gold: 5000,  bonus: 0,     priceRub: 99  },
    { id: "pack_gold_15000", title: "Сумка золота",  gold: 15000, bonus: 2500,  priceRub: 249 },
    { id: "pack_gold_40000", title: "Сундук золота", gold: 40000, bonus: 10000, priceRub: 499 }
];

const storyData = [
    { img: 'img/pic1.jpg', text: "Орден Избавителей хранил королевство Галмонда тысячи лет." },
    { img: 'img/pic2.jpg', text: "Однако спустя годы от некогда огромного ордена остались лишь трое магов, не знавших пощады чудовищам и монстрам." },
    { img: 'img/pic3.jpg', text: "И вот однажды один из оставшихся Избавителей получил от короля важное задание — одолеть Серебряного дракона." },
    { img: 'img/pic4.jpg', text: "В тяжелой битве дракон был повержен." },
    { img: 'img/pic5.jpg', text: "Избавитель вернулся ночью, и в коридоре дворца таинственный ассасин лишил его сил с помощью запретной магии, тяжело ранив героя." },
    { img: 'img/pic6.jpg', text: "Чтобы спастись, Избавитель использовал древнюю магию \"Великий побег\", однако на её сотворение ушли последние силы..." },
    { img: 'img/pic6.jpg', text: "Здесь начинается ваша история.", final: true }
];

const endingData = [
    { img: 'img/necro_defeat.jpg', text: "Магия Избавителя пронзила некроманта, обрывая его темный ритуал навсегда." },
    { img: 'img/bg_forest.jpg', text: "Над истерзанным лесом взошло солнце. Земли Галмонда вновь обрели надежду." }
];

// === ДОБАВЛЕН РУМИС КАК АВАТАР ПО УМОЛЧАНИЮ ===
window.playerAvatars = [
    { id: 'av_rumis', name: 'Румис', file: 'icons/rumis.jpg' },
    { id: 'av_mage', name: 'Маг', file: 'icons/av_mage.png' },
    { id: 'av_paladin', name: 'Паладин', file: 'icons/av_paladin.png' },
    { id: 'av_rogue', name: 'Разбойник', file: 'icons/av_rogue.png' },
    { id: 'av_ranger', name: 'Рейнджер', file: 'icons/av_ranger.png' },
    { id: 'av_necromancer', name: 'Некромант', file: 'icons/av_necromancer.png' }
];

window.bossDialogueIcons = {
    'bandit': 'icons/mage.png',
    'elder': 'icons/elder.png',
    'undead': 'icons/enemy_undead.png', 
    'spirit': 'icons/spirit_dialogue.png',
    'ghost': 'icons/ghost_dialogue.jpg',
    'necromancer': 'icons/necromage.jpg',
    'girl': 'icons/girl_knight.png',
    'dragon': 'icons/enemy_dragon.png',
    'spirit_guide': 'icons/ghost_dialogue.jpg',
    'galdik': 'icons/galdik.png'
};

// === АРЕНА И ЛИГИ ===
window.arenaLeagues = [
    { id: 'lily', name: "Лига Ландыша", icon: "icons/league_lily.png", reqPoints: 0 },
    { id: 'wormwood', name: "Лига Полыни", icon: "icons/league_wormwood.png", reqPoints: 100 },
    { id: 'moon', name: "Лига Луны", icon: "icons/league_moon.png", reqPoints: 300 },
    { id: 'peak', name: "Лига Вершины", icon: "icons/league_peak.png", reqPoints: 600 },
    { id: 'divine', name: "Лига Божества", icon: "icons/league_divine.png", reqPoints: 1000 }
];

window.pvpBots = [
    { league: 0, name: "Иллюзия Новичка", hp: 1200, dmg: 80, pierce: 0, spells: ['base'], spellChance: 0.1, rewardPoints: 15, rewardGold: 100 },
    { league: 1, name: "Фантом Воителя", hp: 2500, dmg: 150, pierce: 5, spells: ['base', 'shield'], spellChance: 0.2, rewardPoints: 25, rewardGold: 200 },
    { league: 2, name: "Астральный Гладиатор", hp: 4500, dmg: 250, pierce: 15, spells: ['base', 'firestorm', 'heal'], spellChance: 0.3, rewardPoints: 35, rewardGold: 350 },
    { league: 3, name: "Тень Магистра", hp: 7000, dmg: 400, pierce: 25, spells: ['base', 'blind', 'spirit', 'heal'], spellChance: 0.4, rewardPoints: 50, rewardGold: 500 },
    { league: 4, name: "Эхо Божества", hp: 12000, dmg: 700, pierce: 40, spells: ['base', 'constanta', 'anti_undead', 'mind_control'], spellChance: 0.5, rewardPoints: 75, rewardGold: 800 }
];

window.arenaIcons = {
    'flower': 'icons/ethereal_flower.png',
    'lb_daily': 'icons/lb_daily.png',
    'lb_monthly': 'icons/lb_monthly.png'
};

// === БАЗА ДАННЫХ ДЛЯ ДОРОГ ===
window.roadsDB = [
    { id: 'lawless', name: "Дорога беззакония", img: "icons/road_lawless.png", emoji: "", color: "#ff4d4d", bg: "linear-gradient(180deg, #330000, #1a0000)" },
    { id: 'devastation', name: "Дорога опустошения", img: "icons/road_devastation.png", emoji: "", color: "#aaaaaa", bg: "linear-gradient(180deg, #222222, #111111)" },
    { id: 'power', name: "Дорога власти", img: "icons/road_power.png", emoji: "", color: "#d4af37", bg: "linear-gradient(180deg, #332200, #1a1100)" },
    { id: 'wealth', name: "Дорога богатства", img: "icons/road_wealth.png", emoji: "", color: "#00ffcc", bg: "linear-gradient(180deg, #003322, #001a11)" },
    { id: 'thorns', name: "Дорога терния", img: "icons/road_thorns.png", emoji: "", color: "#00cc00", bg: "linear-gradient(180deg, #002200, #001100)" },
    { id: 'darkness', name: "Дорога тьмы", img: "icons/road_darkness.png", emoji: "", color: "#6600cc", bg: "linear-gradient(180deg, #110022, #080011)" },
    { id: 'destruction', name: "Дорога разрушения", img: "icons/road_destruction.png", emoji: "", color: "#ff6600", bg: "linear-gradient(180deg, #331100, #1a0800)" },
    { id: 'tyranny', name: "Дорога тирании", img: "icons/road_tyranny.png", emoji: "", color: "#ff00ff", bg: "linear-gradient(180deg, #330033, #1a001a)" },
    { id: 'doom', name: "Дорога гибели", img: "icons/road_doom.png", emoji: "", color: "#ff0000", bg: "linear-gradient(180deg, #2a0000, #000000)" }
];

window.roadEnemiesDB = [
    { id: 'dark_follower', name: "Темный последователь", icon: "icons/enemy_dark_follower.jpg", emoji: "", hp: 1000, dmg: 80, ability: "none" },
    { id: 'cursed_thug', name: "Проклятый головорез", icon: "icons/enemy_cursed_thug.jpg", emoji: "", hp: 1200, dmg: 100, ability: "none" },
    { id: 'killer_griffon', name: "Грифон-убийца", icon: "icons/enemy_killer_griffon.jpg", emoji: "", hp: 900, dmg: 120, ability: "none" },
    { id: 'weak_wyvern', name: "Слабая виверна", icon: "icons/enemy_weak_wyvern.jpg", emoji: "", hp: 1400, dmg: 110, ability: "none" },
    { id: 'usurper_spirit', name: "Дух узурпатора", icon: "icons/enemy_usurper_spirit.jpg", emoji: "", hp: 1100, dmg: 90, ability: "ethereal" },
    { id: 'death_herald', name: "Вестник смерти", icon: "icons/enemy_death_herald.jpg", emoji: "", hp: 1300, dmg: 140, ability: "none" },
    { id: 'forgotten_undead', name: "Забытый мертвец", icon: "icons/enemy_forgotten_undead.jpg", emoji: "", hp: 1600, dmg: 70, ability: "exhaustion" },
    { id: 'possessed_skeleton', name: "Одержимый скелет", icon: "icons/enemy_possessed_skeleton.jpg", emoji: "", hp: 800, dmg: 90, ability: "none" },
    { id: 'evil_unicorn', name: "Злой единорог", icon: "icons/enemy_evil_unicorn.jpg", emoji: "", hp: 1000, dmg: 100, ability: "none" }
];

// === НАГРАДЫ ДОРОГ (MVP) ===
// Единый пул для grantRoadRewards (exploration.js). Снаряжение разбито по
// уровню дороги: берётся последний тир с minLevel <= recLevel, но только если
// recLevel в окне [playerLevel - 2, playerLevel + 3] (иначе редкий ролл
// превращается в золото). dailyCaps глушат фарм: сверх потолка — золото.
window.roadRewardPools = {
    essences: ['essence_positive', 'essence_negative', 'essence_neutral'],
    potionsCommon: ['potion_small_heal', 'potion_mana'],
    potionsUncommon: ['potion_mid_heal', 'elixir_rage', 'elixir_stone'],
    gear: [
        { minLevel: 1,  ids: ['weak_def_head', 'weak_def_feet', 'weak_def_body', 'weak_def_weapon', 'weak_heal_head', 'weak_heal_feet', 'weak_heal_body', 'weak_heal_weapon'] },
        { minLevel: 15, ids: ['weak_anni_head', 'weak_anni_feet', 'weak_anni_body', 'weak_anni_weapon', 'weak_temp_head', 'weak_temp_feet', 'weak_temp_body', 'weak_temp_weapon'] },
        { minLevel: 30, ids: ['weak_druid_head', 'weak_druid_feet', 'weak_druid_body', 'weak_druid_weapon', 'rusty_chest', 'amulet_absorb', 'ring_ember'] }
    ],
    dailyCaps: { essence: 6, potion: 6, gear: 1 }
};