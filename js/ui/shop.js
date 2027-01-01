// ==========================================
// МАГАЗИН РЕДКОСТЕЙ (js/ui/shop.js)
// Динамические цены, целевые трактаты и снаряжение
// ==========================================

window.updateShopUI = function() {
    let fearItem = document.getElementById('shop-fear-item');
    if (fearItem) {
        let showFear = (typeof window.aristocratFirstBattleDone !== 'undefined' && window.aristocratFirstBattleDone) ||
                       (typeof aristocratFirstBattleDone !== 'undefined' && aristocratFirstBattleDone);
        fearItem.style.display = showFear ? 'flex' : 'none';
    }

    // === ДИНАМИЧЕСКАЯ ЦЕНА НА СЛУЧАЙНУЮ КНИГУ ===
    let bought = (window.spellBooksRead && window.spellBooksRead['total_bought']) ? window.spellBooksRead['total_bought'] : 0;
    let randomBookCost = 100 + (bought * 50);
    
    let btns = document.querySelectorAll('.shop-buy-btn');
    btns.forEach(btn => {
        if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes("buyItem('skill')")) {
            btn.innerHTML = `Купить за ${randomBookCost} <img src="icons/gold.png" class="ui-icon">`;
        }
    });

    // === ЦЕЛЕВЫЕ ТРАКТАТЫ ОРДЕНА ===
    let shopTab = document.getElementById('tab-shop');
    if (!shopTab) return;

    let dynamicContainer = document.getElementById('dynamic-class-books');
    if (!dynamicContainer) {
        dynamicContainer = document.createElement('div');
        dynamicContainer.id = 'dynamic-class-books';
        shopTab.appendChild(dynamicContainer);
    }

    let isMidlock = typeof window.midlockIntroDone !== 'undefined' && window.midlockIntroDone;

    // === АЛМАЗЫ ЗА РЕАЛЬНЫЕ ДЕНЬГИ перенесены из магазина к «+» у счётчиков в HUD
    // (window.openResShop в js/app/store.js); здесь остаётся только алхимия ===

    // === АЛХИМИЯ: зелья за золото и алмазы (доступны с первой главы) ===
    let pInvShop = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    let dbItemsShop = typeof window.itemsDB !== 'undefined' ? window.itemsDB : (typeof itemsDB !== 'undefined' ? itemsDB : {});
    let alchemyHtml = `<div style="text-align: center; color: #d4af37; font-size: 0.9rem; margin: 25px 0 10px 0; font-family:'Kelly Slab','Cormorant Unicase',serif; border-bottom:1px solid #d4af37; padding-bottom:5px;">Алхимия</div>`;
    (window.potionShop || []).forEach(p => {
        let info = dbItemsShop[p.id] || { name: p.id, desc: '', icon: 'icons/card_alchemy.png', emoji: '' };
        let owned = (pInvShop && pInvShop.consumables && pInvShop.consumables[p.id]) || 0;
        let curIcon = p.currency === 'gold' ? 'icons/gold.png' : 'icons/diamond.png';
        let border = p.currency === 'gold' ? '#d4af37' : '#00b3ff';
        let imgHtml = `<img src="${info.icon || 'icons/card_alchemy.png'}" class="icon-no-frame" onerror="this.style.display='none';" alt="">`;
        alchemyHtml += `
        <div class="shop-item-card" style="border-color:${border}; background: linear-gradient(180deg, rgba(30, 20, 40, 0.85), rgba(12, 8, 20, 0.95));">
            <div class="shop-item-icon-wrapper" style="border-color:${border}; width: 52px; height: 52px;">
                ${imgHtml}
            </div>
            <div class="shop-item-details">
                <div class="shop-item-title" style="color:${border};">${info.name}</div>
                <div class="shop-item-desc">${info.desc}</div>
                <button class="shop-buy-btn glint-btn" style="background: linear-gradient(180deg, #2a1a3a, #150a20); border-color:${border};" onclick="window.buyPotion('${p.id}')">Купить за ${p.price} <img src="${curIcon}" class="ui-icon"></button>
                <div class="shop-item-chance">В сумке: ${owned} · Одно зелье за ход</div>
            </div>
        </div>`;
    });

    if (!isMidlock) {
        dynamicContainer.innerHTML = alchemyHtml;
        return;
    }

    let sClass = typeof selectedClass !== 'undefined' ? selectedClass : window.selectedClass;
    let cDict = typeof ClassDictionary !== 'undefined' ? ClassDictionary : window.ClassDictionary;
    if (!cDict || !cDict[sClass]) return;

    let html = alchemyHtml + `<div style="text-align: center; color: #d4af37; font-size: 0.9rem; margin: 25px 0 10px 0; font-family:'Kelly Slab','Cormorant Unicase',serif; border-bottom:1px solid #d4af37; padding-bottom:5px;">Тайные трактаты Ордена (${sClass})</div>`;

    let uniqueSpells = cDict[sClass].spells.filter(s => s.id !== 'base');

    uniqueSpells.forEach(spell => {
        let iconData = window.SpellIconsDB ? window.SpellIconsDB[spell.id] : null;
        let iconFile = spell.icon || (iconData ? iconData.icon : '');
        
        let currentLvl = (window.spellLevels && window.spellLevels[spell.id]) ? window.spellLevels[spell.id] : 1;
        let cost = 600 + ((currentLvl - 1) * 300); // Цена растет с уровнем заклинания
        
        let imgHtml = `<img src="${iconFile || 'icons/card_spell.png'}" class="icon-no-frame" onerror="this.style.display='none';" alt="">`;

        let nameStr = spell.name || "Заклинание";

        html += `
        <div class="shop-item-card" style="border-color:#005566; background: linear-gradient(180deg, rgba(0, 30, 40, 0.85), rgba(0, 15, 20, 0.95));">
            <div class="shop-item-icon-wrapper" style="border-color:#00ffcc; width: 52px; height: 52px;">
                ${imgHtml}
            </div>
            <div class="shop-item-details">
                <div class="shop-item-title" style="color:#00ffcc;">Трактат: ${nameStr}</div>
                <div class="shop-item-desc">Мгновенно усвоить знания для заклинания ${nameStr}.</div>
                <button class="shop-buy-btn glint-btn" style="background: linear-gradient(180deg, #005566, #002233); border-color:#00ffcc;" onclick="window.buySpecificBook('${spell.id}', ${cost})">Купить за ${cost} <img src="icons/gold.png" class="ui-icon"></button>
                <div class="shop-item-chance">Доступно только в Мидлоке</div>
            </div>
        </div>`;
    });

    // === КОЛЬЦО АРХИМАГА: дорогая раковина для золота 2 главы ===
    let pInvRing = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    let ownsRing = !!(pInvRing && Array.isArray(pInvRing.equip) && pInvRing.equip.includes('ring_archmage')) ||
        !!(window.playerEquipped && window.playerEquipped.ring === 'ring_archmage');
    if (!ownsRing) {
        html += `
        <div class="shop-item-card" style="border-color:#d4af37; background: linear-gradient(180deg, rgba(40, 30, 0, 0.85), rgba(20, 15, 0, 0.95));">
            <div class="shop-item-icon-wrapper" style="border-color:#ffd700; width: 52px; height: 52px;">
                <div style="font-size: 1.8rem;"><img src="icons/res_shard.png" style="width:1.8rem; height:1.8rem;" alt=""></div>
            </div>
            <div class="shop-item-details">
                <div class="shop-item-title" style="color:#ffd700;">Кольцо Архимага</div>
                <div class="shop-item-desc">+25 к магическому урону. Редчайшая работа Ордена.</div>
                <button class="shop-buy-btn glint-btn" style="background: linear-gradient(180deg, #665500, #332200); border-color:#ffd700;" onclick="window.buyArchmageRing()">Купить за 4000 <img src="icons/gold.png" class="ui-icon"></button>
                <div class="shop-item-chance">Доступно только в Мидлоке</div>
            </div>
        </div>`;
    }
    
    dynamicContainer.innerHTML = html;
};

