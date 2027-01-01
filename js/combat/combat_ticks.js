// Периодические эффекты одного хода врага (DoT, баффы, декременты).
// Вынесено из attackFunc (combat_core.js), чтобы тикали и на ходах со спецударами,
// которые раньше выходили через ранний return. Возвращает true, если бой завершён.
window.tickTurnEffects = function () {
    try {
        if (window.battleState.playerBurnTurns > 0 && window.battleState.playerHp > 0) {
            window.battleState.playerBurnTurns--;
            let burnDmg = 30 + Math.floor(window.battleState.playerMaxHp * 0.02);
            window.battleState.playerHp -= burnDmg;
            if (typeof window.logBattle === 'function') window.logBattle(`Ожог наносит <b style="color:#ff0000;">${burnDmg}</b> урона!`, '#ff6600');
            if (window.battleState.playerHp <= 0) {
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI(); 
                if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd(); 
                return true;
            }
        }

        // === Тики заклинаний инквизиции (глава 3) ===
        if (window.battleState.playerRegenTurns > 0 && window.battleState.playerHp > 0) {
            window.battleState.playerRegenTurns--;
            let regenAmt = Math.floor(window.battleState.playerMaxHp * 0.08 * ((window.playerEquipped && window.playerEquipped.body === 'chapel_kirtle') ? 1.1 : 1));
            window.battleState.playerHp = Math.min(window.battleState.playerMaxHp, window.battleState.playerHp + regenAmt);
            if (typeof window.logBattle === 'function') window.logBattle(`Литания света восстанавливает <b style="color:#00ff88;">${regenAmt}</b> ХП (осталось ходов: ${window.battleState.playerRegenTurns}).`, '#00ff88');
        }
        if (window.battleState.enemyMarkTurns > 0) window.battleState.enemyMarkTurns--;
        if (window.battleState.enemySilencedTurns > 0) {
            window.battleState.enemySilencedTurns--;
            if (window.battleState.enemySilencedTurns === 0 && typeof window.logBattle === 'function') window.logBattle(`Печать молчания рассеялась — враг снова может творить особое.`, '#d4af37');
        }
        if (window.battleState.playerLitanyTurns > 0) window.battleState.playerLitanyTurns--;
        if (window.battleState.playerGroveTurns > 0) {
            window.battleState.playerGroveTurns--;
            if (window.battleState.playerGroveTurns === 0) {
                window.battleState.playerMaxHp = Math.max(1, window.battleState.playerMaxHp - (window.battleState.playerGroveBonus || 0));
                window.battleState.playerHp = Math.min(window.battleState.playerHp, window.battleState.playerMaxHp);
                if (typeof window.logBattle === 'function') window.logBattle(`Благословение чащи спадает.`, '#a6a6a6');
            }
        }
        // === Зелье увечий (алхимия): яд тикает по врагу в конце его хода ===
        if (window.battleState.enemyPoisonTurns > 0 && window.battleState.enemyHp > 0) {
            window.battleState.enemyPoisonTurns--;
            let poisonDmg = Number(window.battleState.enemyPoisonDmg) || 0;
            window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - poisonDmg);
            if (typeof window.logBattle === 'function') window.logBattle(`Яд увечий разъедает врага: <b style="color:#aa00aa;">−${poisonDmg}</b> ХП (осталось ходов: ${window.battleState.enemyPoisonTurns}).`, '#aa00aa');
            if (window.battleState.enemyHp <= 0 && typeof window.checkBattleEnd === 'function') { window.updateBattleUI(); window.checkBattleEnd(); return true; }
        }
        // === «Посох Третьего Порядка»: сжигание (Испепеление/святой свет Изгнания) ===
        if ((window.battleState.enemyBurnTurns || 0) > 0 && window.battleState.enemyHp > 0) {
            window.battleState.enemyBurnTurns--;
            let burnTick = Number(window.battleState.enemyBurnDmg) || 0;
            window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - burnTick);
            if (typeof window.logBattle === 'function') window.logBattle(`Сжигание пожирает врага: <b style="color:#ff4400;">−${burnTick}</b> ХП (осталось ходов: ${window.battleState.enemyBurnTurns}).`, '#ff4400');
            if (window.battleState.enemyHp <= 0 && typeof window.checkBattleEnd === 'function') { window.updateBattleUI(); window.checkBattleEnd(); return true; }
        }

        // === SPECIALS: тики и декременты особых заклинаний инквизиции ===
        // Лесной собор: DoT-тик + лозы пьют ману (−15% текущей).
        if ((window.battleState.cathedralTurns || 0) > 0) {
            if (window.battleState.enemyHp > 0) {
                let cathTick = Number(window.battleState.cathedralTickDmg) || 0;
                window.battleState.enemyHp = Math.max(0, window.battleState.enemyHp - cathTick);
                if (typeof window.logBattle === 'function') window.logBattle(`Корни собора впиваются в врага: <b style="color:#88cc88;">−${cathTick}</b> ХП (осталось ходов: ${window.battleState.cathedralTurns - 1}).`, '#88cc88');
                if (window.battleState.enemyHp <= 0 && typeof window.checkBattleEnd === 'function') { window.updateBattleUI(); window.checkBattleEnd(); return true; }
            }
            // Побочка: −15% текущей маны в конце хода.
            let cathManaDrain = Math.floor((Number(window.battleState.mana) || 0) * 0.15);
            if (cathManaDrain > 0) {
                window.battleState.mana -= cathManaDrain;
                if (typeof window.logBattle === 'function') window.logBattle(`Лозы собора пьют ваши силы: −${cathManaDrain}% маны.`, '#88cc88');
            }
            window.battleState.cathedralTurns--;
            if (window.battleState.cathedralTurns === 0 && typeof window.logBattle === 'function') window.logBattle(`Лесной собор рассеивается.`, '#a6a6a6');
        }
        // Анафема: при спаде броня вдвое на 2 хода (обрабатывается в армор-кальке).
        if ((window.battleState.anathemaTurns || 0) > 0) {
            window.battleState.anathemaTurns--;
            if (window.battleState.anathemaTurns === 0) {
                window.battleState.playerArmorHalfTurns = 2;
                if (typeof window.logBattle === 'function') window.logBattle(`Анафема спала — свет выжигает щит: броня вдвое на 2 хода.`, '#d4af37');
            }
        }
        // Декременты счетчиков побочек (иммунитет, баны, армор-халф).
        if ((window.battleState.playerImmuneTurns || 0) > 0) {
            window.battleState.playerImmuneTurns--;
            if (window.battleState.playerImmuneTurns === 0 && typeof window.logBattle === 'function') window.logBattle(`Иммунитет Чуда Гвендины рассеялся.`, '#ffd28a');
        }
        if ((window.battleState.miracleHealBanTurns || 0) > 0) {
            window.battleState.miracleHealBanTurns--;
            if (window.battleState.miracleHealBanTurns === 0 && typeof window.logBattle === 'function') window.logBattle(`Запрет лечения снят — свет снова милосерден.`, '#ffd28a');
        }
        if ((window.battleState.gazeSpellBanTurns || 0) > 0) {
            window.battleState.gazeSpellBanTurns--;
            if (window.battleState.gazeSpellBanTurns === 0 && typeof window.logBattle === 'function') window.logBattle(`Запрет заклинаний снят — богиня отвела взгляд.`, '#e0a0ff');
        }
        if ((window.battleState.playerArmorHalfTurns || 0) > 0) {
            window.battleState.playerArmorHalfTurns--;
            if (window.battleState.playerArmorHalfTurns === 0 && typeof window.logBattle === 'function') window.logBattle(`Броня восстановилась после анафемы.`, '#a6a6a6');
        }
        return false;
    } catch (e) {
        console.error('tickTurnEffects:', e);
        return false;
    }
};
