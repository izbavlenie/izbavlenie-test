// ==========================================
// ГЛАВА 2: РУИНЫ МИДЛОКА (js/story/story_chapter2.js)
// Арка Алисии, сюжет Жерара Лагара, выбор концовки
// и завершение второй главы.
// ==========================================

// === АЛИСИЯ И СЕРЕДИНА ИГРЫ ===

window.startGirlEncounterDialogue = function() {
    let pName = document.getElementById('profile-player-name') ? document.getElementById('profile-player-name').innerText : 'Герой';
    
    const dialog = [
        { 
            speaker: 'Незнакомка в доспехах', 
            text: "Стой, где стоишь! Твоя магия... она смердит тьмой. Ты заодно с тем Некромантом?", 
            icon: 'icons/alicia_helmet.png' 
        },
        { 
            speaker: pName, 
            text: "Опусти меч. Я только что упокоил этого духа.", 
            icon: (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg' 
        },
        { 
            speaker: 'Незнакомка в доспехах', 
            text: "Ложь! Светлые маги не бродят по руинам Мидлока в одиночку, выжигая всё на своём пути. Защищайся, чернокнижник!", 
            icon: 'icons/alicia_helmet.png' 
        }
    ];

    let step = 0;
    let dlgScreen = document.getElementById('dialogue-screen');

    if(dlgScreen) {
        dlgScreen.style.display = 'flex';
        dlgScreen.style.background = "rgba(0, 0, 0, 0.85)";
        setTimeout(() => { dlgScreen.style.opacity = '1'; }, 50);
    }
    
    function renderStep() {
        if (step >= dialog.length) {
            if(dlgScreen) dlgScreen.style.opacity = '0';
            setTimeout(() => {
                if(dlgScreen) dlgScreen.style.display = 'none';
                if (typeof startBattle === 'function') introThenBattle('girl','enemy','icons/alicia_helmet.png');
            }, 500);
            return;
        }
        let d = dialog[step];
        
        let glowColor = '#ffcccc';
        if (d.speaker === pName) glowColor = '#00b3ff';
        else if (d.icon.includes('angry')) glowColor = '#ff4d4d';
        else if (d.icon.includes('joy')) glowColor = '#ffccff';
        
        document.getElementById('dlg-speaker').innerText = d.speaker;
        document.getElementById('dlg-speaker').style.color = glowColor;
        document.getElementById('dlg-text').innerHTML = d.text;
        
        window.setDialoguePortrait(d.icon, '', glowColor);
        
        let optsEl = document.getElementById('dlg-options');
        optsEl.innerHTML = '';
        let btn = document.createElement('button');
        btn.className = 'dialogue-btn';
        btn.innerText = (step === dialog.length - 1) ? "Приготовиться к бою" : "Далее";
        btn.onclick = () => { step++; renderStep(); };
        optsEl.appendChild(btn);
    }
    renderStep();
};

window.startAliciaQuest = function() {
    window.aliciaQuestActive = true;
    window.spiritsKilledForAlicia = 0;
    if (typeof saveGame === 'function') saveGame();

    if (typeof showLootAlert === 'function') {
        showLootAlert(`<b>НОВОЕ ЗАДАНИЕ</b><br><br><b>Путь в Ирисмунд</b><br>Алисия согласилась провести меня в столицу через владения своего отца. Но сначала нужно добить остатки нежити в Мидлоке.<br><br>Цель: Уничтожить Тщедушных духов (${window.spiritsKilledForAlicia}/2)`, () => {
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof switchTab === 'function') switchTab('main', document.getElementById('nav-btn-main'));
        });
    }
};

