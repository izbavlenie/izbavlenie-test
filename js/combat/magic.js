// ==========================================
// КНИГА ЗАКЛИНАНИЙ И ТАЛАНТОВ (js/combat/magic.js)
// Логика отрисовки интерфейса магии и талантов
// ==========================================

window.SpellIconsDB = {
    'base': { icon: 'icons/spell_annihilation.jpg', emoji: '' },
    'shield': { icon: 'icons/spell_shield.jpg', emoji: '' },
    'constanta': { icon: 'icons/spell_shield.jpg', emoji: '' },
    'firestorm': { icon: 'icons/spell_annihilation.jpg', emoji: '' },
    'anti_undead': { icon: 'icons/spell_annihilation.jpg', emoji: '' },
    'heal': { icon: 'icons/spell_heal.jpg', emoji: '' },
    'stun_undead': { icon: 'icons/spell_heal.jpg', emoji: '' },
    'blind': { icon: 'icons/spell_temptation.png', emoji: '' },
    'mind_control': { icon: 'icons/spell_temptation.png', emoji: '' },
    'spirit': { icon: 'icons/spell_druid_summon.png', emoji: '' },
    'release': { icon: 'icons/spell_druid_summon.png', emoji: '' },
    'tut_strike': { icon: 'icons/spell_strike.png', emoji: '' },
    'tut_constanta': { icon: 'icons/spell_constanta.png', emoji: '' },
    'tut_meteor': { icon: 'icons/spell_anti_undead.png', emoji: '' },
    'dev_kill': { icon: 'icons/spell_dev_kill.png', emoji: '' },
    'mana_pool': { icon: 'icons/spell_constanta.png', emoji: '' },
    'magic_resist': { icon: 'icons/talent_fear_res.png', emoji: '' },
    'barto_spear': { icon: 'icons/spell_strike.png', emoji: '' },
    'barto_faith': { icon: 'icons/spell_heal.jpg', emoji: '' },
    'barto_touch': { icon: 'icons/spell_heal.jpg', emoji: '' },
    'inq_brand': { icon: 'icons/spell_stun_undead.png', emoji: '' },
    'inq_litany_def': { icon: 'icons/spell_shield.jpg', emoji: '' },
    'inq_litany_heal': { icon: 'icons/spell_heal.jpg', emoji: '' },
    'inq_silence': { icon: 'icons/spell_temptation.png', emoji: '' },
    'inq_grove': { icon: 'icons/spell_druid_summon.png', emoji: '' },
    'inq_phalanx': { icon: 'icons/spell_annihilation.jpg', emoji: '' },
    'inq_anathema': { icon: 'icons/spell_shield.jpg', emoji: '' },
    'inq_miracle': { icon: 'icons/spell_heal.jpg', emoji: '' },
    'inq_gaze': { icon: 'icons/spell_temptation.png', emoji: '' },
    'inq_cathedral': { icon: 'icons/spell_druid_summon.png', emoji: '' }
};

window.TalentsIcons = {
    'piercing': { id: 'piercing', name: 'Пронзание', desc: 'Игнорирует часть брони противника при атаках.', icon: 'icons/talent_piercing.png', emoji: '' },
    'fear_res': { id: 'fear_res', name: 'Стойкость разума', desc: 'Снижает накопление Страха в боях с духами.', icon: 'icons/talent_fear_res.png', emoji: '' },
    'crit': { id: 'crit', name: 'Смертоносный фокус', desc: 'Повышает вероятность и силу критического удара.', icon: 'icons/talent_crit.png', emoji: '' },
    'mana_flow': { id: 'mana_flow', name: 'Поток маны', desc: 'Ускоряет накопление маны во время боя.', icon: 'icons/talent_mana_flow.png', emoji: '' },
    'electrum_greed': { id: 'electrum_greed', name: 'Алхимия душ', desc: 'Увеличивает количество получаемого золота и осколков.', icon: 'icons/talent_electrum_greed.png', emoji: '' }
};

window.spellLevels = window.spellLevels || {
    'base': 1, 'shield': 1, 'constanta': 1, 'heal': 1, 'stun_undead': 1,
    'firestorm': 1, 'anti_undead': 1, 'blind': 1, 'mind_control': 1,
    'spirit': 1, 'release': 1, 'mana_pool': 1, 'magic_resist': 1
};

window.spellBooksRead = window.spellBooksRead || {};
window.equippedSpells = window.equippedSpells || ['base', null, null];

window.getSpellMultiplier = function(spellId) {
    let lvl = (window.spellLevels && window.spellLevels[spellId]) ? window.spellLevels[spellId] : 1;
    return 1 + (lvl - 1) * 0.10; 
};

// ==========================================
// РЕАЛИЗАЦИЯ ТАЛАНТОВ (раньше функция вызывалась из combat_calc.js,
// но нигде не была объявлена — талант "Проникание" не работал вообще)
// ==========================================
window.PENETRATION_CHANCE = 0.10;
window.PENETRATION_MULT = 1.75;

window.calculatePlayerDamageWithTalents = function(damage) {
    let dmg = Number(damage) || 0;
    let t = window.playerTalents || {};

    if (t.active === 'penetration' && t.penetration && dmg > 0) {
        if (Math.random() < window.PENETRATION_CHANCE) {
            dmg = Math.floor(dmg * window.PENETRATION_MULT);
            if (window.battleState) window.battleState.lastHitWasPenetration = true;
            if (typeof window.logBattle === 'function') {
                window.logBattle(`<b>Проникание!</b> Ваша магия пробивает защиту насквозь (${Math.round(window.PENETRATION_MULT * 100)}%)!`, '#ff4d4d');
            }
            return dmg;
        }
    }

    if (window.battleState) window.battleState.lastHitWasPenetration = false;

    // === КВЕСТ ДУРРИАНА: талант «Ложное благословение» (канон пользователя):
    // 50% — урон ×1,15, растущий на +5% за каждое срабатывание в бою;
    // 50% — «благословение заберёт твоё»: −30% ТЕКУЩИХ HP. Применяется к
    // боевым кастам через этот калькулятор (лечение/баффы не проходят через
    // damage-переменную — не затронуты). ===
    if (t.active === 'false_blessing' && t.false_blessing && dmg > 0) {
        let bsF = window.battleState;
        if (Math.random() < 0.5) {
            let stacks = (bsF && bsF.fbStacks) ? bsF.fbStacks : 0;
            let mult = 1 + 0.15 + 0.05 * stacks;
            if (bsF) bsF.fbStacks = stacks + 1;
            if (typeof window.logBattle === 'function') {
                window.logBattle(`<b>Ложное благословение!</b> Чужая сила вливается в удар (+${Math.round((mult - 1) * 100)}%)!`, '#ffcc00');
            }
            return Math.floor(dmg * mult);
        } else {
            if (bsF) {
                let tithe = Math.max(1, Math.floor(Number(bsF.playerHp) * 0.30));
                bsF.playerHp = Math.max(0, Number(bsF.playerHp) - tithe);
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`<b>Ложное благословение отвернулось!</b> Плата: −${tithe} здоровья!`, '#ff4d4d');
                }
            }
            return dmg;
        }
    }

    return dmg;
};

