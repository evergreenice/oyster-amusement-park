/**
 * 3D Earth with Three.js
 * Interactive globe with city markers and travel trajectory
 * City unlock system: cities are revealed progressively as snowflakes are collected
 */

class Earth3D {
    constructor() {
        this.container = document.getElementById('earth-container');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.earth = null;
        this.earthGroup = null;
        this.atmosphere = null;
        this.snowflakes = null;

        this.markers = [];
        this.trajectoryLines = [];
        this.cityLabels = [];
        this.unlockedCities = 1; // Start with 1 city unlocked (Nanjing)
        this.pathLines = []; // Glowing path lines between unlocked cities

        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.targetRotation = { x: 0, y: 0 };
        this.currentRotation = { x: 0, y: 0 };

        this.earthRadius = 100;
        this.autoRotateSpeed = 0.0005;
        this.isAutoRotating = true;

        this.onCityClick = null;

        // City colors
        this.markerColors = [
            0xFFDDC1, 0xC1E1FF, 0xE1C1FF, 0xC1FFD7, 0xFFC1C1,
            0xFFFFC1, 0xFFC1FF, 0xC1FFFF, 0xFFD7C1, 0xD7C1FF,
            0xFFE4C1, 0xC1FFE4, 0xE4C1FF, 0xFFC1E4
        ];

        // Locked city opacity
        this.LOCKED_OPACITY = 0.2;
        this.UNLOCKED_OPACITY = 1.0;
    }

