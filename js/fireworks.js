/**
 * Fireworks Animation for Or? Page
 * Creates beautiful fireworks display on page2
 */

class Fireworks {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.fireworks = [];
        this.isActive = false;

        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Color palette inspired by page1
        this.colors = [
            '#FFD700', // Gold
            '#FF69B4', // Hot pink
            '#87CEEB', // Sky blue
            '#DDA0DD', // Plum
            '#98FB98', // Pale green
            '#FFA07A', // Light salmon
            '#E6E6FA', // Lavender
            '#FFFACD'  // Lemon chiffon
        ];
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    start() {
        this.isActive = true;
        this.animate();
        this.launchRandomFirework();

        // Launch fireworks periodically
        this.launchInterval = setInterval(() => {
            if (this.isActive) {
                this.launchRandomFirework();
            }
        }, 1200);
    }

    stop() {
        this.isActive = false;
        if (this.launchInterval) {
            clearInterval(this.launchInterval);
        }
        this.particles = [];
        this.fireworks = [];
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    launchRandomFirework() {
        const x = Math.random() * this.canvas.width;
        const targetY = this.canvas.height * 0.3 + Math.random() * this.canvas.height * 0.3;
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];

        this.fireworks.push({
            x: x,
            y: this.canvas.height,
            targetY: targetY,
            speed: 8 + Math.random() * 6,
            color: color,
            trail: []
        });
    }

    explode(firework) {
        const particleCount = 40 + Math.floor(Math.random() * 20);

        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.3;
            const velocity = 2 + Math.random() * 3;

            this.particles.push({
                x: firework.x,
                y: firework.y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                color: firework.color,
                alpha: 1,
                decay: 0.015 + Math.random() * 0.015,
                size: 2 + Math.random() * 2.5
            });
        }
    }

    animate() {
        if (!this.isActive) return;

        // Clear canvas to make background visible
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Update and draw fireworks
        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const fw = this.fireworks[i];

            // Add trail
            fw.trail.push({ x: fw.x, y: fw.y });
            if (fw.trail.length > 10) fw.trail.shift();

            // Draw trail
            this.ctx.beginPath();
            this.ctx.strokeStyle = fw.color;
            this.ctx.lineWidth = 2;
            for (let j = 0; j < fw.trail.length - 1; j++) {
                this.ctx.globalAlpha = j / fw.trail.length;
                this.ctx.moveTo(fw.trail[j].x, fw.trail[j].y);
                this.ctx.lineTo(fw.trail[j + 1].x, fw.trail[j + 1].y);
            }
            this.ctx.stroke();
            this.ctx.globalAlpha = 1;

            // Move firework
            fw.y -= fw.speed;

            // Draw firework head (larger size)
            this.ctx.beginPath();
            this.ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = fw.color;
            this.ctx.fill();

            // Explode when reaching target
            if (fw.y <= fw.targetY) {
                this.explode(fw);
                this.fireworks.splice(i, 1);
            }
        }

        // Update and draw particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.15; // Gravity
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fill();

            // Add glow
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = p.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        }

        this.ctx.globalAlpha = 1;

        requestAnimationFrame(() => this.animate());
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Fireworks };
}
