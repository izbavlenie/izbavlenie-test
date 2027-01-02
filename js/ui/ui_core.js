/** ui_core.js — ядро UI: профиль, вкладки, статы, алерты, аватары, промпты. Выделены ui_dev.js, ui_cards.js, ui_compat.js (04.10). */
// ==========================================
// ОСНОВНОЙ ИНТЕРФЕЙС (js/ui/ui_core.js)
// Навигация, характеристики, модалки и Dev-панель
// ==========================================

// === АУДИТ 28.11: кнопки диалога — ОДНОРАЗОВЫЕ (анти-даблклик). ===
// Быстрый двойной клик по «...»/выбору раньше выполнял обработчик ДВАЖДЫ:
// карма выбора +2, двойной старт катсцен (сброс слайдов), повторный
// «В бой» (рестарт боя). Гвард на #dlg-options в фазе capture гасит кнопку
// ДО второго клика: первый клик проходит (disabled не отменяет уже идущий
// event), все последующие — нет. Покрывает все 300+ кнопок .dialogue-btn
// всех сюжетных файлов одним местом.
(function () {
    function armDialogueOnceGuard() {
        const opts = document.getElementById('dlg-options');
        if (!opts || opts.__onceGuard) return;
        opts.__onceGuard = true;
        opts.addEventListener('click', function (e) {
            const b = e.target.closest('.dialogue-btn');
            if (!b || b.disabled) return;
            b.disabled = true;
            b.style.pointerEvents = 'none';
            b.style.opacity = '0.45';
        }, true);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', armDialogueOnceGuard);
    } else {
        armDialogueOnceGuard();
    }
})();

window.getCurrentAvatarFile = function() {
    if (typeof playerAvatars === 'undefined') return 'icons/av_mage.png';
    let pAv = typeof window.playerAvatar !== 'undefined' ? window.playerAvatar : (typeof playerAvatar !== 'undefined' ? playerAvatar : 'av_rumis');
    let av = playerAvatars.find(a => a.id === pAv);
    return av ? av.file : 'icons/av_mage.png';
};

window.applyClassStats = function() {
    let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : "Защитник");
    if (!sClass || (typeof ClassDictionary !== 'undefined' && !ClassDictionary[sClass])) {
        sClass = "Защитник"; 
    }
    
    let cData = typeof ClassDictionary !== 'undefined' ? ClassDictionary[sClass] : { baseStats: { hp: 500, shield: 1 } };
    let pLvl = typeof window.playerLevel !== 'undefined' ? window.playerLevel : (typeof playerLevel !== 'undefined' ? playerLevel : 1);
    let levelBonus = (pLvl - 1) * 50;
    
    let cEliteIdx = typeof window.currentEliteBossIndex !== 'undefined' ? window.currentEliteBossIndex : (typeof currentEliteBossIndex !== 'undefined' ? currentEliteBossIndex : 0);
    let necroBonus = (cEliteIdx > 5) ? 250 : 0;
    
    if (typeof baseStats !== 'undefined') {
        baseStats.hp = (cData.baseStats.hp || 500) + levelBonus + necroBonus;
        baseStats.shield = cData.baseStats.shield || 0;
    }
    
    let avIcon = document.getElementById('char-avatar-icon');
    if(avIcon) {
        avIcon.innerHTML = `<img src="${window.getCurrentAvatarFile()}" class="icon-no-frame" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    }
    let btIcon = document.getElementById('battle-player-icon');
    if(btIcon) {
        btIcon.innerHTML = `<img src="${window.getCurrentAvatarFile()}" class="icon-no-frame" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    }
    
    let shieldCont = document.getElementById('shield-skill-container');
    if(shieldCont) {
        if (sClass === 'Защитник') { shieldCont.style.display = "block"; } 
        else { shieldCont.style.display = "none"; }
    }
};

window.showChangeClassMenu = function() {
    window.isChangingClass = true;
    let hub = document.getElementById('game-hub');
    if (hub) hub.style.opacity = '0';
    setTimeout(() => {
        if (hub) hub.style.display = 'none';
        let cTitle = document.getElementById('class-screen-title'); if(cTitle) cTitle.innerText = "Сменить путь";
        let cScr = document.getElementById('class-screen');
        if (cScr) {
            cScr.style.display = 'flex';
            setTimeout(() => { cScr.style.opacity = '1'; }, 50);
        }
    }, 500);
};