window.useMagicBook = function(targetSpellId = null) {
    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    if (!pInv || !pInv.consumables || (pInv.consumables["magic_book"] || 0) <= 0) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("У вас нет свободных Книг магии!");
        return;
    }

    let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : "Защитник");
    let cDict = typeof window.ClassDictionary !== 'undefined' ? window.ClassDictionary : (typeof ClassDictionary !== 'undefined' ? ClassDictionary : null);
    let availableSpells = [];

    if (cDict && cDict[sClass] && Array.isArray(cDict[sClass].spells)) {
        availableSpells = cDict[sClass].spells.map(s => s.id);
    } else {
        availableSpells = ['base', 'heal', 'shield'];
    }

    availableSpells.push('mana_pool', 'magic_resist');

    if (targetSpellId && !availableSpells.includes(targetSpellId)) {
        if (typeof showLootAlert === 'function') showLootAlert('<b>Книга не подходит</b><br><small>Это заклинание нельзя улучшить книгой магии.</small>');
        return;
    }
    let spellId = targetSpellId && availableSpells.includes(targetSpellId) 
        ? targetSpellId 
        : availableSpells[Math.floor(Math.random() * availableSpells.length)];

    pInv.consumables["magic_book"]--;

    window.spellBooksRead = window.spellBooksRead || {};
    window.spellLevels = window.spellLevels || {};

    window.spellBooksRead[spellId] = (window.spellBooksRead[spellId] || 0) + 1;
    let reqBooks = (window.spellLevels[spellId] || 1); 

    let levelUpNotice = "";
    if (window.spellBooksRead[spellId] >= reqBooks) {
        window.spellBooksRead[spellId] = 0;
        window.spellLevels[spellId] = (window.spellLevels[spellId] || 1) + 1;
        levelUpNotice = `<br><br><b style="color:#ffd276;">УРОВЕНЬ ПОВЫШЕН!</b><br>Навык достиг <b>Ур. ${window.spellLevels[spellId]}</b>`;
    } else {
        levelUpNotice = `<br><br>Счётчик прогресса во вкладке Магия обновлён.<br><span style="color:#8a7452;">(Прогресс: ${window.spellBooksRead[spellId]}/${reqBooks})</span>`;
    }

    let spellName = spellId;
    if (spellId === 'mana_pool') spellName = "Резервуар Маны";
    else if (spellId === 'magic_resist') spellName = "Сопротивление магии";
    else if (cDict && cDict[sClass]) {
        let sp = cDict[sClass].spells.find(s => s.id === spellId);
        if (sp) spellName = sp.name;
    }

    if (typeof window.saveGame === 'function') window.saveGame();
    if (typeof window.renderMagic === 'function') window.renderMagic();

    if (typeof window.showLootAlert === 'function') {
        window.showLootAlert(`<b>Знания усвоены!</b><br>Вы прочитали книгу: <b>Книга магии</b>.<br><b style="color:#d4af37;">${spellName}</b>${levelUpNotice}`);
    }
};

window.getSpellObjectById = function(spellId) {
    if (!spellId) return null;
    if (window.InqSpellsDB && window.InqSpellsDB[spellId]) {
        let d = window.InqSpellsDB[spellId];
        return { id: spellId, name: d.name, desc: d.desc, icon: d.icon || '', emoji: d.emoji || '' };
    }
    if (spellId === 'mana_pool') return { id: 'mana_pool', name: 'Резервуар Маны', desc: 'Увеличивает плотность маны.' };
    if (spellId === 'magic_resist') return { id: 'magic_resist', name: 'Сопротивление магии', desc: 'Снижает магический урон.' };
    
    let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : "Защитник");
    let cDict = typeof window.ClassDictionary !== 'undefined' ? window.ClassDictionary : (typeof ClassDictionary !== 'undefined' ? ClassDictionary : null);
    
    if (cDict && cDict[sClass] && cDict[sClass].spells) {
        return cDict[sClass].spells.find(s => s.id === spellId);
    }
    return null;
};

window.equipSpell = function(spellId) {
    if (!window.equippedSpells) window.equippedSpells = ['base', null, null];
    
    if (window.equippedSpells.includes(spellId)) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Это заклинание уже экипировано!");
        return;
    }

    let freeIndex = window.equippedSpells.indexOf(null);
    if (freeIndex !== -1) {
        window.equippedSpells[freeIndex] = spellId;
    } else {
        // Слоты заняты: предупреждаем, что третий слот будет перезаписан
        let oldSpell = window.getSpellObjectById(window.equippedSpells[2]);
        let oldName = oldSpell ? oldSpell.name : window.equippedSpells[2];
        window.equippedSpells[2] = spellId;
        if (typeof window.showLootAlert === 'function') {
            window.showLootAlert(`Свободных слотов не было.<br><br>Заклинание <b>${oldName}</b> снято, чтобы освободить третий слот.`);
        }
    }
    
    if (typeof window.saveGame === 'function') window.saveGame();
    window.renderMagic();
};

window.unequipSpell = function(index) {
    if (!window.equippedSpells) window.equippedSpells = ['base', null, null];
    if (index === 0) {
        if (typeof window.showLootAlert === 'function') window.showLootAlert("Базовую атаку снять нельзя!");
        return;
    }
    window.equippedSpells[index] = null;
    if (typeof window.saveGame === 'function') window.saveGame();
    window.renderMagic();
};

