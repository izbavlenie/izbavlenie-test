// ==========================================
// МАГАЗИН АРЕНЫ И ОНЛАЙН-НАГРАДЫ (js/ui/arena_shop.js)
// Уникальная валюта, лимиты и элитные товары
// ==========================================

console.log("[Arena Shop] Модуль Магазина Арены успешно загружен в память!");

window.arenaShopDB = {
    // === ОБЫЧНЫЙ МАГАЗИН ===
    'amulet_blood_sand': { type: 'normal', name: 'Кулон Кровавого Песка', icon: 'icons/arena_amulet_blood_sand.png', emoji: '', cost: 1000, limit: 1, limitType: 'account', desc: 'Амулет. Каждый критический урон (Пронзание) восстанавливает 5% максимального ХП.' },
    'ring_gladiator': { type: 'normal', name: 'Перстень Гладиатора', icon: 'icons/arena_ring_gladiator.png', emoji: '', cost: 1000, limit: 1, limitType: 'account', desc: 'Кольцо. Увеличивает Плотность маны на 15%, но снижает броню на 2.' },
    'magic_book': { type: 'normal', name: 'Книга Магии', icon: 'icons/arena_magic_book.png', emoji: '', cost: 150, limit: 3, limitType: 'weekly', desc: 'Случайная книга для повышения уровня ваших заклинаний.' },
    'phantom_chest': { type: 'normal', name: 'Сундук Фантомов', icon: 'icons/arena_phantom_chest.png', emoji: '', cost: 200, limit: 5, limitType: 'weekly', desc: 'Содержит случайный предмет экипировки вашего класса.' },
    // 'oblivion_elixir' убран из витрины: сброс таланта бесплатен, пока у талантов нет очков.
    // Ветка покупки в buyArenaShopItem оставлена для старых сейвов.

    // === ЭЛИТНЫЙ МАГАЗИН (Требуется потратить 1000 осколков) ===
    'tome_vanguard': { type: 'elite', class: 'Защитник', name: 'Фолиант Авангарда', icon: 'icons/arena_tome_vanguard.png', emoji: '', cost: 2000, limit: 1, limitType: 'account', desc: '20% урона, поглощенного Элементарным щитом, отражается во врага.' },
    'tome_light_blood': { type: 'elite', class: 'Целитель', name: 'Учение Света и Крови', icon: 'icons/arena_tome_light_blood.png', emoji: '', cost: 2000, limit: 1, limitType: 'account', desc: 'Избыточное исцеление превращается во временную броню.' },
    'tome_chain_react': { type: 'elite', class: 'Аннигилятор', name: 'Трактат Цепной Реакции', icon: 'icons/arena_tome_chain_react.png', emoji: '', cost: 2000, limit: 1, limitType: 'account', desc: 'Буря огня поджигает врага, нанося 10% урона каждый ход (3 хода).' },
    'tome_mind_mirror': { type: 'elite', class: 'Искуситель', name: 'Зеркало Разума', icon: 'icons/arena_tome_mind_mirror.png', emoji: '', cost: 2000, limit: 1, limitType: 'account', desc: 'Удары врага под Контролем Сознания восстанавливают вам 15% маны.' },
    'scroll_wild_link': { type: 'elite', class: 'Друид', name: 'Свиток Дикой Связи', icon: 'icons/arena_scroll_wild_link.png', emoji: '', cost: 2000, limit: 1, limitType: 'account', desc: 'В бою: призыв духа мгновенно заряжает его накопленный урон на 40% от вашего макс. ХП и вешает статус «Дикая связь» на 2 хода (+15% к поглощению урона духом). Заряженный урон можно обрушить «Высвобождением».' },
    
    'phantom_blade': { type: 'elite', name: 'Клинок Фантома', icon: 'icons/arena_phantom_blade.png', emoji: '', cost: 1500, limit: 1, limitType: 'account', desc: 'Оружие. Урон растет тем сильнее, чем меньше у вас здоровья.' },
    'triumph_mantle': { type: 'elite', name: 'Мантия Триумфатора', icon: 'icons/arena_triumph_mantle.png', emoji: '', cost: 1500, limit: 1, limitType: 'account', desc: 'Броня. Даёт абсолютный иммунитет к Страху на первые 3 хода.' },
    'arena_champion_crown': { type: 'elite', name: 'Корона Чемпиона Арены', icon: 'icons/arena_arena_champion_crown.png', emoji: '', cost: 1500, limit: 1, limitType: 'account', desc: 'Голова. Увеличивает получение Очков Рейтинга на 20%.' }
};

