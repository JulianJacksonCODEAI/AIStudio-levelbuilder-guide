/* Open a closed info box when a link points at it,
   for example level-settings/#when-a-save-is-blocked */
(function () {
  "use strict";
  function openLinkedBox() {
    var id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    var box = document.getElementById(id);
    if (box && box.tagName === "DETAILS" && !box.open) {
      box.open = true;
      box.scrollIntoView();
    }
  }
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(openLinkedBox);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", openLinkedBox);
  } else {
    openLinkedBox();
  }
  window.addEventListener("hashchange", openLinkedBox);
})();
