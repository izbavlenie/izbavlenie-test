// ==========================================
// ГЛАВА 1: ДЕРЕВНЯ (js/story/story_chapter1.js)
// Пробуждение Румиса, обучение, бандит, староста,
// подготовка к бою с Некромантом.
// ==========================================

// === СТАРТОВЫЙ МОНОЛОГ (ПРОБУЖДЕНИЕ РУМИСА) ===

window.startWakeUpMonologue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;
    
    if (diagScreen.parentElement !== document.body) {
        document.body.appendChild(diagScreen);
    }
    
    diagScreen.style.position = 'fixed';
    diagScreen.style.inset = '0';
    diagScreen.style.zIndex = '100000';
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "radial-gradient(circle, rgba(10, 12, 15, 0.95) 0%, rgba(2, 3, 5, 0.98) 100%)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    
    window.showWakeUpStep(1);
};

window.showWakeUpStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Румис";
    
    if (!options) return;
    options.innerHTML = '';
    
    let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
    window.setDialoguePortrait(avFile, '', '#555555');

    if (speaker) { 
        speaker.innerText = `${playerName} (Мысли)`; 
        speaker.style.color = '#aaaaaa'; 
    }

    if (step === 1) {
        if (text) text.innerHTML = '<i>Где я... Тело отзывается тупой болью. Магия «Великого побега» выжгла почти все мои силы. Я едва могу сотворить простейшее заклинание...</i>';
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Осмотреться'; 
        btn.onclick = () => window.showWakeUpStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        if (text) text.innerHTML = '<i>Судя по этим скалам и сырому ветру... меня забросило на восток Галмонда. Здесь закон короля всегда был пустым звуком, а теперь, после его смерти, начнётся полный хаос.</i>';
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showWakeUpStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        if (text) text.innerHTML = '<i>Нужно добраться до ближайшего поселения, пока меня не растерзали дикие звери. А там уже решу, как вернуть свои силы.</i>';
        let btn = document.createElement('button');
        btn.className = 'dialogue-btn';
        btn.style.color = '#00b3ff';
        btn.innerText = 'Выйти на дорогу';
        btn.onclick = () => {
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) {
                diagScreen.style.opacity = '0';
                setTimeout(() => {
                    diagScreen.style.display = 'none';
                    diagScreen.style.zIndex = '60';
                }, 500);
            }
        }; 
        options.appendChild(btn);

        if (typeof window.postGameTutorialDone === 'undefined' || !window.postGameTutorialDone) {
            let tutorialBtn = document.createElement('button');
            tutorialBtn.className = 'dialogue-btn glint-btn';
            tutorialBtn.style.color = '#00ffff';
            tutorialBtn.innerText = 'Выслушать голос';
            tutorialBtn.onclick = () => window.startPostGameTutorial();
            options.appendChild(tutorialBtn);

            let skipBtn = document.createElement('button');
            skipBtn.className = 'dialogue-btn';
            skipBtn.style.color = '#777';
            skipBtn.innerText = 'Пропустить наставление';
            skipBtn.onclick = () => {
                postGameTutorialDone = true;
                window.postGameTutorialDone = true;
                if (typeof saveGame === 'function') saveGame();
                window.closeDialogueView(false);
            };
            options.appendChild(skipBtn);
        }
    }
};

window.startPostGameTutorial = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;

    if (diagScreen.parentElement !== document.body) document.body.appendChild(diagScreen);
    diagScreen.style.position = 'fixed';
    diagScreen.style.inset = '0';
    diagScreen.style.zIndex = '100000';
    diagScreen.style.display = 'flex';
    diagScreen.style.background = 'radial-gradient(circle, rgba(0, 25, 35, 0.96) 0%, rgba(2, 3, 8, 0.99) 100%)';
    window.setDialoguePortrait(
        (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons.ghost) ? bossDialogueIcons.ghost : 'icons/ghost_dialogue.jpg',
        '', '#00ffff'
    );
    window.showPostGameTutorialStep(1);
};

