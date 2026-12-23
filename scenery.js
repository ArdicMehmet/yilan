// Draws the faint picture behind the game, matching the chosen theme.
function drawScenery() {
  const canvas = document.getElementById("scenery");
  const width = canvas.width = window.innerWidth;
  const height = canvas.height = window.innerHeight;
  const context = canvas.getContext("2d");

  // Seeded, so the picture stays the same when it is redrawn.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const circle = (x, y, radius, color) => {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  };
  const shape = (color, points) => {
    context.fillStyle = color;
    context.beginPath();
    points.forEach(([x, y], index) => context[index ? "lineTo" : "moveTo"](x, y));
    context.closePath();
    context.fill();
  };
  const sky = (top, bottom) => {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  };
  const stars = (count, color) => {
    for (let i = 0; i < count; i++) circle(random() * width, random() * height * 0.6, random() * 1.5, color);
  };
  const hills = (color, base, swing, length) => {
    const points = [[0, height]];
    for (let x = 0; x <= width + 20; x += 20) points.push([x, height * base + Math.sin(x / length) * swing]);
    points.push([width, height]);
    shape(color, points);
  };
  const pine = (x, y, size, color) => {
    for (let level = 0; level < 3; level++) {
      const top = y - size + level * size * 0.25;
      const half = size * (0.2 + level * 0.08);
      shape(color, [[x, top], [x + half, top + size * 0.45], [x - half, top + size * 0.45]]);
    }
  };

  const themeId = document.documentElement.dataset.theme;
  if (themeId === "sunset") {
    sky("#1b0a30", "#6b2b4a");
    circle(width * 0.14, height * 0.62, height * 0.13, "#c9684a");
    for (const [color, base, step] of [["#452048", 0.7, 260], ["#321638", 0.8, 200], ["#210e28", 0.9, 160]]) {
      const points = [[0, height]];
      for (let x = 0; x <= width + step; x += step) points.push([x, height * base - random() * height * 0.18], [x + step / 2, height * base]);
      points.push([width, height]);
      shape(color, points);
    }
  } else if (themeId === "ocean") {
    sky("#0a2247", "#04101f");
    for (let row = 0; row < 4; row++) hills(`rgba(92, 200, 255, 0.06)`, 0.62 + row * 0.1, 14, 50 + row * 15);
    for (let i = 0; i < 14; i++) {
      const x = i % 2 ? random() * width * 0.2 : width - random() * width * 0.2;
      const y = height * (0.12 + random() * 0.75);
      const size = 10 + random() * 16;
      const facing = i % 2 ? 1 : -1;
      context.fillStyle = "#24547a";
      context.beginPath();
      context.ellipse(x, y, size, size * 0.55, 0, 0, Math.PI * 2);
      context.fill();
      shape("#24547a", [[x - facing * size * 0.8, y], [x - facing * size * 1.6, y - size * 0.6], [x - facing * size * 1.6, y + size * 0.6]]);
      circle(x + facing * size * 0.45, y - size * 0.1, 2, "#04101f");
    }
    for (let i = 0; i < 50; i++) circle(random() * width, random() * height, 1 + random() * 4, "rgba(200, 236, 255, 0.12)");
  } else if (themeId === "forest") {
    sky("#0e2c1b", "#06150b");
    stars(50, "rgba(236, 255, 230, 0.3)");
    for (const [color, base, size] of [["#133a22", 0.72, 110], ["#0f2e1a", 0.84, 150], ["#0a2112", 1, 200]]) {
      for (let x = 0; x < width + 60; x += size * 0.4) pine(x + random() * 30, height * base + random() * 25, size * (0.7 + random() * 0.6), color);
      context.fillStyle = color;
      context.fillRect(0, height * base, width, height);
    }
  } else if (themeId === "newyear") {
    sky("#0a1738", "#1c3560");
    stars(90, "rgba(255, 255, 255, 0.35)");
    circle(width * 0.1, height * 0.16, 36, "#c9d3e8");
    hills("#3d557f", 0.76, 30, 170);
    hills("#6b83ab", 0.86, 22, 120);
    for (const [at, size] of [[0.04, 190], [0.13, 130], [0.87, 140], [0.95, 210]]) {
      const x = width * at;
      const y = height * 0.9;
      pine(x, y, size, "#173f35");
      for (let i = 0; i < 12; i++) {
        const level = random();
        circle(x + (random() - 0.5) * size * 0.5 * level, y - size * (0.9 - level * 0.7), 3.5,
          ["#b8414c", "#c9a54a", "#5a86bd"][i % 3]);
      }
    }
    const x = width * 0.2;
    const y = height * 0.9;
    circle(x, y, 34, "#c3cee0");
    circle(x, y - 48, 24, "#cbd5e6");
    circle(x, y - 84, 17, "#d3dcea");
    for (const side of [-1, 1]) circle(x + side * 6, y - 88, 2.5, "#1d2740");
    shape("#c4763d", [[x, y - 84], [x + 18, y - 80], [x, y - 78]]);
    context.fillStyle = "#8f3340";
    context.fillRect(x - 19, y - 70, 38, 8);
    context.fillRect(x - 13, y - 112, 26, 16);
    context.fillRect(x - 20, y - 99, 40, 5);
    hills("#94a8c9", 0.95, 10, 90);
  } else {
    sky("#070918", "#10102a");
    stars(70, "rgba(196, 255, 240, 0.3)");
    circle(width * 0.12, height * 0.18, 34, "#3a2350");
    for (let x = 0; x < width; x += 70) {
      const tall = height * (0.12 + random() * 0.25);
      context.fillStyle = "#12142e";
      context.fillRect(x, height - tall, 62, tall);
      for (let wy = height - tall + 12; wy < height - 10; wy += 22) {
        for (let wx = x + 9; wx < x + 55; wx += 16) {
          if (random() > 0.65) {
            context.fillStyle = random() > 0.5 ? "rgba(46, 255, 200, 0.3)" : "rgba(255, 62, 165, 0.3)";
            context.fillRect(wx, wy, 6, 9);
          }
        }
      }
    }
  }
}
