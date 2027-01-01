// ==========================================
// БОЕВОЙ ИНТЕРФЕЙС И ЛОГИ (js/combat/combat_ui.js)
// Отрисовка полосок здоровья, маны, страха, талантов и лог боя
// ==========================================

// Звук применения руны/заклинания. Вешаем обертку после загрузки combat_calc.js,
// чтобы не трогать саму боевую математику и конечный автомат боя.
window.initSpellSounds = function() {
    if (window._spellSoundsBound) return;
    if (typeof window.castSpell !== 'function') return;
    window._spellSoundsBound = true;

    const originalCastSpell = window.castSpell;
    window.castSpell = function(spellId) {
        try {
            if (window.SoundManager && window.battleState && window.battleState.active) {
                window.SoundManager.playSpellById(spellId);
            }
        } catch (e) {
            // Звук не должен ломать бой
        }
        return originalCastSpell.apply(this, arguments);
    };
};

// castSpell объявлен в combat_calc.js, который грузится позже — ждем готовности DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { window.initSpellSounds(); });
} else {
    window.initSpellSounds();
}

window.logBattle = function(text, color = '#b0c4de') {
    const log = document.getElementById('battle-log');
    if (!log) return;
    
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    
    if (color === '#b0b0b0' || color === '#ffffff' || color === '#e0f7fa') color = '#222222';
    if (color === '#00ffff' || color === '#00b3ff') color = '#0044aa';
    if (color === '#00ffcc') color = '#006600';
    if (color === '#ffcccc' || color === '#ffccff') color = '#880044';
    if (color === '#ccc' || color === '#aaaaaa') color = '#555555';
    
    entry.style.color = color;
    
    let cleanText = text.replace(/<div[^>]*>/g, '').replace(/<\/div>/g, '');
    entry.innerHTML = `<img src="icons/ui_log.png" class="ui-icon" alt="" style="width:0.9rem; height:0.9rem; margin-right:4px;">` + cleanText;
    
    log.prepend(entry);
    // Аудит 15.12: лог не ограничен по длине и растёт весь бой - держим последние 60 записей.
    while (log.children.length > 60) log.removeChild(log.lastElementChild);
    log.scrollTop = 0;
};

window.renderBattleTalents = function() {
    let cont = document.getElementById('battle-talents-container');
    if (!cont) return;
    cont.innerHTML = '';
    
    if (window.battleState && window.battleState.isTutorial) return;

    let activeTalent = (window.playerTalents && window.playerTalents.active) ? window.playerTalents.active : 'manaburn';

    // Иконки талантов
    const talentIcons = {
        manaburn: { icon: 'icons/talent_manaburn.png', emoji: '' },
        penetration: { icon: 'icons/talent_penetration.png', emoji: '' }
    };
    const talentIconHtml = function(id) {
        let t = talentIcons[id];
        if (!t) return '';
        if (typeof window.renderEntityIcon === 'function') {
            let h = window.renderEntityIcon(t, '1rem');
            if (h) return h;
        }
        return `<img src="${t.icon || 'icons/icon_talents.png'}" class="slot-icon-img" style="width:1rem;height:1rem;" alt="">`;
    };

    if (activeTalent === 'manaburn' && window.playerTalents && window.playerTalents.manaburn && (window.battleState.enemyType === 'spirit' || window.battleState.enemyType === 'aristocrat')) {
        let btn = document.createElement('button');
        btn.className = 'talent-btn';
        btn.style = 'background: linear-gradient(180deg, #4b0082, #29004d); border: 1px solid #9932cc; border-radius: 6px; color: #fff; padding: 4px 12px; font-weight: bold; font-size: 0.8rem; cursor: pointer; box-shadow: 0 0 5px #9932cc; transition: all 0.2s;';
        
        let cd = window.battleState.talentCooldowns && window.battleState.talentCooldowns.manaburn ? window.battleState.talentCooldowns.manaburn : 0;
        if (Date.now() < cd || window.battleState.playerParalyzed) {
            btn.style.opacity = '0.5';
            btn.style.pointerEvents = 'none';
            let left = Math.ceil((cd - Date.now())/1000);
            if (left > 0) {
                btn.innerHTML = `${talentIconHtml('manaburn')} Манаберн (${left}с)`;
            } else {
                btn.innerHTML = `${talentIconHtml('manaburn')} Манаберн`;
            }
        } else {
            btn.innerHTML = `${talentIconHtml('manaburn')} Манаберн`;
            btn.onclick = () => {
                if (!window.battleState.active) return;
                window.battleState.talentCooldowns.manaburn = Date.now() + 15000; 
                window.battleState.enemyManaBurnTurns = 70; 
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`Вы применяете талант <b>Манаберн</b>! Восстановление маны врага подавлено на 7 секунд!`, '#ff00ff');
                }
                window.updateBattleUI();
            };
        }
        cont.appendChild(btn);
    } 
    else if (activeTalent === 'penetration' && window.playerTalents && window.playerTalents.penetration) {
        let btn = document.createElement('button');
        btn.className = 'talent-btn';
        btn.style = 'background: linear-gradient(180deg, #660000, #330000); border: 1px solid #ff4d4d; border-radius: 6px; color: #fff; padding: 4px 12px; font-weight: bold; font-size: 0.8rem; pointer-events: none; opacity: 0.8;';
        btn.innerHTML = `${talentIconHtml('penetration')} Проникание (Пассив)`;
        cont.appendChild(btn);
    }
    // === КВЕСТ ДУРРИАНА: пассивка «Ложное благословение» ===
    else if (activeTalent === 'false_blessing' && window.playerTalents && window.playerTalents.false_blessing) {
        let btn = document.createElement('button');
        btn.className = 'talent-btn';
        btn.style = 'background: linear-gradient(180deg, #4a3800, #241c00); border: 1px solid #ffcc00; border-radius: 6px; color: #fff; padding: 4px 12px; font-weight: bold; font-size: 0.8rem; pointer-events: none; opacity: 0.8;';
        btn.innerHTML = `Ложное благословение (Пассив)`;
        cont.appendChild(btn);
    }
};

