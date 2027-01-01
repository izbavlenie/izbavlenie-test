// ==========================================
// ИССЛЕДОВАНИЕ (js/gameplay/exploration.js)
// Генерация активностей на Главном экране, Дороги и Охота
// ==========================================

window.currentLocation = window.currentLocation || 'midlock';

function getCurrentBeast() {
    if (typeof beasts === 'undefined' || !beasts || beasts.length === 0) return { id: 'unknown', name: "Зверь", icon: "icons/boar.png", emoji: "", hp: 100, dmg: 10 };
    let period = Math.floor(Date.now() / (1000 * 60 * 60 * 4)); 
    const raw = beasts[period % beasts.length];
    // 14.12: звери масштабируются от уровня игрока, иначе на 3-4 уровне
    // «дикий лис» с фиксированными 646 HP/114 урона просто убивает.
    const lvl = (typeof playerLevel !== 'undefined' && playerLevel) ? playerLevel : (window.playerLevel || 1);
    const hpK = Math.max(0.35, Math.min(2.0, 0.35 + lvl * 0.075));
    const dmgK = Math.max(0.35, Math.min(1.8, 0.35 + lvl * 0.06));
    // Потолок «по силам»: даже сильный зверь из пула не должен быть толще и
    // больнее игрока своего уровня, иначе охота становится непроходимой.
    const estPlayerHp = 300 + lvl * 60;
    return Object.assign({}, raw, {
        hp: Math.max(60, Math.min(Math.round((raw.hp || 100) * hpK), Math.round(estPlayerHp * 1.2))),
        dmg: Math.max(5, Math.min(Math.round((raw.dmg || 10) * dmgK), Math.round(estPlayerHp * 0.045)))
    });
}

function getCurrentShard() {
    if (typeof shardTypes === 'undefined' || !shardTypes || shardTypes.length === 0) return { id: 'pulse', name: "Осколок Души", icon: "icons/spirit_weak.png", emoji: "", hp: 440, dmg: 50, ability: "pulse", desc: "" };
    let period = Math.floor(Date.now() / (1000 * 60 * 60 * 6));
    return shardTypes[period % shardTypes.length];
}

window.getCurrentBeast = window.getCurrentBeast || function() { return getCurrentBeast(); };
window.getCurrentShard = window.getCurrentShard || function() { return getCurrentShard(); };

window.getRoadPeriod = function() {
    let d = new Date();
    let p = Math.floor(d.getHours() / 4);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${p}`;
};

// Функция updateMainCards удалена, чтобы избежать дублирования с ui_core.js

window.switchLocation = function(targetLoc) {
    // ИСПРАВЛЕНО: раньше можно было заплатить 10 алмазов за телепорт туда, где уже стоишь
    if (targetLoc === window.currentLocation) {
        if (typeof showLootAlert === 'function') showLootAlert("Вы уже находитесь в этой локации.");
        return;
    }
    const teleportCost = (targetLoc === 'midlock' && typeof window.villageReturnCost === 'function') ? window.villageReturnCost() : 10;
    if (typeof playerDiamonds !== 'undefined' && playerDiamonds < teleportCost) {
        if (typeof showLootAlert === 'function') {
            showLootAlert(`Недостаточно алмазов для телепортации! Нужно ${teleportCost} <img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;">.`);
        }
        return;
    }
    playerDiamonds -= teleportCost;
    window.currentLocation = targetLoc;
    if (typeof updateResourceUI === 'function') updateResourceUI();
    if (typeof saveGame === 'function') saveGame();
    if (typeof updateMainCards === 'function') updateMainCards();
    if (typeof updateShopUI === 'function') updateShopUI(); 
};

