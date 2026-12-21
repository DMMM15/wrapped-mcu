const CONFIG = {
  startDateISO: "2025-06-18T19:00:00-05:00",
  slideDurationMs: 6500,
  coverTitle: "Nuestro Wrapped",
  coverSubtitle: "Un resumen de todo lo que hemos vivido",
  counterFooter: "cada segundo cuenta contigo 🫶",
  song: {
    title: "Cabernet",
    artist: "Mora",
    phrase: "Siempre que suena piento en ti",
    spotifyUrl: "https://open.spotify.com/intl-es/track/16ElBU3Nnk4SCElgYmK0jt?si=75457717ec574031"
  },
  moments: [
    "La primera salida que tuvimos y pude conocerte mucho mas y hablar por horas.",
    "La primera vez que bailamos y te miraba a los ojos que me dejaban hipnotizado.",
    "El dia de tu cumpleaños por como recibiste todo lo que te di, eso me lleno el corazon de felicidad el verte feliz."
  ],
  levelSub: "y mucho mas...",
  closingIntro: "Espero que este año que empieza sea aún mejor y con más experiencias juntos.",
  upcomingChapters: [
    "Más salidas sin pensar en el tiempo",
    "Nuevos lugares por conocer",
    "Más experiencias y recuerdos juntos",
    "Más canciones que nos recuerden"
  ]
};

// Hydrate DOM from CONFIG
document.getElementById("coverTitle").textContent = CONFIG.coverTitle;
document.getElementById("coverSubtitle").textContent = CONFIG.coverSubtitle;
document.getElementById("counterFooter").textContent = CONFIG.counterFooter;
document.getElementById("songTitle").textContent = CONFIG.song.title;
document.getElementById("songArtist").textContent = CONFIG.song.artist;
document.getElementById("songPhrase").textContent = CONFIG.song.phrase;
document.getElementById("spotifyLink").href = CONFIG.song.spotifyUrl;
document.getElementById("levelSub").textContent = CONFIG.levelSub;
document.getElementById("closingIntro").textContent = CONFIG.closingIntro;

const momentsList = document.getElementById("momentsList");
CONFIG.moments.forEach((text, i) => {
  const el = document.createElement("div");
  el.className = "moment-item";
  el.innerHTML = `<div class="moment-num">0${i + 1}</div><div class="moment-text">${text}</div>`;
  momentsList.appendChild(el);
});

const chaptersList = document.getElementById("chaptersList");
CONFIG.upcomingChapters.forEach((text, i) => {
  const el = document.createElement("div");
  el.className = "chapter-card";
  el.innerHTML = `<span>${text}</span><span class="chapter-idx">0${i + 1}</span>`;
  chaptersList.appendChild(el);
});

// Progress bars
const slides = Array.from(document.querySelectorAll(".slide"));
const progressBar = document.getElementById("progressBar");
const fills = slides.map(() => {
  const seg = document.createElement("div");
  seg.className = "progress-segment";
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  seg.appendChild(fill);
  progressBar.appendChild(seg);
  return fill;
});

// Story engine
let current = 0;
let elapsed = 0;
let isPaused = false;
let isHolding = false;
let lastTick = performance.now();
let holdTimer = null;
let holdTriggered = false;
let levelAnimated = false;

const pauseBtn = document.getElementById("pauseBtn");
const pauseIcon = document.getElementById("pauseIcon");

function updatePauseIcon() {
  pauseIcon.innerHTML = isPaused
    ? '<path d="M8 5v14l11-7z"/>'
    : '<path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z"/>';
}

function showSlide(index) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  elapsed = 0;
  slides.forEach((s, i) => s.classList.toggle("active", i === current));
  fills.forEach((f, i) => {
    f.style.width = i < current ? "100%" : "0%";
  });
  if (current === 4) {
    triggerLevelAnimation();
  } else {
    levelAnimated = false;
  }
}

function nextSlide() {
  if (current < slides.length - 1) showSlide(current + 1);
}

function prevSlide() {
  if (current > 0) showSlide(current - 1);
  else showSlide(0);
}

