// =========================================================
// Wallpaper: simulated cyber-attack map
// All attacks are randomly generated for visual effect.
// They are NOT real threat data (the panel says "SIMULATED").
// =========================================================
(() => {
  const canvas = document.getElementById("threatMap");
  const desktop = document.getElementById("desktop");
  if (!canvas || !desktop) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Rough continent outlines [lon, lat] (stylised, low detail) ----------
  const LAND = [
    // North America
    [[-168,66],[-162,70],[-140,70],[-120,72],[-95,72],[-80,73],[-62,66],[-55,52],[-66,45],[-75,38],[-81,31],[-80,25],[-82,29],[-90,30],[-97,26],[-97,20],[-90,16],[-83,10],[-78,8],[-85,12],[-92,15],[-105,20],[-112,30],[-118,34],[-124,40],[-125,48],[-133,56],[-150,60],[-165,60]],
    // Greenland
    [[-73,78],[-60,82],[-30,83],[-20,78],[-22,70],[-40,60],[-50,62],[-56,70]],
    // South America
    [[-80,10],[-72,12],[-60,10],[-50,0],[-35,-6],[-38,-15],[-48,-26],[-58,-38],[-65,-42],[-68,-52],[-74,-52],[-73,-40],[-71,-25],[-70,-18],[-77,-12],[-81,-5],[-80,0]],
    // Europe
    [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[5,58],[8,63],[15,69],[25,71],[40,68],[45,60],[40,45],[28,41],[26,36],[15,38],[12,44],[3,42],[-5,36]],
    // UK & Ireland
    [[-6,50],[1,51],[0,55],[-3,58],[-6,57],[-5,54]], [[-10,52],[-6,52],[-6,55],[-9,54]],
    // Africa
    [[-17,21],[-16,12],[-8,4],[5,4],[9,4],[10,-1],[13,-12],[12,-18],[18,-34],[25,-34],[33,-26],[40,-15],[40,-5],[51,12],[43,12],[33,28],[32,31],[20,32],[10,37],[-1,36],[-10,30]],
    // Madagascar
    [[44,-25],[50,-15],[49,-12],[44,-17]],
    // Asia
    [[26,40],[36,36],[35,30],[43,12],[52,15],[57,22],[62,25],[67,24],[72,20],[77,8],[80,15],[88,22],[92,22],[98,16],[100,6],[104,1],[104,10],[109,12],[108,21],[117,23],[122,30],[121,38],[126,38],[129,35],[130,42],[141,48],[142,53],[136,55],[140,60],[155,60],[163,58],[160,62],[178,65],[180,69],[150,71],[130,72],[110,77],[95,77],[75,73],[60,70],[45,68],[40,66],[45,60],[40,45],[28,41]],
    // Japan
    [[130,31],[135,34],[140,36],[142,40],[141,45],[139,42],[134,34]],
    // Indonesia / Borneo / New Guinea
    [[95,5],[106,-6],[104,-6],[96,2]], [[109,1],[118,7],[119,0],[116,-4],[110,-3]], [[131,-1],[141,-3],[150,-10],[142,-9],[132,-4]],
    // Australia
    [[114,-22],[122,-18],[130,-12],[136,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[135,-35],[129,-32],[115,-34],[114,-26]],
    // New Zealand
    [[172,-35],[178,-38],[174,-41],[167,-46],[171,-44]],
  ];

  const CITIES = [
    ["New York", -74, 40.7], ["San Francisco", -122.4, 37.8], ["Chicago", -87.6, 41.9], ["Toronto", -79.4, 43.7],
    ["Ashburn", -77.5, 39], ["Mexico City", -99.1, 19.4], ["São Paulo", -46.6, -23.5], ["Bogotá", -74.1, 4.7],
    ["London", -0.1, 51.5], ["Paris", 2.35, 48.85], ["Frankfurt", 8.7, 50.1], ["Amsterdam", 4.9, 52.4],
    ["Stockholm", 18.1, 59.3], ["Moscow", 37.6, 55.8], ["Istanbul", 29, 41], ["Cairo", 31.2, 30],
    ["Lagos", 3.4, 6.5], ["Nairobi", 36.8, -1.3], ["Johannesburg", 28, -26.2], ["Dubai", 55.3, 25.3],
    ["Mumbai", 72.9, 19.1], ["Bengaluru", 77.6, 13], ["Singapore", 103.8, 1.35], ["Jakarta", 106.8, -6.2],
    ["Hong Kong", 114.2, 22.3], ["Beijing", 116.4, 39.9], ["Seoul", 127, 37.6], ["Tokyo", 139.7, 35.7], ["Sydney", 151.2, -33.9],
  ];

  const TYPES = [
    { name: "DDoS", color: "#e5484d" },
    { name: "Malware", color: "#f5a623" },
    { name: "Phishing", color: "#a78bfa" },
    { name: "Brute force", color: "#f5d742" },
    { name: "Web exploit", color: "#3fd27f" },
    { name: "Ransomware", color: "#ff6fb5" },
  ];

  // ---------- Dot grid of land (precomputed in lon/lat) ----------
  const inside = (pt, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const DOTS = [];
  for (let lat = 80; lat >= -58; lat -= 2.6) {
    for (let lon = -178; lon <= 180; lon += 2.6) {
      if (LAND.some((p) => inside([lon, lat], p))) DOTS.push([lon, lat]);
    }
  }

  // ---------- Projection (equirectangular, fitted to the desktop) ----------
  let W = 0, H = 0, dpr = 1, mapX = 0, mapY = 0, sx = 1, sy = 1;
  const LAT_TOP = 82, LAT_SPAN = 140;
  const proj = (lon, lat) => [mapX + (lon + 180) * sx, mapY + (LAT_TOP - lat) * sy];

  let base = null; // offscreen canvas with the static dot map
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = desktop.clientWidth; H = desktop.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    const scale = Math.min((W * 0.96) / 360, (H * 0.9) / LAT_SPAN);
    sx = sy = scale;
    mapX = (W - 360 * scale) / 2;
    mapY = (H - LAT_SPAN * scale) / 2;

    base = document.createElement("canvas");
    base.width = canvas.width; base.height = canvas.height;
    const b = base.getContext("2d");
    b.scale(dpr, dpr);
    const r = Math.max(0.7, scale * 0.55);
    b.fillStyle = "rgba(90, 149, 245, 0.26)";
    DOTS.forEach(([lon, lat]) => { const [x, y] = proj(lon, lat); b.beginPath(); b.arc(x, y, r, 0, Math.PI * 2); b.fill(); });
    b.fillStyle = "rgba(227, 229, 232, 0.55)";
    CITIES.forEach(([, lon, lat]) => { const [x, y] = proj(lon, lat); b.beginPath(); b.arc(x, y, r * 1.6, 0, Math.PI * 2); b.fill(); });
  }

  // ---------- Attacks ----------
  const attacks = [];
  const ripples = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let total = 0;

  const feedList = document.getElementById("tfList");
  const feedCount = document.getElementById("tfCount");
  const legend = document.getElementById("tfLegend");
  if (legend) legend.innerHTML = TYPES.map((t) => `<span><i style="background:${t.color}"></i>${t.name}</span>`).join("");

  function logFeed(a) {
    total++;
    if (feedCount) feedCount.textContent = total.toLocaleString();
    if (!feedList) return;
    const li = document.createElement("li");
    const time = new Date().toLocaleTimeString([], { hour12: false });
    li.innerHTML = `<i style="background:${a.type.color}"></i><span class="tf-t">${time}</span><b>${a.type.name}</b><span class="tf-r">${a.from[0]} → ${a.to[0]}</span>`;
    feedList.prepend(li);
    while (feedList.children.length > 6) feedList.lastChild.remove();
  }

  function spawn() {
    const from = pick(CITIES);
    let to = pick(CITIES);
    while (to === from) to = pick(CITIES);
    const a = { from, to, type: pick(TYPES), t: 0, speed: 0.35 + Math.random() * 0.35 };
    attacks.push(a);
    logFeed(a);
  }

  function arcPoint(p0, p1, c, t) {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
  }
  function control(p0, p1) {
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
    const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    return [mx, my - Math.min(d * 0.35, H * 0.3)];
  }

  function drawAttack(a) {
    const p0 = proj(a.from[1], a.from[2]), p1 = proj(a.to[1], a.to[2]), c = control(p0, p1);
    const head = Math.min(a.t, 1);
    const tail = Math.max(0, head - 0.35);
    // trail
    ctx.strokeStyle = a.type.color;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    const steps = 24;
    for (let i = 0; i < steps; i++) {
      const t0 = tail + ((head - tail) * i) / steps, t1 = tail + ((head - tail) * (i + 1)) / steps;
      const [x0, y0] = arcPoint(p0, p1, c, t0), [x1, y1] = arcPoint(p0, p1, c, t1);
      ctx.globalAlpha = (i / steps) * 0.9 * (a.t > 1 ? Math.max(0, 1 - (a.t - 1) * 3) : 1);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    // head
    if (a.t <= 1) {
      const [hx, hy] = arcPoint(p0, p1, c, head);
      ctx.globalAlpha = 1;
      ctx.fillStyle = a.type.color;
      ctx.beginPath(); ctx.arc(hx, hy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawRipple(r) {
    const [x, y] = proj(r.city[1], r.city[2]);
    ctx.globalAlpha = Math.max(0, 1 - r.t);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, y, 3 + r.t * 18, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ---------- Loop ----------
  let last = performance.now(), spawnAcc = 0, running = true;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    spawnAcc += dt;
    const interval = W < 720 ? 0.55 : 0.32;
    while (spawnAcc > interval) { spawnAcc -= interval; if (attacks.length < 45) spawn(); }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (base) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }

    for (let i = attacks.length - 1; i >= 0; i--) {
      const a = attacks[i];
      const before = a.t;
      a.t += dt * a.speed;
      if (before < 1 && a.t >= 1) ripples.push({ city: a.to, color: a.type.color, t: 0 });
      drawAttack(a);
      if (a.t > 1.35) attacks.splice(i, 1);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.t += dt * 1.3;
      drawRipple(r);
      if (r.t >= 1) ripples.splice(i, 1);
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);

  if (reduced) {
    // Static frame: map plus a handful of arcs, no animation
    for (let i = 0; i < 12; i++) spawn();
    attacks.forEach((a) => (a.t = 0.6 + Math.random() * 0.4));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    attacks.forEach(drawAttack);
    return;
  }

  // Pause while the tab is hidden (saves battery)
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);
})();
