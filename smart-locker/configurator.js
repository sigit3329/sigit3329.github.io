(() => {
  const layouts = {
    6: { columns: 2, rows: 3, width: 118, height: 182 },
    12: { columns: 3, rows: 4, width: 168, height: 232 },
    16: { columns: 4, rows: 4, width: 218, height: 232 },
    20: { columns: 4, rows: 5, width: 218, height: 272 },
    24: { columns: 4, rows: 6, width: 218, height: 306 },
  };
  const picker = document.getElementById('layout');
  const viewport = document.getElementById('viewport');
  const scene = document.getElementById('scene');
  const dimensions = document.getElementById('dimensions');
  const doorCount = document.getElementById('door-count');
  const cabinetCount = document.getElementById('cabinet-count');
  const controllerForm = document.getElementById('controller-form');
  const controllerPicker = document.getElementById('controller-slot');
  const controllerPosition = document.getElementById('controller-position');
  const initialView = { yaw: -25, tilt: -10 };
  let view = { ...initialView };
  let modelWidth = 0;
  let modelHeight = 0;
  let drag = null;
  let suppressClick = false;
  let frame = 0;
  let controllerSlot = 0;

  function drawView() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      scene.style.setProperty('--yaw', view.yaw + 'deg');
      scene.style.setProperty('--tilt', view.tilt + 'deg');
    });
  }

  function fit() {
    const scale = Math.min(1.3, (viewport.clientWidth - 22) / (modelWidth + 74), (viewport.clientHeight - 26) / (modelHeight + 48));
    scene.style.setProperty('--scale', Math.max(.15, scale));
  }

  function makeCabinet(layout, left, firstDoor) {
    const cabinet = document.createElement('div');
    cabinet.className = 'cabinet';
    cabinet.style.cssText = `--width:${layout.width}px;--height:${layout.height}px;--left:${left}px;--top:${modelHeight / 2 - layout.height}px;--columns:${layout.columns};--rows:${layout.rows}`;
    for (const side of ['back', 'side left', 'side right', 'cap top', 'cap bottom', 'front']) {
      const face = document.createElement('div');
      face.className = 'face ' + side;
      cabinet.append(face);
    }
    const front = cabinet.lastElementChild;
    const count = layout.columns * layout.rows;
    for (let index = 0; index < count; index++) {
      const compartment = document.createElement('div');
      compartment.className = 'compartment';
      const number = firstDoor + index;
      if (number === controllerSlot) {
        compartment.classList.add('controller-bay');
        compartment.setAttribute('role', 'img');
        compartment.setAttribute('aria-label', 'Tablet kontrol utama di slot ' + number);
        const tablet = document.createElement('span');
        tablet.className = 'cabinet-tablet';
        tablet.textContent = 'CTRL';
        compartment.append(tablet);
        front.append(compartment);
        continue;
      }
      const door = document.createElement('button');
      door.type = 'button';
      door.className = 'door';
      door.textContent = String(number).padStart(2, '0');
      door.setAttribute('aria-label', 'Pintu ' + number);
      door.setAttribute('aria-pressed', 'false');
      compartment.append(door);
      front.append(compartment);
    }
    return cabinet;
  }

  function rebuild() {
    const selected = picker.value === 'pair' ? [layouts[12], layouts[20]] : [layouts[picker.value]];
    const totalSlots = selected.reduce((total, layout) => total + layout.columns * layout.rows, 0);
    if (controllerSlot > totalSlots) controllerSlot = 0;
    const positions = Array.from({ length: totalSlots }, (_, index) => new Option('Slot ' + (index + 1), index + 1));
    controllerPicker.replaceChildren(new Option('Tanpa tablet', 0), ...positions);
    controllerPicker.value = String(controllerSlot);
    const gap = 14;
    modelWidth = selected.reduce((width, layout) => width + layout.width, 0) + gap * (selected.length - 1);
    modelHeight = Math.max(...selected.map(layout => layout.height));
    let left = -modelWidth / 2;
    let nextDoor = 1;
    const cabinets = selected.map(layout => {
      const cabinet = makeCabinet(layout, left, nextDoor);
      left += layout.width + gap;
      nextDoor += layout.columns * layout.rows;
      return cabinet;
    });
    scene.replaceChildren(...cabinets);
    dimensions.textContent = selected.map(layout => `${layout.columns} kolom × ${layout.rows} baris`).join(' + ');
    doorCount.textContent = totalSlots - Number(controllerSlot > 0);
    cabinetCount.textContent = selected.length + ' unit';
    const cabinetNumber = controllerSlot > selected[0].columns * selected[0].rows ? 2 : 1;
    controllerPosition.textContent = controllerSlot ? `Slot ${controllerSlot} · Kabinet ${cabinetNumber}` : 'Tanpa tablet';
    fit();
  }

  function rotate(yaw, tilt) {
    view.yaw = (view.yaw + yaw) % 360;
    view.tilt = Math.max(-55, Math.min(55, view.tilt + tilt));
    drawView();
  }

  const controls = {
    left: () => rotate(-20, 0),
    right: () => rotate(20, 0),
    up: () => rotate(0, -10),
    down: () => rotate(0, 10),
    front: () => { view = { yaw: 0, tilt: 0 }; drawView(); },
    reset: () => { view = { ...initialView }; drawView(); },
  };

  document.querySelector('.model-controls').addEventListener('click', event => {
    const control = event.target.closest('[data-view]');
    if (control) controls[control.dataset.view]();
  });

  viewport.addEventListener('keydown', event => {
    const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    if (!arrows[event.key]) return;
    event.preventDefault();
    controls[arrows[event.key]]();
  });

  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  });

  viewport.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      suppressClick = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('dragging');
    }
    rotate(dx * .65, -dy * .45);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });

  function stopDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    viewport.classList.remove('dragging');
  }

  window.addEventListener('pointerup', stopDrag);
  viewport.addEventListener('pointercancel', stopDrag);
  viewport.addEventListener('lostpointercapture', stopDrag);
  scene.addEventListener('click', event => {
    const door = event.target.closest('.door');
    if (!door || (suppressClick && event.detail > 0)) return;
    door.setAttribute('aria-pressed', String(door.getAttribute('aria-pressed') !== 'true'));
  });
  picker.addEventListener('change', rebuild);
  controllerForm.addEventListener('submit', event => {
    event.preventDefault();
    controllerSlot = Number(controllerPicker.value);
    rebuild();
  });
  new ResizeObserver(fit).observe(viewport);
  rebuild();
})();