// --- Онбординг вкладок: короткая подсказка при первом открытии ---
const TAB_HINTS = {
    inventory: '<b>ИНВЕНТАРЬ</b><br><small>Снаряжение, зелья и материалы. Клик по предмету — надеть или использовать.</small>',
    magic: '<b>МАГИЯ</b><br><small>Заклинания и книги. Книга магии повышает уровень заклинания.</small>',
    domain: '<b>ДОМЕН</b><br><small>Стройка деревни. Сбор ресурсов и службы тратят время Ирисмунда.</small>',
    quests: '<b>ЖУРНАЛ</b><br><small>Сюжетные задачи и дейлики. Награду дейлика нужно забрать вручную.</small>',
    shop: '<b>МАГАЗИН</b><br><small>Товары обновляются. Редкие вещи лимитированы.</small>',
    atlas: '<b>АТЛАС</b><br><small>Открытые места и лица истории.</small>',
    talents: '<b>ТАЛАНТЫ</b><br><small>Активный талант меняется бесплатно.</small>'
};

window.maybeShowTabHint = function(tabName) {
    if (!TAB_HINTS[tabName]) return;
    if (!window.tabHintsSeen || typeof window.tabHintsSeen !== 'object') window.tabHintsSeen = {};
    if (window.tabHintsSeen[tabName]) return;
    window.tabHintsSeen[tabName] = true;
    if (typeof tabHintsSeen !== 'undefined' && tabHintsSeen) tabHintsSeen[tabName] = true;
    if (typeof saveGame === 'function') saveGame();
    if (typeof showLootAlert === 'function') showLootAlert(TAB_HINTS[tabName]);
};

window.switchTab = function(tabName, navElement) {
    if (window.SoundManager) window.SoundManager.playUI('tab');
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    if(navElement) navElement.classList.add('active');
    window.openSubTab('tab-' + tabName);
    if (typeof window.maybeShowTabHint === 'function') window.maybeShowTabHint(tabName);
};

window.openSubTab = function(tabId) {
    // Уход из атласа фиксирует показанные записи как прочитанные (бейджи NEW).
    let prevTab = document.querySelector('.tab-content.active');
    if (prevTab && prevTab.id === 'tab-atlas' && tabId !== 'tab-atlas' && typeof window.markAtlasSeen === 'function') {
        window.markAtlasSeen();
    }
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    
    if (tabId === 'tab-arena' && typeof window.renderArenaTab === 'function') window.renderArenaTab();
    if (tabId === 'tab-roads' && typeof window.renderRoadsTab === 'function') window.renderRoadsTab();

    let tEl = document.getElementById(tabId);
    // Инлайн display:none (санитария боя/катсцены) перебивает класс .active — снимаем его.
    if (tEl) tEl.style.display = '';
    if (tEl) tEl.classList.add('active');
    let sEl = document.querySelector('.scrollable-content'); if(sEl) sEl.scrollTop = 0;
    
    if (tabId === 'tab-inventory' && typeof window.renderInventory === "function") window.renderInventory();
    if (tabId === 'tab-magic' && typeof window.renderMagic === "function") window.renderMagic();
    if (tabId === 'tab-main' && typeof window.updateMainCards === 'function') window.updateMainCards(); 
    if (tabId === 'tab-quests' && typeof window.renderQuests === 'function') window.renderQuests();
    if (tabId === 'tab-bank' && typeof window.updateBankUI === 'function') window.updateBankUI();

    if (tabId === 'tab-domain') {
        let bDefeated = typeof window.banditDefeated !== 'undefined' ? window.banditDefeated : (typeof banditDefeated !== 'undefined' ? banditDefeated : false);
        let tIntro = typeof window.townHallIntroDone !== 'undefined' ? window.townHallIntroDone : (typeof townHallIntroDone !== 'undefined' ? townHallIntroDone : false);
        // Аудит 23.11: деревня открывается только после визита и разговора со старостой,
        // а не сразу после победы над бандитом.
        if (bDefeated && tIntro) {
            let dl = document.getElementById('domain-locked'); if(dl) dl.style.display = 'none';
            let du = document.getElementById('domain-unlocked'); if(du) du.style.display = 'block';
            if (typeof window.renderDomain === 'function') window.renderDomain(); 
        } else {
            let dl = document.getElementById('domain-locked'); if(dl) dl.style.display = 'block';
            let du = document.getElementById('domain-unlocked'); if(du) du.style.display = 'none';
        }
    }

    // Вводный эпизод «Сон»: вкладка «Персонаж» показывает урезанную версию.
    if (tabId === 'tab-character' && typeof window.updateIntroCharacterTab === 'function') window.updateIntroCharacterTab();
    if (tabId === 'tab-character' && typeof MainMenu !== 'undefined' && typeof MainMenu.updateChaptersBadge === 'function') MainMenu.updateChaptersBadge();
};

