const lightThemeButton = document.querySelector("#theme-light");
const darkThemeButton = document.querySelector("#theme-dark");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  lightThemeButton.setAttribute("aria-pressed", String(theme === "light"));
  darkThemeButton.setAttribute("aria-pressed", String(theme === "dark"));
}

if (lightThemeButton && darkThemeButton) {
  lightThemeButton.addEventListener("click", () => setTheme("light"));
  darkThemeButton.addEventListener("click", () => setTheme("dark"));
  setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
}