// === ШКАЛА ЗЕЛИЙ В БОЮ (03.10): слот алхимии + расходники отдельной полосой
// слева, чтобы зелья не занимали слоты заклинаний. 1 зелье за ход — гарды
// в useConsumable (combat_items.js). ===
window.buildBattlePotionsHtml = function() {
    try {
        let pInv = typeof playerInventory !== 'undefined' ? playerInventory : window.playerInventory;
        let dbItems = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
        const potionColors = { potion_small_heal: '#28a745', potion_mid_heal: '#28a745', potion_big_heal: '#00ff00', potion_mana: '#00b3ff', elixir_rage: '#ff6600', elixir_stone: '#8a94a6', elixir_purge: '#00ffcc', scroll_retreat: '#9932cc' };
        // Слот алхимии первым (он назначен осознанно), затем прочие расходники.
        let ids = [];
        let slotPotion = (window.battlePotionSlot && typeof window.battlePotionSlot === 'string') ? window.battlePotionSlot : '';
        if (slotPotion && (pInv && pInv.consumables && pInv.consumables[slotPotion] > 0)) ids.push(slotPotion);
        ['potion_small_heal', 'potion_mid_heal', 'potion_big_heal', 'potion_mana', 'elixir_rage', 'elixir_stone', 'elixir_purge', 'scroll_retreat'].forEach(pid => {
            if (pid !== slotPotion && (pInv && pInv.consumables && pInv.consumables[pid] > 0)) ids.push(pid);
        });
        if (!ids.length) return '';
        let html = '';
        ids.forEach(pid => {
            let cnt = (pInv.consumables && pInv.consumables[pid]) || 0;
            if (cnt <= 0) return;
            let info = dbItems[pid] || { name: 'Зелье', icon: 'icons/card_alchemy.png', emoji: '' };
            let color = potionColors[pid] || '#28a745';
            let iconHtml = `<img src="${info.icon || 'icons/card_alchemy.png'}" class="icon-no-frame" onerror="this.style.display='none';" alt="">`;
            html += `
            <div class="battle-rune" data-potion-id="${pid}" onclick="if(typeof window.useConsumable === 'function') window.useConsumable('${pid}')" style="flex: 0 0 auto; display: flex; align-items: center; gap: 6px; padding: 4px 8px 4px 4px !important; box-sizing: border-box; transition: all 0.2s ease; cursor: pointer; border-color: ${color}; border-radius: 6px;">
                <div style="width: 30px; height: 30px; border-radius: 5px; overflow: hidden; border: 1px solid ${color}; background: #000; display: flex; justify-content: center; align-items: center; flex-shrink: 0;">
                    ${iconHtml}
                </div>
                <div style="display: flex; flex-direction: column; justify-content: center; min-width: 0;">
                    <div style="color: ${color}; font-weight: bold; font-size: 0.68rem; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 96px;">
                        ${info.name}
                    </div>
                    <div style="color: #aaa; font-size: 0.62rem;">
                        ×${cnt}
                    </div>
                </div>
            </div>`;
        });
        return html;
    } catch (e) { console.error('buildBattlePotionsHtml:', e); return ''; }
};

window.renderBattleSpells = function() {
    try {
        const container = document.getElementById('battle-spells-container');
        if (!container) return;

        container.style.flexWrap = 'wrap';
        container.style.justifyContent = 'center';
        container.style.gap = '8px';

        // === ШКАЛА ЗЕЛИЙ: отдельная полоса слева (слот алхимии + расходники).
        // Зелья не должны занимать слоты заклинаний — рендерим их в свой
        // контейнер при любом ветвлении рендера (включая сценарные бои). ===
        const pContainer = document.getElementById('battle-potions-container');
        if (pContainer) pContainer.innerHTML = window.buildBattlePotionsHtml();

        if (typeof window.battleState !== 'undefined' && window.battleState.isTutorial && window.tutorialSpells) {
            let html = '';
            window.tutorialSpells.forEach(spell => {
                html += `
                <div class="battle-rune glint-btn" data-spell-id="${spell.id}" onclick="castSpell('${spell.id}')" style="flex: 0 0 31%; min-width: 0 !important; padding: 6px 2px !important; box-sizing: border-box; border: 12px solid transparent !important; border-image: url('img/btn_frame.png') 28 stretch !important; background-clip: padding-box !important; cursor: pointer; transition: all 0.2s;">
                    <div style="width: 38px; height: 38px; margin: 0 auto 6px auto; border-radius: 6px; overflow: hidden; border: 1px solid #d4af37; background: #000; display: flex; justify-content: center; align-items: center;">
                        <img src="${spell.icon || 'icons/card_spell.png'}" class="icon-no-frame" alt="">
                    </div>
                    <div style="color: #ffd700; font-weight: bold; font-size: 0.75rem; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">
                        ${spell.name}
                    </div>
                    <div style="color: #00ffcc; font-size: 0.7rem; margin-top: 4px; background: rgba(0,0,0,0.5); padding: 2px 0; border-radius: 4px; text-align: center; width: 100%;">
                        Мощь: 100%
                    </div>
                </div>`;
            });
            container.innerHTML = html;
            return;
        }

        // === БАЛ (финал акта 1): сценарные руны. Бой за Барто — три его
        // способности; бой с дворянином — единственный «Магический удар». ===
        if (window.battleState && window.battleState.bartoFight) {
            const bartoAbilities = [
                { id: 'barto_spear', name: 'Копьё света', icon: 'icons/spell_strike.png', cost: 40, color: '#00ffcc' },
                { id: 'barto_faith', name: 'Лечение чистой веры', icon: 'icons/spell_heal.jpg', cost: 30, color: '#ffd700' },
                { id: 'barto_touch', name: 'Божественное прикосновение', icon: 'icons/spell_heal.jpg', cost: 25, color: '#ffcc66' }
            ];
            let bHtml = '';
            bartoAbilities.forEach(sp => {
                bHtml += `
                <div class="battle-rune glint-btn" data-spell-id="${sp.id}" onclick="castSpell('${sp.id}')" style="flex: 0 0 31%; min-width: 0 !important; padding: 6px 2px !important; box-sizing: border-box; cursor: pointer; transition: all 0.2s;">
                    <div style="width: 38px; height: 38px; margin: 0 auto 6px auto; border-radius: 6px; overflow: hidden; border: 1px solid ${sp.color}; background: #000; display: flex; justify-content: center; align-items: center;">
                        <img src="${sp.icon}" class="icon-no-frame" alt="">
                    </div>
                    <div style="color: ${sp.color}; font-weight: bold; font-size: 0.75rem; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">
                        ${sp.name}
                    </div>
                    <div style="color: #00ffcc; font-size: 0.7rem; margin-top: 4px; background: rgba(0,0,0,0.5); padding: 2px 0; border-radius: 4px; text-align: center; width: 100%;">
                        Мана: ${sp.cost}%
                    </div>
                </div>`;
            });
            container.innerHTML = bHtml;
            return;
        }
        if (window.battleState && window.battleState.enemyType === 'ball_noble') {
            container.innerHTML = `
                <div class="battle-rune glint-btn" data-spell-id="ball_strike" onclick="castSpell('ball_strike')" style="flex: 0 0 31%; min-width: 0 !important; padding: 6px 2px !important; box-sizing: border-box; cursor: pointer; transition: all 0.2s;">
                    <div style="width: 38px; height: 38px; margin: 0 auto 6px auto; border-radius: 6px; overflow: hidden; border: 1px solid #ffd700; background: #000; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/spell_strike.png" class="icon-no-frame" alt="">
                    </div>
                    <div style="color: #ffd700; font-weight: bold; font-size: 0.75rem; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">
                        Магический удар
                    </div>
                    <div style="color: #aaa; font-size: 0.7rem; margin-top: 4px; background: rgba(0,0,0,0.5); padding: 2px 0; border-radius: 4px; text-align: center; width: 100%;">
                        Не совсем обычный
                    </div>
                </div>`;
            return;
        }
        
        // === ВВОДНЫЙ ЭПИЗОД «Сон»: арсенал Румиса в бою с культистами (3 кнопки) ===
        if (window.battleState && window.battleState.enemyType === 'intro_cultists') {
            container.style.position = 'relative';
            container.innerHTML = (typeof window.introBattleSpellsHtml === 'function') ? window.introBattleSpellsHtml() : '';
            return;
        }
        
        if (!window.equippedSpells) window.equippedSpells = ['base', null, null];
        let html = '';
        let wClass = '31%';

        function buildRune(spellId, borderColor) {
            if (!spellId || spellId === 'mana_pool' || spellId === 'magic_resist') return ''; // Пассивки не рисуем в бою
            
            let spell = window.getSpellObjectById(spellId);
            if (!spell) return '';

            let cost = typeof window.getSpellManaCost === 'function' ? window.getSpellManaCost(spell.id) : 15;
            
            let iconData = window.SpellIconsDB[spell.id];
            let iconFile = (spell.icon) ? spell.icon : (iconData ? iconData.icon : '');

            let imgHtml = `<img src="${iconFile || 'icons/card_spell.png'}" class="icon-no-frame" onerror="this.style.display='none';" alt="">`;
            
            let nameStr = spell.name || "Заклинание";

            return `
            <div class="battle-rune glint-btn" data-spell-id="${spell.id}" onclick="castSpell('${spell.id}')" style="flex: 0 0 ${wClass}; min-width: 0 !important; padding: 6px 2px !important; box-sizing: border-box; transition: all 0.2s ease; cursor: pointer; border-color: ${borderColor};">
                <div style="width: 38px; height: 38px; margin: 0 auto 6px auto; border-radius: 6px; overflow: hidden; border: 1px solid ${borderColor}; background: #000; display: flex; justify-content: center; align-items: center;">
                    ${imgHtml}
                </div>
                <div style="color: ${borderColor === '#d4af37' ? '#d4af37' : '#e0f7fa'}; font-weight: bold; font-size: 0.75rem; line-height: 1.1; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">
                    ${nameStr}
                </div>
                <div style="color: #aaa; font-size: 0.7rem; margin-top: 4px; background: rgba(0,0,0,0.5); padding: 2px 0; border-radius: 4px; text-align: center; width: 100%;">
                    Мана: ${cost}%
                </div>
            </div>`;
        }

        // Рендерим только те спеллы, которые лежат в слотах экипировки
        if (window.equippedSpells[0]) html += buildRune(window.equippedSpells[0], '#5a6e9c');
        if (window.equippedSpells[1]) html += buildRune(window.equippedSpells[1], '#00ffcc');
        if (window.equippedSpells[2]) html += buildRune(window.equippedSpells[2], '#d4af37');

        let isDev = typeof window.isDevModeUnlocked !== 'undefined' ? window.isDevModeUnlocked : (typeof isDevModeUnlocked !== 'undefined' ? isDevModeUnlocked : false);
        
        if (isDev) {
            html += `
            <div class="battle-rune dev-kill-btn" data-spell-id="dev_kill" onclick="castSpell('dev_kill')" style="flex: 0 0 100%; min-width: 0 !important; margin-top: 6px; border: 1px solid #ff0000; background: rgba(255,0,0,0.1); padding: 6px; border-radius: 6px; cursor: pointer; transition: 0.2s; box-sizing: border-box;">
                <div style="color: #ff4d4d; font-weight: bold; font-size: 0.85rem; text-align: center; text-transform: uppercase; letter-spacing: 1px;">Убить врага (Dev)</div>
            </div>`;
        }

        container.innerHTML = html;
    } catch (e) { console.error("Ошибка рендера заклинаний:", e); }
};

