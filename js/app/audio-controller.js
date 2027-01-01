/** AudioController (BGM-плеер), updateVolume, toggleMute. Вынесен из встроенного <script> в index.html (2026-09-25).
 *  Порядок подключения js/app/* сохранён один в один с прежним порядком кода. */
        window.AudioController = {
            currentTrack: null, masterVolume: 0.6, isMuted: false, dialogueVolumeMultiplier: 0.25,

            play: function(trackId, forceRestart = false) {
                let track = document.getElementById(trackId);
                if (this.currentTrack && this.currentTrack.id === trackId) {
                    // Автозапуск до жеста игрока отклоняется браузером, но трек
                    // уже записан в currentTrack. Повторный вызов из обработчика
                    // клика/клавиши должен всё-таки запустить воспроизведение.
                    if (track && (forceRestart || track.paused)) {
                        if (forceRestart) track.currentTime = 0;
                        track.volume = this.isMuted ? 0 : this.masterVolume;
                        track.play().catch(e => console.warn('Музыка заблокирована: ', e));
                    }
                    return;
                }
                this.pauseCurrent();
                if (track) {
                    track.currentTime = 0; 
                    track.volume = this.isMuted ? 0 : this.masterVolume;
                    track.play().catch(e => console.warn('Музыка заблокирована: ', e));
                    this.currentTrack = track;
                }
            },
            pauseCurrent: function() {
                if (this.currentTrack) { this.currentTrack.pause(); this.currentTrack = null; }
            },
            stop: function() {
                if (this.currentTrack) { this.currentTrack.pause(); this.currentTrack.currentTime = 0; this.currentTrack = null; }
            },
            duck: function() {
                if (this.currentTrack && !this.isMuted) this.fadeVolume(this.currentTrack, this.masterVolume * this.dialogueVolumeMultiplier, 500);
            },
            restore: function() {
                if (this.currentTrack && !this.isMuted) this.fadeVolume(this.currentTrack, this.masterVolume, 500);
            },
            fadeVolume: function(audio, targetVolume, duration) {
                if(audio.fadeInterval) clearInterval(audio.fadeInterval);
                let step = 50; let volumeDiff = targetVolume - audio.volume;
                if (Math.abs(volumeDiff) < 0.001) { audio.volume = targetVolume; return; }
                let stepAmount = volumeDiff / (duration / step);
                audio.fadeInterval = setInterval(() => {
                    let newVol = audio.volume + stepAmount;
                    if ((stepAmount > 0 && newVol >= targetVolume) || (stepAmount < 0 && newVol <= targetVolume)) {
                        audio.volume = targetVolume; clearInterval(audio.fadeInterval);
                    } else { audio.volume = newVol; }
                }, step);
            },
            setVolume: function(val) {
                this.masterVolume = val / 100;
                if (this.currentTrack && !this.isMuted) { this.currentTrack.volume = this.masterVolume; }
            },
            toggleMute: function() {
                this.isMuted = !this.isMuted;
                if (this.currentTrack) { this.currentTrack.volume = this.isMuted ? 0 : this.masterVolume; }
                return this.isMuted;
            }
        };

        window.updateVolume = function(val) {
            document.getElementById('volume-val-display').innerText = val + '%';
            if(window.AudioController) window.AudioController.setVolume(val);
        };

        window.toggleMute = function() {
            if(window.AudioController) {
                let muted = window.AudioController.toggleMute();
                let btn = document.getElementById('mute-btn');
                if(muted) {
                    btn.innerText = "Включить музыку"; btn.style.background = "linear-gradient(135deg, #1a1a1a, #050505)"; btn.style.borderColor = "#333"; btn.style.color = "#777";
                } else {
                    btn.innerText = "Выключить музыку"; btn.style.background = "linear-gradient(135deg, #3a0000, #1a0000)"; btn.style.borderColor = "#5a0000"; btn.style.color = "#fff";
                }
            }
        };

