(() => {
  const canvas = document.getElementById('portfolio-pattern');
  const context = canvas?.getContext('2d');
  if (!context) return;

  // Connected devices, code, PCB, print head, wireframe, and reference book.
  const motifs = [
    ['M14 8h36v42H14z M22 44h20 M26 32q6-6 12 0 M21 26q11-10 22 0 M17 20q15-14 30 0', 201],
    ['M5 10h54v38H5z M5 19h54 M10 14h3m4 0h3 M24 27l-7 5 7 5m16-10 7 5-7 5m-6-13-5 16', 219],
    ['M9 11h46v42H9z M24 25h16v14H24z M17 11v16h7m22 26V36h-6m-31 9h19v-6m27-20H36v6m-4-14v14m0 14v14', 173],
    ['M9 56V8h46v48M7 56h50M14 47h36M14 17h36M27 17v9h10v-9M29 26l3 6 3-6m-12 17h18l-4-5H27z', 233],
    ['M32 7l22 12v25L32 57 10 44V19z M10 19l22 13 22-13M32 32v25M21 13l22 13v25M10 32l22 13 22-13', 256],
    ['M32 16Q19 8 6 13v35q13-5 26 3 13-8 26-3V13q-13-5-26 3v35M12 22q8-2 14 2m-14 6q8-2 14 2m12-8q7-4 14-2m-14 10q7-4 14-2', 206],
    ['M10 26h44v22H10z M16 34h11m-11 6h16m12-6h4m-4 6h4M28 26V13h8v13M19 13q13-13 26 0', 184],
  ].map(([path, hue]) => ({ shape: new Path2D(path), hue }));
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  let pointer = null;
  let frame = 0;
  let width = 0;
  let height = 0;
  let scale = 1;

  function draw() {
    frame = 0;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    const dark = root.dataset.theme === 'dark';
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const narrow = width < 640;
    const spacing = narrow ? 112 : 168;
    const visibility = narrow ? (dark ? .30 : .25) : (dark ? .24 : .18);
    for (let row = 0; row * spacing < height + spacing; row++) {
      for (let column = 0; column * spacing < width + spacing; column++) {
        const x = column * spacing + (row % 2 ? 17 : 51);
        const y = row * spacing + 45 + (column % 2 ? 16 : 0);
        const motif = motifs[(row * 3 + column) % motifs.length];
        const distance = pointer ? Math.hypot(x - pointer.x, y - pointer.y) : Infinity;
        const focus = Math.max(0, 1 - distance / (spacing * .9));
        context.lineWidth = narrow ? 1.2 : 1.05;
        context.strokeStyle = `hsla(${motif.hue},78%,${dark ? 72 : 34}%,${visibility + focus * .38})`;
        context.beginPath();
        context.moveTo(x - 65, y - 45);
        context.lineTo(x - 40, y - 45);
        context.lineTo(x - 37, y - 37);
        context.moveTo(x + 37, y + 31);
        context.lineTo(x + 52, y + 42);
        context.lineTo(x + 71, y + 42);
        context.stroke();
        if (focus > .12) {
          context.beginPath();
          context.moveTo(x - 63, y - 45);
          context.arc(x - 65, y - 45, 2, 0, Math.PI * 2);
          context.moveTo(x + 73, y + 42);
          context.arc(x + 71, y + 42, 2, 0, Math.PI * 2);
          context.stroke();
        }
        context.save();
        context.translate(x - 30, y - 30);
        context.scale(1 + focus * .12, 1 + focus * .12);
        context.lineWidth = narrow ? 1.65 : 1.5;
        context.stroke(motif.shape);
        context.restore();
      }
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    schedule();
  }

  function clearPointer() {
    pointer = null;
    schedule();
  }

  window.addEventListener('pointermove', event => {
    if (!hover.matches || reduced.matches || event.pointerType !== 'mouse') return;
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  root.addEventListener('pointerleave', clearPointer);
  window.addEventListener('blur', clearPointer);
  reduced.addEventListener('change', clearPointer);
  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', resize, { passive: true });
  resize();
})();