// === ЗАКЛИНАНИЯ ИНКВИЗИЦИИ (глава 3, секта «Лишённые света») ===
// tier 1 — даются при знакомстве с сектой; tier 2 — за квесты секты (позже);
// specials — секрет, если к финалу все четверо сектантов живы и в городе.
// Каждое заклинание классозависимо: изучается только представителем своего класса.
window.InqSpellsDB = {
    inq_brand:      { cls: 'Аннигилятор', tier: 1, icon: 'icons/spell_stun_undead.png', emoji: '', name: "Клеймо ереси", desc: "Враг помечен святой меткой: получает +25% урона от всех ваших атак, 3 хода." },
    inq_litany_def: { cls: 'Защитник',    tier: 1, icon: 'icons/spell_shield.jpg', emoji: '', name: "Литания стойкости", desc: "Молитва укрепляет тело: +30% брони на 3 хода." },
    inq_litany_heal:{ cls: 'Целитель',    tier: 1, icon: 'icons/spell_heal.jpg', emoji: '', name: "Литания света", desc: "Свет затягивает раны: +8% макс. здоровья в конце каждого хода, 3 хода." },
    inq_silence:    { cls: 'Искуситель',  tier: 1, icon: 'icons/spell_temptation.png', emoji: '', name: "Печать молчания", desc: "Враг 2 хода не может применять особые способности — только обычные атаки." },
    inq_grove:      { cls: 'Друид',       tier: 1, icon: 'icons/spell_druid_summon.png', emoji: '', name: "Благословение чащи", desc: "Плоть укрепляется: +15% макс. здоровья на 4 хода (затем спадает)." },
    // === SPECIALS: особые заклинания инквизиции (tier 3, даются Льюисом) ===
    // Выдаются только за «идеальный» финал акта 3; побочки штрафуют спам.
    inq_phalanx:    { cls: 'Аннигилятор', tier: 3, icon: 'icons/spell_annihilation.jpg', emoji: '', name: "Светозарная фаланга", desc: "Чистый урон, игнорируя броню. Побочка: следующие 5 ваших атак могут промахиваться (30%), каждый повторный каст +15% к шансу (кап 75%) — спамить фалангой не выйдет." },
    inq_anathema:   { cls: 'Защитник',    tier: 3, icon: 'icons/spell_shield.jpg', emoji: '', name: "Анафема", desc: "Враг отлучён: 3 хода 40% наносимого им урона возвращается ему, его особые атаки не срабатывают. Побочка: когда анафема спадает, ваша броня вдвое на 2 хода." },
    inq_miracle:    { cls: 'Целитель',    tier: 3, icon: 'icons/spell_heal.jpg', emoji: '', name: "Чудо Гвендины", desc: "Мгновенно полное здоровье + иммунитет к урону на 1 ход. Побочка: свет не терпит жадности — следующие 4 хода ЛЮБОЕ лечение (заклинания, зелья, реген) не действует, включая само чудо; каждый повтор +1 ход к запрету." },
    inq_gaze:       { cls: 'Искуситель', tier: 3, icon: 'icons/spell_temptation.png', emoji: '', name: "Взгляд Гвендины", desc: "Враг обращает свой усиленный удар (×1.5) на самого себя и теряет ход (хилы он сохраняет). Побочка: следующие 3 хода вам запрещены заклинания — только обычная атака и предметы; каждый повтор +1 ход." },
    inq_cathedral:  { cls: 'Друид',       tier: 3, icon: 'icons/spell_druid_summon.png', emoji: '', name: "Лесной собор", desc: "Буря корней: 3 тика по 60% урона + урон врага −20%, пока длится. Побочка: лозы пьют ваши силы — те же 3 хода −15% текущей маны в конце хода, призыв духа невозможен; повторный каст блокируется, пока собор активен." }
};

