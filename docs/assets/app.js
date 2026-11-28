const functions = {
  cubic: { value: x => x ** 3 - 3 * x, slope: x => 3 * x ** 2 - 3, range: [-3.7, 3.7] },
  square: { value: x => x ** 2, slope: x => 2 * x, range: [-1.3, 6.3] },
  quartic: { value: x => x ** 4 - 2 * x ** 2, slope: x => 4 * x ** 3 - 4 * x, range: [-2, 5.5] },
};

const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 });
const format = value => number.format(Math.abs(value) < 0.00005 ? 0 : value).replace('-', '−');
const sign = value => Math.abs(value) < 1e-10 ? 0 : Math.sign(value);
const byId = id => document.getElementById(id);

function drawGraph(canvas, fn, a, { secant, label } = {}) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelsWide = Math.round(width * ratio);
  const pixelsHigh = Math.round(height * ratio);
  if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
    canvas.width = pixelsWide;
    canvas.height = pixelsHigh;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const padX = 24;
  const padTop = label ? 35 : 15;
  const bottom = height - 21;
  const [baseMin, baseMax] = fn.range;
  const y = fn.value(a);
  const yMin = Math.min(baseMin, Math.floor(y) - 1);
  const yMax = Math.max(baseMax, Math.ceil(y) + 1);
  const gridStep = yMax - yMin > 10 ? 2 : 1;
  const min = -2.55;
  const max = 2.55;
  const px = x => padX + (x - min) * (width - 2 * padX) / (max - min);
  const py = y => padTop + (yMax - y) * (bottom - padTop) / (yMax - yMin);

  function line(x1, y1, x2, y2, color, size = 1) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.stroke();
  }

  ctx.font = '11px Segoe UI, sans-serif';
  ctx.fillStyle = '#b8c6dc';
  for (let x = -2; x <= 2; x++) {
    line(px(x), padTop, px(x), bottom, x === 0 ? '#8092b0' : '#314564');
    if (x) ctx.fillText(format(x), px(x) - 4, bottom + 14);
  }
  for (let tick = Math.ceil(yMin / gridStep) * gridStep; tick <= yMax; tick += gridStep) {
    line(padX, py(tick), width - padX, py(tick), tick === 0 ? '#8092b0' : '#314564');
    ctx.fillText(format(tick), 3, py(tick) + 4);
  }
  if (label) {
    ctx.fillStyle = '#e8ddff';
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.fillText(label, padX, 23);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(padX - 1, padTop - 1, width - 2 * padX + 2, bottom - padTop + 2);
  ctx.clip();
  ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const x = min + (max - min) * i / 180;
    if (i === 0) ctx.moveTo(px(x), py(fn.value(x)));
    else ctx.lineTo(px(x), py(fn.value(x)));
  }
  ctx.strokeStyle = '#a2f0d1';
  ctx.lineWidth = 3;
  ctx.stroke();

  const slope = secant === undefined ? fn.slope(a) : (fn.value(a + secant) - y) / secant;
  ctx.setLineDash([6, 4]);
  line(px(min), py(y + slope * (min - a)), px(max), py(y + slope * (max - a)), '#c7a7ff', 2.4);
  ctx.setLineDash([]);

  for (const x of secant === undefined ? [a] : [a, a + secant]) {
    ctx.beginPath();
    ctx.arc(px(x), py(fn.value(x)), 5.5, 0, 2 * Math.PI);
    ctx.fillStyle = '#f4eaff';
    ctx.fill();
    ctx.strokeStyle = '#5638ad';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

const hero = byId('hero-graph');
const graph = byId('lab-graph');
const picker = byId('function');
const point = byId('point');

function renderLab() {
  const fn = functions[picker.value];
  const a = Number(point.value);
  const y = fn.value(a);
  const slope = fn.slope(a);
  const offset = a < 0 ? `x + ${format(-a)}` : `x − ${format(a)}`;
  byId('point-value').textContent = format(a);
  byId('height-value').textContent = format(y);
  byId('slope-value').textContent = format(slope);
  byId('equation').textContent = `y = ${format(y)}${sign(slope) === 0 ? '' : ` ${slope < 0 ? '−' : '+'} ${format(Math.abs(slope))}(${offset})`}`;
  const orientation = ['descend de gauche à droite', 'est horizontale', 'monte de gauche à droite'][sign(slope) + 1];
  byId('lab-status').textContent = `La tangente ${orientation}.`;
  graph.setAttribute('aria-label', `${picker.selectedOptions[0].textContent}. Au point d’abscisse ${format(a)}, la pente est ${format(slope)}.`);
  drawGraph(graph, fn, a);
}

point.addEventListener('input', renderLab);
picker.addEventListener('change', renderLab);

const clips = {
  tangente: {
    title: 'de la tangente',
    draw(canvas, time) {
      const h = 1.25 * (1 - time) ** 2;
      drawGraph(canvas, functions.square, 1, h < 0.015
        ? { label: 'Tangente · pente = 2' }
        : { secant: h, label: `Sécante · h = ${format(h)} · pente = ${format(2 + h)}` });
    },
  },
  variations: {
    title: 'des variations',
    draw(canvas, time) {
      const a = -2.2 + 4.4 * time;
      const slope = functions.cubic.slope(a);
      drawGraph(canvas, functions.cubic, a, { label: `x = ${format(a)} · f′(x) = ${format(slope)}` });
    },
  },
};

function attachDemo(screen) {
  const { draw, title } = clips[screen.dataset.clip];
  const canvas = screen.querySelector('canvas');
  const play = screen.querySelector('button');
  const duration = 6300;
  let elapsed = 0;
  let lastTime = null;
  let frame = null;

  function setButton(playing) {
    play.textContent = playing ? 'Ⅱ' : '▶';
    const verb = playing ? 'Mettre en pause' : elapsed === duration ? 'Relancer' : elapsed > 0 ? 'Reprendre' : 'Lancer';
    play.setAttribute('aria-label', `${verb} la démonstration ${title}`);
  }

  function update(time) {
    if (lastTime !== null) elapsed = Math.min(duration, elapsed + time - lastTime);
    lastTime = time;
    draw(canvas, elapsed / duration);
    if (elapsed < duration) frame = requestAnimationFrame(update);
    else {
      frame = null;
      setButton(false);
    }
  }

  play.addEventListener('click', () => {
    if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      setButton(false);
      return;
    }
    if (elapsed === duration) elapsed = 0;
    lastTime = null;
    frame = requestAnimationFrame(update);
    setButton(true);
  });
  new ResizeObserver(() => draw(canvas, elapsed / duration)).observe(canvas);
}

