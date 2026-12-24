const W = 720,
  H = 320;
const clamp = (v, low, high) => Math.min(high, Math.max(low, v));

function arcade(ui, update, draw, step = () => {}, point = () => {}) {
  const { board, controls, keys, end } = ui;
  const ctx = board.getContext("2d");
  const lifetime = new AbortController();
  const options = { signal: lifetime.signal };
  const pressed = new Set();
  const allowed = new Set(keys.map(([, key]) => key));
  function down(key) {
    if (!pressed.has(key)) step(key);
    pressed.add(key);
  }
  window.addEventListener(
    "keydown",
    (event) => {
      if (!allowed.has(event.key)) return;
      event.preventDefault();
      down(event.key);
    },
    options,
  );
  window.addEventListener(
    "keyup",
    (event) => pressed.delete(event.key),
    options,
  );
  for (const [label, key] of keys) {
    const node = document.createElement("button");
    node.textContent = label;
    node.setAttribute(
      "aria-label",
      {
        ArrowLeft: "Влево",
        ArrowRight: "Вправо",
        ArrowUp: "Этаж выше",
        ArrowDown: "Этаж ниже",
      }[key],
    );
    node.addEventListener(
      "pointerdown",
      (e) => {
        e.preventDefault();
        node.setPointerCapture(e.pointerId);
        down(key);
      },
      options,
    );
    node.addEventListener(
      "lostpointercapture",
      () => pressed.delete(key),
      options,
    );
    controls.append(node);
  }
  function aim(e) {
    const rect = board.getBoundingClientRect();
    point(clamp(((e.clientX - rect.left) / rect.width) * W, 0, W));
  }
  board.addEventListener(
    "pointerdown",
    (e) => {
      board.setPointerCapture(e.pointerId);
      aim(e);
    },
    options,
  );
  board.addEventListener(
    "pointermove",
    (e) => {
      if (board.hasPointerCapture(e.pointerId)) aim(e);
    },
    options,
  );
  let last = null;
  window.addEventListener("blur", () => pressed.clear(), options);
  document.addEventListener(
    "visibilitychange",
    () => {
      last = null;
      pressed.clear();
    },
    options,
  );
  function tick(now) {
    const dt =
      last === null || document.hidden
        ? 0
        : Math.min(0.06, (now - last) / 1000);
    last = now;
    const result = update(
      dt,
      Number(pressed.has("ArrowRight")) - Number(pressed.has("ArrowLeft")),
    );
    draw(ctx);
    if (typeof result === "boolean") {
      lifetime.abort();
      end(result);
    } else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function box(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function oval(c, color, x, y, rx, ry) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}
function triangle(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w / 2, y - h);
  c.lineTo(x + w, y);
  c.fill();
}

function kitchenSet(c) {
  box(c, "#7a9280", 0, 0, W, H);
  for (let x = 0; x < W; x += 24) box(c, "#879d89", x, 0, 5, 215);
  box(c, "#b79870", 516, 18, 130, 105);
  box(c, "#354c53", 521, 23, 120, 95);
  oval(c, "#f7d599", 605, 46, 10, 10);
  for (let i = 0; i < 15; i++)
    box(c, "#e4dfbe", 525 + i * 7, 29 + ((i * 31) % 75), 2, 2);
  box(c, "#b79870", 578, 23, 4, 95);
  box(c, "#a67651", 25, 75, 176, 8);
  for (let i = 0; i < 4; i++) {
    box(
      c,
      ["#dcb47b", "#efe2b9", "#a65b49", "#ddd1ac"][i],
      37 + i * 41,
      45,
      24,
      30,
    );
    box(c, "#5e5543", 35 + i * 41, 42, 28, 5);
  }
  box(c, "#ded1af", 0, 213, W, 67);
  for (let x = 0; x < W; x += 38) box(c, "#b7b199", x, 213, 2, 67);
  box(c, "#b7b199", 0, 246, W, 2);
  box(c, "#79523f", 0, 291, W, 29);
  box(c, "#c49c71", 0, 291, W, 6);
}
export function eggs(ui) {
  let x = W / 2,
    eggX = W / 2,
    y = 24,
    count = 0;
  ui.score.textContent = "Поймано: 0 / 10";
  arcade(
    ui,
    (dt, dir) => {
      x = clamp(x + dir * 535 * dt, 44, W - 44);
      y += (122 + count * 4) * dt;
      if (y >= 258 && y < 276 && Math.abs(eggX - x) <= 46) {
        count++;
        ui.score.textContent = "Поймано: " + count + " / 10";
        if (count === 10) return true;
        eggX = 45 + Math.random() * (W - 90);
        y = 18;
      }
      if (y >= 288) return false;
    },
    (c) => {
      kitchenSet(c);
      oval(c, "#775843", eggX + 2, y + 2, 10, 14);
      oval(c, "#fff0c8", eggX, y, 9, 13);
      box(c, "#593d37", x - 49, 265, 98, 6);
      box(c, "#ab4e3c", x - 36, 261, 72, 27);
      box(c, "#cf6b4f", x - 36, 263, 72, 5);
      oval(c, "#f4dfaa", x, 261, 37, 6);
      oval(c, "#edc388", x + 10, 256, 17, 8);
    },
    undefined,
    (px) => {
      x = clamp(px, 44, W - 44);
    },
  );
}

const floors = [287, 218, 149, 80];

function palaceSet(c) {
  box(c, "#243e4a", 0, 0, W, H);
  oval(c, "#e7cd9a", 615, 36, 18, 18);
  for (let i = 0; i < 48; i++)
    box(c, "#c1bba0", (i * 97) % 720, (i * 43) % 128, 2, 2);
  for (const [x, h] of [
    [18, 90],
    [130, 124],
    [254, 81],
    [385, 132],
    [521, 95],
    [653, 115],
  ]) {
    const top = 182 - h;
    box(c, "#805245", x, top, 47, h);
    triangle(c, "#698574", x - 6, top, 59, 32);
    box(c, "#c7a46d", x + 22, top - 39, 3, 12);
    for (let row = top + 9; row < 166; row += 19)
      box(c, "#c1a47f", x + 19, row, 8, 9);
  }
  box(c, "#835344", 0, 183, W, 137);
  for (let x = 0; x < W; x += 25) box(c, "#835344", x, 172, 14, 12);
  for (const y of floors) {
    box(c, "#4c4b40", 0, y, W, 9);
    box(c, "#d0af76", 0, y, W, 3);
    for (const door of [0, W - 19]) {
      box(c, "#313732", door, y - 31, 19, 31);
      box(c, "#ceb484", door, y - 34, 19, 3);
    }
    for (let x = 10; x < W; x += 84) box(c, "#b49367", x, y + 7, 7, 7);
  }
}
function runner(c, x, y, coat, hat) {
  box(c, "#242826", x - 6, y - 6, 5, 6);
  box(c, "#242826", x + 2, y - 6, 5, 6);
  box(c, coat, x - 7, y - 19, 15, 14);
  box(c, "#edbf85", x - 5, y - 27, 10, 9);
  box(c, hat, x - 7, y - 30, 14, 5);
}
export function chase(ui) {
  let x = 355,
    floor = 0,
    y = floors[0],
    from = y,
    jump = 1,
    elapsed = 0,
    shown = "";
  const guards = [];
  function spawn() {
    const level = guards.length % floors.length;
    guards.push({
      x: x > W / 2 ? 8 : W - 8,
      level,
      direction: x > W / 2 ? 1 : -1,
      wait: 0.7,
      turn: 3.5,
    });
  }
  spawn();
  arcade(
    ui,
    (dt, dir) => {
      elapsed += dt;
      if (elapsed >= 30) return true;
      if (guards.length < 1 + Math.floor(elapsed / 5)) spawn();
      x += dir * 250 * dt;
      if (x < 0) x = W - 1;
      if (x > W) x = 1;
      jump = Math.min(1, jump + dt / 0.42);
      y = from + (floors[floor] - from) * jump - 18 * Math.sin(jump * Math.PI);
      for (const g of guards) {
        g.wait = Math.max(0, g.wait - dt);
        if (g.wait > 0) continue;
        if (g.level === floor) g.direction = Math.sign(x - g.x);
        else if (g.x < 10 || g.x > W - 10) g.direction = g.x < 10 ? 1 : -1;
        g.x = clamp(g.x + g.direction * dt * (65 + elapsed * 0.6), 6, W - 6);
        g.turn -= dt;
        if (g.turn <= 0 && g.level !== floor && Math.abs(g.x - x) > 80) {
          g.level += Math.sign(floor - g.level);
          g.turn = 4;
        }
        if (Math.abs(g.x - x) < 14 && Math.abs(floors[g.level] - y) < 18)
          return false;
      }
      const score =
        "Осталось: " +
        Math.ceil(30 - elapsed) +
        " с · Стражников: " +
        guards.length;
      if (score !== shown) {
        ui.score.textContent = score;
        shown = score;
      }
    },
    (c) => {
      palaceSet(c);
      for (const g of guards) {
        runner(c, g.x, floors[g.level], "#b84d43", "#ccad76");
        box(c, "#dbc28f", g.x + 10, floors[g.level] - 34, 2, 33);
      }
      runner(c, x - 10, y - 3, "#6499a1", "#4a4441");
      runner(c, x + 5, y, "#e5be67", "#61482c");
    },
    (key) => {
      if (jump < 1 || (key !== "ArrowUp" && key !== "ArrowDown")) return;
      const dest = clamp(
        floor + (key === "ArrowUp" ? 1 : -1),
        0,
        floors.length - 1,
      );
      if (dest !== floor) {
        from = y;
        floor = dest;
        jump = 0;
      }
    },
  );
}

// Склад
function warehouseSet(c) {
  box(c, "#254644", 0, 0, W, H);
  for (let x = 0; x < W; x += 36) box(c, "#30514c", x, 0, 33, 232);
  for (let x = 0; x < W; x += 120) {
    box(c, "#634939", x, 136, 118, 98);
    box(c, "#856345", x + 7, 143, 104, 84);
    c.save();
    c.translate(x + 6, 216);
    c.rotate(-0.62);
    box(c, "#aa8054", 0, 0, 128, 12);
    c.restore();
  }
  box(c, "#473629", 0, 233, W, 87);
  box(c, "#ab8055", 0, 242, W, 6);
}

function porter(c, blink, bruise) {
  const skin = "#ffca8c", ink = "#392c2a";
  oval(c, "#182e38", 0, 74, 56, 32);
  oval(c, "#b7452c", 0, 51, 43, 15);
  oval(c, skin, 0, 0, 42, 51);
  for (const side of [-1, 1]) {
    oval(c, "#e79766", side * 41, 7, 8, 13);
    const x = side * 17;
    if (bruise && side === 1) oval(c, "#79527a", x, 0, 16, 14);
    if (blink || (bruise && side === 1)) {
      box(c, ink, x - 8, -1, 16, 4);
    } else {
      oval(c, "#fff4cf", x, 0, 10, 13);
      oval(c, ink, x, 5, 5, 7);
    }
    oval(c, ink, x, -17, 11, 3);
    oval(c, ink, side * 10, 23, 14, 6);
  }
  oval(c, "#e56b49", 0, 12, 13, 11);
  oval(c, "#ffb582", -4, 8, 5, 3);
  oval(c, ink, 0, 35, 7, blink ? 7 : 2);
  oval(c, "#cc5130", 0, -42, 40, 24);
  oval(c, "#ffca78", -23, -63, 10, 10);
  box(c, "#f28347", -44, -44, 88, 14);
}

function pail(c, number, gold, swing) {
  const rim = gold ? "#fff1a1" : "#dae5db";
  oval(c, "#312820", 0, 301, 49, 8);
  c.fillStyle = gold ? "#f4b544" : "#90a9a7";
  c.fill(new Path2D("M-48 229 L48 229 L38 298 Q0 308 -38 298Z"));
  box(c, rim, -34, 244, 6, 46);
  oval(c, rim, 0, 229, 50, 11);
  oval(c, gold ? "#874018" : "#354547", 0, 229, 44, 7);
  c.fillStyle = "#142c2d";
  c.font = "bold 46px Georgia";
  c.fillText(number, 0, 288);
  c.strokeStyle = rim;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-45, 242);
  c.bezierCurveTo(-45, 317 - swing * 165, 45, 317 - swing * 165, 45, 242);
  c.stroke();
}

