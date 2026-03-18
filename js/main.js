/**
 * Main Application Logic
 * Integrates loading screen, 3D earth, music, and memory pages
 */

class OysterAmusementPark {
    constructor() {
        this.earth = null;
        this.npc = null;
        this.music = document.getElementById('bg-music');
        this.musicToggle = document.getElementById('music-toggle');
        this.isMusicPlaying = false;
        this.currentCityIndex = -1;

        this.init();
    }

    init() {
        // Wait for loading to complete before initializing earth
        window.addEventListener('loadingComplete', () => {
            this.initEarth();
            this.initMusic();
        });

        // Setup memory page back button
        document.querySelector('.back-button').addEventListener('click', () => {
            this.closeMemoryPage();
        });
    }

    initEarth() {
        this.earth = new Earth3D();
        this.earth.init();

        // Initialize NPC
        this.npc = new NPCCharacter();

        // Reset snowflake score when entering earth page
        if (this.earth.snowflakes) {
            this.earth.snowflakes.resetScore();
        }

        // Set up city click handler
        this.earth.onCityClick = (city, index) => {
            this.openMemoryPage(city, index);
        };

        // Set up progress update callback for NPC
        if (this.earth.snowflakes) {
            const originalUpdateScore = this.earth.snowflakes.updateScoreDisplay.bind(this.earth.snowflakes);
            this.earth.snowflakes.updateScoreDisplay = () => {
                originalUpdateScore();
                // Update NPC with current progress
                if (this.npc) {
                    this.npc.updateProgress(
                        this.earth.snowflakes.snowflakeCount,
                        this.earth.snowflakes.unlockedCities,
                        this.earth.snowflakes.snowflakesForNextUnlock
                    );
                }
            };
        }
    }

