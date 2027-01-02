/** ui_dev.js — dev-функции (золото, алмазы, осколки, уровень) — выделен из ui_core.js (04.10, рефакторинг структуры). Порядок загрузки: после ui_core.js. */
// Аудит 23.11: index.html подключает dev-unlocks.js только на localhost/?dev=1.
// На опубликованном сайте пароль открывает панель, но функций прыжков нет —
// подгружаем их по требованию, чтобы «ПЕЧАТЬ СНЯТА» действительно работала везде.
window.__ensureDevJumps = function() {
    if (!window.__isDevRuntime) return;
    if (typeof window.forceUnlockNecroDev === 'function') return;
    if (window.__devJumpsLoading) return;
    window.__devJumpsLoading = true;
    const s = document.createElement('script');
    s.src = 'js/app/dev-unlocks.js?v=1.0.36';
    s.onload = function () { window.__devJumpsLoading = false; };
    s.onerror = function () { window.__devJumpsLoading = false; };
    document.head.appendChild(s);
};

window.updateDevUI = function() {
    let container = document.getElementById('dev-tools-container');
    if (container) {
        // На публичном сайте (не dev-среда) панель не показываем даже из старого сейва.
        let isDev = !!window.__isDevRuntime && (typeof window.isDevModeUnlocked !== 'undefined' ? window.isDevModeUnlocked : (typeof isDevModeUnlocked !== 'undefined' ? isDevModeUnlocked : false));
        if (isDev) window.__ensureDevJumps();
        container.style.display = isDev ? 'block' : 'none';
    }
};

window.devSetGold = function() {
    if (!window.__isDevRuntime) return;
    let current = typeof window.playerGold !== 'undefined' ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0);
    window.showCustomPrompt("Выдача золота", current, "Введите точную сумму или (или +N / −N)", (val) => {
        if (val === null || val === undefined) return;
        val = val.toString().trim();
        if (!val) return;

        if (val.startsWith('+')) {
            let add = parseInt(val.slice(1), 10);
            if (!isNaN(add)) window.playerGold = (window.playerGold || 0) + add;
        } else if (val.startsWith('-')) {
            let sub = parseInt(val.slice(1), 10);
            if (!isNaN(sub)) window.playerGold = Math.max(0, (window.playerGold || 0) - sub);
        } else {
            let target = parseInt(val, 10);
            if (!isNaN(target)) window.playerGold = Math.max(0, target);
        }

        if (typeof playerGold !== 'undefined') playerGold = window.playerGold;
        if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
        if (typeof window.saveGame === 'function') window.saveGame();
        if (typeof window.showLootAlert === 'function') {
            window.showLootAlert(`<b>Золото обновлено!</b><br><br>В кошеле теперь: <b>${window.playerGold.toLocaleString()}</b> <img src="icons/gold.png" class="ui-icon">`);
        }
    });
};

window.devSetDiamonds = function() {
    if (!window.__isDevRuntime) return;
    let current = typeof window.playerDiamonds !== 'undefined' ? window.playerDiamonds : (typeof playerDiamonds !== 'undefined' ? playerDiamonds : 0);
    window.showCustomPrompt("Выдача алмазов", current, "Введите точную сумму или (или +N / −N)", (val) => {
        if (val === null || val === undefined) return;
        val = val.toString().trim();
        if (!val) return;

        if (val.startsWith('+')) {
            let add = parseInt(val.slice(1), 10);
            if (!isNaN(add)) window.playerDiamonds = (window.playerDiamonds || 0) + add;
        } else if (val.startsWith('-')) {
            let sub = parseInt(val.slice(1), 10);
            if (!isNaN(sub)) window.playerDiamonds = Math.max(0, (window.playerDiamonds || 0) - sub);
        } else {
            let target = parseInt(val, 10);
            if (!isNaN(target)) window.playerDiamonds = Math.max(0, target);
        }

        if (typeof playerDiamonds !== 'undefined') playerDiamonds = window.playerDiamonds;
        if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
        if (typeof window.saveGame === 'function') window.saveGame();
        if (typeof window.showLootAlert === 'function') {
            window.showLootAlert(`<b>Алмазы обновлены!</b><br><br>В запасе теперь: <b>${window.playerDiamonds.toLocaleString()}</b> <img src="icons/diamond.png" class="ui-icon">`);
        }
    });
};