// === ВВОДНЫЙ ЭПИЗОД «Сон»: своё меню магии — одно школьное заклинание из книги ===
window.renderIntroMagicPanel = function(listEl) {
    const schools = window.INTRO_MAGIC_SCHOOLS || {};
    const info = schools[window.introMagicSchool || ''];
    const upgraded = window.introSpellUpgraded === true;
    const bookGiven = window.introSpellBookGiven === true;

    let html = `
        <div style="padding: 12px; background: linear-gradient(180deg, #2b1d12, #1a120a); border-bottom: 2px solid #4a3f35; text-align: center; margin-bottom: 10px; box-shadow: inset 0 0 25px rgba(0,0,0,0.6);">
            <div style="font-family:'Kelly Slab','Cormorant Unicase',serif; color:#ffd276; font-size:1.1rem; font-weight:bold; text-shadow: 0 1px 2px #000;">Меню магии</div>
            <div style="font-size:0.78rem; color:#a08c6a; margin-top:4px;">Вводный эпизод · книга магии</div>
        </div>`;

    if (!info) {
        html += `<div style="padding: 15px; color: #8a7452;">${bookGiven ? 'Книга магии ещё не выбрана.' : 'Книга магии ещё не куплена. Загляните в лавку магии.'}</div>`;
    } else {
        const lvl = upgraded ? 2 : 1;
        const effectText = upgraded ? (info.upgradedEffect || info.effect) : info.effect;
        const upgradeText = info.upgradeDelta || info.upgradeLabel || '';
        const justUpgraded = window.introUpgradeNotice === true;
        window.introUpgradeNotice = false;
        let imgHtml = `<img src="${info.icon || 'icons/card_spell.png'}" class="icon-no-frame" alt="" onerror="this.style.display='none';">`;

        let actionHtml;
        if (!bookGiven) {
            actionHtml = `<span style="font-size:0.8rem; color:#a08c6a;">Книга магии ещё не получена</span>`;
        } else if (upgraded) {
            actionHtml = `<span style="font-size:0.85rem; color:#aaffaa; font-family:'Kelly Slab','Cormorant Unicase',serif;">✓ Книга прочитана — заклинание усилено</span>`;
        } else {
            actionHtml = `<button class="btn-quest glint-btn active" onclick="if(typeof window.introUpgradeSpell==='function') window.introUpgradeSpell()" style="margin:0; padding:5px 14px; font-size:0.82rem; background: linear-gradient(180deg, #3a2c1c, #241a10); border-color:#8b6914;">Прочесть книгу</button>`;
        }

        if (justUpgraded) {
            html += `<div class="intro-upgrade-banner">Книга прочитана! «${info.spell}» усилено: ${upgradeText}</div>`;
        }

        html += `
        <div class="list-item" style="cursor: default; margin: 12px; padding: 10px 12px; flex-direction: column; align-items: stretch; gap: 8px; border-color: ${upgraded ? '#d4af37' : '#8b6914'};">
            <div style="display: flex; align-items: center;">
                <div class="list-icon" style="width: 44px; height: 44px; min-width: 44px; margin-right: 12px;">
                    ${imgHtml}
                </div>
                <div style="flex-grow: 1;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #ffd276; font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-weight: bold; font-size: 1.05rem;">${info.spell}</span>
                        <span style="background: rgba(212,175,55,0.2); border: 1px solid #d4af37; border-radius: 4px; padding: 1px 8px; font-size: 0.75rem; color: #ffd700; font-family: 'Kelly Slab', 'Cormorant Unicase', serif;">Ур. ${lvl}</span>
                    </div>
                    <div style="color: #a08c6a; font-size: 0.85rem; line-height: 1.3; margin-top: 2px;">Школа «${info.school}» · ${info.desc}</div>
                </div>
            </div>
            <div style="background: rgba(0,0,0,0.28); border: 1px solid #4a3f35; border-radius: 5px; padding: 6px 8px; font-size: 0.83rem; color: #e6dccb; line-height: 1.3;">
                <div><b style="color:#ffd276;">Эффект:</b> ${effectText}</div>
                ${upgradeText ? `<div style="margin-top:3px; color:${upgraded ? '#aaffaa' : '#c9b28a'};"><b>${upgraded ? '✓ Усиление книги' : 'Книга усилит'}:</b> ${upgradeText}</div>` : ''}
            </div>
            <div style="display: flex; justify-content: flex-end; align-items: center; border-top: 1px solid #4a3f35; padding-top: 6px; margin-top: 2px;">
                <div>${actionHtml}</div>
            </div>
        </div>`;
    }

    const backLabel = window.introShopHubActive ? 'Назад в лавку' : 'К персонажу';
    html += `
        <div class="back-btn" onclick="if(typeof window.introMagicBack==='function') window.introMagicBack()" style="margin: 12px; cursor: pointer;">
            <img src="icons/ui_back.png" class="ui-icon" alt="" style="vertical-align:middle; margin-right:5px;"> ${backLabel}
        </div>`;

    listEl.innerHTML = html;
};