window.showPostGameTutorialStep = function(step) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;

    options.innerHTML = '';
    if (speaker) {
        speaker.innerText = 'Таинственный Дух';
        speaker.style.color = '#00ffff';
        speaker.style.textShadow = '0 0 10px rgba(0, 255, 255, 0.5)';
    }

    const addNext = (label, nextStep) => {
        const button = document.createElement('button');
        button.className = 'dialogue-btn';
        button.innerText = label;
        button.onclick = () => window.showPostGameTutorialStep(nextStep);
        options.appendChild(button);
    };

    if (step === 1) {
        // В прологе дух был безымянным — здесь он впервые представляется.
        if (text) text.innerHTML = 'Ах, я не представился? Похоже, тебе не поздоровилось. Что ж, меня зовут... Впрочем, неважно, зови меня — Таинственный Дух, и мне будет искренне интересно наблюдать за тобой';
        addNext('Далее', 2);
    } else if (step === 2) {
        if (text) text.innerHTML = 'Ты очнулся среди руин, Избавитель. Запомни нити, что удерживают твою жизнь: <b style="color:#ffd700;">золото</b> питает покупки, <b style="color:#00ffff;">алмазы</b> открывают короткие пути, а опыт поднимает тебя к новым силам.';
        addNext('Далее', 3);
    } else if (step === 3) {
        if (text) text.innerHTML = 'В меню <b style="color:#b366ff;">Магия</b> лежат твои заклинания. Там ты можешь выбрать доступные чары и следить за маной. Не бросайся силой бездумно: даже величайший маг иногда умирает от собственной самоуверенности.';
        addNext('Показать следующий путь', 4);
    } else if (step === 4) {
        if (text) text.innerHTML = 'Во вкладке <b style="color:#ffd700;">Задания</b> каждый день появляются новые поручения. Выполняй их, забирай золото и опыт. Награда не любит тех, кто забывает протянуть руку.';
        addNext('Есть ли ещё что-то?', 5);
    } else {
        if (text) text.innerHTML = 'Следи за полосой ресурсов наверху, не пренебрегай восстановлением и сохраняй свой путь. Остальное узнаешь в бою. А теперь ступай... пока туман не решил рассказать за тебя всю историю.';
        const button = document.createElement('button');
        button.className = 'dialogue-btn glint-btn';
        button.style.color = '#00ffcc';
        button.innerText = 'Я запомню';
        button.onclick = () => {
            postGameTutorialDone = true;
            window.postGameTutorialDone = true;
            if (typeof saveGame === 'function') saveGame();
            window.closeDialogueView(false);
        };
        options.appendChild(button);
    }
};

// === ПЕРВАЯ ВСТРЕЧА С БАНДИТОМ ===

window.startBanditEncounter = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;

    if (diagScreen.parentElement !== document.body) {
        document.body.appendChild(diagScreen);
    }
    
    diagScreen.style.position = 'fixed';
    diagScreen.style.inset = '0';
    diagScreen.style.zIndex = '100000';
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.85)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    
    window.showBanditEncounterStep(1);
};

window.showBanditEncounterStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Румис";
    
    if (!options) return;
    options.innerHTML = '';

    if (step === 1) {
        let banditIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['bandit']) ? bossDialogueIcons['bandit'] : 'icons/mage_dialogue.png';
        window.setDialoguePortrait(banditIcon, '', '#8b0000');
        
        if (speaker) { speaker.innerText = 'Маг-бандит'; speaker.style.color = '#ff4d4d'; }
        if (text) text.innerText = 'Эй ты! Гони всё золото и артефакты, если хочешь жить! Король мертв, Избавители пропали — на этих пустошах теперь новые хозяева!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = '...'; 
        btn.onclick = () => window.showBanditEncounterStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#555555');
        
        if (speaker) { speaker.innerText = `${playerName} (Мысли)`; speaker.style.color = '#aaaaaa'; }
        if (text) text.innerHTML = '<i>(Хм... Мои предположения оказались верны. Центральная власть здесь окончательно пала. Что ж...)</i>';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showBanditEncounterStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if (speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if (text) text.innerText = 'Давай сразимся.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn glint-btn'; 
        btn.style.color = '#ff4d4d'; 
        btn.style.fontWeight = 'bold';
        btn.innerText = 'В бой!'; 
        btn.onclick = () => {
            const diagScreen = document.getElementById('dialogue-screen');
            if (diagScreen) {
                diagScreen.style.opacity = '0';
                setTimeout(() => {
                    diagScreen.style.display = 'none';
                    diagScreen.style.zIndex = '60';
                    if (typeof startBattle === 'function') introThenBattle('bandit','player');
                }, 400);
            }
        }; 
        options.appendChild(btn);
    }
};

