/** startGameHook, submitNameAndStop, finishSetupHook, switchTabHook и все safeHook-хуки (внутри load-обёртки). Вынесен из встроенного <script> в index.html (2026-09-25).
 *  Порядок подключения js/app/* сохранён один в один с прежним порядком кода. */
        // === Аварийный выход из изолированных хабов (глава 3): возвращает
        // навигацию и обвязку, если рендер хаба упал с ошибкой ===
        window.showGlobalNav = function() {
            try {
                window.sectHubActive = false;
                window.alchemyHubActive = false;
                let nav = document.querySelector('.bottom-nav');
                if (nav) nav.style.display = 'flex';
                let menu = document.querySelector('#tab-main .menu-list');
                if (menu) menu.style.display = '';
            } catch (e) { console.error('showGlobalNav:', e); }
        };

        window.startGameHook = function() {
            // Вводный эпизод «Сон» — общее открытие полной игры (перед прологом)
            if (typeof window.startIntroEpisode === 'function') {
                window.startIntroEpisode();
                return;
            }
            window.isPrologueActive = true; 
            // музыку пролога включает startPrologueCutscene (не.play здесь —
            // иначе трек звучал бы ещё в главном меню)
            if (typeof window.startPrologueCutscene === 'function') {
                window.startPrologueCutscene();
            } else if (typeof window.startGame === 'function') {
                window.startGame();
            }
        };

        window.submitNameAndStop = function() {
            if (window.AudioController) window.AudioController.stop();
            if (typeof window.submitName === 'function') window.submitName();
        };

        window.finishSetupHook = function() {
            window.isPrologueActive = false; 
            // моргание по аналогу перехода пролог→выбор класса: под закрытыми
            // веками завершаем настройку и открываем игру (instantVisual=true —
            // чтобы хаб не появился раньше, чем веки сомкнутся).
            if (typeof window.playBlinkTransition === 'function') {
                window.playBlinkTransition(function() {
                    if (typeof window.finishSetup === 'function') window.finishSetup(true);

                    let hub = document.getElementById('game-hub');
                    if (hub) {
                        hub.style.display = 'flex';
                        hub.style.opacity = '1';
                    }

                    let bg = document.getElementById('global-bg');
                    if (bg) { bg.style.visibility = 'visible'; bg.style.opacity = '1'; }
                    window.playCurrentHubMusic();
                });
            } else {
                // запасной путь, если моргание недоступно
                if (typeof window.finishSetup === 'function') window.finishSetup();

                let hub = document.getElementById('game-hub');
                if (hub) {
                    hub.style.display = 'flex';
                    hub.style.opacity = '1';
                }

                let bg = document.getElementById('global-bg');
                if (bg) { bg.style.visibility = 'visible'; bg.style.opacity = '1'; }
                window.playCurrentHubMusic();
            }
        };

        window.switchTabHook = function(tabId, element) {
            if (typeof window.switchTab === 'function') window.switchTab(tabId, element);
            if (window.AudioController) {
                if (tabId === 'main') window.playCurrentHubMusic();
                else if (tabId === 'domain') window.AudioController.play('bgm-village', false);
            }
        };

        window.addEventListener('load', function() {
            function safeHook(funcName, hookFunc) {
                if (typeof window[funcName] === 'function') {
                    const orig = window[funcName];
                    window[funcName] = function(...args) {
                        hookFunc(...args);
                        return orig.apply(this, args);
                    };
                }
            }

            setTimeout(() => {
                if(typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
            }, 800);

            safeHook('showMidlockSlide', function() {
                setTimeout(() => { window.updateDynamicBackground(); }, 200);
            });

            safeHook('startGerardMindDialogue', function() {
                window.currentLocationVisual = 'townhall_base';
                window.updateDynamicBackground();
            });

            safeHook('playerDefeated', function() {
                window.currentLocationVisual = null;
                window.updateDynamicBackground();
                window.playCurrentHubMusic();
            });

            safeHook('updateMainCards', function() {
                if(typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
                // Часы и блок «Пропустить время» в меню персонажа (story_time.js).
                if(typeof window.ch3UpdateTimeMenu === 'function') window.ch3UpdateTimeMenu();
                // Зов старосты (гл. 3): после первой побочки хрусталь горит «Входящий зов».
                if(typeof window.ch3ElderCallCheck === 'function') window.ch3ElderCallCheck();
                // Уведомления журнала заданий: точка + плашка при изменении квеста.
                if(typeof window.checkQuestNotifyDot === 'function') window.checkQuestNotifyDot();
            });

            safeHook('startBattle', function(enemyId) {
                setTimeout(() => {
                    if (!window.AudioController) return;
                    
                    let midlockMusic = document.getElementById('bgm-menu-midlock');
                    let centerMusic = document.getElementById('bgm-midlock-center');
                    if (midlockMusic) midlockMusic.currentTime = 0;
                    if (centerMusic) centerMusic.currentTime = 0;
                    
                    let track = 'bgm-battle-normal'; 
                    let enemyNameEl = document.getElementById('battle-enemy-name');
                    
                    let name = enemyNameEl ? enemyNameEl.innerText.toLowerCase() : '';
                    let idStr = (enemyId || '').toString().toLowerCase();
                    
                    if (idStr === 'intro_cultists') {
                        // Вводный эпизод «Сон»: культисты Нозхога — «Литургия стали».
                        track = 'bgm-battle-inq';
                    } else if (idStr === 'mystery_youth' || name.includes('юнош')) {
                        track = 'bgm-battle-youth';
                    } else if (idStr === 'glouk' || name.includes('глоук')) {
                        // Глоук (босс первого акта гл. 3): своя тема «Обжора из глубин»
                        // (music/battle_glouk.mp3; до дропа файла трек молчит).
                        track = 'bgm-battle-glouk';
                    } else if (idStr === 'beast' || name.includes('тварь')) {
                        // Тварь у стены (квест барона): «Зубы под стеной».
                        track = 'bgm-battle-beast';
                    } else if ((idStr === 'spirit' && window.libraryGuardian) || name.includes('хранител')) {
                        // Дух-хранитель библиотеки (квест Лины): «Книга, что кричит».
                        track = 'bgm-battle-guardian';
                    } else if (idStr === 'spencer_javelins' || name.includes('джавелинс') || name.includes('спенсер') || name.includes('коут')) {
                        // Спенсер/Джавелинс Коут: «Ужас перед светом».
                        track = 'bgm-battle-spencer';
                    } else if (idStr === 'durrian_sparring' || name.includes('дурриан')) {
                        // Спарринг с Дуррианом: «Ученик и кулаки» (без мрачнобы).
                        track = 'bgm-battle-sparring';
                    } else if (idStr === 'baron_steizer' || name.includes('штейзер')) {
                        // Дуэль с бароном: «Мера и устав».
                        track = 'bgm-battle-baron';
                    } else if (idStr === 'ball_noble' || name.includes('дворян')) {
                        // Наглый дворянин на балу: «Вельможа в грязи» (комическая).
                        track = 'bgm-battle-noble';
                    } else if (idStr === 'galdik_madness') {
                        // Безумец на лесах (финал акта 3): своя тема (music/battle_galdik_madness.mp3).
                        track = 'bgm-battle-galdik-madness';
                    } else if (idStr === 'galdik_fake') {
                        // Мармас в облике «брата Галдика»: его тема (music/battle_marmas.mp3).
                        track = 'bgm-battle-marmas';
                    } else if (idStr === 'galdik_pair') {
                        // Аудит 24.11: у пары (Галдик+Мармас) своя тема — «Кольцо
                        // приговора» (music/battle_galdik.mp3 теперь на месте), а не
                        // безумие. Раньше стоял maddness только из-за старого 404.
                        track = 'bgm-battle-galdik';
                    } else if (idStr === 'galdik_intro' || name.includes('галдик')) {
                        // Галдик, «Кольцо приговора»: одноимённая тема.
                        track = 'bgm-battle-galdik';
                    } else if (idStr === 'cassian_gray' || name.includes('грей')) {
                        // Кассиан Грей — та же школа, что у ворот: «Литургия стали».
                        track = 'bgm-battle-inq';
                    } else if (idStr === 'inq_soldier' || name.includes('инквизи')) {
                        // Инквизиторы у ворот: «Литургия стали».
                        track = 'bgm-battle-inq';
                    } else if (idStr === 'necro_memory_soldier' || name.includes('солдат лорда')) {
                        // Хроноворд: солдаты лорда — «Память на клинках».
                        track = 'bgm-battle-memory';
                    } else if (idStr === 'girl' || idStr.includes('alicia') || name.includes('алис')) {
                        track = 'bgm-alicia';
                    } else if (idStr.includes('dragon') || name.includes('дракон')) {
                        track = 'bgm-battle-dragon';
                    } else if (name.includes('мертв') || name.includes('скелет') || name.includes('зомби') || name.includes('упырь') || name.includes('undead') || idStr.includes('undead')) {
                        track = 'bgm-battle-undead';
                    } else if (name.includes('некро') || idStr.includes('necro')) {
                        track = 'bgm-battle-necro';
                    } else if (name.includes('жерар') || name.includes('лагар') || idStr.includes('gerard')) {
                        track = 'bgm-gerard';
                    } else if (name.includes('кровопийца') || idStr.includes('bloodsucker')) {
                        track = 'bgm-bloodsucker';
                    } else if (name.includes('культист') || name.includes('призывател') || idStr.includes('cultist')) {
                        track = 'bgm-mad-cultist';
                    } else if (name.includes('прошл') || name.includes('тщедушн') || idStr.includes('past')) {
                        track = 'bgm-spirit-past';
                    }
                    
                    window.AudioController.play(track, true);

                    let playerIcon = document.getElementById('battle-player-icon');
                    if (playerIcon) {
                        let img = playerIcon.querySelector('img');
                        if (img) {
                            img.onerror = function() {
                                this.style.display = 'none';
                            };
                        }
                    }
                }, 50);
            });

            // Не перебиваем музыку сцен и боя: хаб-музыка только вне диалога и боя.
            safeHook('showLootAlert', function() {
                if ((window.battleState && window.battleState.active) || (typeof window.dlgOpen === 'function' && window.dlgOpen())) return;
                window.playCurrentHubMusic();
            });
            safeHook('closeLootAlert', function() {
                if ((window.battleState && window.battleState.active) || (typeof window.dlgOpen === 'function' && window.dlgOpen())) return;
                window.playCurrentHubMusic();
            });
            safeHook('endBattle', function() { window.playCurrentHubMusic(); });
            safeHook('closeBattleView', function() { window.playCurrentHubMusic(); });
            
            safeHook('switchTab', function(tabId) {
                if (window.AudioController) {
                    if (tabId === 'main') window.playCurrentHubMusic();
                    else if (tabId === 'domain') window.AudioController.play('bgm-village', false);
                }
            });

            safeHook('setDialoguePortrait', function() {
                if (window.AudioController) window.AudioController.duck();
                // Диалог = живое действие: сбрасывает челночную цепочку дорог (story_time.js).
                if (typeof window.ch3MarkAction === 'function') window.ch3MarkAction();
                // === СТАНДАРТ ДИАЛОГОВ: обычные диалоги поднимаем в <body> и прижимаем
                // к низу ЭКРАНА (фикс обрезки внутри .hub-container/.scrollable-content —
                // тот же паттерн, что fireOpenDialogue у «Огня в деревне»). Звонки по
                // кристаллу (.crystal-call) остаются на прежнем месте в хабе. ===
                const dscr = document.getElementById('dialogue-screen');
                if (dscr) dscr.classList.add('dialogue-grimoire');
                if (dscr && !dscr.classList.contains('crystal-call') && dscr.parentElement !== document.body) {
                    if (!window.__dlgHomeParent) {
                        window.__dlgHomeParent = dscr.parentElement;
                        window.__dlgHomeNext = dscr.nextSibling;
                    }
                    document.body.appendChild(dscr);
                    dscr.style.position = 'fixed';
                    dscr.style.top = '0';
                    dscr.style.left = '0';
                    dscr.style.width = '100%';
                    dscr.style.height = '100%';
                    dscr.style.zIndex = '100000';
                }
            });

            // Подъём экрана диалога сразу при загрузке: чтобы ПЕРВЫЙ шаг любой сцены
            // (ещё до первого портрета) рисовался у низа экрана, а не в потоке хаба.
            const dscrInit = document.getElementById('dialogue-screen');
            if (dscrInit && !dscrInit.classList.contains('crystal-call') && dscrInit.parentElement !== document.body) {
                if (!window.__dlgHomeParent) {
                    window.__dlgHomeParent = dscrInit.parentElement;
                    window.__dlgHomeNext = dscrInit.nextSibling;
                }
                document.body.appendChild(dscrInit);
                dscrInit.style.position = 'fixed';
                dscrInit.style.top = '0';
                dscrInit.style.left = '0';
                dscrInit.style.width = '100%';
                dscrInit.style.height = '100%';
                dscrInit.style.zIndex = '100000';
            }
            safeHook('closeDialogueView', function() {
                if (window.AudioController) window.AudioController.restore();
                // Стандарт диалогов: окно у низа экрана. Класс звонка снимаем при закрытии,
                // чтобы следующий обычный диалог не унаследовал кристальное позиционирование.
                const dscr = document.getElementById('dialogue-screen');
                if (dscr) { dscr.classList.remove('crystal-call'); dscr.classList.remove('dialogue-grimoire'); }
                // Сцены-визиты (ch3SceneMusic) сменяли музыку хаба — возвращаем её.
                if (typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
                // Сюжетные флаги выставляются в диалогах — проверяем новые записи здесь,
                // а не только после боя (иначе точка «новое» загорается со следующего боя).
                if (typeof window.checkNewAtlasEntries === 'function') window.checkNewAtlasEntries();
            });
            safeHook('goToVillage', function() { if (window.AudioController) window.AudioController.play('bgm-village', false); });
            // Подстраховка: диалоги, закрывающиеся напрямую (без closeDialogueView),
            // проходят через выход из боя/катсцены — снимаем класс и там.
            safeHook('endBattleView', function() {
                const dscr2 = document.getElementById('dialogue-screen');
                if (dscr2) { dscr2.classList.remove('crystal-call'); dscr2.classList.remove('dialogue-grimoire'); }
                setTimeout(window.checkNewAtlasEntries, 800);
            });
        });
