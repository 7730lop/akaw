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
      const x = end / track.width * 100;
      crack.innerHTML = '<path d="M' + x + ' 50 L' + (x-9) + ' 41 L' + (x-17) + ' 43 L' + (x-26) + ' 25 L' + (x-42) + ' 20 L0 3 M' + x + ' 50 L' + (x-8) + ' 59 L' + (x-18) + ' 63 L' + (x-27) + ' 79 L' + (x-43) + ' 83 L0 99 M' + x + ' 50 L' + (x+8) + ' 43 L' + (x+17) + ' 45 L' + (x+27) + ' 30 L' + (x+42) + ' 31 L' + (x+56) + ' 17 L100 5 M' + x + ' 50 L' + (x+9) + ' 56 L' + (x+19) + ' 54 L' + (x+31) + ' 69 L' + (x+48) + ' 71 L100 97 M' + x + ' 50 L' + (x-3) + ' 39 L' + (x+3) + ' 30 L' + (x+1) + ' 19 L' + (x+13) + ' 0 M' + x + ' 50 L' + (x+1) + ' 62 L' + (x-4) + ' 73 L' + (x+2) + ' 85 L' + (x-2) + ' 100 M' + (x-26) + ' 25 L' + (x-19) + ' 15 L' + (x-22) + ' 5 M' + (x+27) + ' 30 L' + (x+31) + ' 18 L' + (x+44) + ' 12 M' + (x-27) + ' 79 L' + (x-23) + ' 91 L' + (x-34) + ' 96 M' + (x+31) + ' 69 L' + (x+29) + ' 84 L' + (x+42) + ' 91"/>';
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