// === РАННИЕ ДИАЛОГИ (ПРИЗРАК, СТАРОСТА, БАНДИТ) ===

window.startGhostAuthDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "linear-gradient(rgba(0, 0, 0, 0.9), rgba(0, 20, 40, 0.95))";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showGhostAuthStep(1);
};

window.showGhostAuthStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        let ghostIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['ghost']) ? bossDialogueIcons['ghost'] : 'icons/ghost_dialogue.jpg'; 
        window.setDialoguePortrait(ghostIcon, '', '#00ffff');
        
        if(speaker) { 
            speaker.innerText = 'Таинственный призрак'; 
            speaker.style.color = '#00ffff'; 
            speaker.style.textShadow = '0 0 10px rgba(0, 255, 255, 0.5)'; 
        }
        if(text) {
            text.innerText = 'Постой, Избавитель... Ты сделал первый шаг, очистив эти земли от скверны. Но твой путь долог. Хочешь ли ты, чтобы твои подвиги были навечно вписаны в Книгу Судеб? Это спасет твою душу от забвения при следующей потере сил.';
        }

        let btnAuth = document.createElement('button');
        btnAuth.className = 'dialogue-btn';
        btnAuth.style.color = '#ffd700';
        btnAuth.innerText = 'Вписать имя в Книгу Судеб (Награда)';
        btnAuth.onclick = () => {
            if (typeof authRewardClaimed !== 'undefined' && !authRewardClaimed) {
                if (typeof playerGold !== 'undefined') playerGold += 3000;
                if (typeof playerDiamonds !== 'undefined') playerDiamonds += 50;
                authRewardClaimed = true;
                if (typeof saveGame === 'function') saveGame();
                if (typeof updateResourceUI === 'function') updateResourceUI();
                window.showGhostAuthStep(2);
            } else {
                window.closeDialogueView();
            }
        };
        
        let btnLater = document.createElement('button'); 
        btnLater.className = 'dialogue-btn'; 
        btnLater.innerText = 'Я полагаюсь только на себя'; 
        btnLater.onclick = () => window.closeDialogueView();
        
        options.appendChild(btnAuth); 
        options.appendChild(btnLater);
    } 
    else if (step === 2) {
        if(text) {
            text.innerText = 'Свершилось. Твои силы теперь под защитой Древних. Прими этот дар: 3000 золотых и 50 алмазов помогут тебе в восстановлении Галмонда. Ступай...';
        }
        let btnExit = document.createElement('button'); 
        btnExit.className = 'dialogue-btn'; 
        btnExit.innerText = 'Продолжить путь'; 
        btnExit.onclick = () => window.closeDialogueView();
        options.appendChild(btnExit);
    }
};

window.startElderInterruptDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "linear-gradient(rgba(10, 15, 20, 0.52), rgba(5, 5, 10, 0.74)), url('img/village.webp') center/cover";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showElderInterruptStep(1);
};

