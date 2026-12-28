const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");


function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);




let particles = [];
let rockets = [];

const MAX_PARTICLES = 16000;
const MAX_ROCKETS = 30;

function addParticle(particle) {
    if (particles.length < MAX_PARTICLES) {
        particles.push(particle);
    }
}




const colors = [
    "#ff00ff",
    "#00ffff",
    "#ffff00",
    "#ff4500",
    "#9d00ff",
    "#00ff88"
];





class Particle {

    constructor(x, y, color, angle, speed) {

        this.x = x;
        this.y = y;
        this.color = color;

        this.speedX = Math.cos(angle) * speed;
        this.speedY = Math.sin(angle) * speed;

        this.alpha = 1;
        this.fadeSpeed = 0.0015;

        this.friction = 0.98;
        this.gravity = 0.04;

        this.size = Math.random() * 1.2 + 0.3;
    }

    update() {

        this.speedX *= this.friction;
        this.speedY *= this.friction;

        this.speedY += this.gravity;

        this.x += this.speedX;
        this.y += this.speedY;

        this.alpha -= this.fadeSpeed;
    }

    draw() {

        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}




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

        this.targetY = Math.random() * (canvas.height * 0.4);
    }

    update() {

        this.speedX += this.accelerationX;

        this.speedX = Math.max(
            -5,
            Math.min(5, this.speedX)
        );

        this.x += this.speedX;
        this.y += this.speedY;

        // Criar partículas de propulsão
        createRocketTrail(this.x, this.y + 10);
    }

    draw() {

      
        ctx.save();

        ctx.fillStyle = "#ffffff";

        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}



function createRocketTrail(x, y) {

    const trailColors = [
        "#ffffff",
        "#ffe6a3",
        "#ffb347",
        "#ff7518"
    ];

    
    for (let i = 0; i < 2; i++) {

        const color = trailColors[
            Math.floor(Math.random() * trailColors.length)
        ];

        const particle = new Particle(
            x + (Math.random() - 0.5) * 3,
            y + Math.random() * 3,
            color,
            Math.PI / 2,
            Math.random() * 1.5 + 1
        );

        particle.speedX = (Math.random() - 0.5) * 1.2;
        particle.speedY = Math.random() * 1.5 + 1;

        particle.fadeSpeed = 0.025;
        particle.friction = 0.94;
        particle.gravity = 0.015;

        particle.size = Math.random() * 0.6 + 0.2;

        addParticle(particle);
    }
}



function createRocket() {

    if (rockets.length >= MAX_ROCKETS) {
        return;
    }

    const x = Math.random() * canvas.width;
    const y = canvas.height;

    rockets.push(new Rocket(x, y));
}




function createExplosion(x, y) {

    const particleCount = 180;

    for (let i = 0; i < particleCount; i++) {

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const angle = (Math.PI * 2 * i) / particleCount;

        const speed = Math.random() * 5 + 2;

        const particle = new Particle(
            x,
            y,
            color,
            angle,
            speed
        );

        particle.fadeSpeed = 0.0015;
        particle.friction = 0.98;
        particle.gravity = 0.04;

        addParticle(particle);
    }
}


function createStarExplosion(x, y) {

    const particleCount = 220;

    const outerRadius = 120;
    const innerRadius = 45;

    const vertices = [];

    // Criar os vértices da estrela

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

    const friction = 0.96;
    const frames = 30;

    const factor = (1 - friction) /
        (1 - Math.pow(friction, frames));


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

        particle.friction = friction;
        particle.gravity = 0.025;

        particle.speedX = dx * factor;
        particle.speedY = dy * factor;

        particle.fadeSpeed = 0.0015;

        addParticle(particle);
    }
}



function createSaturnExplosion(x, y) {

    const planetParticles = 150;
    const ringParticles = 250;

    const planetRadius = 50;
    const ringRadius = 110;

    const friction = 0.96;
    const frames = 30;

    const factor = (1 - friction) /
        (1 - Math.pow(friction, frames));


    // PLANETA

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
        particle.gravity = 0.025;

        particle.speedX = targetX * factor;
        particle.speedY = targetY * factor;

        particle.fadeSpeed = 0.0015;

        addParticle(particle);
    }


    // ANEL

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
        particle.gravity = 0.025;

        particle.speedX = targetX * factor;
        particle.speedY = targetY * factor;

        particle.fadeSpeed = 0.0015;

        addParticle(particle);
    }
}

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


function animate() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);


    // ATUALIZAR PARTÍCULAS

    for (let i = particles.length - 1; i >= 0; i--) {

        const particle = particles[i];

        particle.update();

        if (particle.alpha <= 0) {

            particles.splice(i, 1);

        } else {

            particle.draw();
        }
    }

    ctx.globalAlpha = 1;


    // ATUALIZAR FOGUETES

    for (let i = rockets.length - 1; i >= 0; i--) {

        const rocket = rockets[i];

        rocket.update();
        rocket.draw();

        if (rocket.y <= rocket.targetY) {

            randomExplosion(rocket.x, rocket.y);

            rockets.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}
animate();

// Lançar foguetes a cada 450 ms
setInterval(createRocket, 450);

// Explosões espontâneas a cada 1200 ms
setInterval(() => {

    const x = Math.random() * canvas.width;
    const y = Math.random() * (canvas.height * 0.6);

    createExplosion(x, y);

}, 1200);
