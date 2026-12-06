/* =============================================================
   SIGED® App · Acceso directo a la web online
   - Guarda la dirección de la plataforma web que informa el
     servidor (campo webUrl de ping / login / sesion), así queda
     disponible aunque después no haya conexión.
   - Muestra «Ingresar a SIGED web» en el ingreso, en el menú y como tarjeta
     en el panel principal.
   - Si el servidor todavía no informó la dirección, usa la del
     servidor de la app (Configuración / config.js): la web online
     y la app comparten la misma implementación de Apps Script.
   - Atajo del ícono de la app: index.html?abrir=web
   - Si la app no usa fetch, llamar a SIGEDWebOnline.guardar(url).
============================================================= */
(function () {
  "use strict";

  var KEY = "siged_web_url";
  var HOST_SERVIDOR = /(^|\.)script\.google(usercontent)?\.com$/;
  var timerAviso = null;

  function valida(u) {
    try {
      var x = new URL(String(u || "").trim());
      return x.protocol === "https:" ? x.href : "";
    } catch (e) { return ""; }
  }

  /* Dirección del servidor de la app (la misma implementación sirve la web) */
  function urlServidor() {
    var u = "";
    try { u = localStorage.getItem("sigedApp.apiUrl") || ""; } catch (e) {}
    if (!u && self.SIGED_APP_CONFIG) u = self.SIGED_APP_CONFIG.API_URL || "";
    return valida(u);
  }

  /* Orden: meta manual → la que informó el servidor → la del servidor de la app */
  function leer() {
    var meta = document.querySelector('meta[name="siged-web-url"]');
    var u = valida(meta && meta.content);
    if (u) return u;
    try { u = valida(localStorage.getItem(KEY)); } catch (e) { u = ""; }
    return u || urlServidor();
  }

  function aviso(txt) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = txt;
    t.hidden = false;
    clearTimeout(timerAviso);
    timerAviso = setTimeout(function () { t.hidden = true; }, 3500);
  }

  function refrescar() {
    var hay = !!leer();
    ["lgWeb", "lgWebPunto", "mnWeb", "grupoWeb"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = !hay;
    });
  }

  function guardar(url) {
    var v = valida(url);
    if (!v) return;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    refrescar();
  }

  function abrir() {
    var u = leer();
    if (!u) {
      aviso("Todavía no se conoce la dirección de SIGED web. Ingresá una vez con conexión.");
      return;
    }
    if (navigator.onLine === false) {
      aviso("Necesitás conexión a internet para ingresar a SIGED web.");
      return;
    }
    window.open(u, "_blank", "noopener");
  }

  function ligar(id) {
    var b = document.getElementById(id);
    if (!b) return;
    b.addEventListener("click", function (ev) {
      ev.preventDefault();
      var menu = document.getElementById("menuFlot");
      if (menu) menu.hidden = true;
      abrir();
    });
  }

  /* Aprende la URL de las respuestas del servidor (ping, login, sesion) */
  if (typeof window.fetch === "function") {
    var fetchOriginal = window.fetch;
    window.fetch = function () {
      return fetchOriginal.apply(window, arguments).then(function (resp) {
        try {
          var host = "";
          try { host = new URL(resp.url).hostname; } catch (e) {}
          if (HOST_SERVIDOR.test(host)) {
            resp.clone().json().then(function (j) {
              if (j && j.webUrl) guardar(j.webUrl);
            }).catch(function () {});
          }
        } catch (e) {}
        return resp;
      });
    };
  }

  window.SIGEDWebOnline = { guardar: guardar, abrir: abrir, url: leer };

  ligar("lgWeb");
  ligar("mnWeb");
  ligar("btnWebInicio");

  function arrancar() {
    refrescar();

    /* Atajo del ícono: index.html?abrir=web */
    try {
      var q = new URLSearchParams(location.search);
      if (q.get("abrir") === "web") {
        var u = leer();
        if (u && navigator.onLine !== false) { location.replace(u); return; }
        history.replaceState(null, "", location.pathname);
        setTimeout(abrir, 800);
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