// Иконка товара/предмета: картинка из icon, общий фоллбэк для старых сейвов.
window.renderArenaIcon = function(obj, size) {
    if (!obj) return '';
    if (typeof window.renderEntityIcon === 'function') {
        let h = window.renderEntityIcon(obj, size);
        if (h) return h;
    }
    return '<img src="icons/card_scroll.png" class="slot-icon-img" alt="">';
};

// ==========================================
// РЕГИСТРАЦИЯ ТОВАРОВ АРЕНЫ В ОБЩЕЙ БАЗЕ ПРЕДМЕТОВ
// Раньше этих предметов не было в itemsDB, поэтому даже при выдаче
// инвентарь не смог бы их отрисовать.
// ==========================================
window.registerArenaItems = function() {
    let db = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || null);
    if (!db) return;

    const defs = {
        'amulet_blood_sand': { slot: 'amulet', name: 'Кулон Кровавого Песка', desc: 'Каждый критический урон восстанавливает 5% макс. ХП.', icon: 'icons/arena_amulet_blood_sand.png', emoji: '', bonusDmg: 4, bonusArmor: 3, bonusHp: 0 },
        'ring_gladiator':    { slot: 'ring',   name: 'Перстень Гладиатора',   desc: 'Плотность маны +15%, броня -2.',                  icon: 'icons/arena_ring_gladiator.png', emoji: '', bonusDmg: 8, bonusArmor: -2, bonusHp: 0 },
        'phantom_blade':     { slot: 'weapon', name: 'Клинок Фантома',        desc: 'Урон растёт тем сильнее, чем меньше здоровья.',   icon: 'icons/arena_phantom_blade.png', emoji: '', bonusDmg: 18, bonusArmor: 0, bonusHp: 0 },
        'triumph_mantle':    { slot: 'body',   name: 'Мантия Триумфатора',    desc: 'Иммунитет к Страху на первые 3 хода.',            icon: 'icons/arena_triumph_mantle.png', emoji: '', bonusDmg: 3, bonusArmor: 6, bonusHp: 120 },
        'arena_champion_crown': { slot: 'head', name: 'Корона Чемпиона Арены', desc: 'Очков рейтинга +20%.',                            icon: 'icons/arena_arena_champion_crown.png', emoji: '', bonusDmg: 5, bonusArmor: 4, bonusHp: 80 }
    };

    for (let id in defs) {
        if (!db[id]) db[id] = Object.assign({ id: id, type: 'equip' }, defs[id]);
    }
};

