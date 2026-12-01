
/* ====== CONFIGURA AQUÍ ====== */
const CONFIG = {
  fecha: new Date('2027-01-01T16:00:00'),
  fechaTexto: '01 de enero de 2027',
  whatsapp: '573000000000',
};
/* ============================= */

const $ = (s) => document.querySelector(s);



/* ===== INTRO: APERTURA DEL SOBRE ===== */

const intro = $('#intro');
const video = $('#introVideo');
const names = $('#introNames');
const tapStart = $('#tapStart');
const cardTransition = $('#cardTransition');

let opened = false;
let namesShown = false;
let transitionStarted = false;

function openCard() {
  if (opened) return;

  opened = true;
  intro.classList.add('done');

  video.pause();

  setTimeout(() => {
    intro.remove();
    onScroll();
  }, 1400);
}

// El video comienza al tocar la pantalla
tapStart.addEventListener('click', async () => {
  if (opened || !video.paused) return;

  try {
    await video.play();
    tapStart.classList.add('hidden');
  } catch (error) {
    console.log('No se pudo reproducir el video:', error);
  }
});

// Control de las animaciones según el tiempo del video
video.addEventListener('timeupdate', () => {

  // Segundo 5: entran los nombres
  if (video.currentTime >= 5 && !namesShown) {
    namesShown = true;
    names.classList.add('visible');
  }

  // Segundo 8.2: comienza el acercamiento a la tarjeta
  if (video.currentTime >= 8.2 && !transitionStarted) {
    transitionStarted = true;

    intro.classList.add('transitioning');
    cardTransition.classList.add('visible');
  }

});

// Al terminar el video, pasamos al contenido
video.addEventListener('ended', openCard);

// Si el video no carga, mostramos el contenido
video.addEventListener('error', openCard);



/* ===== TEXTOS DINÁMICOS ===== */

$('#dateText').textContent = CONFIG.fechaTexto;

const guest = new URLSearchParams(location.search).get('invitado');

if (guest) {
  $('#guest').textContent = 'Invitación para ' + guest;
}

$('#rsvp').href =
  'https://wa.me/' + CONFIG.whatsapp + '?text=' +
  encodeURIComponent(
    'Hola! Confirmo mi asistencia a la boda de Diego y Karla' +
    (guest ? ' — ' + guest : '')
  );


/* ===== APARICIÓN AL HACER SCROLL ===== */

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.25 });

document.querySelectorAll('.reveal').forEach(el => {
  io.observe(el);
});


/* ===== CUENTA REGRESIVA ===== */

function tick() {
  let t = Math.max(0, CONFIG.fecha - Date.now()) / 1000;

  const v = {
    d: Math.floor(t / 86400),
    h: Math.floor(t % 86400 / 3600),
    m: Math.floor(t % 3600 / 60),
    s: Math.floor(t % 60)
  };

  for (const k in v) {
    $('#' + k).textContent = v[k];
  }
}

tick();
setInterval(tick, 1000);


/* ===== RAMITAS QUE CRECEN CON EL SCROLL ===== */

const path = $('#branchPath');
const leaves = $('#leaves');
const len = path.getTotalLength();

path.style.strokeDasharray = len;
path.style.strokeDashoffset = len;

const NS = 'http://www.w3.org/2000/svg';
const leafList = [];

for (let i = 1; i <= 14; i++) {
  const at = i / 15;
  const p = path.getPointAtLength(len * at);
  const side = i % 2 ? 1 : -1;

  const e = document.createElementNS(NS, 'ellipse');

  e.setAttribute('cx', p.x + side * 9);
  e.setAttribute('cy', p.y);
  e.setAttribute('rx', 8);
  e.setAttribute('ry', 3);

  e.setAttribute(
    'transform',
    `rotate(${side * -35} ${p.x + side * 9} ${p.y})`
  );

  leaves.appendChild(e);
  leafList.push({ e, at });
}

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const prog = max > 0 ? Math.min(1, scrollY / max) : 0;

  path.style.strokeDashoffset = len * (1 - prog);

  leafList.forEach(l => {
    l.e.classList.toggle('on', prog >= l.at);
  });
}

addEventListener('scroll', onScroll, { passive: true });
