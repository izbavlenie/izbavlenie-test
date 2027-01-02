// ==========================================
// ДОМЕН И ДЕРЕВНЯ (js/ui/domain.js)
// ==========================================

function renderDomain() {
    const container = document.getElementById('domain-unlocked');
    if (!container) return;

    let pWood = typeof playerWood !== 'undefined' ? playerWood : 0;
    let pStone = typeof playerStone !== 'undefined' ? playerStone : 0;

    let html = `
        <div style="padding: 15px; text-align: center; border-bottom: 1px solid #5a6e9c; margin-bottom: 15px;">
            <h3 style="color: #00b3ff; margin-top:0;">Склад поселения</h3>
            <div style="display:flex; justify-content:center; align-items:center; gap: 20px; font-size: 1.2rem; font-weight: bold;">
                <span style="color:#cd853f;"><img src="icons/res_wood.png" class="ui-icon" alt=""> ${pWood}</span>
                <span style="color:#a9a9a9;"><img src="icons/res_stone.png" class="ui-icon" alt=""> ${pStone}</span>
            </div>
            <p style="font-size: 0.8rem; color:#aaa; margin-top: 10px;">Добывайте шкуры на охоте и обменивайте их у старосты в инвентаре.</p>
        </div>
    `;

    if (typeof townHallRebuilt === 'undefined' || !townHallRebuilt) {
        let canBuild = (pWood >= 50 && pStone >= 25);
        html += `
            <div style="background: rgba(0,0,0,0.5); border: 1px solid #5a6e9c; border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align:center;">
                <div style="display:flex; justify-content:center; align-items:center; height:72px;"><img src="icons/card_village_ruin.png" alt="" style="width:72px; height:72px; object-fit:contain;"></div>
                <h3 style="color:#fff; margin: 10px 0;">Ратуша (Руины)</h3>
                <p style="font-size: 0.9rem; color:#aaa;">Сердце деревни. Восстановите её, чтобы начать масштабное строительство.</p>
                <div style="margin: 10px 0; color: ${canBuild ? '#00ff00' : '#ff4d4d'};">
                    Цена: 50 <img src="icons/res_wood.png" class="ui-icon" alt=""> / 25 <img src="icons/res_stone.png" class="ui-icon" alt="">
                </div>
                <button class="btn-quest ${canBuild ? 'active' : 'disabled'}" style="width:100%; padding:10px;" onclick="buildTownHall()">Восстановить Ратушу</button>
            </div>
        `;
    } else {
        const lvls = window.villageLevels();
        const projects = [
            { id: 0, icon: 'icons/card_wood.png', name: 'Лесопилка', desc: '+1 к каждой добыче за уровень', w: 30, s: 10 },
            { id: 1, icon: 'icons/card_bricks.png', name: 'Каменоломня', desc: '+1 к каждой добыче за уровень', w: 25, s: 15 },
            { id: 2, icon: 'icons/card_hammer.png', name: 'Кузница', desc: '+10% золота из боёв за уровень', w: 40, s: 30 },
            { id: 3, icon: 'icons/card_alchemy.png', name: 'Лаборатория', desc: 'Бесплатное зелье в складе', w: 45, s: 35 },
            { id: 4, icon: 'icons/card_church.png', name: 'Часовня', desc: 'Возврат в деревню: 10 / 7 / 5 / 3 <img src="icons/diamond.png" class="ui-icon" alt="">', w: 50, s: 40 }
        ];
        let cards = projects.map(p => {
            const l = lvls[p.id] || 0;
            const w = p.w + l * 20;
            const s = p.s + l * 15;
            const label = l >= 3 ? 'Максимум' : `Улучшить: ${w} <img src="icons/res_wood.png" class="ui-icon" alt=""> ${s} <img src="icons/res_stone.png" class="ui-icon" alt="">`;
            return `
                <div style="flex:1; min-width:130px; background: rgba(0,0,0,0.5); border: 1px solid #5a6e9c; border-radius: 8px; padding: 12px; text-align:center;">
                    <div style="display:flex; justify-content:center; align-items:center; height:48px;"><img src="${p.icon}" alt="" style="width:48px; height:48px; object-fit:contain;"></div>
                    <h4 style="color:#fff; margin: 5px 0;">${p.name} <small>Ур.${l}</small></h4>
                    <p style="font-size: 0.75rem; color:#aaa; min-height:32px;">${p.desc}</p>
                    <button class="btn-quest" style="width:100%; font-size:0.8rem;" onclick="villageUpgrade(${p.id})" ${l >= 3 ? 'disabled' : ''}>${label}</button>
                </div>
            `;
        }).join('');
        html += `
            <div style="background: rgba(0,255,0,0.1); border: 1px solid #00ff00; border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align:center;">
                <div style="display:flex; justify-content:center; align-items:center; height:72px;"><img src="icons/card_village_rebuild.png" alt="" style="width:72px; height:72px; object-fit:contain;"></div>
                <h3 style="color:#00ff00; margin: 10px 0;">Ратуша (Ур. 1)</h3>
                <p style="font-size: 0.9rem; color:#aaa;">Сердце деревни бьётся вновь. Стройте дальше — каждая постройка меняет деревню и помогает вам в пути.</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap: 10px; margin-bottom: 12px;">${cards}</div>
            <div style="display:flex; flex-wrap:wrap; gap: 10px;">
                <div style="flex:1; min-width:140px; background: rgba(0,0,0,0.5); border: 1px solid #c8b273; border-radius: 8px; padding: 12px; text-align:center;">
                    <div style="display:flex; justify-content:center; align-items:center; height:46px;"><img src="icons/card_wood.png" alt="" style="width:46px; height:46px; object-fit:contain;"></div>
                    <h4 style="color:#ffd700; margin: 5px 0;">Собрать хлам</h4>
                    <button class="btn-quest" style="width:100%; font-size:0.8rem;" onclick="villageGather()">Добыть <img src="icons/res_wood.png" class="ui-icon" alt=""> <img src="icons/res_stone.png" class="ui-icon" alt=""></button>
                </div>
                <div style="flex:1; min-width:140px; background: rgba(0,0,0,0.5); border: 1px solid #c8b273; border-radius: 8px; padding: 12px; text-align:center;">
                    <div style="display:flex; justify-content:center; align-items:center; height:46px;"><img src="icons/card_alchemy.png" alt="" style="width:46px; height:46px; object-fit:contain;"></div>
                    <h4 style="color:#ffd700; margin: 5px 0;">Отдых в лаборатории</h4>
                    <button class="btn-quest" style="width:100%; font-size:0.8rem;" onclick="villageRest()">Получить зелье</button>
                </div>
            </div>
        `;
    }
    
    // Не затираем статическую разметку Ратуши из index.html: рендерим в отдельный слой.
    let dyn = document.getElementById('domain-dynamic');
    if (!dyn) {
        dyn = document.createElement('div');
        dyn.id = 'domain-dynamic';
        container.appendChild(dyn);
    }
    // Сетевая часть домена рендерится в свой слой внутри динамического.
    html += '<div id="domain-net-panel" style="margin-top:18px;"></div>';
    dyn.innerHTML = html;
    if (window.DomainNet && typeof window.DomainNet.onDomainRender === 'function') {
        window.DomainNet.onDomainRender();
    }
}

