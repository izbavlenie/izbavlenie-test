// ============================================================================
// ПОБОЧНАЯ ИСТОРИЯ «ОГОНЬ В ДЕРЕВНЕ» (2026-09-25)
// Вставка между выбором кольца некроманта и финальным диалогом про хрустали.
// Хроника: староста принюхивается → перенос в горящую деревню → бой с
// таинственным юношей (юноша не атакует и сам срывает бой) → юноша молча
// исчезает → маг воды молча гасит пожар → староста → Избавитель → староста →
// showMidlockTransitionStep(5) (существующий диалог прощания) → катсцена
// Мидлока как раньше.
// Флаги: fireInterludeDone (однократность вставки), burningVillageActive
// (открыто окно горящей деревни). Оба объявлены в js/state.js
// (объявление / syncMap / saveGame / loadGame / resetGameState).
// Ассеты от автора (без них работают эмодзи-фолбэки и тишина):
//   icons/youth.png, icons/water_mage.png,
//   music/village_burning.mp3, music/battle_youth.mp3.
// Файл грузится ПОСЛЕ story_transitions.js и combat-файлов: использует
// их window-функции в рантайме.
// ============================================================================

const FIRE_ELDER_ICON = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';
const FIRE_YOUTH_ICON = 'icons/youth.png';
const FIRE_WATERMAGE_ICON = 'icons/water_mage.png';
const FIRE_BG_BURNING = "linear-gradient(rgba(40,8,0,0.55), rgba(15,2,0,0.75)), url('img/village_burning.webp') center/cover";
const FIRE_BG_CALM = "linear-gradient(rgba(10,10,25,0.55), rgba(0,0,0,0.8)), url('img/bg_forest.jpg') center/cover";

// --- Внутренние помощники (паттерн шагов — как showMidlockTransitionStep) ---

function fireRenderStep(opts) {
    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');
    const portrait = document.getElementById('dlg-portrait');
    const diagScreen = document.getElementById('dialogue-screen');
    if (!speaker || !text || !options) return;
    if (diagScreen && opts.bg) diagScreen.style.background = opts.bg;
    if (portrait) portrait.style.opacity = opts.hidePortrait ? '0' : '1';
    if (opts.portrait) window.setDialoguePortrait(opts.portrait[0], opts.portrait[1], opts.portrait[2]);
    speaker.innerText = opts.speaker || '';
    speaker.style.color = opts.speakerColor || '#ccc';
    text.innerHTML = opts.text || '';
    options.innerHTML = '';
    (opts.options || []).forEach(function (o) {
        let btn = document.createElement('button');
        btn.className = 'dialogue-btn';
        btn.innerText = o.label;
        if (o.color) btn.style.color = o.color;
        btn.onclick = o.onclick;
        options.appendChild(btn);
    });
}

function fireOpenDialogue() {
    const diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;
    if (diagScreen.parentElement !== document.body) document.body.appendChild(diagScreen);
    diagScreen.style.position = 'fixed';
    diagScreen.style.inset = '0';
    diagScreen.style.display = 'flex';
    diagScreen.style.opacity = '1';
    diagScreen.style.zIndex = '100000';
}

function fireCloseDialogue(then) {
    // ВАЖНО: закрываем СИНХРОННО, без фейдов — если вкладка заморожена
    // (скрыта/нативный диалог), setTimeout-фэды не срабатывают и экран
    // зависает на картинке. Состояние применяется мгновенно.
    const diagScreen = document.getElementById("dialogue-screen");
    if (diagScreen) { diagScreen.style.display = "none"; diagScreen.style.background = ""; }
    if (typeof then === "function") then();
}

// Огненный вид хаба: мерцающая виньетка + лёгкое затемнение фона под читаемость UI
// (у #global-bg инлайновый filter, поэтому меняем только через style).
window.applyFireVillageVisual = function () {
    const on = !!window.burningVillageActive;
    let ov = document.getElementById('fire-overlay');
    if (ov) ov.style.display = on ? 'block' : 'none';
    let bg = document.getElementById('global-bg');
    if (bg) bg.style.filter = on ? 'brightness(0.55) contrast(1.05)' : 'brightness(0.4)';
};

// --- Этап 1: староста принюхивается (вызов из showMidlockTransitionStep 3/4) ---