// Pour ajouter les exports Flow, renseigner ces chemins après avoir ajouté les MP4.
const flowVideos = {
  tangente: '', // videos/tangente.mp4
  variations: '', // videos/variations.mp4
};

for (const screen of document.querySelectorAll('[data-clip]')) {
  const source = flowVideos[screen.dataset.clip];
  if (source) {
    const video = document.createElement('video');
    video.controls = true;
    video.preload = 'metadata';
    video.src = source;
    video.setAttribute('aria-label', screen.nextElementSibling.querySelector('h3').textContent);
    screen.prepend(video);
    for (const el of screen.querySelectorAll('canvas, button')) el.hidden = true;
    video.addEventListener('error', () => {
      video.remove();
      for (const el of screen.querySelectorAll('canvas, button')) el.hidden = false;
      attachDemo(screen);
    }, { once: true });
  } else attachDemo(screen);
}

new ResizeObserver(() => drawGraph(hero, functions.cubic, 1.5)).observe(hero);
new ResizeObserver(renderLab).observe(graph);
renderLab();

const questions = [
  { title: 'Quelle est la dérivée de f(x) = x³ − 3x ?', choices: ['3x² − 3', 'x² − 3', '3x²'], correct: 0, why: 'La dérivée de x³ est 3x² et celle de −3x est −3.' },
  { title: 'Si f′(a) = 0, que sait-on de la tangente ?', choices: ['Elle est verticale.', 'Elle est horizontale.', 'Elle passe par l’origine.'], correct: 1, why: 'Sa pente vaut zéro, donc son équation est y = f(a).' },
  { title: 'Sur ]−1, 1[, quel est le signe de 3(x − 1)(x + 1) ?', choices: ['Positif', 'Nul', 'Négatif'], correct: 2, why: 'x − 1 est négatif et x + 1 est positif. Leur produit est donc négatif.' },
  { title: 'Pour f(x) = x², quelle est la tangente en x = 1 ?', choices: ['y = 2x + 1', 'y = 2x − 1', 'y = x'], correct: 1, why: 'f(1) = 1 et f′(1) = 2 donnent y = 1 + 2(x − 1) = 2x − 1.' },
  { title: 'Une dérivée nulle en un point garantit-elle un extremum local ?', choices: ['Oui, toujours.', 'Non, par exemple pour x³ en 0.', 'Oui, si le point est à l’origine.'], correct: 1, why: 'La fonction x³ est strictement croissante autour de 0, même avec une tangente horizontale en 0.' },
];

const position = byId('question-position');
const progress = byId('quiz-progress');
const title = byId('question-title');
const answers = byId('answers');
const feedback = byId('quiz-feedback');
const next = byId('next');
let index = 0;
let score = 0;

function chooseAnswer(choice) {
  const question = questions[index];
  const correct = choice === question.correct;
  if (correct) score++;
  for (const [i, button] of Array.from(answers.children).entries()) {
    button.disabled = true;
    if (i === question.correct) button.classList.add('correct');
    else if (i === choice) button.classList.add('wrong');
  }
  feedback.textContent = `${correct ? 'Bonne réponse.' : `Réponse attendue · ${question.choices[question.correct]}.`} ${question.why}`;
  progress.value = index + 1;
  next.hidden = false;
  next.textContent = index + 1 === questions.length ? 'Voir mon résultat' : 'Question suivante';
  next.focus();
}

function renderQuiz() {
  answers.replaceChildren();
  feedback.textContent = '';
  next.hidden = true;
  progress.value = index;
  if (index === questions.length) {
    position.textContent = 'Quiz terminé';
    title.textContent = `${score} / ${questions.length} bonnes réponses`;
    feedback.textContent = score === questions.length ? 'Tu maîtrises les notions de ce chapitre.' : 'Reviens au cours puis refais le quiz pour vérifier tes progrès.';
    return;
  }
  const question = questions[index];
  position.textContent = `Question ${index + 1} sur ${questions.length}`;
  title.textContent = question.title;
  for (const [i, label] of question.choices.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => chooseAnswer(i));
    answers.append(button);
  }
}

next.addEventListener('click', () => { index++; renderQuiz(); title.focus(); });
byId('restart').addEventListener('click', () => { index = 0; score = 0; renderQuiz(); title.focus(); });
renderQuiz();
