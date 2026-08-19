// ==========================================
// 0. REAL FIREFLIES (JUGNU) ENGINE
// ==========================================
const bgCanvas = document.getElementById('fireflyCanvas');
const bgCtx = bgCanvas.getContext('2d');
let w, h;

function resizeCanvases() {
    w = window.innerWidth; h = window.innerHeight;
    bgCanvas.width = w; bgCanvas.height = h;
    const danCanvas = document.getElementById('dandelionCanvas');
    if(danCanvas) { danCanvas.width = w; danCanvas.height = h; }
}
window.addEventListener('resize', resizeCanvases);
resizeCanvases();

let fireflies = [];
for (let i = 0; i < 40; i++) {
    fireflies.push({
        x: Math.random() * w, y: Math.random() * h,
        s: Math.random() * 2 + 1, // Size
        ang: Math.random() * Math.PI * 2,
        v: Math.random() * 0.4 + 0.1, // Slow realistic speed
        glowPhase: Math.random() * Math.PI * 2
    });
}

function animateFireflies() {
    bgCtx.clearRect(0, 0, w, h);
    fireflies.forEach(f => {
        // Natural wandering movement
        f.x += Math.cos(f.ang) * f.v;
        f.y += Math.sin(f.ang) * f.v;
        f.ang += (Math.random() - 0.5) * 0.1; // Smooth direction change

        // Screen wrap
        if (f.x < 0) f.x = w; if (f.x > w) f.x = 0;
        if (f.y < 0) f.y = h; if (f.y > h) f.y = 0;

        // Realistic pulsating glow
        let alpha = (Math.sin(f.glowPhase) + 1) / 2 * 0.7 + 0.1; 
        f.glowPhase += 0.03;

        bgCtx.beginPath();
        bgCtx.arc(f.x, f.y, f.s, 0, Math.PI * 2);
        bgCtx.fillStyle = `rgba(200, 255, 100, ${alpha})`;
        bgCtx.shadowBlur = 12;
        bgCtx.shadowColor = '#c8ff64';
        bgCtx.fill();
    });
    requestAnimationFrame(animateFireflies);
}
animateFireflies(); // Start Jugnu immediately

// ==========================================
// Navigation Helper
// ==========================================
function goToScreen(hideId, showId) {
    document.getElementById(hideId).classList.remove('active');
    document.getElementById(hideId).classList.add('hidden');
    setTimeout(() => {
        document.getElementById(showId).classList.remove('hidden');
        document.getElementById(showId).classList.add('active');
    }, 800);
}

// 1. Corrected Cake Logic
document.getElementById('cake-container').addEventListener('click', () => {
    document.getElementById('flame').classList.add('lit');
    setTimeout(() => goToScreen('screen-cake', 'screen-balloons'), 1500); 
});

// 2. 4 Balloons Logic
let poppedCount = 0;
function popBalloon(element) {
    if(element.classList.contains('popped')) return;
    element.classList.add('popped');
    poppedCount++;
    if (poppedCount === 4) setTimeout(() => goToScreen('screen-balloons', 'screen-arrow'), 1200);
}

// 3. Arrow & Heart Shatter Logic
const screenArrow = document.getElementById('screen-arrow');
const arrow = document.getElementById('arrow');
const heart = document.getElementById('target-heart');
let isPulling = false, pullAmount = 0;

screenArrow.addEventListener('mousedown', startPull);
screenArrow.addEventListener('touchstart', startPull);
window.addEventListener('mouseup', releaseArrow);
window.addEventListener('touchend', releaseArrow);

function startPull(e) {
    if(screenArrow.classList.contains('hidden')) return;
    isPulling = true;
    document.getElementById('arrow-instruction').style.opacity = '0';
    pullLoop();
}

function pullLoop() {
    if(isPulling && pullAmount < 60) {
        pullAmount += 2;
        arrow.style.transform = `translateY(${pullAmount}px)`;
        requestAnimationFrame(pullLoop);
    }
}

function releaseArrow() {
    if(!isPulling) return;
    isPulling = false;
    if(pullAmount > 40) {
        let hRect = heart.getBoundingClientRect();
        let aRect = arrow.getBoundingClientRect();
        let dist = aRect.top - (hRect.top + hRect.height/2);
        
        arrow.classList.add('arrow-flying');
        arrow.style.transform = `translateY(-${dist}px)`; 
        setTimeout(() => burstHeart(), 300); 
    } else {
        pullAmount = 0;
        arrow.style.transform = `translateY(0px)`;
    }
}