window.updateBattleUI = function() {
    try {
        let isCooldown = Date.now() < window.battleState.spellCooldown;
        let isParalyzed = window.battleState.playerParalyzed;
        
        // Синхронизация с マнапулом
        let poolMult = 1 + (((window.spellLevels && window.spellLevels['mana_pool']) || 1) - 1) * 0.25;

        let runes = document.querySelectorAll('.battle-rune:not(.talent-btn)');
        if (runes) {
            runes.forEach(rune => {
                let sid = rune.getAttribute('data-spell-id');
                if (sid) {
                    // Вводный эпизод «Сон»: своя подсветка рун (тьма, кражи, мана).
                    if (window.battleState.enemyType === 'intro_cultists' && typeof window.introBattleStyleRune === 'function') {
                        window.introBattleStyleRune(rune, sid);
                        return;
                    }
                    if (window.battleState.isTutorial) {
                        let isAllowed = false;
                        if (window.battleState.tutorialStep <= 1.5 && sid === 'tut_strike') isAllowed = true;
                        else if (window.battleState.tutorialStep === 2 && sid === 'tut_constanta') isAllowed = true;
                        else if (window.battleState.tutorialStep === 3 && sid === 'tut_meteor') isAllowed = true;

                        if (isAllowed) {
                            rune.style.opacity = '1';
                            rune.style.filter = 'none';
                            rune.style.pointerEvents = 'auto';
                            rune.style.borderColor = '#00ffff';
                            rune.style.boxShadow = '0 0 15px rgba(0, 255, 255, 0.7)';
                        } else {
                            rune.style.opacity = '0.35';
                            rune.style.filter = 'grayscale(100%)';
                            rune.style.pointerEvents = 'none';
                            rune.style.borderColor = '#333';
                            rune.style.boxShadow = 'none';
                        }
                        return;
                    }

                    // ИСПРАВЛЕНИЕ #3: Руны получают реальную стоимость
                    let baseReq = typeof window.getSpellManaCost === 'function' ? window.getSpellManaCost(sid) : 15;
                    let actualCost = baseReq / poolMult; // Снижаем порог доступности

                    // «Обжорство» Глоука: руна рисуется ОТЧЁТЛИВО заблокированной —
                    // не серой, как при нехватке маны, а с красной рамкой, свечением,
                    // замком-маркером и подсказкой «Обжорство: N ходов».
                    let isLocked = (sid !== 'dev_kill' && (window.battleState.lockedSpellTurns || 0) > 0 && window.battleState.lockedSpellId === sid);
                    let lockEl = rune.querySelector('.rune-lock-mark');
                    if (isLocked) {
                        if (!rune.dataset.__lockBorder) rune.dataset.__lockBorder = rune.style.borderColor || '';
                        if (!rune.dataset.__lockShadow) rune.dataset.__lockShadow = rune.style.boxShadow || '';
                        rune.style.position = 'relative';
                        rune.style.opacity = '1';
                        rune.style.filter = 'none';
                        rune.style.pointerEvents = 'none';
                        rune.style.borderColor = '#ff3333';
                        rune.style.boxShadow = '0 0 12px rgba(255,50,50,0.85)';
                        rune.title = 'Обжорство: руна запечатана на ' + window.battleState.lockedSpellTurns + ' ход.';
                        if (!lockEl) {
                            lockEl = document.createElement('div');
                            lockEl.className = 'rune-lock-mark';
                            lockEl.style.cssText = 'position:absolute; top:0px; right:4px; font-size:1rem; z-index:3; pointer-events:none;';
                            lockEl.innerText = '';
                            rune.appendChild(lockEl);
                        }
                    } else {
                        if (lockEl) lockEl.remove();
                        if (rune.title && rune.title.indexOf('Обжорство') === 0) rune.title = '';
                        if (rune.dataset.__lockBorder !== undefined) { rune.style.borderColor = rune.dataset.__lockBorder; delete rune.dataset.__lockBorder; }
                        if (rune.dataset.__lockShadow !== undefined) { rune.style.boxShadow = rune.dataset.__lockShadow; delete rune.dataset.__lockShadow; }
                        if (sid !== 'dev_kill' && (isCooldown || window.battleState.mana < actualCost || isParalyzed)) {
                            rune.style.opacity = '0.4';
                            rune.style.filter = 'grayscale(100%)';
                            rune.style.pointerEvents = 'none';
                        } else {
                            rune.style.opacity = '1';
                            rune.style.filter = 'none';
                            rune.style.pointerEvents = 'auto';
                        }
                    }
                }
            });
        }

        // Аудит 15.12: updateBattleUI вызывается каждые 100 мс, а пересборка
        // талантов уничтожала клики и нагружала layout. Перерисовываем только
        // когда меняется значимое состояние (враг, талант, паралич, тик кулдауна).
        if (typeof window.renderBattleTalents === 'function') {
            const tCd = (window.battleState.talentCooldowns && window.battleState.talentCooldowns.manaburn) || 0;
            const cdBucket = Math.max(0, Math.ceil((tCd - Date.now()) / 1000));
            const tSig = [window.battleState.enemyType, (window.playerTalents && window.playerTalents.active) || 'manaburn', !!window.battleState.playerParalyzed, cdBucket, !!window.battleState.isTutorial].join('|');
            if (window.__talentSig !== tSig) {
                window.__talentSig = tSig;
                window.renderBattleTalents();
            }
        }

        let safeMana = Number(window.battleState.mana) || 0;
        let manaBar = document.getElementById('mana-bar');
        if (manaBar) {
            manaBar.style.width = safeMana + '%';
        }

        let manaText = document.getElementById('mana-text');
        if (manaText) {
            if (window.battleState.enemyType === 'girl') {
                manaText.innerHTML = Math.floor(safeMana) + '% <span style="color:#ff0000; font-size:0.7rem; display:block;">(Сжигание)</span>';
                if(manaBar) manaBar.style.background = "linear-gradient(90deg, #cc0000, #ff4d4d)";
            } else if (window.battleState.playerExhausted) {
                manaText.innerHTML = Math.floor(safeMana) + '% <span style="color:#cc00cc; font-size:0.7rem; display:block;">(Истощение)</span>';
                if(manaBar) manaBar.style.background = "linear-gradient(90deg, #800080, #cc00cc)";
            } else if (window.battleState.playerParalyzed) {
                manaText.innerHTML = Math.floor(safeMana) + '% <span style="color:#cc00cc; font-size:0.7rem; display:block;">(Паралич)</span>';
                if(manaBar) manaBar.style.background = "linear-gradient(90deg, #660066, #990099)";
            } else if ((window.battleState.manaCap !== undefined) && Number(window.battleState.manaCap) < 100) {
                // «Высасывание» Глоука: полоса укорочена — предел маны меньше 100%.
                manaText.innerHTML = Math.floor(safeMana) + '% <span style="color:#cc66ff; font-size:0.7rem; display:block;">(Высасывание: предел ' + Math.floor(window.battleState.manaCap) + '%)</span>';
                if(manaBar) manaBar.style.background = "linear-gradient(90deg, #6622aa, #cc66ff)";
            } else {
                manaText.innerText = Math.floor(safeMana) + '%';
                if(manaBar) manaBar.style.background = "linear-gradient(90deg, #0055ff, #00ffff)";
            }
        }

        let fBar = document.getElementById('player-fear-bar');
        if (fBar) {
            fBar.style.width = Math.min(100, window.battleState.playerFear) + '%';
        }
        
        let safePlayerHp = isNaN(window.battleState.playerHp) ? 0 : window.battleState.playerHp;
        let safeEnemyHp = isNaN(window.battleState.enemyHp) ? 0 : window.battleState.enemyHp;
        let maxP = Number(window.battleState.playerMaxHp) || 1;
        let maxE = Number(window.battleState.enemyMaxHp) || 1;
        
        let pBar = document.getElementById('player-hp-bar'); 
        if (pBar) pBar.style.width = Math.max(0, (safePlayerHp / maxP) * 100) + '%';
        
        let pText = document.getElementById('player-hp-text'); 
        if (pText) pText.innerHTML = `<img src="icons/health.png" class="ui-icon" style="width: 1em; height: 1em; vertical-align: middle;"> ${Math.max(0, Math.floor(safePlayerHp))}`;
        
        let eBar = document.getElementById('enemy-hp-bar'); 
        if (eBar) eBar.style.width = Math.max(0, (safeEnemyHp / maxE) * 100) + '%';
        
        let eText = document.getElementById('enemy-hp-text'); 
        if (eText) eText.innerHTML = `<img src="icons/health.png" class="ui-icon" style="width: 1em; height: 1em; vertical-align: middle;"> ${Math.max(0, Math.floor(safeEnemyHp))}`;

        let critW = document.getElementById('crit-warning');
        if (critW) {
            if (window.battleState.mysteryRitual) {
                // === ПОБОЧНАЯ ИСТОРИЯ: баннер ритуала таинственного юноши
                // (updateBattleUI вызывается из таймера каждые 100 мс и затёр бы
                // произвольный текст, поэтому условие живёт здесь) ===
                critW.innerHTML = 'ТАИНСТВЕННЫЙ ПРОТИВНИК ГОТОВИТ СОКРУШИТЕЛЬНУЮ МАГИЮ... ';
                critW.style.display = 'block';
            } else if (window.battleState.isTutorial && window.battleState.tutorialStep === 2) {
                critW.innerHTML = 'ВНИМАНИЕ! ДРАКОН ГОТОВИТ СМЕРТОНОСНОЕ ДЫХАНИЕ (3500 УРОНА)! ';
                critW.style.display = 'block';
            } else if (window.battleState.enemyTelegraph) {
                critW.innerHTML = '' + window.battleState.enemyTelegraph.text + ' <small>Следующий ход!</small>';
                critW.style.display = 'block';
            } else if (window.battleState.nextHitIsCrit) {
                critW.innerHTML = 'ВНИМАНИЕ! КРИТИЧЕСКАЯ АТАКА! ';
                critW.style.display = 'block';
            } else if (window.battleState.enemyType === 'galdik_pair' && window.battleState.pairVulnerable) {
                critW.innerHTML = '<b>РАСХОЖДЕНИЕ:</b> +40% к следующему удару!';
                critW.style.display = 'block';
            } else if (window.battleState.madnessKar) {
                // БАГ (аудит 20.10): «отложенная кара» Галдика (combat_core.js)
                // писалась в #crit-warning, но updateBattleUI вызывается из
                // таймера каждые 100 мс и гасил баннер в ветке else — игрок не
                // видел требования урона и числа оставшихся ходов (штраф =
                // need/2 HP применялся молча).
                const kar = window.battleState.madnessKar;
                const dealt = Math.max(0, (kar.startHp || 0) - Number(window.battleState.enemyHp || 0));
                critW.innerHTML = `<b>ОТЛОЖЕННАЯ КАРА:</b> нанесите ${Math.max(0, kar.need - dealt)} урона! Осталось ходов: ${kar.turns}`;
                critW.style.display = 'block';
            } else {
                critW.style.display = 'none';
            }
        }

        if (window.battleState && window.battleState.enemyType === 'intro_cultists' && typeof window.introBattleUpdateUI === 'function') {
            window.introBattleUpdateUI();
        }
        
    } catch(e) { 
        console.error("Ошибка обновления UI боя:", e); 
    }
};