// ==========================================
// БОЕВЫЕ ЭФФЕКТЫ ПРЕДМЕТОВ АРЕНЫ (js/combat/combat_items.js)
// Проверка владения фолиантами/свитками и их применение в бою
// ==========================================

window.hasArenaTome = function(itemId) {
    return !!(window.arenaTomes && window.arenaTomes[itemId]);
};

// Свиток Дикой Связи: при призыве духа мгновенно заряжает его поглощение
// на 40% от максимального запаса HP Избавителя и вешает статус «Дикая связь»
// на 2 хода (+15% к поглощению урона Духом).
window.applyWildLink = function() {
    if (!window.hasArenaTome('scroll_wild_link')) return;
    let bs = window.battleState;
    if (!bs || !bs.spiritActive) return;

    let charge = Math.floor((Number(bs.playerMaxHp) || 0) * 0.4);
    bs.spiritAbsorbed = (Number(bs.spiritAbsorbed) || 0) + charge;
    bs.wildLinkTurns = 2;

    if (typeof window.logBattle === 'function') {
        window.logBattle(`<b>Дикая Связь!</b> Дух мгновенно впитал <b style="color:#88a3d6;">${charge}</b> урона. Поглощение +15% на 2 хода!`, '#88a3d6');
    }
};

// Поглощение духом с учётом баффа Дикой Связи. Один ход = одна атака врага.
window.applySpiritAbsorb = function(finalDamage) {
    let bs = window.battleState;
    if (!bs) return 0;
    let pct = Number(bs.spiritAbsorbPct) || 0;
    if (bs.wildLinkTurns > 0) {
        pct += 0.15;
        bs.wildLinkTurns--;
    }
    return Math.floor(finalDamage * pct);
};

