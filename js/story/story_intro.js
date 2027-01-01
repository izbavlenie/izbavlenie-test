// ============================================================================
// ВВОДНЫЙ ЭПИЗОД «СОН» (js/story/story_intro.js)
// День Румиса в столице Ирисмунда за четыре года до падения.
// Общее открытие полной игры (перед прологом) и единственное содержание демо.
// Грузится после story_be.js; не зависит от story_data/chapter1/transitions/
// act2/act3, ui_dev.js, dev-unlocks.js, net/* и store.js.
// ============================================================================

(function () {
    // Цена книги магии в сне: ровно столько даёт Избавитель в казарме.
    const INTRO_BOOK_PRICE = 25;
    window.INTRO_BOOK_PRICE = INTRO_BOOK_PRICE;

    // === ВСПОМОГАТЕЛЬНОЕ ===
    function saveNow() {
        try { if (typeof window.saveGame === 'function') window.saveGame(); } catch (e) {}
    }

    // fallback — один путь или массив путей: пока новый арт intro_* не нарисован,
    // onerror-цепочка молча подставляет старый плейсхолдер.
    function setBg(src, fallback) {
        const bg = document.getElementById('global-bg');
        if (!bg) return;
        bg.setAttribute('data-intro-want', src);
        bg.onerror = null;
        if (fallback) {
            const chain = (Array.isArray(fallback) ? fallback.slice() : [fallback]).filter(Boolean);
            bg.onerror = function () {
                const next = chain.shift();
                if (next) bg.src = next;
                else bg.onerror = null;
            };
        }
        bg.src = src;
        bg.style.visibility = 'visible';
        bg.style.opacity = '1';
    }

    function blinkTo(swapFn) {
        if (typeof window.playBlinkTransition === 'function') {
            window.playBlinkTransition(swapFn);
        } else if (typeof swapFn === 'function') {
            setTimeout(swapFn, 600);
        }
    }

    function hideHub() {
        const hub = document.getElementById('game-hub');
        if (hub) {
            hub.style.display = 'none';
            hub.style.opacity = '0';
        }
    }

    function closeDialogueIfOpen() {
        const ds = document.getElementById('dialogue-screen');
        if (ds && ds.style.display === 'flex' && typeof window.beClose === 'function') {
            window.beClose();
        }
    }

    function hideStaticScreens() {
        ['story-container', 'final-screen', 'name-screen', 'class-screen', 'black-screen-ending'].forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
    }

    function hideMainMenuList() {
        const menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = 'none';
    }

    function setIntroNavActive(tabName) {
        document.querySelectorAll('.bottom-nav .nav-item').forEach(function (item) {
            item.classList.remove('active');
        });
        const btn = document.getElementById(tabName === 'character' ? 'nav-btn-character' : 'nav-btn-main');
        if (btn) btn.classList.add('active');
    }

    function showIntroNav() {
        const nav = document.querySelector('.bottom-nav');
        if (nav) {
            nav.style.display = 'flex';
            nav.classList.add('intro-nav');
        }
        const domain = document.getElementById('nav-btn-domain');
        if (domain) domain.style.display = 'none';
        setIntroNavActive('main');
    }

    function hideNavAndMenu() {
        const nav = document.querySelector('.bottom-nav');
        if (nav) nav.style.display = 'none';
        hideMainMenuList();
    }

    function restoreNavAndMenu() {
        const nav = document.querySelector('.bottom-nav');
        if (nav) {
            nav.style.display = 'flex';
            nav.classList.remove('intro-nav');
        }
        const domain = document.getElementById('nav-btn-domain');
        if (domain) domain.style.display = '';
        const menu = document.querySelector('#tab-main .menu-list');
        if (menu) menu.style.display = '';
        const charTab = document.getElementById('tab-character');
        if (charTab) charTab.classList.remove('intro-char-mode');
        document.body.classList.remove('intro-episode');
        setIntroNavActive('main');
    }
    window.restoreIntroNav = restoreNavAndMenu;

    function closeOtherHubs() {
        window.manorHubActive = false;
        window.alchemyHubActive = false;
        window.sectHubActive = false;
        window.ballHubActive = false;
        window.dumpHubActive = false;
        window.hutHubActive = false;
        window.libraryHubActive = false;
        window.castleTierHubActive = '';
    }

    function showHubChrome() {
        hideStaticScreens();
        const hub = document.getElementById('game-hub');
        if (hub) {
            hub.style.display = 'flex';
            hub.style.opacity = '1';
            hub.style.background = '';
        }
        const bg = document.getElementById('global-bg');
        if (bg) {
            bg.style.visibility = 'visible';
            bg.style.opacity = '1';
        }
        window.isPrologueActive = true;
        document.body.classList.add('intro-episode');
        if (typeof window.openSubTab === 'function') window.openSubTab('tab-main');
        if (typeof window.updateMainCards === 'function') window.updateMainCards();
        if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground(true);
        if (typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
        // В эпизоде снизу остаются только «Главная» и «Персонаж»; меню-список главной скрыт.
        hideMainMenuList();
        showIntroNav();
        if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
        if (typeof window.updateStatsUI === 'function') window.updateStatsUI();
    }

    function openDialogueBackdrop(src, bgCss, fallbackSrc) {
        setBg(src, fallbackSrc);
        const ds = document.getElementById('dialogue-screen');
        if (ds) {
            ds.style.display = 'flex';
            ds.style.zIndex = '1000';
            ds.style.opacity = '1';
        }
        if (typeof window.beBegin === 'function') window.beBegin();
        if (typeof window.beBg === 'function') window.beBg(bgCss || 'rgba(6, 8, 16, 0.58)');
    }

    // === ШКОЛЫ МАГИИ ВВОДНОГО ЭПИЗОДА ===
    // Выбор в лавке (сценарий §4); на основную игру не влияет.
    // Эффекты и цена маны видны в выборе школы, меню магии и на боевых рунах.
    // Пока новые иконки spell_intro_* не нарисованы — плейсхолдеры из общего арта.
    window.INTRO_MAGIC_SCHOOLS = {
        temptation: {
            school: 'Искушение',
            spell: 'Шип безумия',
            icon: 'icons/spell_temptation.png',
            emoji: '',
            cost: 12,
            effect: '12 маны · 260 урона · враг бьёт на 30% слабее (2 хода)',
            upgradedEffect: '12 маны · 286 урона · враг бьёт на 30% слабее (2 хода)',
            upgradeDelta: '+10% к урону (260 → 286)',
            upgradeLabel: '+10% урона',
            desc: 'Вонзает в чужой разум шип безумия — мысли путаются, воля слабеет.',
            merchantLine: 'Искушение... Держите, господин Румис. «Шип безумия» — штука тонкая, но вам впору.'
        },
        protection: {
            school: 'Защита',
            spell: 'Слоёная броня',
            icon: 'icons/spell_shield.jpg',
            emoji: '',
            cost: 11,
            effect: '11 маны · получаемый урон −35% (3 хода)',
            upgradedEffect: '11 маны · получаемый урон −35% (4 хода)',
            upgradeDelta: '+1 ход брони (3 → 4)',
            upgradeLabel: '+1 ход брони',
            desc: 'Многослойный щит из света — крепче каменной стены.',
            merchantLine: 'Защита... Держите. «Слоёная броня» — надёжнее каменной стены.'
        },
        annihilation: {
            school: 'Аннигиляция',
            spell: 'Ослепляющий удар',
            icon: 'icons/spell_annihilation.jpg',
            emoji: '',
            cost: 14,
            effect: '14 маны · 280 урона · враг пропускает следующую атаку',
            upgradedEffect: '14 маны · 308 урона · враг пропускает следующую атаку',
            upgradeDelta: '+10% к урону (280 → 308)',
            upgradeLabel: '+10% урона',
            desc: 'Молниеносный удар, от которого меркнет свет в глазах.',
            merchantLine: 'Аннигиляция... Держите. «Ослепляющий удар» — после него враг света белого не видит.'
        }
    };

    // ============================================================================
    // === 1. ЗАПУСК ЭПИЗОДА И СЦЕНА ПРОБУЖДЕНИЯ ===
    // ============================================================================

    window.startIntroEpisode = function () {
        try {
            hideStaticScreens();
            hideHub();
            if (typeof window.cancelDialogueClose === 'function') window.cancelDialogueClose();

            // Сон начинается с чистого листа (после resetGameState(true) всё уже сброшено,
            // но startIntroEpisode можно вызвать и из хука — явно фиксируем стадию).
            window.introEpisodeActive = true;
            window.isPrologueActive = true;
            document.body.classList.add('intro-episode');
            window.introEpisodeDone = false;
            window.introEpisodeStage = 'wake';
            window.introBarracksLooked = false;
            window.introBarracksTalked = false;
            window.introBallChoice = '';
            window.introMagicSchool = '';
            window.introSpellBookGiven = false;
            window.introSpellUpgraded = false;
            window.introHoratiusCallHeard = false;
            window.introGaldikSeen = false;
            window.introKingSeen = false;
            window.introInquisitorMet = false;
            window.introNovariyDone = false;
            window.introPapersTaken = false;
            window.introOldMarketsOpen = false;
            window.introCultistsDefeated = false;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;

            // Сон начинается с пустого кошелька: деньги на книгу даст Избавитель в казарме.
            // Карма сна копится до финала эпизода и обнуляется в finishIntroEpisode.
            playerGold = 0; window.playerGold = 0;

            closeOtherHubs();
            saveNow();

            if (window.AudioController) window.AudioController.play('bgm-menu-1', false);
            if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
            if (typeof window.showIntroWakeScene === 'function') window.showIntroWakeScene();
        } catch (e) { console.error('startIntroEpisode:', e); }
    };

    window.showIntroWakeScene = function () {
        try {
            window.introEpisodeActive = true;
            window.isPrologueActive = true;
            document.body.classList.add('intro-episode');
            window.introEpisodeStage = 'wake';
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            hideHub();
            openDialogueBackdrop('img/bg_irismond_castle_dorm_day.webp', 'linear-gradient(rgba(6,8,16,0.42), rgba(6,8,16,0.74))');
            if (typeof window.beClear === 'function') window.beClear();
            window.showIntroWakeStep(1);
        } catch (e) { console.error('showIntroWakeScene:', e); }
    };

    window.showIntroWakeStep = function (step) {
        try {
            window.beClear();
            if (step === 1) {
                window.beSay('icons/order_emblem.png', '', '#9fd8ff', 'Избавитель', 'Вставай, брат. Солнце уже высоко.');
                window.beBtn('...', function () { window.showIntroWakeStep(2); });
            } else if (step === 2) {
                window.beHero('Что... Какого...', 'concern');
                window.beBtn('...', function () { window.showIntroWakeStep(3); });
            } else if (step === 3) {
                window.beSay('icons/order_emblem.png', '', '#9fd8ff', 'Избавитель', 'Давай, просыпайся, сколько можно дрыхнуть?');
                window.beBtn('...', function () { window.showIntroWakeStep(4); });
            } else if (step === 4) {
                window.beHero('Ладно, отвяжись, я встаю.', 'smirk');
                window.beBtn('Встать', function () {
                    if (typeof window.beClose === 'function') window.beClose();
                    setTimeout(function () { if (window.introEpisodeActive) window.openIntroBarracksHub(); }, 500);
                });
            }
        } catch (e) { console.error('showIntroWakeStep:', e); }
    };

    // === ХАБЫ ВВОДНОГО ЭПИЗОДА ===

    window.openIntroBarracksHub = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            window.introBarracksHubActive = true;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'barracks';
            closeOtherHubs();
            setBg('img/bg_irismond_castle_dorm_day.webp');
            showHubChrome();
            saveNow();
        } catch (e) { console.error('openIntroBarracksHub:', e); }
    };

    window.openIntroStreetHub = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = true;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'street';
            closeOtherHubs();
            setBg('img/bg_irismond_upper_day.webp');
            showHubChrome();
            saveNow();
        } catch (e) { console.error('openIntroStreetHub:', e); }
    };

    window.openIntroShopHub = function () {
        try {
            if (!window.introEpisodeActive) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = true;
            window.introEpisodeStage = 'shop';
            closeOtherHubs();
            setBg('img/bg_irismond_library.webp');
            showHubChrome();
            saveNow();
        } catch (e) { console.error('openIntroShopHub:', e); }
    };

    // === УРЕЗАННАЯ ВКЛАДКА «ПЕРСОНАЖ» ВО ВРЕМЯ СНА ===
    // В эпизоде у персонажа только краткие статы, магия и инвентарь:
    // без настроек, сохранений, атласа, талантов, снаряжения, копилки и читов.
    window.updateIntroCharacterTab = function () {
        try {
            const tab = document.getElementById('tab-character');
            if (!tab) return;
            if (!window.introEpisodeActive) {
                tab.classList.remove('intro-char-mode');
                return;
            }
            tab.classList.add('intro-char-mode');

            const armor = (typeof window.getTotalArmor === 'function')
                ? window.getTotalArmor()
                : { total: 1, extraHp: 0 };
            const bStats = typeof window.baseStats !== 'undefined'
                ? window.baseStats
                : (typeof baseStats !== 'undefined' ? baseStats : { hp: 500 });
            const hp = (bStats && bStats.hp ? bStats.hp : 500) + ((armor && armor.extraHp) || 0);
            const lvl = Math.max(1, Number(window.playerLevel !== undefined ? window.playerLevel : (typeof playerLevel !== 'undefined' ? playerLevel : 1)) || 1);
            const gold = Number(window.playerGold !== undefined ? window.playerGold : (typeof playerGold !== 'undefined' ? playerGold : 0)) || 0;

            const setText = function (id, value) {
                const el = document.getElementById(id);
                if (el) el.innerText = String(value);
            };
            setText('intro-char-level', lvl);
            setText('intro-char-hp', hp);
            setText('intro-char-shield', armor && armor.total ? armor.total : 0);
            setText('intro-char-gold', gold);

            const av = document.getElementById('intro-char-avatar');
            if (av && !av.querySelector('img')) {
                const file = (typeof window.getCurrentAvatarFile === 'function') ? window.getCurrentAvatarFile() : 'icons/rumis.jpg';
                av.innerHTML = `<img src="${file}" class="icon-no-frame" alt="Румис" onerror="this.style.display='none';">`;
            }

            let totalItems = 0;
            const pInv = typeof window.playerInventory !== 'undefined'
                ? window.playerInventory
                : (typeof playerInventory !== 'undefined' ? playerInventory : null);
            if (pInv) {
                totalItems += Array.isArray(pInv.equip) ? pInv.equip.length : 0;
                totalItems += pInv.consumables ? Object.keys(pInv.consumables).length : 0;
            }
            setText('intro-inv-count-badge', '(' + totalItems + ')');
        } catch (e) { console.error('updateIntroCharacterTab:', e); }
    };

    // ============================================================================
    // === 2. ХАБЫ СТОЛИЦЫ (УЛИЦА / ЛАВКА) И КАРТОЧКИ ===
    // ============================================================================

    function renderCard(opts) {
        let iconHtml;
        if (opts.icon) {
            const fbList = Array.from(new Set([opts.iconFallback, 'icons/card_scroll.png'].filter(Boolean)));
            const sameAsFallback = fbList[0] === opts.icon;
            const fb = sameAsFallback ? fbList.slice(1).join('|') : fbList.join('|');
            const fbAttr = fb ? ` data-fallback="${fb}"` : '';
            iconHtml = `<img src="${opts.icon}" class="icon-no-frame" alt=""${fbAttr} onerror="(function(img){var l=(img.getAttribute('data-fallback')||'').split('|').filter(Boolean);var n=l.shift();if(n){img.setAttribute('data-fallback',l.join('|'));img.src=n;return;}img.style.display='none';})(this)">`;
        } else {
            iconHtml = `<img src="icons/card_scroll.png" class="icon-no-frame" alt="">`;
        }
        const btnHtml = opts.onclick
            ? `<div class="btn-action" style="background: ${opts.btnBg || 'linear-gradient(180deg, #24324f, #101827)'}; border-color:${opts.borderColor || '#8aa3cc'};" onclick="${opts.onclick}">${opts.btn || 'Открыть'}</div>`
            : `<div class="btn-action" style="background: rgba(20,24,34,0.85); border-color:${opts.borderColor || '#8aa3cc'}; opacity:0.75;">${opts.btn || 'Готово'}</div>`;
        return `
            <div class="action-card" style="border-color: ${opts.borderColor || '#8aa3cc'}; box-shadow: inset 0 0 20px ${opts.glow || 'rgba(138,163,204,0.16)'};">
                <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center; border-color:${opts.borderColor || '#8aa3cc'};">${iconHtml}</div>
                <div class="card-info">
                    <div class="card-title" style="color:${opts.titleColor || '#ffd276'}; font-weight:bold;">${opts.title}</div>
                    <div class="card-subtitle" style="color:#fff;">${opts.subtitle || ''}</div>
                    ${btnHtml}
                </div>
                <div class="arrow-right" style="color:${opts.borderColor || '#8aa3cc'};"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
            </div>`;
    }

    window.renderIntroCards = function () {
        let html = '';
        try {
            if (window.introBarracksHubActive) {
                html += renderCard({
                    icon: 'icons/card_bed.png', emoji: '',
                    title: 'Казарма Ордена',
                    subtitle: window.introBarracksLooked ? 'Можно оглянуться ещё раз' : 'Оглядеться по сторонам',
                    btn: window.introBarracksLooked ? 'Оглянуться' : 'Осмотреться', onclick: 'if(typeof window.introLookAroundBarracks===\'function\') window.introLookAroundBarracks()',
                    borderColor: '#8ab4d8', glow: 'rgba(138,180,216,0.2)', titleColor: '#d8ecff'
                });
                if (!window.introBarracksTalked) {
                    html += renderCard({
                        icon: 'icons/order_emblem.png', emoji: '',
                        title: 'Избавитель',
                        subtitle: 'Брат по Ордену ждёт у выхода из казармы',
                        btn: 'Поговорить', onclick: 'if(typeof window.introTalkBarracksDeliverer===\'function\') window.introTalkBarracksDeliverer()',
                        borderColor: '#9fd8ff', glow: 'rgba(159,216,255,0.22)', titleColor: '#bfe4ff'
                    });
                } else {
                    html += renderCard({
                        icon: 'icons/card_door.png', emoji: '',
                        title: 'Улица Самородков',
                        subtitle: 'Выйти из казармы на улицу',
                        btn: 'Выйти', onclick: 'if(typeof window.openIntroStreetHub===\'function\') window.openIntroStreetHub()',
                        borderColor: '#6f8fb8', glow: 'rgba(111,143,184,0.18)', titleColor: '#cfe0ff'
                    });
                }
                return html;
            }

            if (window.introStreetHubActive) {
                if (!window.introBallChoice) {
                    html += renderCard({
                        icon: 'icons/card_hut.png', emoji: '',
                        title: 'Мальчик с мячом',
                        subtitle: 'Плачет у стены дома: мяч застрял на карнизе',
                        btn: 'Подойти', onclick: 'if(typeof window.introTalkToBoy===\'function\') window.introTalkToBoy()',
                        borderColor: '#d8a86a', glow: 'rgba(216,168,106,0.2)', titleColor: '#ffd9a0'
                    });
                }
                html += renderCard({
                    icon: 'icons/item_magic_book.png', emoji: '',
                    title: 'Лавка магии',
                    subtitle: window.introSpellBookGiven ? 'Заглянуть в лавку ещё раз' : 'Зайти за книгой магии',
                    btn: 'Войти',
                    onclick: 'if(typeof window.introEnterShop===\'function\') window.introEnterShop()',
                    borderColor: '#8ab4d8', glow: 'rgba(138,180,216,0.2)', titleColor: '#d8ecff'
                });
                if (window.introHoratiusCallHeard) {
                    html += renderCard({
                        icon: 'icons/card_castle_gate.png', emoji: '',
                        title: 'Проспектариум просвещения',
                        subtitle: 'Пройти к Шпилю инквизиции за отчётом мастера Горация',
                        btn: 'Идти', onclick: 'if(typeof window.openIntroProspektariumHub===\'function\') window.openIntroProspektariumHub()',
                        borderColor: '#d4af37', glow: 'rgba(212,175,55,0.22)', titleColor: '#ffe3a0', btnBg: 'linear-gradient(180deg, #594a22, #221b0b)'
                    });
                }
                return html;
            }

            if (window.introShopHubActive) {
                const info = window.INTRO_MAGIC_SCHOOLS && window.INTRO_MAGIC_SCHOOLS[window.introMagicSchool || ''];
                if (window.introSpellBookGiven && info) {
                    html += renderCard({
                        icon: 'icons/item_magic_book.png', emoji: '',
                        title: 'Книга магии: «' + info.spell + '»',
                        subtitle: window.introSpellUpgraded
                            ? 'Усилено: ' + info.upgradedEffect
                            : 'Школа «' + info.school + '» · прочесть книгу: ' + info.upgradeDelta,
                        btn: window.introSpellUpgraded ? 'Усилено' : 'Открыть меню магии',
                        onclick: window.introSpellUpgraded ? '' : 'if(typeof window.openIntroMagicUpgrade===\'function\') window.openIntroMagicUpgrade()',
                        borderColor: '#d4af37', glow: 'rgba(212,175,55,0.22)', titleColor: '#ffd276',
                        btnBg: 'linear-gradient(180deg, #6a4a12, #2b1d08)'
                    });
                }
                const afterCall = !!window.introHoratiusCallHeard;
                html += renderCard({
                    icon: 'icons/card_door.png', emoji: '',
                    title: afterCall ? 'Выйти к Проспектариуму' : 'Выйти на улицу',
                    subtitle: afterCall ? 'Проспектариум просвещения' : 'Улица Самородков',
                    btn: 'Выйти', onclick: 'if(typeof window.introLeaveShop===\'function\') window.introLeaveShop()',
                    borderColor: '#6f8fb8', glow: 'rgba(111,143,184,0.18)', titleColor: '#cfe0ff'
                });
                return html;
            }

            // === ЧАСТЬ 2: Проспектариум → Шпиль → приёмная/кабинет → Старые рынки ===
            const stage = window.introEpisodeStage || '';
            if (stage === 'prosp') {
                html += renderCard({
                    icon: 'icons/card_castle_gate.png', emoji: '',
                    title: 'Проспектариум просвещения',
                    subtitle: 'Пройти дальше по проспекту',
                    btn: 'Идти вперёд', onclick: 'if(typeof window.startIntroProspektariumScene===\'function\') window.startIntroProspektariumScene()',
                    borderColor: '#9fc5e8', glow: 'rgba(159,197,232,0.2)', titleColor: '#d8ecff'
                });
                return html;
            }
            if (stage === 'spire') {
                html += renderCard({
                    icon: 'icons/card_inquisition_gear.png', emoji: '',
                    title: 'Шпиль инквизиции',
                    subtitle: 'Приёмная инквизиции',
                    btn: 'Войти внутрь', onclick: 'if(typeof window.startIntroInquisitionHallScene===\'function\') window.startIntroInquisitionHallScene()',
                    borderColor: '#d4af37', glow: 'rgba(212,175,55,0.22)', titleColor: '#ffe3a0', btnBg: 'linear-gradient(180deg, #594a22, #221b0b)'
                });
                return html;
            }
            if (stage === 'office') {
                if (window.introNovariyDone) {
                    html += renderCard({
                        icon: 'icons/card_ruins_rain.png', emoji: '',
                        title: 'Старые рынки',
                        subtitle: 'Культисты Нозхога засели в старом квартале',
                        btn: 'Идти', onclick: 'if(typeof window.openIntroOldMarketsHub===\'function\') window.openIntroOldMarketsHub()',
                        borderColor: '#b266ff', glow: 'rgba(178,102,255,0.24)', titleColor: '#e0ccff', btnBg: 'linear-gradient(180deg, #3a2358, #170d26)'
                    });
                } else {
                    html += renderCard({
                        icon: 'icons/card_inquisition_gear.png', emoji: '',
                        title: 'Первый инквизитор Новарий',
                        subtitle: 'Новарий ждёт вас в кабинете',
                        btn: 'Заговорить', onclick: 'if(typeof window.startIntroNovariyScene===\'function\') window.startIntroNovariyScene()',
                        borderColor: '#d4af37', glow: 'rgba(212,175,55,0.22)', titleColor: '#ffe3a0', btnBg: 'linear-gradient(180deg, #594a22, #221b0b)'
                    });
                }
                return html;
            }
            if (stage === 'markets') {
                html += renderCard({
                    icon: 'icons/card_ruins_rain.png', emoji: '',
                    title: 'Старые рынки',
                    subtitle: 'Культисты Нозхога засели в старом квартале',
                    btn: 'Идти', onclick: 'if(typeof window.startIntroBattle===\'function\') window.startIntroBattle()',
                    borderColor: '#b266ff', glow: 'rgba(178,102,255,0.24)', titleColor: '#e0ccff', btnBg: 'linear-gradient(180deg, #3a2358, #170d26)'
                });
                return html;
            }
        } catch (e) { console.error('renderIntroCards:', e); }
        return html;
    };

    // === 2. КАЗАРМА ИЗБАВИТЕЛЕЙ ===

    window.introLookAroundBarracks = function () {
        try {
            if (!window.introEpisodeActive || !window.introBarracksHubActive) return;
            hideHub();
            openDialogueBackdrop('img/bg_irismond_castle_dorm_day.webp', 'linear-gradient(rgba(6,8,16,0.42), rgba(6,8,16,0.74))');
            if (typeof window.beClear === 'function') window.beClear();
            window.beNarr('Казарма Ордена Избавителей: длинный зал, узкие заправленные койки, стойки с доспехами и мечами. За высокими окнами — крыши столицы, залитые утренним солнцем.');
            window.beBtn('...', function () {
                window.beClear();
                window.beNarr('На столе — раскрытая книга по рунам и давно остывший чай: вчера Румис засиделся допоздна.');
                window.beBtn('...', function () {
                    window.introBarracksLooked = true;
                    saveNow();
                    if (typeof window.beClose === 'function') window.beClose();
                    setTimeout(function () { if (window.introEpisodeActive) window.openIntroBarracksHub(); }, 500);
                });
            });
        } catch (e) { console.error('introLookAroundBarracks:', e); }
    };

    window.introTalkBarracksDeliverer = function () {
        try {
            if (!window.introEpisodeActive || !window.introBarracksHubActive || window.introBarracksTalked) return;
            hideHub();
            openDialogueBackdrop('img/bg_irismond_castle_dorm_day.webp', 'linear-gradient(rgba(6,8,16,0.42), rgba(6,8,16,0.74))');
            if (typeof window.beClear === 'function') window.beClear();
            window.beSay('icons/order_emblem.png', '', '#9fd8ff', 'Избавитель', 'Румис, задержись на миг. Загляни в лавку магических книг — она через два квартала. Возьми себе книгу, освежишь навыки: ты давно не практиковался.');
            window.beBtn('...', function () {
                window.beClear();
                window.beSay('icons/order_emblem.png', '', '#9fd8ff', 'Избавитель', 'Держи, этого хватит на книгу. (Протягивает Румису двадцать пять золотых.)');
                window.beBtn('...', function () {
                    window.beClear();
                    window.beHero('(Пожимает плечами.) Ладно, схожу.');
                    window.beBtn('Выйти на улицу', function () {
                        if (window.introBarracksTalked) return;
                        window.introBarracksTalked = true;
                        playerGold = (Number(playerGold) || 0) + INTRO_BOOK_PRICE;
                        window.playerGold = playerGold;
                        if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
                        saveNow();
                        if (typeof window.beClose === 'function') window.beClose();
                        setTimeout(function () { if (window.introEpisodeActive) window.openIntroStreetHub(); }, 500);
                    });
                });
            });
        } catch (e) { console.error('introTalkBarracksDeliverer:', e); }
    };

    // === 3. УЛИЦА САМОРОДКОВ: МАЛЬЧИК С МЯЧОМ (КАРМА ТОЛЬКО ВНУТРИ СНА) ===

    window.introTalkToBoy = function () {
        try {
            if (!window.introEpisodeActive || !window.introStreetHubActive || window.introBallChoice) return;
            window.introStreetHubActive = false;
            hideHub();
            openDialogueBackdrop('img/bg_irismond_upper_day.webp', 'linear-gradient(rgba(8,10,18,0.42), rgba(8,10,18,0.72))');
            if (typeof window.beClear === 'function') window.beClear();
            window.beSay('', '', '#e0b07a', 'Мальчик', 'Дядя Избавитель, помогите, пожалуйста. Я мячик вон туда закинул, а достать не могу.');
            window.beBtn('Помочь', function () { resolveIntroBallChoice('help'); }, '#aaffaa');
            window.beBtn('Отказаться', function () { resolveIntroBallChoice('refuse'); }, '#ff9c6b');
        } catch (e) { console.error('introTalkToBoy:', e); }
    };

    function resolveIntroBallChoice(choice) {
        try {
            if (window.introBallChoice) return;
            window.introBallChoice = choice;
            if (choice === 'help') {
                playerRighteousness = (Number(playerRighteousness) || 0) + 1; window.playerRighteousness = playerRighteousness;
            } else {
                playerApostasy = (Number(playerApostasy) || 0) + 1; window.playerApostasy = playerApostasy;
            }
            if (typeof window.beClear === 'function') window.beClear();
            saveNow();
            if (choice === 'help') {
                window.beNarr('Румис небрежно щёлкает пальцами — мяч срывается с карниза и мягко опускается мальчику в ладони.');
                window.beBtn('...', function () {
                    window.beClear();
                    window.beHero('В следующий раз не отвлекай по таким пустякам.', 'smirk', '#aaffaa');
                    window.beBtn('...', function () {
                        window.beClear();
                        window.beSay('', '', '#e0b07a', 'Мальчик', 'Спасибо большое! Вы самый лучший!', '#aaffaa');
                        window.beBtn('...', function () {
                            if (typeof window.beClose === 'function') window.beClose();
                            setTimeout(function () { if (window.introEpisodeActive) window.openIntroStreetHub(); }, 500);
                        });
                    });
                });
            } else {
                window.beHero('У меня много дел, мальчик. Не до твоих мячиков.', 'determined', '#ff9c6b');
                window.beBtn('...', function () {
                    window.beClear();
                    window.beSay('', '', '#e0b07a', 'Мальчик', 'Ну... Ладно... Попрошу кого-нибудь ещё...', '#ff9c6b');
                    window.beBtn('...', function () {
                        if (typeof window.beClose === 'function') window.beClose();
                        setTimeout(function () { if (window.introEpisodeActive) window.openIntroStreetHub(); }, 500);
                    });
                });
            }
        } catch (e) { console.error('resolveIntroBallChoice:', e); }
    }

    // === 4. ЛАВКА МАГИИ: ПРИВЕТСТВИЕ, ВЫБОР ШКОЛЫ, КНИГА, МЕНЮ МАГИИ ===

    window.introEnterShop = function () {
        try {
            if (!window.introEpisodeActive) return;
            if (!window.introSpellBookGiven) {
                window.startIntroShopScene();
            } else {
                window.openIntroShopHub();
            }
        } catch (e) { console.error('introEnterShop:', e); }
    };

    window.startIntroShopScene = function () {
        try {
            if (!window.introEpisodeActive) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'shop';
            saveNow();
            hideHub();
            openDialogueBackdrop('img/bg_irismond_library.webp', 'linear-gradient(rgba(12,8,4,0.5), rgba(6,4,2,0.78))');
            window.showIntroShopStep(1);
        } catch (e) { console.error('startIntroShopScene:', e); }
    };

    window.showIntroShopStep = function (step) {
        try {
            window.beClear();
            if (step === 1) {
                window.beSay('icons/shop_icon.png', '', '#d4af37', 'Торговец', 'О, господин Румис! Чем могу помочь?');
                window.beBtn('...', function () { window.showIntroShopStep(2); });
            } else if (step === 2) {
                window.beHero('Мне нужна книга магии. Посоветуйте что-нибудь для практики.');
                window.beBtn('...', function () { window.showIntroShopStep(3); });
            } else if (step === 3) {
                window.beSay('icons/shop_icon.png', '', '#d4af37', 'Торговец', 'Книга магии? Есть у меня. Двадцать пять золотых. А какая школа вам по душе? Выбирайте — у каждой свой бой.');
                const schools = window.INTRO_MAGIC_SCHOOLS || {};
                window.beBtn('Искушение — ' + schools.temptation.effect, function () { window.chooseIntroMagicSchool('temptation'); });
                window.beBtn('Защита — ' + schools.protection.effect, function () { window.chooseIntroMagicSchool('protection'); });
                window.beBtn('Аннигиляция — ' + schools.annihilation.effect, function () { window.chooseIntroMagicSchool('annihilation'); });
            }
        } catch (e) { console.error('showIntroShopStep:', e); }
    };

    window.chooseIntroMagicSchool = function (key) {
        try {
            const info = window.INTRO_MAGIC_SCHOOLS && window.INTRO_MAGIC_SCHOOLS[key];
            if (!window.introEpisodeActive || !info || window.introSpellBookGiven) return;
            const gold = Number(typeof window.playerGold !== 'undefined' ? window.playerGold : playerGold) || 0;
            // Избавитель в казарме всегда даёт 25 золотых до похода в лавку — отказной ветки нет.
            playerGold = Math.max(0, gold - INTRO_BOOK_PRICE);
            window.playerGold = playerGold;
            window.introMagicSchool = key;
            window.introSpellBookGiven = true;
            if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
            saveNow();
            window.beClear();
            window.beSay('icons/shop_icon.png', '', '#d4af37', 'Торговец', info.merchantLine);
            window.beBtn('Открыть меню магии', function () {
                if (typeof window.beClose === 'function') window.beClose();
                setTimeout(function () { if (window.introEpisodeActive) window.openIntroMagicUpgrade(); }, 500);
            });
        } catch (e) { console.error('chooseIntroMagicSchool:', e); }
    };

    window.openIntroMagicUpgrade = function () {
        try {
            if (!window.introEpisodeActive) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = true;
            window.introEpisodeStage = 'shop';
            closeOtherHubs();
            setBg('img/bg_irismond_library.webp');
            showHubChrome();
            // Открываем меню магии как подвкладку «Персонажа» — с активной кнопкой «Персонаж».
            if (typeof window.switchTab === 'function') {
                window.switchTab('character', document.getElementById('nav-btn-character'));
            }
            if (typeof window.openSubTab === 'function') window.openSubTab('tab-magic');
            saveNow();
        } catch (e) { console.error('openIntroMagicUpgrade:', e); }
    };

    window.introMagicBackToShop = function () {
        try {
            if (!window.introEpisodeActive) return;
            window.openIntroShopHub();
        } catch (e) { console.error('introMagicBackToShop:', e); }
    };

    // Назад из меню магии: в лавку, если игрок в лавке; иначе — к урезанной вкладке «Персонаж».
    window.introMagicBack = function () {
        try {
            if (!window.introEpisodeActive) return;
            if (window.introShopHubActive) {
                window.openIntroShopHub();
            } else if (typeof window.switchTab === 'function') {
                window.switchTab('character', document.getElementById('nav-btn-character'));
            }
        } catch (e) { console.error('introMagicBack:', e); }
    };

    window.introUpgradeSpell = function () {
        try {
            if (!window.introEpisodeActive || !window.introSpellBookGiven || window.introSpellUpgraded) return;
            window.introSpellUpgraded = true;
            window.introUpgradeNotice = true;
            saveNow();
            if (typeof window.renderMagic === 'function') window.renderMagic();
            setTimeout(function () {
                if (window.introEpisodeActive && window.introSpellUpgraded && !window.introHoratiusCallHeard) {
                    window.startIntroHoratiusCall();
                }
            }, 1300);
        } catch (e) { console.error('introUpgradeSpell:', e); }
    };

    window.introLeaveShop = function () {
        try {
            if (!window.introEpisodeActive) return;
            if (window.introHoratiusCallHeard) {
                window.openIntroProspektariumHub();
            } else {
                window.openIntroStreetHub();
            }
        } catch (e) { console.error('introLeaveShop:', e); }
    };

    // === 5. ЗВОНОК ИЗБАВИТЕЛЯ В ГОЛОВУ (СТОП-ТОЧКА ЧАСТИ 1) ===

    window.startIntroHoratiusCall = function () {
        try {
            if (!window.introEpisodeActive || window.introHoratiusCallHeard) return;
            window.introEpisodeStage = 'call';
            saveNow();
            hideHub();
            openDialogueBackdrop('img/bg_irismond_library.webp', 'linear-gradient(rgba(12,8,4,0.5), rgba(6,4,2,0.78))');
            window.beClear();
            window.beNarr('В висках тонко звенит — стеклянно, будто мысль вкладывают прямо в голову.');
            window.beBtn('...', function () {
                window.beClear();
                window.beSay('icons/order_emblem.png', '', '#9fd8ff', 'Избавитель', 'Румис, загляни в инквизицию. Мастер Гораций просит забрать у них кое-какой отчёт. Выручишь?');
                const closeCall = function () {
                    window.introHoratiusCallHeard = true;
                    saveNow();
                    if (typeof window.beClose === 'function') window.beClose();
                    setTimeout(function () {
                        if (!window.introEpisodeActive || window.introCultistsDefeated) return;
                        if (window.introShopHubActive) window.openIntroShopHub();
                        else if (window.introStreetHubActive) window.openIntroStreetHub();
                        else if (window.introBarracksHubActive) window.openIntroBarracksHub();
                        else window.openIntroShopHub();
                    }, 500);
                };
                const finishCall = function (reply, emo, color, answer) {
                    window.beClear();
                    window.beHero(reply, emo, color);
                    window.beBtn('...', function () {
                        window.beClear();
                        window.beSay('icons/order_emblem.png', '', '#9fd8ff', 'Избавитель', answer);
                        window.beBtn('...', closeCall);
                    });
                };
                window.beBtn('Ну, раз мастер просит — зайду.', function () {
                    finishCall('Ну, раз мастер просит — зайду.', 'smirk', '#aaffaa', 'Вот и славно. Я так и передам мастеру.');
                });
                window.beBtn('Опять бумаги... Ладно, только ради мастера.', function () {
                    finishCall('Опять бумаги... Ладно, только ради мастера. Но если что перепутаю — не обессудьте.', 'concern', '#ffcc66', 'Постарайся не перепутать. Мастер ценит порядок в отчётах.');
                });
            });
        } catch (e) { console.error('startIntroHoratiusCall:', e); }
    };

    // ============================================================================
    // === 5. ДОРОГА В ИНКВИЗИЦИЮ: ПРОСПЕКТАРИУМ, ГАЛДИК И КОРОЛЬ ===
    // ============================================================================

    window.openIntroProspektariumHub = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'prosp';
            closeOtherHubs();
            closeDialogueIfOpen();
            setBg('img/bg_intro_prospektarium_day.webp', 'img/bg_irismond_upper_day.webp');
            showHubChrome();
            saveNow();
        } catch (e) { console.error('openIntroProspektariumHub:', e); }
    };

    window.startIntroProspektariumScene = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            if (!window.introHoratiusCallHeard) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'prosp';
            closeOtherHubs();
            hideHub();
            hideNavAndMenu();
            saveNow();
            if (!window.introGaldikSeen) {
                window.showIntroGaldikScene();
            } else if (!window.introKingSeen) {
                window.showIntroKingScene();
            } else {
                window.openIntroSpireHub();
            }
        } catch (e) { console.error('startIntroProspektariumScene:', e); }
    };

    window.showIntroGaldikScene = function () {
        try {
            hideHub();
            hideNavAndMenu();
            openDialogueBackdrop('img/bg_intro_prospektarium_day.webp', 'linear-gradient(rgba(8,10,18,0.42), rgba(8,10,18,0.72))', 'img/bg_irismond_upper_day.webp');
            window.beClear();
            window.beHero('Хм... А кто это там вышагивает?');
            window.beBtn('...', function () {
                window.beClear();
                window.beSay('icons/intro_galdik_young.png', '', '#d4af37', '???', '...', undefined, 'icons/galdik_ball.png');
                window.beBtn('...', function () {
                    window.beClear();
                    window.beHero('Ба, это же Галдик из инквизиторов. Эй, как дела?', 'smirk');
                    window.beBtn('...', function () {
                        window.beClear();
                        window.beSay('icons/intro_galdik_young.png', '', '#d4af37', 'Галдик', 'Иди своей дорогой... избавитель.', undefined, 'icons/galdik_ball.png');
                        window.beBtn('...', function () {
                            window.beClear();
                            window.beHero('Ну как знаешь...');
                            window.beBtn('...', function () {
                                window.introGaldikSeen = true;
                                saveNow();
                                window.showIntroKingScene();
                            });
                        });
                    });
                });
            });
        } catch (e) { console.error('showIntroGaldikScene:', e); }
    };

    window.showIntroKingScene = function () {
        try {
            hideHub();
            hideNavAndMenu();
            openDialogueBackdrop('img/bg_intro_king_glance_day.webp', 'linear-gradient(rgba(8,10,18,0.42), rgba(8,10,18,0.72))', 'img/bg_irismond_upper_day.webp');
            window.beClear();
            window.beNarr('Над крышами, на стене дворца Вершина — неподвижная фигура в тёмном плаще и короне. С такого расстояния её легко принять за часть самого камня.');
            window.beBtn('...', function () {
                window.beClear();
                window.beHero('А там кто? Король? Странно, что в такое время он вышел на стену... Наверное, ему просто нравится наблюдать за городом сверху...');
                window.beBtn('Идти вперёд', function () {
                    window.introKingSeen = true;
                    saveNow();
                    blinkTo(function () {
                        if (window.introEpisodeActive) window.openIntroSpireHub();
                    });
                });
            });
        } catch (e) { console.error('showIntroKingScene:', e); }
    };

    // ============================================================================
    // === 6. ШПИЛЬ ИНКВИЗИЦИИ: ПРИЁМНАЯ, НОВАРИЙ И СТАРЫЕ РЫНКИ ===
    // ============================================================================

    window.openIntroSpireHub = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'spire';
            closeOtherHubs();
            closeDialogueIfOpen();
            setBg('img/bg_intro_inquisition_spire_day.webp', 'img/bg_irismond_castle_church_day.webp');
            showHubChrome();
            saveNow();
        } catch (e) { console.error('openIntroSpireHub:', e); }
    };

    window.startIntroInquisitionHallScene = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            if (!window.introHoratiusCallHeard) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'hall';
            closeOtherHubs();
            hideHub();
            hideNavAndMenu();
            saveNow();
            openDialogueBackdrop('img/bg_intro_inquisition_hall_day.webp', 'linear-gradient(rgba(8,8,14,0.52), rgba(8,8,14,0.78))', 'img/bg_irismond_castle_church_day.webp');
            window.beClear();
            window.showIntroInquisitorStep(1);
        } catch (e) { console.error('startIntroInquisitionHallScene:', e); }
    };

    window.showIntroInquisitorStep = function (step) {
        try {
            const INQ_FALLBACK = 'icons/inq_soldier.png';
            window.beClear();
            if (step === 1) {
                window.beSay('icons/intro_inquisitor.png', '', '#ffcc66', 'Инквизитор', 'Рада вас видеть, господин. Чем могу быть полезна?', undefined, INQ_FALLBACK);
                window.beBtn('...', function () { window.showIntroInquisitorStep(2); });
            } else if (step === 2) {
                window.beHero('Я из Ордена Избавителей. Проведите меня к Новарию, надо забрать кое-какие бумаги.');
                window.beBtn('...', function () { window.showIntroInquisitorStep(3); });
            } else if (step === 3) {
                window.beSay('icons/intro_inquisitor.png', '', '#ffcc66', 'Инквизитор', 'Хорошо. Раз вы из Ордена, назовите своё имя.', undefined, INQ_FALLBACK);
                window.beBtn('...', function () { window.showIntroInquisitorStep(4); });
            } else if (step === 4) {
                window.beHero('Меня зовут Румис.', 'concern');
                window.beBtn('...', function () { window.showIntroInquisitorStep(5); });
            } else if (step === 5) {
                window.beSay('icons/intro_inquisitor.png', '', '#ffcc66', 'Инквизитор', 'Извините, что не узнала. Румис, пройдёмте.', undefined, INQ_FALLBACK);
                window.beBtn('...', function () {
                    window.introInquisitorMet = true;
                    saveNow();
                    if (typeof window.beClose === 'function') window.beClose();
                    setTimeout(function () {
                        if (window.introEpisodeActive) window.openIntroOfficeHub();
                    }, 500);
                });
            }
        } catch (e) { console.error('showIntroInquisitorStep:', e); }
    };

    window.openIntroOfficeHub = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'office';
            closeOtherHubs();
            closeDialogueIfOpen();
            setBg('img/bg_intro_inquisition_office.webp', 'img/bg_irismond_castle_church_day.webp');
            showHubChrome();
            saveNow();
        } catch (e) { console.error('openIntroOfficeHub:', e); }
    };

    window.startIntroNovariyScene = function (fromStep) {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            if (!window.introHoratiusCallHeard) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'office';
            closeOtherHubs();
            hideHub();
            hideNavAndMenu();
            let startAt = Number(fromStep);
            if (!(startAt >= 1 && startAt <= 11)) startAt = 1;
            saveNow();
            openDialogueBackdrop('img/bg_intro_inquisition_office.webp', 'linear-gradient(rgba(8,8,14,0.52), rgba(8,8,14,0.78))', 'img/bg_irismond_castle_church_day.webp');
            window.beClear();
            window.showIntroNovariyStep(startAt);
        } catch (e) { console.error('startIntroNovariyScene:', e); }
    };

    window.showIntroNovariyStep = function (step) {
        try {
            const NOV_ICON = 'icons/intro_novariy.png';
            const NOV_FB = 'icons/card_inquisition_gear.png';
            const sayNov = function (text) {
                window.beSay(NOV_ICON, '', '#ffcc66', 'Первый инквизитор Новарий', text, undefined, NOV_FB);
            };
            window.beClear();
            if (step === 1) {
                sayNov('О, Румис. Чем обязан вашему высочайшему визиту?');
                window.beBtn('...', function () { window.showIntroNovariyStep(2); });
            } else if (step === 2) {
                window.beHero('Хватит шутить. Дай мне отчёт о происхождении последних доставленных в столицу артефактов.');
                window.beBtn('...', function () { window.showIntroNovariyStep(3); });
            } else if (step === 3) {
                sayNov('О, так тебя мастер послал? Я думал, ты со мной поболтать зашёл, чаю выпить...');
                window.beBtn('...', function () { window.showIntroNovariyStep(4); });
            } else if (step === 4) {
                window.beHero('Откажусь. У меня с последнего такого чаепития живот не перестаёт болеть.');
                window.beBtn('...', function () { window.showIntroNovariyStep(5); });
            } else if (step === 5) {
                sayNov('Вот, держи этот треклятый отчёт. И передай мастеру, что я жду его в гости!');
                window.introPapersTaken = true;
                saveNow();
                window.beBtn('...', function () { window.showIntroNovariyStep(6); });
            } else if (step === 6) {
                window.beHero('Пусть лучше он останется в неведении, не порти ему настроение...');
                window.beBtn('...', function () { window.showIntroNovariyStep(7); });
            } else if (step === 7) {
                sayNov('Кстати, до меня дошли презабавные слухи: в Мидлоке снова объявился Жерар Лагар, Заклинатель Могил. Говорят, теперь он якобы повелевает призраками. Вот уж кто всегда умел найти себе приятную компанию.');
                window.beBtn('...', function () { window.showIntroNovariyStep(8); });
            } else if (step === 8) {
                window.beHero('Хоть призраками, хоть тараканами — мне без разницы.');
                window.beBtn('...', function () { window.showIntroNovariyStep(9); });
            } else if (step === 9) {
                window.beSay('icons/intro_inquisitor_alarm.png', '', '#ffcc66', 'Инквизитор', 'Господин Новарий, господин Румис, беда! В районе Старых рынков задержали культистов Нозхога. Они сопротивляются до последнего — двоих наших уже убили!', undefined, 'icons/inq_soldier.png');
                window.beBtn('...', function () { window.showIntroNovariyStep(10); });
            } else if (step === 10) {
                sayNov('Ну, раз такое дело... (Обращается к Румису.) Не поможешь мне с ними? Доброе дело к себе в карму запишешь.');
                window.beBtn('...', function () { window.showIntroNovariyStep(11); });
            } else if (step === 11) {
                window.beHero('Только ради тех, кого они успели убить. Идём.', 'determined');
                window.beBtn('...', function () {
                    window.introNovariyDone = true;
                    saveNow();
                    blinkTo(function () {
                        if (window.introEpisodeActive) window.openIntroOldMarketsHub();
                    });
                });
            }
        } catch (e) { console.error('showIntroNovariyStep:', e); }
    };

    window.openIntroOldMarketsHub = function () {
        try {
            if (!window.introEpisodeActive || window.introCultistsDefeated) return;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introEpisodeStage = 'markets';
            window.introOldMarketsOpen = true;
            closeOtherHubs();
            closeDialogueIfOpen();
            setBg('img/bg_intro_old_markets_day.webp', 'img/bg_irismond_upper_day.webp');
            showHubChrome();
            saveNow();
        } catch (e) { console.error('openIntroOldMarketsHub:', e); }
    };

    window.startIntroBattle = function () {
        try {
            if (!window.introEpisodeActive) return;
            window.introEpisodeStage = 'battle';
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introNovariyDone = true;
            window.introOldMarketsOpen = true;
            closeOtherHubs();
            // Возобновление из меню («Продолжить» → openGameHub → resumeIntroEpisode):
            // хаб мог остаться скрытым с opacity 0, а startBattle лишь выставляет display.
            const introHubEl = document.getElementById('game-hub');
            if (introHubEl) {
                introHubEl.style.display = 'flex';
                introHubEl.style.opacity = '1';
            }
            saveNow();
            if (typeof window.startBattle === 'function') {
                window.startBattle('intro_cultists', true);
            }
        } catch (e) { console.error('startIntroBattle:', e); }
    };

    // ============================================================================
    // === 7. ФИНАЛ СНА: ТИШИНА ПОСЛЕ БОЯ, МОРГАНИЕ И ГОЛОС «???» ===
    // ============================================================================

    window.startIntroOutro = function () {
        try {
            window.introEpisodeActive = true;
            window.introEpisodeStage = 'outro';
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introOldMarketsOpen = false;
            hideHub();
            hideNavAndMenu();
            const hubEl = document.getElementById('game-hub');
            if (hubEl) hubEl.style.background = '';
            saveNow();
            // Кнопки и панели боя скрыты — остаётся только фон боя, поверх него диалог.
            openDialogueBackdrop('img/bg_intro_cultists_battle.webp', 'linear-gradient(rgba(8,6,14,0.35), rgba(6,5,12,0.72))', ['img/bg_irismond_castle_church_day.webp', 'img/bg_forest.jpg']);
            window.beClear();
            window.beHero('Ну и поделом тебе.', 'smirk');
            const introOutroNext = function () {
                window.beClear();
                window.beHero('Какого...', 'concern');
                window.beBtn('...', function () {
                    blinkTo(function () {
                        window.beClear();
                        if (window.AudioController) window.AudioController.play('bgm-spirit-past', true);
                        window.beSay('icons/spirit_past.png', '', '#b9c8ff', '???', '…но ты же знаешь, что прошлого не вернёшь... давай же вспомним, что произошло в тот день...');
                        window.beBtn('...', function () {
                            // Фон боя гаснет — они остаются в темноте; финальная реплика та же.
                            setBg('img/bg_intro_dream_darkness.webp', 'img/bg_irismond_castle_church_day.webp');
                            window.beClear();
                            window.beBtn('...', function () {
                                if (window.__isDemo) {
                                    if (typeof window.showDemoEndScreen === 'function') window.showDemoEndScreen();
                                } else if (typeof window.finishIntroEpisode === 'function') {
                                    window.finishIntroEpisode();
                                }
                            });
                        });
                    });
                });
            };
            window.beBtn('...', function () {
                if (window.introBallChoice === 'help') {
                    window.beClear();
                    window.beNarr('...А мальчишка с мячом всё ещё стоит перед глазами — и его «спасибо» почему-то греет сильнее, чем должно.');
                    window.beBtn('...', introOutroNext);
                } else if (window.introBallChoice === 'refuse') {
                    window.beClear();
                    window.beNarr('...А мальчишка с мячом так и остался стоять у стены. Ладно, не до него было.');
                    window.beBtn('...', introOutroNext);
                } else {
                    introOutroNext();
                }
            });
        } catch (e) { console.error('startIntroOutro:', e); }
    };

    window.finishIntroEpisode = function () {
        try {
            if (typeof window.cancelDialogueClose === 'function') window.cancelDialogueClose();
            if (typeof window.beClose === 'function') window.beClose();
            const ds = document.getElementById('dialogue-screen');
            if (ds) {
                ds.style.display = 'none';
                ds.style.opacity = '0';
                ds.style.zIndex = '60';
                ds.style.background = '';
                ds.classList.remove('crystal-call', 'dialogue-grimoire');
            }
            hideHub();
            hideStaticScreens();
            closeOtherHubs();

            // Сон закончился: карму, кошелёк и флаги эпизода в реальную игру не тащим.
            window.introEpisodeActive = false;
            window.introEpisodeStage = 'done';
            window.introEpisodeDone = true;
            window.introBarracksHubActive = false;
            window.introStreetHubActive = false;
            window.introShopHubActive = false;
            window.introBarracksLooked = false;
            window.introBarracksTalked = false;
            window.introBallChoice = '';
            window.introMagicSchool = '';
            window.introSpellBookGiven = false;
            window.introSpellUpgraded = false;
            window.introHoratiusCallHeard = false;
            window.introGaldikSeen = false;
            window.introKingSeen = false;
            window.introInquisitorMet = false;
            window.introNovariyDone = false;
            window.introPapersTaken = false;
            window.introOldMarketsOpen = false;
            window.introCultistsDefeated = false;
            const introTabDone = document.getElementById('tab-battle');
            if (introTabDone) introTabDone.classList.remove('intro-battle');

            playerGold = 0; window.playerGold = 0;
            playerRighteousness = 0; window.playerRighteousness = 0;
            playerApostasy = 0; window.playerApostasy = 0;
            const hubEl = document.getElementById('game-hub');
            if (hubEl) hubEl.style.background = '';
            saveNow();

            restoreNavAndMenu();
            if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
            if (typeof window.updateStatsUI === 'function') window.updateStatsUI();

            window.isPrologueActive = true;
            window.__pendingCutsceneResume = null;
            if (typeof window.startPrologueCutscene === 'function') {
                window.startPrologueCutscene();
            } else if (typeof window.startGame === 'function') {
                window.startGame();
            }
        } catch (e) { console.error('finishIntroEpisode:', e); }
    };

    // ============================================================================
    // === 8. ВОЗОБНОВЛЕНИЕ ПОСЛЕ F5 (resumeIntroEpisode) ===
    // ============================================================================

    window.resumeIntroEpisode = function () {
        try {
            if (!window.introEpisodeActive) return false;
            if (typeof window.cancelDialogueClose === 'function') window.cancelDialogueClose();
            const ds = document.getElementById('dialogue-screen');
            if (ds) { ds.style.display = 'none'; ds.style.opacity = '0'; }
            const stage = window.introEpisodeStage || 'wake';
            if (window.introCultistsDefeated || stage === 'outro') {
                window.startIntroOutro();
                return true;
            }
            if (stage === 'battle') {
                window.startIntroBattle();
                return true;
            }
            if (stage === 'prosp' || stage === 'inq') {
                if (!window.introGaldikSeen) {
                    window.openIntroProspektariumHub();
                } else if (!window.introKingSeen) {
                    window.showIntroKingScene();
                } else {
                    window.openIntroSpireHub();
                }
                return true;
            }
            if (stage === 'spire') {
                window.openIntroSpireHub();
                return true;
            }
            if (stage === 'hall') {
                if (!window.introInquisitorMet) window.startIntroInquisitionHallScene();
                else window.openIntroOfficeHub();
                return true;
            }
            if (stage === 'office') {
                if (window.introNovariyDone) {
                    window.openIntroOldMarketsHub();
                } else if (window.introPapersTaken) {
                    window.startIntroNovariyScene(6);
                } else {
                    window.openIntroOfficeHub();
                }
                return true;
            }
            if (stage === 'markets') {
                window.openIntroOldMarketsHub();
                return true;
            }
            if (stage === 'call') {
                if (!window.introHoratiusCallHeard) {
                    window.startIntroHoratiusCall();
                } else if (window.introShopHubActive) {
                    window.openIntroShopHub();
                } else if (window.introStreetHubActive) {
                    window.openIntroStreetHub();
                } else if (window.introBarracksHubActive) {
                    window.openIntroBarracksHub();
                } else {
                    window.openIntroShopHub();
                }
                return true;
            }
            if (stage === 'shop') {
                if (!window.introSpellBookGiven) {
                    window.startIntroShopScene();
                } else if (window.introSpellUpgraded && !window.introHoratiusCallHeard) {
                    window.startIntroHoratiusCall();
                } else {
                    window.openIntroShopHub();
                }
                return true;
            }
            if (stage === 'street' || stage === 'city') {
                window.openIntroStreetHub();
                return true;
            }
            if (stage === 'barracks') {
                window.openIntroBarracksHub();
                return true;
            }
            // stage === 'wake' (или неизвестная стадия) — начинаем с пробуждения.
            window.showIntroWakeScene();
            return true;
        } catch (e) {
            console.error('resumeIntroEpisode:', e);
            return false;
        }
    };

    // ============================================================================
    // === 9. ВОЗВРАЩЕНЦЫ ИЗ ДЕМО (только полная версия) ===
    // ============================================================================

    window.hasDemoReturnerSave = function () {
        try {
            if (window.__isDemo) return false;
            const seenKey = (window.__saveKeyPrefix || '') + 'izbavlenie_demo_return_seen';
            if (localStorage.getItem(seenKey) === '1') return false;
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i) || '';
                if (k.indexOf('demo_') === 0 && (k.indexOf('izbavlenieSave') !== -1 || k.indexOf('izb_save_') !== -1)) {
                    return true;
                }
            }
        } catch (e) {}
        return false;
    };

    window.markDemoReturnerSeen = function () {
        try {
            localStorage.setItem((window.__saveKeyPrefix || '') + 'izbavlenie_demo_return_seen', '1');
        } catch (e) {}
    };

    window.showIntroReturnerPrompt = function () {
        try {
            if (document.getElementById('intro-returner-modal')) return true;
            const modal = document.createElement('div');
            modal.id = 'intro-returner-modal';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.style.cssText = 'position:fixed; inset:0; z-index:100050; display:flex; align-items:center; justify-content:center; padding:20px; box-sizing:border-box; background:rgba(3,5,10,0.86); backdrop-filter:blur(3px);';
            modal.innerHTML = `
                <div style="width:100%; max-width:520px; padding:24px 22px; border-radius:8px; border:1px solid #8b6914; background:linear-gradient(180deg, rgba(24,22,34,0.98), rgba(10,9,16,0.98)); box-shadow:0 0 40px rgba(0,0,0,0.85), inset 0 0 28px rgba(212,175,55,0.08); color:#e0d7c7; text-align:center;">
                    <div style="font-size:2rem; margin-bottom:6px;"><img src="icons/card_moon.png" class="ui-icon" style="width:1em;height:1em;" alt=""></div>
                    <h2 style="margin:0 0 8px; font-family:'Kelly Slab','Cormorant Unicase',serif; color:#ffd276; font-size:1.45rem;">Вводный эпизод уже знаком вам</h2>
                    <div style="color:#88a3d6; font-size:0.82rem; letter-spacing:1px; text-transform:uppercase; margin-bottom:14px;">Найдено сохранение демо-версии</div>
                    <p style="margin:0 0 18px; line-height:1.5; text-align:left; color:#c8c0b2;">Демо-версия заканчивалась на сне Избавителя. В полной игре можно пройти вводный эпизод заново — или пропустить его и сразу перейти к прологу.</p>
                    <div style="display:flex; flex-direction:column; gap:10px;">
                        <button type="button" id="intro-returner-replay" class="start-btn glint-btn menu-btn" style="width:100%; min-height:44px; cursor:pointer;"><span class="btn-label">Пройти вводный эпизод заново</span></button>
                        <button type="button" id="intro-returner-skip" class="back-btn" style="width:100%; min-height:40px; cursor:pointer; margin-top:2px;">Пропустить вводный эпизод</button>
                        <button type="button" id="intro-returner-cancel" class="back-btn" style="width:100%; min-height:38px; cursor:pointer; color:#9aa3b2; border-color:#4a5262;">Отмена</button>
                    </div>
                </div>`;
            document.body.appendChild(modal);

            function choose(startWithIntro) {
                window.markDemoReturnerSeen();
                modal.remove();
                const menuApi = (typeof MainMenu !== 'undefined') ? MainMenu : window.MainMenu;
                if (menuApi && typeof menuApi.startFreshGame === 'function') {
                    menuApi.startFreshGame(startWithIntro);
                }
            }
            document.getElementById('intro-returner-skip').onclick = function () { choose(false); };
            document.getElementById('intro-returner-replay').onclick = function () { choose(true); };
            document.getElementById('intro-returner-cancel').onclick = function () { modal.remove(); };
            return true;
        } catch (e) {
            console.error('showIntroReturnerPrompt:', e);
            return false;
        }
    };

    // ============================================================================
    // === 10. БОЙ С КУЛЬТИСТАМИ НОЗХОГА (сценарий §2.7, §12) ===
    // Три фазы подряд: Культист Нозхога -> Культист-проклинатель ->
    // Культист-хранитель. Новарий — авто-ИИ (фазы 1–2), кражи навыков и
    // «Тёмные шипы» Хранителя (фаза 3). Без наград, без поражения.
    // Все временные поля боя сбрасываются через BATTLE_TRANSIENT_DEFAULTS
    // (combat_core.js), а интервалы — через window.combatIntervals.
    // ============================================================================

    function introLog(text, color) {
        try {
            if (typeof window.logBattle === 'function') window.logBattle(text, color || '#e0f7fa');
        } catch (e) {}
    }

    function introArr(val) {
        if (Array.isArray(val)) return val.slice();
        if (typeof val === 'string' && val) {
            try { const p = JSON.parse(val); return Array.isArray(p) ? p : []; } catch (e) {}
        }
        return [];
    }

    function introIconHtml(src, fallbacks, emoji, fontSize) {
        const chain = (Array.isArray(fallbacks) ? fallbacks : [fallbacks]).filter(Boolean);
        const base = src || chain.shift() || 'icons/enemy_cursed_thug.jpg';
        const fbList = chain.filter(f => f !== base);
        const fbAttr = fbList.length ? ` data-fallback="${fbList.join('|')}"` : '';
        return `<img src="${base}" alt=""${fbAttr} onerror="if(window.introBattleIconError){window.introBattleIconError(this);}else{this.style.display='none';}" style="width:100%; height:100%; object-fit:cover; transform: scale(1.05); border-radius:8px;">`;
    }

    window.introBattleIconError = function (img) {
        try {
            if (!img) return;
            const raw = img.getAttribute('data-fallback') || '';
            const list = raw ? raw.split('|').filter(Boolean) : [];
            const next = list.shift();
            if (next) {
                img.setAttribute('data-fallback', list.join('|'));
                img.src = next;
                return;
            }
        } catch (e) {}
        img.style.display = 'none';
    };

    function introPhaseConfig(phase) {
        if (phase === 2) {
            return { name: 'Культист-проклинатель', hp: 1600, dmg: 600, timer: 2100, icon: 'icons/intro_cultist_curser.png', fallback: 'icons/mad_cultist.png', emoji: '' };
        }
        if (phase === 3) {
            return { name: 'Культист-хранитель', hp: 2000, dmg: 720, timer: 2000, icon: 'icons/intro_cultist_keeper.png', fallback: 'icons/mad_cultist.png', emoji: '' };
        }
        return { name: 'Культист Нозхога', hp: 1200, dmg: 480, timer: 2200, icon: 'icons/intro_cultist.png', fallback: 'icons/mad_cultist.png', emoji: '' };
    }

    function introSetEnemyVisual(cfg) {
        try {
            const nameEl = document.getElementById('battle-enemy-name');
            if (nameEl) nameEl.innerText = cfg.name;
            const iconContainer = document.getElementById('battle-enemy-icon-container');
            if (iconContainer) {
                iconContainer.innerHTML = introIconHtml(cfg.icon, cfg.fallback, cfg.emoji, '2.5rem');
                iconContainer.style.border = 'none';
                iconContainer.style.background = 'transparent';
                iconContainer.style.boxShadow = '0 0 18px #b266ff';
            }
        } catch (e) {}
    }

    function introRefreshUI() {
        try {
            if (typeof window.renderBattleSpells === 'function') window.renderBattleSpells();
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        } catch (e) {}
    }

    function introMitigation(bs, raw) {
        let d = Number(raw) || 0;
        if ((bs.introPlayerArmorTurns || 0) > 0) d *= 0.65;
        if ((bs.introPlayerGraceTurns || 0) > 0) d *= 0.70;
        return d;
    }

    function introMitigationNote(bs) {
        const parts = [];
        if ((bs.introPlayerArmorTurns || 0) > 0) parts.push('броня');
        if ((bs.introPlayerGraceTurns || 0) > 0) parts.push('благословение');
        if (!parts.length) return '';
        const verb = parts.length > 1 ? 'ослабили' : (parts[0] === 'броня' ? 'ослабила' : 'ослабило');
        return ` <span style="color:#8fc4ff;">(${parts.join(' и ')} ${verb} удар)</span>`;
    }

    // Сон осознанный: Румис не может погибнуть — любой урон оставляет минимум 1 ХП.
    function introDamagePlayer(bs, raw) {
        const nominal = Math.max(0, Math.round(Number(raw) || 0));
        const before = Math.max(1, Math.round(Number(bs.playerHp) || 0));
        const after = Math.max(1, before - nominal);
        const dealt = Math.max(0, before - after);
        bs.playerHp = after;
        return { dealt: dealt, nominal: nominal, held: after === 1 && nominal > dealt, hp: after };
    }

    function introDreamDamageClause(res) {
        if (!res || res.dealt <= 0) return 'Сон удерживает вас на грани (1 ХП)';
        return `<b style="color:#ff6b6b;">−${res.dealt}</b> ХП${res.held ? ' <span style="color:#b9c8ff;">Сон не даёт вам упасть</span>' : ''}`;
    }

    function introDarknessAllowsSpell(sid, def) {
        if (sid === 'intro_ray') return true;
        if (sid === 'intro_school') return !def || def.school !== 'temptation';
        return false;
    }

    function introDarknessBreakHint() {
        const school = window.introMagicSchool || '';
        const info = (window.INTRO_MAGIC_SCHOOLS || {})[school];
        if (info && school !== 'temptation') return `лучом или заклинанием «${info.spell}»`;
        return 'лучом';
    }

    function introDarknessBlockReason(sid, def) {
        if (sid === 'intro_heal') return 'Тьма глушит лечение — развейте её ' + introDarknessBreakHint();
        if (sid === 'intro_school' && def && def.school === 'temptation') return 'Тьма глушит искушение — развейте её ' + introDarknessBreakHint();
        return 'Тьма глушит это заклинание — развейте её ' + introDarknessBreakHint();
    }

    function introCurseSealActive(bs) {
        return (Number(bs.introCultPhase) || 1) <= 2 && !!bs.introCurseDone && !bs.introCurseSealCleared && !bs.introNovariyActive;
    }

    function introSpellGender(name) {
        const s = String(name || '');
        if (/исцеление/i.test(s)) return 'neuter';
        if (/(броня|печать|стрела|тьма|искра)/i.test(s)) return 'fem';
        return 'masc';
    }

    function introTurnsWord(n) {
        const v = Math.abs(Number(n) || 0) % 100;
        const d = v % 10;
        if (v > 10 && v < 20) return 'ходов';
        if (d === 1) return 'ход';
        if (d >= 2 && d <= 4) return 'хода';
        return 'ходов';
    }

    // Урон по врагу: учитывает «Шип безумия» на Румисе (−30% его урона) и
    // похищенную Хранителем «Слоёную броню» (−35% получаемого им урона).
    // В фазе 2 до проклятия ХП не опускается ниже половины (800).
    function introDealDamage(raw) {
        const bs = window.battleState;
        let mult = 1;
        if ((bs.introRumisWeakenTurns || 0) > 0) mult *= 0.7;
        if ((bs.introEnemyArmorTurns || 0) > 0) mult *= 0.65;
        const nominal = Math.max(1, Math.round((Number(raw) || 0) * mult));
        const before = Math.max(0, Number(bs.enemyHp) || 0);
        let floor = 0;
        if ((bs.introCultPhase || 0) === 2 && !bs.introCurseDone) {
            floor = Math.floor((Number(bs.enemyMaxHp) || 1600) * 0.5);
        }
        let after = before - nominal;
        if (after < floor) after = floor;
        if (after < 0) after = 0;
        bs.enemyHp = after;
        const dealt = Math.max(0, before - after);
        return { dealt: dealt, nominal: nominal, clamped: dealt < nominal };
    }

    function introCanHeal(bs) {
        const maxP = Number(bs.playerMaxHp) || 8000;
        const hp = Number(bs.playerHp) || 0;
        return hp < maxP || introArr(bs.introSpikeTimers).length > 0 || (bs.introRumisWeakenTurns || 0) > 0 || !!bs.introRumisBlindCast || introCurseSealActive(bs);
    }

    window.introBattleGetSpell = function (spellId) {
        try {
            const upgraded = window.introSpellUpgraded === true;
            if (spellId === 'intro_ray') {
                return {
                    id: 'intro_ray', name: 'Боевой магический луч', cost: 12, color: '#7fd6ff',
                    icon: 'icons/spell_intro_magic_ray.png', iconFallback: '', emoji: '',
                    short: '200 урона',
                    desc: 'Базовый луч чистой магии: 200 урона. Рассеивает Тьму и не зависит от школы.'
                };
            }
            if (spellId === 'intro_heal') {
                return {
                    id: 'intro_heal', name: 'Исцеление ветерка', cost: 12, color: '#8fe6a8',
                    icon: 'icons/spell_intro_wind_heal.png', iconFallback: '', emoji: '',
                    short: '20% ХП · снять дебаффы',
                    desc: 'Лечит 20% здоровья и снимает все дебаффы, включая Тёмные шипы.'
                };
            }
            if (spellId === 'intro_school') {
                const school = window.introMagicSchool || '';
                const info = (window.INTRO_MAGIC_SCHOOLS || {})[school];
                if (!info) return null;
                if (school === 'temptation') {
                    const dmg = upgraded ? 286 : 260;
                    return {
                        id: 'intro_school', school: 'temptation', name: info.spell, cost: info.cost, color: '#d89bff',
                        icon: info.icon || 'icons/spell_intro_madness_spike.png', iconFallback: 'icons/spell_temptation.png', emoji: info.emoji || '',
                        short: dmg + ' урона · враг −30% урона (2 хода)',
                        desc: dmg + ' урона и враг бьёт на 30% слабее 2 хода.' + (upgraded ? ' Заклинание усилено книгой.' : ' Книга усиливает урон на 10%.')
                    };
                }
                if (school === 'protection') {
                    const turns = upgraded ? 4 : 3;
                    return {
                        id: 'intro_school', school: 'protection', name: info.spell, cost: info.cost, color: '#8fc4ff',
                        icon: info.icon || 'icons/spell_intro_layered_armor.png', iconFallback: 'icons/spell_shield.jpg', emoji: info.emoji || '',
                        short: '−35% получаемого урона (' + turns + ' хода)',
                        desc: 'Латы из света: получаемый урон −35% на ' + turns + ' хода.' + (upgraded ? ' Заклинание усилено книгой.' : ' Книга продлевает броню до 4 ходов.')
                    };
                }
                if (school === 'annihilation') {
                    const dmg = upgraded ? 308 : 280;
                    return {
                        id: 'intro_school', school: 'annihilation', name: info.spell, cost: info.cost, color: '#ffd27a',
                        icon: info.icon || 'icons/spell_intro_blinding_strike.png', iconFallback: 'icons/spell_annihilation.jpg', emoji: info.emoji || '',
                        short: dmg + ' урона · враг пропускает атаку',
                        desc: dmg + ' урона и враг пропускает следующую атаку.' + (upgraded ? ' Заклинание усилено книгой.' : ' Книга усиливает урон на 10%.')
                    };
                }
            }
        } catch (e) {}
        return null;
    };

    window.introBattleSpellsHtml = function () {
        try {
            const order = ['intro_ray', 'intro_school', 'intro_heal'];
            let html = '';
            order.forEach(function (sid) {
                const def = window.introBattleGetSpell(sid);
                if (!def) return;
                const color = def.color || '#d4af37';
                const title = String(def.desc || '').replace(/"/g, '&quot;');
                html += `
                <div class="battle-rune glint-btn" data-spell-id="${sid}" onclick="castSpell('${sid}')" title="${title}" style="position: relative; flex: 0 0 31%; min-width: 0 !important; padding: 6px 2px !important; box-sizing: border-box; cursor: pointer; transition: all 0.2s; border-color: ${color};">
                    <div style="width: 38px; height: 38px; margin: 0 auto 5px auto; border-radius: 6px; overflow: hidden; border: 1px solid ${color}; background: #000; display: flex; justify-content: center; align-items: center;">
                        ${introIconHtml(def.icon, def.iconFallback, def.emoji, '1.6rem')}
                    </div>
                    <div class="intro-rune-name" style="color: ${color}; font-weight: bold; font-size: 0.72rem; line-height: 1.12; text-align: center; white-space: normal; overflow-wrap: anywhere; width: 100%; min-height: 2.24em; display: flex; align-items: center; justify-content: center;">
                        ${def.name}
                    </div>
                    <div class="intro-rune-desc">${def.short || ''}</div>
                    <div class="intro-rune-cost" style="color: #00ffcc; font-size: 0.68rem; margin-top: 3px; background: rgba(0,0,0,0.5); padding: 2px 0; border-radius: 4px; text-align: center; width: 100%;">
                        Мана: ${def.cost}%
                    </div>
                </div>`;
            });
            return html;
        } catch (e) { console.error('introBattleSpellsHtml:', e); return ''; }
    };

    // Подсветка/блокировка рун (вызывается из updateBattleUI).
    window.introBattleStyleRune = function (rune, sid) {
        try {
            const bs = window.battleState;
            if (!rune || !bs) return;
            const def = window.introBattleGetSpell(sid);
            if (!def) { rune.style.display = 'none'; return; }
            const color = def.color || '#d4af37';
            const stolen = introArr(bs.introStolenSpells).indexOf(sid) !== -1;
            const now = Date.now();
            const cdLeftMs = Math.max(0, (bs.spellCooldown || 0) - now);
            const cdLeftSec = cdLeftMs > 0 ? (cdLeftMs / 1000).toFixed(1) : '';
            const darkBlocked = !!bs.introDarknessActive && !introDarknessAllowsSpell(sid, def);
            let hardBlock = false;
            let dimSoft = false;
            let interactive = true;
            let reason = def.desc || '';
            if (bs.introLock) {
                hardBlock = true; interactive = false; reason = '...';
            } else if (stolen) {
                hardBlock = true; reason = 'Навык похищен Хранителем — вернётся после его каста или если сбить концентрацию ударом.';
            } else if (darkBlocked) {
                hardBlock = true; reason = introDarknessBlockReason(sid, def);
            } else if (bs.introRumisBlindCast) {
                dimSoft = true; reason = 'Ослепление: следующее заклинание сорвётся (нажмите, чтобы потратить).';
            } else if (sid === 'intro_heal' && !introCanHeal(bs)) {
                hardBlock = true; interactive = false; reason = 'Раны затянуты, дебаффов нет.';
            } else if ((Number(bs.mana) || 0) < def.cost) {
                hardBlock = true; interactive = false; reason = `Недостаточно маны (нужно ${def.cost}%).`;
            } else if (cdLeftMs > 0) {
                dimSoft = true; reason = `Перезарядка: ещё ${cdLeftSec} с.`;
            } else if (bs.introDarknessActive) {
                reason = 'Тьма: это заклинание рассеет её.';
            }

            rune.style.position = 'relative';
            rune.style.borderColor = stolen ? '#555' : (darkBlocked ? '#3a2a5a' : color);
            if (hardBlock) {
                rune.style.opacity = '0.35';
                rune.style.filter = 'grayscale(100%)';
            } else if (dimSoft) {
                rune.style.opacity = '0.55';
                rune.style.filter = 'grayscale(50%)';
            } else {
                rune.style.opacity = '1';
                rune.style.filter = 'none';
            }
            // Заблокированные тьмой/краже/кулдауну руны остаются кликабельными,
            // чтобы игрок по клику увидел причину в логе.
            rune.style.pointerEvents = interactive ? 'auto' : 'none';
            rune.title = reason;

            const costEl = rune.querySelector('.intro-rune-cost');
            if (costEl) {
                if (stolen) {
                    costEl.innerText = 'Похищено';
                    costEl.style.color = '#d8a0ff';
                } else {
                    costEl.innerText = `Мана: ${def.cost}%`;
                    costEl.style.color = '#00ffcc';
                }
            }

            let badge = rune.querySelector('.intro-rune-badge');
            if (stolen) {
                if (!badge) {
                    badge = document.createElement('div');
                    badge.className = 'intro-rune-badge';
                    badge.style.cssText = 'position:absolute; top:2px; right:2px; font-size:0.55rem; line-height:1.1; padding:1px 4px; border-radius:4px; background:rgba(40,16,66,0.92); border:1px solid #b266ff; color:#e2c8ff; z-index:5; pointer-events:none; text-shadow:0 0 4px #000;';
                    rune.appendChild(badge);
                }
                badge.innerText = 'Похищено';
            } else if (badge) {
                badge.remove();
            }

            let cdEl = rune.querySelector('.intro-rune-cd');
            if (cdLeftMs > 0 && !hardBlock) {
                if (!cdEl) {
                    cdEl = document.createElement('div');
                    cdEl.className = 'intro-rune-cd';
                    cdEl.style.cssText = 'position:absolute; top:2px; left:2px; font-size:0.58rem; line-height:1.1; padding:1px 4px; border-radius:4px; background:rgba(0,0,0,0.82); border:1px solid #ffd27a; color:#ffd27a; z-index:5; pointer-events:none;';
                    rune.appendChild(cdEl);
                }
                cdEl.innerText = `${cdLeftSec} с`;
                cdEl.style.display = 'block';
            } else if (cdEl) {
                cdEl.remove();
            }
        } catch (e) {}
    };

    // Раньше тьма накрывала руны непроходимым оверлеем; теперь она лишь
    // блокирует часть заклинаний, а подсказка живёт в статусах и на рунах.
    function introEnsureDarknessOverlay() {
        try {
            const ov = document.getElementById('intro-darkness-overlay');
            if (ov) ov.remove();
        } catch (e) {}
    }

    window.introBattleUpdateUI = function () {
        try {
            const bs = window.battleState;
            if (!bs || bs.enemyType !== 'intro_cultists') return;

            const card = document.getElementById('battle-novariy-card');
            if (card) card.style.display = bs.introNovariyActive ? 'flex' : 'none';
            if (bs.introNovariyActive) {
                const iconEl = document.getElementById('battle-novariy-icon');
                if (iconEl && iconEl.getAttribute('data-ready') !== '1') {
                    iconEl.setAttribute('data-ready', '1');
                    iconEl.innerHTML = introIconHtml('icons/intro_novariy.png', 'icons/card_inquisition_gear.png', '', '2rem');
                    iconEl.style.border = 'none';
                    iconEl.style.background = 'transparent';
                }
                const maxN = Number(bs.introNovariyMaxHp) || 6000;
                const hpN = Math.max(0, Number(bs.introNovariyHp) || 0);
                const manaN = Math.max(0, Math.min(100, Number(bs.introNovariyMana) || 0));
                const hpBar = document.getElementById('battle-novariy-hp-bar');
                if (hpBar) hpBar.style.width = Math.max(0, (hpN / maxN) * 100) + '%';
                const hpText = document.getElementById('battle-novariy-hp-text');
                if (hpText) hpText.innerHTML = `<img src="icons/health.png" class="ui-icon" style="width: 1em; height: 1em; vertical-align: middle;"> ${Math.max(0, Math.floor(hpN))}`;
                const manaBar = document.getElementById('battle-novariy-mana-bar');
                if (manaBar) manaBar.style.width = manaN + '%';
                const manaText = document.getElementById('battle-novariy-mana-text');
                if (manaText) manaText.innerText = Math.floor(manaN) + '%';
                if (card) {
                    let roleEl = card.querySelector('.intro-novariy-role');
                    if (!roleEl) {
                        roleEl = document.createElement('div');
                        roleEl.className = 'intro-novariy-role';
                        roleEl.style.cssText = 'width:100%; margin-top:3px; padding-top:3px; border-top:1px solid rgba(185,228,255,0.2); color:#9fc7e6; font-size:0.62rem; line-height:1.2;';
                        card.appendChild(roleEl);
                    }
                    roleEl.innerText = 'Союзник · действует сам, тратя свою ману: лечит, прикрывает, бьёт';
                }
            }

            introEnsureDarknessOverlay();

            const enemyStatusEl = document.getElementById('intro-enemy-status');
            if (enemyStatusEl) {
                const intervalMs = Number(bs.enemyTimerInterval) || 2200;
                const intervalSec = (intervalMs / 1000).toFixed(1).replace('.', ',');
                let tempoLine;
                if (bs.introBattlePaused) {
                    tempoLine = 'Пауза — бой продолжится после диалога';
                } else if (bs.introLock) {
                    tempoLine = 'Смена противника...';
                } else if (!bs.hasPlayerAttacked) {
                    tempoLine = `Атака врага: каждые ${intervalSec} с после вашего первого заклинания`;
                } else if (bs.introDarknessActive) {
                    tempoLine = `Тьма глушит врага: атака начнётся после её рассеивания (каждые ${intervalSec} с)`;
                } else {
                    const nextAt = Number(bs.introEnemyNextAt) || (Date.now() + intervalMs);
                    const leftSec = (Math.max(0, nextAt - Date.now()) / 1000).toFixed(1).replace('.', ',');
                    tempoLine = `Атака врага через ${leftSec} с (каждые ${intervalSec} с)`;
                }
                const ep = [tempoLine];
                if (bs.introDarknessActive) ep.push('Тьма: глушит лечение и искушение — развейте её ' + introDarknessBreakHint());
                if ((bs.introEnemyWeakenTurns || 0) > 0) ep.push(`Ослаблен: урон −30% (${bs.introEnemyWeakenTurns} ${introTurnsWord(bs.introEnemyWeakenTurns)})`);
                if ((bs.introEnemyArmorTurns || 0) > 0) ep.push(`Броня: получаемый урон −35% (${bs.introEnemyArmorTurns} ${introTurnsWord(bs.introEnemyArmorTurns)})`);
                if ((bs.introEnemySkipTurns || 0) > 0) ep.push(bs.introEnemySkipTurns > 1 ? `Пропустит атак: ${bs.introEnemySkipTurns}` : 'Пропустит следующую атаку');
                enemyStatusEl.innerHTML = ep.map(function (t) { return `<span class="intro-status-line">${t}</span>`; }).join('');
                enemyStatusEl.style.display = 'block';
            }

            const playerStatusEl = document.getElementById('intro-player-status');
            if (playerStatusEl) {
                const pp = ['Сон: вы не можете погибнуть (минимум 1 ХП)'];
                if ((bs.introPlayerArmorTurns || 0) > 0) pp.push(`Броня: получаемый урон −35% (${bs.introPlayerArmorTurns} ${introTurnsWord(bs.introPlayerArmorTurns)})`);
                if ((bs.introPlayerGraceTurns || 0) > 0) pp.push(`Благословение: получаемый урон −30% (${bs.introPlayerGraceTurns} ${introTurnsWord(bs.introPlayerGraceTurns)})`);
                const spikes = introArr(bs.introSpikeTimers);
                if (spikes.length) pp.push(`Шипы: ${spikes.length} (−${70 * spikes.length}/ход)`);
                if ((bs.introRumisWeakenTurns || 0) > 0) pp.push(`Ослабление: ваш урон −30% (${bs.introRumisWeakenTurns} ${introTurnsWord(bs.introRumisWeakenTurns)})`);
                if (bs.introRumisBlindCast) pp.push('Ослепление: следующий каст сорвётся');
                if (introCurseSealActive(bs)) pp.push('Печать на Новарии — снимите «Исцелением ветерка»');
                playerStatusEl.innerHTML = pp.map(function (t) { return `<span class="intro-status-line">${t}</span>`; }).join('');
                playerStatusEl.style.display = 'block';
            }

            // В интро талантов нет — пустой контейнер не должен съедать высоту.
            const talentsEl = document.getElementById('battle-talents-container');
            if (talentsEl) talentsEl.style.display = talentsEl.children.length ? 'flex' : 'none';
        } catch (e) {}
    };

    // Прерывающий диалог Новария в бою: ставит таймеры/ходы на паузу и
    // продолжает бой только после нажатия кнопки.
    function introNovariyDialogue(text, btnLabel, afterClose) {
        try {
            const bs = window.battleState;
            if (!bs || bs.enemyType !== 'intro_cultists') return;
            bs.introBattlePaused = true;
            if (typeof window.beClear === 'function') window.beClear();
            if (typeof window.beBegin === 'function') {
                window.beBegin();
                const ds = document.getElementById('dialogue-screen');
                if (ds) {
                    ds.style.zIndex = '100000';
                    ds.classList.remove('crystal-call');
                }
            }
            if (typeof window.beSay === 'function') {
                window.beSay('icons/intro_novariy.png', '', '#b9e4ff', 'Новарий', text, undefined, 'icons/card_inquisition_gear.png');
            }
            const finish = function () {
                if (typeof window.beClear === 'function') window.beClear();
                if (typeof window.beClose === 'function') window.beClose();
                const b2 = window.battleState;
                if (b2 && b2.enemyType === 'intro_cultists') b2.introBattlePaused = false;
                if (typeof afterClose === 'function') {
                    try { afterClose(); } catch (e) { console.error('introNovariyDialogue afterClose:', e); }
                }
                // Пауза-диалог не должна «съедать» таймер врага: после закрытия
                // даём игроку полный интервал до следующего удара.
                if (b2 && b2.enemyType === 'intro_cultists' && b2.active && !b2.ended && !b2.introLock && b2.hasPlayerAttacked) {
                    introRestartEnemyTimer(Number(b2.enemyTimerInterval) || 2200);
                }
                introRefreshUI();
            };
            if (typeof window.beBtn === 'function') {
                window.beBtn(btnLabel || 'Дальше', finish);
            } else {
                finish();
            }
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        } catch (e) {
            console.error('introNovariyDialogue:', e);
            const bs2 = window.battleState;
            if (bs2) bs2.introBattlePaused = false;
        }
    }

    function introRestartEnemyTimer(ms) {
        try {
            const bs = window.battleState;
            if (!bs) return;
            if (bs.introEnemyTimerRef) { try { clearInterval(bs.introEnemyTimerRef); } catch (e) {} }
            bs.enemyTimerInterval = ms;
            bs.introEnemyNextAt = Date.now() + ms;
            bs.introEnemyTimerRef = setInterval(function () {
                bs.introEnemyNextAt = Date.now() + ms;
                if (bs.introBattlePaused) return;
                if (typeof window.introBattleEnemyTurn === 'function') window.introBattleEnemyTurn();
            }, ms);
            if (Array.isArray(window.combatIntervals)) window.combatIntervals.push(bs.introEnemyTimerRef);
        } catch (e) { console.error('introRestartEnemyTimer:', e); }
    }

    window.introBattleInit = function () {
        try {
            const bs = window.battleState;
            if (!bs || bs.enemyType !== 'intro_cultists') return;
            bs.introBattleStarted = true;
            bs.introCultPhase = 1;
            bs.introLock = false;
            bs.introBattlePaused = false;
            bs.introGwendinaLineShown = false;
            bs.hasPlayerAttacked = false;
            bs.introDarknessActive = true;
            bs.introDarknessDone = false;
            bs.introNovariyActive = true;
            bs.introNovariyMaxHp = 6000;
            bs.introNovariyHp = 6000;
            bs.introNovariyMana = 100;
            bs.introNovariyBurnCd = 0;
            bs.introEnemySkipTurns = 0;
            bs.introEnemyWeakenTurns = 0;
            bs.introEnemyArmorTurns = 0;
            bs.introPlayerArmorTurns = 0;
            bs.introPlayerGraceTurns = 0;
            bs.introRumisWeakenTurns = 0;
            bs.introRumisBlindCast = false;
            bs.introSpikeTimers = '';
            bs.introStolenSpells = '';
            bs.introPendingCasts = '';
            bs.introCurseDone = false;
            bs.introCurseSealCleared = false;
            bs.introKeeperLastStolen = '';
            bs.introKeeperStealStage = 0;
            bs.introKeeperTurnCount = 0;
            bs.introEnemyTimerRef = null;
            bs.introEnemyNextAt = 0;
            bs.introNovariyTimerRef = null;
            const introTab = document.getElementById('tab-battle');
            if (introTab) introTab.classList.add('intro-battle');

            const cfg1 = introPhaseConfig(1);
            bs.enemyMaxHp = cfg1.hp;
            bs.enemyHp = cfg1.hp;
            bs.enemyDmg = cfg1.dmg;
            bs.enemyBaseDmg = cfg1.dmg;
            bs.enemyTimerInterval = cfg1.timer;
            introSetEnemyVisual(cfg1);
            introLog('<b>Культист Нозхога</b> преграждает вам путь! Рядом с вами — <b>Новарий</b>.', '#b266ff');
            introLog('<b>ТЁМНОЕ ПРОНИКНОВЕНИЕ!</b> Тьма глушит лечение и искушение — развейте её ' + introDarknessBreakHint() + '!', '#7a5fd0');
            introLog('<b>Это сон:</b> вы не можете погибнуть — смертельный удар оставит 1 ХП.', '#b9c8ff');
            if (window.introBallChoice === 'help') {
                bs.introPlayerGraceTurns = 1;
                introLog('<b>Благословение мальчика:</b> тёплое «спасибо» бережёт вас — получаемый урон −30% (1 ход).', '#aaffaa');
            } else if (window.introBallChoice === 'refuse') {
                introLog('Мысль о мальчике с мячом, оставшемся у стены, царапает совесть...', '#ffcc66');
            }
            introLog('<b>Темп:</b> враг атакует сам каждые ~2,2 с после первого заклинания, Новарий действует сам. <b>Мана:</b> +2%/с — запас восполняется медленно, каждое заклинание ощутимо; выбирайте, на что его тратить: урон, лечение или защиту. Выберите заклинание ниже.', '#ffd27a');
            introRefreshUI();
            introNovariyDialogue('Тьма Нозхога глушит лечение и искушение. Развей её ' + introDarknessBreakHint() + ' — и не бойся: это сон, ты не погибнешь. Начни с заклинания ниже, а я прикрою.', 'В бой');
        } catch (e) { console.error('introBattleInit:', e); }
    };

    window.introBattleStartTimers = function () {
        try {
            const bs = window.battleState;
            if (!bs || bs.enemyType !== 'intro_cultists') return;
            introRestartEnemyTimer(bs.enemyTimerInterval || 2200);
            if (bs.introNovariyTimerRef) { try { clearInterval(bs.introNovariyTimerRef); } catch (e) {} }
            bs.introNovariyTimerRef = setInterval(function () {
                if (bs.introBattlePaused) return;
                if (typeof window.introBattleNovariyTurn === 'function') window.introBattleNovariyTurn();
            }, 2500);
            if (Array.isArray(window.combatIntervals)) window.combatIntervals.push(bs.introNovariyTimerRef);
        } catch (e) { console.error('introBattleStartTimers:', e); }
    };

    // --- Каст игрока ---
    window.introBattleCastSpell = function (spellId) {
        try {
            const bs = window.battleState;
            if (!bs || !bs.active || bs.ended || bs.enemyType !== 'intro_cultists') return;
            if (bs.introBattlePaused || bs.introLock) return;
            const now = Date.now();
            if (now < (bs.spellCooldown || 0)) {
                const left = ((bs.spellCooldown - now) / 1000).toFixed(1);
                introLog(`Перезарядка: ещё ${left} с.`, '#ffaa00');
                return;
            }

            const def = window.introBattleGetSpell(spellId);
            if (!def) {
                introLog('В этом сне вам доступны только три заклинания.', '#ffaa00');
                return;
            }
            if (introArr(bs.introStolenSpells).indexOf(spellId) !== -1) {
                introLog(`«${def.name}» похищен Хранителем — сбейте его концентрацию ударом, чтобы вернуть навык!`, '#b266ff');
                return;
            }
            const darknessWasActive = !!bs.introDarknessActive;
            if (darknessWasActive && !introDarknessAllowsSpell(spellId, def)) {
                introLog(`${introDarknessBlockReason(spellId, def)}.`, '#7a5fd0');
                return;
            }
            if (bs.introRumisBlindCast) {
                bs.introRumisBlindCast = false;
                introLog('<b>Ослепление!</b> Свет перед глазами рассыпается — заклинание срывается.', '#ffe066');
                introRefreshUI();
                return;
            }
            if (spellId === 'intro_heal' && !introCanHeal(bs)) {
                introLog('Ветерок не находит ран или чар, которые нужно снять.', '#8fe6a8');
                return;
            }
            if ((Number(bs.mana) || 0) < def.cost) {
                introLog(`Недостаточно маны! Требуется ${def.cost}%.`, '#ffaa00');
                return;
            }

            bs.mana = Math.max(0, (Number(bs.mana) || 0) - def.cost);
            bs.spellCooldown = Date.now() + 1000;
            const wasFirstCast = !bs.hasPlayerAttacked;
            bs.hasPlayerAttacked = true;
            // Первый каст запускает таймер врага с полного интервала, чтобы
            // игрок успел увидеть обратный отсчёт, а не получить удар сразу.
            if (wasFirstCast) introRestartEnemyTimer(Number(bs.enemyTimerInterval) || 2200);
            let damagedEnemy = false;

            if (spellId === 'intro_ray') {
                const res = introDealDamage(200);
                if (res.dealt > 0) damagedEnemy = true;
                introLog(`<b>БОЕВОЙ МАГИЧЕСКИЙ ЛУЧ</b> пронзает врага: <b style="color:#ffd700;">${res.dealt}</b> урона.${res.clamped ? ' <span style="color:#b266ff;">Проклятие не даёт ему упасть ниже половины ХП!</span>' : ''}`, '#7fd6ff');
            } else if (spellId === 'intro_heal') {
                const maxP = Number(bs.playerMaxHp) || 8000;
                const beforeHp = Number(bs.playerHp) || 0;
                const healed = Math.max(0, Math.min(maxP - beforeHp, Math.floor(maxP * 0.20)));
                bs.playerHp = Math.min(maxP, beforeHp + healed);
                const sealActive = introCurseSealActive(bs);
                const hadSpikes = introArr(bs.introSpikeTimers).length > 0;
                const hadDebuffs = hadSpikes || (bs.introRumisWeakenTurns || 0) > 0 || !!bs.introRumisBlindCast;
                bs.introSpikeTimers = '';
                bs.introRumisWeakenTurns = 0;
                bs.introRumisBlindCast = false;
                if (healed > 0) {
                    introLog(`<b>ИСЦЕЛЕНИЕ ВЕТЕРКА</b> омывает вас: +${healed} ХП${hadDebuffs ? ', все дебаффы и шипы сняты' : ''}.`, '#8fe6a8');
                } else {
                    introLog(`<b>ИСЦЕЛЕНИЕ ВЕТЕРКА</b> омывает вас: раны уже затянуты${hadDebuffs ? ', все дебаффы и шипы сняты' : ''}.`, '#8fe6a8');
                }
                if (sealActive) {
                    bs.introNovariyActive = true;
                    bs.introCurseSealCleared = true;
                    const maxN = Number(bs.introNovariyMaxHp) || 6000;
                    const beforeN = Math.max(0, Number(bs.introNovariyHp) || 0);
                    const healN = Math.max(0, Math.min(maxN - beforeN, Math.floor(maxN * 0.20)));
                    bs.introNovariyHp = Math.min(maxN, beforeN + healN);
                    introLog(`Исцеление ветерка смывает печать — Новарий снова в строю!${healN > 0 ? ` (+${healN} ХП Новарию)` : ''}`, '#8fe6a8');
                }
            } else if (spellId === 'intro_school') {
                const school = def.school;
                if (school === 'temptation') {
                    const base = window.introSpellUpgraded ? Math.round(260 * 1.1) : 260;
                    const res = introDealDamage(base);
                    if (res.dealt > 0) damagedEnemy = true;
                    bs.introEnemyWeakenTurns = 2;
                    introLog(`<b>ШИП БЕЗУМИЯ</b> вонзается в разум врага: <b style="color:#ffd700;">${res.dealt}</b> урона; он бьёт на 30% слабее (2 хода).${res.clamped ? ' <span style="color:#b266ff;">Проклятие держит его на ногах!</span>' : ''}`, '#d89bff');
                } else if (school === 'protection') {
                    const armorTurns = window.introSpellUpgraded ? 4 : 3;
                    bs.introPlayerArmorTurns = armorTurns;
                    const hadSpikes = introArr(bs.introSpikeTimers).length > 0;
                    bs.introSpikeTimers = '';
                    introLog(`<b>СЛОЁНАЯ БРОНЯ</b> окутывает вас: получаемый урон −35% на ${armorTurns} хода.${window.introSpellUpgraded ? ' Книга продлила защиту.' : ''}`, '#8fc4ff');
                    if (hadSpikes) introLog('Шипы раскрошены бронёй!', '#8fc4ff');
                } else if (school === 'annihilation') {
                    const base = window.introSpellUpgraded ? Math.round(280 * 1.1) : 280;
                    const res = introDealDamage(base);
                    if (res.dealt > 0) damagedEnemy = true;
                    bs.introEnemySkipTurns = 1;
                    introLog(`<b>ОСЛЕПЛЯЮЩИЙ УДАР</b>: <b style="color:#ffd700;">${res.dealt}</b> урона — враг ослеплён и пропустит следующую атаку.${res.clamped ? ' <span style="color:#b266ff;">Проклятие держит его на ногах!</span>' : ''}`, '#ffd27a');
                }
            }

            if (darknessWasActive) {
                bs.introDarknessActive = false;
                bs.introDarknessDone = true;
                introLog('Тьма рассеяна!', '#b9e4ff');
            }

            if (damagedEnemy && (Number(bs.introCultPhase) || 1) === 3 && (Number(bs.enemyHp) || 0) > 0) {
                introInterruptKeeperSteal(bs);
            }

            const phase = bs.introCultPhase || 1;
            if ((Number(bs.enemyHp) || 0) <= 0) {
                if (phase >= 3) { introBattleFinalBlow(); return; }
                introBattleAdvancePhase(phase + 1);
                return;
            }
            introRefreshUI();
        } catch (e) { console.error('introBattleCastSpell:', e); }
    };

    // --- Переход между фазами ---
    function introBattleAdvancePhase(next) {
        try {
            const bs = window.battleState;
            if (!bs || bs.ended) return;
            if (bs.introLock) return;
            bs.introLock = true;
            bs.enemyHp = 0;
            if (next === 2) introLog('<b>Культист Нозхога повержен!</b> Но тьма не отступает...', '#b266ff');
            else introLog('<b>Культист-проклинатель повержен!</b>', '#b266ff');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();

            setTimeout(function () {
                try {
                    if (!bs.active || bs.ended || bs.enemyType !== 'intro_cultists') return;
                    bs.introCultPhase = next;
                    const cfg = introPhaseConfig(next);
                    bs.enemyMaxHp = cfg.hp;
                    bs.enemyHp = cfg.hp;
                    bs.enemyDmg = cfg.dmg;
                    bs.enemyBaseDmg = cfg.dmg;

                    // ХП/мана Румиса переносятся, дебаффы сбрасываются.
                    bs.introSpikeTimers = '';
                    bs.introRumisWeakenTurns = 0;
                    bs.introRumisBlindCast = false;
                    bs.introPlayerArmorTurns = 0;
                    bs.introPlayerGraceTurns = 0;
                    bs.introEnemySkipTurns = 0;
                    bs.introEnemyWeakenTurns = 0;
                    bs.introEnemyArmorTurns = 0;

                    introSetEnemyVisual(cfg);

                    if (next === 2) {
                        introLog('<b>Культист-проклинатель</b> выступает из сумрака! Его взгляд ищет Новария...', '#b266ff');
                    } else if (next === 3) {
                        bs.introNovariyActive = false;
                        bs.introStolenSpells = '';
                        bs.introPendingCasts = '';
                        bs.introKeeperStealStage = 0;
                        bs.introKeeperTurnCount = 0;
                        introLog('<b>МГЛИСТЫЙ ЗАСЛОН!</b> Туман отрезает Новария — вы остаётесь один на один!', '#b9c8ff');
                        introLog('<b>Культист-хранитель</b> выходит из мглы!', '#b266ff');
                    }

                    introRestartEnemyTimer(cfg.timer);
                    bs.introLock = false;
                    introRefreshUI();
                } catch (e) {
                    console.error('introBattleAdvancePhase:', e);
                    bs.introLock = false;
                }
            }, 650);
        } catch (e) {
            console.error('introBattleAdvancePhase:', e);
            const bs2 = window.battleState;
            if (bs2) bs2.introLock = false;
        }
    }

    function introBattleFinalBlow() {
        try {
            const bs = window.battleState;
            if (!bs || bs.ended || bs.introLock) return;
            bs.introLock = true;
            bs.enemyHp = 0;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            introLog('<b>Культист-хранитель повержен!</b> Морок рассеивается...', '#ffd700');
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();

            let banner = document.getElementById('intro-victory-banner');
            if (banner) banner.remove();
            const tab = document.getElementById('tab-battle');
            if (tab) {
                banner = document.createElement('div');
                banner.id = 'intro-victory-banner';
                banner.style.cssText = 'position:fixed; inset:0; z-index:100001; display:flex; align-items:center; justify-content:center; text-align:center; padding:20px; background:radial-gradient(circle at 50% 45%, rgba(34,22,58,0.88), rgba(4,5,12,0.96)); color:#ffd700; font-family:\'Kelly Slab\',\'Cormorant Unicase\',serif; pointer-events:all;';
                banner.innerHTML = '<div><div style="font-size:1.6rem; letter-spacing:1px; text-shadow:0 0 18px rgba(255,215,0,0.55);">ПОБЕДА!</div><div style="margin-top:8px; color:#e0f7fa; font-size:1rem;">Сон рассеивается...</div></div>';
                tab.appendChild(banner);
            }

            setTimeout(function () {
                try {
                    const b = document.getElementById('intro-victory-banner');
                    if (b) b.remove();
                    if (typeof window.checkBattleEnd === 'function') window.checkBattleEnd();
                } catch (e) { console.error('introBattleFinalBlow timeout:', e); }
            }, 1800);
        } catch (e) { console.error('introBattleFinalBlow:', e); }
    }

    // --- Тик «Тёмных шипов» по Румису в начале хода врага ---
    function introTickSpikes(bs) {
        const stacks = introArr(bs.introSpikeTimers);
        if (!stacks.length) return;
        let total = 0;
        const next = [];
        stacks.forEach(function (t) {
            total += 70;
            const left = (Number(t) || 0) - 1;
            if (left > 0) next.push(left);
        });
        bs.introSpikeTimers = JSON.stringify(next);
        const res = introDamagePlayer(bs, total);
        introLog(`Тёмные шипы терзают вас: ${introDreamDamageClause(res)} (стаков: ${stacks.length}).`, '#b266ff');
        if (bs.playerHp <= 0) introCheckPlayerDown();
    }

    function introCheckPlayerDown() {
        const bs = window.battleState;
        if (!bs) return;
        if ((Number(bs.playerHp) || 0) <= 0 && typeof window.checkBattleEnd === 'function') {
            window.checkBattleEnd();
        }
    }

    function introEndTurnTick(bs, fresh) {
        fresh = fresh || {};
        if (!fresh.enemyArmor && (bs.introEnemyArmorTurns || 0) > 0) bs.introEnemyArmorTurns--;
        if (!fresh.rumisWeaken && (bs.introRumisWeakenTurns || 0) > 0) bs.introRumisWeakenTurns--;
        if ((bs.introPlayerArmorTurns || 0) > 0) bs.introPlayerArmorTurns--;
        if ((bs.introPlayerGraceTurns || 0) > 0) bs.introPlayerGraceTurns--;
        if ((bs.introEnemyWeakenTurns || 0) > 0) bs.introEnemyWeakenTurns--;
        if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
    }

    // --- Ход врага (вызывается таймером контроллера) ---
    window.introBattleEnemyTurn = function () {
        try {
            const bs = window.battleState;
            if (!bs || !bs.active || bs.ended || bs.enemyType !== 'intro_cultists') return;
            if (bs.introBattlePaused) return;
            if (!bs.hasPlayerAttacked || bs.introLock || bs.introDarknessActive) return;
            if ((Number(bs.enemyHp) || 0) <= 0) return;
            if (!bs.introCultPhase) bs.introCultPhase = 1;

            const fresh = { enemyArmor: false, rumisWeaken: false };

            introTickSpikes(bs);
            if (bs.playerHp <= 0) introCheckPlayerDown();
            if (bs.ended || bs.introLock) return;

            const phase = bs.introCultPhase;

            if (phase === 1 || phase === 2) {
                // Проклинатель на ходу при ХП <= половины (пол 800 держит до проклятия).
                if (phase === 2 && !bs.introCurseDone && (Number(bs.enemyHp) || 0) <= (Number(bs.enemyMaxHp) || 1600) * 0.5) {
                    bs.introCurseDone = true;
                    introLog('<b>ЦЕПЕНЕЮЩЕЕ ПРОКЛЯТИЕ!</b> Культист-проклинатель сковывает Новария багровой печатью!', '#b266ff');
                    bs.introNovariyActive = false;
                    introEndTurnTick(bs, fresh);
                    introRefreshUI();
                    introNovariyDialogue('Вот же гад... Эта печать сковывает меня по рукам и ногам. Румис, попробуй смыть её «Исцелением ветерка» — только оно снимет эту дрянь. Я пока не в строю.', 'Дальше');
                    return;
                }
                if ((bs.introEnemySkipTurns || 0) > 0) {
                    bs.introEnemySkipTurns--;
                    introLog('Культист ослеплён и пропускает ход!', '#ffe066');
                    introEndTurnTick(bs, fresh);
                    return;
                }
                const enemyName = phase === 2 ? 'Культист-проклинатель' : 'Культист Нозхога';
                let base = Number(bs.enemyDmg) || 480;
                const weakNote = (bs.introEnemyWeakenTurns || 0) > 0 ? ' <span style="color:#d89bff;">(ослаблен)</span>' : '';
                if ((bs.introEnemyWeakenTurns || 0) > 0) base *= 0.7;
                const hitNovariy = bs.introNovariyActive && Math.random() < 1 / 3;
                if (hitNovariy) {
                    const dmg = Math.max(1, Math.round(base));
                    bs.introNovariyHp = Math.max(0, (Number(bs.introNovariyHp) || 0) - dmg);
                    introLog(`<b>${enemyName}</b> бьёт по Новарию: <b style="color:#ff6b6b;">−${dmg}</b> ХП.${weakNote}`, '#ff9c9c');
                    if (bs.introNovariyHp <= 0) {
                        bs.introNovariyActive = false;
                        introLog('Новарий падает, выбитый из схватки!', '#b9e4ff');
                    }
                } else {
                    const res = introDamagePlayer(bs, Math.max(1, Math.round(introMitigation(bs, base))));
                    introLog(`<b>${enemyName}</b> атакует: ${introDreamDamageClause(res)}${introMitigationNote(bs)}.${weakNote}`, '#ff9c9c');
                    if (bs.playerHp <= 0) introCheckPlayerDown();
                }
                introEndTurnTick(bs, fresh);
                return;
            }

            // === ФАЗА 3: КУЛЬТИСТ-ХРАНИТЕЛЬ ===
            if ((bs.introEnemySkipTurns || 0) > 0) {
                bs.introEnemySkipTurns--;
                introLog('Ослепление! Культист-хранитель пропускает ход.', '#ffe066');
                introEndTurnTick(bs, fresh);
                return;
            }

            // Отложенный каст похищенного навыка (через ход после кражи).
            const pending = introArr(bs.introPendingCasts);
            if (pending.length) {
                const sid = pending.shift();
                bs.introPendingCasts = JSON.stringify(pending);
                introKeeperCastStolen(bs, sid, fresh);
                if (bs.playerHp <= 0) introCheckPlayerDown();
                introEndTurnTick(bs, fresh);
                return;
            }

            // Кража навыка на порогах 66% и 33% ХП (минимум дважды, каждый раз новый).
            const stage = bs.introKeeperStealStage || 0;
            if (stage < 2) {
                const maxHp = Number(bs.enemyMaxHp) || 2000;
                const hp = Number(bs.enemyHp) || 0;
                const threshold = stage === 0 ? 0.66 : 0.33;
                if (hp <= maxHp * threshold + 0.001) {
                    introKeeperStealSpell(bs);
                    introEndTurnTick(bs, fresh);
                    return;
                }
            }

            // Обычный ход: чередуем базовый удар и «Тёмные шипы» (каждый 2-й ход).
            bs.introKeeperTurnCount = (bs.introKeeperTurnCount || 0) + 1;
            const weakNote = (bs.introEnemyWeakenTurns || 0) > 0 ? ' <span style="color:#d89bff;">(ослаблен)</span>' : '';
            const weakMult = (bs.introEnemyWeakenTurns || 0) > 0 ? 0.7 : 1;
            if ((bs.introKeeperTurnCount % 2) === 0) {
                const res = introDamagePlayer(bs, Math.max(1, Math.round(introMitigation(bs, 300 * weakMult))));
                const stacks = introArr(bs.introSpikeTimers);
                stacks.push(3);
                bs.introSpikeTimers = JSON.stringify(stacks);
                introLog(`<b>ТЁМНЫЕ ШИПЫ!</b> Культист-хранитель вонзает в вас шипы: ${introDreamDamageClause(res)}${introMitigationNote(bs)}.${weakNote} Стаков: ${stacks.length} (−70 ХП/ход, 3 хода).`, '#b266ff');
                if (bs.playerHp <= 0) introCheckPlayerDown();
            } else {
                const base = (Number(bs.enemyDmg) || 720) * weakMult;
                const res = introDamagePlayer(bs, Math.max(1, Math.round(introMitigation(bs, base))));
                introLog(`<b>Культист-хранитель</b> атакует: ${introDreamDamageClause(res)}${introMitigationNote(bs)}.${weakNote}`, '#ff9c9c');
                if (bs.playerHp <= 0) introCheckPlayerDown();
            }
            introEndTurnTick(bs, fresh);
        } catch (e) { console.error('introBattleEnemyTurn:', e); }
    };

    function introKeeperStealSpell(bs) {
        try {
            const school = window.introMagicSchool || '';
            const all = ['intro_ray'];
            if ((window.INTRO_MAGIC_SCHOOLS || {})[school]) all.push('intro_school');
            all.push('intro_heal');
            const stolen = introArr(bs.introStolenSpells);
            const remaining = all.filter(function (id) { return stolen.indexOf(id) === -1; });
            function isAttack(id) {
                if (id === 'intro_ray') return true;
                if (id === 'intro_school') return school === 'temptation' || school === 'annihilation';
                return false;
            }
            // Нельзя забрать последний атакующий навык Румиса.
            let candidates = remaining.filter(function (id) {
                if (!isAttack(id)) return true;
                const attackersLeft = remaining.filter(function (x) { return x !== id && isAttack(x); });
                return attackersLeft.length > 0;
            });
            if (!candidates.length) candidates = remaining.slice();
            if (!candidates.length) return false;

            // После сорванной кражи не выбираем тот же навык повторно.
            const prevPick = bs.introKeeperLastStolen || '';
            const fresh = candidates.filter(function (id) { return id !== prevPick; });
            if (fresh.length) candidates = fresh;

            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            stolen.push(pick);
            bs.introStolenSpells = JSON.stringify(stolen);
            bs.introKeeperLastStolen = pick;
            const pending = introArr(bs.introPendingCasts);
            pending.push(pick);
            bs.introPendingCasts = JSON.stringify(pending);
            bs.introKeeperStealStage = (bs.introKeeperStealStage || 0) + 1;

            const def = window.introBattleGetSpell(pick);
            const nm = def ? def.name : pick;
            const gender = introSpellGender(nm);
            const verb = gender === 'fem' ? 'вырвана' : (gender === 'neuter' ? 'вырвано' : 'вырван');
            const pron = gender === 'fem' ? 'её' : 'его';
            introLog(`<b>ХРАНИТЕЛЬ КРАДЁТ НАВЫК!</b> «${nm}» ${verb} из вашего разума — в следующий ход Хранитель обратит ${pron} против вас. Сбейте его концентрацию ударом, чтобы вернуть навык!`, '#b266ff');
            introRefreshUI();
            return true;
        } catch (e) { console.error('introKeeperStealSpell:', e); return false; }
    }

    function introInterruptKeeperSteal(bs) {
        try {
            const pending = introArr(bs.introPendingCasts);
            const stolen = introArr(bs.introStolenSpells);
            if (!pending.length && !stolen.length) return;
            const names = [];
            pending.concat(stolen).forEach(function (id) {
                if (names.indexOf(id) !== -1) return;
                const def = window.introBattleGetSpell(id);
                const nm = def ? def.name : id;
                if (names.indexOf(nm) === -1) names.push(nm);
            });
            bs.introPendingCasts = '';
            bs.introStolenSpells = '';
            if (names.length) {
                const quoted = names.map(function (n) { return `«${n}»`; }).join(', ');
                introLog(`Удар сбивает концентрацию — ${quoted} ${names.length > 1 ? 'возвращаются' : 'возвращается'} к вам!`, '#ffd27a');
            }
            introRefreshUI();
        } catch (e) { console.error('introInterruptKeeperSteal:', e); }
    }

    function introReturnStolenSpell(bs, sid) {
        const stolen = introArr(bs.introStolenSpells);
        const idx = stolen.indexOf(sid);
        if (idx === -1) return;
        stolen.splice(idx, 1);
        bs.introStolenSpells = JSON.stringify(stolen);
        const def = window.introBattleGetSpell(sid);
        const nm = def ? def.name : sid;
        introLog(`Навык «${nm}» возвращается к вам.`, '#ffd27a');
    }

    function introKeeperCastStolen(bs, sid, fresh) {
        try {
            const school = window.introMagicSchool || '';
            if (sid === 'intro_ray') {
                const res = introDamagePlayer(bs, Math.max(1, Math.round(introMitigation(bs, 480))));
                introLog(`Хранитель обрушивает на вас похищенный «Боевой магический луч»: ${introDreamDamageClause(res)}${introMitigationNote(bs)}.`, '#b266ff');
            } else if (sid === 'intro_heal') {
                const maxHp = Number(bs.enemyMaxHp) || 2000;
                const before = Math.max(0, Number(bs.enemyHp) || 0);
                const after = Math.min(maxHp, before + Math.round(maxHp * 0.15));
                bs.enemyHp = after;
                const healed = after - before;
                introLog(healed > 0
                    ? `Хранитель сплетает похищенное «Исцеление ветерка» и восстанавливает <b style="color:#8fe6a8;">${healed}</b> ХП.`
                    : `Хранитель сплетает похищенное «Исцеление ветерка», но его раны уже затянуты.`, '#b266ff');
            } else if (sid === 'intro_school') {
                if (school === 'temptation') {
                    const res = introDamagePlayer(bs, Math.max(1, Math.round(introMitigation(bs, 560))));
                    bs.introRumisWeakenTurns = 2;
                    fresh.rumisWeaken = true;
                    introLog(`Хранитель обращает «Шип безумия» против вас: ${introDreamDamageClause(res)}${introMitigationNote(bs)}; ваши заклинания бьют на 30% слабее (2 хода).`, '#b266ff');
                } else if (school === 'protection') {
                    const armorTurns = window.introSpellUpgraded ? 4 : 3;
                    bs.introEnemyArmorTurns = armorTurns;
                    fresh.enemyArmor = true;
                    introLog(`Хранитель окутывается похищенной «Слоёной бронёй»: получаемый им урон −35% на ${armorTurns} хода.`, '#b266ff');
                } else if (school === 'annihilation') {
                    const res = introDamagePlayer(bs, Math.max(1, Math.round(introMitigation(bs, 600))));
                    bs.introRumisBlindCast = true;
                    introLog(`Хранитель бьёт похищенным «Ослепляющим ударом»: ${introDreamDamageClause(res)}${introMitigationNote(bs)}; свет меркнет — ваше следующее заклинание сорвётся.`, '#b266ff');
                }
            }
            introReturnStolenSpell(bs, sid);
            introRefreshUI();
        } catch (e) { console.error('introKeeperCastStolen:', e); }
    }

    // --- Авто-ИИ Новария (раз в ~2.5 с) ---
    window.introBattleNovariyTurn = function () {
        try {
            const bs = window.battleState;
            if (!bs || !bs.active || bs.ended || bs.enemyType !== 'intro_cultists') return;
            if (bs.introBattlePaused) return;
            if (!bs.hasPlayerAttacked || bs.introLock || bs.introDarknessActive) return;
            if (!bs.introNovariyActive || !bs.introNovariyMaxHp) return;
            if ((bs.introCultPhase || 1) > 2) return;
            if ((Number(bs.enemyHp) || 0) <= 0) return;

            bs.introNovariyMana = Math.min(100, (Number(bs.introNovariyMana) || 0) + 12);
            if ((bs.introNovariyBurnCd || 0) > 0) bs.introNovariyBurnCd--;

            const maxN = Number(bs.introNovariyMaxHp) || 6000;
            const hpN = Number(bs.introNovariyHp) || 0;
            const maxP = Number(bs.playerMaxHp) || 8000;
            const hpP = Number(bs.playerHp) || 0;
            const manaN = Number(bs.introNovariyMana) || 0;
            let acted = false;

            if (hpN < maxN * 0.6 && manaN >= 25) {
                bs.introNovariyMana = manaN - 25;
                const heal = Math.max(0, Math.min(maxN - hpN, Math.floor(maxN * 0.30)));
                bs.introNovariyHp = hpN + heal;
                introLog(`<b style="color:#b9e4ff;">Помощь Гвендины:</b> Новарий исцеляет себя на <b style="color:#8fe6a8;">${heal}</b> ХП.`, '#b9e4ff');
                acted = true;
            } else if (hpP < maxP * 0.7 && manaN >= 25) {
                bs.introNovariyMana = manaN - 25;
                bs.introPlayerGraceTurns = 3;
                introLog('<b style="color:#b9e4ff;">Помощь Гвендины:</b> «Держись, Румис!» — свет окутывает вас: получаемый урон −30% на 3 хода.', '#b9e4ff');
                acted = true;
                if (!bs.introGwendinaLineShown) {
                    bs.introGwendinaLineShown = true;
                    introNovariyDialogue('Держись, Румис! Эта тьма не по тебе — свет Гвендины прикроет тебя на три хода. Бей, пока печать не сомкнулась.', 'Дальше');
                }
            } else if ((bs.introNovariyBurnCd || 0) === 0 && manaN >= 30) {
                bs.introNovariyMana = manaN - 30;
                bs.introNovariyBurnCd = 3;
                const res = introDealDamage(260);
                introLog(`<b style="color:#b9e4ff;">Сжигающее мгновение!</b> Новарий обрушивает столб белого пламени: <b style="color:#ffd700;">${res.dealt}</b> урона.${res.clamped ? ' <span style="color:#b266ff;">Проклятие держит врага на ногах!</span>' : ''}`, '#b9e4ff');
                acted = true;
            } else if (manaN >= 10) {
                bs.introNovariyMana = manaN - 10;
                const res = introDealDamage(120);
                introLog(`<b style="color:#b9e4ff;">Светлый удар:</b> Новарий обрушивает на врага сгусток света — <b style="color:#ffd700;">${res.dealt}</b> урона.${res.clamped ? ' <span style="color:#b266ff;">Проклятие держит врага на ногах!</span>' : ''}`, '#b9e4ff');
                acted = true;
            }

            if (!acted) {
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
                return;
            }
            if ((Number(bs.enemyHp) || 0) <= 0) {
                const phase = bs.introCultPhase || 1;
                if (phase >= 3) introBattleFinalBlow();
                else introBattleAdvancePhase(phase + 1);
                return;
            }
            if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
        } catch (e) { console.error('introBattleNovariyTurn:', e); }
    };
})();