window.showElderInterruptStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        let elderIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';
        window.setDialoguePortrait(elderIcon, '', '#a6a6a6');
        
        if(speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
        if(text) {
            text.innerText = 'Стой, Избавитель! Эти мертвецы... они другие. Из тумана выходят Павшие рыцари, закованные в броню. Тебе не выстоять против них голыми руками!';
        }
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Я справлюсь. Отойди.'; 
        btn.onclick = () => window.showElderInterruptStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        if(text) {
            text.innerText = 'Нет! Послушай старика. Без крепкой опоры за спиной у тебя ничего не выйдет. Нам нужно развить деревню, чтобы мы могли торговать, и ты смог покупать книги заклинаний и броню.';
        }
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'И как мне это сделать?'; 
        btn.onclick = () => window.showElderInterruptStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        if(text) {
            text.innerText = 'В лесах бродят дикие звери. Охоться на них. Шкуры, которые ты добудешь, приноси мне — я обменяю их на древесину и камень в соседних поселениях. Нам нужно отстроить Ратушу, а затем Лесопилку и Каменоломню.';
        }
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Хорошо. Я добуду шкуры.'; 
        btn.onclick = () => {
            beastHuntingUnlocked = true;
            if (typeof quests !== 'undefined' && !quests.find(q => q.id === 'q_elder_skins')) {
                quests.push({ id: 'q_elder_skins', type: 'give_skins', title: "Помощь старосте", desc: "Отдайте 3 шкуры зверей старосте для обмена.", target: 3, current: 0, rewardGold: 400, rewardXp: 50, icon: "icons/quest_elder_skins.png", emoji: "", claimed: false });
            }
            saveGame();
            const diagScreen = document.getElementById('dialogue-screen'); 
            if(diagScreen) diagScreen.style.opacity = '0';
            setTimeout(() => { 
                if(diagScreen) { 
                    diagScreen.style.display = 'none'; 
                    diagScreen.style.background = 'rgba(0, 0, 0, 0.7)'; 
                }
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>ОХОТА ОТКРЫТА!</b><br><small>Теперь вы можете охотиться на диких зверей в Главном меню, чтобы добывать Шкуры. Отстройте Ратушу во вкладке Домен!</small>`);
                }
            }, 500);
        }; 
        options.appendChild(btn);
    }
};

window.startUndeadLossDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "linear-gradient(rgba(10, 15, 20, 0.52), rgba(5, 5, 10, 0.74)), url('img/village.webp') center/cover";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showUndeadLossStep(1);
};

window.showUndeadLossStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        let elderIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';
        window.setDialoguePortrait(elderIcon, '', '#a6a6a6');
        
        if(speaker) { speaker.innerText = 'Перепуганный староста'; speaker.style.color = '#ccc'; }
        if(text) {
            text.innerText = 'Господин, вы еле живы! Я вовремя вас вытащил... Эти мертвецы слишком сильны. Но послушайте, когда местный дворянин бежал от некроманта, он бросил в ратуше старые магические фолианты!';
        }
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Показывай. Любая магия сейчас будет кстати.'; 
        btn.onclick = () => window.showUndeadLossStep(2); 
        options.appendChild(btn);
    } 
    else if (step === 2) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        
        let spellDesc = "";
        if (selectedClass === "Защитник") spellDesc = "Здесь описано заклинание Константа. Оно позволит пережить даже самый сокрушительный удар, сведя урон к единице.";
        else if (selectedClass === "Целитель") spellDesc = "Здесь описано заклинание Изгнание нежити. Это мощная светлая магия, способная оглушить мертвецов на несколько атак и сбить их концентрацию.";
        else if (selectedClass === "Аннигилятор") spellDesc = "Здесь описано заклинание Испепеление. Оно наносит колоссальный урон по нежити, обращая гнилую плоть в пепел.";
        else if (selectedClass === "Искуситель") spellDesc = "Здесь описано заклинание Контроль сознания. Оно заставит неразумную нежить нанести смертельный удар самой себе.";
        else if (selectedClass === "Друид") spellDesc = "Здесь описано заклинание Высвобождение. Оно позволит моему духу-спутнику обрушить впитанный урон обратно на врага, сбивая его с ног.";

        if(text) {
            text.innerText = '(Вы изучаете древнюю книгу, страницы которой светятся магическим светом...) ' + spellDesc;
        }
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Запомнить заклинание';
        btn.onclick = () => {
            playerHasLibrarySpell = true;
            saveGame();
            const diagScreen = document.getElementById('dialogue-screen'); 
            if(diagScreen) diagScreen.style.opacity = '0';
            setTimeout(() => { 
                if(diagScreen) { 
                    diagScreen.style.display = 'none'; 
                    diagScreen.style.background = 'rgba(0, 0, 0, 0.7)'; 
                }
                let libSpellName = (typeof ClassDictionary !== 'undefined' && ClassDictionary[selectedClass] && ClassDictionary[selectedClass].spells[2]) ? ClassDictionary[selectedClass].spells[2].name : "Тайное заклинание";
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Вы изучили заклинание: ${libSpellName}!</b><br><small>Оно появилось в вашей книге магии и доступно в бою.</small>`, typeof endBattleView === 'function' ? endBattleView : null);
                }
            }, 500);
        }; 
        options.appendChild(btn);
    }
};

window.startDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.7)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showDialogStep(1);
};