window.villageLevels = function () {
    const raw = (typeof villageBuildLevels !== 'undefined') ? villageBuildLevels : window.villageBuildLevels;
    const parts = String(raw || '0,0,0,0,0').split(',');
    return [0, 1, 2, 3, 4].map(i => Math.max(0, Math.min(3, Number(parts[i]) || 0)));
};

window.villageSpendTime = function () {
    if (typeof window.ch3AdvanceTime === 'function' && window.irismondIntroDone) { window.ch3AdvanceTime(1); return true; }
    return false;
};

window.villageReturnCost = function () {
    return [10, 7, 5, 3][window.villageLevels()[4]];
};

window.villageForgeGold = function (amount) {
    const lvl = window.villageLevels()[2];
    return Math.floor(amount * (1 + lvl * 0.1));
};

// Лимиты деревни на реальный день: сбор и отдых раньше можно было крутить
// бесконечно (в т.ч. бесплатным переводом времени). День — по локальной дате,
// как у наград дорог и ежедневных заданий.
const VILLAGE_GATHER_DAILY_LIMIT = 3;
const VILLAGE_REST_DAILY_LIMIT = 1;

function villageDayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

window.villageDailyStateForToday = function () {
    const today = villageDayKey();
    let st = (typeof villageDailyState !== 'undefined' && villageDailyState && typeof villageDailyState === 'object')
        ? villageDailyState : null;
    if (!st) st = { day: '', gather: 0, rest: 0 };
    if (st.day !== today) { st.day = today; st.gather = 0; st.rest = 0; }
    st.gather = Math.max(0, Math.floor(Number(st.gather) || 0));
    st.rest = Math.max(0, Math.floor(Number(st.rest) || 0));
    if (typeof villageDailyState !== 'undefined') villageDailyState = st;
    window.villageDailyState = st;
    return st;
};