// ==========================================
// ВЫДАЧА КУПЛЕННОГО ТОВАРА
// Раньше buyArenaItem списывал осколки и НИЧЕГО не выдавал.
// ==========================================
window.grantArenaItem = function(itemId, item) {
    let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
    let uEq  = (typeof unlockedEquip !== 'undefined') ? unlockedEquip : window.unlockedEquip;
    if (!pInv) return "";

    pInv.consumables = pInv.consumables || {};
    if (!Array.isArray(pInv.equip)) pInv.equip = [];

    // Расходники
    if (itemId === 'magic_book') {
        pInv.consumables['magic_book'] = (pInv.consumables['magic_book'] || 0) + 1;
        return "Книга магии добавлена в рюкзак.";
    }

    if (itemId === 'phantom_chest') {
        let pClass = (typeof selectedClass !== 'undefined') ? selectedClass : (window.selectedClass || "Защитник");
        let prefix = "weak_def";
        if (pClass === "Аннигилятор") prefix = "weak_anni";
        else if (pClass === "Друид") prefix = "weak_druid";
        else if (pClass === "Целитель") prefix = "weak_heal";
        else if (pClass === "Искуситель") prefix = "weak_temp";

        let slots = ["_head", "_body", "_weapon", "_feet"];
        let dropId = prefix + slots[Math.floor(Math.random() * slots.length)];
        pInv.equip.push(dropId);
        if (Array.isArray(uEq) && !uEq.includes(dropId)) uEq.push(dropId);

        let db = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
        let info = db[dropId] || { name: 'Снаряжение', icon: '', emoji: '' };
        return `Из сундука выпало: <b>${window.renderArenaIcon(info)} ${info.name}</b>`;
    }

    if (itemId === 'oblivion_elixir') {
        window.playerTalents = window.playerTalents || {};
        window.playerTalents.active = 'manaburn';
        if (typeof playerTalents !== 'undefined') playerTalents.active = 'manaburn';
        return "Выбор талантов сброшен. Активным снова стал Манаберн.";
    }

    // Элитные фолианты — пока только флаг. Боевые эффекты ещё предстоит написать.
    if (itemId.indexOf('tome_') === 0 || itemId.indexOf('scroll_') === 0) {
        window.arenaTomes = window.arenaTomes || {};
        window.arenaTomes[itemId] = true;
        return "Знания усвоены. Эффект вступит в силу в бою.";
    }

    // Экипировка
    window.registerArenaItems();
    pInv.equip.push(itemId);
    if (Array.isArray(uEq) && !uEq.includes(itemId)) uEq.push(itemId);
    return "Предмет добавлен в рюкзак — наденьте его в Инвентаре.";
};

window.checkArenaShopWeeklyReset = function() {
    try {
        let now = Date.now();
        let oneWeek = 7 * 24 * 60 * 60 * 1000; 
        
        if (typeof window.lastArenaReset === 'undefined') window.lastArenaReset = now;
        
        if (now - window.lastArenaReset >= oneWeek) {
            if (!window.arenaShopLimits) window.arenaShopLimits = {};
            for (let itemId in window.arenaShopLimits) {
                if (window.arenaShopDB[itemId] && window.arenaShopDB[itemId].limitType === 'weekly') {
                    window.arenaShopLimits[itemId] = 0;
                }
            }
            window.lastArenaReset = now;
            if (typeof window.saveGame === 'function') window.saveGame();
        }
    } catch(e) { console.error("Ошибка при сбросе недельных лимитов:", e); }
};

window.showArenaShop = function() {
    try {
        window.checkArenaShopWeeklyReset();
        window.currentArenaShopTab = 'normal'; 
        window.renderArenaShopModal();
    } catch (e) {
        console.error("Критическая ошибка открытия магазина:", e);
        alert("ОШИБКА: Магазин сломался! " + e.message);
    }
};

