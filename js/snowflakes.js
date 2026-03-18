/**
 * Interactive Snowflakes for Earth Page
 * Click snowflakes to collect them and unlock cities
 * Random notes appear when clicking special snowflakes (10% chance)
 */

class InteractiveSnowflakes {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.snowflakes = [];
        this.stars = [];
        this.score = 0;
        this.snowflakeCount = 0; // 收集的雪花数量
        this.unlockedCities = 1; // 初始解锁1个城市（南京）
        this.snowflakesForNextUnlock = this.getRandomSnowflakesNeeded(); // 随机3-10个雪花解锁下一个城市
        this.scoreDisplay = document.getElementById('score-display');
        this.noteModal = document.getElementById('note-modal');
        this.noteText = document.querySelector('.note-text');
        this.noteClose = document.querySelector('.note-close');
        this.onCityUnlock = null; // 城市解锁回调
        this.earth = null; // 引用地球对象

        // Note messages - user can customize these
        this.notes = [
            "和世界勇敢地交手吧",
            "祝你正直、勇敢",
            "祝你保持爱的能力也无限被爱",
            "和世界一同呼吸",
            "祝你与世界的所有惊喜和美好际遇相遇",
            "祝你少少内耗多多自信",
            "一定会更幸福 快乐 健康 更会爱人也收到更多爱",
            "祝你每天都能拥有美好的一天",
            "Hakuna Matata"
        ];