window.villageUpgrade = function (idx) {
    const i = Number(idx);
    if (i < 0 || i > 4) return;
    if (!window.irismondIntroDone) {
        showLootAlert('Стройка идёт по времени Ирисмунда: домен откроется в главе 3.');
        return;
    }
    const l = window.villageLevels();
    if (l[i] >= 3) return;
    const costs = [[30, 10], [25, 15], [40, 30], [45, 35], [50, 40]];
    const w = costs[i][0] + l[i] * 20;
    const s = costs[i][1] + l[i] * 15;
    if (playerWood < w || playerStone < s) {
        showLootAlert('Недостаточно <img src="icons/res_wood.png" class="ui-icon" alt=""> / <img src="icons/res_stone.png" class="ui-icon" alt=""> для стройки.');
        return;
    }
    playerWood -= w; playerStone -= s;
    window.playerWood = playerWood; window.playerStone = playerStone;
    l[i] += 1;
    villageBuildLevels = l.join(','); window.villageBuildLevels = villageBuildLevels;
    window.villageSpendTime();
    if (typeof saveGame === 'function') saveGame();
    renderDomain();
    const names = ['Лесопилка', 'Каменоломня', 'Кузница', 'Лаборатория', 'Часовня'];
    showLootAlert(`<img src="icons/card_hammer.png" class="ui-icon" alt=""> <b>${names[i]} — Ур. ${l[i]}</b><br><small>Деревня меняется, и это помогает вам в пути.</small>`);
};

window.villageGather = function () {
    if (!window.irismondIntroDone) {
        showLootAlert('Домен живёт по времени Ирисмунда: сбор и отдых откроются в главе 3.');
        return;
    }
    const st = window.villageDailyStateForToday();
    if (st.gather >= VILLAGE_GATHER_DAILY_LIMIT) {
        showLootAlert(`<b>Сбор на сегодня закончен</b><br><small>Хлам разобран ${VILLAGE_GATHER_DAILY_LIMIT} раза за день. Возвращайтесь завтра — или добудьте ресурсы охотой и обменом у старосты.</small>`);
        return;
    }
    st.gather++;
    const l = window.villageLevels();
    const wood = 5 + l[0];
    const stone = 3 + l[1];
    playerWood += wood; playerStone += stone;
    window.playerWood = playerWood; window.playerStone = playerStone;
    window.villageSpendTime();
    if (typeof saveGame === 'function') saveGame();
    renderDomain();
    showLootAlert(`<img src="icons/card_wood.png" class="ui-icon" alt=""> <b>Собрано ${wood} <img src="icons/res_wood.png" class="ui-icon" alt=""> и ${stone} <img src="icons/res_stone.png" class="ui-icon" alt=""></b><br><small>Запасы поселения пополнены.</small>`);
};