window.renderMagic = function() {
    const listEl = document.getElementById('magic-list');
    if (!listEl) return;

    if (window.introEpisodeActive) {
        window.renderIntroMagicPanel(listEl);
        return;
    }

    let sClass = typeof window.selectedClass !== 'undefined' ? window.selectedClass : (typeof selectedClass !== 'undefined' ? selectedClass : "Защитник");
    let cDict = typeof window.ClassDictionary !== 'undefined' ? window.ClassDictionary : (typeof ClassDictionary !== 'undefined' ? ClassDictionary : null);

    if (!cDict || !cDict[sClass]) {
        listEl.innerHTML = '<div style="padding:15px; color:#8a7452;">Заклинания не найдены.</div>';
        return;
    }

    let pInv = typeof window.playerInventory !== 'undefined' ? window.playerInventory : (typeof playerInventory !== 'undefined' ? playerInventory : null);
    let booksCount = (pInv && pInv.consumables && pInv.consumables["magic_book"]) ? pInv.consumables["magic_book"] : 0;
    
    if (!window.equippedSpells) window.equippedSpells = ['base', null, null];

    let html = `
        ${(window.playerLightResist || 0) > 0 || window.staffEnchant === 'lightward' || window.lightwardStaff ? `
        <div style="padding: 8px 12px; background: linear-gradient(180deg, #12240f, #0a1508); border-bottom: 2px solid #3d6b48; text-align: center;">
            <span style="color:#aaffaa; font-weight:bold;">Сопротивление свету: ${Math.round(((window.playerLightResist || 0) + ((window.staffEnchant === 'lightward' || window.lightwardStaff) ? 0.10 : 0)) * 100)}%</span>
            <span style="color:#8a92a8; font-size:0.85rem;"> — его проверяет свет Гвендины и её слуг</span>
        </div>` : ''}
        <!-- === БЛОК ЭКИПИРОВКИ ЗАКЛИНАНИЙ === -->
        <div style="padding: 12px; background: linear-gradient(180deg, #2b1d12, #1a120a); border-bottom: 2px solid #4a3f35; text-align: center; margin-bottom: 10px; box-shadow: inset 0 0 25px rgba(0,0,0,0.6);">
            <div style="font-family:'Kelly Slab','Cormorant Unicase',serif; color:#ffd276; font-size:1.1rem; margin-bottom:10px; font-weight:bold; text-shadow: 0 1px 2px #000;">Активные заклинания (В бой)</div>
            <div style="display:flex; justify-content:space-around; gap:10px;">
    `;

    // Отрисовка 3 слотов
    for (let i = 0; i < 3; i++) {
        let spellId = window.equippedSpells[i];
        if (spellId) {
            let spell = window.getSpellObjectById(spellId);
            let iconData = window.SpellIconsDB[spellId] || {};
            let iconFile = (spell && spell.icon) ? spell.icon : iconData.icon;
            let iconHtml = `<div style="width:44px; height:44px; margin:0 auto 5px; overflow:hidden; border-radius:3px;"><img src="${iconFile || 'icons/card_spell.png'}" style="display:block; width:44px; height:44px; object-fit:contain;" onerror="this.style.display='none';" alt=""></div>`;

            html += `
                <div style="flex:1; background: linear-gradient(180deg, #3a2c1c, #241a10); border: 1px solid #8b6914; border-radius: 4px; padding: 10px 5px; position: relative; box-shadow: inset 0 0 12px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.6);">
                    ${i !== 0 ? `<div onclick="window.unequipSpell(${i})" style="position:absolute; top:-5px; right:-5px; background:#8b0000; color:#fff; border:1px solid #ff4d4d; border-radius:50%; width:20px; height:20px; font-size:0.8rem; font-weight:bold; cursor:pointer; box-shadow:0 0 5px #000; z-index:5;">✕</div>` : ''}
                    ${iconHtml}
                    <div style="font-size:0.75rem; color:#e8d5a3; font-family:'Kelly Slab','Cormorant Unicase',serif; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${spell ? spell.name : spellId}</div>
                </div>
            `;
        } else {
            html += `
                <div style="flex:1; background: rgba(26,18,10,0.5); border: 1px dashed #6b5636; border-radius: 4px; padding: 10px 5px; display:flex; flex-direction:column; justify-content:center; align-items:center;">
                    <div style="font-size:1.5rem; color:#6b5636; margin-bottom:5px;">✦</div>
                    <div style="font-size:0.7rem; color:#8a7452; font-family:'Kelly Slab','Cormorant Unicase',serif;">Пусто</div>
                </div>
            `;
        }
    }

    html += `
            </div>
            <div style="font-size:0.75rem; color:#a08c6a; margin-top:8px; font-family:'Kelly Slab','Cormorant Unicase',serif;">Выберите заклинания из списка ниже, чтобы экипировать их в свободный слот.</div>
        </div>
        
        <div style="padding: 10px 15px; background: linear-gradient(180deg, #241a10, #17100a); border-bottom: 1px solid #4a3f35; margin-bottom: 10px; display:flex; justify-content:space-between; align-items:center;">
            <div>
                <span style="color:#d4af37; font-family:'Kelly Slab','Cormorant Unicase',serif; font-weight:bold;">Книги магии в рюкзаке:</span>
                <b style="color:#ffd276; margin-left:6px;">${booksCount} шт.</b>
            </div>
            ${booksCount > 0 ? `<span style="font-size:0.8rem; color:#a08c6a;">Нажмите «Прочесть»</span>` : ''}
        </div>
    `;

    let passives = [
        { id: 'mana_pool', name: 'Резервуар Маны', desc: 'Увеличивает плотность маны. Шкала расходуется и восполняется медленнее.' },
        { id: 'magic_resist', name: 'Сопротивление магии', desc: 'Снижает весь получаемый магический урон.' }
    ];
    let allSpells = cDict[sClass].spells.concat(passives);
    // === Заклинания инквизиции: показываем все изученные у секты (магазин
    // Лины продаёт все пять — школа отступницы не признаёт классовых рамок) ===
    let learnedInq = (window.learnedInqSpells && Array.isArray(window.learnedInqSpells)) ? window.learnedInqSpells : [];
    learnedInq.forEach(function (inqId) {
        let def = (window.InqSpellsDB && window.InqSpellsDB[inqId]) ? window.InqSpellsDB[inqId] : null;
        if (def) {
            allSpells.push({ id: inqId, name: def.name, desc: def.desc, icon: def.icon || '', emoji: def.emoji || '', isInq: true });
        }
    });
    let hasLib = typeof window.playerHasLibrarySpell !== 'undefined' ? window.playerHasLibrarySpell : false;

    allSpells.forEach((spell, idx) => {
        // Скрываем 3-е классовое заклинание, если оно еще не открыто по сюжету
        if (idx === 2 && !hasLib && spell.id !== 'mana_pool' && spell.id !== 'magic_resist') return;

        let lvl = (window.spellLevels && window.spellLevels[spell.id]) ? window.spellLevels[spell.id] : 1;
        let readCount = (window.spellBooksRead && window.spellBooksRead[spell.id]) ? window.spellBooksRead[spell.id] : 0;
        let reqCount = lvl; 
        let bonusPct = (lvl - 1) * 10;

        let iconData = window.SpellIconsDB[spell.id] || {};
        let iconFile = spell.icon || iconData.icon;

        let imgHtml = `<img src="${iconFile || 'icons/card_spell.png'}" class="icon-no-frame" onerror="this.style.display='none';" alt="">`;

        let effDesc = "";
        let isPassive = false;
        if (spell.id === 'mana_pool') {
            effDesc = `Плотность маны: <b style="color:#8fa8cc;">+${(lvl - 1) * 25}%</b>`;
            isPassive = true;
        } else if (spell.id === 'magic_resist') {
            effDesc = `Снижение урона: <b style="color:#8fa8cc;">-${Math.min(60, (lvl - 1) * 3)}%</b>`;
            isPassive = true;
        } else if (spell.id === 'heal') {
            let baseHeal = 35 + (lvl - 1) * 5;
            effDesc = `Восстановление: <b style="color:#7fa650;">${baseHeal}%</b> макс. ХП <small style="color:#a08c6a;">(потолок 60% за каст)</small>`;
        } else if (spell.id === 'shield') {
            effDesc = `Первый удар гасится полностью и <b style="color:#8fa8cc;">оглушает врага</b>, дальше поглощает <b style="color:#8fa8cc;">60%</b> урона`;
        } else if (spell.id === 'constanta') {
            effDesc = `Сводит урон следующей атаки к <b style="color:#8fa8cc;">1</b> <small style="color:#a08c6a;">(против опасных врагов — шанс ${Math.min(80, 40 + (lvl - 1) * 5)}%, при провале режет удар вдвое)</small>`;
        } else if (spell.id === 'spirit') {
            effDesc = `Поглощение духом: <b style="color:#a08c6a;">${Math.min(70, 30 + (lvl - 1) * 6)}%</b>`;
        } else if (spell.id === 'release') {
            effDesc = `Мощь возвращения: <b style="color:#a08c6a;">×${(1.5 + lvl * 0.5).toFixed(1)}</b> от впитанного урона`;
        } else if (spell.id && spell.id.indexOf('inq_') === 0) {
            effDesc = `Заклинание инквизиции: <b style="color:#d4af37;">у сектантов есть и другие секреты</b>`;
        } else {
            effDesc = `Бонус силы: <b style="color:#ffd700;">+${bonusPct}%</b>`;
        }

        let upgradeBtn = booksCount > 0 
            ? `<button class="btn-quest glint-btn active" onclick="window.useMagicBook('${spell.id}')" style="margin: 0; padding: 4px 12px; font-size: 0.8rem; background: linear-gradient(180deg, #3a2c1c, #241a10); border-color: #8b6914;">Прочесть (${readCount}/${reqCount})</button>`
            : `<span style="font-size:0.8rem; color:#a08c6a; font-family:'Kelly Slab','Cormorant Unicase',serif;">Прогресс: ${readCount}/${reqCount}</span>`;

        let equipBtn = '';
        if (!isPassive) {
            if (window.equippedSpells.includes(spell.id)) {
                equipBtn = `<button disabled style="margin-left:5px; padding: 4px 8px; font-size: 0.8rem; background: #1a120a; border: 1px solid #2a221b; color: #6b5636; border-radius: 4px;">Надето</button>`;
            } else {
                equipBtn = `<button onclick="window.equipSpell('${spell.id}')" style="margin-left:5px; padding: 4px 8px; font-size: 0.8rem; background: linear-gradient(180deg, #8b0000, #4a0000); border: 1px solid #ff4d4d; color: #fff; border-radius: 4px; cursor: pointer; font-weight:bold;">Надеть</button>`;
            }
        } else {
            equipBtn = `<span style="margin-left:5px; padding: 2px 6px; font-size: 0.7rem; background: #241a10; border: 1px solid #4a3f35; color: #a08c6a; border-radius: 4px;">Пассивный</span>`;
        }

        html += `
        <div class="list-item" style="cursor: default; margin: 6px 12px; padding: 8px 12px; flex-direction: column; align-items: stretch; gap: 6px;">
            <div style="display: flex; align-items: center;">
                <div class="list-icon" style="width: 44px; height: 44px; min-width: 44px; margin-right: 12px;">
                    ${imgHtml}
                </div>
                <div style="flex-grow: 1;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #ffd276; font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-weight: bold; font-size: 1.05rem;">${spell.name}</span>
                        <span style="background: rgba(212,175,55,0.2); border: 1px solid #d4af37; border-radius: 4px; padding: 1px 8px; font-size: 0.75rem; color: #ffd700; font-family: 'Kelly Slab', 'Cormorant Unicase', serif;">Ур. ${lvl}</span>
                    </div>
                    <div style="color: #a08c6a; font-size: 0.85rem; line-height: 1.3; margin-top: 2px;">${spell.desc || 'Классовый навык пути ' + sClass}</div>
                </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #4a3f35; padding-top: 6px; margin-top: 2px;">
                <div style="font-size: 0.85rem; color: #cfc6b8;">${effDesc}</div>
                <div style="display: flex;">${upgradeBtn}${equipBtn}</div>
            </div>
        </div>`;
    });

    listEl.innerHTML = html;
};

