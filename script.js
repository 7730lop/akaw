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