window.renderArenaShopModal = function() {
    let modal = document.getElementById('arena-shop-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'arena-shop-modal';
        // Изменили flex-настройки модалки
        modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.9); z-index:9000; display:flex; justify-content:center; align-items:center; padding: 20px 10px;';
        // ДОБАВЛЕНО: закрытие по клику вне окна и по Escape (как в остальных модалках)
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display !== 'none') modal.style.display = 'none';
        });
        document.body.appendChild(modal);
    }

    let bShards = typeof window.battleShards !== 'undefined' ? window.battleShards : 0;
    let spent = typeof window.shardsSpent !== 'undefined' ? window.shardsSpent : 0;
    let isEliteUnlocked = spent >= 1000;
    let isNormalTab = window.currentArenaShopTab === 'normal';
    window.arenaShopLimits = window.arenaShopLimits || {};

    // Разделяем контент на жестко зафиксированную шапку и скроллящийся список (max-height: 85vh)
    let html = `
        <div style="max-width: 400px; width: 100%; max-height: 85vh; display: flex; flex-direction: column; background: #0a0e1c; border: 1px solid #00ffff; border-radius: 8px; box-shadow: 0 0 20px rgba(0,255,255,0.2);">
            
            <!-- Фиксированная шапка -->
            <div style="flex-shrink: 0; background: linear-gradient(180deg, #004466, #001122); padding: 15px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #00ffff; border-top-left-radius: 8px; border-top-right-radius: 8px;">
                <div>
                    <h2 style="font-family: 'Kelly Slab', 'Cormorant Unicase', serif; color: #fff; margin: 0; font-size: 1.2rem; text-shadow: 0 0 5px #00ffff;">Магазин Арены</h2>
                    <div style="color: #00ffff; font-size: 0.9rem; font-weight: bold; margin-top: 5px;"><img src="icons/res_shard.png" class="ui-icon" style="width:1em;height:1em;" alt=""> Осколки: ${bShards}</div>
                </div>
                <button onclick="document.getElementById('arena-shop-modal').style.display='none'" style="background:transparent; border:none; color:#ff4d4d; font-size:2rem; cursor:pointer;">×</button>
            </div>

            <!-- Фиксированные вкладки -->
            <div style="flex-shrink: 0; display: flex; background: #111;">
                <button onclick="window.currentArenaShopTab='normal'; window.renderArenaShopModal();" style="flex:1; padding: 10px; border:none; background: ${isNormalTab ? '#1f273b' : 'transparent'}; color: ${isNormalTab ? '#00ffff' : '#aaa'}; font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-weight: bold; border-bottom: ${isNormalTab ? '2px solid #00ffff' : '2px solid transparent'}; cursor:pointer; transition:0.2s;">Обычный</button>
                <button onclick="window.currentArenaShopTab='elite'; window.renderArenaShopModal();" style="flex:1; padding: 10px; border:none; background: ${!isNormalTab ? '#2a0a2a' : 'transparent'}; color: ${!isNormalTab ? '#ff00ff' : '#aaa'}; font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-weight: bold; border-bottom: ${!isNormalTab ? '2px solid #ff00ff' : '2px solid transparent'}; cursor:pointer; transition:0.2s;">
                    ${isEliteUnlocked ? 'Элитный' : '<img src="icons/ui_lock.png" class="ui-icon" style="width:1em;height:1em;" alt=""> Элитный'}
                </button>
            </div>

            <!-- Область прокрутки -->
            <div style="flex-grow: 1; overflow-y: auto; padding: 15px;">
    `;

    if (!isNormalTab && !isEliteUnlocked) {
        html += `
                <div style="text-align:center; padding: 30px 10px; color:#aaa;">
                    <div style="font-size:3rem; margin-bottom:10px;"><img src="icons/ui_lock.png" class="ui-icon" style="width:1em;height:1em;" alt=""></div>
                    <h3 style="color:#ff4d4d; font-family:'Kelly Slab', 'Cormorant Unicase', serif; margin-bottom:10px;">Элитные товары недоступны</h3>
                    <p style="font-size:0.9rem; line-height:1.4;">Чтобы получить доступ к уникальным фолиантам и снаряжению, докажите свою ценность.</p>
                    <p style="color:#ffcc00; font-size:0.85rem; margin-top:10px;">Потратьте ещё <b>${1000 - spent}</b> <img src="icons/res_shard.png" class="ui-icon" style="width:1em;height:1em;" alt=""> в Обычном магазине.</p>
                </div>
        `;
    } else {
        html += `<div style="display:flex; flex-direction:column; gap:10px;">`;
        for (let itemId in window.arenaShopDB) {
            let item = window.arenaShopDB[itemId];
            if (item.type !== window.currentArenaShopTab) continue;

            let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : "Защитник";
            if (item.class && item.class !== sClass) continue;

            let bought = window.arenaShopLimits[itemId] || 0;
            let canBuy = bought < item.limit;
            let limitText = item.limitType === 'weekly' ? `${bought}/${item.limit} в неделю` : (canBuy ? `Осталось: ${item.limit - bought}` : `Распродано`);

            let btnColor = canBuy ? (bShards >= item.cost ? 'linear-gradient(180deg, #006600, #003300)' : 'linear-gradient(180deg, #660000, #330000)') : '#333';
            let btnBorder = canBuy ? (bShards >= item.cost ? '#00cc00' : '#ff0000') : '#555';

            html += `
                    <div style="background: rgba(20,25,38,0.6); border: 1px solid ${isNormalTab ? '#005566' : '#660066'}; border-radius: 6px; padding: 12px; display: flex; gap: 12px; align-items: center;">
                        <div style="font-size: 2.5rem; text-shadow: 0 0 10px ${isNormalTab ? '#00ffff' : '#ff00ff'};">${window.renderArenaIcon(item, '2.5rem')}</div>
                        <div style="flex:1;">
                            <div style="color: ${isNormalTab ? '#e0f7fa' : '#ffccff'}; font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-weight: bold; font-size: 1rem; margin-bottom: 2px;">${item.name}</div>
                            <div style="color: #aaa; font-size: 0.8rem; margin-bottom: 6px; line-height: 1.3;">${item.desc}</div>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <div style="font-size: 0.8rem; color: #88a3d6;">${limitText}</div>
                                <button onclick="window.buyArenaItem('${itemId}')" style="background: ${btnColor}; border: 1px solid ${btnBorder}; color: #fff; padding: 4px 12px; border-radius: 4px; font-weight: bold; font-size: 0.9rem; cursor: ${canBuy ? 'pointer' : 'not-allowed'}; opacity: ${canBuy ? '1' : '0.5'};">
                                    ${item.cost} <img src="icons/res_shard.png" class="ui-icon" style="width:1em;height:1em;" alt="">
                                </button>
                            </div>
                        </div>
                    </div>
            `;
        }
        html += `</div>`;
    }

    html += `
            </div> <!-- Конец области прокрутки -->
        </div> <!-- Конец окна -->
    `;
    modal.innerHTML = html;
    modal.style.display = 'flex';
};