window.openEquipment = function() {
    window.openSubTab('tab-inventory');
    if (typeof window.renderInventory === 'function') window.renderInventory();

    const equippedList = document.getElementById('inv-equipped-list');
    if (equippedList) equippedList.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.startEliteEncounter = function(bossIndex) {
    const bosses = typeof window.eliteUndead !== 'undefined' ? window.eliteUndead : (typeof eliteUndead !== 'undefined' ? eliteUndead : []);
    const boss = bosses[bossIndex];
    if (boss && boss.id === 'boss_necromancer' && !window.necromancerIntroDone) {
        if (typeof window.startPreNecromancerDialogue === 'function') {
            window.startPreNecromancerDialogue();
            return;
        }
    }
    if (typeof window.startBattle === 'function') window.startBattle('elite');
};

window.formatCompactNumber = function(number) {
    if (number >= 1000000) return (number / 1000000).toFixed(2).replace(/\.00$/, '') + 'm';
    if (number >= 1000) return (number / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return number.toString();
};

window.updateResourceUI = function() {
    let safeGold = (typeof window.playerGold !== 'undefined' && !isNaN(window.playerGold)) ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0);
    let safeDiamonds = (typeof window.playerDiamonds !== 'undefined' && !isNaN(window.playerDiamonds)) ? window.playerDiamonds : (typeof playerDiamonds !== 'undefined' ? playerDiamonds : 0);
    
    let uiG = document.getElementById('ui-gold');
    if(uiG) {
        let spanG = uiG.querySelector('span');
        if (spanG) spanG.innerText = window.formatCompactNumber(safeGold);
    }
    let uiD = document.getElementById('ui-crystal');
    if(uiD) {
        let spanD = uiD.querySelector('span');
        if (spanD) spanD.innerText = window.formatCompactNumber(safeDiamonds);
    }
};

window.getSetPiecesCount = function(className) {
    let pEq = typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : (typeof playerEquipped !== 'undefined' ? playerEquipped : null);
    if (!pEq) return 0;
    
    let count = 0;
    let prefix = "";
    if (className === "Защитник") prefix = "weak_def";
    else if (className === "Аннигилятор") prefix = "weak_anni";
    else if (className === "Друид") prefix = "weak_druid";
    else if (className === "Целитель") prefix = "weak_heal";
    else if (className === "Искуситель") prefix = "weak_temp";

    if (pEq.head && pEq.head.includes(prefix)) count++;
    if (pEq.body && pEq.body.includes(prefix)) count++;
    if (pEq.weapon && pEq.weapon.includes(prefix)) count++;
    if (pEq.feet && pEq.feet.includes(prefix)) count++;
    return count;
};

window.isFullSetEquipped = function(className) {
    return window.getSetPiecesCount(className) === 4;
};

window.getEquipStats = function(itemId) {
    let db = typeof window.itemsDB !== 'undefined' ? window.itemsDB : (typeof itemsDB !== 'undefined' ? itemsDB : null);
    let item = db ? db[itemId] : null;
    if (!item) return { bonusDmg: 0, bonusArmor: 0, bonusHp: 0, level: 1 };
    
    let eLvlObj = typeof window.equipLevels !== 'undefined' ? window.equipLevels : (typeof equipLevels !== 'undefined' ? equipLevels : null);
    let lvl = (eLvlObj && eLvlObj[itemId]) ? eLvlObj[itemId] : 1;
    let d = item.bonusDmg || 0;
    let a = item.bonusArmor || 0;
    let h = item.bonusHp || 0;
    
    if (itemId === 'amulet_elder_cross') {
        let pLvl = typeof window.playerLevel !== 'undefined' ? window.playerLevel : (typeof playerLevel !== 'undefined' ? playerLevel : 1);
        h += 250 + (pLvl - 1) * 50; 
        lvl = pLvl; 
    } else if (lvl > 1) {
        if (itemId === 'ring_ember') {
            d += (lvl - 1) * 2; 
            if (d > 26) d = 26; 
        } else if (itemId === 'eye_truth') {
            d += (lvl - 1) * 2;
            a += (lvl - 1) * 1;
        } else if (itemId === 'rusty_chest') {
            a += (lvl - 1) * 1;
            h += (lvl - 1) * 50;
        } else if (itemId === 'amulet_absorb') {
            d += (lvl - 1) * 1;
        } else if (itemId.includes('weak_')) {
            d += (lvl - 1) * 1;
            a += Math.floor((lvl - 1) * 0.5);
        }
    }
    return { bonusDmg: d, bonusArmor: a, bonusHp: h, level: lvl };
};

window.getTotalArmor = function() {
    let equipShield = 0; let equipHp = 0; let equipDmg = 0;
    let pEq = typeof window.playerEquipped !== 'undefined' ? window.playerEquipped : (typeof playerEquipped !== 'undefined' ? playerEquipped : null);
    let db = typeof window.itemsDB !== 'undefined' ? window.itemsDB : (typeof itemsDB !== 'undefined' ? itemsDB : null);
    let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : "Защитник");
    
    if (db && pEq) {
        let slots = ['head', 'body', 'weapon', 'feet', 'amulet', 'ring'];
        slots.forEach(slot => {
            let itemId = pEq[slot];
            if (itemId && db[itemId]) {
                let s = window.getEquipStats(itemId);
                equipShield += s.bonusArmor || 0;
                equipDmg += s.bonusDmg || 0;
                equipHp += s.bonusHp || 0;
            }
        });
    }
    
    if (window.isFullSetEquipped(sClass)) { equipShield += 8; }
    
    let bStats = typeof window.baseStats !== 'undefined' ? window.baseStats : (typeof baseStats !== 'undefined' ? baseStats : null);
    let baseAndEquip = (bStats && bStats.shield ? bStats.shield : 0) + equipShield;
    
    let sProg = typeof window.shieldProgress !== 'undefined' ? window.shieldProgress : (typeof shieldProgress !== 'undefined' ? shieldProgress : 0);
    let skillBonusValue = Math.floor(baseAndEquip * (sProg / 100));
    if (sProg > 0 && skillBonusValue === 0) skillBonusValue = 1; 
    
    return { total: baseAndEquip + skillBonusValue, equip: equipShield, bonus: skillBonusValue, extraHp: equipHp, extraDmg: equipDmg };
};