window.villageRest = function () {
    if (!window.irismondIntroDone) {
        showLootAlert('Домен живёт по времени Ирисмунда: сбор и отдых откроются в главе 3.');
        return;
    }
    if (window.villageLevels()[3] < 1) {
        showLootAlert('Сначала постройте Лабораторию (Ур. 1).');
        return;
    }
    const st = window.villageDailyStateForToday();
    if (st.rest >= VILLAGE_REST_DAILY_LIMIT) {
        showLootAlert('<b>Лаборатория отдыхает</b><br><small>Бесплатное зелье уже выдано сегодня. Возвращайтесь завтра.</small>');
        return;
    }
    st.rest++;
    const inv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
    inv.consumables = inv.consumables || {};
    inv.consumables['potion_mid_heal'] = (inv.consumables['potion_mid_heal'] || 0) + 1;
    window.playerInventory = inv;
    window.villageSpendTime();
    if (typeof saveGame === 'function') saveGame();
    showLootAlert('<img src="icons/card_alchemy.png" class="ui-icon" alt=""> <b>Лаборатория выдала зелье</b><br><small>Среднее зелье здоровья добавлено в инвентарь.</small>');
};

window.buildTownHall = function() {
    if (playerWood < 50 || playerStone < 25) {
        showLootAlert("Недостаточно ресурсов для строительства!");
        return;
    }
    playerWood -= 50;
    playerStone -= 25;
    townHallRebuilt = true;
    saveGame();
    renderDomain();
    showLootAlert(`<img src="icons/card_village_rebuild.png" class="ui-icon" alt=""> <b>РАТУША ВОССТАНОВЛЕНА!</b><br><br><small>Вы заложили крепкий фундамент для будущего поселения. Теперь можно планировать новые постройки.</small>`);
}

function depositBank() {
    let inp = document.getElementById('bank-input');
    if(!inp) return;
    let amount = parseInt(inp.value);
    if (isNaN(amount) || amount <= 0) return;
    if (amount > playerDiamonds) { showLootAlert("У вас нет столько алмазов!"); return; }
    playerDiamonds -= amount; playerBankDiamonds += amount;
    inp.value = "";
    updateResourceUI(); updateStatsUI(); updateBankUI(); saveGame();
    showLootAlert(`Вы спрятали <b>${amount}</b> <img src="icons/diamond.png" class="ui-icon"> в копилку.`);
}

function withdrawBank() {
    let inp = document.getElementById('bank-input');
    if(!inp) return;
    let amount = parseInt(inp.value);
    if (isNaN(amount) || amount <= 0) return;
    if (amount > playerBankDiamonds) { showLootAlert("В копилке нет столько алмазов!"); return; }
    playerBankDiamonds -= amount; playerDiamonds += amount;
    inp.value = "";
    updateResourceUI(); updateStatsUI(); updateBankUI(); saveGame();
    showLootAlert(`Вы забрали <b>${amount}</b> <img src="icons/diamond.png" class="ui-icon"> из копилки.`);
}

function updateBankUI() {
    let safeD = (typeof playerDiamonds !== 'undefined' && !isNaN(playerDiamonds)) ? playerDiamonds : 0;
    let safeB = (typeof playerBankDiamonds !== 'undefined' && !isNaN(playerBankDiamonds)) ? playerBankDiamonds : 0;
    let bHand = document.getElementById('bank-hand'); let bBal = document.getElementById('bank-balance');
    if(bHand) bHand.innerHTML = `<img src="icons/diamond.png" class="ui-icon"> ${safeD.toLocaleString()}`;
    if(bBal) bBal.innerHTML = `<img src="icons/diamond.png" class="ui-icon"> ${safeB.toLocaleString()}`;
}