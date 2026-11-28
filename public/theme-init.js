(function () {
  try {
    var theme = localStorage.getItem("tailcheck_theme");
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    }
  } catch {}
})();
