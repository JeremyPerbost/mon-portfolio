// Latitude rows sampled from Natural Earth 1:110m Land (public domain).
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
import rows from "./land.json";

const rad = Math.PI / 180;
const tau = 2 * Math.PI;
const clamp = t => Math.max(0, Math.min(1, t));

function point(lat, lon) {
  const phi = lat * rad, theta = lon * rad;
  return [Math.cos(phi) * Math.sin(theta), Math.sin(phi), Math.cos(phi) * Math.cos(theta)];
}
const land = rows.flatMap(([lat, ...lons]) => lons.map(lon => point(lat, lon)));
const grid = [];
for (let lat = -75; lat <= 75; lat += 15)
  grid.push(Array.from({ length: 181 }, (_, i) => point(lat, i * 2)));
for (let lon = 0; lon < 360; lon += 15)
  grid.push(Array.from({ length: 91 }, (_, i) => point(i * 2 - 90, lon)));

// Normalized chords follow the great circle. Raise the route above the surface.
function route(a, b) {
  return Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    const v = a.map((n, k) => n + (b[k] - n) * t);
    const scale = (1 + .21 * Math.sin(Math.PI * t)) / Math.hypot(...v);
    return v.map(n => n * scale);
  });
}

export function createAtlas(canvas, stops, initial, visit) {
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pins = stops.map(s => point(s.lat, s.lon));
  const start = stops[(initial + stops.length - 1) % stops.length];
  let active = initial, yaw = start.lon * rad, pitch = start.lat * rad;
  let flight, drag, frame, visible = false, radius = 1, hits = [], path = [];
  let started = false;
  let origin = (initial + stops.length - 1) % stops.length;
  const surface = document.createElement("canvas");
  let dirty = true, landed = 0;

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  function fly(index) {
    drag = null;
    if (active !== index) origin = active;
    // Keep the departure point just inside the horizon on long flights.
    const dest = stops[index], from = stops[origin];
    const delta = (dest.lon + (from.lon - dest.lon) * .28) * rad - yaw;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const tilt = (dest.lat + (from.lat - dest.lat) * .16) * rad - pitch;
    flight = { yaw, pitch, turn, tilt, start: performance.now(),
      duration: 850 + 340 * Math.abs(turn) + 360 * Math.abs(tilt) };
    if (active !== index || !path.length) {
      path = route(pins[origin], pins[index]);
    }
    active = index;
    schedule();
  }

  function draw(now) {
    frame = null;
    const { width, height } = canvas;
    const still = reduced.matches;
    let progress = 1;
    if (flight) {
      const t = still ? 1 : clamp((now - flight.start) / flight.duration);
      progress = t * t * (3 - 2 * t);
      yaw = flight.yaw + flight.turn * progress;
      pitch = flight.pitch + flight.tilt * progress;
      dirty = true;
      if (t === 1) { flight = null; landed = now; }
    }
    const r = radius * (1 - .13 * Math.sin(Math.PI * progress));
    const time = still ? 0 : now * .001;
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    const sx = Math.sin(pitch), cx = Math.cos(pitch);
    function project([x, y, z]) {
      const depth = x * sy + z * cy;
      return [(x * cy - z * sy) * r, (depth * sx - y * cx) * r, y * sx + depth * cx];
    }
    ctx.resetTransform();
    ctx.clearRect(0, 0, width, height);
    ctx.translate(width / 2, height / 2);
    function circle(x, y, size, color) {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, tau);
      ctx.fillStyle = color;
      ctx.fill();
    }
    function glow(x, y, size, color) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, size);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      circle(x, y, size, g);
    }
    for (let i = 1; i < 145; i++) {
      ctx.globalAlpha = .42 + .3 * Math.sin(i + time);
      circle(Math.sin(i * 42) * width / 2, Math.sin(i * 137) * height / 2, width * .0012, "#e1ddff");
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#b0a5ff40";
    ctx.lineWidth = r * .003;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.49, r * .59, -.36, 0, tau);
    ctx.stroke();
    // Cache the globe between camera movements. Only stars and markers keep moving.
    if (dirty) {
      const layer = surface.getContext("2d");
      layer.resetTransform();
      layer.clearRect(0, 0, width, height);
      layer.translate(width / 2, height / 2);
      layer.shadowColor = "#7466ff";
      layer.shadowBlur = r * .18;
      const ocean = layer.createRadialGradient(-r * .35, -r * .49, 0, 0, 0, r);
      ["#504ba6", "#302c77", "#1a1949", "#10102d", "#47419a", "#babaff"].forEach((c, i) =>
        ocean.addColorStop([0, .45, .8, .94, .992, 1][i], c));
      layer.fillStyle = ocean;
      layer.beginPath();
      layer.arc(0, 0, r, 0, tau);
      layer.fill();
      layer.shadowBlur = 0;
      layer.strokeStyle = "#a8b8ff29";
      layer.beginPath();
      for (const line of grid) {
        let pen = false;
        for (const v of line) {
          const [x, y, z] = project(v);
          if (z > 0) {
            if (pen) layer.lineTo(x, y);
            else layer.moveTo(x, y);
          }
          pen = z > 0;
        }
      }
      layer.stroke();
      const ink = layer.createLinearGradient(-r * .5, -r, r * .6, r);
      ink.addColorStop(0, "#edfcff");
      ink.addColorStop(.42, "#adaaff");
      ink.addColorStop(1, "#6259b5");
      layer.fillStyle = ink;
      for (const v of land) {
        const [x, y, z] = project(v);
        if (z <= 0) continue;
        const d = r * (.005 + .009 * z);
        layer.fillRect(x - d / 2, y - d / 2, d, d);
      }

      dirty = false;
    }
    ctx.drawImage(surface, -width / 2, -height / 2);

    const head = flight ? progress : still ? 1 : Math.min(1, ((now - landed + 4500) % 6000) / 4500);
    let prev;
    ctx.lineWidth = r * .007;
    ctx.lineCap = "round";
    path.forEach((v, i) => {
      const [x, y, z] = project(v);
      if (z < 0 && x*x + y*y < r*r) { prev = null; return; }
      if (prev) {
        const trail = head - i / 100;
        ctx.strokeStyle = trail >= 0 && trail < .25 ? "#ffdfb6" : "#ff936ac4";
        ctx.beginPath();
        ctx.moveTo(...prev);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      if (i === Math.round(head * 100)) {
        glow(x, y, r * .1, "#ff9955");
        circle(x, y, r * .017, "#fffceb");
      }
      prev = [x, y];
    });

    hits = pins.map((pin, i) => {
      const [x, y, z] = project(pin);
      if (z < .04) return null;
      const selected = i === active;
      if (selected) {
        glow(x, y, r * .18, "#ff7733");
        const pulse = (time * .6) % 1;
        ctx.globalAlpha = 1 - pulse;
        ctx.strokeStyle = "#ffa16b";
        ctx.beginPath();
        ctx.arc(x, y, r * (.06 + pulse * .1), 0, tau);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      circle(x, y, r * .042, "#1c1434");
      circle(x, y, r * .032, selected ? "#ff8046" : "#ffd0a1");
      circle(x, y, r * .014, "white");
      return { x, y, i };
    });
    if (!still) schedule();
  }

  function down(e) {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, yaw, pitch };
  }
  function move(e) {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    flight = null;
    dirty = true;
    const scale = canvas.width / canvas.clientWidth / radius;
    yaw = drag.yaw - dx * scale;
    pitch = Math.max(-1.5, Math.min(1.5, drag.pitch + dy * scale));
    schedule();
  }
  function up(e) {
    if (drag?.id !== e.pointerId) return;
    const click = !drag.moved && e.type === "pointerup";
    drag = null;
    if (!click) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const hit = hits.find(p => p && Math.hypot(x - p.x * rect.width / canvas.width,
      y - p.y * rect.height / canvas.height) < 20);
    if (hit) visit(hit.i);
  }
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.max(1, canvas.clientWidth * ratio);
    canvas.height = Math.max(1, canvas.clientHeight * ratio);
    surface.width = canvas.width;
    surface.height = canvas.height;
    dirty = true;
    radius = Math.min(canvas.width * .42, canvas.height * .435);
    schedule();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !started) { started = true; fly(active); }
    if (visible) schedule();
    else { cancelAnimationFrame(frame); frame = null; }
  });
  resize.observe(canvas);
  visibility.observe(canvas);
  const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
  Object.entries(events).forEach(([name, fn]) => canvas.addEventListener(name, fn));
  reduced.addEventListener("change", schedule);
  return { fly, dispose() {
    resize.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", schedule);
    Object.entries(events).forEach(([name, fn]) => canvas.removeEventListener(name, fn));
  }};
}
