/** playCurrentHubMusic (музыка хаба) и updateDynamicBackground (смена глобального фона). Вынесен из встроенного <script> в index.html (2026-09-25).
 *  Порядок подключения js/app/* сохранён один в один с прежним порядком кода. */
        window.playCurrentHubMusic = function() {
            if (!window.AudioController) return;

            // === ВВОДНЫЙ ЭПИЗОД «Сон»: музыка хаба/финала, свои треки сцен не перебиваем ===
            if (window.introEpisodeActive) {
                const introStage = window.introEpisodeStage || '';
                if (window.introShopHubActive || window.introStreetHubActive
                    || introStage === 'prosp' || introStage === 'spire' || introStage === 'hall'
                    || introStage === 'office' || introStage === 'markets') {
                    window.AudioController.play('bgm-irismond-rich', false);
                } else if (introStage === 'outro') {
                    window.AudioController.play('bgm-spirit-past', false);
                }
                return;
            }

            if (window.isPrologueActive) return; 

            // === ПОБОЧНАЯ ИСТОРИЯ: горящая деревня звучит своим треком ===
            if (window.burningVillageActive) { window.AudioController.play('bgm-village-burning', false); return; }

            // === ГЛАВА 3 «ИРИСМУНД»: у каждого района и хаба — своя тема
            // (канон 04.10). Ветку держим ДО midlock-фолбэков: midlockIntroDone
            // в гл. 3 всегда true. Файлы дропает пользователь; до дропа — тихо. ===
            if (window.currentLocation === 'irismond') {
                let ch3Track = 'bgm-irismond-rich';
                if (window.act2NightLock) ch3Track = 'bgm-irismond-night';
                else if (window.irismondDistrict === 'castle') ch3Track = 'bgm-irismond-castle';
                else if (window.ballHubActive) ch3Track = 'bgm-irismond-ball';
                else if (window.manorHubActive) ch3Track = 'bgm-irismond-manor';
                else if (window.sectHubActive) ch3Track = 'bgm-irismond-sect';
                else if (window.alchemyHubActive) ch3Track = 'bgm-irismond-alchemy';
                else if (window.irismondDistrict === 'rich') ch3Track = 'bgm-irismond-rich';
                else if (window.irismondDistrict === 'lower') ch3Track = 'bgm-irismond-lower';
                else ch3Track = 'bgm-irismond-outskirts';
                window.AudioController.play(ch3Track, false);
                return;
            }
            
            let isDefeated = (typeof window.gerardDefeated !== 'undefined' && window.gerardDefeated) || (typeof gerardDefeated !== 'undefined' && gerardDefeated);
            let isCenter = (typeof window.midlockCenterUnlocked !== 'undefined' && window.midlockCenterUnlocked) || (typeof midlockCenterUnlocked !== 'undefined' && midlockCenterUnlocked);
            let isMidlock = (typeof window.midlockIntroDone !== 'undefined' && window.midlockIntroDone) || (typeof midlockIntroDone !== 'undefined' && midlockIntroDone);

            let track = 'bgm-menu-1'; 
            
            if (isCenter || isDefeated || window.currentLocationVisual === 'townhall_base' || (typeof window.townHallIllusionDone !== 'undefined' && window.townHallIllusionDone)) {
                track = 'bgm-midlock-center';
            } 
            else if (isMidlock) {
                track = 'bgm-menu-midlock';
            }
            
            window.AudioController.play(track, false);
        };

        window.updateDynamicBackground = function(immediate) {
            let bg = document.getElementById('global-bg');
            if (!bg) return;
            
            if (typeof battleState !== 'undefined' && battleState.isTutorial) {
                bg.src = 'img/bg_dragon_mountains.jpg';
                bg.style.visibility = 'visible';
                bg.style.opacity = '1';
                return;
            }
            
            // === ВВОДНЫЙ ЭПИЗОД «Сон»: свои фоны, без 500-мс затухания в лес ===
            if (window.introEpisodeActive) {
                if ((typeof battleState !== 'undefined' && battleState.enemyType === 'intro_cultists') || window.introEpisodeStage === 'battle') {
                    // Бой идёт поверх фона сцены — фон не трогаем
                    return;
                }
                const introStage = window.introEpisodeStage || '';
                let introSrc = '';
                let introFallback = '';
                if (window.introShopHubActive) introSrc = 'img/bg_irismond_library.webp';
                else if (window.introStreetHubActive) introSrc = 'img/bg_irismond_upper_day.webp';
                else if (window.introBarracksHubActive || introStage === 'wake' || introStage === 'barracks') introSrc = 'img/bg_irismond_castle_dorm_day.webp';
                else if (introStage === 'prosp') { introSrc = 'img/bg_intro_prospektarium_day.webp'; introFallback = 'img/bg_irismond_upper_day.webp'; }
                else if (introStage === 'spire') { introSrc = 'img/bg_intro_inquisition_spire_day.webp'; introFallback = 'img/bg_irismond_castle_church_day.webp'; }
                else if (introStage === 'hall') { introSrc = 'img/bg_intro_inquisition_hall_day.webp'; introFallback = 'img/bg_irismond_castle_church_day.webp'; }
                else if (introStage === 'office') { introSrc = 'img/bg_intro_inquisition_office.webp'; introFallback = 'img/bg_irismond_castle_church_day.webp'; }
                else if (introStage === 'markets') { introSrc = 'img/bg_intro_old_markets_day.webp'; introFallback = 'img/bg_irismond_upper_day.webp'; }
                else if (introStage === 'outro') {
                    if (bg.getAttribute('data-intro-want') === 'img/bg_intro_dream_darkness.webp') {
                        bg.style.visibility = 'visible';
                        bg.style.opacity = '1';
                        return;
                    }
                    introSrc = 'img/bg_intro_cultists_battle.webp';
                    introFallback = 'img/bg_irismond_castle_church_day.webp';
                }
                else if (introStage === 'inq') introSrc = window.introKingSeen ? 'img/bg_irismond_castle_church_day.webp' : 'img/bg_irismond_upper_day.webp';
                if (introSrc) {
                    const prevWant = bg.getAttribute('data-intro-want') || '';
                    if (prevWant !== introSrc) {
                        bg.setAttribute('data-intro-want', introSrc);
                        if (!bg.src.includes(introSrc)) {
                            bg.onerror = introFallback ? function () {
                                bg.onerror = null;
                                bg.src = introFallback;
                            } : null;
                            bg.src = introSrc;
                        }
                    }
                    bg.style.visibility = 'visible';
                    bg.style.opacity = '1';
                }
                return;
            }

            let newSrc = 'img/bg_forest.jpg'; 
            
            let isDefeated = (typeof window.gerardDefeated !== 'undefined' && window.gerardDefeated) || (typeof gerardDefeated !== 'undefined' && gerardDefeated);
            let isIllusionDone = (typeof window.townHallIllusionDone !== 'undefined' && window.townHallIllusionDone) || (typeof townHallIllusionDone !== 'undefined' && townHallIllusionDone);
            let isCenter = (typeof window.midlockCenterUnlocked !== 'undefined' && window.midlockCenterUnlocked) || (typeof midlockCenterUnlocked !== 'undefined' && midlockCenterUnlocked);
            let isMidlock = (typeof window.midlockIntroDone !== 'undefined' && window.midlockIntroDone) || (typeof midlockIntroDone !== 'undefined' && midlockIntroDone);

            if (window.burningVillageActive) {
                // === ПОБОЧНАЯ ИСТОРИЯ: у горящей деревни свой фон (арт уже «в огне»);
                // виньетка #fire-overlay и лёгкое затемнение — через applyFireVillageVisual ===
                newSrc = 'img/village_burning.webp';
            } else if (window.currentLocation === 'village') {
                // === Возвращение в родную деревню (гл. 2, через Амулет возврата):
                // показываем деревню, а не мидлоковские руины ===
                newSrc = 'img/village_redraw.webp';
            } else if (window.currentLocation === 'irismond') {
                // === ГЛАВА 3: фоны Ирисмунда (реестр имён — window.ch3BgFile в
                // story_chapter3.js). Улицы меняются со временем суток (ch3TimeOfDay),
                // интерьеры хабов — статичны. Пока арта нет, onerror роняет в bg_forest ===
                if (window.act3WallFinaleActive || (window.act3MadnessAtWall && !window.act3FinaleDone)) {
                    // ФИНАЛ ГЛ. 3 (ветка безумия, 28.11): финальная локация —
                    // крепостная стена (ночь, дождь), фон сцены у стены.
                    // 07.12: act3MadnessAtWall ставится уже на победе над Галдиком,
                    // поэтому ночной фон нужен и в хабе «Крепостная стена» до шага.
                    newSrc = 'img/bg_irismond_upper_night.webp';
                } else if (window.act3CarriageWaiting) {
                    // Финал ветки неразгадки: повозка на краю Мглистой Пустыни.
                    // Арт дропает пользователь (img/bg_misty_desert_edge.webp);
                    // пока файла нет, onerror ниже оставляет прежний фон.
                    newSrc = window.ch3BgFile('desertEdge');
                } else if (typeof window.ch3BgFile !== 'function') {
                    newSrc = 'img/bg_midlock.webp';
                } else if (window.irismondDistrict === 'castle') {
                    // АКТ 2: недостроенный замок Вистерионов; в хабе яруса —
                    // интерьер своего яруса (покои/спальня/гостевые), время суток
                    // учитывается (castleTierHubActive из story_act2.js)
                    const tier = window.castleTierHubActive;
                    newSrc = window.ch3BgFile(
                        tier === 'vist' || tier === 'guest' || tier === 'dorm' ? 'castle_' + tier
                        : tier === 'lina' ? (window.act2ArchitectAgreed ? 'castle_guest' : 'castle_dorm')
                        : 'castle');
                } else if (window.sectHubActive) {
                    newSrc = window.ch3BgFile('sectBase');
                } else if (window.alchemyHubActive) {
                    newSrc = window.ch3BgFile('alchemist');
                } else if (window.libraryHubActive) {
                    // ХАБ БИБЛИОТЕКИ (квест Лины): свой арт, внутри особняка.
                    newSrc = window.ch3BgFile('library');
                } else if (window.manorHubActive) {
                    newSrc = window.ch3BgFile('house');
                } else if (window.irismondDistrict === 'rich') {
                    newSrc = window.ch3BgFile('upper');
                } else if (window.irismondDistrict === 'lower') {
                    newSrc = window.ch3BgFile('lower');
                } else if (window.irismondDistrict === 'outskirts') {
                    newSrc = window.ch3BgFile('outskirts');
                } else {
                    newSrc = 'img/bg_midlock.webp';
                }
            } else if (isDefeated) {
                newSrc = 'img/bg_midlock_center.webp';
            } else if (isIllusionDone && !isDefeated) {
                newSrc = 'img/townhall_roof.webp';
            } else if (window.currentLocationVisual === 'townhall_base') {
                newSrc = 'img/townhall_base.webp';
            } else if (isCenter) {
                newSrc = 'img/bg_midlock_center.webp';
            } else if (isMidlock) {
                newSrc = 'img/bg_midlock.webp';
            }

            let tabMain = document.getElementById('tab-main');
            if (tabMain && tabMain.classList.contains('active')) {
                window.playCurrentHubMusic();
            }

            if (bg.src.includes(newSrc)) {
                bg.style.visibility = 'visible';
                bg.style.opacity = '1';
                return;
            }
            
            // Явная смена состояния (загрузка слота, переход в хаб): ставим
            // фон сразу, без 500-мс окна, в котором виден старый фон.
            if (immediate) {
                bg.src = newSrc;
                bg.style.visibility = 'visible';
                bg.style.opacity = '1';
                return;
            }
            
            bg.style.opacity = '0';
            const prevSrc = bg.src;
            
            setTimeout(() => {
                bg.onload = function() {
                    this.style.visibility = 'visible';
                    this.style.opacity = '1';
                };
                bg.onerror = function() {
                    // Арта ещё нет (напр. край Мглистой Пустыни): не роняем фон
                    // в лес, а оставляем тот, что был на экране.
                    this.onerror = null;
                    this.src = (prevSrc && prevSrc !== this.src) ? prevSrc : 'img/bg_forest.jpg';
                    this.style.visibility = 'visible';
                    this.style.opacity = '1';
                };
                bg.src = newSrc;
                
                setTimeout(() => {
                    bg.style.visibility = 'visible';
                    bg.style.opacity = '1';
                }, 150);
            }, 500); 
        };