window.buyArenaItem = function(itemId) {
    let item = window.arenaShopDB[itemId];
    if (!item) return;

    window.arenaShopLimits = window.arenaShopLimits || {};
    // ИСПРАВЛЕНО: без приведения к числу undefined давал NaN. После этого
    // shardsSpent навсегда становился NaN, и элитный магазин (spent >= 1000)
    // не открывался уже никогда, а баланс осколков ломался.
    window.battleShards = Number(window.battleShards) || 0;
    window.shardsSpent = Number(window.shardsSpent) || 0;

    let bought = window.arenaShopLimits[itemId] || 0;
    
    if (bought >= item.limit) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Лимит покупок исчерпан!");
        return;
    }

    if (window.battleShards < item.cost) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Недостаточно Осколков битвы!");
        return;
    }

    window.battleShards -= item.cost;
    window.shardsSpent += item.cost;
    window.arenaShopLimits[itemId] = bought + 1;

    // Синхронизация с голой глобалью (её читает saveGame)
    if (typeof battleShards !== 'undefined') battleShards = window.battleShards;
    if (typeof shardsSpent !== 'undefined') shardsSpent = window.shardsSpent;
    if (typeof arenaShopLimits !== 'undefined') arenaShopLimits = window.arenaShopLimits;

    // ИСПРАВЛЕНО: здесь раньше не было выдачи товара вообще — осколки списывались
    // в никуда, и ни один из 13 предметов не попадал к игроку.
    let grantText = window.grantArenaItem(itemId, item);
    
    if (typeof window.saveGame === 'function') window.saveGame();
    window.renderArenaShopModal();
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    if (typeof window.renderInventory === 'function') window.renderInventory();

    if (typeof window.showLootAlert === 'function') {
        window.showLootAlert(`<b>Успешная покупка!</b><br><br>Вы приобрели: <b style="color:#d4af37;">${window.renderArenaIcon(item)} ${item.name}</b><br><br><small style="color:#00ffcc;">${grantText}</small>`);
    }
};

// Регистрируем экипировку Арены в itemsDB сразу при загрузке модуля
try { window.registerArenaItems(); } catch (e) { console.warn("[Arena Shop] itemsDB ещё не готова:", e); }