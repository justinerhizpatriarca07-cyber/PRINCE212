const particlesContainer = document.getElementById("particles");
const musicBtn = document.getElementById("musicBtn");

for (let i = 0; i < 38; i += 1) {
  const dot = document.createElement("span");
  dot.className = "particle";
  const size = Math.random() * 8 + 3;
  dot.style.width = `${size}px`;
  dot.style.height = `${size}px`;
  dot.style.left = `${Math.random() * 100}%`;
  dot.style.top = `${Math.random() * 100}%`;
  dot.style.animationDuration = `${Math.random() * 8 + 6}s`;
  dot.style.animationDelay = `${Math.random() * 4}s`;
  dot.style.background = Math.random() > 0.5 ? "#00d9ff" : "#ff38b9";
  particlesContainer.appendChild(dot);
}

let audioCtx;
let isPlaying = false;
let oscillators = [];

function playNote(freq, start, duration, gainNode) {
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(freq, start);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(env).connect(gainNode);
  osc.start(start);
  osc.stop(start + duration + 0.02);
  oscillators.push(osc);
}

function startMusic() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  const master = audioCtx.createGain();
  master.gain.value = 0.35;
  master.connect(audioCtx.destination);

  const now = audioCtx.currentTime + 0.05;
  const melody = [523, 659, 784, 659, 880, 784, 659, 523];
  let step = 0;

  const loop = setInterval(() => {
    if (!isPlaying) {
      clearInterval(loop);
      return;
    }
    const t = audioCtx.currentTime + 0.02;
    playNote(melody[step % melody.length], t, 0.28, master);
    playNote(melody[(step + 2) % melody.length] / 2, t, 0.32, master);
    step += 1;
  }, 330);

  playNote(392, now, 0.35, master);
}

function stopMusic() {
  oscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch (e) {
      // already stopped
    }
  });
  oscillators = [];
}

musicBtn.addEventListener("click", async () => {
  if (!isPlaying) {
    isPlaying = true;
    if (audioCtx?.state === "suspended") {
      await audioCtx.resume();
    }
    startMusic();
    musicBtn.textContent = "Pause Music";
    musicBtn.setAttribute("aria-pressed", "true");
  } else {
    isPlaying = false;
    stopMusic();
    musicBtn.textContent = "Play Music";
    musicBtn.setAttribute("aria-pressed", "false");
  }
});