window.updateStatsUI = function() {
    let armor = window.getTotalArmor();
    let bStats = typeof window.baseStats !== 'undefined' ? window.baseStats : (typeof baseStats !== 'undefined' ? baseStats : null);
    let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : "Защитник");
    
    let safeBaseHp = (bStats && bStats.hp) ? bStats.hp : 500;
    let finalHp = safeBaseHp + (armor.extraHp || 0);
    
    let hpTop = document.getElementById('stat-hp-top');
    if(hpTop) hpTop.innerHTML = `<img src="icons/health.png" class="ui-icon" alt="Здоровье"> ${finalHp}`;
    
    let fireTop = document.getElementById('stat-fire-top'); if(fireTop) fireTop.style.display = 'none';
    let waterTop = document.getElementById('stat-water-top'); if(waterTop) waterTop.style.display = 'none';
    let airTop = document.getElementById('stat-air-top'); if(airTop) airTop.style.display = 'none';
    
    let shieldTop = document.getElementById('stat-shield-top');
    if(shieldTop) shieldTop.innerHTML = `<img src="icons/armor.png" class="ui-icon" alt="Броня"> ${armor.total}`;
    
    let sVal = document.getElementById('char-stat-shield');
    if(sVal) {
        let setBonusText = window.isFullSetEquipped(sClass) ? ` | <span style="color:#d4af37;">Бонус сета: +8</span>` : ``;
        sVal.innerHTML = `Щит: <span class="char-stat-val">${armor.total}</span> <span style="color:#aaa; font-size: 0.8rem;">(Экипировка: ${armor.equip}${setBonusText} | Бафф: +${armor.bonus})</span>`;
        
        let paramsEl = document.getElementById('player-parameters-container');
        if (!paramsEl) {
            paramsEl = document.createElement('div');
            paramsEl.id = 'player-parameters-container';
            paramsEl.style.marginTop = '15px';
            paramsEl.style.paddingTop = '10px';
            paramsEl.style.borderTop = '1px dashed #5a6e9c';
            if (sVal.parentNode) sVal.parentNode.insertBefore(paramsEl, sVal.nextSibling);
        }
        
        let pPiercing = typeof window.playerPiercing !== 'undefined' ? window.playerPiercing : (typeof playerPiercing !== 'undefined' ? playerPiercing : 0);
        
        paramsEl.innerHTML = `
            <div style="font-size: 1.1rem; color: #d4af37; margin-bottom: 8px; text-align: center; font-weight: bold;">Параметры</div>
            <div style="background: rgba(0,0,0,0.4); padding: 10px; border-radius: 6px; font-size: 0.95rem; line-height: 1.6;">
                <div><img src="icons/health.png" class="ui-icon" style="width: 1.2em; height: 1.2em; vertical-align: middle;"> Макс. здоровье: <b style="color:#7ed694;">${finalHp}</b></div>
                <div><img src="icons/armor.png" class="ui-icon" style="width: 1.2em; height: 1.2em; vertical-align: middle;"> Текущая броня: <b style="color:#aaa;">${armor.total}</b></div>
                <div><img src="icons/piercing.png" class="ui-icon" style="width: 1.2em; height: 1.2em; vertical-align: middle;"> Пронзание: <b style="color:#e8c56a;">${pPiercing}%</b></div>
            </div>
        `;

        let magBox = document.getElementById('char-magic-potentials');
        if (!magBox) {
            magBox = document.createElement('div');
            magBox.id = 'char-magic-potentials';
            magBox.style.cssText = 'margin-top: 15px; border-top: 1px dashed #5a6e9c; padding-top: 10px;';
            if (paramsEl.parentNode) paramsEl.parentNode.insertBefore(magBox, paramsEl.nextSibling);
        }

        let sLevels = typeof window.spellLevels !== 'undefined' ? window.spellLevels : {};
        let poolLvl = sLevels['mana_pool'] || 1;
        let resLvl = sLevels['magic_resist'] || 1;

        let poolBonus = (poolLvl - 1) * 25;
        let resBonus = Math.min(60, (resLvl - 1) * 3);

        magBox.innerHTML = `
            <div style="font-size: 1.1rem; color: #d4af37; margin-bottom: 8px; text-align: center; font-weight: bold;">Магический потенциал</div>
            <div style="background: rgba(0,0,0,0.4); padding: 10px; border-radius: 6px; font-size: 0.95rem; line-height: 1.6;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span>Плотность маны:</span>
                    <span class="char-stat-val" style="color:#8fc7e8;">+${poolBonus}% <small style="color:#88a3d6; font-size:0.8rem;">(Ур. ${poolLvl})</small></span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                    <span>Сопротивление магии:</span>
                    <span class="char-stat-val" style="color:#7ed6b8;">-${resBonus}% <small style="color:#88a3d6; font-size:0.8rem;">(Ур. ${resLvl})</small></span>
                </div>
            </div>
        `;

        let oldMorality = document.getElementById('morality-stats-container');
        if (oldMorality) oldMorality.remove();

        let moralityBox = document.getElementById('char-morality-box');
        if (!moralityBox) {
            moralityBox = document.createElement('div');
            moralityBox.id = 'char-morality-box';
            if (magBox.parentNode) magBox.parentNode.insertBefore(moralityBox, magBox.nextSibling);
        }
        
        let right = typeof window.playerRighteousness !== 'undefined' ? window.playerRighteousness : (typeof playerRighteousness !== 'undefined' ? playerRighteousness : 0);
        let apost = typeof window.playerApostasy !== 'undefined' ? window.playerApostasy : (typeof playerApostasy !== 'undefined' ? playerApostasy : 0);

        moralityBox.innerHTML = `
            <div style="font-size: 0.9rem; color: #fff; margin-top: 15px; margin-bottom: 5px;">Мировоззрение:</div>
            <div style="display: flex; justify-content: space-between; font-size: 0.95rem; background: rgba(0,0,0,0.4); padding: 8px; border-radius: 6px;">
                <span style="color: #00ffcc;" title="Праведность"><img src="icons/icon_righteousness.png" class="ui-icon" onerror="this.style.display='none'"> Праведность: <b>${right}</b></span>
                <span style="color: #ff4d4d;" title="Отступничество"><img src="icons/icon_apostasy.png" class="ui-icon" onerror="this.style.display='none'"> Отступничество: <b>${apost}</b></span>
            </div>
        `;
    }
    
    let sText = document.getElementById('shield-skill-text');
    if(sText) {
        let sProg = typeof window.shieldProgress !== 'undefined' ? window.shieldProgress : (typeof shieldProgress !== 'undefined' ? shieldProgress : 0);
        sText.innerHTML = `Усиление защиты: <b style="color:#00ffcc;">+${sProg.toFixed(2)}%</b>`;
    }
    
    let totalItems = 0;
    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    if (pInv) {
        let eLen = Array.isArray(pInv.equip) ? pInv.equip.length : 0;
        let cLen = pInv.consumables ? Object.keys(pInv.consumables).length : 0;
        totalItems = eLen + cLen;
    }
    let invBadge = document.getElementById('inv-count-badge');
    if(invBadge) invBadge.innerText = `(${totalItems})`;
    
    let safeBank = (typeof window.playerBankDiamonds !== 'undefined' && !isNaN(window.playerBankDiamonds)) ? window.playerBankDiamonds : (typeof playerBankDiamonds !== 'undefined' ? playerBankDiamonds : 0);
    let badgeBank = document.getElementById('bank-count-badge');
    if (badgeBank) badgeBank.innerHTML = `<img src="icons/diamond.png" class="ui-icon"> ${window.formatCompactNumber(safeBank)}`;

    let pLvl = typeof window.playerLevel !== 'undefined' ? window.playerLevel : (typeof playerLevel !== 'undefined' ? playerLevel : 1);
    let lvlVal = document.getElementById('char-lvl-val');
    if(lvlVal) lvlVal.innerText = pLvl;
    
    if (typeof window.getXpForNextLevel === "function" || typeof getXpForNextLevel === 'function') {
        let nextXp = typeof window.getXpForNextLevel === "function" ? window.getXpForNextLevel() : getXpForNextLevel();
        let pXp = typeof window.playerXp !== 'undefined' ? window.playerXp : (typeof playerXp !== 'undefined' ? playerXp : 0);
        let MathXp = Math.floor(pXp);
        let pct = Math.min(100, Math.floor((MathXp / nextXp) * 100));
        
        let xpVal = document.getElementById('char-xp-val');
        if(xpVal) xpVal.innerText = `${MathXp} / ${nextXp}`;
        let xpPct = document.getElementById('char-xp-pct');
        if(xpPct) xpPct.innerText = pct;
        let xpBar = document.getElementById('char-xp-bar');
        if(xpBar) xpBar.style.width = pct + '%';
    }
};