function burstHeart() {
    arrow.style.opacity = '0'; 
    heart.classList.add('hidden'); 
    
    let rect = heart.getBoundingClientRect();
    for(let i=0; i<15; i++) {
        let p = document.createElement('div');
        p.className = 'heart-particle';
        p.innerText = '❤️';
        p.style.left = (rect.left + rect.width/2 - 10) + 'px';
        p.style.top = (rect.top + rect.height/2 - 10) + 'px';
        document.body.appendChild(p);
        
        let angle = Math.random() * Math.PI * 2;
        let speed = Math.random() * 8 + 4;
        let vx = Math.cos(angle) * speed;
        let vy = Math.sin(angle) * speed;
        
        let opacity = 1;
        function animateParticle() {
            p.style.left = parseFloat(p.style.left) + vx + 'px';
            p.style.top = parseFloat(p.style.top) + vy + 'px';
            vy += 0.3; 
            opacity -= 0.02;
            p.style.opacity = opacity;
            p.style.transform = `scale(${opacity})`;
            if(opacity > 0) requestAnimationFrame(animateParticle);
            else p.remove();
        }
        animateParticle();
    }
    
    setTimeout(() => {
        goToScreen('screen-arrow', 'screen-dandelion');
        startDandelions();
    }, 1200);
}

// ==========================================
// 4. REALISTIC DANDELIONS
// ==========================================
const danCanvas = document.getElementById('dandelionCanvas');
const ctx = danCanvas.getContext('2d');
let dandelions = [], flyingSeeds = [];

class RealisticDandelion {
    constructor(x) {
        this.x = x; this.baseY = h + 50; this.targetY = h * (0.4 + Math.random() * 0.15);
        this.currentY = this.baseY; this.curve = (Math.random() - 0.5) * 60; 
        this.stemGrown = false; this.seedLength = 0; this.maxSeedLength = 50 + Math.random() * 10;
        this.seeds = []; this.bloomed = false; this.swayTime = Math.random() * 100;
    }

    grow() {
        if (this.currentY > this.targetY) { this.currentY -= (this.currentY - this.targetY) * 0.05 + 1; } 
        else { this.stemGrown = true; }

        if (this.stemGrown && this.seedLength < this.maxSeedLength) { this.seedLength += 0.5; } 
        else if (this.stemGrown && this.seedLength >= this.maxSeedLength && !this.bloomed) {
            this.bloomed = true; this.generateSeeds();
            setTimeout(() => this.blowSomeSeeds(8), 800); 
        }
        this.swayTime += 0.02;
    }

    generateSeeds() {
        for (let i = 0; i < 120; i++) { 
            let angle = Math.random() * Math.PI * 2;
            let lengthMulti = Math.random() * 0.4 + 0.6; 
            this.seeds.push({ angle: angle, length: this.maxSeedLength * lengthMulti });
        }
    }

    blowSomeSeeds(count) {
        for(let i=0; i<count; i++) {
            if(this.seeds.length > 0) {
                let seed = this.seeds.pop();
                let swayX = Math.sin(this.swayTime) * 20;
                flyingSeeds.push({
                    x: this.x + this.curve + swayX + Math.cos(seed.angle)*seed.length,
                    y: this.currentY + Math.sin(seed.angle)*seed.length,
                    vx: Math.cos(seed.angle) * 1 + (Math.random() * 1.5 + 0.5), 
                    vy: Math.sin(seed.angle) * 1 - (Math.random() * 1 + 0.5),   
                    angle: seed.angle
                });
            }
        }
    }

    blowAllSeeds() {
        let interval = setInterval(() => { 
            if(this.seeds.length > 0) {
                for(let k=0; k<5; k++) {
                    if(this.seeds.length === 0) break;
                    let seed = this.seeds.pop();
                    let swayX = Math.sin(this.swayTime) * 20;
                    flyingSeeds.push({
                        x: this.x + this.curve + swayX + Math.cos(seed.angle)*seed.length,
                        y: this.currentY + Math.sin(seed.angle)*seed.length,
                        vx: Math.cos(seed.angle)*1.5 + (Math.random()*2 + 1), 
                        vy: Math.sin(seed.angle)*1.5 - (Math.random()*1.5 + 0.5),
                        angle: seed.angle
                    });
                }
            } else { clearInterval(interval); }
        }, 30);
    }