window.devSetShards = function() {
    if (!window.__isDevRuntime) return;
    let current = typeof window.battleShards !== 'undefined' ? window.battleShards : (typeof battleShards !== 'undefined' ? battleShards : 0);
    window.showCustomPrompt("Осколки битвы (Арена)", current, "Введите точную сумму или (или +N / −N)", (val) => {
        if (val === null || val === undefined) return;
        val = val.toString().trim();
        if (!val) return;

        if (val.startsWith('+')) {
            let add = parseInt(val.slice(1), 10);
            if (!isNaN(add)) window.battleShards = (window.battleShards || 0) + add;
        } else if (val.startsWith('-')) {
            let sub = parseInt(val.slice(1), 10);
            if (!isNaN(sub)) window.battleShards = Math.max(0, (window.battleShards || 0) - sub);
        } else {
            let target = parseInt(val, 10);
            if (!isNaN(target)) window.battleShards = Math.max(0, target);
        }

        if (typeof battleShards !== 'undefined') battleShards = window.battleShards;
        
        let shopModal = document.getElementById('arena-shop-modal');
        if (shopModal && shopModal.style.display !== 'none' && typeof window.renderArenaShopModal === 'function') {
            window.renderArenaShopModal();
        }

        if (typeof window.saveGame === 'function') window.saveGame();
        if (typeof window.showLootAlert === 'function') {
            window.showLootAlert(`<b>Осколки битвы обновлены!</b><br><br>Теперь у вас: <b>${window.battleShards.toLocaleString()}</b> <img src="icons/res_shard.png" class="ui-icon">`);
        }
    });
};

window.devSetLevel = function() {
    if (!window.__isDevRuntime) return;
    let current = typeof window.playerLevel !== 'undefined' ? window.playerLevel : (typeof playerLevel !== 'undefined' ? playerLevel : 1);
    window.showCustomPrompt("Уровень героя", current, "Укажите желаемый уровень персонажа (от 1 до 100)", (val) => {
        if (val === null || val === undefined) return;
        let targetLvl = parseInt(val, 10);
        if (isNaN(targetLvl) || targetLvl < 1) {
            if (typeof window.showLootAlert === 'function') window.showLootAlert("Указан неверный уровень!");
            return;
        }

        let newLvl = Math.min(100, Math.max(1, targetLvl));
        window.playerLevel = newLvl;
        if (typeof playerLevel !== 'undefined') playerLevel = newLvl;
        
        window.playerXp = 0;
        if (typeof playerXp !== 'undefined') playerXp = 0;

        if (typeof window.applyClassStats === 'function') window.applyClassStats();
        if (typeof window.updateStatsUI === 'function') window.updateStatsUI();

        if (newLvl >= 7) {
            window.roadsUnlocked = true;
            if (typeof roadsUnlocked !== 'undefined') roadsUnlocked = true;
        }
        if (newLvl >= 8) {
            window.arenaUnlocked = true;
            if (typeof arenaUnlocked !== 'undefined') arenaUnlocked = true;
        }

        if (typeof window.updateMainCards === 'function') window.updateMainCards();
        if (typeof window.saveGame === 'function') window.saveGame();

        if (typeof window.showLootAlert === 'function') {
            window.showLootAlert(`<b>Уровень изменен!</b><br><br>Вы достигли <b>${newLvl} уровня</b>!<br><small>Здоровье и характеристики пересчитаны.</small>`);
        }
    });
};
