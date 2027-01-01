// ==========================================
// СЮЖЕТНЫЕ БОССЫ И СЦЕНАРИИ (js/combat/combat_bosses.js)
// Уникальные механики боссов, паузы, подсказки и катсцены в бою
// ==========================================

// ВНИМАНИЕ: здесь раньше было второе определение window.resumeGerardRageFight.
// Так как combat_bosses.js подключается ПОЗЖЕ story_midlock.js, эта урезанная
// версия перекрывала правильную (она не восстанавливала ХП Жерара до 30000,
// из-за чего фаза ярости заканчивалась с одного удара).
// Единственное рабочее определение теперь живёт в story_midlock.js.

// Подсказки Духа в обучении с Драконом
window.showTutorialPrompt = function(step) {
    const diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;

    diagScreen.style.zIndex = '1000';
    diagScreen.style.display = 'flex';
    diagScreen.style.background = 'rgba(2, 5, 12, 0.88)';
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);

    let spiritIcon = (typeof window.bossDialogueIcons !== 'undefined' && window.bossDialogueIcons['ghost']) ? window.bossDialogueIcons['ghost'] : 'icons/ghost_dialogue.jpg';
    if (typeof window.setDialoguePortrait === 'function') {
        window.setDialoguePortrait(spiritIcon, '', '#00ffff');
    }

    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');

    if (speaker) {
        speaker.innerText = 'Таинственный Дух (Наставление)';
        speaker.style.color = '#00ffff';
    }
    if (options) options.innerHTML = '';

    if (step === 1) {
        if (text) {
            text.innerHTML = 'Взгляни на колбу маны! Она наполнена до краев. Чем больше маны в миг сотворения чар, тем сокрушительнее мощь удара.<br><br>Обрушь на чудовище <b>Магический шквал</b>!';
        }
        let btn = document.createElement('button');
        btn.className = 'dialogue-btn glint-btn';
        btn.style.color = '#00ffcc';
        btn.innerText = 'Ударить шквалом!';
        btn.onclick = () => {
            diagScreen.style.opacity = '0';
            setTimeout(() => {
                diagScreen.style.display = 'none';
                if (window.battleState) window.battleState.mana = 100;
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }, 300);
        };
        options.appendChild(btn);
    } 
    else if (step === 2) {
        if (text) {
            text.innerHTML = 'Осторожно! Дракон готовит смертоносное дыхание, которое испепелит тебя на месте!<br><br>Активируй <b>Абсолютную Константу</b>, чтобы исказить реальность и свести любой урон к единице!';
        }
        let btn = document.createElement('button');
        btn.className = 'dialogue-btn glint-btn';
        btn.style.color = '#ffd700';
        btn.innerText = 'Активировать Константу!';
        btn.onclick = () => {
            diagScreen.style.opacity = '0';
            setTimeout(() => {
                diagScreen.style.display = 'none';
                if (window.battleState) window.battleState.mana = 100;
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }, 300);
        };
        options.appendChild(btn);
    }
    else if (step === 3) {
        if (text) {
            text.innerHTML = 'Дракон повержен в прах и открылся для возмездия! Добивай его!<br><br>Обрушь с небес <b>Карающий метеорит</b>, чтобы стереть древнего ящера в порошок!';
        }
        let btn = document.createElement('button');
        btn.className = 'dialogue-btn glint-btn';
        btn.style.color = '#ff4d4d';
        btn.innerText = 'Испепелить врага!';
        btn.onclick = () => {
            diagScreen.style.opacity = '0';
            setTimeout(() => {
                diagScreen.style.display = 'none';
                if (window.battleState) window.battleState.mana = 100;
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }, 300);
        };
        options.appendChild(btn);
    }
};