window.openRoads = function() {
    // ИСПРАВЛЕНО: функции startRoadsIntroDialogue не существует НИ В ОДНОМ файле проекта.
    // Раньше вызов был обёрнут в typeof-проверку, поэтому клик по карточке "Дороги"
    // молча не делал ничего, и вся система Дорог была недоступна.
    if (!roadsIntroDone) {
        if (typeof startRoadsIntroDialogue === 'function') {
            startRoadsIntroDialogue();
            return;
        }
        // Фоллбэк: открываем Дороги без интро, но помечаем интро пройденным,
        // чтобы при появлении диалога он не выскочил задним числом.
        roadsIntroDone = true;
        roadsUnlocked = true;
        if (typeof saveGame === 'function') saveGame();
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>НЕИЗВЕДАННЫЕ ДОРОГИ ОТКРЫТЫ</b><br><br>Выберите маршрут и отправляйтесь в поход. Через 10 минут пути вас встретит враг.`, () => {
                if (typeof renderRoadsTab === 'function') renderRoadsTab();
                if (typeof openSubTab === 'function') openSubTab('tab-roads');
            });
            return;
        }
    }
    if (typeof renderRoadsTab === 'function') renderRoadsTab();
    openSubTab('tab-roads');
};

// Единая генерация списка дорог (раньше этот цикл был скопирован в трёх местах
// и падал, если в roadsDB оказывалось меньше 3 записей)
window.rollRoads = function() {
    let db = (typeof roadsDB !== 'undefined' && Array.isArray(roadsDB)) ? roadsDB : [];
    if (db.length === 0) return [];

    let tempRoads = [...db].sort(() => 0.5 - Math.random());
    let out = [];
    let count = Math.min(3, tempRoads.length);
    for (let i = 0; i < count; i++) {
        out.push({
            id: tempRoads[i].id,
            recLevel: Math.max(1, Math.min(50, (window.playerLevel || 1) + Math.floor(Math.random() * 9) - 4))
        });
    }
    return out;
};

// === НАГРАДЫ ДОРОГ (MVP) ===
// Единая точка выдачи добычи за завершённую дорогу. Золото и опыт начисляет
// вызывающий (combat_end.js), здесь только предметы и дневные лимиты.
window.roadDayKey = function() {
    let d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
};

window.grantRoadRewards = function(recLevel, isRepeat) {
    let pools = window.roadRewardPools || {};
    let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
    let st = (typeof roadRewardState !== 'undefined') ? roadRewardState
        : (window.roadRewardState || (window.roadRewardState = { day: '', counts: {}, repeatPending: false }));
    if (!st.counts) st.counts = {};

    let today = window.roadDayKey();
    if (st.day !== today) { st.day = today; st.counts = {}; }

    let caps = pools.dailyCaps || {};
    let pLvl = (typeof playerLevel !== 'undefined') ? playerLevel : (window.playerLevel || 1);
    let gold = Math.round(recLevel * 50 * (isRepeat ? 0.5 : 1));
    let xp = Math.round(recLevel * 25 * (isRepeat ? 0.5 : 1));
    let lines = [];

    let pick = function(arr) { return arr[Math.floor(Math.random() * arr.length)]; };
    let itemLine = function(id, n) {
        let db = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
        let it = db[id] || {};
        let itIcon = (typeof window.renderEntityIcon === 'function' && db[id]) ? window.renderEntityIcon(it, '1.2rem') : '';
        return `${itIcon} <b>${it.name || id}</b>${n > 1 ? ' ×' + n : ''}`;
    };
    let canGain = function(key) {
        let max = caps[key] || 0;
        if (max && (st.counts[key] || 0) >= max) return false;
        st.counts[key] = (st.counts[key] || 0) + 1;
        return true;
    };
    let addConsumable = function(id, n, capKey) {
        if (!canGain(capKey)) return false;
        pInv.consumables[id] = (pInv.consumables[id] || 0) + n;
        lines.push(itemLine(id, n));
        return true;
    };

    if (!pInv) return { gold: gold, xp: xp, lines: lines };
    pInv.consumables = pInv.consumables || {};
    pInv.equip = Array.isArray(pInv.equip) ? pInv.equip : [];

    let essPool = pools.essences || [];
    if (!(essPool.length && addConsumable(pick(essPool), 1, 'essence'))) gold += 25;

    // Дополнительный ролл: повтор за алмазы его не получает (награда повтора урезана).
    if (!isRepeat) {
        let roll = Math.random();
        if (roll < 0.55) {
            let pool = pools.potionsCommon || [];
            if (!(pool.length && addConsumable(pick(pool), 1, 'potion'))) gold += 20;
        } else if (roll < 0.82) {
            if (Math.random() < 0.5) {
                let pool = pools.potionsUncommon || [];
                if (!(pool.length && addConsumable(pick(pool), 1, 'potion'))) gold += 30;
            } else {
                if (!(essPool.length && addConsumable(pick(essPool), 2, 'essence'))) gold += 30;
            }
        } else if (roll < 0.94) {
            let inRange = recLevel >= pLvl - 2 && recLevel <= pLvl + 3;
            let tier = null;
            (pools.gear || []).forEach(t => { if (recLevel >= t.minLevel) tier = t; });
            if (inRange && tier && tier.ids.length && canGain('gear')) {
                let gearId = pick(tier.ids);
                pInv.equip.push(gearId);
                lines.push(itemLine(gearId, 1));
            } else {
                gold += 40;
            }
        } else {
            gold += 60;
        }
    }

    return { gold: gold, xp: xp, lines: lines };
};

window.renderRoadsTab = function() {
    let tab = document.getElementById('tab-roads');
    if (!tab) {
        tab = document.createElement('div');
        tab.id = 'tab-roads';
        tab.className = 'tab-content';
        let scrollContent = document.querySelector('.scrollable-content');
        if (scrollContent) scrollContent.appendChild(tab);
    }

    let html = `
        <div class="shop-header" style="background: linear-gradient(180deg, #1a0033, #0a001a); border-bottom: 2px solid #6600cc;">Неизведанные Дороги</div>
        <div class="back-btn" onclick="switchTab('main', document.getElementById('nav-btn-main'))"><img src="icons/ui_back.png" class="ui-icon" alt="" style="vertical-align:middle; margin-right:5px;"> Вернуться на главную</div>
        <div style="padding: 15px; text-align: center;" id="roads-content-area"></div>
    `;
    tab.innerHTML = html;

    refreshRoadsIfNeeded();
    updateRoadsUI();
};

window.refreshRoadsIfNeeded = function() {
    let period = getRoadPeriod();
    if (roadsCurrentPeriod !== period) {
        roadsCurrentPeriod = period;
        // Активный поход не трогаем: он завершится по endTime и не зависит от нового списка дорог.
        roadsAvailable = window.rollRoads();
        if (typeof saveGame === 'function') saveGame();
    }
};

window.rerollRoadsForDiamonds = function() {
    const cost = 5;
    if (typeof playerDiamonds === 'undefined' || playerDiamonds < cost) {
        if (typeof showLootAlert === 'function') {
            showLootAlert(`Недостаточно алмазов! Требуется ${cost} <img src="icons/diamond.png" class="ui-icon">.`);
        }
        return;
    }

    playerDiamonds -= cost;

    roadsAvailable = window.rollRoads();

    if (typeof saveGame === 'function') saveGame();
    if (typeof updateResourceUI === 'function') updateResourceUI();
    window.updateRoadsUI();

    if (typeof showLootAlert === 'function') {
        showLootAlert(`<b>Список дорог обновлён!</b><br>Списано: ${cost} <img src="icons/diamond.png" class="ui-icon">.`);
    }
};

window.repeatRoadJourneyForDiamonds = function() {
    const cost = 10;
    if (typeof playerDiamonds === 'undefined' || playerDiamonds < cost) {
        if (typeof showLootAlert === 'function') {
            showLootAlert(`Недостаточно алмазов для повторного похода! Требуется ${cost} <img src="icons/diamond.png" class="ui-icon">.`);
        }
        return;
    }

    playerDiamonds -= cost;
    activeRoadJourney = null;
    if (typeof roadRewardState !== 'undefined') roadRewardState.repeatPending = true;

    roadsAvailable = window.rollRoads();

    if (typeof saveGame === 'function') saveGame();
    if (typeof updateResourceUI === 'function') updateResourceUI();
    window.updateRoadsUI();

    if (typeof showLootAlert === 'function') {
        showLootAlert(`<img src="icons/ui_sparkle.png" class="ui-icon" alt=""> <b>Пути вновь открыты!</b><br>Списано: ${cost} <img src="icons/diamond.png" class="ui-icon">.<br>Выберите дорогу для следующей битвы.`);
    }
};

window.updateRoadsUI = function() {
    let contentArea = document.getElementById('roads-content-area');
    if (!contentArea) return;

    // ИСПРАВЛЕНО: функция рекурсивно планировала сама себя через setTimeout, и КАЖДЫЙ
    // повторный вход во вкладку запускал новую цепочку, не отменяя старые.
    if (window._roadsTickTimer) {
        clearTimeout(window._roadsTickTimer);
        window._roadsTickTimer = null;
    }

    let d = new Date();
    let currentHour = d.getHours();
    let nextPeriodHour = Math.floor(currentHour / 4) * 4 + 4;
    let nextDate = new Date();
    nextDate.setHours(nextPeriodHour, 0, 0, 0);
    let msLeft = nextDate.getTime() - d.getTime();
    let h = Math.floor(msLeft / 3600000);
    let m = Math.floor((msLeft % 3600000) / 60000);

    let topHtml = `<div style="color:#aaa; margin-bottom: 12px; font-size:0.95rem;">Дороги обновятся через: <b style="color:#00ffff;">${h}ч ${m}м</b></div>`;

    if (activeRoadJourney) {
        if (activeRoadJourney.completed) {
            contentArea.innerHTML = topHtml + `
                <div style="padding: 24px 16px; background: rgba(0,0,0,0.6); border: 1px solid #5a6e9c; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.8);">
                    <div style="font-size:3rem; margin-bottom:10px;"><img src="icons/quest_road_done.png" class="ui-icon" style="width:1em;height:1em;" alt=""></div>
                    <h3 style="color:#00ffcc; margin:0 0 10px 0;">Путь пройден</h3>
                    <p style="color:#aaa; font-size:0.9rem; line-height:1.4; margin-bottom: 20px;">
                        Вы уже исследовали дорогу в этом цикле. Дождитесь обновления или отправляйтесь в новый поход немедленно.
                    </p>
                    <button class="btn-quest glint-btn active" style="width:100%; font-size:1rem; padding:12px; background:linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700; color:#fff;" onclick="window.repeatRoadJourneyForDiamonds()">
                        Отправиться снова (10 <img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;">)
                    </button>
                </div>`;
        } else {
            let roadObj = typeof roadsDB !== 'undefined' ? roadsDB.find(r => r.id === activeRoadJourney.roadId) : null;
            if (!roadObj) return; // Safeguard
            
            let msRemaining = activeRoadJourney.endTime - Date.now();
            if (msRemaining > 0) {
                let secLeft = Math.ceil(msRemaining / 1000);
                let minL = Math.floor(secLeft / 60);
                let secL = secLeft % 60;
                contentArea.innerHTML = topHtml + `
                    <div style="padding: 20px; background: ${roadObj.bg}; border: 2px solid ${roadObj.color}; border-radius: 8px; box-shadow: inset 0 0 30px rgba(0,0,0,0.8);">
                        <div style="height: 4rem; display: flex; justify-content: center; align-items: center; margin-bottom:5px;">
                            <img src="${roadObj.img || 'icons/card_path.png'}" class="icon-no-frame" style="max-height:100%; max-width:100%; object-fit:contain; filter: drop-shadow(0 0 10px ${roadObj.color});" alt="">
                        </div>
                        <h3 style="color:${roadObj.color}; margin:0;">${roadObj.name}</h3>
                        <div style="color:#fff; font-size:1.2rem; margin:15px 0;">В пути: <b style="color:#00ffcc;">${minL}:${secL < 10 ? '0'+secL : secL}</b></div>
                        <button class="start-btn glint-btn" style="width:100%; font-size:1rem; padding:12px; background:linear-gradient(180deg, #005566, #002b33); border-color:#00ffff;" onclick="skipRoadJourney()">
                            Ускорить (5 <img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;">)
                        </button>
                    </div>`;
                window._roadsTickTimer = setTimeout(() => {
                    window._roadsTickTimer = null;
                    let tab = document.getElementById('tab-roads');
                    if (tab && tab.classList.contains('active')) window.updateRoadsUI();
                }, 1000);
            } else {
                contentArea.innerHTML = topHtml + `
                    <div style="padding: 20px; background: ${roadObj.bg}; border: 2px solid ${roadObj.color}; border-radius: 8px; box-shadow: inset 0 0 30px rgba(255,0,0,0.3);">
                        <h3 style="color:#ff4d4d; margin:0 0 15px 0;">Враг преграждает путь!</h3>
                        <button class="start-btn glint-btn" style="width:100%; font-size:1.2rem; background:linear-gradient(180deg, #660000, #330000); border-color:#ff0000;" onclick="startRoadCombat()">Сразиться</button>
                    </div>`;
            }
        }
    } else {
        let cardsHtml = topHtml + `
            <div style="margin-bottom: 14px;">
                <button class="btn-quest glint-btn active" style="width:100%; padding:10px; font-size:0.95rem; background:linear-gradient(180deg, #005566, #002b33); border-color:#0088aa; color:#e0f7fa;" onclick="window.rerollRoadsForDiamonds()">
                    Обновить список дорог (5 <img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;">)
                </button>
            </div>
            <div style="display:flex; flex-direction:column; gap:12px;">`;

        roadsAvailable.forEach(r => {
            let roadObj = typeof roadsDB !== 'undefined' ? roadsDB.find(db => db.id === r.id) : null;
            if (!roadObj) return;
            cardsHtml += `
                <div style="background: ${roadObj.bg}; border: 1px solid ${roadObj.color}; border-radius: 8px; padding: 15px; display:flex; align-items:center; gap:15px; cursor:pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.5); transition: 0.2s;" onclick="startRoadJourney('${r.id}', ${r.recLevel})">
                    <div style="width: 3.5rem; height: 3.5rem; display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 0 5px ${roadObj.color}); flex-shrink: 0;">
                        <img src="${roadObj.img || 'icons/card_path.png'}" class="icon-no-frame" style="max-width:100%; max-height:100%; object-fit:contain;" alt="">
                    </div>
                    <div style="flex:1; text-align:left;">
                        <div style="color:${roadObj.color}; font-weight:bold; font-size:1.15rem; margin-bottom:3px; text-shadow: 1px 1px 2px #000;">${roadObj.name}</div>
                        <div style="color:#aaa; font-size:0.85rem;">Реком. уровень: <b style="color:#fff;">${r.recLevel}</b></div>
                    </div>
                    <div style="color:${roadObj.color}; font-size:1.8rem; font-weight:bold; text-shadow: 0 0 10px ${roadObj.color};"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
        });
        cardsHtml += `</div>`;
        contentArea.innerHTML = cardsHtml;
    }
};

window.skipRoadJourney = function() {
    // ИСПРАВЛЕНО: алмазы списывались до обращения к activeRoadJourney
    if (!activeRoadJourney) {
        if (typeof showLootAlert === 'function') showLootAlert("Активного похода нет.");
        return;
    }
    if (playerDiamonds < 5) {
        if (typeof showLootAlert === 'function') {
            showLootAlert("Недостаточно алмазов для ускорения пути!");
        }
        return;
    }
    playerDiamonds -= 5;
    activeRoadJourney.endTime = Date.now(); 
    if (typeof saveGame === 'function') saveGame();
    if (typeof updateResourceUI === 'function') updateResourceUI();
    updateRoadsUI();
};

window.startRoadJourney = function(roadId, recLevel) {
    if (activeRoadJourney && !activeRoadJourney.completed) {
        if (typeof showLootAlert === 'function') showLootAlert("Вы уже в пути.");
        return;
    }
    let isRepeat = !!(typeof roadRewardState !== 'undefined' && roadRewardState.repeatPending);
    activeRoadJourney = {
        roadId: roadId,
        recLevel: recLevel,
        startTime: Date.now(),
        endTime: Date.now() + (10 * 60 * 1000), 
        completed: false,
        isRepeat: isRepeat
    };
    if (typeof roadRewardState !== 'undefined') roadRewardState.repeatPending = false;
    if (isRepeat && typeof showLootAlert === 'function') {
        showLootAlert('<b>Повторный поход</b><br><small>Награда за эту дорогу уменьшена — повтор уже оплачен алмазами.</small>');
    }
    if (typeof saveGame === 'function') saveGame();
    updateRoadsUI();
};

window.startRoadCombat = function() {
    if (typeof startBattle === 'function') {
        startBattle('road');
    }
};