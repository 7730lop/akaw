const button = document.querySelector("#memoryButton");
const hint = document.querySelector("#buttonHint");

button.addEventListener("click", () => {
  const isLit = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(isLit));
  document.body.classList.toggle("light-mode", isLit);
  button.querySelector(".button-label").textContent = isLit ? "灯りを胸にしまう" : "夜に灯りをともす";
  hint.textContent = isLit ? "夜が、少しやわらぎました。" : "押すと、夜の色が変わります。";
});

const distanceArt = document.querySelector(".distance-art");

if (distanceArt) {
  const burst = document.createElement("span");
  burst.className = "impact-burst";
  burst.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 8; i += 1) burst.append(document.createElement("i"));
  distanceArt.append(burst);
}

if (distanceArt && "IntersectionObserver" in window) {
  const distanceObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        distanceArt.classList.add("is-active");
        observer.unobserve(distanceArt);
      }
    }
  }, { threshold: 0.45 });

  distanceObserver.observe(distanceArt);
} else if (distanceArt) {
  distanceArt.classList.add("is-active");
}


// Let the reader move the white light and decide when it reaches the other side.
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
  crack.setAttribute("aria-hidden", "true");
  crack.innerHTML = '<path d="M50 50 45 36 48 22 39 8 M45 36 31 31 21 20 M48 22 57 15 60 4 M50 50 62 42 72 27 87 19 M72 27 69 12 M50 50 43 64 29 74 16 91 M29 74 31 88 M50 50 62 61 67 78 83 91 M67 78 57 91 M50 50 36 49 20 55 7 49 M20 55 13 68 M50 50 62 51 80 57 94 53"/>';
  distanceTrack.append(crack);

  const shardVectors = [[-38,-30],[-24,-45],[-6,-38],[23,-42],[41,-20],[38,13],[20,39],[-12,43],[-39,23],[-45,-5],[7,20],[0,-15]];
  const shards = shardVectors.map(([x,y], index) => {
    const shard = document.createElement("i");
    shard.className = "glass-shard";
    shard.style.setProperty("--shard-x", x + "px");
    shard.style.setProperty("--shard-y", y + "px");
    shard.style.setProperty("--shard-turn", (index % 2 ? 110 : -95) + "deg");
    distanceTrack.append(shard);
    return shard;
  });

  let progress = 0;
  let isDragging = false;
  let hasShattered = false;

  const targetCenter = () => {
    const trackRect = distanceTrack.getBoundingClientRect();
    const targetRect = darkOrb.getBoundingClientRect();
    return targetRect.left + targetRect.width / 2 - trackRect.left;
  };

  const moveOrb = (nextProgress) => {
    progress = Math.max(0, Math.min(1, nextProgress));
    const trackRect = distanceTrack.getBoundingClientRect();
    const startCenter = Math.max(whiteOrb.offsetWidth / 2, trackRect.width * 0.2);
    const endCenter = targetCenter();
    const center = startCenter + (endCenter - startCenter) * progress;
    whiteOrb.style.left = center + "px";
    whiteOrb.style.right = "auto";
    whiteOrb.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    whiteOrb.setAttribute("aria-valuetext", hasShattered ? "ガラスが砕けた" : progress === 0 ? "まだ離れている" : progress === 1 ? "黒い丸に届いた" : "距離 " + Math.round(progress * 100) + " パーセント");
    if (progress >= 1 && !hasShattered) {
      hasShattered = true;
      distanceTrack.classList.add("is-shattered");
      whiteOrb.classList.add("is-black");
      crack.style.left = endCenter + "px";
      shards.forEach((shard, index) => { shard.style.left = endCenter + "px"; shard.style.setProperty("--shard-delay", (index % 4) * 22 + "ms"); });
      whiteOrb.setAttribute("aria-valuetext", "黒い丸に届き、ガラスが砕けた");
    }
  };

  whiteOrb.addEventListener("pointerdown", (event) => {
    if (hasShattered) return;
    isDragging = true;
    whiteOrb.classList.add("is-grabbing");
    whiteOrb.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  whiteOrb.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    const trackRect = distanceTrack.getBoundingClientRect();
    const startCenter = Math.max(whiteOrb.offsetWidth / 2, trackRect.width * 0.2);
    const endCenter = targetCenter();
    const nextCenter = Math.max(startCenter, Math.min(endCenter, event.clientX - trackRect.left));
    moveOrb((nextCenter - startCenter) / Math.max(1, endCenter - startCenter));
  });
  const stopDragging = () => { isDragging = false; whiteOrb.classList.remove("is-grabbing"); };
  whiteOrb.addEventListener("pointerup", stopDragging);
  whiteOrb.addEventListener("pointercancel", stopDragging);
  whiteOrb.addEventListener("lostpointercapture", stopDragging);
  whiteOrb.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 0.1 : 0.025;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); moveOrb(progress + step); }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); moveOrb(progress - step); }
    if (event.key === "Home") { event.preventDefault(); moveOrb(0); }
    if (event.key === "End") { event.preventDefault(); moveOrb(1); }
  });
}
