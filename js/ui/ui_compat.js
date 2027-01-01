/** ui_compat.js — совместимость: bare-функции для onclick атрибутов HTML — выделен из ui_core.js (04.10, рефакторинг структуры). Порядок загрузки: после ui_core.js. */

// Прямые ссылки на функции для старого кода и onclick атрибутов в HTML
function getCurrentAvatarFile() { return window.getCurrentAvatarFile(); }
function applyClassStats() { window.applyClassStats(); }
function showChangeClassMenu() { window.showChangeClassMenu(); }
function switchTab(tabName, navElement) { window.switchTab(tabName, navElement); }
function openSubTab(tabId) { window.openSubTab(tabId); }
function updateResourceUI() { window.updateResourceUI(); }
function getTotalArmor() { return window.getTotalArmor(); }
function updateStatsUI() { window.updateStatsUI(); }
function showLootAlert(t, c, e) { window.showLootAlert(t, c, e); }
function closeLootAlert() { window.closeLootAlert(); }
function openAvatarSelector() { window.openAvatarSelector(); }
function closeAvatarSelector() { window.closeAvatarSelector(); }
function selectAvatar(id) { window.selectAvatar(id); }

// ВОТ ТО, ЧТО БЫЛО УПУЩЕНО В ПРОШЛЫЙ РАЗ:
function updateMainCards() { window.updateMainCards(); }
function updateDevUI() { window.updateDevUI(); }
function devSetGold() { window.devSetGold(); }
function devSetDiamonds() { window.devSetDiamonds(); }
function devSetShards() { window.devSetShards(); }
function devSetLevel() { window.devSetLevel(); }
function startSpiritHandDialogue() { window.startSpiritHandDialogue(); }
function formatCompactNumber(n) { return window.formatCompactNumber(n); }

// ==========================================
// ЗВУК КЛИКОВ ПО ИНТЕРФЕЙСУ
// Одно делегирование на документ вместо правки каждого onclick.
// Вкладки навигации звучат через switchTab ('tab'), руны боя — через playSpell.
// ==========================================
window.UI_CLICK_SELECTOR = [
    '.action-card:not(.locked-card)',
    '.list-item',
    '.btn-quest:not(.disabled)',
    '.btn-action',
    '.start-btn',
    '.menu-btn',
    '.back-btn',
    '.dialogue-btn',
    '.class-card',
    '.shop-buy-btn',
    '.custom-alert button'
].join(', ');

window.initUiClickSounds = function() {
    if (window._uiClickSoundsBound) return;
    window._uiClickSoundsBound = true;

    document.addEventListener('click', function(e) {
        if (!window.SoundManager) return;
        if (!e.target || typeof e.target.closest !== 'function') return;

        // Вкладки и руны боя озвучиваются отдельно
        if (e.target.closest('.nav-item') || e.target.closest('.battle-rune')) return;

        let hit = e.target.closest(window.UI_CLICK_SELECTOR);
        if (!hit) return;

        if (hit.classList.contains('shop-buy-btn')) window.SoundManager.playUI('gold');
        else window.SoundManager.playUI('click');
    }, true);
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { window.initUiClickSounds(); });
} else {
    window.initUiClickSounds();
}