// === ПОКУПКА ЗЕЛЬЯ (Алхимия): за золото или алмазы ===
// Легаси: статичная карточка в index.html вызывает buyPotion() без аргумента —
// это покупка малого зелья здоровья за золото.
window.buyPotion = function(itemId) {
    let target = itemId || "potion_small_heal";
    let entry = (window.potionShop || []).find(p => p.id === target);
    if (!entry) return;
    let dbItems = typeof window.itemsDB !== 'undefined' ? window.itemsDB : (typeof itemsDB !== 'undefined' ? itemsDB : {});
    let info = dbItems[target] || { name: 'Зелье', icon: 'icons/card_alchemy.png', emoji: '' };
    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);

    if (entry.currency === 'gold') {
        let currentGold = typeof window.playerGold !== 'undefined' ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0);
        if (currentGold < entry.price) {
            if (typeof window.showLootAlert === 'function') window.showLootAlert(`Недостаточно золота! Требуется ${entry.price} золота.`);
            return;
        }
        if (typeof window.playerGold !== 'undefined') window.playerGold -= entry.price;
        else if (typeof playerGold !== 'undefined') playerGold -= entry.price;
    } else {
        let currentDia = typeof window.playerDiamonds !== 'undefined' ? window.playerDiamonds : (typeof playerDiamonds !== 'undefined' ? playerDiamonds : 0);
        if (currentDia < entry.price) {
            if (typeof window.showLootAlert === 'function') window.showLootAlert(`Недостаточно алмазов! Требуется ${entry.price} <img src="icons/diamond.png" class="ui-icon">.`);
            return;
        }
        if (typeof window.playerDiamonds !== 'undefined') window.playerDiamonds -= entry.price;
        else if (typeof playerDiamonds !== 'undefined') playerDiamonds -= entry.price;
    }

    if (pInv) {
        pInv.consumables = pInv.consumables || {};
        pInv.consumables[target] = (pInv.consumables[target] || 0) + 1;
    }

    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    if (typeof window.updateShopUI === 'function') window.updateShopUI();
    if (typeof window.updateQuestProgress === 'function') window.updateQuestProgress('buy_shop', 1);
    let gotIcon = (typeof window.renderEntityIcon === 'function') ? window.renderEntityIcon(info, '1.3rem') : '';
    if (typeof window.showLootAlert === 'function') window.showLootAlert(`<b>УСПЕШНАЯ ПОКУПКА!</b><br><br>Получено: ${gotIcon} <b>${info.name}</b>`);
};

