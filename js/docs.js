(function () {
  try {
    var s = JSON.parse(localStorage.getItem("ob-settings") || "{}");
    if (s.lang) document.documentElement.lang = s.lang;
  } catch (e) {}
})();