window.startFireInterlude = function () {
    try {
        if (window.fireInterludeDone) { window.showMidlockTransitionStep(5); return; }
        fireOpenDialogue();
        fireRenderStep({
            speaker: 'Староста',
            portrait: [FIRE_ELDER_ICON, '', '#a6a6a6'],
            text: 'Староста вдруг замолкает на полуслове и принюхивается. Его лицо вытягивается.<br><br>— Погоди… Чуешь? Гарью тянет… <b>Со стороны деревни!</b><br><br>— ОГОНЬ! ДЕРЕВНЯ ГОРИТ!',
            options: [{ label: 'К деревне!!', onclick: fireTransferStep }]
        });
    } catch (e) { console.error('startFireInterlude:', e); }
};

function fireTransferStep() {
    fireRenderStep({
        hidePortrait: true,
        speaker: '',
        bg: FIRE_BG_BURNING,
        text: 'Я бросил всё и помчался к деревне. Уже с полдороги видно зарево: пламя пожирает родные улицы, и в рёве огня чудится что-то похожее на смех.',
        options: [{ label: 'Спешить в деревню', onclick: fireEnterBurningVillage }]
    });
}

function fireEnterBurningVillage() {
    try {
        window.fireInterludeDone = true;
        window.burningVillageActive = true;
        if (typeof saveGame === 'function') saveGame();
        fireCloseDialogue(function () {
            if (typeof window.applyFireVillageVisual === "function") window.applyFireVillageVisual();
            // Показываем хаб (как continueGame в menu.js): после закрытия диалога
            // хаб мог быть ещё никогда не показан в этой сессии
            const hub = document.getElementById("game-hub");
            if (hub) { hub.style.display = "flex"; hub.style.opacity = "1"; }
            if (typeof window.updateMainCards === "function") window.updateMainCards();
            if (typeof window.updateDynamicBackground === "function") window.updateDynamicBackground();
            if (typeof window.switchTab === "function") window.switchTab("main", document.getElementById("nav-btn-main"));
            if (window.AudioController) window.AudioController.play("bgm-village-burning", false);
        });
    } catch (e) { console.error('fireEnterBurningVillage:', e); }
}

// --- Этап 2: встреча с юношей (карточка в горящей деревне) ---

window.startYouthEncounter = function () {
    try {
        if (!window.burningVillageActive) return;
        fireOpenDialogue();
        let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
        fireRenderStep({
            bg: FIRE_BG_BURNING,
            speaker: 'Избавитель',
            speakerColor: '#00b3ff',
            portrait: [avFile, '', '#00b3ff'],
            text: 'На пылающей улице стоит юноша. Огонь расступается перед ним — и он смотрит сквозь пламя прямо на меня.<br><br>— Что ты творишь?! Здесь же люди живут!',
            options: [{ label: '(Юноша молча поднимает руку — воздух начинает дрожать)', onclick: fireLaunchYouthBattle }]
        });
    } catch (e) { console.error('startYouthEncounter:', e); }
};

function fireLaunchYouthBattle() {
    const diagScreen = document.getElementById("dialogue-screen");
    if (diagScreen) { diagScreen.style.display = "none"; diagScreen.style.background = ""; }
    if (typeof window.startBattle === "function") window.introThenBattle("mystery_youth","player");
}

// --- Этап 3: юноша срывает бой (вызов из сценария в combat_core.js) ---

window.mysteryYouthInterrupt = function () {
    try {
        if (window.battleState) {
            if (window.battleState.mysteryInterrupted) return;
            window.battleState.mysteryInterrupted = true;
            window.battleState.ended = true;
            window.battleState.active = false;
        }
        if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
        let tB = document.getElementById('tab-battle');
        if (tB) tB.classList.remove('battle-danger');
        if (typeof window.logBattle === 'function') window.logBattle(`<div style="background: rgba(255,80,0,0.2); padding: 5px; border-radius: 5px; border-left: 3px solid #ff6a00;">Юноша резко опускает руку. Собранная магия рассеивается в пламени... Он <b>прерывает бой и исчезает</b>.</div>`);
        if (tB) {
            tB.style.transition = 'filter 1.2s ease';
            tB.style.filter = 'brightness(0.25) blur(2px)';
        }
        setTimeout(function () {
            if (tB) { tB.style.filter = ''; tB.style.transition = ''; }
            if (typeof window.endBattleView === 'function') window.endBattleView();
            window.showYouthVanishStep();
        }, 1300);
    } catch (e) { console.error('mysteryYouthInterrupt:', e); }
};

