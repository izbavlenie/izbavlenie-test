// ==========================================
// АРЕНА И ЛИДЕРБОРДЫ (js/ui/arena.js)
// Интерфейс PvP, Лиги и Валюта
// ==========================================

window.getCurrentLeague = function() {
    if (typeof arenaLeagues === 'undefined') return { name: "Лига Ландыша", icon: "" };
    let currentLg = arenaLeagues[0];
    let pts = typeof window.arenaPoints !== 'undefined' ? window.arenaPoints : (typeof arenaPoints !== 'undefined' ? arenaPoints : 0);
    
    for (let i = 0; i < arenaLeagues.length; i++) {
        if (pts >= arenaLeagues[i].reqPoints) {
            currentLg = arenaLeagues[i];
        }
    }
    return currentLg;
};

window.renderArenaTab = function() {
    let arenaTab = document.getElementById('tab-arena');
    if (!arenaTab) {
        arenaTab = document.createElement('div');
        arenaTab.id = 'tab-arena';
        arenaTab.className = 'tab-content';
        let scrollContent = document.querySelector('.scrollable-content');
        if (scrollContent) scrollContent.appendChild(arenaTab);
    }

    let league = window.getCurrentLeague();
    let safeFlowers = typeof window.etherealFlowers !== 'undefined' ? window.etherealFlowers : (typeof etherealFlowers !== 'undefined' ? etherealFlowers : 0);
    safeFlowers = Math.max(0, Math.min(5, Number(safeFlowers) || 0));
    let pts = typeof window.arenaPoints !== 'undefined' ? window.arenaPoints : (typeof arenaPoints !== 'undefined' ? arenaPoints : 0);
    pts = Math.max(0, Number(pts) || 0);
    
    // Рассчитываем время до следующего цветка
    let nextRegenText = "";
    let lastRegen = typeof window.lastFlowerRegenTime !== 'undefined' ? window.lastFlowerRegenTime : (typeof lastFlowerRegenTime !== 'undefined' ? lastFlowerRegenTime : Date.now());
    if (!Number.isFinite(Number(lastRegen))) lastRegen = Date.now();
    lastRegen = Number(lastRegen) || Date.now();
    
    if (safeFlowers < 5) {
        let msPassed = Date.now() - lastRegen;
        let msTotal = 3 * 60 * 60 * 1000; // 3 часа
        let msLeft = msTotal - msPassed;
        if (msLeft > 0) {
            let h = Math.floor(msLeft / (1000 * 60 * 60));
            let m = Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60));
            nextRegenText = `<span style="font-size:0.75rem; color:#aaa;">След. цветок: ${h}ч ${m}м</span>`;
        }
    } else {
        nextRegenText = `<span style="font-size:0.75rem; color:#00ff00;">Максимум достигнут</span>`;
    }

    let flowerIcon = (typeof arenaIcons !== 'undefined' && arenaIcons['flower']) ? arenaIcons['flower'] : 'icons/ethereal_flower.png';
    let dailyIcon = (typeof arenaIcons !== 'undefined' && arenaIcons['lb_daily']) ? arenaIcons['lb_daily'] : 'icons/lb_daily.png';
    let monthlyIcon = (typeof arenaIcons !== 'undefined' && arenaIcons['lb_monthly']) ? arenaIcons['lb_monthly'] : 'icons/lb_monthly.png';

    let html = `
        <div class="shop-header" style="background: linear-gradient(180deg, #1c2a5e, #0a0e1c); border-bottom: 2px solid #4a6fa5;">Арена Призраков</div>
        <div class="back-btn" onclick="if(typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'))"><img src="icons/ui_back.png" class="ui-icon" alt="" style="vertical-align:middle; margin-right:5px;"> Вернуться на главную</div>
        
        <div style="padding: 15px; text-align: center;">
            
            <div style="background: rgba(0,0,0,0.6); border: 1px solid #d4af37; border-radius: 8px; padding: 20px; margin-bottom: 15px; box-shadow: inset 0 0 20px rgba(212, 175, 55, 0.2);">
                <img src="${league.icon}" alt="${league.name}" style="width: 80px; height: 80px; object-fit: contain; margin-bottom: 10px; filter: drop-shadow(0 0 10px rgba(212,175,55,0.5));" onerror="this.style.display='none'">
                <h2 style="color: #d4af37; margin: 0 0 5px 0;">${league.name}</h2>
                <div style="color: #e0f7fa; font-size: 1.1rem;">Рейтинг: <b>${pts}</b> очков</div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; background: #050814; border: 1px solid #00ffff; border-radius: 8px; padding: 10px; margin-bottom: 15px;">
                <div style="text-align: left;">
                    <div style="color: #00ffff; font-weight:bold; font-size:1.1rem;"><img src="${flowerIcon}" class="ui-icon" onerror="this.src=''"> ${safeFlowers} / 5</div>
                    ${nextRegenText}
                </div>
                <button class="btn-quest active glint-btn" style="background: linear-gradient(180deg, #005566, #002b33); border-color: #0088aa; padding: 8px 15px; font-size: 0.9rem;" onclick="if(typeof window.buyArenaFlowers === 'function') window.buyArenaFlowers()">
                    +3 <img src="${flowerIcon}" class="ui-icon" style="width:1em;height:1em;"> (5 <img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;">)
                </button>
            </div>

            <div style="display:flex; gap:10px; margin-bottom: 15px;">
                <div style="flex:1; background: rgba(0,0,0,0.5); border: 1px dashed #5a6e9c; border-radius: 8px; padding: 10px; cursor:pointer;" onclick="if(typeof window.showLeaderboard === 'function') window.showLeaderboard('daily')">
                    <img src="${dailyIcon}" style="width:40px; height:40px; margin-bottom:5px;" onerror="this.style.display='none'">
                    <div style="color:#00b3ff; font-size:0.85rem; font-weight:bold;">Топ Дня</div>
                </div>
                <div style="flex:1; background: rgba(0,0,0,0.5); border: 1px dashed #5a6e9c; border-radius: 8px; padding: 10px; cursor:pointer;" onclick="if(typeof window.showLeaderboard === 'function') window.showLeaderboard('monthly')">
                    <img src="${monthlyIcon}" style="width:40px; height:40px; margin-bottom:5px;" onerror="this.style.display='none'">
                    <div style="color:#00b3ff; font-size:0.85rem; font-weight:bold;">Топ Месяца</div>
                </div>
            </div>

            <!-- === ЖЕСТКАЯ ССЫЛКА НА МАГАЗИН АРЕНЫ === -->
            <button class="btn-quest active glint-btn" style="width: 100%; font-size: 1.1rem; padding: 12px; margin-bottom: 20px; background: linear-gradient(180deg, #4b0082, #29004d); border-color: #9932cc;" onclick="if(typeof window.showArenaShop === 'function') window.showArenaShop()">
                Магазин Арены
            </button>

            <button class="start-btn glint-btn" style="width: 100%; font-size: 1.2rem; padding: 15px; background: linear-gradient(180deg, #8b0000, #4a0000); border-color: #ff4d4d;" onclick="if(typeof window.searchArenaMatch === 'function') window.searchArenaMatch()">
                ИСКАТЬ ПРОТИВНИКА<br>
                <span style="font-size: 0.9rem; color: #ffcccc;">(Стоимость: 1 <img src="${flowerIcon}" class="ui-icon" style="width:1em;height:1em;">)</span>
            </button>

        </div>
    `;
    
    arenaTab.innerHTML = html;
};

