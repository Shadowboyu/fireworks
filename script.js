
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

// ========================================
// CONFIGURAÇÃO
// ========================================

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ========================================
// LISTAS E LIMITES
// ========================================

let particles = [];
let rockets = [];

const MAX_PARTICLES = 3000;
const MAX_ROCKETS = 30;

function addParticle(particle) {
    if (particles.length < MAX_PARTICLES) {
        particles.push(particle);
    }
}

// ========================================
// CORES
// ========================================

const colors = [
    "#ff00ff",
    "#00ffff",
    "#ffff00",
    "#ff4500",
    "#9d00ff",
    "#00ff88"
];

// ========================================
// CLASSE PARTICLE
// ========================================

class Particle {

    constructor(x, y, color, angle, speed) {

        this.x = x;
        this.y = y;
        this.color = color;

        this.speedX = Math.cos(angle) * speed;
        this.speedY = Math.sin(angle) * speed;

        this.alpha = 1;
        this.friction = 0.98;
        this.gravity = 0.04;
    }

    update() {

        this.speedX *= this.friction;
        this.speedY *= this.friction;

        this.speedY += this.gravity;

        this.x += this.speedX;
        this.y += this.speedY;

        this.alpha -= 0.012;
    }

    
draw() {

    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;

    // Tamanho aleatório da partícula
    const size = Math.random() * 1.5 + 0.3;

    ctx.beginPath();
    ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
    ctx.fill();
}

}

// ========================================
// CLASSE ROCKET
// ========================================

class Rocket {

    constructor(x, y) {

        this.x = x;
        this.y = y;

        this.speedY = -(Math.random() * 5 + 12);
        this.speedX = Math.random() * 6 - 3;

        this.accelerationX = Math.random() * 0.08 - 0.04;

        this.color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        this.trail = [];

        this.targetY = Math.random() * (canvas.height * 0.4);
    }

    update() {

        this.trail.push({
            x: this.x,
            y: this.y
        });

        if (this.trail.length > 8) {
            this.trail.shift();
        }

        this.speedX += this.accelerationX;

        this.speedX = Math.max(
            -5,
            Math.min(5, this.speedX)
        );

        this.x += this.speedX;
        this.y += this.speedY;
    }

    draw() {

        ctx.save();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;

        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;

        ctx.beginPath();

        this.trail.forEach((point, index) => {

            if (index === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }

        });

        ctx.stroke();

        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// ========================================
// CRIAR FOGUETES
// ========================================

function createRocket() {

    if (rockets.length >= MAX_ROCKETS) {
        return;
    }

    const x = Math.random() * canvas.width;
    const y = canvas.height;

    rockets.push(new Rocket(x, y));
}

// ========================================
// EXPLOSÃO NORMAL
// ========================================

function createExplosion(x, y) {

    const particleCount = 180;

    for (let i = 0; i < particleCount; i++) {

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const angle = (Math.PI * 2 * i) / particleCount;

        const speed = Math.random() * 5 + 2;

        addParticle(
            new Particle(x, y, color, angle, speed)
        );
    }
}

// ========================================
// EXPLOSÃO EM FORMA DE ESTRELA
// ========================================

function createStarExplosion(x, y) {

    const particleCount = 220;

    const outerRadius = 120;
    const innerRadius = 45;

    const vertices = [];

    // Criar os 10 vértices da estrela
    for (let i = 0; i < 10; i++) {

        const angle = -Math.PI / 2 + (Math.PI * i) / 5;

        const radius = i % 2 === 0
            ? outerRadius
            : innerRadius;

        vertices.push({
            x: x + Math.cos(angle) * radius,
            y: y + Math.sin(angle) * radius
        });
    }

    const particlesPerEdge = particleCount / 10;

    for (let i = 0; i < particleCount; i++) {

        const edge = Math.floor(i / particlesPerEdge);
        const step = i % particlesPerEdge;

        const start = vertices[edge];
        const end = vertices[(edge + 1) % 10];

        const t = step / particlesPerEdge;

        const targetX = start.x + (end.x - start.x) * t;
        const targetY = start.y + (end.y - start.y) * t;

        const dx = targetX - x;
        const dy = targetY - y;

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const particle = new Particle(x, y, color, 0, 0);

        const friction = 0.90;
        const frames = 20;

        const factor = (1 - friction) /
            (1 - Math.pow(friction, frames));

        particle.friction = friction;
        particle.gravity = 0;

        particle.speedX = dx * factor;
        particle.speedY = dy * factor;

        addParticle(particle);
    }
}

// ========================================
// EXPLOSÃO EM FORMA DE SATURNO
// ========================================

function createSaturnExplosion(x, y) {

    const planetParticles = 150;
    const ringParticles = 250;

    const planetRadius = 50;
    const ringRadius = 110;

    const friction = 0.90;
    const frames = 20;

    const factor = (1 - friction) /
        (1 - Math.pow(friction, frames));

    // ========================================
    // PLANETA
    // ========================================

    for (let i = 0; i < planetParticles; i++) {

        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * planetRadius;

        const targetX = Math.cos(angle) * radius;
        const targetY = Math.sin(angle) * radius;

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const particle = new Particle(x, y, color, 0, 0);

        particle.friction = friction;
        particle.gravity = 0;

        particle.speedX = targetX * factor;
        particle.speedY = targetY * factor;

        addParticle(particle);
    }

    // ========================================
    // ANEL
    // ========================================

    for (let i = 0; i < ringParticles; i++) {

        const angle = Math.random() * Math.PI * 2;

        const radius = ringRadius + Math.random() * 25;

        const tilt = 0.4;

        const targetX = Math.cos(angle) * radius;
        const targetY = Math.sin(angle) * radius * tilt;

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const particle = new Particle(x, y, color, 0, 0);

        particle.friction = friction;
        particle.gravity = 0;

        particle.speedX = targetX * factor;
        particle.speedY = targetY * factor;

        addParticle(particle);
    }
}

// ========================================
// ESCOLHER TIPO DE EXPLOSÃO
// ========================================

function randomExplosion(x, y) {

    const chance = Math.random();

    if (chance < 0.4) {

        createExplosion(x, y);

    } else if (chance < 0.8) {

        createStarExplosion(x, y);

    } else {

        createSaturnExplosion(x, y);
    }
}

// ========================================
// ANIMAÇÃO PRINCIPAL
// ========================================

function animate() {

    // Limpar o ecrã
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ========================================
    // ATUALIZAR PARTÍCULAS
    // ========================================

    for (let i = particles.length - 1; i >= 0; i--) {

        const particle = particles[i];

        particle.update();

        if (particle.alpha <= 0) {

            particles.splice(i, 1);

        } else {

            particle.draw();
        }
    }

    // Restaurar transparência
    ctx.globalAlpha = 1;

    // ========================================
    // ATUALIZAR FOGUETES
    // ========================================

    for (let i = rockets.length - 1; i >= 0; i--) {

        const rocket = rockets[i];

        rocket.update();
        rocket.draw();

        // Verificar altura da explosão
        if (rocket.y <= rocket.targetY) {

            randomExplosion(rocket.x, rocket.y);

            rockets.splice(i, 1);
        }
    }

    // Repetir animação
    requestAnimationFrame(animate);
}

// ========================================
// INICIAR PROJETO
// ========================================

animate();

// Lançar foguetes a cada 200 ms
setInterval(createRocket, 200);

// Explosões espontâneas a cada 400 ms
setInterval(() => {

    const x = Math.random() * canvas.width;
    const y = Math.random() * (canvas.height * 0.6);

    createExplosion(x, y);

}, 400);