function tick(now) {
  const dt = now - lastTick;
  lastTick = now;
  if (!isPaused && !isHolding && current > 0 && current < slides.length - 1) {
    elapsed += dt;
    const pct = Math.min(100, (elapsed / CONFIG.slideDurationMs) * 100);
    fills[current].style.width = `${pct}%`;
    if (elapsed >= CONFIG.slideDurationMs) nextSlide();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// Pause button
["pointerdown", "pointerup", "touchstart", "click"].forEach((evt) => {
  pauseBtn.addEventListener(evt, (e) => e.stopPropagation());
});
pauseBtn.addEventListener("click", () => {
  isPaused = !isPaused;
  updatePauseIcon();
});

// Interactive links/buttons bypass gesture layer
document.querySelectorAll("a, button").forEach((el) => {
  ["pointerdown", "pointerup", "touchstart", "click"].forEach((evt) => {
    el.addEventListener(evt, (e) => e.stopPropagation());
  });
});

document.getElementById("startBtn").addEventListener("click", () => showSlide(1));
document.getElementById("restartBtn").addEventListener("click", () => showSlide(0));

// Press-and-hold (Instagram Stories style) + tap navigation
const storyFrame = document.getElementById("storyFrame");
storyFrame.addEventListener("pointerdown", (e) => {
  if (e.target.closest("a, button")) return;
  holdTriggered = false;
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => {
    holdTriggered = true;
    isHolding = true;
  }, 180);
});

function releaseHold(e) {
  clearTimeout(holdTimer);
  if (holdTriggered) {
    isHolding = false;
    holdTriggered = false;
    return;
  }
  if (e.type === "pointerup" && !e.target.closest("a, button")) {
    const rect = storyFrame.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width * 0.35) prevSlide();
    else nextSlide();
  }
}

storyFrame.addEventListener("pointerup", releaseHold);
storyFrame.addEventListener("pointercancel", releaseHold);
storyFrame.addEventListener("pointerleave", () => {
  clearTimeout(holdTimer);
  isHolding = false;
});

// Keyboard navigation
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowRight") nextSlide();
  if (e.code === "ArrowLeft") prevSlide();
  if (e.code === "Space") {
    e.preventDefault();
    isPaused = !isPaused;
    updatePauseIcon();
  }
});

// Live counter
const startTs = new Date(CONFIG.startDateISO).getTime();
function updateCounter() {
  const diff = Math.max(0, Date.now() - startTs);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  document.getElementById("daysVal").textContent = days;
  document.getElementById("hoursVal").textContent = String(hours).padStart(2, "0");
  document.getElementById("minsVal").textContent = String(mins).padStart(2, "0");
  document.getElementById("secsVal").textContent = String(secs).padStart(2, "0");
}
updateCounter();
setInterval(updateCounter, 1000);

// Level 100% -> 1000% + confetti
const levelValue = document.getElementById("levelValue");
const levelBar = document.getElementById("levelBar");
const levelTrack = document.getElementById("levelTrack");

function triggerLevelAnimation() {
  if (levelAnimated) return;
  levelAnimated = true;
  levelBar.style.transition = "none";
  levelBar.style.width = "0%";
  levelValue.textContent = "0%";
  levelTrack.classList.remove("shake");

  requestAnimationFrame(() => {
    levelBar.style.transition = "width 1.4s cubic-bezier(0.22, 1, 0.36, 1)";
    levelBar.style.width = "100%";
    let pct = 0;
    const step = setInterval(() => {
      pct += 5;
      if (pct >= 100) {
        levelValue.textContent = "100%";
        clearInterval(step);
        setTimeout(() => {
          levelTrack.classList.add("shake");
          levelValue.textContent = "1000%";
          fireConfetti();
        }, 220);
      } else {
        levelValue.textContent = pct + "%";
      }
    }, 65);
  });
}

// Minimal geometric confetti
const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  const rect = storyFrame.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function fireConfetti() {
  resizeCanvas();
  const colors = ["#f472b6", "#fb7185", "#ffffff", "#1ed760", "#60a5fa"];
  particles = Array.from({ length: 42 }, () => ({
    x: canvas.width / 2,
    y: canvas.height * 0.45,
    vx: (Math.random() - 0.5) * 9,
    vy: Math.random() * -8 - 2,
    size: Math.random() * 6 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 70
  }));
  animateConfetti();
}

function animateConfetti() {
  if (!particles.length) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.25;
    p.life -= 1;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
  });
  particles = particles.filter((p) => p.life > 0);
  requestAnimationFrame(animateConfetti);
}