    init() {
        this.setupScene();
        this.createStars();
        this.createEarth();
        this.createAtmosphere();
        this.addCityMarkers();
        this.setupEventListeners();
        this.animate();

        // Initial camera position - focus on Nanjing (first city)
        const nanjing = locations[0];
        const [lat, lon] = nanjing.coordinates;
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);
        this.targetRotation.y = -theta + Math.PI / 2;
        this.currentRotation.y = -theta + Math.PI / 2;
    }

    setupScene() {
        // Scene
        this.scene = new THREE.Scene();

        // Camera
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
        this.camera.position.z = 420;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);
    }

    createStars() {
        // Use interactive snowflakes instead of static stars
        this.snowflakes = new InteractiveSnowflakes();
        this.snowflakes.createSnowflakeSystem(this.scene, this.camera, this.renderer, this);

        // Set up city unlock callback
        this.snowflakes.onCityUnlock = (newCityIndex, previousUnlocked) => {
            this.unlockCity(newCityIndex, previousUnlocked);
        };
    }

    createEarth() {
        this.earthGroup = new THREE.Group();

        // Earth geometry
        const geometry = new THREE.SphereGeometry(this.earthRadius, 64, 64);

        // Create earth texture using canvas (procedural)
        const earthTexture = this.createEarthTexture();

        // Earth material
        const material = new THREE.MeshPhongMaterial({
            map: earthTexture,
            bumpScale: 0.05,
            specular: new THREE.Color(0x333333),
            shininess: 5
        });

        this.earth = new THREE.Mesh(geometry, material);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(100, 50, 100);
        this.scene.add(directionalLight);

        const backLight = new THREE.DirectionalLight(0x666699, 0.5);
        backLight.position.set(-100, 0, -100);
        this.scene.add(backLight);

        this.earthGroup.add(this.earth);
        this.scene.add(this.earthGroup);
    }

    createEarthTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Ocean - soft blue gradient
        const oceanGradient = ctx.createLinearGradient(0, 0, 0, 512);
        oceanGradient.addColorStop(0, '#4a6fa5');
        oceanGradient.addColorStop(0.5, '#5a7fb5');
        oceanGradient.addColorStop(1, '#4a6fa5');
        ctx.fillStyle = oceanGradient;
        ctx.fillRect(0, 0, 1024, 512);

        // Add soft continent shapes (simplified)
        ctx.fillStyle = '#6b8c5e';
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 512;
            const w = 50 + Math.random() * 150;
            const h = 30 + Math.random() * 80;

            ctx.beginPath();
            ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }

        // Add soft clouds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 512;
            const w = 30 + Math.random() * 60;
            const h = 15 + Math.random() * 30;

            ctx.beginPath();
            ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    createAtmosphere() {
        // Glow effect around earth
        const atmosphereGeometry = new THREE.SphereGeometry(this.earthRadius * 1.1, 64, 64);
        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: 0xa8c5e8,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });

        this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        this.earthGroup.add(this.atmosphere);

        // Outer glow
        const glowGeometry = new THREE.SphereGeometry(this.earthRadius * 1.2, 64, 64);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xc5d5e8,
            transparent: true,
            opacity: 0.05,
            side: THREE.BackSide
        });

        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.earthGroup.add(glow);
    }

    latLonToVector3(lat, lon, radius) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);

        const x = -(radius * Math.sin(phi) * Math.cos(theta));
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);

        return new THREE.Vector3(x, y, z);
    }

    addCityMarkers() {
        locations.forEach((city, index) => {
            const [lat, lon] = city.coordinates;
            const position = this.latLonToVector3(lat, lon, this.earthRadius);

            // Create marker group
            const markerGroup = new THREE.Group();
            markerGroup.position.copy(position);
            markerGroup.lookAt(new THREE.Vector3(0, 0, 0));

            const isUnlocked = index < this.unlockedCities;
            const opacity = isUnlocked ? this.UNLOCKED_OPACITY : this.LOCKED_OPACITY;
            const color = this.markerColors[index % this.markerColors.length];

            // Glow ring
            const ringGeometry = new THREE.RingGeometry(3, 5, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: opacity * 0.6,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            ring.name = 'ring';
            markerGroup.add(ring);

            // Inner dot
            const dotGeometry = new THREE.SphereGeometry(1.5, 16, 16);
            const dotMaterial = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                emissive: color,
                emissiveIntensity: isUnlocked ? 0.5 : 0.1,
                transparent: true,
                opacity: opacity
            });
            const dot = new THREE.Mesh(dotGeometry, dotMaterial);
            dot.name = 'dot';
            markerGroup.add(dot);

            // Add glow sprite for unlocked cities
            if (isUnlocked) {
                this.addGlowSprite(markerGroup, color);
            }

            // Store city data
            markerGroup.userData = { city, index, isUnlocked };
            this.markers.push(markerGroup);
            this.earth.add(markerGroup);

            // Create HTML label
            this.createCityLabel(city, index, isUnlocked);
        });

        // Create glowing paths for unlocked cities
        this.updatePathLines();
    }

    addGlowSprite(parent, color) {
        // Create a glowing sprite effect
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        const hexColor = '#' + color.toString(16).padStart(6, '0');
        gradient.addColorStop(0, hexColor + 'ff');
        gradient.addColorStop(0.5, hexColor + '80');
        gradient.addColorStop(1, hexColor + '00');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(20, 20, 1);
        sprite.name = 'glow';
        parent.add(sprite);
    }

    createCityLabel(city, index, isUnlocked) {
        const label = document.createElement('div');
        label.className = `city-label ${isUnlocked ? 'unlocked' : 'locked'}`;
        label.innerHTML = `
            <div class="city-marker"></div>
            <div class="city-name-label">${city.name}</div>
        `;
        label.dataset.index = index;
        label.style.opacity = isUnlocked ? '1' : '0.3';

        // Only allow clicking unlocked cities
        if (isUnlocked) {
            label.addEventListener('click', () => {
                if (this.onCityClick) {
                    this.onCityClick(city, index);
                }
            });
            label.style.cursor = 'pointer';
        } else {
            label.style.cursor = 'not-allowed';
        }

        document.getElementById('city-labels').appendChild(label);
        this.cityLabels.push({ element: label, city, index, isUnlocked });
    }

    unlockCity(newCityIndex, previousUnlocked) {
        this.unlockedCities = newCityIndex + 1;

        // Animate the newly unlocked city
        const marker = this.markers[newCityIndex];
        const label = this.cityLabels[newCityIndex];

        if (marker) {
            this.animateCityUnlock(marker, newCityIndex);
        }

        if (label) {
            label.isUnlocked = true;
            label.element.classList.remove('locked');
            label.element.classList.add('unlocked');
            label.element.style.opacity = '1';
            label.element.style.cursor = 'pointer';

            // Re-add click listener
            label.element.addEventListener('click', () => {
                if (this.onCityClick) {
                    this.onCityClick(label.city, newCityIndex);
                }
            });
        }

        // Update previous cities' path lines
        this.updatePathLines();

        // Draw new glowing path from previous city to new city
        if (newCityIndex > 0) {
            this.animateNewPath(newCityIndex - 1, newCityIndex);
        }

        // Rotate earth to face the new city
        const city = locations[newCityIndex];
        this.rotateToCity(city.coordinates[0], city.coordinates[1]);
    }

    animateCityUnlock(marker, index) {
        const ring = marker.getObjectByName('ring');
        const dot = marker.getObjectByName('dot');

        // Add glow sprite
        const color = this.markerColors[index % this.markerColors.length];
        this.addGlowSprite(marker, color);

        // Animate ring - scale up and fade in
        if (ring) {
            ring.scale.set(0, 0, 0);
            ring.material.opacity = 0;

            gsap.to(ring.scale, {
                x: 1, y: 1, z: 1,
                duration: 1,
                ease: 'elastic.out(1, 0.5)'
            });

            gsap.to(ring.material, {
                opacity: 0.6,
                duration: 0.8,
                ease: 'power2.out'
            });
        }

        // Animate dot - scale up with bounce
        if (dot) {
            dot.scale.set(0, 0, 0);
            dot.material.opacity = 0;
            dot.material.emissiveIntensity = 0;

            gsap.to(dot.scale, {
                x: 1, y: 1, z: 1,
                duration: 0.8,
                ease: 'back.out(2)'
            });

            gsap.to(dot.material, {
                opacity: 1,
                duration: 0.5,
                ease: 'power2.out'
            });

            gsap.to(dot.material, {
                emissiveIntensity: 0.5,
                duration: 1,
                ease: 'power2.out',
                delay: 0.3
            });
        }

        // Create unlock burst effect at marker position
        this.createUnlockBurst(marker.position, color);
    }

    createUnlockBurst(position, color) {
        // Convert local position to world position
        const worldPosition = position.clone();
        worldPosition.applyMatrix4(this.earth.matrixWorld);

        // Create particle burst
        const particleCount = 30;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3] = worldPosition.x;
            positions[i3 + 1] = worldPosition.y;
            positions[i3 + 2] = worldPosition.z;

            // Random outward velocity on tangent plane
            const theta = Math.random() * Math.PI * 2;
            const speed = 0.5 + Math.random() * 1.5;

            // Calculate tangent vectors
            const normal = worldPosition.clone().normalize();
            const tangent1 = new THREE.Vector3(0, 1, 0).cross(normal).normalize();
            const tangent2 = normal.clone().cross(tangent1).normalize();

            velocities.push({
                x: (tangent1.x * Math.cos(theta) + tangent2.x * Math.sin(theta)) * speed,
                y: (tangent1.y * Math.cos(theta) + tangent2.y * Math.sin(theta)) * speed,
                z: (tangent1.z * Math.cos(theta) + tangent2.z * Math.sin(theta)) * speed
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const hexColor = '#' + color.toString(16).padStart(6, '0');
        const material = new THREE.PointsMaterial({
            color: hexColor,
            size: 8,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);

        // Animate particles
        const startTime = Date.now();
        const duration = 1500;

        const animateParticles = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const positions = particles.geometry.attributes.position.array;

            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                positions[i3] += velocities[i].x;
                positions[i3 + 1] += velocities[i].y;
                positions[i3 + 2] += velocities[i].z;
            }

            particles.geometry.attributes.position.needsUpdate = true;
            particles.material.opacity = 1 - progress;
            particles.material.size = 8 * (1 - progress * 0.5);

            if (progress < 1) {
                requestAnimationFrame(animateParticles);
            } else {
                this.scene.remove(particles);
            }
        };

        animateParticles();
    }

    updatePathLines() {
        // Clear existing path lines
        this.pathLines.forEach(line => {
            this.earthGroup.remove(line);
        });
        this.pathLines = [];

        // Create glowing paths between consecutive unlocked cities
        for (let i = 0; i < this.unlockedCities - 1 && i < locations.length - 1; i++) {
            this.createGlowingPath(i, i + 1);
        }
    }

    createGlowingPath(startIndex, endIndex) {
        const city1 = locations[startIndex];
        const city2 = locations[endIndex];

        const start = this.latLonToVector3(city1.coordinates[0], city1.coordinates[1], this.earthRadius * 1.02);
        const end = this.latLonToVector3(city2.coordinates[0], city2.coordinates[1], this.earthRadius * 1.02);

        // Create curved path
        const mid = start.clone().add(end).multiplyScalar(0.5);
        mid.normalize().multiplyScalar(this.earthRadius * 1.15);

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const points = curve.getPoints(100);

        // Create the main glowing line
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const color = this.markerColors[startIndex % this.markerColors.length];

        const material = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8,
            linewidth: 3
        });

        const line = new THREE.Line(geometry, material);
        line.name = `path-${startIndex}-${endIndex}`;
        this.pathLines.push(line);
        this.earthGroup.add(line);

        // Add animated glowing particles along the path
        this.createPathParticles(curve, color, startIndex);
    }

    createPathParticles(curve, color, index) {
        const particleCount = 8;
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(1.2, 8, 8);
            const material = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.8,
                blending: THREE.AdditiveBlending
            });

            const particle = new THREE.Mesh(geometry, material);
            particle.userData = {
                curve: curve,
                progress: i / particleCount,
                speed: 0.002 + Math.random() * 0.001
            };

            this.earthGroup.add(particle);
            particles.push(particle);
        }

        // Animate particles
        const animatePathParticles = () => {
            let hasActiveParticles = false;

            particles.forEach(particle => {
                if (!particle.parent) return;
                hasActiveParticles = true;

                particle.userData.progress += particle.userData.speed;
                if (particle.userData.progress > 1) {
                    particle.userData.progress = 0;
                }

                const point = particle.userData.curve.getPoint(particle.userData.progress);
                particle.position.copy(point);

                // Pulsing opacity
                particle.material.opacity = 0.4 + Math.sin(Date.now() * 0.005 + particle.userData.progress * Math.PI * 2) * 0.4;
            });

            if (hasActiveParticles) {
                requestAnimationFrame(animatePathParticles);
            }
        };

        animatePathParticles();

        // Store reference for cleanup
        this.pathLines.push(...particles);
    }

    animateNewPath(startIndex, endIndex) {
        // Create the path with animation
        const city1 = locations[startIndex];
        const city2 = locations[endIndex];

        const start = this.latLonToVector3(city1.coordinates[0], city1.coordinates[1], this.earthRadius * 1.02);
        const end = this.latLonToVector3(city2.coordinates[0], city2.coordinates[1], this.earthRadius * 1.02);

        const mid = start.clone().add(end).multiplyScalar(0.5);
        mid.normalize().multiplyScalar(this.earthRadius * 1.15);

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);

        // Animate the path drawing
        const points = [];
        const segments = 100;
        const geometry = new THREE.BufferGeometry();
        const color = this.markerColors[startIndex % this.markerColors.length];

        const material = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8
        });

        const line = new THREE.Line(geometry, material);
        this.earthGroup.add(line);
        this.pathLines.push(line);

        // Animate drawing the line
        let currentSegment = 0;
        const drawLine = () => {
            if (currentSegment <= segments) {
                const progress = currentSegment / segments;
                const point = curve.getPoint(progress);
                points.push(point.x, point.y, point.z);

                geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));

                currentSegment++;
                requestAnimationFrame(drawLine);
            } else {
                // Start particle animation after line is drawn
                this.createPathParticles(curve, color, startIndex);
            }
        };

        drawLine();
    }

    createTrajectories() {
        // This is the original method for memory page trajectory highlighting
        // Kept for backwards compatibility
        for (let i = 0; i < locations.length - 1; i++) {
            const city1 = locations[i];
            const city2 = locations[i + 1];

            const start = this.latLonToVector3(city1.coordinates[0], city1.coordinates[1], this.earthRadius);
            const end = this.latLonToVector3(city2.coordinates[0], city2.coordinates[1], this.earthRadius);

            // Create curved path
            const mid = start.clone().add(end).multiplyScalar(0.5);
            mid.normalize().multiplyScalar(this.earthRadius * 1.2);

            const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
            const points = curve.getPoints(50);

            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({
                color: this.markerColors[i % this.markerColors.length],
                transparent: true,
                opacity: 0
            });

            const line = new THREE.Line(geometry, material);
            this.trajectoryLines.push(line);
            this.earthGroup.add(line);
        }
    }

    highlightTrajectory(index) {
        // Show trajectory lines up to this index
        this.trajectoryLines.forEach((line, i) => {
            if (i <= index) {
                gsap.to(line.material, { opacity: 0.6, duration: 0.5 });
            } else {
                gsap.to(line.material, { opacity: 0, duration: 0.3 });
            }
        });
    }

    updateCityLabels() {
        this.cityLabels.forEach(({ element, index, isUnlocked }) => {
            // Get marker world position
            const marker = this.markers[index];
            const worldPosition = new THREE.Vector3();
            marker.getWorldPosition(worldPosition);

            // Project to screen
            const screenPosition = worldPosition.clone();
            screenPosition.project(this.camera);

            // Check if marker is on the visible side of earth
            const isVisible = screenPosition.z < 1 && worldPosition.length() > this.earthRadius * 0.9;

            // Convert to CSS coordinates
            const x = (screenPosition.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-screenPosition.y * 0.5 + 0.5) * window.innerHeight;

            element.style.left = `${x}px`;
            element.style.top = `${y}px`;

            // Only show if visible and unlocked (or dimmed if locked)
            if (isVisible) {
                element.style.opacity = isUnlocked ? '1' : '0.3';
                element.style.pointerEvents = isUnlocked ? 'auto' : 'none';
            } else {
                element.style.opacity = '0';
                element.style.pointerEvents = 'none';
            }
        });
    }

    setupEventListeners() {
        // Mouse events
        this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('mouseup', () => this.onMouseUp());

        // Touch events
        this.container.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: false });
        document.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });
        document.addEventListener('touchend', () => this.onMouseUp());

        // Wheel for zoom
        this.container.addEventListener('wheel', (e) => this.onWheel(e), { passive: true });

        // Resize
        window.addEventListener('resize', () => this.onResize());

        // Raycaster for clicking markers
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.container.addEventListener('click', (e) => this.onClick(e));
    }

    onMouseDown(e) {
        this.isDragging = true;
        window.isDraggingEarth = true;
        this.isAutoRotating = false;
        this.previousMousePosition = { x: e.clientX, y: e.clientY };
        this.container.style.cursor = 'grabbing';
    }

    onMouseMove(e) {
        if (!this.isDragging) return;

        const deltaX = e.clientX - this.previousMousePosition.x;
        const deltaY = e.clientY - this.previousMousePosition.y;

        this.targetRotation.y += deltaX * 0.005;
        this.targetRotation.x += deltaY * 0.005;

        // Limit vertical rotation
        this.targetRotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.targetRotation.x));

        this.previousMousePosition = { x: e.clientX, y: e.clientY };
    }

    onMouseUp() {
        this.isDragging = false;
        window.isDraggingEarth = false;
        this.container.style.cursor = 'grab';
        // Resume auto rotation after 3 seconds
        setTimeout(() => {
            if (!this.isDragging) this.isAutoRotating = true;
        }, 3000);
    }

    onTouchStart(e) {
        if (e.touches.length === 1) {
            this.isDragging = true;
            window.isDraggingEarth = true;
            this.isAutoRotating = false;
            this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
    }

    onTouchMove(e) {
        if (!this.isDragging || e.touches.length !== 1) return;
        e.preventDefault();

        const deltaX = e.touches[0].clientX - this.previousMousePosition.x;
        const deltaY = e.touches[0].clientY - this.previousMousePosition.y;

        this.targetRotation.y += deltaX * 0.008;
        this.targetRotation.x += deltaY * 0.008;

        this.targetRotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.targetRotation.x));

        this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }

    onWheel(e) {
        const zoomSpeed = 0.001;
        this.camera.position.z += e.deltaY * zoomSpeed * 50;
        this.camera.position.z = Math.max(200, Math.min(500, this.camera.position.z));
    }

    onClick(e) {
        if (this.isDragging) return;

        // Calculate mouse position
        const rect = this.container.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        // Raycast
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.markers, true);

        if (intersects.length > 0) {
            // Find the marker group
            let object = intersects[0].object;
            while (object.parent && !object.userData.city) {
                object = object.parent;
            }

            // Only allow clicking unlocked cities
            if (object.userData.city && object.userData.isUnlocked && this.onCityClick) {
                this.onCityClick(object.userData.city, object.userData.index);
            }
        }
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    rotateToCity(lat, lon) {
        // Calculate target rotation to face the city
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);

        this.targetRotation.y = -theta + Math.PI / 2;
        this.targetRotation.x = phi - Math.PI / 2;

        // Stop auto rotation temporarily
        this.isAutoRotating = false;
        setTimeout(() => {
            this.isAutoRotating = true;
        }, 5000);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Auto rotation
        if (this.isAutoRotating) {
            this.targetRotation.y += this.autoRotateSpeed;
        }

        // Smooth rotation interpolation
        this.currentRotation.x += (this.targetRotation.x - this.currentRotation.x) * 0.05;
        this.currentRotation.y += (this.targetRotation.y - this.currentRotation.y) * 0.05;

        // Apply rotation
        this.earthGroup.rotation.x = this.currentRotation.x;
        this.earthGroup.rotation.y = this.currentRotation.y;

        // Animate atmosphere
        if (this.atmosphere) {
            this.atmosphere.rotation.y += 0.0002;
        }

        // Update city labels
        this.updateCityLabels();

        // Render
        this.renderer.render(this.scene, this.camera);
    }
}

// Export for use in main.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Earth3D };
}
