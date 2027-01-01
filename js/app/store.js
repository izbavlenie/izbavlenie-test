// ============================================================================
// STORE (js/app/store.js) — покупка золота и алмазов за реальные деньги (2026-09-26).
//
// Витрина — мини-магазины у «+» рядом со счётчиками ресурсов в HUD:
//   openResShop('gold')    → наборы из window.goldPacks (data.js)
//   openResShop('diamond') → наборы из window.iapPacks  (data.js)
//
// ТЕКУЩЕЕ СОСТОЯНИЕ: работает DEMO-провайдер. Наборы видны, покупка показывает
// пояснение и НЕ начисляет ресурсы. Реальное начисление включается подключением
// платёжного провайдера (см. ниже).
//
// ПОДКЛЮЧЕНИЕ ЯНДЕКС ИГР (когда игра опубликована на платформе):
//   1) В <head> index.html добавить <script src="/sdk.js"></script>
//      и инициализацию: window.ysdk = await YaGames.init();
//      (прежний код YSDK лежит в git-истории — коммит 4e4bc64, где он удалён)
//   2) В консоли разработчика Яндекс Игр создать товары с ID,
//      совпадающими с pack.id из window.iapPacks и window.goldPacks (data.js)
//   3) Заменить провайдер:
//        window.storeProvider = {
//            name: 'ysdk', isReal: true,
//            purchase: async (pack) => {
//                const payments = await window.ysdk.getPayments();
//                await payments.purchase({ id: pack.id });
//                return true; // ресурс начислит storePurchase
//            },
//            restore: async () => {
//                const payments = await window.ysdk.getPayments();
//                const purchases = await payments.getPurchases();
//                return purchases.map(p => p.productID);
//            }
//        };
//   4) При загрузке игры вызвать storeProvider.restore() — незачисленные
//      покупки восстановить через grantDiamonds() / grantGold().
// ============================================================================

window.storeProvider = {
    name: "demo",
    isReal: false,
    // Должна вернуть true, если платёж прошёл и ресурс можно начислять.
    purchase: async function (pack) {
        if (typeof window.showLootAlert === 'function') {
            window.showLootAlert(`<b>${pack.title}</b><br><br>Приём платежей включится после публикации игры на игровой платформе (Яндекс Игры). Витрина уже готова — начисление подключим одним шагом.`);
        }
        return false;
    }
};

// Единые точки начисления (используются всеми провайдерами).
window.grantDiamonds = function (amount) {
    amount = Math.max(0, Math.floor(Number(amount) || 0));
    if (typeof window.playerDiamonds !== 'undefined') window.playerDiamonds += amount;
    else if (typeof playerDiamonds !== 'undefined') playerDiamonds += amount;
    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    return amount;
};

window.grantGold = function (amount) {
    amount = Math.max(0, Math.floor(Number(amount) || 0));
    if (typeof window.playerGold !== 'undefined') window.playerGold += amount;
    else if (typeof playerGold !== 'undefined') playerGold += amount;
    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
    return amount;
};

// Покупка набора: провайдер проводит платёж, store — начисляет содержимое.
// Набор алмазов задаётся полем diamonds, набор золота — полем gold.
window.storePurchase = async function (packId) {
    const packs = (window.iapPacks || []).concat(window.goldPacks || []);
    const pack = packs.find(p => p.id === packId);
    if (!pack) return false;

    const ok = await window.storeProvider.purchase(pack);
    if (!ok) return false;

    let credited = 0, resIcon = '<img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;" alt="">', resName = 'алмазов';
    // Предметы начисляем ДО валюты: grant* сохраняет игру, и стартовый набор не должен теряться.
    if (pack.items && window.playerInventory) {
        window.playerInventory.consumables = window.playerInventory.consumables || {};
        for (const [itemId, n] of Object.entries(pack.items)) {
            window.playerInventory.consumables[itemId] = (window.playerInventory.consumables[itemId] || 0) + n;
        }
        if (typeof window.renderInventory === 'function') window.renderInventory();
    }
    if (pack.gold) {
        credited = window.grantGold(pack.gold + (pack.bonus || 0));
        resIcon = '<img src="icons/gold.png" class="ui-icon" style="width:1em;height:1em;" alt="">'; resName = 'золота';
    } else {
        credited = window.grantDiamonds(pack.diamonds + (pack.bonus || 0));
    }
    if (typeof window.showLootAlert === 'function') {
        window.showLootAlert(`${resIcon} <b>СПАСИБО ЗА ПОДДЕРЖКУ!</b><br><br>Начислено: <b>${window.formatCompactNumber ? window.formatCompactNumber(credited) : credited}</b> ${resName}.`);
    }
    return true;
};

