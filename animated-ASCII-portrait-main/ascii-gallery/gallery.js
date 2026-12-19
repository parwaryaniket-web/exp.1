(() => {
  "use strict";

  const CHARSETS = {
    classic: " .,:-=+*#@",
    soft: " .-~+=oO0",
    minimal: " .:+*",
    binary: " 01",
  };
  const scenes = [
    {
      id: "orbit",
      title: "Orbital Bloom",
      description: "A tiny sun gathers its own rings while a bright world drifts by.",
      draw: drawOrbit,
    },
    {
      id: "rain",
      title: "After Hours",
      description: "A quiet signal runs down the glass of a sleeping city.",
      draw: drawRain,
    },
    {
      id: "aurora",
      title: "Northbound",
      description: "Ribbons of light wander above a jagged line of distant hills.",
      draw: drawAurora,
    },
    {
      id: "bloom",
      title: "Night Garden",
      description: "A paper flower turns slowly, opening and closing in the dark.",
      draw: drawBloom,
    },
  ];

  const stage = document.getElementById("art-stage");
  const output = document.getElementById("art-output");
  const sceneLabel = document.getElementById("scene-label");
  const sceneKicker = document.getElementById("scene-kicker");
  const sceneTitle = document.getElementById("scene-title");
  const sceneDescription = document.getElementById("scene-description");
  const sceneList = document.getElementById("scene-list");
  const charsetSelect = document.getElementById("charset-select");
  const speedRange = document.getElementById("speed-range");
  const speedValue = document.getElementById("speed-value");
  const pauseButton = document.getElementById("pause-button");
  const shuffleButton = document.getElementById("shuffle-button");
  const copyButton = document.getElementById("copy-button");
  const status = document.getElementById("studio-status");

  let selected = scenes[0];
  let columns = 0;
  let rows = 0;
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let elapsed = 0;
  let previousFrame = 0;
  let previousTime = 0;
  let currentText = "";

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const fract = (value) => value - Math.floor(value);
  const noise = (x, y = 0) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);

  function makeField(width, height) {
    return Array.from({ length: height }, () => Array(width).fill(0));
  }

  function ink(field, x, y, amount) {
    const column = Math.round(x);
    const row = Math.round(y);
    if (row >= 0 && row < field.length && column >= 0 && column < field[0].length) {
      field[row][column] = Math.max(field[row][column], clamp(amount, 0, 1));
    }
  }

  function stars(field, time, threshold = 0.992) {
    for (let y = 0; y < field.length; y++) {
      for (let x = 0; x < field[0].length; x++) {
        const seed = noise(x + 17, y + 31);
        if (seed > threshold) ink(field, x, y, 0.25 + 0.7 * Math.abs(Math.sin(time * 1.4 + seed * 9)));
      }
    }
  }

  function drawOrbit(time, width, height) {
    const field = makeField(width, height);
    const cx = width * 0.5;
    const cy = height * 0.52;
    const rx = width * 0.33;
    const ry = height * 0.37;
    stars(field, time);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const orbit = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (Math.abs(orbit - 1) < 0.025) {
          ink(field, x, y, 0.45 + 0.45 * Math.abs(Math.sin(time * 0.7 + x * 0.12)));
        }
        const sun = Math.hypot((x - cx) * 0.75, y - cy);
        if (sun < 2.8) ink(field, x, y, 1 - sun / 4);
      }
    }

    const angle = time * 0.65;
    const planetX = cx + Math.cos(angle) * rx;
    const planetY = cy + Math.sin(angle) * ry;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const distance = Math.hypot(dx * 0.7, dy);
        if (distance <= 1.5) ink(field, planetX + dx, planetY + dy, 0.55 + (1.5 - distance) * 0.3);
      }
    }
    return field;
  }

  function drawRain(time, width, height) {
    const field = makeField(width, height);
    for (let x = 0; x < width; x++) {
      const seed = noise(x, 8);
      if (seed < 0.24) continue;
      const speed = 0.25 + seed * 0.65;
      const head = (time * speed * height * 0.7 + seed * height * 2) % (height + 8);
      const length = 3 + Math.floor(seed * 8);
      for (let tail = 0; tail < length; tail++) {
        const y = head - tail;
        const fade = 1 - tail / length;
        ink(field, x, y, fade * (tail === 0 ? 1 : 0.62));
      }
    }
    for (let x = 2; x < width; x += 11) {
      const buildingHeight = 2 + Math.floor(noise(x, 19) * height * 0.26);
      for (let y = height - buildingHeight; y < height; y++) {
        if (y === height - buildingHeight || x % 4 === 2) ink(field, x, y, 0.2);
      }
    }
    return field;
  }

  function drawAurora(time, width, height) {
    const field = makeField(width, height);
    stars(field, time, 0.989);
    const baseline = height * 0.76;

    for (let x = 0; x < width; x++) {
      const ridge = baseline + Math.sin(x * 0.13) * height * 0.05 + Math.sin(x * 0.037 + 2) * height * 0.09;
      for (let y = Math.floor(ridge); y < height; y++) {
        const edge = y - ridge;
        ink(field, x, y, edge < 1 ? 0.6 : edge < 3 ? 0.25 : 0.08);
      }

      for (let ribbon = 0; ribbon < 3; ribbon++) {
        const wave = height * (0.25 + ribbon * 0.115)
          + Math.sin(x * (0.07 + ribbon * 0.018) + time * (0.55 + ribbon * 0.12) + ribbon) * height * 0.085
          + Math.sin(x * 0.025 - time * 0.3) * height * 0.045;
        const thickness = 1.2 + Math.sin(x * 0.16 + time + ribbon) * 0.7;
        for (let offset = -2; offset <= 2; offset++) {
          const strength = 1 - Math.abs(offset) / (thickness + 1.5);
          ink(field, x, wave + offset, strength * (0.55 + 0.35 * Math.sin(x * 0.09 - time + ribbon)));
        }
      }
    }
    return field;
  }

  function drawBloom(time, width, height) {
    const field = makeField(width, height);
    const cx = width * 0.5;
    const cy = height * 0.49;
    const petals = 7;
    const scale = Math.min(width * 0.42, height * 0.9);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dx = (x - cx) * 0.62;
        const dy = y - cy;
        const distance = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx) - time * 0.18;
        const petalEdge = scale * (0.18 + 0.23 * (0.5 + 0.5 * Math.cos(petals * angle)));
        const edge = Math.abs(distance - petalEdge);
        if (edge < 0.8) ink(field, x, y, 0.75 + 0.25 * Math.sin(angle * petals + time));
        if (distance < scale * 0.075) ink(field, x, y, 1 - distance / (scale * 0.1));
      }
    }

    for (let i = 0; i < 5; i++) {
      const angle = time * 0.28 + i * (Math.PI * 2 / 5);
      const radius = scale * (0.58 + 0.04 * Math.sin(time + i));
      ink(field, cx + Math.cos(angle) * radius / 0.62, cy + Math.sin(angle) * radius, 0.8);
    }
    return field;
  }

  function fieldToText(field) {
    const ramp = CHARSETS[charsetSelect.value] || CHARSETS.classic;
    return field.map((line) => line.map((value) => (
      value <= 0.01 ? " " : ramp[Math.min(ramp.length - 1, Math.round(value * (ramp.length - 1)))]
    )).join("")).join("\n");
  }

  function render(time) {
    if (!columns || !rows) return;
    currentText = fieldToText(selected.draw(time, columns, rows));
    output.textContent = currentText;
  }

  function measureStage() {
    const width = Math.floor(stage.clientWidth / 6.4);
    const height = Math.floor(stage.clientHeight / 10.5);
    const nextColumns = clamp(width, 34, 96);
    const nextRows = clamp(height - 2, 14, 30);
    if (nextColumns !== columns || nextRows !== rows) {
      columns = nextColumns;
      rows = nextRows;
      render(elapsed);
    }
  }

  function selectScene(scene) {
    selected = scene;
    sceneLabel.textContent = scene.title.toUpperCase();
    sceneKicker.textContent = `GENERATIVE SCENE ${String(scenes.indexOf(scene) + 1).padStart(2, "0")}`;
    sceneTitle.textContent = scene.title;
    sceneDescription.textContent = scene.description;
    for (const button of sceneList.querySelectorAll(".scene-card")) {
      button.setAttribute("aria-pressed", String(button.dataset.scene === scene.id));
    }
    render(elapsed);
  }

  function setPaused(nextPaused) {
    paused = nextPaused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    status.textContent = paused ? "Scene paused." : "A new frame appears as the scene moves.";
    if (!paused) render(elapsed);
  }

  function animate(now) {
    requestAnimationFrame(animate);
    if (paused || document.hidden || now - previousFrame < 1000 / Number(speedRange.value)) return;
    const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.08) : 0;
    elapsed += delta;
    previousTime = now;
    previousFrame = now;
    render(elapsed);
  }

  for (const scene of scenes) {
    const button = document.createElement("button");
    button.className = "scene-card";
    button.type = "button";
    button.dataset.scene = scene.id;
    button.setAttribute("aria-pressed", "false");

    const title = document.createElement("span");
    title.className = "scene-card-title";
    title.textContent = scene.title;
    const description = document.createElement("span");
    description.className = "scene-card-description";
    description.textContent = scene.description;
    button.append(title, description);
    button.addEventListener("click", () => selectScene(scene));
    sceneList.append(button);
  }

  charsetSelect.addEventListener("change", () => render(elapsed));
  speedRange.addEventListener("input", () => {
    speedValue.textContent = `${speedRange.value} fps`;
  });
  pauseButton.addEventListener("click", () => setPaused(!paused));
  shuffleButton.addEventListener("click", () => {
    const choices = scenes.filter((scene) => scene !== selected);
    selectScene(choices[Math.floor(Math.random() * choices.length)]);
  });
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentText);
      status.textContent = "Current frame copied.";
    } catch (error) {
      status.textContent = "Clipboard access failed. Select and copy the artwork manually.";
      console.error("Could not copy ASCII frame", error);
    }
  });

  new ResizeObserver(measureStage).observe(stage);
  selectScene(selected);
  setPaused(paused);
  measureStage();
  requestAnimationFrame(animate);
})();
