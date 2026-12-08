// Lets the header hide the mobile menu before first paint (site.js wires the button).
document.documentElement.classList.add("js-nav");
(function () {
  "use strict";

  var storedTheme;
  try {
    storedTheme = localStorage.getItem("datavisards-theme");
  } catch (error) {
    storedTheme = null;
  }
  if (storedTheme !== "light" && storedTheme !== "dark") storedTheme = null;
  // Dark unless the visitor has chosen light with the toggle.
  document.documentElement.dataset.theme = storedTheme || "dark";
}());