window.buyArchmageRing = function() {
    let currentGold = typeof window.playerGold !== 'undefined' ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0);

    if (currentGold < 4000) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Недостаточно золота! Требуется 4000 золота.");
        return;
    }

    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    let uEq = typeof window.unlockedEquip !== 'undefined' ? window.unlockedEquip : (typeof unlockedEquip !== 'undefined' ? unlockedEquip : null);

    if ((pInv && Array.isArray(pInv.equip) && pInv.equip.includes('ring_archmage')) ||
        (window.playerEquipped && window.playerEquipped.ring === 'ring_archmage')) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("У вас уже есть Кольцо Архимага!");
        return;
    }

    if (typeof window.playerGold !== 'undefined') window.playerGold -= 4000;
    else if (typeof playerGold !== 'undefined') playerGold -= 4000;

    if (pInv && Array.isArray(pInv.equip)) pInv.equip.push('ring_archmage');
    if (uEq && Array.isArray(uEq) && !uEq.includes('ring_archmage')) uEq.push('ring_archmage');

    if (typeof window.updateQuestProgress === 'function') window.updateQuestProgress('buy_shop', 1);
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    if (typeof window.updateShopUI === 'function') window.updateShopUI();
    if (typeof window.renderInventory === 'function') window.renderInventory();
    if (typeof window.saveGame === 'function') window.saveGame();

    if (typeof window.showLootAlert === 'function') window.showLootAlert(`<b>АРТЕФАКТ ПРИОБРЕТЕН!</b><br><br><img src="icons/item_ring_archmage.png" class="ui-icon" alt=""> <b>Кольцо Архимага</b> добавлено в ваш инвентарь.`);
};

window.buySpecificBook = function(spellId, cost) {
    let currentGold = typeof window.playerGold !== 'undefined' ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0);
    
    if (currentGold < cost) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert(`Недостаточно золота! Требуется ${cost} золота.`);
        return;
    }

    if (typeof window.playerGold !== 'undefined') window.playerGold -= cost;
    else if (typeof playerGold !== 'undefined') playerGold -= cost;

    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    if (pInv) {
        pInv.consumables = pInv.consumables || {};
        pInv.consumables["magic_book"] = (pInv.consumables["magic_book"] || 0) + 1;
    }

    if (typeof window.updateQuestProgress === 'function') window.updateQuestProgress('buy_shop', 1);
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    // ИСПРАВЛЕНО: порядок. Раньше цены пересчитывались ДО повышения уровня заклинания,
    // и в магазине какое-то время висела старая, более дешёвая цена.
    if (typeof window.useMagicBook === 'function') window.useMagicBook(spellId);
    if (typeof window.updateShopUI === 'function') window.updateShopUI();
    if (typeof window.saveGame === 'function') window.saveGame();
};

