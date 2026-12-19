/* Macho Mechs: machomechs.com. Vanilla JS, no trackers, no cookies, no third parties. */

/* ════════════════════════════════════════════════════════════════════
   STORE LINKS: the one place to put real store URLs.
   Leave a value as "" and its button stays "Coming soon" (no link).
   Paste the store page URL and every button for that store on the site
   becomes a link with the label you set here.
   ════════════════════════════════════════════════════════════════════ */
var STORE_LINKS = {
  steam:   { url: "", label: "Wishlist" },   // Steam (use "Buy now" once it is out)
  epic:    { url: "", label: "Wishlist" },   // Epic Games Store
  xbox:    { url: "", label: "Wishlist" }    // Xbox (Microsoft Store)
};

(function () {
  "use strict";

  /* Store buttons: <li class="store" data-store="steam" data-name="Steam"><span><img class="badge" alt="Coming soon on Steam"><small>Coming soon</small></span></li>
     With a URL set, the whole badge becomes the link and "Coming soon" becomes the label. */
  document.querySelectorAll(".store[data-store]").forEach(function (li) {
    var cfg = STORE_LINKS[li.getAttribute("data-store")];
    var span = li.querySelector("span");
    if (!cfg || !cfg.url || !span) return;
    var label = cfg.label || "Get it";
    var a = document.createElement("a");
    a.href = cfg.url;
    a.rel = "noopener";
    a.innerHTML = span.innerHTML;
    a.querySelector("small").textContent = label;
    var img = a.querySelector("img");
    if (img) img.alt = label + " on " + (li.getAttribute("data-name") || "");
    li.replaceChild(a, span);
  });

  /* Gallery lightbox: links still open the full picture without JS. */
  var dialog = document.getElementById("lightbox");
  var links = Array.prototype.slice.call(document.querySelectorAll(".gallery a"));
  if (!dialog || typeof dialog.showModal !== "function" || !links.length) return;

  var img = dialog.querySelector("img");
  var cap = dialog.querySelector("p");
  var current = 0;

  function show(i) {
    current = (i + links.length) % links.length;
    var a = links[current];
    var thumb = a.querySelector("img");
    var fig = a.closest("figure");
    img.src = a.getAttribute("href");
    img.alt = thumb ? thumb.alt : "";
    cap.textContent = fig && fig.querySelector("figcaption") ? fig.querySelector("figcaption").textContent : "";
  }

  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      show(i);
      dialog.showModal();
    });
  });

  dialog.querySelector(".lb-close").addEventListener("click", function () { dialog.close(); });
  dialog.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  dialog.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", function () {
    if (links[current]) links[current].focus();
  });
})();