// --- Этап 4: цепочка диалогов после срыва боя ---

window.showYouthVanishStep = function () {
    try {
        fireOpenDialogue();
        fireRenderStep({
            bg: FIRE_BG_BURNING,
            speaker: 'Таинственный юноша',
            speakerColor: '#ff9c6b',
            portrait: [FIRE_YOUTH_ICON, '', '#ff6a00'],
            text: '— …',
            options: [{ label: '(Юноша молчит)', onclick: fireYouthGoneStep }]
        });
    } catch (e) { console.error('showYouthVanishStep:', e); }
};

function fireYouthGoneStep() {
    fireRenderStep({
        hidePortrait: true,
        speaker: '',
        text: 'Юноша не отвечает. Дым обвивает его силуэт — и через мгновение он исчезает, словно его и не было.',
        options: [{ label: '…', onclick: fireWaterMageStep }]
    });
}

function fireWaterMageStep() {
    fireRenderStep({
        speaker: 'Маг воды',
        speakerColor: '#7fb7d9',
        portrait: [FIRE_WATERMAGE_ICON, '', '#4a8fb5'],
        text: '— …',
        options: [{ label: '(Незнакомец в синих одеждах бросает взгляд на пламя)', onclick: fireWaterMageCastsStep }]
    });
}

function fireWaterMageCastsStep() {
    try {
        // Маг гасит пожар: закрываем сюжетное окно и возвращаем обычный вид
        window.burningVillageActive = false;
        if (typeof saveGame === 'function') saveGame();
        if (typeof window.applyFireVillageVisual === 'function') window.applyFireVillageVisual();
        if (typeof window.updateMainCards === 'function') window.updateMainCards();
        if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
        if (window.AudioController && typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
        fireRenderStep({
            bg: FIRE_BG_CALM,
            hidePortrait: true,
            speaker: '',
            text: 'Маг поднимает руку. Влага из воздуха собирается в огромную волну, которая накрывает деревню целиком, — и пожар гаснет, обращаясь в шипящий пар. Когда пар рассеивается, незнакомца уже нет.',
            options: [{ label: '…', onclick: fireElderAfterFireStep }]
        });
    } catch (e) { console.error('fireWaterMageCastsStep:', e); }
}

function fireElderAfterFireStep() {
    fireRenderStep({
        speaker: 'Староста',
        portrait: [FIRE_ELDER_ICON, '', '#a6a6a6'],
        text: '— Вы это видели?! Один жест — и пожар, который сожрал бы полдеревни, просто… исчез. Никаких кругов, никакой подготовки. <b>Одним-единственным заклинанием.</b><br><br>Кто они, эти двое?',
        options: [{ label: '…', onclick: fireHeroStep }]
    });
}

function fireHeroStep() {
    let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
    fireRenderStep({
        speaker: 'Избавитель',
        speakerColor: '#00b3ff',
        portrait: [avFile, '', '#00b3ff'],
        text: '— Юноша, что ходит сквозь огонь, и маг воды, явившийся из ниоткуда… Нам нужно разузнать о них всё, что сможем.',
        options: [{ label: '…', onclick: fireElderInfoStep }]
    });
}

function fireElderInfoStep() {
    window.elderInfoPending = true;
    if (typeof elderInfoPending !== 'undefined') elderInfoPending = true;
    if (typeof saveGame === 'function') saveGame();
    fireRenderStep({
        speaker: 'Староста',
        portrait: [FIRE_ELDER_ICON, '', '#a6a6a6'],
        text: '— Попробую собрать информацию. В округе ещё остались люди, которые помнят старые истории… Как соберу — дам знать через хрусталь.',
        options: [{ label: '…', onclick: fireBackToTransition }]
    });
}

function fireBackToTransition() {
    try {
        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) diagScreen.style.background = ''; // вернуть фон, с которым диалог открыл startMidlockJourney
        if (typeof window.showMidlockTransitionStep === 'function') window.showMidlockTransitionStep(5);
    } catch (e) { console.error('fireBackToTransition:', e); }
}
