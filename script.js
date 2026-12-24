const CORRECT_PASSWORD = '1365';
const pwInput = document.getElementById('pw-input');
const unlockBtn = document.getElementById('unlock-btn');
const envelopeBtn = document.getElementById('envelope-btn');
const errorMsg = document.getElementById('error-msg');
const pwBox = document.getElementById('pw-box');
const envelopeScreen = document.getElementById('envelope-screen');
const mainContent = document.getElementById('main-content');
const bgMusic = document.getElementById('bg-music');
const audioBtn = document.getElementById('audio-btn');
const playMediaBtn = document.getElementById('play-media-btn');
const readAgainBtn = document.getElementById('read-again-btn');

// السكرول التلقائي واستئناف الحركة بعد ثانية من توقف المستخدم
let isUserScrolling = false;
let resumeTimer = null;
let currentAbort = 0;

function handleUserInteraction() {
  if (!mainContent.classList.contains('visible')) return;
  isUserScrolling = true;
  currentAbort++;
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => {
    isUserScrolling = false;
    resumeAutoTourFromCurrentPosition();
  }, 1000);
}

window.addEventListener('wheel', handleUserInteraction, { passive: true });
window.addEventListener('touchstart', handleUserInteraction, { passive: true });
window.addEventListener('touchmove', handleUserInteraction, { passive: true });

function smoothScrollTo(element, duration = 1400, abortId) {
  return new Promise((resolve) => {
    if (isUserScrolling || abortId !== currentAbort || !element) return resolve();
    const targetY = element.getBoundingClientRect().top + window.pageYOffset - 40;
    const startY = window.pageYOffset;
    const distance = targetY - startY;
    let startTime = null;

    function animation(currentTime) {
      if (isUserScrolling || abortId !== currentAbort) return resolve();
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      window.scrollTo(0, startY + distance * ease);
      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      } else {
        resolve();
      }
    }
    requestAnimationFrame(animation);
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resumeAutoTourFromCurrentPosition() {
  const sections = document.querySelectorAll('#main-content .section');
  let startIndex = 0;
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top >= -150) {
      startIndex = i;
      break;
    }
  }
  if (startIndex < sections.length - 1) {
    runTourFrom(startIndex + 1);
  }
}

async function runTourFrom(startIndex, initialDelay = 0) {
  const abortId = ++currentAbort;
  if (initialDelay > 0) {
    await wait(initialDelay);
    if (abortId !== currentAbort || isUserScrolling) return;
  }
  const sections = document.querySelectorAll('#main-content .section');
  for (let i = startIndex; i < sections.length; i++) {
    if (abortId !== currentAbort || isUserScrolling) return;
    await smoothScrollTo(sections[i], 1400, abortId);
    if (abortId !== currentAbort || isUserScrolling) return;
    if (sections[i].id === 'letter-section') {
      await wait(6000);
    } else {
      await wait(1200);
    }
  }
}

// فتح الباسورد
function tryUnlock() {
  if (pwInput.value.trim() === CORRECT_PASSWORD) {
    envelopeScreen.style.display = 'none';
    mainContent.classList.add('visible');
    startTypewriter();
    bgMusic.play().then(() => audioBtn.classList.add('playing')).catch(() => {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
    runTourFrom(1, 2500);
  } else {
    errorMsg.textContent = 'الباسورد غلط، جربي تاني ❤️';
    pwBox.classList.remove('shake');
    void pwBox.offsetWidth;
    pwBox.classList.add('shake');
  }
}

unlockBtn.addEventListener('click', tryUnlock);
envelopeBtn.addEventListener('click', () => pwInput.focus());
pwInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') tryUnlock();
});

// تشغيل/إيقاف الصوت
function toggleAudio() {
  if (bgMusic.paused) {
    bgMusic.play().then(() => audioBtn.classList.add('playing')).catch(() => {});
  } else {
    bgMusic.pause();
    audioBtn.classList.remove('playing');
  }
}
audioBtn.addEventListener('click', toggleAudio);
playMediaBtn.addEventListener('click', toggleAudio);

// زرار العودة للأعلى
readAgainBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => runTourFrom(1, 2000), 800);
});

// الرسالة بالكتابة التلقائية
const messageText = `سنة جديدة بتبدأ وبجد عايز أقولك إني مبسوط إننا سوا وبوجودك دايماً، ونفضل نعيش مع بعض تفاصيل كتير حلوة ونعمل ذكريات أحلى من كل اللي فات. ❤️

وجودك في حياتي هو أجمل حاجة حصلتلي، وشكراً على كل الضحك والسعادة والأمان اللي بتديهوملي كل يوم.

بحبك أوي، ومش متخيل حياتي من غيرك، ويا رب كل السنين الجاية نبدأها دايماً وإحنا سوا. ❤️`;

let typed = false;
function startTypewriter() {
  if (typed) return;
  typed = true;
  const el = document.getElementById('typewriter-text');
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += messageText.charAt(i);
    i++;
    if (i >= messageText.length) clearInterval(timer);
  }, 30);
}

// عداد الوقت من 13/6/2025
const startDate = new Date('2025-06-13T00:00:00');
function updateCounter() {
  const now = new Date();
  let diff = Math.floor((now - startDate) / 1000);
  if (diff < 0) diff = 0;
  document.getElementById('days').textContent = Math.floor(diff / 86400);
  document.getElementById('hours').textContent = Math.floor((diff % 86400) / 3600);
  document.getElementById('minutes').textContent = Math.floor((diff % 3600) / 60);
  document.getElementById('seconds').textContent = diff % 60;
}
updateCounter();
setInterval(updateCounter, 1000);