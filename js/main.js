// ==========================================
// СЕРДЦЕ ИГРЫ (js/core/main.js)
// Инициализация, загрузка и базовые механики (Опыт)
// ==========================================

// Защита изображений от простого копирования: правый клик по странице
// отключён (кроме полей ввода, чтобы не ломать вставку), картинки
// нельзя утащить мышкой в другую вкладку/на рабочий стол.
document.addEventListener('contextmenu', function (e) {
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
});
document.addEventListener('dragstart', function (e) {
    const t = e.target;
    if (!t) return;
    if (t.tagName === 'IMG' || (t.closest && t.closest('img'))) e.preventDefault();
});

function getXpForNextLevel() { 
    return Math.floor(100 * Math.pow(1.15, playerLevel - 1)); 
}

function gainXp(amount) {
    playerXp += amount;
    let leveledUp = false;
    
    while (playerXp >= getXpForNextLevel()) {
        playerXp -= getXpForNextLevel();
        playerLevel++;
        playerDiamonds += 10; 
        leveledUp = true;
    }
    
    if (typeof applyClassStats === 'function') applyClassStats(); 
    if (typeof updateStatsUI === 'function') updateStatsUI();   
    
    if (leveledUp) {
        showLootAlert(`<b>НОВЫЙ УРОВЕНЬ!</b><br>Теперь вы <b style="color:#ffd700;">${playerLevel} уровня</b>!<br><small>Базовое здоровье увеличено.</small>`, () => {
            // === ПРОВЕРКА 7 УРОВНЯ ДЛЯ ДОРОГ ===
            // ИСПРАВЛЕНО: startRoadsIntroDialogue не существует в проекте, вызов молча
            // проваливался, и roadsUnlocked никогда не выставлялся.
            if (playerLevel >= 7 && !roadsUnlocked) {
                roadsUnlocked = true;
                if (typeof updateMainCards === 'function') updateMainCards();
                saveGame();
                setTimeout(() => {
                    if (typeof startRoadsIntroDialogue === 'function') startRoadsIntroDialogue();
                    else if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>ОТКРЫТЫ НЕИЗВЕДАННЫЕ ДОРОГИ</b><br><br>На Главном экране появился новый путь. Дороги обновляются каждые 4 часа.`);
                    }
                }, 500);
            }

            // === ПРОВЕРКА 8 УРОВНЯ ДЛЯ АРЕНЫ ===
            // ИСПРАВЛЕНО: было "else if" — при одновременном достижении условий Арена
            // не открывалась никогда. Плюс сам диалог теперь существует (story_core.js).
            if (playerLevel >= 8 && typeof arenaGhostIntroDone !== 'undefined' && !arenaGhostIntroDone) {
                setTimeout(() => {
                    if (typeof startArenaIntroDialogue === 'function') startArenaIntroDialogue();
                    else {
                        arenaUnlocked = true;
                        arenaGhostIntroDone = true;
                        saveGame();
                        if (typeof updateMainCards === 'function') updateMainCards();
                    }
                }, 900);
            }
        });
    }
}

window.onload = async () => {
    if (typeof storyData !== 'undefined') {
        storyData.forEach(slide => { 
            const img = new Image(); 
            img.src = slide.img; 
        });
    }

    window.__gameLoadPromise = loadGame();
    let saved = false;
    try {
        saved = await window.__gameLoadPromise;
    } catch (e) {
        // Сбой загрузки не должен оставлять игрока на пустом экране без меню.
        console.error('loadGame failed on boot:', e);
    }
    window.__gameLoaded = true;
    if (playerLevel >= 7 && !roadsUnlocked) { roadsUnlocked = true; window.roadsUnlocked = true; if (typeof updateMainCards === 'function') updateMainCards(); }
    window.dispatchEvent(new Event('game-loaded'));

    if (typeof window.generateDailyQuests === 'function') {
        try { window.generateDailyQuests(false); } catch(e) {}
    }

    // onload может сработать уже после того, как игрок нажал «Новая игра»
    // (на холодном старте ассеты грузятся долго): не возвращаем меню поверх пролога.
    const menuApi = (typeof MainMenu !== 'undefined') ? MainMenu : window.MainMenu;
    const menuDismissed = !!(menuApi && menuApi.menuDismissedByAction);
    if (!saved && !menuDismissed) {
        let menuC = document.getElementById('main-menu-screen');
        if (menuC) {
            menuC.style.display = 'flex';
            setTimeout(() => { menuC.style.opacity = '1'; }, 50);
        }
        if (typeof updateResourceUI === 'function') updateResourceUI(); 
        if (typeof updateStatsUI === 'function') updateStatsUI();
        if (typeof updateMainCards === 'function') updateMainCards(); 
    }
    
    setInterval(() => {
        if (typeof etherealFlowers !== 'undefined' && etherealFlowers < 5) {
            let now = Date.now();
            let hoursPassed = Math.floor((now - lastFlowerRegenTime) / (1000 * 60 * 60 * 3));
            if (hoursPassed > 0) {
                etherealFlowers = Math.min(5, etherealFlowers + hoursPassed);
                lastFlowerRegenTime += hoursPassed * (1000 * 60 * 60 * 3);
                if (etherealFlowers >= 5) lastFlowerRegenTime = Date.now();
                // ИСПРАВЛЕНО: функции updateArenaUI не существует, нужная — renderArenaTab
                let arenaTab = document.getElementById('tab-arena');
                if (arenaTab && arenaTab.classList.contains('active') && typeof renderArenaTab === 'function') {
                    renderArenaTab();
                }
                saveGame();
            }
        }
    }, 60000);
};

// === ВЫХОД ИЗ ФИНАЛЬНОГО ЭКРАНА ===
window.continueAfterEnding = function() {
    let darkEnding = document.getElementById('black-screen-ending');
    if (darkEnding) {
        darkEnding.style.opacity = '0';
        setTimeout(() => {
            darkEnding.style.display = 'none';
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
            if (typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
        }, 1000); 
    }
};