/**
 * NPC Character - Tuotuo
 * Interactive guide character for the Earth page
 */

class NPCCharacter {
    constructor() {
        this.container = document.getElementById('npc-container');
        this.character = document.getElementById('npc-character');
        this.image = document.getElementById('npc-image');
        this.dialogue = document.getElementById('npc-dialogue');
        this.dialogueText = document.getElementById('npc-dialogue-text');
        this.glow = document.getElementById('npc-glow');

        this.snowflakeCount = 0;
        this.unlockedCities = 1;
        this.isTyping = false;
        this.currentHintTimeout = null;

        // Hint messages - split into different categories
        // Pre-unlock hints (shown when not all cities unlocked)
        this.preUnlockHints = [
            {
                text: () => "欧洲那边好像有新东西哦👀",
                condition: () => this.unlockedCities < 4 && Math.random() < 0.5
            },
            {
                text: () => "南瓜马车会掉头吗",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "晴天、阴天、下雨天最喜欢哪个",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "月亮被证实是巨型唱片机",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "送你一个暖洋洋的下午和午睡的小猫",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "JOURNEY TO THE MOMENTS THROUGH THE SCENTS",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "THAT BRING YOU BACK TO YOUR CHERISHED TIMES",
                condition: () => Math.random() < 0.5
            }
        ];

        // Post-unlock hints (shown after all cities unlocked)
        this.postUnlockHints = [
            {
                text: () => "Congratulations! You've unlocked all currently available cities.",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "More places to explore...",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "南瓜马车会掉头吗",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "晴天、阴天、下雨天最喜欢哪个",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "月亮被证实是巨型唱片机",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "送你一个暖洋洋的下午和午睡的小猫",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "JOURNEY TO THE MOMENTS THROUGH THE SCENTS",
                condition: () => Math.random() < 0.5
            },
            {
                text: () => "THAT BRING YOU BACK TO YOUR CHERISHED TIMES",
                condition: () => Math.random() < 0.5
            }
        ];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startIdleAnimation();
        this.startRandomHints();
    }

    setupEventListeners() {
        // Click handler - random behavior
        this.character.addEventListener('click', () => {
            this.handleClick();
        });

        // Hover effects
        this.character.addEventListener('mouseenter', () => {
            this.character.classList.add('hover');
        });

        this.character.addEventListener('mouseleave', () => {
            this.character.classList.remove('hover');
        });
    }

    handleClick() {
        // Randomly choose between star glow or dialogue
        const random = Math.random();

        if (random < 0.5) {
            this.triggerStarGlow();
        } else {
            this.showDialogue("tuotuo...");
        }
    }

    triggerStarGlow() {
        // Create star particles around NPC
        const rect = this.character.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const starCount = 12;
        for (let i = 0; i < starCount; i++) {
            this.createStarParticle(centerX, centerY, i, starCount);
        }

        // Add glow effect to NPC
        this.glow.classList.add('active');
        setTimeout(() => {
            this.glow.classList.remove('active');
        }, 1000);
    }

    createStarParticle(centerX, centerY, index, total) {
        const star = document.createElement('div');
        star.className = 'npc-star-particle';
        star.innerHTML = '✨';

        const angle = (index / total) * Math.PI * 2;
        const distance = 60 + Math.random() * 40;
        const size = 16 + Math.random() * 16;

        star.style.cssText = `
            position: fixed;
            left: ${centerX}px;
            top: ${centerY}px;
            font-size: ${size}px;
            pointer-events: none;
            z-index: 99;
            opacity: 0;
            transform: translate(-50%, -50%) scale(0);
        `;

        document.body.appendChild(star);

        // Animate star
        const duration = 800 + Math.random() * 400;
        const delay = index * 50;

        setTimeout(() => {
            star.style.transition = `all ${duration}ms cubic-bezier(0.34, 1.56, 0.64, 1)`;
            star.style.opacity = '1';
            star.style.transform = `translate(
                calc(-50% + ${Math.cos(angle) * distance}px),
                calc(-50% + ${Math.sin(angle) * distance}px)
            ) scale(1)`;

            setTimeout(() => {
                star.style.opacity = '0';
                star.style.transform = `translate(
                    calc(-50% + ${Math.cos(angle) * distance * 1.5}px),
                    calc(-50% + ${Math.sin(angle) * distance * 1.5}px)
                ) scale(0.5)`;

                setTimeout(() => {
                    document.body.removeChild(star);
                }, 300);
            }, duration * 0.6);
        }, delay);
    }

    showDialogue(text) {
        // Clear any existing hint timeout
        if (this.currentHintTimeout) {
            clearTimeout(this.currentHintTimeout);
        }

        // Show dialogue box
        this.dialogue.classList.remove('hidden');
        this.dialogue.classList.add('show');

        // Typewriter effect
        this.typeText(text);

        // Auto hide after delay
        const displayTime = 2000 + text.length * 100;
        this.currentHintTimeout = setTimeout(() => {
            this.hideDialogue();
        }, displayTime);
    }

    typeText(text) {
        this.isTyping = true;
        this.dialogueText.textContent = '';

        let index = 0;
        const typeInterval = 80; // ms per character

        const typeChar = () => {
            if (index < text.length) {
                this.dialogueText.textContent += text[index];
                index++;
                setTimeout(typeChar, typeInterval);
            } else {
                this.isTyping = false;
            }
        };

        typeChar();
    }

    hideDialogue() {
        this.dialogue.classList.remove('show');
        this.dialogue.classList.add('hide');

        setTimeout(() => {
            this.dialogue.classList.add('hidden');
            this.dialogue.classList.remove('hide');
        }, 300);
    }

    startIdleAnimation() {
        // Subtle floating animation
        let time = 0;
        const animate = () => {
            time += 0.02;
            const offsetY = Math.sin(time) * 5;
            const offsetX = Math.cos(time * 0.5) * 2;
            const rotate = Math.sin(time * 0.3) * 2;

            if (this.character) {
                this.character.style.transform = `
                    translate(${offsetX}px, ${offsetY}px)
                    rotate(${rotate}deg)
                `;
            }

            requestAnimationFrame(animate);
        };

        animate();
    }

    startRandomHints() {
        // Show random hints every 15-30 seconds
        const showRandomHint = () => {
            // Choose hint array based on unlock status
            const hints = this.unlockedCities >= locations.length
                ? this.postUnlockHints
                : this.preUnlockHints;

            const availableHints = hints.filter(h => h.condition());

            if (availableHints.length > 0 && !this.isTyping) {
                const hint = availableHints[Math.floor(Math.random() * availableHints.length)];
                // Only pass n if the hint function expects it
                const text = hint.length > 0
                    ? hint.text(this.getSnowflakesToNext())
                    : hint.text();
                this.showDialogue(text);
            }

            // Schedule next hint
            const nextDelay = 15000 + Math.random() * 15000;
            setTimeout(showRandomHint, nextDelay);
        };

        // Start after initial delay
        setTimeout(showRandomHint, 10000);
    }

    updateProgress(snowflakeCount, unlockedCities, snowflakesForNextUnlock) {
        this.snowflakeCount = snowflakeCount;
        this.unlockedCities = unlockedCities;
        this.snowflakesForNextUnlock = snowflakesForNextUnlock;
    }

    getSnowflakesToNext() {
        // If we have the target, calculate remaining
        if (this.snowflakesForNextUnlock) {
            return Math.max(0, this.snowflakesForNextUnlock - this.snowflakeCount);
        }
        return 0;
    }

    // Public method to trigger a hint immediately
    showHint(text) {
        this.showDialogue(text);
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NPCCharacter };
}