// === УНИВЕРСАЛЬНОЕ ПРИМЕНЕНИЕ РАСХОДНИКОВ (зелья/эликсиры/свитки) ===
// Правила: 1 зелье за ход (флаг potionUsedThisTurn сбрасывается в attackFunc
// после хода врага), общий кулдаун с заклинаниями 1 сек, только в активном бою.
window.useConsumable = function(itemId) {
    let bs = window.battleState;
    let pInv = typeof playerInventory !== 'undefined' ? playerInventory : window.playerInventory;
    let count = (pInv && pInv.consumables && pInv.consumables[itemId]) || 0;
    let dbItems = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
    let info = dbItems[itemId] || { name: 'Зелье', emoji: '' };

    if (!bs || !bs.active) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Зелья можно пить только во время боя!");
        return;
    }
    if (count <= 0) {
        if (typeof window.logBattle === 'function') window.logBattle(`У вас нет «${info.name}»!`, '#ffaa00');
        return;
    }
    if (Date.now() < bs.spellCooldown || bs.playerParalyzed) return;
    if (bs.potionUsedThisTurn) {
        if (typeof window.logBattle === 'function') window.logBattle(`Одно зелье за ход!`, '#ffaa00');
        return;
    }

    // === SPECIALS: Чудо Гвендины — «свет не терпит жадности»: лечение зельями запрещено ===
    if ((bs.miracleHealBanTurns || 0) > 0 &&
        (itemId === 'potion_small_heal' || itemId === 'potion_mid_heal' || itemId === 'potion_big_heal' || itemId === 'potion_solar')) {
        if (typeof window.logBattle === 'function') window.logBattle(`«Чудо Гвендины»: свет запрещает лечение зельями! (ходов: ${bs.miracleHealBanTurns})`, '#ffd28a');
        return;
    }

    let effectText = '';
    switch (itemId) {
        case 'potion_small_heal': {
            let heal = Math.floor(100 + (Number(bs.playerMaxHp) || 0) * 0.10);
            bs.playerHp = Math.min(bs.playerMaxHp, bs.playerHp + heal);
            effectText = `<b>Малое зелье здоровья</b> восстановило <b style="color:#00ff00;">${heal}</b> ХП!`;
            break;
        }
        case 'potion_mid_heal': {
            let heal = Math.floor(300 + (Number(bs.playerMaxHp) || 0) * 0.25);
            bs.playerHp = Math.min(bs.playerMaxHp, bs.playerHp + heal);
            effectText = `<b>Среднее зелье здоровья</b> восстановило <b style="color:#00ff00;">${heal}</b> ХП!`;
            break;
        }
        case 'potion_big_heal': {
            let heal = Math.max(0, (Number(bs.playerMaxHp) || 0) - (Number(bs.playerHp) || 0));
            bs.playerHp = bs.playerMaxHp;
            effectText = `<b>Большое зелье здоровья</b> вернуло <b style="color:#00ff00;">${heal}</b> ХП — здоровье полностью восстановлено!`;
            break;
        }
        case 'potion_mana': {
            let before = Math.floor(Number(bs.mana) || 0);
            let capM = (typeof bs.manaCap === 'number' && bs.manaCap > 0) ? bs.manaCap : 100;
            bs.mana = Math.min(capM, before + 50);
            effectText = `<b>Зелье маны</b> восстановило <b style="color:#00b3ff;">${Math.floor(bs.mana - before)}%</b> маны!`;
            break;
        }
        case 'elixir_rage': {
            bs.playerRageBuffTurns = 3;
            effectText = `<b>Эликсир ярости</b>! Урон заклинаний <b style="color:#ff6600;">+25%</b> на 3 хода!`;
            break;
        }
        case 'elixir_stone': {
            bs.playerStoneBuffTurns = 3;
            effectText = `<b>Эликсир каменной кожи</b>! Броня <b style="color:#ccc;">+30%</b> на 3 хода!`;
            break;
        }
        case 'elixir_purge': {
            // Аудит 28.11: очищение — ПОЛНЫЙ срез, в отличие от зелья ясности
            // (только паралич/страх + мана) и светозарного (только Выжигание
            // души). Иначе алмазный эликсир терял смысл рядом с крафтом за золото.
            bs.playerBurnTurns = 0;
            bs.playerParalyzed = false;
            bs.playerFear = 0;
            bs.playerExhausted = false; bs.exhaustionReprieve = 4; // 16.12: снимает истощение и даёт 4 хода отсрочки
            let washedPurge = (bs.gwendinaBurnStacks || 0);
            bs.gwendinaBurnStacks = 0;
            effectText = `<b>Эликсир очищения</b>! Все дебаффы сняты.${washedPurge > 0 ? ` Выжигание души смыто (${washedPurge}/3).` : ''}`;
            break;
        }
        case 'potion_solar': {
            let healS = Math.floor(200 + (Number(bs.playerMaxHp) || 0) * 0.15);
            bs.playerHp = Math.min(bs.playerMaxHp, bs.playerHp + healS);
            let washed = (bs.gwendinaBurnStacks || 0);
            bs.gwendinaBurnStacks = 0;
            effectText = `<b>Светозарное зелье</b> восстановило <b style="color:#00ff00;">${healS}</b> ХП!${washed > 0 ? ` Выжигание души смыто (${washed}/${3}).` : ''}`;
            break;
        }
        case 'potion_maim': {
            // Аудит 28.11: 120 → 250 (3 хода = 750). Против финальных 9900 HP
            // старые 360 суммарно были декорацией (<4% HP босса).
            bs.enemyPoisonTurns = 3;
            bs.enemyPoisonDmg = 250;
            effectText = `<b>Зелье увечий</b> впиталось в кожу врага: 250 урона в конце каждого его хода (3 хода)!`;
            break;
        }
        case 'potion_clarity': {
            let capC = (typeof bs.manaCap === 'number' && bs.manaCap > 0) ? bs.manaCap : 100;
            bs.mana = Math.min(capC, (Number(bs.mana) || 0) + 50);
            bs.playerParalyzed = false;
            bs.playerFear = Math.max(0, (bs.playerFear || 0) - 100);
            effectText = `<b>Зелье ясности</b>! Разум чист: +50% маны, паралич и страх сняты.`;
            break;
        }
        case 'potion_elusive': {
            let healE = Math.floor((Number(bs.playerMaxHp) || 0) * 0.10);
            bs.playerHp = Math.min(bs.playerMaxHp, bs.playerHp + healE);
            bs.playerElusiveTurns = 2;
            effectText = `<b>Отвар неуловимости</b>! Восстановлено <b style="color:#00ff00;">${healE}</b> ХП. Враг не может взять вас в цель (2 хода) — кроме АоЕ заклинаний.`;
            break;
        }
        case 'potion_lightward': {
            // Снадобье светлой стражи (Лина): +25% СОПРОТИВЛЕНИЯ СВЕТУ до
            // конца боя — против света Гвендины и её слуг (реканон 06.10).
            bs.lightResistBuff = (bs.lightResistBuff || 0) + 0.25;
            effectText = `<b>Снадобье светлой стражи</b>! Сопротивление свету усилено (+25%) до конца боя — свет Гвендины встретит щит.`;
            break;
        }
        case 'weismar_wine': {
            // «Мана не опускается 1 ход»: пока wineManaTurns > 0, сбросы маны
            // от кастов и вражеский дренаж блокируются (combat_calc/combat_core).
            // Флаг гаснет после ближайшего хода врага (см. attackFunc).
            let capW = (typeof bs.manaCap === 'number' && bs.manaCap > 0) ? bs.manaCap : 100;
            bs.mana = capW;
            bs.wineManaTurns = 1;
            effectText = `<b>Вейсмарское вино</b>! Магия вскипела до предела и не опустится один ход!`;
            break;
        }
        case 'scroll_retreat': {
            if (bs.storyBattle) {
                if (typeof window.logBattle === 'function') window.logBattle(`<b>Свиток отступления</b> не действует: этот бой — часть сцены, из неё нельзя сбежать.`, '#9932cc');
                return;
            }
            pInv.consumables[itemId]--;
            bs.potionUsedThisTurn = true;
            bs.active = false;
            bs.ended = true;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            if (typeof window.logBattle === 'function') window.logBattle(`<b>Свиток отступления</b> рассыпается в тумане... Ты бесследно покидаешь бой.`, '#9932cc');
            if (typeof window.saveGame === 'function') window.saveGame();
            if (typeof window.renderInventory === 'function') window.renderInventory();
            setTimeout(function () {
                if (typeof window.endBattleView === 'function') window.endBattleView();
            }, 800);
            return;
        }
        default:
            return;
    }

    pInv.consumables[itemId]--;
    bs.potionUsedThisTurn = true;
    bs.spellCooldown = Date.now() + 1000;

    if (typeof window.logBattle === 'function') window.logBattle(effectText, '#00ff00');
    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
    if (typeof window.renderBattleSpells === 'function') window.renderBattleSpells();
    if (typeof window.renderInventory === 'function') window.renderInventory();
};

// Малое зелье здоровья — совместимый алиас для старых вызовов боевых рун.
window.useHealingPotion = function() { window.useConsumable('potion_small_heal'); };