window.showDialogStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = ''; 

    if (step === 1) {
        let banditIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['bandit']) ? bossDialogueIcons['bandit'] : 'icons/mage_dialogue.png';
        window.setDialoguePortrait(banditIcon, '', '#8b0000');
        
        if(speaker) { speaker.innerText = 'Маг-бандит'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Черт! А ты силен! Откуда ты взялся в этих разоренных краях?';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Не слышал, что случилось вчера в столице?'; 
        btn.onclick = () => window.showDialogStep(2); 
        options.appendChild(btn);
    }
    else if (step === 2) {
        if(text) text.innerText = 'Да короля ассасины завалили. А Избавители, видимо, в таверне свои богатства пропивали, раз не спасли его. И толку от этой троицы теперь?';
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Схватить его за грудки'; 
        btn.onclick = () => window.showDialogStep(3); 
        options.appendChild(btn);
    }
    else if (step === 3) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Ничтожество! Как ты смеешь!';
        
        let btnKill = document.createElement('button'); 
        btnKill.className = 'dialogue-btn'; 
        btnKill.style.color = '#ff4d4d'; 
        btnKill.innerText = 'Убить бандита'; 
        btnKill.onclick = () => window.endDialogue('kill');
        
        let btnSpare = document.createElement('button'); 
        btnSpare.className = 'dialogue-btn'; 
        btnSpare.style.color = '#00ffcc'; 
        btnSpare.innerText = 'Пощадить бандита'; 
        btnSpare.onclick = () => window.endDialogue('spare');
        
        options.appendChild(btnKill); 
        options.appendChild(btnSpare);
    }
};

window.endDialogue = function(choice) {
    const options = document.getElementById('dlg-options'); 
    if(options) options.innerHTML = '';
    
    if (choice === 'kill') {
        banditKilled = true;
        playerApostasy = (typeof playerApostasy !== 'undefined' ? playerApostasy : 0) + 1;
        
        const blackScreen = document.getElementById('black-screen-ending');
        if(blackScreen) blackScreen.style.display = 'flex'; 
        setTimeout(() => { if(blackScreen) blackScreen.style.opacity = '1'; }, 50);
        
        setTimeout(() => { 
            if(blackScreen) blackScreen.style.opacity = '0'; 
            setTimeout(() => { 
                if(blackScreen) blackScreen.style.display = 'none'; 
                window.startRumisMonologue(); 
            }, 2000); 
        }, 4000);
    } else {
        banditKilled = false; 
        playerRighteousness = (typeof playerRighteousness !== 'undefined' ? playerRighteousness : 0) + 1;
        
        let port = document.getElementById('dlg-portrait'); 
        if(port) port.style.opacity = '0'; 
        
        let spk = document.getElementById('dlg-speaker'); 
        let pNameEl = document.getElementById('profile-player-name');
        if(spk) { 
            spk.innerText = pNameEl ? pNameEl.innerText : "Избавитель"; 
            spk.style.color = '#00b3ff'; 
        }
        let txt = document.getElementById('dlg-text'); 
        if(txt) txt.innerText = 'Молодец. Беги прочь отсюда и не возвращайся.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Смотреть, как он убегает...'; 
        btn.onclick = () => { 
            window.startRumisMonologue(); 
        }; 
        if(options) options.appendChild(btn);
    }
};

window.startRumisMonologue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.95)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showRumisMonologueStep(1);
};

window.showRumisMonologueStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';
    
    let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
    window.setDialoguePortrait(avFile, '', '#555555');

    if(speaker) { speaker.innerText = 'Избавитель (Мысли)'; speaker.style.color = '#aaaaaa'; }

    if (step === 1) {
        if(text) text.innerText = 'Он прав... Я спал, пока в столице лилась кровь. Я подвел своего короля и всё королевство.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showRumisMonologueStep(2); options.appendChild(btn);
    } else if (step === 2) {
        if(text) text.innerText = 'Имя «Румис» некогда вселяло надежду в сердца людей. Теперь оно означает лишь позор и абсолютный провал.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showRumisMonologueStep(3); options.appendChild(btn);
    } else if (step === 3) {
        if(text) text.innerText = 'Румис умер в ту ночь вместе с короной. Мне нужно похоронить своё прошлое.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00b3ff'; btn.innerText = 'Взять новое имя'; 
        btn.onclick = () => {
            let nScr = document.getElementById('name-screen'); 
            if(nScr) {
                nScr.style.zIndex = '2000'; 
                nScr.style.background = 'rgba(10, 10, 15, 0.95)';
                nScr.style.display = 'flex';
                setTimeout(() => { nScr.style.opacity = '1'; }, 50);
            }
        }; 
        options.appendChild(btn);
    }
};

