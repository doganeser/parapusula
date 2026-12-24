/* Ekran görüntüsü şeritleri: masaüstünde ok düğmeleri ve konum noktaları. Telefonda parmakla kaydırma aynı kalır. */
(function () {
  var azHareket = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function davranis() { return azHareket ? "auto" : "smooth"; }

  function kur(serit, sira) {
    var kareler = Array.prototype.slice.call(serit.querySelectorAll("figure"));
    if (kareler.length < 2) return;
    var kap = document.createElement("div");
    kap.className = "gal";
    serit.parentNode.insertBefore(kap, serit);
    kap.appendChild(serit);
    serit.id = serit.id || "goruntuler-" + sira;
    serit.setAttribute("tabindex", "0");
    serit.setAttribute("role", "region");
    serit.setAttribute("aria-label", "Ekran görüntüleri");

    function dugme(sinif, etiket, ok) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "gal-ok " + sinif;
      d.setAttribute("aria-label", etiket);
      d.setAttribute("aria-controls", serit.id);
      d.innerHTML = '<span aria-hidden="true">' + ok + "</span>";
      kap.appendChild(d);
      return d;
    }
    var geri = dugme("geri", "Önceki görüntü", "‹");
    var ileri = dugme("ileri", "Sonraki görüntü", "›");

    var noktalar = document.createElement("div");
    noktalar.className = "gal-noktalar";
    var nler = kareler.map(function (k, i) {
      var n = document.createElement("button");
      n.type = "button";
      n.setAttribute("aria-label", (i + 1) + ". görüntüye git");
      n.setAttribute("aria-controls", serit.id);
      n.addEventListener("click", function () { git(i); });
      noktalar.appendChild(n);
      return n;
    });
    kap.parentNode.insertBefore(noktalar, kap.nextSibling);

    function bas() { return kareler[0].offsetLeft; }
    function konum(i) { return kareler[i].offsetLeft - bas(); }
    function simdiki() {
      var x = serit.scrollLeft, en = 0, fark = Infinity;
      if (x + serit.clientWidth >= serit.scrollWidth - 2) return kareler.length - 1;
      kareler.forEach(function (k, i) { var f = Math.abs(konum(i) - x); if (f < fark) { fark = f; en = i; } });
      return en;
    }
    function git(i) {
      i = Math.max(0, Math.min(kareler.length - 1, i));
      serit.scrollTo({ left: konum(i), behavior: davranis() });
    }
    function guncelle() {
      var tasar = serit.scrollWidth > serit.clientWidth + 2;
      kap.classList.toggle("tasar", tasar);
      noktalar.hidden = !tasar;
      if (!tasar) return;
      var s = simdiki();
      geri.disabled = serit.scrollLeft <= 2;
      ileri.disabled = serit.scrollLeft + serit.clientWidth >= serit.scrollWidth - 2;
      nler.forEach(function (n, i) {
        if (i === s) n.setAttribute("aria-current", "true"); else n.removeAttribute("aria-current");
      });
    }
    geri.addEventListener("click", function () { git(simdiki() - 1); });
    ileri.addEventListener("click", function () { git(simdiki() + 1); });
    serit.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); git(simdiki() - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); git(simdiki() + 1); }
    });
    var bekle;
    serit.addEventListener("scroll", function () { cancelAnimationFrame(bekle); bekle = requestAnimationFrame(guncelle); }, { passive: true });
    window.addEventListener("resize", guncelle);
    window.addEventListener("load", guncelle);
    guncelle();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".shots"), kur);
})();
