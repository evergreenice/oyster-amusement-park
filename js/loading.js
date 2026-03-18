/**
 * Loading Screen Animation
 * 5 seconds loading animation with Enter / Or? buttons
 */

class LoadingScreen {
    constructor() {
        this.loadingScreen = document.getElementById('loading-screen');
        this.progressFill = document.querySelector('.pixel-progress-fill');
        this.progressText = document.querySelector('.progress-percentage');
        this.loadingButtons = document.getElementById('loading-buttons');
        this.mainContainer = document.getElementById('main-container');
        this.musicControl = document.getElementById('music-control');
        this.orPage = document.getElementById('or-page');

        this.loadingDuration = 5000; // 5 seconds
        this.startTime = null;
        this.fireworks = null;

        this.setupButtons();
    }

    setupButtons() {
        const enterBtn = document.getElementById('enter-btn');
        const orBtn = document.getElementById('or-btn');
        const backFromOr = document.getElementById('back-from-or');

        if (enterBtn) {
            enterBtn.addEventListener('click', () => this.enterMainPage());
        }

        if (orBtn) {
            orBtn.addEventListener('click', () => this.enterOrPage());
        }

        if (backFromOr) {
            backFromOr.addEventListener('click', () => this.backFromOrPage());
        }
    }

    init() {
        this.startTime = Date.now();
        this.animate();
    }

    animate() {
        const elapsed = Date.now() - this.startTime;
        const progress = Math.min(elapsed / this.loadingDuration, 1);

        // Update progress bar and percentage
        const percentage = Math.floor(progress * 100);
        if (this.progressFill) {
            this.progressFill.style.width = `${percentage}%`;
        }
        if (this.progressText) {
            this.progressText.textContent = `${percentage}%`;
        }

        if (progress < 1) {
            requestAnimationFrame(() => this.animate());
        } else {
            this.showButtons();
        }
    }

    showButtons() {
        // Show Enter / Or? buttons
        if (this.loadingButtons) {
            this.loadingButtons.classList.remove('hidden');
            gsap.fromTo(this.loadingButtons,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
            );
        }
    }

    enterMainPage() {
        // Fade out loading screen
        gsap.to(this.loadingScreen, {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: () => {
                this.loadingScreen.classList.add('hidden');
                this.showMainContent();
            }
        });
    }

    enterOrPage() {
        // Show Or page
        if (this.orPage) {
            this.orPage.classList.remove('hidden');
            gsap.fromTo(this.orPage,
                { opacity: 0 },
                { opacity: 1, duration: 0.5 }
            );

            // Start fireworks
            if (!this.fireworks) {
                this.fireworks = new Fireworks('fireworks-canvas');
            }
            this.fireworks.start();

            // Setup voice player
            this.setupVoicePlayer();
        }
    }

    setupVoicePlayer() {
        const voicePlayBtn = document.getElementById('voice-play-btn');
        const voiceAudio = document.getElementById('voice-audio');

        if (voicePlayBtn && voiceAudio) {
            // Remove old event listeners if any
            const newBtn = voicePlayBtn.cloneNode(true);
            voicePlayBtn.parentNode.replaceChild(newBtn, voicePlayBtn);

            newBtn.addEventListener('click', () => {
                if (voiceAudio.paused) {
                    voiceAudio.play();
                    newBtn.classList.add('playing');
                } else {
                    voiceAudio.pause();
                    newBtn.classList.remove('playing');
                }
            });

            // Handle audio end
            voiceAudio.addEventListener('ended', () => {
                newBtn.classList.remove('playing');
            });

            // Handle audio error
            voiceAudio.addEventListener('error', () => {
                console.log('Voice audio not found. Please add audio/voicemessage.mp3');
                newBtn.classList.remove('playing');
            });
        }
    }

    backFromOrPage() {
        // Stop fireworks
        if (this.fireworks) {
            this.fireworks.stop();
        }

        // Stop voice audio
        const voiceAudio = document.getElementById('voice-audio');
        const voicePlayBtn = document.getElementById('voice-play-btn');
        if (voiceAudio) {
            voiceAudio.pause();
            voiceAudio.currentTime = 0;
        }
        if (voicePlayBtn) {
            voicePlayBtn.classList.remove('playing');
        }

        // Hide Or page
        if (this.orPage) {
            gsap.to(this.orPage, {
                opacity: 0,
                duration: 0.3,
                onComplete: () => {
                    this.orPage.classList.add('hidden');
                    this.orPage.style.opacity = '';
                }
            });
        }
    }

    showMainContent() {
        // Show main container
        this.mainContainer.classList.remove('hidden');
        this.musicControl.classList.remove('hidden');

        // Trigger reflow
        void this.mainContainer.offsetWidth;

        // Fade in main content
        this.mainContainer.classList.add('visible');

        // Dispatch event to signal loading complete
        window.dispatchEvent(new CustomEvent('loadingComplete'));
    }
}

// Initialize loading screen when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const loading = new LoadingScreen();
    loading.init();
});