window.buyArenaFlowers = function() {
    let pDia = typeof window.playerDiamonds !== 'undefined' ? window.playerDiamonds : (typeof playerDiamonds !== 'undefined' ? playerDiamonds : 0);
    pDia = Math.max(0, Number(pDia) || 0);
    
    if (pDia < 5) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Недостаточно алмазов для покупки Бесплотных цветков!");
        return;
    }
    
    let fl = typeof window.etherealFlowers !== 'undefined' ? window.etherealFlowers : (typeof etherealFlowers !== 'undefined' ? etherealFlowers : 0);
    fl = Math.max(0, Math.min(5, Number(fl) || 0));
    if (fl >= 5) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("У вас уже 5 Бесплотных цветков — больше не поместится!");
        return;
    }
    if (fl + 3 > 5) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert(`У вас ${fl}/5 Бесплотных цветков. Ещё три не поместятся — сначала потратьте имеющиеся в бою (иначе 5 алмазов уйдут за 1–2 цветка).`);
        return;
    }
    let nextFlowers = fl + 3;

    window.playerDiamonds = pDia - 5;
    if (typeof playerDiamonds !== 'undefined') playerDiamonds = window.playerDiamonds;

    window.etherealFlowers = nextFlowers;
    if (typeof etherealFlowers !== 'undefined') etherealFlowers = window.etherealFlowers;

    if (window.etherealFlowers >= 5) {
        window.lastFlowerRegenTime = Date.now();
        if (typeof lastFlowerRegenTime !== 'undefined') lastFlowerRegenTime = window.lastFlowerRegenTime;
    }
    
    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    window.renderArenaTab();
    
    if (typeof window.showLootAlert === 'function') window.showLootAlert(`<b>Цветки приобретены!</b><br>Бесплотные цветки: ${nextFlowers}/5. Вы можете сражаться дальше!`);
};

window.searchArenaMatch = function() {
    let fl = typeof window.etherealFlowers !== 'undefined' ? window.etherealFlowers : (typeof etherealFlowers !== 'undefined' ? etherealFlowers : 0);
    fl = Math.max(0, Math.min(5, Number(fl) || 0));
    
    if (fl < 1) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Недостаточно Бесплотных цветков для поиска противника!");
        return;
    }

    // Гарантируем, что "пустой" таймер не останется на старом значении после длительного простоя.
    if (fl >= 5) {
        const now = Date.now();
        window.lastFlowerRegenTime = now;
        if (typeof lastFlowerRegenTime !== 'undefined') lastFlowerRegenTime = now;
    }

    window.etherealFlowers = Math.max(0, fl - 1);
    if (typeof etherealFlowers !== 'undefined') etherealFlowers = window.etherealFlowers;
    
    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.startBattle === 'function') window.startBattle('arena');
};

window.showLeaderboard = function(type) {
    if (typeof window.showLootAlert === 'function') window.showLootAlert("<b>Доска Лидеров</b><br><br>Таблица лидеров скрыта в тумане. Эта сила откроется в одном из будущих обновлений.");
};

// Обертки для старого кода
function getCurrentLeague() { return window.getCurrentLeague(); }
function renderArenaTab() { window.renderArenaTab(); }
function buyArenaFlowers() { window.buyArenaFlowers(); }
function searchArenaMatch() { window.searchArenaMatch(); }
function showLeaderboard(type) { window.showLeaderboard(type); }