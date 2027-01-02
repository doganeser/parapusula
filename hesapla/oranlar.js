/* ParaPusula hesaplayıcı oranları. Her ay TCMB tablosuna göre güncellenir.
   Kaynaklar: TCMB "Kredi Kartı İşlemlerinde Uygulanacak Azami Faiz Oranları" sayfası,
   BDDK 19.11.2026 tarihli 11605 sayılı karar (asgari ödeme),
   TCMB tebliğ değişikliği (Resmi Gazete 18.12.2026): 1 Ocak 2027'den itibaren dönem borcu dilimleri 40.000 / 200.000 TL.
   Bu dosya hiçbir yere veri göndermez. */
var PP_ORANLAR = {
  // Aylık azami oranlar (TL alışveriş). En yenisi en sonda.
  aylar: [
    { ay: "2026-12", ad: "Aralık 2026", akdi: [3.08, 3.58, 4.08], gecikme: [3.38, 3.88, 4.38] },
    { ay: "2027-01", ad: "Ocak 2027", akdi: [3.08, 3.58, 4.08], gecikme: [3.38, 3.88, 4.38] }
  ],
  // Dönem borcu dilimleri (alt ve üst eşik), yürürlük tarihine göre.
  esikler: [
    { baslangic: "2026-01", alt: 30000, ust: 180000 },
    { baslangic: "2027-01", alt: 40000, ust: 200000 }
  ],
  // BDDK asgari ödeme oranları (kart limitine göre).
  asgari: [ { limitEnFazla: 100000, oran: 20 }, { limitEnFazla: 200000, oran: 30 }, { limitEnFazla: Infinity, oran: 40 } ],
  vergi: { kkdf: 15, bsmv: 15 },
  kontrolTarihi: "2 Ocak 2027"
};

var PP = (function () {
  var AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  function buAy() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
  function ayAdi(k) { var p = k.split("-"); return AYLAR[+p[1] - 1] + " " + p[0]; }
  function donem() {
    var k = buAy(), secilen = PP_ORANLAR.aylar[0];
    PP_ORANLAR.aylar.forEach(function (a) { if (a.ay <= k) secilen = a; });
    var esik = PP_ORANLAR.esikler[0];
    PP_ORANLAR.esikler.forEach(function (e) { if (e.baslangic <= k) esik = e; });
    return { oran: secilen, esik: esik, eski: secilen.ay < k, buAyAdi: ayAdi(k) };
  }
  function dilim(borc, esik) { return borc < esik.alt ? 0 : (borc <= esik.ust ? 1 : 2); }
  function asgariOran(limit) { for (var i = 0; i < PP_ORANLAR.asgari.length; i++) { if (limit <= PP_ORANLAR.asgari[i].limitEnFazla) return PP_ORANLAR.asgari[i].oran; } return 40; }
  var tl = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
  function para(x) { return tl.format(Math.round(x)) + " ₺"; }
  function yuzde(x) { return "%" + String(x).replace(".", ","); }
  function sayi(el) { var v = String(el.value).replace(/\./g, "").replace(/\s/g, "").replace(",", "."); var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }
  function ondalik(el) { var n = parseFloat(String(el.value).replace(/\s/g, "").replace(",", ".")); return isFinite(n) && n > 0 ? n : 0; }
  function binlik(el) {
    el.addEventListener("input", function () {
      var ham = el.value.replace(/[^\d]/g, "");
      el.value = ham ? tl.format(+ham) : "";
    });
  }
  function esikMetni(e) { return tl.format(e.alt) + " ₺ ve " + tl.format(e.ust) + " ₺"; }
  return { donem: donem, dilim: dilim, asgariOran: asgariOran, para: para, yuzde: yuzde, sayi: sayi, ondalik: ondalik, binlik: binlik, esikMetni: esikMetni, tl: tl };
})();