export function buckets(ui) {
  const target = 1 + Math.floor(Math.random() * 6);
  let phase = 0, position = 0, selected = 1, elapsed = 0;
  const play = document.createElement("button");
  play.className = "primary";
  play.textContent = "Играть";
  ui.controls.append(play);
  play.focus({ preventScroll: true });
  ui.score.classList.add("bucket-score");
  play.onclick = () => {
    play.disabled = true;
    ui.score.textContent = "Ведро №" + selected + " · А-а-а…";
  };

  arcade(ui, (dt) => {
    if (!play.disabled) {
      phase = (phase + dt * 3) % 12;
      position = clamp(5.5 - Math.abs(6 - phase), 0, 5);
      selected = 1 + Math.round(position);
      const hint = ui.intro + "\nЦель №" + target + " · Стрелка №" + selected;
      if (ui.score.textContent !== hint) ui.score.textContent = hint;
    } else {
      elapsed += dt;
      if (elapsed >= 0.55 && elapsed - dt < 0.55)
        ui.score.textContent = "Ведро №" + selected + " · Апчхи!";
      if (elapsed >= 2.1) return selected === target;
    }
  }, (c) => {
    warehouseSet(c);
    c.textAlign = "center";
    const hit = selected === target;
    const x = selected * 120 - 60;
    const inhale = clamp(elapsed / 0.55, 0, 1);
    const sneeze = clamp((elapsed - 0.55) / 0.25, 0, 1);
    const recoil = clamp((elapsed - 0.8) / 0.2, 0, 1);
    const impact = elapsed >= 0.8;
    c.save();
    c.translate(x, 118 - 24 * inhale + (hit ? 104 : 84) * sneeze - (hit ? 0 : 56) * recoil);
    c.rotate(-0.2 * inhale + (hit ? Math.PI + 0.2 : 0.2) * sneeze - 0.28 * recoil);
    porter(c, elapsed > 0.25 && elapsed < 0.94, !hit && impact);
    c.restore();
    for (let i = 1; i <= 6; i++) {
      c.save();
      c.translate(i * 120 - 60, 0);
      if (i === selected && hit && impact)
        c.translate(5 * Math.sin(elapsed * 60) * (1 - recoil), 0);
      pail(c, i, i === target, i === selected && !hit ? sneeze - recoil : 0);
      c.restore();
    }
    if (!play.disabled) {
      const pointer = 60 + 120 * position;
      box(c, "#947956", 60, 9, 600, 3);
      for (let i = 0; i < 6; i++) box(c, "#ffda70", 58 + i * 120, 6, 4, 10);
      triangle(c, "#ffda70", pointer - 17, 15, 34, -23);
    } else {
      c.fillStyle = "#ffe09b";
      c.font = "bold italic 36px Georgia";
      c.fillText(elapsed < 0.55 ? "А-а-а…" : "АПЧХИ!", x < 360 ? 540 : 180, 90);
      if (impact) {
        c.font = "bold 32px Georgia";
        c.fillText(hit ? "ДЗЫНЬ!" : "БАЦ!", x < 360 ? 540 : 180, 130);
        if (!hit) c.fillText("✷", x + 21, 178 - 56 * recoil);
      }
    }
  });
}
