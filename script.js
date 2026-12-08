const button = document.querySelector("#memoryButton");
const hint = document.querySelector("#buttonHint");

button.addEventListener("click", () => {
  const isLit = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(isLit));
  document.body.classList.toggle("light-mode", isLit);
  button.querySelector(".button-label").textContent = isLit ? "灯りを胸にしまう" : "夜に灯りをともす";
  hint.textContent = isLit ? "夜が、少しやわらぎました。" : "押すと、夜の色が少し変わります。";
});