window.unlockVillagePath = function() {
    banditDefeated = true;
    // Аудит 23.11: НЕ открываем домен здесь — он откроется только после
    // визита в деревню и разговора со старостой (townHallIntroDone).
    saveGame();
};
window.goToVillage = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "linear-gradient(rgba(10, 15, 20, 0.45), rgba(5, 5, 10, 0.72)), url('img/village.webp') center/cover";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    
    let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
    window.setDialoguePortrait(avFile, '', '#00b3ff');
    
    let spk = document.getElementById('dlg-speaker'); 
    let pNameEl = document.getElementById('profile-player-name');
    if(spk) { 
        spk.innerText = pNameEl ? pNameEl.innerText : "Герой"; 
        spk.style.color = '#00b3ff'; 
    }
    let txt = document.getElementById('dlg-text'); 
    if(txt) txt.innerText = 'Что ж. Разорение и разруха здесь повсюду. Надо попробовать начать новую жизнь.';
    
    const options = document.getElementById('dlg-options'); 
    if(options) options.innerHTML = '';
    
    let btn = document.createElement('button'); 
    btn.className = 'dialogue-btn'; 
    btn.innerText = 'Осмотреться';
    btn.onclick = () => { window.showTownHallStep(1); }; 
    if(options) options.appendChild(btn);
};

window.enterTownHall = function() {
    if (!banditDefeated) return; 
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "linear-gradient(rgba(10, 15, 20, 0.45), rgba(5, 5, 10, 0.72)), url('img/village.webp') center/cover";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    
    if (!townHallIntroDone) { 
        window.showTownHallStep(1); 
    } else { 
        window.showTownHallStep(3); 
    }
};

window.showTownHallStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        let elderIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';
        window.setDialoguePortrait(elderIcon, '', '#a6a6a6');
        
        if(speaker) { speaker.innerText = 'Перепуганный староста'; speaker.style.color = '#ccc'; }
        if(text) text.innerText = 'Г-господин! Вы живой?! Ох, святые угодники... Год назад... этот проклятый некромант... он поднял наших мертвецов! Превратил их в послушных солдат и начал набеги. Кто-то примкнул к этому безумцу от страха, кто-то сбежал... А я не могу. Всю жизнь деревню эту строил, каждую доску сам вытесывал. Как же я её брошу?';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Успокойся. Я всё исправлю.'; btn.onclick = () => window.showTownHallStep(2); options.appendChild(btn);
    } 
    else if (step === 2) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        
        let baseText = 'Я намерен восстановить эту деревню. И покончить с некромантом, потому что я Изба... нет, потому что по-другому нельзя. Мертвые должны упокоиться, а тот, кто совершил святотатство, должен познать мощь правосудия.';
        if (banditKilled) { 
            baseText += ' И я убью его за это. Без малейших сомнений.'; 
        } else { 
            baseText += ' Я найду его и заставлю ответить за содеянное. Накажу по всей строгости... правда, пока не решил, как именно.'; 
        }
        if(text) text.innerText = baseText;
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Приступить к восстановлению';
        btn.onclick = () => {
            townHallIntroDone = true; 
            saveGame();
            const diagScreen = document.getElementById('dialogue-screen'); 
            if(diagScreen) diagScreen.style.opacity = '0';
            setTimeout(() => { 
                if(diagScreen) { diagScreen.style.display = 'none'; diagScreen.style.background = 'rgba(0, 0, 0, 0.7)'; }
                if (typeof switchTab === 'function') switchTab('domain', document.getElementById('nav-btn-domain')); 
                if (typeof updateMainCards === 'function') updateMainCards();
            }, 500);
        }; 
        options.appendChild(btn);
    }
    else if (step === 3) {
        let elderIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';
        window.setDialoguePortrait(elderIcon, '', '#a6a6a6');
        
        if(speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
        if(text) text.innerText = 'Мы готовы к работе, господин Избавитель. Ждём ваших указаний по восстановлению зданий. Откройте вкладку Домен!';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Я зайду позже.';
        btn.onclick = () => {
            const diagScreen = document.getElementById('dialogue-screen'); 
            if(diagScreen) diagScreen.style.opacity = '0';
            setTimeout(() => { 
                if(diagScreen) { diagScreen.style.display = 'none'; diagScreen.style.background = 'rgba(0, 0, 0, 0.7)'; }
            }, 500);
        }; 
        options.appendChild(btn);
    }
};