// === МИНИ-МАГАЗИНЫ У «+» В HUD ===

window.closeResShop = function () {
    const ov = document.getElementById('res-shop-overlay');
    if (ov) ov.remove();
};

window.openResShop = function (kind) {
    window.closeResShop();
    try {
        const isGold = kind === 'gold';
        const packs = isGold ? (window.goldPacks || []) : (window.iapPacks || []);
        if (!packs.length) return;

        const accent = isGold ? '#d4af37' : '#00b3ff';
        const headerIcon = isGold ? '<img src="icons/gold.png" class="ui-icon" style="width:1em;height:1em;" alt="">' : '<img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;" alt="">';
        const headerTitle = isGold ? 'Покупка золота' : 'Покупка алмазов';
        const curIcon = isGold ? 'icons/gold.png' : 'icons/diamond.png';
        const payNote = window.storeProvider && window.storeProvider.isReal ? 'Оплата картой или СБП' : 'Платежи скоро будут подключены';

        const overlay = document.createElement('div');
        overlay.id = 'res-shop-overlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:100000;display:flex;align-items:center;justify-content:center;font-family:inherit;';
        overlay.addEventListener('click', function (e) { if (e.target === overlay) window.closeResShop(); });

        let cardsHtml = '';
        packs.forEach(function (pack) {
            const amount = isGold ? pack.gold : pack.diamonds;
            const bonusStr = pack.bonus ? ` <span style="color:#7fa650;">+${window.formatCompactNumber ? window.formatCompactNumber(pack.bonus) : pack.bonus} бонусом</span>` : '';
            let extraStr = '';
            if (pack.items) {
                const db = (typeof window.itemsDB !== 'undefined') ? window.itemsDB : {};
                const names = Object.entries(pack.items).map(function (pair) {
                    return `${(db[pair[0]] && db[pair[0]].name) || pair[0]} ×${pair[1]}`;
                });
                extraStr = `<div style="color:#c0a060;font-size:0.8rem;margin-top:2px;">Также: ${names.join(', ')}</div>`;
            }
            cardsHtml += `
            <div style="display:flex;align-items:center;gap:12px;background:linear-gradient(180deg, rgba(20,20,35,0.95), rgba(8,8,16,0.98));border:1px solid ${accent};border-radius:8px;padding:12px 14px;margin-bottom:10px;">
                <div style="font-size:1.9rem;min-width:44px;text-align:center;">${headerIcon}</div>
                <div style="flex:1;">
                    <div style="color:#e8e8f0;font-weight:bold;">${pack.title}</div>
                    <div style="color:#bbb;font-size:0.85rem;"><b style="color:${accent};">${window.formatCompactNumber ? window.formatCompactNumber(amount) : amount}</b>${bonusStr}</div>
                    ${extraStr}
                </div>
                <button class="glint-btn" style="background:linear-gradient(180deg, rgba(30,45,60,0.95), rgba(10,18,28,0.98));border:1px solid ${accent};color:${accent};border-radius:6px;padding:8px 12px;cursor:pointer;font-family:inherit;white-space:nowrap;" onclick="window.closeResShop(); window.storePurchase('${pack.id}')">${pack.priceRub} ₽</button>
            </div>`;
        });

        overlay.innerHTML = `
        <div style="width:92%;max-width:430px;max-height:86vh;overflow-y:auto;background:linear-gradient(180deg, #141422, #08080f);border:2px solid ${accent};border-radius:12px;padding:18px 16px;box-shadow:0 0 40px rgba(0,0,0,0.8);">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
                <div style="color:${accent};font-family:'Kelly Slab','Cormorant Unicase',serif;font-size:1.1rem;">${headerIcon} ${headerTitle}</div>
                <button onclick="window.closeResShop()" style="background:none;border:1px solid #555;color:#aaa;border-radius:6px;width:28px;height:28px;cursor:pointer;font-size:1rem;line-height:1;">✕</button>
            </div>
            ${cardsHtml}
            <div style="text-align:center;color:#777;font-size:0.75rem;margin-top:8px;">${payNote}</div>
        </div>`;

        document.body.appendChild(overlay);
    } catch (e) { console.error('openResShop:', e); }
};