    initMusic() {
        console.log('Initializing music...');

        // Check if audio element exists
        if (!this.music) {
            console.error('Audio element not found');
            return;
        }

        // Set volume
        this.music.volume = 0.6;

        // Check audio source
        const source = this.music.querySelector('source');
        if (source) {
            console.log('Audio source:', source.src);
        }

        // Handle errors
        this.music.addEventListener('error', (e) => {
            console.error('Audio error:', this.music.error);
            console.error('Error code:', this.music.error ? this.music.error.code : 'unknown');
        });

        // Music toggle
        this.musicToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMusic();
        });

        // Try to play function
        const tryPlay = async (reason = 'unknown') => {
            console.log(`Trying to play music (${reason})...`);
            try {
                this.music.volume = 0.6;

                // Check if paused before trying to play
                if (this.music.paused) {
                    const playPromise = this.music.play();
                    if (playPromise !== undefined) {
                        await playPromise;
                        this.isMusicPlaying = true;
                        this.updateMusicIcon();
                        console.log('Music playing successfully!');
                        return true;
                    }
                }
            } catch (err) {
                console.log(`Play failed (${reason}):`, err.message);
            }
            return false;
        };

        // Try play when audio can play
        this.music.addEventListener('canplay', () => {
            console.log('Audio can play now');
            tryPlay('canplay event');
        });

        // Try on loading complete
        window.addEventListener('loadingComplete', () => {
            console.log('Loading complete, trying to play music...');
            setTimeout(() => tryPlay('loading complete'), 500);
        });

        // Try on any user interaction
        const playOnInteraction = async () => {
            const success = await tryPlay('user interaction');
            if (success) {
                // Remove all listeners after successful play
                ['click', 'touchstart', 'mousedown', 'keydown', 'scroll', 'mousemove'].forEach(evt => {
                    document.removeEventListener(evt, playOnInteraction);
                });
            }
        };

        // Add listeners for various interactions
        ['click', 'touchstart', 'mousedown', 'keydown', 'scroll', 'mousemove'].forEach(evt => {
            document.addEventListener(evt, playOnInteraction, { passive: true, once: false });
        });

        // Initial attempt after a short delay
        setTimeout(() => tryPlay('initial'), 100);

        // Also try after 2 seconds
        setTimeout(() => tryPlay('delayed'), 2000);
    }

    playMusic() {
        const playPromise = this.music.play();

        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    this.isMusicPlaying = true;
                    this.updateMusicIcon();
                })
                .catch(() => {
                    // Autoplay blocked, will try on user interaction
                    this.isMusicPlaying = false;
                    this.updateMusicIcon();
                });
        }
    }

    pauseMusic() {
        this.music.pause();
        this.isMusicPlaying = false;
        this.updateMusicIcon();
    }

    toggleMusic() {
        if (this.isMusicPlaying) {
            this.pauseMusic();
        } else {
            this.playMusic();
        }
    }

    updateMusicIcon() {
        const musicIcon = this.musicToggle.querySelector('.music-icon');
        const offIcon = this.musicToggle.querySelector('.music-off-icon');

        if (this.isMusicPlaying) {
            musicIcon.classList.remove('hidden');
            offIcon.classList.add('hidden');
        } else {
            musicIcon.classList.add('hidden');
            offIcon.classList.remove('hidden');
        }
    }

    openMemoryPage(city, index) {
        this.currentCityIndex = index;

        // Highlight trajectory
        if (this.earth) {
            this.earth.highlightTrajectory(index);
        }

        // Get memory page elements
        const memoryPage = document.getElementById('memory-page');
        const cityNameEn = memoryPage.querySelector('.city-name .english');
        const cityNameZh = memoryPage.querySelector('.city-name .chinese');
        const mainPhoto = memoryPage.querySelector('.main-photo');
        const galleryTrack = memoryPage.querySelector('.gallery-track');
        const memoryText = memoryPage.querySelector('.memory-text');
        const easterEgg = memoryPage.querySelector('.easter-egg');

        // Set content
        cityNameEn.textContent = city.name;
        cityNameZh.textContent = city.chineseName;

        // Set main photo (first photo or placeholder)
        if (city.photos && city.photos.length > 0) {
            mainPhoto.src = city.photos[0];
            mainPhoto.alt = `${city.name} memory`;
        } else {
            mainPhoto.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" font-size="16"%3EAdd your photo here%3C/text%3E%3C/svg%3E';
        }

        // Create gallery
        galleryTrack.innerHTML = '';
        if (city.photos && city.photos.length > 0) {
            city.photos.forEach((photo, i) => {
                const item = document.createElement('div');
                item.className = `gallery-item ${i === 0 ? 'active' : ''}`;
                item.innerHTML = `<img src="${photo}" alt="${city.name} ${i + 1}">`;
                item.addEventListener('click', () => {
                    // Update main photo
                    mainPhoto.src = photo;

                    // Update active state
                    galleryTrack.querySelectorAll('.gallery-item').forEach(el => {
                        el.classList.remove('active');
                    });
                    item.classList.add('active');
                });
                galleryTrack.appendChild(item);
            });
        }

        // Set text
        memoryText.textContent = city.text || '在这里写下你的回忆...';

        // Show easter egg if last city
        if (index === locations.length - 1) {
            easterEgg.classList.remove('hidden');
        } else {
            easterEgg.classList.add('hidden');
        }

        // Show memory page with animation
        memoryPage.classList.remove('hidden');

        // Trigger reflow
        void memoryPage.offsetWidth;

        memoryPage.classList.add('visible');

        // Animate content
        gsap.fromTo(
            '.memory-container > *',
            { opacity: 0, y: 30 },
            {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.1,
                ease: 'power2.out'
            }
        );
    }

    closeMemoryPage() {
        const memoryPage = document.getElementById('memory-page');

        // Fade out
        gsap.to(memoryPage, {
            opacity: 0,
            duration: 0.4,
            ease: 'power2.inOut',
            onComplete: () => {
                memoryPage.classList.add('hidden');
                memoryPage.classList.remove('visible');
                memoryPage.style.opacity = '';
            }
        });

        // Clear trajectory highlight
        if (this.earth) {
            this.earth.trajectoryLines.forEach(line => {
                gsap.to(line.material, { opacity: 0, duration: 0.5 });
            });
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new OysterAmusementPark();
});