window.startPostSpiritDialogue = function() {
    if (window.aliciaQuestActive) {
        window.spiritsKilledForAlicia = (window.spiritsKilledForAlicia || 0) + 1;
        
        if (window.spiritsKilledForAlicia >= 2) {
            window.aliciaQuestActive = false;
            if (typeof saveGame === 'function') saveGame();
            
            setTimeout(() => {
                if (typeof startBattle === 'function') startBattle('invoker', true);
            }, 500);

        } else {
            if (typeof saveGame === 'function') saveGame();
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>Дух уничтожен!</b><br><br>Прогресс задания Алисии: ${window.spiritsKilledForAlicia}/2`, () => {
                    if (typeof openSubTab === 'function') openSubTab('tab-main');
                    if (typeof updateMainCards === 'function') updateMainCards();
                });
            }
        }
        return; 
    }

    if (!window.girlEncounterDone) {
        window.startGirlEncounterDialogue();
    } else {
        window.startGirlPostBattleDialogue();
    }
};

window.startAliciaMidBattleDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.85)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showAliciaMidBattleStep(1);
};

window.showAliciaMidBattleStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_angry.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Избавитель, берегись! У этих духов огромный запас маны, и она восстанавливается с пугающей скоростью. Если она достигнет предела, они высвободят всю мощь и разорвут твой барьер!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'И что ты предлагаешь?!'; 
        btn.onclick = () => window.showAliciaMidBattleStep(2); options.appendChild(btn);
    } else if (step === 2) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Мои атаки едва пробивают его бесплотную форму!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Продолжить'; 
        btn.onclick = () => window.showAliciaMidBattleStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Делай как я! Я научу тебя сжигать их ману. Это особый талант — «Манаберн». Им может овладеть любой: и рыцарь, и друид, и искуситель! Сосредоточь свою волю и ударь прямо по его магическому ядру!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff00ff'; btn.innerText = 'Сосредоточиться (Изучить талант)'; 
        btn.onclick = () => {
            window.aliciaMidBattleDone = true;
            window.playerTalents = window.playerTalents || {};
            window.playerTalents.manaburn = true;
            if (typeof saveGame === 'function') saveGame();
            
            window.closeDialogueView(true);
            
            if (typeof showLootAlert === 'function') {
                showLootAlert(`<b>НОВЫЙ ТАЛАНТ: МАНАБЕРН</b><br><br>Вы научились сжигать ману врагам! Теперь в боях с духами над вашими заклинаниями будет появляться кнопка таланта.<br><br>Посмотреть все таланты можно во вкладке "Таланты" в меню Персонажа.`, () => {
                    if (typeof resumeBattle === 'function') resumeBattle();
                });
            } else {
                if (typeof resumeBattle === 'function') resumeBattle();
            }
        }; 
        options.appendChild(btn);
    }
};

// 10.12: поражение в бою с Незнакомкой тоже ведёт сюжет (раньше флаг ставила
// только победа, и игрок застревал на карточке «Сразиться» навсегда).
window.startGirlDefeatDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = 'rgba(0, 0, 0, 0.85)';
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showGirlDefeatStep(1);
};

window.showGirlDefeatStep = function(step) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    if (!options) return;
    options.innerHTML = '';
    const pName = document.getElementById('profile-player-name') ? document.getElementById('profile-player-name').innerText : 'Избавитель';
    const avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
    const btn = (label, next) => {
        let b = document.createElement('button'); b.className = 'dialogue-btn'; b.innerText = label;
        b.onclick = next; options.appendChild(b);
    };
    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_angry.png', '', '#ffcccc');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if (text) text.innerText = 'Тебе конец, преступник!';
        btn('...', () => window.showGirlDefeatStep(2));
    } else if (step === 2) {
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if (speaker) { speaker.innerText = pName; speaker.style.color = '#00b3ff'; }
        if (text) text.innerText = 'Подожди, не делай этого!';
        btn('...', () => window.showGirlDefeatStep(3));
    } else if (step === 3) {
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if (speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if (text) text.innerText = 'Постой-ка... Эта аура...';
        btn('...', () => window.showGirlDefeatStep(4));
    } else if (step === 4) {
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if (speaker) { speaker.innerText = pName; speaker.style.color = '#00b3ff'; }
        if (text) text.innerText = 'Я — Избавитель.';
        btn('...', () => {
            window.closeDialogueView(true);
            if (typeof window.startGirlPostBattleDialogue === 'function') window.startGirlPostBattleDialogue();
        });
    }
};

window.startGirlPostBattleDialogue = function() {
    let pName = document.getElementById('profile-player-name') ? document.getElementById('profile-player-name').innerText : 'Герой';
    
    const dialog = [
        { 
            speaker: pName, 
            text: "Постой... давай поговорим. Я не хочу сражаться.", 
            icon: (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg' 
        },
        { 
            speaker: 'Незнакомка в доспехах', 
            text: "Поговорить? После такой битвы? ...Фух. Ладно. Опускай оружие. Твоя магия... в ней нет смрада нежити. Кто ты такой?", 
            icon: 'icons/alicia_helmet.png' 
        },
        { 
            speaker: pName, 
            text: "Я... Избавитель. И мне нужно срочно вернуться в столицу.<br><br><i>(Я сглатываю ком в горле, отвожу взгляд. Король мёртв по моей вине, но признаваться в этом сейчас равносильно самоубийству. Пусть пока она видит во мне лишь уставшего путника).</i>", 
            icon: (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg' 
        },
        { 
            speaker: 'Алисия', 
            text: "Избавитель?! Настоящий?!<br><br><i>Суровый тон девушки мгновенно улетучивается. Она с восторгом смотрит на вас, опираясь на свой огромный двуручник, словно это не смертоносное оружие, а посох пастуха.</i><br><br>Какая удача! А я Алисия! Самопровозглашенная Охотница на Духов!", 
            icon: 'icons/alicia_joy.png' 
        },
        { 
            speaker: 'Алисия', 
            text: "Мой отец, граф Ирисмунд, правит Ирисмундом — это первый обитаемый город на востоке отсюда. Я сбежала из замка, чтобы очистить руины Мидлока от призраков и доказать, что тоже могу защищать королевство!", 
            icon: 'icons/alicia_helmet.png' 
        },
        { 
            speaker: pName, 
            text: "Ирисмунд... Значит, через него лежит путь в столицу? Ты поможешь мне туда добраться?", 
            icon: (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg' 
        },
        { 
            speaker: 'Алисия', 
            text: "Конечно! С огромной радостью! Избавитель в Ирисмунде — отец будет в шоке! Но... мы не можем уйти прямо сейчас.", 
            icon: 'icons/alicia_joy.png' 
        },
        { 
            speaker: 'Алисия', 
            text: "Здесь неподалёку бродит ещё парочка Тщедушных духов. Помоги мне уничтожить их, и тогда мы оба вернёмся в город с чувством полностью выполненного долга!", 
            icon: 'icons/alicia_helmet.png' 
        }
    ];

    let step = 0;
    let dlgScreen = document.getElementById('dialogue-screen');

    if(dlgScreen) {
        dlgScreen.style.display = 'flex';
        dlgScreen.style.background = "rgba(0, 0, 0, 0.85)";
        setTimeout(() => { dlgScreen.style.opacity = '1'; }, 50);
    }
    
    function renderStep() {
        if (step >= dialog.length) {
            if(dlgScreen) dlgScreen.style.opacity = '0';
            setTimeout(() => {
                if(dlgScreen) dlgScreen.style.display = 'none';
                window.startAliciaQuest();
            }, 500);
            return;
        }
        let d = dialog[step];
        
        let glowColor = '#ffcccc';
        if (d.speaker === pName) glowColor = '#00b3ff';
        else if (d.icon.includes('angry')) glowColor = '#ff4d4d';
        else if (d.icon.includes('joy')) glowColor = '#ffccff';
        
        document.getElementById('dlg-speaker').innerText = d.speaker;
        document.getElementById('dlg-speaker').style.color = glowColor;
        document.getElementById('dlg-text').innerHTML = d.text;
        
        window.setDialoguePortrait(d.icon, '', glowColor);
        
        let optsEl = document.getElementById('dlg-options');
        optsEl.innerHTML = '';
        let btn = document.createElement('button');
        btn.className = 'dialogue-btn';
        btn.innerText = (step === dialog.length - 1) ? "Приготовиться к бою" : "Далее";
        btn.onclick = () => { step++; renderStep(); };
        optsEl.appendChild(btn);
    }
    
    renderStep();
};

// === ПЕРВАЯ ВСТРЕЧА С ЖЕРАРОМ (ЗАКЛИНАТЕЛЬ МОГИЛ) ===

window.startInvokerMidBattleDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.95)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    
    window.showInvokerStep(1);
};

window.showInvokerStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    
    if(!options) return;
    options.innerHTML = '';

    let invokerIcon = 'icons/invoker.png';

    if (step === 1) {
        window.setDialoguePortrait(invokerIcon, '', '#8b0000');
        if(speaker) { speaker.innerText = 'Заклинатель Могил'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Духи Мидлока должны освободиться. А вы, слепцы, лишь погружаете их в новый цикл перерождений каждым своим нелепым ударом.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Кто ты?! И что ты со мной сделал?'; 
        btn.onclick = () => window.showInvokerStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Я не могу пошевелиться...';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Продолжить'; 
        btn.onclick = () => window.showInvokerStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait(invokerIcon, '', '#8b0000');
        if(speaker) { speaker.innerText = 'Заклинатель Могил'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Я хочу разорвать этот порочный круг боли. И так как вы с дочкой старого хрыча не отступите от своих глупых амбиций, выход у меня один... убить вас обоих.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = '(Попытаться вырваться из паралича)'; 
        btn.onclick = () => window.showInvokerStep(4); 
        options.appendChild(btn);
    } else if (step === 4) {
        if(speaker) { speaker.innerText = 'Заклинатель Могил'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Скоро увидимся. Когда вы будете готовы умереть.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.style.color = '#ff0000'; 
        btn.innerText = '...'; 
        btn.onclick = () => {
            window.endInvokerBattle();
        }; 
        options.appendChild(btn);
    }
};

window.endInvokerBattle = function() {
    window.invokerEncountered = true;
    window.aliciaWaitingInMidlock = true;
    if(typeof saveGame === 'function') saveGame();
    
    window.startPostInvokerAliciaDialogue();
};

window.startPostInvokerAliciaDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "rgba(0, 0, 0, 0.85)";
        diagScreen.style.opacity = '1';
    }
    window.showPostInvokerAliciaStep(1);
};

window.showPostInvokerAliciaStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Избавитель! Ты цел?! Я видела мощнейший всплеск темной энергии и бросилась сюда!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Он парализовал меня одной мыслью...'; 
        btn.onclick = () => window.showPostInvokerAliciaStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Какой-то человек в темных одеждах. Он сказал, что мы мешаем духам освободиться, и пообещал убить нас.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Продолжить'; 
        btn.onclick = () => window.showPostInvokerAliciaStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Темные одежды? Печать ворона на рукаве? ...О боги. Это Жерар Лагар. Заклинатель Могил. Он изгой Ордена, его магическая сила просто чудовищна. То, что он не убил тебя на месте — настоящее чудо.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Что нам делать?'; 
        btn.onclick = () => {
            window.closeDialogueView(false);
        }; 
        options.appendChild(btn);
    }
};

window.startAliciaCenterDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.85)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showAliciaCenterStep(1);
};

window.showAliciaCenterStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Слушай, если мы снова столкнемся с Лагаром в таком состоянии, нам конец. Мы слишком слабы.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'У тебя есть план?'; 
        btn.onclick = () => window.showAliciaCenterStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Да. В самом центре Мидлока обитают Духи-аристократы. Их эктоплазма хранит огромную древнюю силу. Если мы их уничтожим, мы сможем поглотить её и стать сильнее!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff00ff'; btn.innerText = 'Звучит опасно. Вперед!'; 
        btn.onclick = () => {
            window.aliciaWaitingInMidlock = false;
            window.midlockCenterUnlocked = true;
            // Кристалл связи оживает: староста пытается дозвониться до Избавителя.
            window.elderCrystalCallReceived = true;
            if (typeof elderCrystalCallReceived !== 'undefined') elderCrystalCallReceived = true;
            if (typeof saveGame === 'function') saveGame();
            window.closeDialogueView();
            if (typeof updateMainCards === 'function') updateMainCards();
        }; 
        options.appendChild(btn);
    }
};

window.startElderAmuletDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.classList.add('crystal-call'); // звонок: не прижимать окно к низу экрана
    // Возврат экрана диалога на родное место в хабе (если обычный диалог
    // поднимал его в <body> по стандарту «окно у низа экрана»).
    if (window.__dlgHomeParent && diagScreen.parentElement !== window.__dlgHomeParent) {
        window.__dlgHomeParent.insertBefore(diagScreen, window.__dlgHomeNext || null);
        diagScreen.style.position = ''; diagScreen.style.top = ''; diagScreen.style.left = '';
        diagScreen.style.width = ''; diagScreen.style.height = ''; diagScreen.style.zIndex = '';
    }
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.85)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showElderAmuletStep(1);
};

window.showElderAmuletStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if(speaker) { speaker.innerText = 'Староста (через кристалл)'; speaker.style.color = '#ccc'; }
        if(text) text.innerText = 'Избавитель! Ты слышишь меня? Кристалл связи, что я дал тебе в деревне, запульсировал древней магией! Я слышу тебя — и теперь могу звать тебя, когда угодно.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Да, староста, я слышу тебя. Что происходит?'; 
        btn.onclick = () => window.showElderAmuletStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if(speaker) { speaker.innerText = 'Староста (через кристалл)'; speaker.style.color = '#ccc'; }
        if(text) text.innerText = 'Аристократы в центре Мидлока слишком опасны, их аура страха убьёт тебя без должной подготовки! Но я активировал тебе амулет возврата — попроси у него, и он перенесёт тебя в безопасную деревню.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Зачем мне возвращаться?'; 
        btn.onclick = () => window.showElderAmuletStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/elder.png', '', '#a6a6a6');
        if(speaker) { speaker.innerText = 'Староста (через кристалл)'; speaker.style.color = '#ccc'; }
        if(text) text.innerText = 'В окрестностях деревни всё ещё полно диких зверей. Охота на них принесёт тебе ресурсы, на которых можно заработать много золота для покупки мощной экипировки в местном магазине! Возвращайся, наберись сил, купи защиту от страха, и только потом штурмуй центр!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Спасибо за совет, староста. Я понял.'; 
        btn.onclick = () => {
            window.elderAmuletDialogueDone = true;
            if (typeof saveGame === 'function') saveGame();
            window.closeDialogueView(true); 
            if (typeof updateShopUI === 'function') updateShopUI();
        }; 
        options.appendChild(btn);
    }
};

window.startAliciaCrystalDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(!diagScreen) return;
    diagScreen.classList.add('crystal-call'); // звонок: не прижимать окно к низу экрана
    if (window.__dlgHomeParent && diagScreen.parentElement !== window.__dlgHomeParent) {
        window.__dlgHomeParent.insertBefore(diagScreen, window.__dlgHomeNext || null);
        diagScreen.style.position = ''; diagScreen.style.top = ''; diagScreen.style.left = '';
        diagScreen.style.width = ''; diagScreen.style.height = ''; diagScreen.style.zIndex = '';
    }
    diagScreen.style.display = 'flex';
    diagScreen.style.background = "rgba(0, 0, 0, 0.9)";
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    window.showAliciaCrystalStep(1);
};

window.showAliciaCrystalStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_joy.png', '', '#ffccff');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffccff'; }
        if(text) text.innerText = 'Избавитель! Ты одолел их! Трех аристократов подряд! Это просто невероятно!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Что ты узнала?'; 
        btn.onclick = () => window.showAliciaCrystalStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Пока ты отвлекал их, я исследовала руины. И я нашла её. Причину их бессмертия. Это Кристалл Оков. Он сдерживает призраков в Мидлоке и одновременно постоянно питает их силой.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Если мы его уничтожим...'; 
        btn.onclick = () => window.showAliciaCrystalStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Мы не можем его уничтожить. Но если ты запечатаешь Кристалл в другом измерении с помощью своей магии, призраки лишатся источника сил. Мы сможем легко их добить!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc'; btn.innerText = 'Тогда выдвигаемся немедленно.'; 
        btn.onclick = () => window.showAliciaCrystalStep(4); options.appendChild(btn);
    } else if (step === 4) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = '(Я уверенно киваю, готовясь к новому марш-броску. Но внезапно воздух наполняется леденящим гулом...)';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Что за...'; 
        btn.onclick = () => window.showAliciaCrystalStep(5); options.appendChild(btn);
    } else if (step === 5) {
        window.setDialoguePortrait('icons/alicia_angry.png', '', '#ff4d4d');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'БЕРЕГИСЬ!! Что это за чудовище?! А-а-агх!! (Алисия получает сокрушительный удар и теряет сознание)';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff0000'; btn.innerText = 'Защищаться!'; 
        btn.onclick = () => {
            const diagScreen = document.getElementById('dialogue-screen');
            if(diagScreen) diagScreen.style.opacity = '0';
            setTimeout(() => {
                if(diagScreen) diagScreen.style.display = 'none';
                if (typeof startBattle === 'function') introThenBattle('bloodsucker','enemy');
            }, 500);
        }; 
        options.appendChild(btn);
    }
};

window.startPostBloodsuckerDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "rgba(0, 0, 0, 0.9)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    }
    window.showPostBloodsuckerStep(1);
};

window.showPostBloodsuckerStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Избавитель... Ты цел! Я думала, нам конец. Спасибо тебе...';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Всё позади. Мы справились.'; 
        btn.onclick = () => window.showPostBloodsuckerStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/gerard_rage.webp', '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Почему... ПОЧЕМУ ВЫ НИКАК НЕ ОСТАВИТЕ ДУХОВ В ПОКОЕ?!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Лагар! Что тебе нужно?!'; 
        btn.onclick = () => window.showPostBloodsuckerStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/gerard_fanatic.webp', '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Я не дам вам запечатать кристалл. Моя цель — раскрыть его силу полностью. Разорвать оковы и освободить всех духов Мидлока раз и навсегда!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostBloodsuckerStep(4); 
        options.appendChild(btn);
    } else if (step === 4) {
        window.setDialoguePortrait('icons/alicia_angry.png', '', '#ff4d4d');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Ты безумец! Это принесёт погибель всему королевству! Ирисмунд находится совсем рядом, он падёт первым!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostBloodsuckerStep(5); 
        options.appendChild(btn);
    } else if (step === 5) {
        window.setDialoguePortrait('icons/gerard_mock.webp', '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Королевству? (Лагар холодно смеётся). После убийства вашего короля и исчезновения Избавителей, это королевство уже ничто не спасёт. Мне не нужен трон, девчонка. Я лишь констатирую факт.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostBloodsuckerStep(6); 
        options.appendChild(btn);
    } else if (step === 6) {
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = '(Невидимая сила вырывает Кристалл Оков из рук Алисии. Он взмывает в воздух и ложится прямо в ладонь Лагара).';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Верни кристалл!'; 
        btn.onclick = () => window.showPostBloodsuckerStep(7); 
        options.appendChild(btn);
    } else if (step === 7) {
        window.setDialoguePortrait('icons/gerard_proud.webp', '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Я буду ждать тебя на вершине Ратуши Мидлока, Избавитель. Я дам тебе шанс в честном бою понять, что все твои усилия абсолютно тщетны.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = '(Лагар растворяется в черном дыме)'; 
        btn.onclick = () => window.showPostBloodsuckerStep(8); 
        options.appendChild(btn);
    } else if (step === 8) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = '(Алисия оседает на землю, обхватив голову руками). Всё бесполезно... Он забрал кристалл. Жерара нам ни за что не одолеть... Мы проиграли.';
        
        let btnComfort = document.createElement('button'); 
        btnComfort.className = 'dialogue-btn'; 
        btnComfort.style.color = '#00ffcc';
        btnComfort.innerText = 'Утешить Алисию (+ Праведность)'; 
        btnComfort.onclick = () => window.makeGerardChoice('comfort'); 
        
        let btnIgnore = document.createElement('button'); 
        btnIgnore.className = 'dialogue-btn'; 
        btnIgnore.style.color = '#ff4d4d';
        btnIgnore.innerText = 'Проигнорировать её слёзы (+ Отступничество)'; 
        btnIgnore.onclick = () => window.makeGerardChoice('ignore'); 
        
        options.appendChild(btnComfort); 
        options.appendChild(btnIgnore);
    }
};

window.makeGerardChoice = function(choice) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    options.innerHTML = '';

    if (choice === 'comfort') {
        playerRighteousness = (typeof playerRighteousness !== 'undefined' ? playerRighteousness : 0) + 1;
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if(text) {
            text.innerText = 'Ты прав... Сдаваться нельзя. Знаешь, этих призраков в Мидлоке пыталась успокоить моя мама. Но она не успела завершить их историю... Поэтому я должна завершить её дело. Пойдем к Ратуше!';
        }
    } else {
        playerApostasy = (typeof playerApostasy !== 'undefined' ? playerApostasy : 0) + 1;
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(text) {
            text.innerText = '(Алисия всхлипывает, затем медленно, подавленно поднимается). Ты жестокий, Избавитель... Но ты прав. Нам всё равно нужно добраться до Ратуши. Иначе все наши усилия и вправду пропадут зря.';
        }
    }

    let btn = document.createElement('button'); 
    btn.className = 'dialogue-btn'; 
    btn.innerText = 'Завершить разговор'; 
    btn.onclick = () => {
        window.gerardTownHallUnlocked = true;
        if (typeof saveGame === 'function') saveGame();
        window.closeDialogueView(false);
    }; 
    options.appendChild(btn);
};

// === ФИНАЛ: РАТУША, ИЛЛЮЗИИ И ЖЕРАР ===

window.startGerardMindDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "radial-gradient(circle, #2a0000 0%, #000 100%)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    }
    window.showGerardMindStep(1);
};

window.showGerardMindStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';

    window.setDialoguePortrait('icons/gerard_mock.webp', '', '#8b0000');
    if(speaker) { speaker.innerText = 'Голос в голове (Жерар Лагар)'; speaker.style.color = '#ff4d4d'; }

    if (step === 1) {
        if(text) text.innerText = 'Вот как всё просто: стоит перед Избавителем поставить "страшного врага для королевства", дать ему грозное имя, придумать страшную внешность, так всё... даже не вступая в диалог, Избавитель несётся со всех ног убивать врага.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showGerardMindStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        if(text) text.innerText = 'А если завтра врагом, которого "обязательно надо убить", будут твои близкие? Ах да, у Избавителей же не может быть семьи и друзей, они же такие особенные!!!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showGerardMindStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        if(text) text.innerText = 'Или это не так, и Алисия — всё-таки близкий человек для Избавителя? В таком случае, ты тоже её убьёшь?';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.style.color = '#ff4d4d';
        btn.innerText = 'Замолкни!'; 
        btn.onclick = () => window.showGerardMindStep(4); 
        options.appendChild(btn);
    } else if (step === 4) {
        if(text) text.innerText = '(Жерар холодно смеётся). Какой же ты жалкий.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = '...'; 
        btn.onclick = () => {
            if (typeof window.startCultistCorpseScene === 'function') {
                window.startCultistCorpseScene();
            }
        }; 
        options.appendChild(btn);
    }
};

window.startCultistCorpseScene = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) diagScreen.style.opacity = '0';
    
    setTimeout(() => {
        if(diagScreen) diagScreen.style.display = 'none';
        
        setTimeout(() => {
            let bs = document.getElementById('black-screen-ending');
            if (bs) {
                bs.innerHTML = ''; 
                bs.style.display = 'flex';
                bs.style.opacity = '1';
            }
            setTimeout(() => {
                let eName = document.getElementById('battle-enemy-name');
                if (eName) eName.innerText = "Труп крестьянина";
                let eIcon = document.getElementById('battle-enemy-icon-container');
                if (eIcon) {
                    eIcon.innerHTML = `<img src="icons/peasant_corpse.png" class="icon-no-frame" onerror="this.style.display='none';" style="width: 100%; height: 100%; object-fit: cover; transform: scale(1.05); border-radius: 8px;">`;
                    eIcon.style.border = 'none';
                    eIcon.style.background = 'transparent';
                    eIcon.style.boxShadow = '0 0 15px #333';
                }

                if (bs) bs.style.opacity = '0';
                setTimeout(() => {
                    if (bs) bs.style.display = 'none';
                    
                    setTimeout(() => {
                        if (typeof window.showGerardVoiceOver === 'function') {
                            window.showGerardVoiceOver();
                        }
                    }, 4500); 
                    
                }, 1000); 
            }, 1000); 
        }, 500); 
    }, 500);
};

window.showGerardVoiceOver = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "rgba(0,0,0,0.9)";
        diagScreen.style.opacity = '1';
    }

    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    options.innerHTML = '';

    window.setDialoguePortrait('icons/gerard_cynic.webp', '', '#8b0000');
    if(speaker) { speaker.innerText = 'Жерар Лагар (Телепатия)'; speaker.style.color = '#ff4d4d'; }
    if(text) text.innerText = 'Не волнуйся, Избавитель, я не настолько жесток. Этот парень давно был мертв, я просто применил свои навыки некромантии, хотя и ненавижу эту магию. Я жду тебя на вершине, "герой".';
    
    let btn = document.createElement('button'); 
    btn.className = 'dialogue-btn'; 
    btn.innerText = '...'; 
    btn.onclick = () => {
        window.townHallIllusionDone = true;
        if(typeof saveGame === 'function') saveGame();
        window.closeDialogueView(false); 
    }; 
    options.appendChild(btn);
};

window.startGerardBossDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "radial-gradient(circle, #2a0000 0%, #000 100%)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    }
    window.showGerardBossStep(1);
};

window.showGerardBossStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';

    // Аудит 28.11: эмоции Жерара — уверенность при встрече, фанатизм перед боем.
    let invokerIcon = step === 3 ? 'icons/gerard_fanatic.webp' : 'icons/gerard_proud.webp';
    let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';

    if (step === 1) {
        window.setDialoguePortrait(invokerIcon, '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Ты всё-таки пришёл. Упрямство, достойное лучшего применения.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showGerardBossStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Верни кристалл, Лагар. Это зашло слишком далеко.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showGerardBossStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait(invokerIcon, '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = 'Я покажу тебе, кто здесь настоящий Избавитель. Я принесу в жертву свою плоть, чтобы это сияние освободило их всех!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.style.color = '#ff0000';
        btn.innerText = '(Сразиться)'; 
        btn.onclick = () => {
            window.closeDialogueView(true);
            if (typeof startBattle === 'function') introThenBattle('gerard_boss','enemy');
        }; 
        options.appendChild(btn);
    }
};

window.startGerardFakeoutDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "rgba(0, 0, 0, 0.9)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    }
    window.showGerardFakeoutStep(1);
};

window.showGerardFakeoutStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/gerard_rage.webp', '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар (0 ХП)'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = '(Он выплевывает кровь и смеётся). Ты боишься этой битвы, Избавитель... Как боялся и всех битв до этого. Даже если я умру, я заберу тебя с собой!';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = '...'; 
        btn.onclick = () => window.showGerardFakeoutStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_helmet.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Стой! Избавитель, подожди!';
        
        let btnA = document.createElement('button'); 
        btnA.className = 'dialogue-btn'; 
        btnA.style.color = '#00ffcc';
        btnA.innerText = 'Послушать Алисию'; 
        btnA.onclick = () => window.chooseListenToAlicia(); 
        
        let btnB = document.createElement('button'); 
        btnB.className = 'dialogue-btn'; 
        btnB.style.color = '#ff4d4d';
        btnB.innerText = 'Освободиться из пут'; 
        btnB.onclick = () => window.chooseBreakFree(); 
        
        options.appendChild(btnA);
        options.appendChild(btnB);
    }
};

window.chooseListenToAlicia = function() {
    window.gerardEnding = 'good';
    window.showListenFlowStep(1);
};

window.showListenFlowStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    if(!options) return;
    options.innerHTML = '';

    if (step === 1) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Я знаю о тебе из её писем... Моя мама говорила о тебе как о друге. Ты работал вместе с ней, любил её, но она выбрала моего отца, графа Ирисмунда. И она не переставала тебе верить — даже когда перестала писать тебе.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showListenFlowStep(2); 
        options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/gerard_cynic.webp', '', '#8b0000');
        if(speaker) { speaker.innerText = 'Жерар Лагар'; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = '(Смеётся). Твоя мать была слепой идеалисткой. Я никогда её по-настоящему не любил. Когда в Мидлоке началась катастрофа, она попыталась успокоить призраков — не понимая, что их нельзя успокоить. Их можно только отпустить. Или взять их силу себе.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showListenFlowStep(3); 
        options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait('icons/gerard_fanatic.webp', '', '#8b0000');
        if(text) text.innerText = 'Я убил её. Но Кристалл мог раскрыть свою силу только рядом с её кровью... Я терпеливо ждал тебя, Алисия. Я позволил тебе найти Кристалл, и только этот Избавитель всё испортил.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.innerText = 'Далее'; 
        btn.onclick = () => window.showListenFlowStep(4); 
        options.appendChild(btn);
    } else if (step === 4) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = '...Я поняла это уже давно.';
        
        let btn = document.createElement('button'); 
        btn.className = 'dialogue-btn'; 
        btn.style.color = '#00ffcc';
        btn.innerText = '(Алисия стреляет из лука)'; 
        btn.onclick = () => {
            window.closeDialogueView(true);
            // 11.12: после стрелы Алисии боевое состояние Жерара оставалось active
            // и висело в фоне всю катсцену хорошей концовки.
            if (window.battleState) {
                window.battleState.active = false;
                window.battleState.ended = true;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            }
            if (typeof window.startGerardCutsceneA === 'function') {
                window.startGerardCutsceneA();
            }
        }; 
        options.appendChild(btn);
    }
};

window.chooseBreakFree = function() {
    window.gerardEnding = 'bad';
    window.closeDialogueView(true);

    if (window.battleState) {
        // Оставляем Жерару ровно 1 HP для добивания
        window.battleState.enemyMaxHp = 1;
        window.battleState.enemyHp = 1;

        // Снимаем контроль с Румиса
        window.battleState.playerParalyzed = false;
        window.battleState.playerFear = 0;

        // Включаем ярость, чтобы combat_end.js понял: это финал, а не повторный диалог
        window.battleState.gerardRageMode = true;

        if (typeof window.logBattle === 'function') {
            window.logBattle('<b>Вы вырвались из пут!</b> Жерар на последнем издыхании — добейте его!', '#ff4d4d');
        }

        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        if (typeof window.resumeBattle === 'function') window.resumeBattle();
    }
};;

// === ХОРОШАЯ КОНЦОВКА (Катсцена A) ===
window.startGerardCutsceneA = function() {
    let hub = document.getElementById('game-hub'); if(hub) hub.style.opacity = '0';
    let tabB = document.getElementById('tab-battle'); if (tabB) tabB.style.display = 'none';
    
    setTimeout(() => {
        if(hub) hub.style.display = 'none';
        const storyContainer = document.getElementById('story-container');
        if(storyContainer) storyContainer.style.display = 'flex';
        
        window.currentIndex = 0;
        window.activeCutscene = 'gerard_a'; 
        window.showGerardASlide();
    }, 1000);
};

window.showGerardASlide = function() {
    if (typeof window.gerardEndDataA === 'undefined') return;
    if (window.currentIndex >= window.gerardEndDataA.length) { 
        const storyContainer = document.getElementById('story-container');
        if(storyContainer) storyContainer.style.display = 'none';
        
        let hub = document.getElementById('game-hub');
        if(hub) {
            hub.style.display = 'flex';
            hub.style.opacity = '1';
        }
        
        // Катсцена завершена: без сброса чекпоинт 'gerard_a' остаётся в сейве
        // и после перезагрузки заново открывает пост-диалог с наградой.
        window.activeCutscene = null;
        window.startPostCutsceneADialogue();
        return; 
    }
    
    const currentSlide = window.gerardEndDataA[window.currentIndex];
    // Аудит 23.11: единый рендер слайда — сбрасывает раскладку «книги»
    // (картинка слева, текст справа) после любого полноэкранного слайда.
    if (typeof window.renderStorySlide === 'function') window.renderStorySlide(currentSlide);
};

window.startPostCutsceneADialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "rgba(0, 0, 0, 0.9)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    }
    window.showPostCutsceneAStep(1);
};

window.showPostCutsceneAStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';
    let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';

    if (step === 1) {
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = 'Неужели духи... уничтожены?';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostCutsceneAStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_joy.png', '', '#ffccff');
        if(speaker) { speaker.innerText = 'Алисия (с легкой улыбкой)'; speaker.style.color = '#ffccff'; }
        if(text) text.innerText = 'Нет. Они просто... Перестали быть привязанными к этому миру. Они наконец-то свободны.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostCutsceneAStep(3); options.appendChild(btn);
    } else if (step === 3) {
        if(text) text.innerText = 'Знаешь, моя мама всегда верила, что магию можно использовать во благо. А отец... граф Ирисмунд видел в ней только угрозу после того, что случилось с мамой. Он и слышать о Жераре не хотел — но изгнать его силой не пытался. Мама ушла к Жерару сама, чтобы всё исправить.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostCutsceneAStep(4); options.appendChild(btn);
    } else if (step === 4) {
        if(text) text.innerText = 'Но ты доказал, что мама была права. Давай отправимся в Ирисмунд. Нам нужно перевести дух, а отцу придётся выслушать нас.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#00ffcc'; btn.innerText = 'Отправиться в Ирисмунд'; 
        btn.onclick = () => {
            window.closeDialogueView(true);
            window.finishGerardArc();
        }; 
        options.appendChild(btn);
    }
};

// === ПЛОХАЯ КОНЦОВКА (Катсцена B) ===
window.startGerardDefeatDialogue = function() {
    let hub = document.getElementById('game-hub'); if(hub) hub.style.opacity = '0';
    let tabB = document.getElementById('tab-battle'); if (tabB) tabB.style.display = 'none';
    
    if (!document.getElementById('shake-style')) {
        let style = document.createElement('style');
        style.id = 'shake-style';
        style.innerHTML = `@keyframes screenShake { 0% { transform: translate(2px, 2px) rotate(0deg); } 10% { transform: translate(-2px, -3px) rotate(-1deg); } 20% { transform: translate(-4px, 0px) rotate(1deg); } 30% { transform: translate(4px, 3px) rotate(0deg); } 40% { transform: translate(2px, -2px) rotate(1deg); } 50% { transform: translate(-2px, 3px) rotate(-1deg); } 60% { transform: translate(-4px, 2px) rotate(0deg); } 70% { transform: translate(4px, 2px) rotate(-1deg); } 80% { transform: translate(-2px, -2px) rotate(1deg); } 90% { transform: translate(2px, 3px) rotate(0deg); } 100% { transform: translate(2px, -3px) rotate(-1deg); } }`;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        if(hub) hub.style.display = 'none';
        const storyContainer = document.getElementById('story-container');
        if(storyContainer) {
            storyContainer.style.display = 'flex';
            storyContainer.style.animation = "screenShake 0.4s infinite";
            setTimeout(() => { storyContainer.style.animation = "none"; }, 1500);
        }
        
        window.currentIndex = 0;
        window.activeCutscene = 'gerard_b'; 
        window.showGerardBSlide();
    }, 1000);
};

window.showGerardBSlide = function() {
    if (typeof window.gerardEndDataB === 'undefined') return;
    if (window.currentIndex >= window.gerardEndDataB.length) { 
        const storyContainer = document.getElementById('story-container');
        if(storyContainer) storyContainer.style.display = 'none';
        
        let hub = document.getElementById('game-hub');
        if(hub) {
            hub.style.display = 'flex';
            hub.style.opacity = '1';
        }
        
        // Катсцена завершена: без сброса чекпоинт 'gerard_b' остаётся в сейве
        // и после перезагрузки заново открывает пост-диалог с наградой.
        window.activeCutscene = null;
        window.startPostCutsceneBDialogue();
        return; 
    }
    
    const currentSlide = window.gerardEndDataB[window.currentIndex];
    // Аудит 23.11: единый рендер слайда — сбрасывает раскладку «книги»
    // (картинка слева, текст справа) после любого полноэкранного слайда.
    if (typeof window.renderStorySlide === 'function') window.renderStorySlide(currentSlide);
};

window.startPostCutsceneBDialogue = function() {
    const diagScreen = document.getElementById('dialogue-screen');
    if(diagScreen) {
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "radial-gradient(circle, #2a0000 0%, #000 100%)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);
    }
    window.showPostCutsceneBStep(1);
};

window.showPostCutsceneBStep = function(step) {
    const speaker = document.getElementById('dlg-speaker'); 
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options'); 
    let pNameEl = document.getElementById('profile-player-name');
    const playerName = pNameEl ? pNameEl.innerText : "Герой";
    if(!options) return;
    options.innerHTML = '';
    let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';

    if (step === 1) {
        window.setDialoguePortrait(avFile, '', '#ff4d4d');
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#ff4d4d'; }
        if(text) text.innerText = '(Сырая магия, которую я так долго сознательно подавлял, вырвалась из-под контроля. Она струится по моим венам, требуя уничтожить и стереть в порошок всё, что осталось живым...)';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostCutsceneBStep(2); options.appendChild(btn);
    } else if (step === 2) {
        window.setDialoguePortrait('icons/alicia_angry.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия (в ужасе)'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Избавитель!! Остановись!! Хватит!! Умоляю!!';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostCutsceneBStep(3); options.appendChild(btn);
    } else if (step === 3) {
        window.setDialoguePortrait(avFile, '', '#00b3ff');
        if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
        if(text) text.innerText = '(Услышав её крик, я с огромным трудом подавляю гнев и возвращаю контроль над собой. Тьма в моих глазах неохотно отступает.)';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
        btn.onclick = () => window.showPostCutsceneBStep(4); options.appendChild(btn);
    } else if (step === 4) {
        window.setDialoguePortrait('icons/alicia_sad.png', '', '#ffcccc');
        if(speaker) { speaker.innerText = 'Алисия (подавленно)'; speaker.style.color = '#ffcccc'; }
        if(text) text.innerText = 'Всё кончено... Ты их просто стёр. Давай... давай просто уйдем отсюда. Ирисмунд... мой отец должен нас принять.';
        
        let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.style.color = '#ff4d4d'; btn.innerText = 'Молча направиться в Ирисмунд'; 
        btn.onclick = () => {
            window.closeDialogueView(true);
            window.finishGerardArc();
        }; 
        options.appendChild(btn);
    }
};

// === ЗАВЕРШЕНИЕ АРКИ МИДЛОКА ===
window.finishGerardArc = function() {
    if (window.gerardDefeated) {
        if (typeof endBattleView === 'function') endBattleView();
        return;
    }
    window.gerardDefeated = true;
    if(typeof playerGold !== 'undefined') playerGold += 5000;
    if(typeof gainXp === 'function') gainXp(2000);
    if(typeof saveGame === 'function') saveGame();
    if(typeof updateResourceUI === 'function') updateResourceUI();
    
    const hub = document.getElementById('game-hub');
    if(hub) {
        hub.style.display = 'flex';
        hub.style.opacity = '1';
    }
    
    if (typeof showLootAlert === 'function') {
        showLootAlert(`<b>ЖЕРАР ЛАГАР ПОВЕРЖЕН!</b><br>Глава 2 завершена.<br><br>Награда:<br>5000 Золота<br>2000 XP`, () => {
            if (typeof endBattleView === 'function') endBattleView();
        });
    } else {
        if (typeof endBattleView === 'function') endBattleView();
    }
};
