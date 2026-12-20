(() => {
  "use strict";

  const dialog = document.getElementById("flower-downloads");
  const list = document.getElementById("flower-download-list");
  const player = document.getElementById("flower-player");
  const canvas = document.getElementById("flower-player-canvas");
  const context = canvas.getContext("2d");
  const title = document.getElementById("flower-player-title");
  const description = document.getElementById("flower-player-description");
  const backButton = document.getElementById("flower-player-back");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scenes = {
    opal_tulips: {
      title: "Opal Tulips",
      description: "Iridescent tulips sway as their petals open.",
      type: "tulips",
      colors: ["#f3a5cc", "#a9a7f5", "#9bd8e8"],
    },
    moonlit_sakura: {
      title: "Moonlit Sakura",
      description: "A moonlit cherry branch glows while petals drift by.",
      type: "sakura",
      colors: ["#ffd0df", "#f49bbd", "#ffe4ee"],
    },
    glowing_lilies: {
      title: "Glowing Lilies",
      description: "Pink lilies open in a soft, sparkling glow.",
      type: "lilies",
      colors: ["#ff94c5", "#e767a4", "#ffd2e6"],
    },
    tulip_bouquet: {
      title: "Tulip Bouquet",
      description: "A ribbon-tied bouquet of tulips blooms together.",
      type: "bouquet",
      colors: ["#f6a0ad", "#f6d58e", "#c5a6ed"],
    },
    love_heart: {
      title: "Love Heart",
      description: "A glowing heart pulses with words of love.",
      type: "heart",
      colors: ["#ff8cbe", "#e84986", "#ffc9df"],
    },
  };
  let frame = 0;
  let began = 0;
  let pixelRatio = 1;

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    if (player.dataset.scene) draw(player.dataset.scene, (performance.now() - began) / 1000);
  }

  function backdrop(width, height, time, accent) {
    const gradient = context.createRadialGradient(width * 0.52, height * 0.48, 8, width * 0.52, height * 0.48, height * 0.82);
    gradient.addColorStop(0, accent);
    gradient.addColorStop(1, "#080a12");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
    for (let i = 0; i < 38; i++) {
      const x = ((i * 127.1) % 997) / 997 * width;
      const y = ((i * 311.7) % 991) / 991 * height;
      const glow = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(time * 1.7 + i * 4.2));
      context.globalAlpha = glow;
      context.fillStyle = "#fff2fa";
      context.fillRect(x, y, 1.5, 1.5);
    }
    context.globalAlpha = 1;
  }

  function leaf(x, y, direction, size, time) {
    context.save();
    context.translate(x, y);
    context.rotate(direction + 0.035 * Math.sin(time * 1.2 + x));
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(size * 0.55, -size * 0.58, size, -size * 0.42);
    context.quadraticCurveTo(size * 0.78, size * 0.08, 0, 0);
    context.fillStyle = "#547f68";
    context.fill();
    context.strokeStyle = "rgba(201, 233, 190, 0.65)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(size * 0.5, -size * 0.14, size * 0.92, -size * 0.4);
    context.stroke();
    context.restore();
  }

  function tulip(x, floor, size, color, time, phase) {
    const sway = Math.sin(time * 1.15 + phase) * size * 0.025;
    const top = floor - size * 0.88;
    context.strokeStyle = "#78a476";
    context.lineWidth = Math.max(3, size * 0.045);
    context.beginPath();
    context.moveTo(x, floor);
    context.quadraticCurveTo(x + sway * 0.4, floor - size * 0.42, x + sway, top);
    context.stroke();
    leaf(x, floor - size * 0.24, -0.62, size * 0.56, time);
    leaf(x + sway * 0.45, floor - size * 0.42, Math.PI + 0.55, size * 0.48, time);

    const opening = 0.9 + 0.1 * (0.5 + 0.5 * Math.sin(time * 1.3 + phase));
    context.save();
    context.translate(x + sway, top);
    context.scale(opening, 1);
    context.shadowColor = color;
    context.shadowBlur = size * 0.16;
    context.beginPath();
    context.moveTo(-size * 0.37, size * 0.12);
    context.bezierCurveTo(-size * 0.58, -size * 0.35, -size * 0.46, -size * 0.93, -size * 0.2, -size * 0.88);
    context.quadraticCurveTo(-size * 0.04, -size * 0.82, 0, -size * 0.47);
    context.quadraticCurveTo(size * 0.07, -size * 0.89, size * 0.25, -size * 0.94);
    context.bezierCurveTo(size * 0.55, -size * 0.93, size * 0.56, -size * 0.34, size * 0.36, size * 0.12);
    context.quadraticCurveTo(0, size * 0.3, -size * 0.37, size * 0.12);
    context.closePath();
    const petal = context.createLinearGradient(-size * 0.4, -size * 0.8, size * 0.45, size * 0.15);
    petal.addColorStop(0, "#fff0f8");
    petal.addColorStop(0.35, color);
    petal.addColorStop(1, "#983d77");
    context.fillStyle = petal;
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(255, 242, 250, 0.75)";
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(-size * 0.12, size * 0.08);
    context.quadraticCurveTo(-size * 0.22, -size * 0.38, -size * 0.2, -size * 0.78);
    context.moveTo(size * 0.12, size * 0.08);
    context.quadraticCurveTo(size * 0.23, -size * 0.38, size * 0.25, -size * 0.82);
    context.stroke();
    context.restore();
  }

  function lily(x, y, size, color, time, phase) {
    const bloom = 0.94 + 0.06 * Math.sin(time * 1.4 + phase);
    context.save();
    context.translate(x + Math.sin(time + phase) * 2, y);
    context.scale(bloom, 1);
    for (let petal = 0; petal < 6; petal++) {
      context.save();
      context.rotate(petal * Math.PI / 3);
      context.beginPath();
      context.moveTo(0, 0);
      context.bezierCurveTo(-size * 0.23, -size * 0.25, -size * 0.3, -size * 0.86, 0, -size);
      context.bezierCurveTo(size * 0.3, -size * 0.86, size * 0.23, -size * 0.25, 0, 0);
      const shade = context.createLinearGradient(0, 0, 0, -size);
      shade.addColorStop(0, "#fff3f8");
      shade.addColorStop(0.38, color);
      shade.addColorStop(1, "#a33470");
      context.fillStyle = shade;
      context.shadowColor = color;
      context.shadowBlur = 14;
      context.fill();
      context.shadowBlur = 0;
      context.strokeStyle = "rgba(255, 232, 244, 0.72)";
      context.lineWidth = 1.2;
      context.stroke();
      context.restore();
    }
    context.fillStyle = "#ffe5a0";
    context.shadowColor = "#ffd878";
    context.shadowBlur = 12;
    context.beginPath();
    context.arc(0, 0, size * 0.09, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    for (let stamen = 0; stamen < 5; stamen++) {
      const angle = stamen * Math.PI * 0.4;
      context.strokeStyle = "#f3d9a1";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(Math.cos(angle) * size * 0.34, Math.sin(angle) * size * 0.34);
      context.stroke();
      context.fillStyle = "#ffca62";
      context.beginPath();
      context.arc(Math.cos(angle) * size * 0.34, Math.sin(angle) * size * 0.34, 3, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawSakura(width, height, time, colors) {
    const baseX = width * 0.53;
    context.save();
    context.shadowColor = "#f2a6ca";
    context.shadowBlur = 18;
    context.fillStyle = "rgba(255, 232, 240, 0.82)";
    context.beginPath();
    context.arc(width * 0.77, height * 0.24, height * 0.105, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.lineCap = "round";
    context.strokeStyle = "#815b66";
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(baseX, height * 1.02);
    context.bezierCurveTo(width * 0.42, height * 0.64, width * 0.65, height * 0.46, width * 0.46, height * 0.18);
    context.moveTo(width * 0.48, height * 0.63);
    context.quadraticCurveTo(width * 0.25, height * 0.45, width * 0.15, height * 0.35);
    context.moveTo(width * 0.54, height * 0.51);
    context.quadraticCurveTo(width * 0.71, height * 0.42, width * 0.88, height * 0.38);
    context.stroke();
    const blooms = [
      [0.46, 0.19], [0.34, 0.45], [0.22, 0.38], [0.15, 0.35],
      [0.62, 0.47], [0.76, 0.42], [0.88, 0.38], [0.56, 0.59],
    ];
    for (let i = 0; i < blooms.length; i++) {
      const [x, y] = blooms[i];
      for (let petal = 0; petal < 5; petal++) {
        const angle = petal * Math.PI * 2 / 5 + time * 0.08;
        const px = x * width + Math.cos(angle) * 8;
        const py = y * height + Math.sin(angle) * 8;
        context.fillStyle = colors[i % colors.length];
        context.shadowColor = "#ffb9d1";
        context.shadowBlur = 8;
        context.beginPath();
        context.ellipse(px, py, 7, 4, angle, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;
      context.fillStyle = "#ffe7a7";
      context.beginPath();
      context.arc(x * width, y * height, 2.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawHeart(width, height, time, colors) {
    const pulse = 1 + 0.035 * Math.sin(time * 2.2);
    context.save();
    context.translate(width / 2, height * 0.51);
    context.scale(pulse, pulse);
    context.beginPath();
    context.moveTo(0, height * 0.29);
    context.bezierCurveTo(-width * 0.12, height * 0.18, -width * 0.39, height * 0.01, -width * 0.34, -height * 0.15);
    context.bezierCurveTo(-width * 0.29, -height * 0.34, -width * 0.08, -height * 0.29, 0, -height * 0.14);
    context.bezierCurveTo(width * 0.08, -height * 0.29, width * 0.29, -height * 0.34, width * 0.34, -height * 0.15);
    context.bezierCurveTo(width * 0.39, height * 0.01, width * 0.12, height * 0.18, 0, height * 0.29);
    const fill = context.createLinearGradient(-width * 0.28, -height * 0.25, width * 0.25, height * 0.25);
    fill.addColorStop(0, colors[2]);
    fill.addColorStop(0.55, colors[0]);
    fill.addColorStop(1, colors[1]);
    context.fillStyle = fill;
    context.shadowColor = "#ff6eae";
    context.shadowBlur = 28;
    context.fill();
    context.shadowBlur = 0;
    context.save();
    context.clip();
    context.fillStyle = "rgba(255,255,255,0.78)";
    context.textAlign = "center";
    context.font = "600 15px Georgia, serif";
    const words = ["I love you", "Te amo", "愛してる", "Je t'aime", "사랑해"];
    for (let row = 0; row < 7; row++) {
      const y = -height * 0.16 + row * 22;
      context.fillText(words[(row + Math.floor(time * 1.3)) % words.length], 0, y);
    }
    context.restore();
    context.restore();
  }

  function draw(sceneId, time) {
    const scene = scenes[sceneId];
    if (!scene || !context) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const colors = scene.colors;
    backdrop(width, height, time, scene.type === "heart" ? "#281422" : "#1c1729");

    if (scene.type === "tulips" || scene.type === "bouquet") {
      if (scene.type === "bouquet") {
        context.fillStyle = "#d8bacb";
        context.beginPath();
        context.moveTo(width * 0.28, height * 0.6);
        context.lineTo(width * 0.72, height * 0.6);
        context.lineTo(width * 0.61, height * 0.98);
        context.lineTo(width * 0.39, height * 0.98);
        context.closePath();
        context.fill();
        context.strokeStyle = "#a889a2";
        context.lineWidth = 2;
        context.stroke();
      }
      const count = scene.type === "bouquet" ? 7 : 5;
      for (let i = 0; i < count; i++) {
        const spacing = width / (count + 1);
        const x = scene.type === "bouquet"
          ? width * 0.5 + (i - (count - 1) / 2) * spacing * 0.46
          : spacing * (i + 1);
        const size = scene.type === "bouquet" ? height * (0.31 + (i % 3) * 0.025) : height * 0.38;
        const floor = scene.type === "bouquet" ? height * 0.85 : height * 0.91;
        tulip(x, floor, size, colors[i % colors.length], time, i * 1.7);
      }
      if (scene.type === "bouquet") {
        context.strokeStyle = "#8b527d";
        context.lineWidth = 8;
        context.beginPath();
        context.moveTo(width * 0.45, height * 0.72);
        context.quadraticCurveTo(width * 0.38, height * 0.62, width * 0.44, height * 0.66);
        context.quadraticCurveTo(width * 0.5, height * 0.72, width * 0.5, height * 0.68);
        context.quadraticCurveTo(width * 0.62, height * 0.62, width * 0.56, height * 0.7);
        context.stroke();
      }
    } else if (scene.type === "lilies") {
      const positions = [[0.35, 0.36], [0.65, 0.43]];
      for (let i = 0; i < positions.length; i++) {
        const [x, y] = positions[i];
        context.strokeStyle = "#75a57a";
        context.lineWidth = 5;
        context.beginPath();
        context.moveTo(width * x, height * 0.97);
        context.quadraticCurveTo(width * (x - 0.04), height * 0.7, width * x, height * y);
        context.stroke();
        leaf(width * x, height * 0.75, i ? -0.5 : -2.6, height * 0.24, time);
        lily(width * x, height * y, height * 0.23, colors[i % colors.length], time, i);
      }
    } else if (scene.type === "sakura") {
      drawSakura(width, height, time, colors);
    } else {
      drawHeart(width, height, time, colors);
    }

    if (scene.type === "sakura" || scene.type === "bouquet") {
      for (let i = 0; i < 14; i++) {
        const fall = (time * (0.07 + (i % 4) * 0.018) + i * 0.113) % 1;
        const x = (i * 83.7 + Math.sin(time + i) * 28 + fall * width * 0.14) % width;
        const y = fall * height;
        context.save();
        context.translate(x, y);
        context.rotate(time * 0.8 + i);
        context.fillStyle = colors[i % colors.length];
        context.globalAlpha = 0.5 + 0.4 * Math.sin(fall * Math.PI);
        context.beginPath();
        context.ellipse(0, 0, 7, 4, 0.4, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }
    }
    context.globalAlpha = 1;
  }

  function animate(now) {
    const sceneId = player.dataset.scene;
    if (!dialog.open || player.hidden || !sceneId) return;
    draw(sceneId, (now - began) / 1000);
    if (!reducedMotion) frame = requestAnimationFrame(animate);
  }

  function startPreview(sceneId) {
    const scene = scenes[sceneId];
    if (!scene) return;
    cancelAnimationFrame(frame);
    list.hidden = true;
    player.hidden = false;
    player.dataset.scene = sceneId;
    title.textContent = scene.title;
    description.textContent = `${scene.description} This is a browser preview; download the Python file for the original script.`;
    began = performance.now();
    resizeCanvas();
    draw(sceneId, 0);
    if (!reducedMotion) frame = requestAnimationFrame(animate);
    backButton.focus();
  }

  function showList() {
    cancelAnimationFrame(frame);
    delete player.dataset.scene;
    player.hidden = true;
    list.hidden = false;
  }

  document.querySelectorAll(".flower-play-button").forEach((button) => {
    button.addEventListener("click", () => startPreview(button.dataset.flowerAnimation));
  });
  backButton.addEventListener("click", showList);
  dialog.addEventListener("close", showList);
  window.addEventListener("resize", resizeCanvas);
})();