    draw() {
        let swayX = Math.sin(this.swayTime) * 20;
        let headX = this.x + this.curve + swayX;
        
        ctx.beginPath(); ctx.moveTo(this.x, this.baseY); ctx.quadraticCurveTo(this.x, this.baseY - 100, headX, this.currentY);
        ctx.strokeStyle = '#5a7846'; ctx.lineWidth = 3; ctx.stroke();

        if (this.stemGrown) {
            ctx.beginPath(); ctx.arc(headX, this.currentY, 5, 0, Math.PI*2);
            ctx.fillStyle = '#4a5e3d'; ctx.fill();
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)'; ctx.lineWidth = 0.5;
        for (let seed of this.seeds) {
            let l = this.bloomed ? seed.length : this.seedLength;
            let endX = headX + Math.cos(seed.angle) * l;
            let endY = this.currentY + Math.sin(seed.angle) * l;
            ctx.beginPath(); ctx.moveTo(headX, this.currentY); ctx.lineTo(endX, endY); ctx.stroke();
            if(this.seedLength > 15) {
                ctx.beginPath();
                for(let h=-2; h<=2; h++) {
                    let hairAngle = seed.angle + (h * 0.3); 
                    ctx.moveTo(endX, endY); ctx.lineTo(endX + Math.cos(hairAngle)*7, endY + Math.sin(hairAngle)*7);
                }
                ctx.stroke();
            }
        }
    }
}

function startDandelions() {
    dandelions = [new RealisticDandelion(w*0.25), new RealisticDandelion(w*0.5), new RealisticDandelion(w*0.75)];
    animateDandelionCanvas();
    setTimeout(() => {
        document.getElementById('wish-text').innerText = "Flying away...";
        dandelions.forEach(d => d.blowAllSeeds());
        setTimeout(() => goToScreen('screen-dandelion', 'screen-message'), 4500);
    }, 6000);
}

function animateDandelionCanvas() {
    ctx.clearRect(0, 0, w, h);
    dandelions.forEach(d => { d.grow(); d.draw(); });

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'; ctx.lineWidth = 0.6;
    for (let i = flyingSeeds.length - 1; i >= 0; i--) {
        let s = flyingSeeds[i];
        s.x += s.vx; s.y += s.vy;
        s.vx += (Math.random() - 0.5) * 0.1; s.vy += (Math.random() - 0.5) * 0.1;

        let rootX = s.x - Math.cos(s.angle)*12; let rootY = s.y - Math.sin(s.angle)*12;
        ctx.beginPath(); ctx.moveTo(rootX, rootY); ctx.lineTo(s.x, s.y);
        for(let h=-2; h<=2; h++) {
            let hAng = s.angle + (h * 0.3);
            ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(hAng)*7, s.y + Math.sin(hAng)*7);
        }
        ctx.stroke();
        if (s.x > w + 50 || s.y < -50) flyingSeeds.splice(i, 1);
    }
    requestAnimationFrame(animateDandelionCanvas);
}

// 5 & 6. Message & Confetti Gift Logic
document.getElementById('next-to-gift').addEventListener('click', () => goToScreen('screen-message', 'screen-gift'));

function openGift() {
    let box = document.getElementById('gift-box');
    if(!box.classList.contains('open')) {
        box.classList.add('open');
        
        // Throw realistic 3D paper confetti
        triggerConfetti();

        setTimeout(() => {
            document.getElementById('gift-reveal').classList.add('show');
        }, 600); 
    }
}

function triggerConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#ff758c', '#ffd700', '#66a6ff', '#a18cd1', '#ffffff', '#ff9a9e'];
    
    for(let i = 0; i < 70; i++) {
        let conf = document.createElement('div');
        conf.className = 'confetti-piece';
        
        // Random horizontal start position
        conf.style.left = Math.random() * 100 + 'vw';
        
        // Pick a random nice color
        conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Different paper sizes (rectangles and squares)
        let width = Math.random() * 8 + 6;
        let height = Math.random() * 12 + 8;
        conf.style.width = width + 'px';
        conf.style.height = height + 'px';
        
        // Random falling speed and slight delay for natural look
        conf.style.animationDuration = (Math.random() * 2.5 + 2) + 's';
        conf.style.animationDelay = (Math.random() * 0.5) + 's';
        
        container.appendChild(conf);
    }
}