window.showLootAlert = function(text, callback = null, extraBtns = '') {
    let altTxt = document.getElementById('loot-alert-text');
    if(!altTxt) return;
    altTxt.innerHTML = text; 
    window.alertCallback = callback;
    
    let alertBox = document.getElementById('loot-alert'); 
    let btnsContainer = document.getElementById('loot-alert-btns');
    if(!btnsContainer) {
        const oldBtn = alertBox.querySelector('button'); 
        btnsContainer = document.createElement('div');
        btnsContainer.id = 'loot-alert-btns'; 
        btnsContainer.style.display = 'flex'; 
        btnsContainer.style.justifyContent = 'center';
        btnsContainer.style.gap = '10px'; 
        btnsContainer.style.flexWrap = 'wrap'; 
        alertBox.insertBefore(btnsContainer, oldBtn);
        if(oldBtn) { oldBtn.remove(); }
    }
    
    let defaultBtnText = extraBtns ? "Отступить" : "Отлично";
    if (window.GameLang && typeof window.GameLang.phrase === 'function') defaultBtnText = window.GameLang.phrase(defaultBtnText);
    btnsContainer.innerHTML = extraBtns + `<button onclick="closeLootAlert()">${defaultBtnText}</button>`;
    
    alertBox.style.display = 'flex';
    // === АЛЕРТ НАД ДИАЛОГОМ (баг «осколок не комментируется»):
    // #dialogue-screen (без .crystal-call) имеет z-index 100000 в
    // theme-overrides.css, поэтому showLootAlert во время be-сцены
    // оказывался ПОД оверлеем диалога и игрок его не видел (затирался
    // следующим showLootAlert). Поднимаем алерт выше диалога. ===
    try {
        const dlgScr = document.getElementById('dialogue-screen');
        const dlgOpen = dlgScr && dlgScr.style.display === 'flex' && !dlgScr.classList.contains('crystal-call');
        alertBox.style.zIndex = dlgOpen ? '100001' : '';
    } catch (eZ) { console.error('showLootAlert z-index:', eZ); }
    setTimeout(() => { alertBox.style.opacity = '1'; }, 50);

    // === АВТОПОДЪЁМ К ЗАМЕТКЕ (канон 02.10): заметка позиционируется в
    // контенте (не во вьюпорте), поэтому при прокрученном списке карточек
    // она оставалась за кадром. Поднимаем ВСЕ прокручиваемые родители
    // наверх — заметка всегда перед глазами. ===
    try {
        let scEl = alertBox.parentElement;
        while (scEl && scEl !== document.body) {
            if (scEl.scrollHeight > scEl.clientHeight + 10) {
                scEl.scrollTo({ top: 0, behavior: 'smooth' });
            }
            scEl = scEl.parentElement;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (eScroll) { console.error('showLootAlert scroll:', eScroll); }
};

window.closeLootAlert = function() {
    let alertBox = document.getElementById('loot-alert'); 
    if(!alertBox) return;
    alertBox.style.opacity = '0';
    alertBox.style.zIndex = '';
    setTimeout(() => { 
        alertBox.style.display = 'none'; 
        if (typeof window.alertCallback === 'function') { 
            let cb = window.alertCallback; 
            window.alertCallback = null; 
            cb(); 
        } 
    }, 300);
};

window.openAvatarSelector = function() {
    let selector = document.getElementById('avatar-selector-modal');
    if (!selector) {
        selector = document.createElement('div');
        selector.id = 'avatar-selector-modal';
        selector.style.cssText = 'position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:rgba(10, 14, 28, 0.95); border: 2px solid #00b3ff; border-radius:8px; padding:20px; z-index:2000; width: 90%; max-width: 400px; box-shadow: 0 0 20px #00b3ff;';
        
        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; color:#00b3ff; font-weight:bold; font-size:1.1rem; margin-bottom:15px;">
                <span>Выберите личный аватар</span>
                <span style="cursor:pointer; color:#ff4d4d; font-size:1.4rem;" onclick="window.closeAvatarSelector()">×</span>
            </div>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px;" id="avatar-grid-content">
            </div>
        `;
        selector.innerHTML = html;
        document.body.appendChild(selector);
    }
    
    let grid = document.getElementById('avatar-grid-content');
    let gridHtml = '';
    if (typeof playerAvatars !== 'undefined') {
        let pAv = typeof window.playerAvatar !== 'undefined' ? window.playerAvatar : (typeof playerAvatar !== 'undefined' ? playerAvatar : null);
        playerAvatars.forEach(av => {
            let isSelected = (pAv === av.id);
            gridHtml += `
                <div class="avatar-select-option" onclick="window.selectAvatar('${av.id}')" style="background:#050814; border: 2px solid ${isSelected ? '#ffd700' : '#29385c'}; border-radius:8px; padding:8px; text-align:center; cursor:pointer; transition:all 0.2s;">
                    <img src="${av.file}" class="icon-no-frame" style="width:100%; height:auto; display:block; margin: 0 auto; filter: ${isSelected ? 'none' : 'grayscale(100%)'}; border-radius:4px;">
                    <div style="color:${isSelected ? '#ffd700' : '#aaa'}; font-size:0.8rem; margin-top:5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${av.name}</div>
                </div>`;
        });
    }
    grid.innerHTML = gridHtml;
    selector.style.display = 'block';
};

window.closeAvatarSelector = function() {
    let selector = document.getElementById('avatar-selector-modal');
    if(selector) selector.style.display = 'none';
};

window.selectAvatar = function(id) {
    if (typeof window.playerAvatar !== 'undefined') window.playerAvatar = id;
    if (typeof playerAvatar !== 'undefined') playerAvatar = id;
    
    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.applyClassStats === 'function') window.applyClassStats();
    window.closeAvatarSelector();
    
    if (typeof window.showLootAlert === 'function') {
        window.showLootAlert('<b>Аватар обновлён!</b><br><br>Ваша личная печать Избавителя теперь отображается в бою и диалогах.');
    }
};

window.showCustomPrompt = function(title, defaultValue, placeholder, onConfirm) {
    let existingModal = document.getElementById('dev-prompt-modal');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.id = 'dev-prompt-modal';
    modal.style.cssText = `
        position: fixed; inset: 0; z-index: 999999;
        display: flex; justify-content: center; align-items: center;
        background: rgba(3, 4, 8, 0.88); backdrop-filter: blur(5px);
        animation: fadeIn 0.2s ease-in-out;
    `;

    modal.innerHTML = `
        <div style="
            width: 90%; max-width: 360px;
            background: linear-gradient(180deg, #151926 0%, #0a0d14 100%);
            border: 14px solid transparent;
            border-image: url('img/btn_frame.png') 28 stretch;
            background-clip: padding-box;
            box-shadow: 0 0 35px rgba(0, 229, 179, 0.35), 0 10px 30px rgba(0,0,0,0.95);
            padding: 16px 20px; text-align: center; color: #e0f7fa;
        ">
            <h3 style="font-family: 'Kelly Slab', 'Cormorant Unicase', serif; color: #d4af37; margin: 0 0 12px 0; font-size: 1.25rem; letter-spacing: 1px;">${title}</h3>
            <p style="font-size: 0.85rem; color: #88a3d6; margin: 0 0 14px 0; line-height: 1.3;">${placeholder}</p>
            
            <input type="text" id="dev-prompt-input" value="${defaultValue}" autocomplete="off" style="
                width: 100%; box-sizing: border-box;
                background: #06080e; border: 1px solid #3c4b6e;
                color: #00ffcc; font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-size: 1.3rem; font-weight: bold;
                padding: 10px; text-align: center; border-radius: 4px;
                outline: none; margin-bottom: 18px; box-shadow: inset 0 0 10px rgba(0,0,0,0.9);
            ">

            <div style="display: flex; gap: 10px; justify-content: center;">
                <button id="dev-prompt-cancel-btn" class="start-btn" style="
                    flex: 1; padding: 8px 14px; font-size: 0.95rem;
                    background: linear-gradient(180deg, #242938, #11141c); border-color: #485473; color: #aaa; cursor: pointer;
                ">Отмена</button>
                <button id="dev-prompt-ok-btn" class="start-btn glint-btn" style="
                    flex: 1; padding: 8px 14px; font-size: 0.95rem;
                    background: linear-gradient(180deg, #006644, #002b1a); border-color: #00ffcc; color: #fff; cursor: pointer;
                ">Принять</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const input = document.getElementById('dev-prompt-input');
    const okBtn = document.getElementById('dev-prompt-ok-btn');
    const cancelBtn = document.getElementById('dev-prompt-cancel-btn');

    input.focus();
    input.select();

    // Чеклист 3.11 (16.10): закрытие по «Отмена»/маске/крестику не снимало
    // document-keydown — поздний Enter вызывал ОТЛОЖЕННЫЙ onConfirm('') и
    // перетирал сцену (пустой пароль магослова, «Длань Духа» и т.п.).
    const closeModal = () => {
        modal.remove();
        document.removeEventListener('keydown', handleKeys);
    };

    const submit = () => {
        const val = input.value;
        closeModal();
        if (typeof onConfirm === 'function') onConfirm(val);
    };

    okBtn.onclick = submit;
    cancelBtn.onclick = closeModal;

    const handleKeys = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            submit();
            document.removeEventListener('keydown', handleKeys);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
            document.removeEventListener('keydown', handleKeys);
        }
    };
    document.addEventListener('keydown', handleKeys);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
};

window.startSpiritHandDialogue = function() {
    let isDev = typeof window.isDevModeUnlocked !== 'undefined' ? window.isDevModeUnlocked : (typeof isDevModeUnlocked !== 'undefined' ? isDevModeUnlocked : false);

    if (isDev) {
        window.showCustomPrompt("Длань Духа", "", "Инструменты Творца активны. Скрыть их? (Да/Нет)", (val) => {
            if (val && val.trim().toLowerCase() === 'да') {
                window.isDevModeUnlocked = false;
                if(typeof saveGame === 'function') saveGame();
                window.updateDevUI();
                if (typeof showLootAlert === 'function') showLootAlert('Вы отпустили Длань Духа. Инструменты Творца скрыты.');
            }
        });
        return;
    }

    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "rgba(0, 0, 0, 0.9)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    }

    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    options.innerHTML = '';

    let ghostIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['ghost']) ? bossDialogueIcons['ghost'] : 'icons/ghost_dialogue.jpg'; 
    if (typeof setDialoguePortrait === 'function') setDialoguePortrait(ghostIcon, '', '#b366ff');
    else if (typeof window.setDialoguePortrait === 'function') window.setDialoguePortrait(ghostIcon, '', '#b366ff');

    if(speaker) { speaker.innerText = 'Таинственный Дух'; speaker.style.color = '#b366ff'; }
    if(text) text.innerText = 'Смертный... Твоя аура слишком слаба. Тебе не дозволено касаться Длани. Уйди, пока твоя душа не обратилась в пепел.';

    let btnLeave = document.createElement('button'); 
    btnLeave.className = 'dialogue-btn'; 
    btnLeave.innerText = 'Убрать руку и уйти'; 
    btnLeave.onclick = () => {
        if (typeof closeDialogueView === 'function') closeDialogueView(false);
        else if (typeof window.closeDialogueView === 'function') window.closeDialogueView(false);
    }; 
    options.appendChild(btnLeave);

    let btnWhisper = document.createElement('button'); 
    btnWhisper.className = 'dialogue-btn'; 
    btnWhisper.style.color = '#777'; 
    btnWhisper.style.fontStyle = 'italic';
    btnWhisper.innerText = '[Прошептать тайное слово]'; 
    btnWhisper.onclick = () => {
        if (typeof closeDialogueView === 'function') closeDialogueView(false);
        else if (typeof window.closeDialogueView === 'function') window.closeDialogueView(false);
        
        setTimeout(() => {
            window.showCustomPrompt("Длань Духа", "", "Произнесите Истинное Имя...", (val) => {
                let code = val ? val.trim().toLowerCase() : "";
                // Тайное слово работает только в dev-среде (localhost / ?dev=1):
                // на публичном сайте пароль из исходников не открывает инструменты Творца.
                if (window.__isDevRuntime && (code === 'dev' || code === 'творец')) { 
                    window.isDevModeUnlocked = true;
                    if (typeof isDevModeUnlocked !== 'undefined') isDevModeUnlocked = true;
                    if(typeof saveGame === 'function') saveGame();
                    window.updateDevUI();
                    if (typeof showLootAlert === 'function') showLootAlert('<b>ПЕЧАТЬ СНЯТА</b><br><br>Дух склоняет голову перед вами.<br>Инструменты Творца разблокированы во вкладке Персонажа!');
                } else {
                    if (typeof showLootAlert === 'function') showLootAlert('<b>ГНЕВ ДУХА!</b><br><br>Вы произнесли неверное слово! Энергия Длани обжигает вас и отбрасывает прочь!');
                }
            });
        }, 600);
    };
    options.appendChild(btnWhisper);
};