document.addEventListener('DOMContentLoaded', () => {
    let magicTabBtn = document.querySelector('[onclick*="tab-magic"]');
    if (magicTabBtn) {
        magicTabBtn.addEventListener('click', () => {
            if (typeof window.renderMagic === 'function') window.renderMagic();
        });
    }
});

    window.setActiveTalent = function(talentKey) {
        window.playerTalents = window.playerTalents || {};
        window.playerTalents.active = talentKey;
        if (typeof saveGame === 'function') saveGame();
        window.renderTalentsMenu();

        let name = talentKey === 'manaburn' ? 'Манаберн' : (talentKey === 'false_blessing' ? 'Ложное благословение' : 'Проникание');
        if (typeof showLootAlert === 'function') {
            showLootAlert(`<b>Талант активирован!</b><br><br>Вы выбрали: <b>${name}</b>.`);
        }
    };

window.renderTalentsMenu = function() {
    let tab = document.getElementById('tab-talents');
    if (!tab) return;

    let activeT = (window.playerTalents && window.playerTalents.active) ? window.playerTalents.active : 'manaburn';
    let hasMb = !!(window.playerTalents && window.playerTalents.manaburn);
    let hasPen = !!(window.playerTalents && window.playerTalents.penetration);

    let html = `
        <div class="sub-header">Древо Талантов</div>
        <div class="back-btn" onclick="switchTabHook('character', document.getElementById('nav-btn-character'))"><img src="icons/ui_back.png" class="ui-icon" alt="" style="vertical-align:middle; margin-right:5px;"> К персонажу</div>
        <div style="padding: 10px 14px 20px 14px; display: flex; flex-direction: column; gap: 12px;">
    `;

    let mbBtn = '';
    if (hasMb) {
        if (activeT === 'manaburn') {
            mbBtn = `<button class="btn-quest disabled" style="margin-top:10px; width: max-content; background: #004d40; border-color: #00ffcc; color: #00ffcc;">✓ Используется</button>`;
        } else {
            mbBtn = `<button class="btn-quest active glint-btn" style="margin-top:10px; width: max-content; background: linear-gradient(180deg, #4b0082, #29004d); border-color:#9932cc; color:#fff;" onclick="window.setActiveTalent('manaburn')">Выбрать талант</button>`;
        }
    }

    html += `
        <div class="shop-item-card" style="margin: 0; padding: 12px; border-color: ${hasMb ? '#9932cc' : '#333'}; background: ${hasMb ? 'linear-gradient(180deg, rgba(41, 0, 77, 0.85), rgba(20, 0, 40, 0.95))' : 'rgba(15, 15, 20, 0.8)'};">
            <div class="shop-item-icon-wrapper" style="width: 52px; height: 52px; border-color: ${hasMb ? '#9932cc' : '#444'};">
                <img src="icons/talent_manaburn.png" class="icon-no-frame" style="filter: ${hasMb ? 'none' : 'grayscale(100%)'};" alt="">
            </div>
            <div class="shop-item-details">
                <div class="shop-item-title" style="color: ${hasMb ? '#ffccff' : '#666'}; font-size: 1rem;">
                    Манаберн (Активный) ${hasMb ? '' : '<span style="color:#777; font-size:0.75rem;">(Помощь Алисии)</span>'}
                </div>
                <div class="shop-item-desc" style="color: #bbb; margin-top: 4px;">
                    Подавляет приток маны у духов на 7 сек. и выжигает резерв. Позволяет избежать смертельного взрыва душ.
                </div>
                ${mbBtn}
            </div>
        </div>
    `;

    let penBtn = '';
    if (hasPen) {
        if (activeT === 'penetration') {
            penBtn = `<button class="btn-quest disabled" style="margin-top:10px; width: max-content; background: #4a0000; border-color: #ff4d4d; color: #ffcccc;">✓ Используется</button>`;
        } else {
            penBtn = `<button class="btn-quest active glint-btn" style="margin-top:10px; width: max-content; background: linear-gradient(180deg, #8b0000, #4a0000); border-color:#ff4d4d; color:#fff;" onclick="window.setActiveTalent('penetration')">Выбрать талант</button>`;
        }
    }

    html += `
        <div class="shop-item-card" style="margin: 0; padding: 12px; border-color: ${hasPen ? '#ff4d4d' : '#333'}; background: ${hasPen ? 'linear-gradient(180deg, rgba(60, 0, 0, 0.85), rgba(25, 0, 0, 0.95))' : 'rgba(15, 15, 20, 0.8)'};">
            <div class="shop-item-icon-wrapper" style="width: 52px; height: 52px; border-color: ${hasPen ? '#ff4d4d' : '#444'};">
                <img src="icons/talent_penetration.png" class="icon-no-frame" style="filter: ${hasPen ? 'none' : 'grayscale(100%)'};" alt="">
            </div>
            <div class="shop-item-details">
                <div class="shop-item-title" style="color: ${hasPen ? '#ffcccc' : '#666'}; font-size: 1rem;">
                    Проникание (Пассивный) ${hasPen ? '' : '<span style="color:#777; font-size:0.75rem;">(Победа над Кровопийцей)</span>'}
                </div>
                <div class="shop-item-desc" style="color: #bbb; margin-top: 4px;">
                    Магические атаки получают 10% шанс нанести сокрушительный критический урон 175%.
                </div>
                ${penBtn}
            </div>
        </div>
    `;

    // === КВЕСТ ДУРРИАНА: талант «Ложное благословение» (карточка в древе) ===
    let hasFb = !!(window.playerTalents && window.playerTalents.false_blessing);
    let fbBtn = '';
    if (hasFb) {
        if (activeT === 'false_blessing') {
            fbBtn = `<button class="btn-quest disabled" style="margin-top:10px; width: max-content; background: #4a3800; border-color: #ffcc00; color: #ffeeaa;">✓ Используется</button>`;
        } else {
            fbBtn = `<button class="btn-quest active glint-btn" style="margin-top:10px; width: max-content; background: linear-gradient(180deg, #8b6900, #4a3800); border-color:#ffcc00; color:#fff;" onclick="window.setActiveTalent('false_blessing')">Выбрать талант</button>`;
        }
    }

    html += `
        <div class="shop-item-card" style="margin: 0; padding: 12px; border-color: ${hasFb ? '#ffcc00' : '#333'}; background: ${hasFb ? 'linear-gradient(180deg, rgba(80, 60, 0, 0.85), rgba(35, 25, 0, 0.95))' : 'rgba(15, 15, 20, 0.8)'};">
            <div class="shop-item-icon-wrapper" style="width: 52px; height: 52px; border-color: ${hasFb ? '#ffcc00' : '#444'};">
                <img src="icons/icon_talents.png" class="icon-no-frame" style="filter: ${hasFb ? 'none' : 'grayscale(100%)'};" alt="">
            </div>
            <div class="shop-item-details">
                <div class="shop-item-title" style="color: ${hasFb ? '#ffeeaa' : '#666'}; font-size: 1rem;">
                    Ложное благословение (Пассивный) ${hasFb ? '' : '<span style="color:#777; font-size:0.75rem;">(Квест Дурриана)</span>'}
                </div>
                <div class="shop-item-desc" style="color: #bbb; margin-top: 4px;">
                    Каждый боевой каст: 50% — урон ×1,15 (и ещё +5% за каждое срабатывание в бою); 50% — вы теряете 30% текущего здоровья.
                </div>
                ${fbBtn}
            </div>
        </div>
    `;

    html += `<div style="font-family:'Kelly Slab', 'Cormorant Unicase', serif; color:#88a3d6; font-size:0.85rem; margin-top: 10px; text-transform:uppercase; letter-spacing:1px;">Тайные пути Ордена · пока недоступны</div>`;

    Object.keys(window.TalentsIcons).forEach(key => {
        let t = window.TalentsIcons[key];
        html += `
            <div class="shop-item-card" style="margin: 0; padding: 10px; border-color: #242938; opacity: 0.6;">
                <div class="shop-item-icon-wrapper" style="width: 44px; height: 44px;">
                    <img src="${t.icon || 'icons/icon_talents.png'}" class="icon-no-frame" alt="">
                </div>
                <div class="shop-item-details">
                    <div class="shop-item-title" style="color: #7f95bf; font-size: 0.85rem;">${t.name}</div>
                    <div class="shop-item-desc" style="color: #667; font-size: 0.75rem;">${t.desc}</div>
                </div>
            </div>
        `;
    });

    html += `</div>`;
    tab.innerHTML = html;
};