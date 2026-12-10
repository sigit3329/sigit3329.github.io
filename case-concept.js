for (const visual of document.querySelectorAll('.case-visuals')) {
  const stage = visual.querySelector('.concept-stage');
  const trigger = visual.querySelector('.concept-trigger');
  const toggle = visual.querySelector('.concept-toggle');
  const status = visual.querySelector('.concept-status');
  const steps = Array.from(visual.querySelectorAll('.case-flow li[data-detail]'));
  if (!stage || !trigger || !toggle || !status || !steps.length) continue;

  let step = -1;
  let playing = false;
  let timer;
  const interval = 3400;

  function updateControls() {
    const finished = step === steps.length - 1;
    const label = playing ? 'Jeda alur'
      : step < 0 ? 'Putar alur'
      : finished ? 'Putar ulang alur'
      : 'Lanjutkan alur';
    toggle.textContent = label;
    trigger.setAttribute('aria-label', label);
  }

  function showStep(index) {
    step = index;
    stage.dataset.step = String(index);
    for (const item of steps) item.removeAttribute('aria-current');
    const item = steps[index];
    item.setAttribute('aria-current', 'step');
    status.textContent = `${index + 1}/${steps.length} · ${item.textContent}. ${item.dataset.detail}`;
  }

  function advance() {
    showStep(step + 1);
    if (step === steps.length - 1) {
      playing = false;
      updateControls();
      return;
    }
    timer = window.setTimeout(advance, interval);
  }

  function togglePlayback() {
    if (playing) {
      window.clearTimeout(timer);
      playing = false;
    } else {
      playing = true;
      if (step < 0 || step === steps.length - 1) {
        step = -1;
        advance();
      } else {
        timer = window.setTimeout(advance, interval);
      }
    }
    updateControls();
  }

  trigger.addEventListener('click', togglePlayback);
  toggle.addEventListener('click', togglePlayback);
  status.textContent = 'Ketuk gambar atau pilih Putar alur untuk melihat cara kerjanya.';
  trigger.hidden = false;
  toggle.hidden = false;
  status.hidden = false;
  updateControls();
}