window.buyItem = function(type) {
    let currentGold = typeof window.playerGold !== 'undefined' ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0);
    
    let bought = (window.spellBooksRead && window.spellBooksRead['total_bought']) ? window.spellBooksRead['total_bought'] : 0;
    let bookCost = type === 'skill' ? 100 + (bought * 50) : 100;
    
    if (currentGold < bookCost) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert(`Недостаточно золота! Требуется ${bookCost} золота.`);
        return;
    }

    if (typeof window.playerGold !== 'undefined') window.playerGold -= bookCost;
    else if (typeof playerGold !== 'undefined') playerGold -= bookCost;

    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    let uEq = typeof window.unlockedEquip !== 'undefined' ? window.unlockedEquip : (typeof unlockedEquip !== 'undefined' ? unlockedEquip : null);

    if (type === 'equip') {
        let pClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : "Защитник");
        let prefix = "weak_def";
        if (pClass === "Аннигилятор") prefix = "weak_anni";
        else if (pClass === "Друид") prefix = "weak_druid";
        else if (pClass === "Целитель") prefix = "weak_heal";
        else if (pClass === "Искуситель") prefix = "weak_temp";

        let slots = ["_head", "_body", "_weapon", "_feet"];
        let randomSlot = slots[Math.floor(Math.random() * slots.length)];
        let itemId = prefix + randomSlot;

        if (pInv && Array.isArray(pInv.equip)) pInv.equip.push(itemId);
        if (uEq && Array.isArray(uEq) && !uEq.includes(itemId)) uEq.push(itemId);

        let dbItems = typeof window.itemsDB !== 'undefined' ? window.itemsDB : (typeof itemsDB !== 'undefined' ? itemsDB : {});
        let itemInfo = dbItems[itemId] || { name: "Снаряжение", icon: "icons/card_scroll.png", emoji: "" };
        let iconHtml = (typeof window.renderEntityIcon === 'function') ? window.renderEntityIcon(itemInfo) : '';

        if (typeof window.showLootAlert === 'function') window.showLootAlert(`<b>УСПЕШНАЯ ПОКУПКА!</b><br><br>Получено:<br>${iconHtml} <b>${itemInfo.name}</b>`);
    } 
    else if (type === 'skill') {
        if (pInv) {
            pInv.consumables = pInv.consumables || {};
            pInv.consumables["magic_book"] = (pInv.consumables["magic_book"] || 0) + 1;
        }
        window.spellBooksRead = window.spellBooksRead || {};
        window.spellBooksRead['total_bought'] = bought + 1;

        if (typeof window.showLootAlert === 'function') window.showLootAlert(`<b>УСПЕШНАЯ ПОКУПКА!</b><br><br>Получена: <b>Книга магии</b>`);
    }

    if (typeof window.updateQuestProgress === 'function') window.updateQuestProgress('buy_shop', 1);
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    if (typeof window.updateShopUI === 'function') window.updateShopUI(); 
    if (typeof window.saveGame === 'function') window.saveGame();
};

window.buyFearAmulet = function() {
    let currentGold = typeof window.playerGold !== 'undefined' ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0);
    
    if (currentGold < 1500) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Недостаточно золота! Требуется 1500 золота.");
        return;
    }

    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    let uEq = typeof window.unlockedEquip !== 'undefined' ? window.unlockedEquip : (typeof unlockedEquip !== 'undefined' ? unlockedEquip : null);

    if ((pInv && Array.isArray(pInv.equip) && pInv.equip.includes('fear_amulet')) ||
        (window.playerEquipped && window.playerEquipped.amulet === 'fear_amulet')) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("У вас уже есть Амулет Бесстрашия!");
        return;
    }

    if (typeof window.playerGold !== 'undefined') window.playerGold -= 1500;
    else if (typeof playerGold !== 'undefined') playerGold -= 1500;

    if (pInv && Array.isArray(pInv.equip)) pInv.equip.push('fear_amulet');
    if (uEq && Array.isArray(uEq) && !uEq.includes('fear_amulet')) uEq.push('fear_amulet');

    if (typeof window.updateQuestProgress === 'function') window.updateQuestProgress('buy_shop', 1);
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    if (typeof window.saveGame === 'function') window.saveGame();

    if (typeof window.showLootAlert === 'function') window.showLootAlert(`<b>АРТЕФАКТ ПРИОБРЕТЕН!</b><br><br><b>Амулет Бесстрашия</b> добавлен в ваш инвентарь.`);
};