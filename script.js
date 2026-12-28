
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Lista de partículas
let particles = [];
let rockets = [];

// Cores mágicas
const colors = [
    "#ff00ff",
    "#00ffff",
    "#ffff00",
    "#ff4500",
    "#9d00ff",
    "#00ff88"
];

// Classe das partículas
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
        ctx.save();

        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
class Rocket {

    constructor(x, y) {
    this.x = x;
    this.y = y;

    // Velocidade vertical
    this.speedY = -(Math.random() * 3 + 7);

    // Direção horizontal aleatória
    this.speedX = Math.random() * 6 - 3;

    // Curvatura aleatória
    this.accelerationX = Math.random() * 0.08 - 0.04;

    // Cor do foguete
    this.color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    this.trail = [];

    // Altura onde irá explodir
    this.targetY = Math.random() * (canvas.height * 0.4);
}
  update() {

    // Guardar a posição para criar o rasto
    this.trail.push({
        x: this.x,
        y: this.y
    });

    if (this.trail.length > 8) {
        this.trail.shift();
    }

    // Alterar gradualmente a velocidade horizontal
    this.speedX += this.accelerationX;

    // Limitar a velocidade horizontal
    this.speedX = Math.max(-5, Math.min(5, this.speedX));

    // Atualizar posição
    this.x += this.speedX;
    this.y += this.speedY;
}

    draw() {

        ctx.save();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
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
        ctx.shadowBlur = 20;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
function createRocket() {

    const x = Math.random() * canvas.width;
    const y = canvas.height;

    rockets.push(new Rocket(x, y));
}

// Criar uma explosão
function createExplosion(x, y) {

    const particleCount = 100;

    for (let i = 0; i < particleCount; i++) {

        // Escolher uma cor aleatória para cada partícula
        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const angle = (Math.PI * 2 * i) / particleCount;

        const speed = Math.random() * 5 + 2;

        particles.push(
            new Particle(x, y, color, angle, speed)
        );
    }
}

// Animar as partículas
function animate() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((particle, index) => {

    particle.update();

    if (particle.alpha <= 0) {
        particles.splice(index, 1);
    } else {
        particle.draw();
    }
});
rockets.forEach((rocket, index) => {

    rocket.update();
    rocket.draw();

    if (rocket.y <= rocket.targetY) {

        createExplosion(rocket.x, rocket.y);

        rockets.splice(index, 1);
    }
});

    requestAnimationFrame(animate);
}

animate();

// Criar explosões automaticamente
setInterval(() => {

    const x = Math.random() * canvas.width;
    const y = Math.random() * (canvas.height * 0.6);

    createExplosion(x, y);



function createStarExplosion(x, y) {

    const particleCount = 150;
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

    // Distribuir partículas ao longo dos 10 lados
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

        // Controlar o movimento até ao formato da estrela
        const friction = 0.90;
        const frames = 20;

        particle.friction = friction;
        particle.gravity = 0;

        const factor = (1 - friction) /
            (1 - Math.pow(friction, frames));

        particle.speedX = dx * factor;
        particle.speedY = dy * factor;

        particles.push(particle);
    }
}



    }, 900);

setInterval(createRocket, 1000); 