// === ФИНАЛ ГЛАВЫ 1: ЦЕЛИТЕЛЬ И ПОДГОТОВКА К НЕКРОМАНТУ ===

window.startPostHealerDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.85)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);

    window.showPostHealerStep(1);
};

window.showPostHealerStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Это был последний. Похоже, у некроманта закончились марионетки.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Продолжить'; btn.onclick = () => window.showPostHealerStep(2); options.appendChild(btn);
    } else if (step === 2) {
        let elderIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';
        window.setDialoguePortrait(elderIcon, '', '#a6a6a6');
        
        if(speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
        if(text) text.innerText = 'Не расслабляйтесь, господин. Перед боем с ним вам лучше отточить свои навыки до максимума, иначе быть беде.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Я буду готов.'; 
        btn.onclick = () => {
            necromancerUnlocked = true;
            saveGame();
            window.closeDialogueView();
        }; 
        options.appendChild(btn);
    }
};

window.startPreNecromancerDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "linear-gradient(rgba(10, 15, 20, 0.9), rgba(20, 0, 0, 0.95))";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showPreNecromancerStep(1);
};

window.showPreNecromancerStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        let necroIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['necromancer']) ? bossDialogueIcons['necromancer'] : 'icons/necromage.jpg';
        window.setDialoguePortrait(necroIcon, '', '#8b0000');
        
        if(speaker) { speaker.innerText = 'Некромант'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Ты добрался до меня... Значит, целая когорта мертвецов не смогла остановить последнего из тех, кто ещё называет себя Избавителем.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Как тебя зовут?'; btn.onclick = () => window.showPreNecromancerStep(2); options.appendChild(btn);
    } else if (step === 2) {
        let necroIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['necromancer']) ? bossDialogueIcons['necromancer'] : 'icons/necromage.jpg';
        window.setDialoguePortrait(necroIcon, '', '#8b0000');
        if(speaker) { speaker.innerText = 'Некромант'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Имя? Какая в сущности разница. Избавителей больше нет. Значит, каждый волен решать сам, что ему делать.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Зачем ты делаешь это?'; btn.onclick = () => window.showPreNecromancerStep(3); options.appendChild(btn);
    } else if (step === 3) {
        let necroIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['necromancer']) ? bossDialogueIcons['necromancer'] : 'icons/necromage.jpg';
        window.setDialoguePortrait(necroIcon, '', '#8b0000');
        if(speaker) { speaker.innerText = 'Некромант'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Я делаю то, что считаю нужным. Когда старые клятвы сгнили, остаётся только самому выбрать, во что превратить свою силу.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Избавитель отвечает'; btn.onclick = () => window.showPreNecromancerStep(4); options.appendChild(btn);
    } else if (step === 4) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Ошибаешься. Потому что я... всё ещё Избавитель.';
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff4d4d'; btn.innerText = 'В бой!';
        btn.onclick = () => {
            necromancerIntroDone = true;
            window.necromancerIntroDone = true;
            window.forceNecromancerBattle = true;
            saveGame();
            const diagScreen = document.getElementById('dialogue-screen');
            if(diagScreen) diagScreen.style.opacity = '0'; 
            setTimeout(() => { 
                if(diagScreen) diagScreen.style.display = 'none'; 
                if (typeof window.unlockDialogueScroll === 'function') window.unlockDialogueScroll();
                // Прототип 24.11: Undertale-интро перед боем с Некромантом.
                // Последняя реплика перед боем — героя, поэтому фокус на игроке.
                // Бой поднимается под затемнением (onReady), а снимается оверлей
                // уже после того, как иконка прилетела в боевую позицию игрока.
                if (typeof window.playBattleIntro === 'function') {
                    window.playBattleIntro({ speaker: 'player', onReady: () => { if (typeof startBattle === 'function') startBattle('elite', true); } });
                } else if (typeof startBattle === 'function') startBattle('elite', true);
            }, 500);
        }; 
        options.appendChild(btn);
    }
};