        this.init();
    }

    init() {
        this.setupNotes();
    }

    setupNotes() {
        if (this.noteClose) {
            this.noteClose.addEventListener('click', () => {
                this.hideNote();
            });
        }

        // Close on backdrop click
        if (this.noteModal) {
            this.noteModal.querySelector('.note-backdrop').addEventListener('click', () => {
                this.hideNote();
            });
        }
    }

    showNote() {
        const randomNote = this.notes[Math.floor(Math.random() * this.notes.length)];
        if (this.noteText) {
            this.noteText.textContent = randomNote;
        }
        if (this.noteModal) {
            this.noteModal.classList.remove('hidden');
        }
    }

    hideNote() {
        if (this.noteModal) {
            this.noteModal.classList.add('hidden');
        }
    }

    createSnowflakeSystem(scene, camera, renderer, earth) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.earth = earth;

        // Create more snowflakes (2000 instead of 800)
        const snowflakeCount = 2000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(snowflakeCount * 3);
        const velocities = [];
        const isNoteSnowflake = [];

        for (let i = 0; i < snowflakeCount; i++) {
            const i3 = i * 3;

            // Random position in a large area around the earth (more spread out)
            const radius = 200 + Math.random() * 500;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);

            // Random velocity for falling effect (slower speed)
            velocities.push({
                x: (Math.random() - 0.5) * 0.15,
                y: -0.03 - Math.random() * 0.08,
                z: (Math.random() - 0.5) * 0.15
            });

            // 10% chance of being a note snowflake (reduced from 20%)
            isNoteSnowflake.push(Math.random() < 0.10);
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        // White snowflake material with glow effect
        const material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 4,
            transparent: true,
            opacity: 0.9,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending
        });

        this.snowflakeSystem = new THREE.Points(geometry, material);
        this.snowflakeSystem.userData = {
            velocities: velocities,
            isNote: isNoteSnowflake,
            originalPositions: positions.slice()
        };

        scene.add(this.snowflakeSystem);

        // Setup click interaction
        this.setupInteraction();

        // Start animation
        this.animate();
    }

    setupInteraction() {
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();

        this.renderer.domElement.addEventListener('click', (event) => {
            // Don't handle click if dragging
            if (window.isDraggingEarth) return;

            const rect = this.renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(mouse, this.camera);

            const intersects = raycaster.intersectObject(this.snowflakeSystem);

            if (intersects.length > 0) {
                const instanceId = intersects[0].index;
                this.handleSnowflakeClick(instanceId, intersects[0].point);
            }
        });

        // Change cursor on hover
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObject(this.snowflakeSystem);

            this.renderer.domElement.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
        });
    }

    handleSnowflakeClick(index, point) {
        const isNote = this.snowflakeSystem.userData.isNote[index];

        // Create click effect at the clicked position
        this.createClickEffect(point);

        // Remove snowflake
        const positions = this.snowflakeSystem.geometry.attributes.position.array;
        positions[index * 3] = 99999;
        positions[index * 3 + 1] = 99999;
        positions[index * 3 + 2] = 99999;
        this.snowflakeSystem.geometry.attributes.position.needsUpdate = true;

        // Create star that flies to top-left
        this.createFlyingStar(point);

        // Add score (random 1-10)
        const points = Math.floor(Math.random() * 10) + 1;
        this.score += points;
        this.snowflakeCount++;
        this.updateScoreDisplay();

        // Check if we should unlock a new city (every 5 snowflakes)
        this.checkCityUnlock();

        // Show note if it's a note snowflake
        if (isNote) {
            setTimeout(() => this.showNote(), 300);
        }
    }

    createClickEffect(position) {
        // Create particle burst effect
        const particleCount = 12;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3] = position.x;
            positions[i3 + 1] = position.y;
            positions[i3 + 2] = position.z;

            // Random outward velocity
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const speed = 0.5 + Math.random() * 1;

            velocities.push({
                x: Math.sin(phi) * Math.cos(theta) * speed,
                y: Math.sin(phi) * Math.sin(theta) * speed,
                z: Math.cos(phi) * speed
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 6,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);

        // Animate particles
        const startTime = Date.now();
        const duration = 600;

        const animateParticles = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const positions = particles.geometry.attributes.position.array;

            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                positions[i3] += velocities[i].x * 0.5;
                positions[i3 + 1] += velocities[i].y * 0.5;
                positions[i3 + 2] += velocities[i].z * 0.5;
            }

            particles.geometry.attributes.position.needsUpdate = true;
            particles.material.opacity = 1 - progress;
            particles.material.size = 6 * (1 - progress * 0.5);

            if (progress < 1) {
                requestAnimationFrame(animateParticles);
            } else {
                this.scene.remove(particles);
            }
        };

        animateParticles();

        // Create glow ring effect
        this.createGlowRing(position);
    }

    createGlowRing(position) {
        const ringGeometry = new THREE.RingGeometry(2, 4, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });

        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.copy(position);
        ring.lookAt(this.camera.position);
        this.scene.add(ring);

        // Animate ring
        const startTime = Date.now();
        const duration = 800;

        const animateRing = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out
            const easeOut = 1 - Math.pow(1 - progress, 3);

            ring.scale.setScalar(1 + easeOut * 3);
            ring.material.opacity = 0.8 * (1 - easeOut);

            if (progress < 1) {
                requestAnimationFrame(animateRing);
            } else {
                this.scene.remove(ring);
            }
        };

        animateRing();
    }

    checkCityUnlock() {
        // Check if we've collected enough snowflakes for next unlock
        if (this.snowflakeCount >= this.snowflakesForNextUnlock && this.unlockedCities < locations.length) {
            const previousUnlocked = this.unlockedCities;
            this.unlockedCities++;

            // Set new random target for next unlock
            this.snowflakesForNextUnlock = this.snowflakeCount + this.getRandomSnowflakesNeeded();

            // Trigger unlock animation for the newly unlocked city
            const newCityIndex = this.unlockedCities - 1;

            // Create unlock celebration effect
            this.createUnlockCelebration();

            // Notify earth to unlock the city
            if (this.onCityUnlock) {
                this.onCityUnlock(newCityIndex, previousUnlocked);
            }

            // Show unlock notification
            this.showUnlockNotification(locations[newCityIndex]);

            // Check if all cities are unlocked
            if (this.unlockedCities >= locations.length) {
                setTimeout(() => {
                    this.showCompletionNotification();
                }, 2000);
            }
        }
    }

    showCompletionNotification() {
        // Create completion notification overlay
        const overlay = document.createElement('div');
        overlay.className = 'completion-overlay';
        overlay.innerHTML = `
            <div class="completion-content">
                <div class="completion-icon">🎉</div>
                <p class="completion-line1">Congratulations! You've unlocked all currently available cities.</p>
                <p class="completion-line2">More places to explore...</p>
            </div>
        `;

        document.body.appendChild(overlay);

        // Animate in
        requestAnimationFrame(() => {
            overlay.classList.add('show');
        });

        // Auto remove after 5 seconds
        setTimeout(() => {
            overlay.classList.remove('show');
            setTimeout(() => {
                if (overlay.parentNode) {
                    document.body.removeChild(overlay);
                }
            }, 500);
        }, 5000);
    }

    createUnlockCelebration() {
        // Create a burst of light from the center
        const burstGeometry = new THREE.SphereGeometry(1, 32, 32);
        const burstMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffaa,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        const burst = new THREE.Mesh(burstGeometry, burstMaterial);
        this.scene.add(burst);

        // Animate burst
        const startTime = Date.now();
        const duration = 1500;

        const animateBurst = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out elastic
            const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

            burst.scale.setScalar(1 + easeOut * 150);
            burst.material.opacity = 0.6 * (1 - easeOut);

            if (progress < 1) {
                requestAnimationFrame(animateBurst);
            } else {
                this.scene.remove(burst);
            }
        };

        animateBurst();
    }

    showUnlockNotification(city) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'city-unlock-notification';
        notification.innerHTML = `
            <div class="unlock-icon">🔓</div>
            <div class="unlock-text">
                <div class="unlock-title">新城市解锁！</div>
                <div class="unlock-city">${city.chineseName} ${city.name}</div>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        // Remove after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 500);
        }, 3000);
    }

    createFlyingStar(startPoint) {
        // Get top-left corner position in 3D space
        const vector = new THREE.Vector3(-0.9, 0.9, 0.5);
        vector.unproject(this.camera);

        // Create star
        const starGeometry = new THREE.BufferGeometry();
        const starPosition = new Float32Array([startPoint.x, startPoint.y, startPoint.z]);
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPosition, 3));

        const starMaterial = new THREE.PointsMaterial({
            color: 0xffd700,
            size: 12,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });

        const star = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(star);

        // Animate star flying to top-left
        const startPos = { x: startPoint.x, y: startPoint.y, z: startPoint.z };
        const endPos = { x: vector.x, y: vector.y, z: vector.z };

        const duration = 600;
        const startTime = Date.now();

        const animateStar = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);

            const currentPos = star.geometry.attributes.position.array;
            currentPos[0] = startPos.x + (endPos.x - startPos.x) * easeOut;
            currentPos[1] = startPos.y + (endPos.y - startPos.y) * easeOut;
            currentPos[2] = startPos.z + (endPos.z - startPos.z) * easeOut;
            star.geometry.attributes.position.needsUpdate = true;

            // Fade out near the end
            if (progress > 0.7) {
                star.material.opacity = 1 - (progress - 0.7) / 0.3;
            }

            if (progress < 1) {
                requestAnimationFrame(animateStar);
            } else {
                this.scene.remove(star);
            }
        };

        animateStar();
    }

    updateScoreDisplay() {
        if (this.scoreDisplay) {
            // 只显示收集的雪花数，不显示解锁进度
            this.scoreDisplay.textContent = `雪花: ${this.snowflakeCount}`;
        }
    }

    getRandomSnowflakesNeeded() {
        // 随机3-10个雪花解锁下一个城市
        return Math.floor(Math.random() * 8) + 3;
    }

    resetScore() {
        this.score = 0;
        this.snowflakeCount = 0;
        this.unlockedCities = 1;
        this.snowflakesForNextUnlock = this.getRandomSnowflakesNeeded();
        this.updateScoreDisplay();
    }

    getUnlockedCities() {
        return this.unlockedCities;
    }

    animate() {
        if (!this.snowflakeSystem) return;

        const positions = this.snowflakeSystem.geometry.attributes.position.array;
        const velocities = this.snowflakeSystem.userData.velocities;

        for (let i = 0; i < velocities.length; i++) {
            const i3 = i * 3;

            // Skip clicked snowflakes (moved to infinity)
            if (positions[i3] > 50000) continue;

            // Update position
            positions[i3] += velocities[i].x;
            positions[i3 + 1] += velocities[i].y;
            positions[i3 + 2] += velocities[i].z;

            // Reset if falls too far (slower reset for slower speed)
            if (positions[i3 + 1] < -400) {
                positions[i3 + 1] = 400;
                positions[i3] = (Math.random() - 0.5) * 800;
                positions[i3 + 2] = (Math.random() - 0.5) * 800;
            }
        }

        this.snowflakeSystem.geometry.attributes.position.needsUpdate = true;

        requestAnimationFrame(() => this.animate());
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { InteractiveSnowflakes };
}
