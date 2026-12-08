const button = document.querySelector("#memoryButton");
const hint = document.querySelector("#buttonHint");
button.addEventListener("click", () => {
  const isLit = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(isLit));
  document.body.classList.toggle("light-mode", isLit);
  button.querySelector(".button-label").textContent = isLit ? "灯りを胸にしまう" : "夜に灯りをともす";
  hint.textContent = isLit ? "夜が、少しやわらぎました。" : "押すと、夜の色が変わります。";
});

const distanceTrack = document.querySelector(".distance-art");
const whiteOrb = distanceTrack?.querySelector(".orb-a");
const darkOrb = distanceTrack?.querySelector(".orb-b");
if (distanceTrack && whiteOrb && darkOrb) {
  distanceTrack.removeAttribute("aria-hidden");
  whiteOrb.setAttribute("role", "slider");
  whiteOrb.setAttribute("tabindex", "0");
  whiteOrb.setAttribute("aria-label", "白い丸を左右に動かす");
  whiteOrb.setAttribute("aria-valuemin", "0");
  whiteOrb.setAttribute("aria-valuemax", "100");
  whiteOrb.setAttribute("aria-valuenow", "0");
  whiteOrb.setAttribute("aria-valuetext", "まだ離れている");

  const crack = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  crack.classList.add("glass-cracks");
  crack.setAttribute("viewBox", "0 0 100 100");
  crack.setAttribute("preserveAspectRatio", "none");
  crack.setAttribute("aria-hidden", "true");
  const shards = Array.from({length: 16}, (_, index) => {
    const shard = document.createElement("i");
    shard.className = "glass-shard";
    shard.style.setProperty("--shard-x", ((index % 2 ? 1 : -1) * (18 + index % 4 * 7)) + "px");
    shard.style.setProperty("--shard-y", ((index % 3 ? 1 : -1) * (24 + index % 5 * 5)) + "px");
    shard.style.setProperty("--shard-turn", (index % 2 ? 115 : -100) + "deg");
    distanceTrack.append(shard);
    return shard;
  });
  distanceTrack.append(crack);

  let progress = 0;
  let isDragging = false;
  let hasShattered = false;
  let isReturning = false;
  const trackRect = () => distanceTrack.getBoundingClientRect();
  const startCenter = () => Math.max(whiteOrb.offsetWidth / 2, trackRect().width * 0.2);
  const targetCenter = () => {
    const track = trackRect();
    const target = darkOrb.getBoundingClientRect();
    return target.left + target.width / 2 - track.left;
  };

  const setProgress = (value) => {
    progress = Math.max(0, Math.min(1, value));
    const track = trackRect();
    const start = startCenter();
    const end = targetCenter();
    const center = start + (end - start) * progress;
    whiteOrb.style.left = center + "px";
    whiteOrb.style.right = "auto";
    whiteOrb.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    whiteOrb.setAttribute("aria-valuetext", progress === 0 ? "まだ離れている" : "距離 " + Math.round(progress * 100) + " パーセント");

    if (progress === 1 && !hasShattered) {
      hasShattered = true;
      distanceTrack.classList.add("is-shattered");
      whiteOrb.classList.add("is-black");
      const width = track.width;
      const height = track.height;
      const cx = end;
      const cy = height / 2;
      const rx = Math.min(width * 0.24, 210);
      const ry = height * 0.43;
      const count = 16;
      const angleAt = (index) => -Math.PI + index * Math.PI * 2 / count;
      const pointAt = (index, radius) => ({
        x: cx + Math.cos(angleAt(index)) * rx * radius,
        y: cy + Math.sin(angleAt(index)) * ry * radius
      });
      const paths = [];
      crack.setAttribute("viewBox", "0 0 " + width + " " + height);
      crack.setAttribute("preserveAspectRatio", "none");

      // Tight radial fractures and broken rings make a spiderweb around the impact.
      for (let i = 0; i < count; i += 1) {
        const edge = pointAt(i, 1);
        const kink = pointAt(i, 0.57);
        kink.x += Math.sin(i * 2.4) * 4;
        kink.y += Math.cos(i * 1.7) * 3;
        paths.push("M" + cx + " " + cy + " L" + kink.x + " " + kink.y + " L" + edge.x + " " + edge.y);
      }
      [0.28, 0.51, 0.74, 0.96].forEach((radius, ring) => {
        for (let i = 0; i < count; i += 1) {
          const from = pointAt(i, radius);
          const to = pointAt(i + 1, radius);
          const control = pointAt(i + 0.5, radius * (1.08 + (ring % 2) * 0.025));
          control.x += Math.sin(i + ring) * 2.5;
          control.y += Math.cos(i * 1.3 + ring) * 2;
          paths.push("M" + from.x + " " + from.y + " Q" + control.x + " " + control.y + " " + to.x + " " + to.y);
        }
      });

      // After the web appears, a few fractured seams reach the edges of the pane.
      for (let i = 0; i < count; i += 2) {
        const angle = angleAt(i) + 0.035;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        const edgeDistance = Math.min(
          dx > 0 ? (width - cx) / dx : dx < 0 ? -cx / dx : Infinity,
          dy > 0 ? (height - cy) / dy : dy < 0 ? -cy / dy : Infinity
        );
        const from = { x: cx + dx * rx * 0.94, y: cy + dy * ry * 0.94 };
        const to = { x: cx + dx * edgeDistance, y: cy + dy * edgeDistance };
        const middle = { x: from.x + (to.x - from.x) * 0.52 - dy * 5, y: from.y + (to.y - from.y) * 0.52 + dx * 5 };
        paths.push("M" + from.x + " " + from.y + " L" + middle.x + " " + middle.y + " L" + to.x + " " + to.y);
      }
      crack.innerHTML = paths.map((path) => '<path d="' + path + '"/>').join("");
      shards.forEach((shard, index) => {
        shard.style.left = (5 + (index % 8) * 13) + "%";
        shard.style.top = (index % 2 ? 28 : 72) + "%";
        shard.style.setProperty("--shard-delay", (index % 5) * 22 + "ms");
      });
      whiteOrb.setAttribute("aria-valuetext", "ガラスがひび割れた");
      window.setTimeout(() => {
        distanceTrack.classList.remove("is-shattered");
        distanceTrack.classList.add("is-returning");
        whiteOrb.classList.remove("is-black");
        hasShattered = false;
        isReturning = true;
        setProgress(0);
        window.setTimeout(() => {
          distanceTrack.classList.remove("is-returning");
          isReturning = false;
          whiteOrb.setAttribute("aria-valuetext", "まだ離れている");
        }, 900);
      }, 1050);
    }
  };

  whiteOrb.addEventListener("pointerdown", (event) => {
    if (hasShattered || isReturning) return;
    isDragging = true;
    whiteOrb.classList.add("is-grabbing");
    whiteOrb.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  whiteOrb.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    const track = trackRect();
    const start = startCenter();
    const end = targetCenter();
    const center = Math.max(start, Math.min(end, event.clientX - track.left));
    setProgress((center - start) / Math.max(1, end - start));
  });
  const stopDragging = () => { isDragging = false; whiteOrb.classList.remove("is-grabbing"); };
  whiteOrb.addEventListener("pointerup", stopDragging);
  whiteOrb.addEventListener("pointercancel", stopDragging);
  whiteOrb.addEventListener("lostpointercapture", stopDragging);
  whiteOrb.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 0.1 : 0.025;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); setProgress(progress + step); }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); setProgress(progress - step); }
    if (event.key === "Home") { event.preventDefault(); setProgress(0); }
    if (event.key === "End") { event.preventDefault(); setProgress(1); }
  });
}
