/* =============================================================
   SIGED® App · aplicación principal
============================================================= */
(function () {
  "use strict";

  var C = SIGEDCore;
  var MODULOS = self.SIGED_APP_MODULOS || [];
  var $ = function (id) { return document.getElementById(id); };
  var moduloActual = null;
  var instalar = null;

  /* ---------------- íconos ---------------- */
  var P = {
    asistencia: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
    libro: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M8 7h8M8 11h6"/>',
    ruta: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
    notas: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    ficha: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2.5"/><path d="M5.5 16.5c.8-1.6 2-2.5 3.5-2.5s2.7.9 3.5 2.5M15 9h3M15 13h3"/>',
    entrevista: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    matricula: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    previas: '<path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="9"/>',
    registro: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    observacion: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    licencia: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 15l2 2 4-4"/>',
    agenda: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M7 14h4M7 18h7"/>',
    firma: '<path d="M3 21c3-1 4-4 6-4s1 3 4 3 3-2 5-2"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4z"/>',
    personal: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>',
    nube: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="m9 14 3-3 3 3M12 11v8"/>',
    "nube-off": '<path d="M22.61 16.95A5 5 0 0 0 18 10h-1.26a8 8 0 0 0-7.05-6M5 5a8 8 0 0 0 4 15h9a5 5 0 0 0 1.7-.3M1 1l22 22"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    escuela: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
    volver: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    sync: '<path d="M21 2v6h-6M3 22v-6h6"/><path d="M21 13a9 9 0 0 1-15.36 6.36L3 16M3 11a9 9 0 0 1 15.36-6.36L21 8"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    salir: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    descarga: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    ojo: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    ojoNo: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>'
  };
  function svg(n) {
    return '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.info) + "</svg>";
  }
  function pintarIconos(raiz) {
    (raiz || document).querySelectorAll("[data-ico]").forEach(function (el) { el.outerHTML = svg(el.getAttribute("data-ico")); });
  }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- utilidades de interfaz ---------------- */
  var tToast = null;
  function toast(msg, tipo) {
    var t = $("toast");
    t.className = "toast " + (tipo || "");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(tToast);
    tToast = setTimeout(function () { t.hidden = true; }, 4200);
  }

  function modal(titulo, html, botones) {
    $("mdTitulo").textContent = titulo;
    $("mdCuerpo").innerHTML = html;
    var pie = $("mdPie");
    pie.innerHTML = "";
    (botones || []).forEach(function (b) {
      var el = document.createElement("button");
      el.className = "btn " + (b.clase || "btn-sec");
      el.textContent = b.texto;
      el.onclick = b.accion || cerrarModal;
      pie.appendChild(el);
    });
    $("modal").hidden = false;
  }
  function cerrarModal() { $("modal").hidden = true; }

  function mostrar(vista) {
    ["vLogin", "vInicio", "vModulo"].forEach(function (v) { $(v).hidden = v !== vista; });
    document.body.classList.toggle("en-modulo", vista === "vModulo");
    $("menuFlot").hidden = true;
  }

  function normRol(r) {
    return String(r || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\./g, "").trim();
  }

  /* ---------------- estado de conexión ---------------- */
  var enLinea = navigator.onLine;
  function pintarEstado() {
    ["estadoRed", "estadoRed2"].forEach(function (id) {
      var el = $(id);
      el.classList.toggle("off", !enLinea);
      el.querySelector("b").textContent = enLinea ? "En línea" : "Sin conexión";
      el.title = enLinea ? "Conectado al servidor" : "Sin conexión: los cambios se guardan en el equipo";
    });
    $("avisoOffline").hidden = enLinea;
  }
  function setEnLinea(v) {
    var antes = enLinea;
    enLinea = v;
    pintarEstado();
    if (v && !antes) sincronizar(true);
  }

  /* ---------------- cola ---------------- */
  function contarCola() {
    var s = C.sesion();
    if (!s) return Promise.resolve(0);
    return SIGEDDB.colaListar().then(function (l) {
      var mios = l.filter(function (x) { return x.usuario === s.usuario; });
      var n = mios.length;
      var num = $("numCola");
      num.textContent = n;
      num.hidden = !n;
      var porMod = {};
      mios.forEach(function (x) { porMod[x.modulo] = (porMod[x.modulo] || 0) + 1; });
      document.querySelectorAll(".card[data-mod]").forEach(function (c) {
        var p = c.querySelector(".pend");
        var k = porMod[c.getAttribute("data-mod")] || 0;
        if (k) {
          if (!p) { p = document.createElement("span"); p.className = "pend"; c.appendChild(p); }
          p.textContent = k + (k === 1 ? " pendiente" : " pendientes");
        } else if (p) p.remove();
      });
      return n;
    });
  }

  var nombreMod = function (id) {
    var m = MODULOS.find(function (x) { return x.id === id; });
    return m ? m.titulo : id;
  };

  function verCola() {
    var s = C.sesion();
    SIGEDDB.colaListar().then(function (l) {
      l = l.filter(function (x) { return x.usuario === s.usuario; });
      var html = l.length ? "" : '<div class="vacio">No hay cambios pendientes. Todo está enviado.</div>';
      l.forEach(function (x) {
        var f = new Date(x.ts).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
        html += '<div class="cola-item' + (x.estado === "error" ? " error" : "") + '" data-id="' + esc(x.id) + '">' +
          "<b>" + esc(nombreMod(x.modulo)) + "</b>" +
          "<small>" + (x.escuelaNombre ? esc(x.escuelaNombre) + " · " : "") + "cargado el " + esc(f) + "</small>" +
          (x.estado === "error" ? '<div class="err">No se pudo enviar: ' + esc(x.error) + "</div>" : "<small>" + (x.escuela === C.idEscuela(s) ? "Pendiente de envío" : x.escuela ? "Se envía al entrar en esa escuela" : "Cargado con la versión anterior: revisá que sea de la escuela abierta y tocá «Enviar acá»") + "</small>") +
          '<div class="acc">' +
          (x.estado === "error" && x.escuela === C.idEscuela(s) || !x.escuela ? '<button class="btn btn-sec btn-chico" data-acc="reintentar">' + (x.escuela ? "Reintentar" : "Enviar acá") + "</button>" : "") +
          '<button class="btn btn-rojo btn-chico" data-acc="descartar">Descartar</button></div></div>';
      });
      modal("Cambios pendientes de envío", html, [
        { texto: "Cerrar" },
        { texto: "Enviar ahora", clase: "btn-prim", accion: function () { cerrarModal(); sincronizar(false); } }
      ]);
      $("mdCuerpo").onclick = function (ev) {
        var b = ev.target.closest("button[data-acc]");
        if (!b) return;
        var id = b.closest(".cola-item").getAttribute("data-id");
        var it = l.find(function (x) { return x.id === id; });
        if (!it) return;
        if (b.getAttribute("data-acc") === "descartar") {
          if (!confirm("¿Descartar este cambio? No se va a enviar al servidor y no se puede recuperar.")) return;
          SIGEDDB.colaBorrar(id).then(function () { contarCola(); verCola(); });
        } else {
          it.estado = "pendiente"; it.error = "";
          if (!it.escuela) { it.escuela = C.idEscuela(s); it.escuelaNombre = (s.escuela && s.escuela.nombre) || ""; }
          SIGEDDB.colaActualizar(it).then(function () { cerrarModal(); sincronizar(false); });
        }
      };
    });
  }

  var tSync = null;
  function sincronizar(silencioso) {
    if (!C.sesion()) return Promise.resolve();
    return C.sincronizar().then(function (r) {
      contarCola();
      if (r.sesion) { pedirReingreso(); return; }
      if (!silencioso || r.enviados || r.errores) {
        if (r.enviados && !r.errores) toast(r.enviados === 1 ? "Se envió 1 cambio pendiente." : "Se enviaron " + r.enviados + " cambios pendientes.", "ok");
        else if (r.errores) toast(r.errores + (r.errores === 1 ? " cambio no se pudo enviar." : " cambios no se pudieron enviar.") + " Revisalos en «Cambios pendientes».", "err");
        else if (!silencioso) toast(r.pendientes ? "Sin conexión: quedan " + r.pendientes + " cambios por enviar." : "Todo está sincronizado.", r.pendientes ? "" : "ok");
      }
    });
  }

  /* ---------------- menú de módulos ---------------- */
  function modulosPermitidos(s) {
    if (Array.isArray(s.modulos)) {
      return MODULOS.filter(function (m) { return s.modulos.indexOf(m.id) >= 0; });
    }
    var roles = [s.rol].concat(s.roles || []).map(normRol);
    var admin = roles.indexOf("administrador") >= 0;
    return MODULOS.filter(function (m) {
      return admin || m.roles.some(function (r) { return roles.indexOf(r) >= 0; });
    });
  }

  function pintarInicio() {
    var s = C.sesion();
    var rol = String(s.rol || "");
    var e = s.escuela || {};
    $("cabEscuela").textContent = e.nombre || "SIGED®";
    $("pie").innerHTML = "<b>SIGED®</b> · " + esc([e.nombre, e.lugar].filter(Boolean).join(" · ") || "Sistema Integral de Gestión Educativa Digital");
    $("mnEscuela").hidden = $("btnEscuela").hidden = (s.escuelas || []).length < 2;
    $("cabUsuario").textContent = (s.nombre || s.usuario) + (rol ? " · " + rol.charAt(0).toUpperCase() + rol.slice(1) : "");
    var mods = modulosPermitidos(s);
    var grupos = {};
    var orden = [];
    mods.forEach(function (m) {
      if (!grupos[m.grupo]) { grupos[m.grupo] = []; orden.push(m.grupo); }
      grupos[m.grupo].push(m);
    });
    var html = "";
    if (!s.escuela) html = '<div class="vacio">Tu usuario todavía no tiene escuelas asignadas. Las asigna el administrador general.</div>';
    else if (!mods.length) html = '<div class="vacio">Tu usuario no tiene módulos para usar sin conexión en esta escuela. Entrá a SIGED desde el navegador.</div>';
    if (s.escuela) orden.forEach(function (g) {
      html += '<div class="grupo"><h2>' + esc(g) + '</h2><div class="tarjetas">';
      grupos[g].forEach(function (m) {
        html += '<button class="card" data-mod="' + esc(m.id) + '">' +
          '<span class="ico">' + svg(m.icono) + "</span>" +
          "<span><b>" + esc(m.titulo) + "</b><small>" + esc(m.sub) + "</small></span></button>";
      });
      html += "</div></div>";
    });
    $("grupos").innerHTML = html;
    $("grupos").onclick = function (ev) {
      var c = ev.target.closest(".card[data-mod]");
      if (c) abrirModulo(c.getAttribute("data-mod"));
    };
    mostrar("vInicio");
    pintarEstado();
    contarCola();
  }

  function abrirModulo(id) {
    var m = MODULOS.find(function (x) { return x.id === id; });
    if (!m) return;
    moduloActual = m;
    $("modTitulo").textContent = m.titulo;
    $("modSub").textContent = m.sub;
    $("modFrame").src = "modulos/abrir.html?m=" + encodeURIComponent(m.id) + "&e=" + encodeURIComponent(C.idEscuela(C.sesion()));
    mostrar("vModulo");
    pintarEstado();
    try { history.pushState({ m: id }, "", "#" + id); } catch (e) {}
  }

  function volverInicio() {
    moduloActual = null;
    $("modFrame").src = "about:blank";
    pintarInicio();
    try { if (location.hash) history.replaceState(null, "", location.pathname); } catch (e) {}
  }

  window.addEventListener("popstate", function () {
    if (moduloActual) volverInicio();
  });

  /* ---------------- ingreso ---------------- */
  function pintarLogin(mensaje) {
    var s = C.sesion();
    var ultimo = null;
    try { ultimo = JSON.parse(localStorage.getItem("sigedApp.ultimo") || "null"); } catch (e) {}
    if (ultimo && ultimo.usuario && !$("lgUsuario").value) $("lgUsuario").value = ultimo.usuario;
    var off = $("lgOffline");
    if (ultimo && ultimo.token && ultimo.porEscuela) {
      off.hidden = false;
      off.textContent = "Seguir sin conexión como " + ultimo.usuario;
    } else off.hidden = true;
    var av = $("loginAviso");
    if (mensaje) { av.textContent = mensaje; av.hidden = false; } else av.hidden = true;
    $("loginMsg").textContent = "";
    $("loginMsg").className = "msg";
    mostrar("vLogin");
    if (!s) setTimeout(function () { ($("lgUsuario").value ? $("lgClave") : $("lgUsuario")).focus(); }, 50);
  }

  var VIEJO = "La app está conectada a una versión anterior de SIGED. Tocá «Configuración» y cargá la dirección /exec nueva de SIGED (principal).";
  function ingresar(ev) {
    ev.preventDefault();
    var u = $("lgUsuario").value.trim(), c = $("lgClave").value;
    var msg = $("loginMsg");
    if (!u || !c) { msg.className = "msg err"; msg.textContent = "Completá usuario y contraseña."; return; }
    if (!C.apiUrl()) { configurar(true); return; }
    var b = $("lgEntrar");
    b.disabled = true; b.textContent = "Ingresando…";
    msg.className = "msg"; msg.textContent = "";
    C.post({ accion: "login", usuario: u, clave: c }).then(function (r) {
      b.disabled = false; b.textContent = "Ingresar";
      if (!r || !r.ok) {
        msg.className = "msg err"; msg.textContent = (r && r.msg) || "No se pudo ingresar.";
        // ¿La app quedó conectada al SIGED anterior, que no tiene usuarios generales?
        C.post({ accion: "ping" }).then(function (x) { if (x && x.ok && !x.app) msg.textContent = VIEJO; }, function () {});
        return;
      }
      if (!r.app) { msg.className = "msg err"; msg.textContent = VIEJO; return; }
      if (r.forzarCambio) { cambiarClave(r.token, u); return; }
      entrar(r);
    }, function (e) {
      b.disabled = false; b.textContent = "Ingresar";
      msg.className = "msg err";
      msg.textContent = e && e.esRed
        ? "No hay conexión con el servidor. Para ingresar por primera vez necesitás internet."
        : (e && e.message) || "No se pudo ingresar.";
    });
  }

  /* ---------------- sesión y escuelas ---------------- */
  function guardarIngreso(r) {
    var antes = C.sesion() || {}, ult = {};
    try { ult = JSON.parse(localStorage.getItem("sigedApp.ultimo") || "{}") || {}; } catch (e) {}
    var de = antes.usuario === r.usuario ? antes : ult.usuario === r.usuario ? ult : {};
    var s = {
      token: r.token || antes.token, usuario: r.usuario, nombre: r.nombre || de.nombre || "", ts: Date.now(),
      escuelas: (r.escuelas || de.escuelas || []).map(function (e) { return { id: e.id, nombre: e.nombre, lugar: e.lugar }; }),
      porEscuela: de.porEscuela || {}
    };
    var d = { escuela: r.escuela ? { id: r.escuela.id, nombre: r.escuela.nombre, lugar: r.escuela.lugar } : null,
      rol: r.rol, roles: r.roles || [], modulos: r.modulos || [], cursos: r.cursos || [], textos: r.textos || {} };
    if (d.escuela) s.porEscuela[d.escuela.id] = d;     // para volver a esta escuela sin conexión
    Object.assign(s, d);
    C.setSesion(s);
    try { localStorage.setItem("sigedApp.ultimo", JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function entrar(r) {
    var primera = !localStorage.getItem("sigedApp.eligio." + r.usuario);
    guardarIngreso(r);
    $("lgClave").value = "";
    setEnLinea(true);
    pintarInicio();
    if ((r.escuelas || []).length > 1 && primera) elegir(); else sincronizar(true);
  }

  function elegir() {
    var s = C.sesion(), act = C.idEscuela(s);
    SIGEDDB.colaListar().then(function (l) {
      modal("Elegí la escuela", (s.escuelas || []).map(function (e) {
        var n = l.filter(function (x) { return x.usuario === s.usuario && x.escuela === e.id; }).length;
        var falta = !enLinea && !s.porEscuela[e.id];
        return '<button class="esc-item' + (e.id === act ? " on" : "") + '" data-e="' + esc(e.id) + '"' + (falta ? " disabled" : "") + "><b>" + esc(e.nombre) + "</b><small>" + esc(e.lugar || "") +
          (n ? " · " + n + (n === 1 ? " cambio por enviar" : " cambios por enviar") : "") + (falta ? " · necesita conexión la primera vez" : "") + "</small></button>";
      }).join(""), []);
      $("mdCuerpo").onclick = function (ev) { var b = ev.target.closest("[data-e]"); if (b) irAEscuela(b.dataset.e, b); };
    });
  }
  function irAEscuela(id, b) {
    var s = C.sesion();
    try { localStorage.setItem("sigedApp.eligio." + s.usuario, "1"); } catch (e) {}
    var local = function () {
      var d = s.porEscuela[id];
      if (!d) { toast("Para entrar por primera vez a esa escuela necesitás conexión.", "err"); return; }
      guardarIngreso(Object.assign({ token: s.token, usuario: s.usuario, escuelas: s.escuelas }, d));
      cerrarModal(); pintarInicio();
    };
    if (!enLinea) return local();
    b.disabled = true;
    // Primero termina de enviarse lo de la escuela abierta
    C.sincronizar().then(function () { return C.post({ accion: "elegirEscuela", token: s.token, escuela: id }); }).then(function (r) {
      if (!r || !r.ok) { b.disabled = false; if (r && /sesi[oó]n/i.test(r.msg || "")) return pedirReingreso(); toast((r && r.msg) || "No se pudo abrir la escuela.", "err"); return; }
      guardarIngreso(r); cerrarModal(); pintarInicio(); sincronizar(true);
    }, function (e) { b.disabled = false; if (e && e.esRed) { setEnLinea(false); local(); } else toast(e.message, "err"); });
  }

  /* Primer ingreso: cambia la contraseña inicial sin salir de la app */
  function cambiarClave(tk, usuario) {
    modal("Cambiá tu contraseña",
      '<p style="margin-top:0">Es tu primer ingreso. Elegí una contraseña propia, de al menos 6 caracteres.</p>' +
      '<label for="ccA">Contraseña nueva</label><input id="ccA" type="password" autocomplete="new-password">' +
      '<label for="ccB">Repetila</label><input id="ccB" type="password" autocomplete="new-password"><div id="ccMsg" class="msg"></div>',
      [{ texto: "Cancelar" }, { texto: "Guardar e ingresar", clase: "btn-prim", accion: function () {
        var a = $("ccA").value, m = $("ccMsg"), btn = this, mal = function (t) { m.className = "msg err"; m.textContent = t; btn.disabled = false; };
        if (a.length < 6) return mal("Tiene que tener al menos 6 caracteres.");
        if (a !== $("ccB").value) return mal("Las contraseñas no coinciden.");
        btn.disabled = true;
        C.post({ accion: "cambiarClave", token: tk, clave: a }).then(function (r) {
          if (!r || !r.ok) return mal((r && r.msg) || "No se pudo cambiar.");
          return C.post({ accion: "login", usuario: usuario, clave: a }).then(function (x) {
            if (!x || !x.ok) return mal((x && x.msg) || "Contraseña cambiada. Ingresá de nuevo.");
            cerrarModal(); entrar(x); toast("Contraseña cambiada.", "ok");
          });
        }).catch(function (e) { mal(e.esRed ? "Sin conexión. Probá de nuevo." : e.message); });
      } }]);
    setTimeout(function () { $("ccA").focus(); }, 50);
  }

  /* ---------------- descargar para trabajar sin conexión ---------------- */
  function preparar() {
    if (!enLinea) { toast("Para descargar los datos necesitás conexión.", "err"); return; }
    var s = C.sesion(), ids = modulosPermitidos(s).map(function (m) { return m.id; }), anio = String(new Date().getFullYear()), dia = new Date(), tareas = [], hechos = 0, fallas = 0;
    var iso = dia.getFullYear() + "-" + ("0" + (dia.getMonth() + 1)).slice(-2) + "-" + ("0" + dia.getDate()).slice(-2);
    var pide = function (mod, fn, a) { return function () { return C.llamar(mod, fn, a).then(function (r) { if (!r || r.offline || (r.resultado && r.resultado.ok === false)) fallas++; return r && r.resultado; }, function () { fallas++; }); }; };
    var tk = { token: s.token };
    modal("Descargando datos…", '<p style="margin-top:0">Se guardan en este equipo los datos de <b>' + esc((s.escuela || {}).nombre || "") + '</b>. No cierres la app.</p><div class="barra"><i id="prBarra"></i></div><p id="prTxt" class="nota-offline"></p>', []);
    var previo = ids.indexOf("asistenciaDocente") < 0 ? Promise.resolve() : pide("asistenciaDocente", "apiAsistenciaGetFormulario", [Object.assign({}, tk)])().then(function (r) {
      var v = {}, d = (r && r.data) || {};
      (d.asignaciones || []).forEach(function (x) {
        var c = String(x.curso || "").trim(), a = String(x.asignatura || "").trim(); if (!c || !a || v[c + a]) return; v[c + a] = 1;
        tareas.push(pide("asistenciaDocente", "apiAsistenciaCargar", [{ curso: c, asignatura: a, ciclo: String(d.ciclo || anio), fecha: iso, token: s.token }]));
      });
    });
    previo.then(function () {
      if (ids.indexOf("parteDiario") >= 0) {
        return pide("parteDiario", "api_listarCursosPorCiclo", [anio])().then(function (r) {
          ((r && r.cursos && r.cursos.length ? r.cursos : s.cursos) || []).forEach(function (c) { tareas.push(pide("parteDiario", "api_prepararCarga", [iso, anio, c])); });
        });
      }
    }).then(function () {
      if (ids.indexOf("supervision") >= 0 && s.escuela) {
        tareas.push(pide("supervision", "supInicio", [s.token]), pide("supervision", "supIndicadores", [s.token, s.escuela.id, anio, false]));
        MODULOS.forEach(function (m) {
          if (m.id === "supervision" || m.archivo !== "supervision.html" || ids.indexOf(m.id) < 0) return;
          tareas.push(pide(m.id, "supInicio", [s.token]), pide(m.id, "supConsulta", [s.token, s.escuela.id, anio, m.modo.slice(7), false]));
        });
      }
      var total = tareas.length, sig = function () {
        var t = tareas.shift(); if (!t) return Promise.resolve();
        return t().then(function () { hechos++; var b = $("prBarra"); if (b) { b.style.width = Math.round(hechos * 100 / total) + "%"; $("prTxt").textContent = hechos + " de " + total; } return sig(); });
      };
      return Promise.all([sig(), sig()]).then(function () {
        modal(fallas ? "Descarga incompleta" : "Listo para trabajar sin conexión",
          total ? "<p style=\"margin-top:0\">" + (fallas ? "No se pudieron descargar " + fallas + " de " + total + " listados. Podés volver a intentarlo." : "Los datos de esta escuela quedaron guardados en el equipo.") + "</p><p>Para las demás pantallas, abrí cada una una vez con conexión: queda guardado lo que ves.</p>"
            : "<p style=\"margin-top:0\">Tus módulos se guardan al abrirlos: entrá una vez a cada pantalla con conexión.</p>",
          [{ texto: "Entendido", clase: "btn-prim" }]);
      });
    });
  }

  function seguirSinConexion() {
    var u = null;
    try { u = JSON.parse(localStorage.getItem("sigedApp.ultimo") || "null"); } catch (e) {}
    if (!u) return;
    C.setSesion(u);
    pintarInicio();
    toast("Trabajando con los datos guardados en este equipo.");
  }

  var pidiendo = false;
  function pedirReingreso() {
    if (pidiendo) return;
    pidiendo = true;
    var s = C.sesion() || {};
    modal("Tu sesión venció",
      '<p style="margin-top:0">Por seguridad, la sesión dura unas horas. Ingresá tu contraseña para seguir y enviar los cambios pendientes. Lo que cargaste no se pierde.</p>' +
      "<label>Usuario</label><input id=\"rlUsuario\" value=\"" + esc(s.usuario || "") + "\" readonly>" +
      '<label for="rlClave">Contraseña</label><input id="rlClave" type="password" autocomplete="current-password">' +
      '<div id="rlMsg" class="msg"></div>',
      [{ texto: "Más tarde", accion: function () { pidiendo = false; cerrarModal(); } },
       { texto: "Ingresar", clase: "btn-prim", accion: reingresar }]);
    setTimeout(function () { var c = $("rlClave"); if (c) { c.focus(); c.onkeydown = function (e) { if (e.key === "Enter") reingresar(); }; } }, 50);
  }
  function reingresar() {
    var s = C.sesion() || {};
    var clave = $("rlClave").value;
    if (!clave) return;
    C.post({ accion: "login", usuario: s.usuario, clave: clave, escuela: C.idEscuela(s) }).then(function (r) {
      if (!r || !r.ok) { $("rlMsg").className = "msg err"; $("rlMsg").textContent = (r && r.msg) || "No se pudo ingresar."; return; }
      if (r.forzarCambio) { pidiendo = false; cambiarClave(r.token, s.usuario); return; }
      guardarIngreso(r);
      pidiendo = false;
      cerrarModal();
      toast("Sesión renovada.", "ok");
      if (moduloActual) abrirModulo(moduloActual.id); else pintarInicio();
      sincronizar(false);
    }, function () {
      $("rlMsg").className = "msg err"; $("rlMsg").textContent = "Sin conexión. Probá de nuevo cuando vuelva internet.";
    });
  }

  function cerrarSesion() {
    var s = C.sesion();
    SIGEDDB.colaListar().then(function (l) {
      var n = l.filter(function (x) { return s && x.usuario === s.usuario; }).length;
      if (!confirm(n ? "Tenés " + n + (n === 1 ? " cambio" : " cambios") + " sin enviar. Quedan en este equipo y se envían la próxima vez que ingreses. Los datos descargados se borran. ¿Cerrar sesión igual?"
        : "Se borran de este equipo los datos descargados. Para volver a ingresar vas a necesitar conexión. ¿Cerrar sesión?")) return;
      if (s) SIGEDDB.cacheLimpiarUsuario(s.usuario);
      if (s && s.token && enLinea) C.post({ accion: "salir", token: s.token }).catch(function () {});
      C.setSesion(null);
      try {
        var u = JSON.parse(localStorage.getItem("sigedApp.ultimo") || "null");
        if (u) localStorage.setItem("sigedApp.ultimo", JSON.stringify({ usuario: u.usuario }));
      } catch (e) {}
      moduloActual = null;
      $("modFrame").src = "about:blank";
      pintarLogin();
    });
  }

  /* ---------------- configuración ---------------- */
  function configurar(desdeLogin) {
    modal("Configuración",
      "<label for=\"cfUrl\">Dirección del servidor SIGED (URL /exec)</label>" +
      '<input id="cfUrl" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(C.apiUrl()) + '">' +
      '<p style="color:var(--txt2);font-size:13px">La da quien administra SIGED. Se guarda en este equipo.</p>' +
      '<div id="cfMsg" class="msg"></div>' +
      '<p style="color:var(--txt2);font-size:12.5px;margin-bottom:0">Versión ' + esc(self.SIGED_APP_CONFIG.VERSION) + "</p>",
      [{ texto: "Cancelar" },
       { texto: "Probar conexión", accion: function () {
          C.setApiUrl($("cfUrl").value);
          $("cfMsg").className = "msg"; $("cfMsg").textContent = "Probando…";
          C.post({ accion: "ping" }).then(function (r) {
            $("cfMsg").className = "msg " + (r && r.ok ? "ok" : "err");
            $("cfMsg").textContent = r && r.ok ? "Conexión correcta con " + (r.sistema || "SIGED") + "." : (r && r.msg) || "El servidor no respondió como se esperaba.";
          }, function (e) { $("cfMsg").className = "msg err"; $("cfMsg").textContent = (e && e.message) || "No se pudo conectar."; });
        } },
       { texto: "Guardar", clase: "btn-prim", accion: function () { C.setApiUrl($("cfUrl").value); cerrarModal(); toast("Configuración guardada.", "ok"); } }]);
    if (desdeLogin) {
      $("cfMsg").className = "msg err";
      $("cfMsg").textContent = "Antes de ingresar, cargá la dirección del servidor.";
    }
  }

  /* ---------------- instalación ---------------- */
  var esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var instalada = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  function pintarInstalar() {
    var puede = !instalada && (instalar || esIOS);
    $("lgInstalar").hidden = !puede;
    $("mnInstalar").hidden = !puede;
    var visto = false;
    try { visto = localStorage.getItem("sigedApp.avisoInstalar") === "1"; } catch (e) {}
    $("avisoInstalar").hidden = !puede || visto;
  }
  function instalarApp() {
    try { localStorage.setItem("sigedApp.avisoInstalar", "1"); } catch (e) {}
    if (instalar) {
      instalar.prompt();
      instalar.userChoice.finally(function () { instalar = null; pintarInstalar(); });
      return;
    }
    modal("Instalar SIGED en este equipo",
      esIOS
        ? '<ol class="pasos"><li>Abrí esta página en <b>Safari</b>.</li><li>Tocá el botón <b>Compartir</b> (cuadrado con flecha).</li><li>Elegí <b>Agregar a pantalla de inicio</b> y después <b>Agregar</b>.</li></ol>'
        : '<ol class="pasos"><li>Abrí esta página en <b>Chrome</b> o <b>Edge</b>.</li><li>En la barra de direcciones tocá el ícono <b>Instalar</b> (o el menú ⋮ → <b>Instalar SIGED</b> / <b>Agregar a pantalla principal</b>).</li></ol>',
      [{ texto: "Entendido", clase: "btn-prim" }]);
    pintarInstalar();
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); instalar = e; pintarInstalar(); });
  window.addEventListener("appinstalled", function () { instalada = true; instalar = null; pintarInstalar(); toast("SIGED quedó instalado en este equipo.", "ok"); });

  /* ---------------- mensajes de los módulos ---------------- */
  window.addEventListener("message", function (ev) {
    var m = ev.data;
    if (ev.origin !== location.origin || !m || !m.sigedApp) return;
    if (m.tipo === "cola") contarCola();
    else if (m.tipo === "offline") setEnLinea(false);
    else if (m.tipo === "enlinea") setEnLinea(true);
    else if (m.tipo === "sesion") pedirReingreso();
    else if (m.tipo === "cerrarModulo") volverInicio();
  });

  /* ---------------- arranque ---------------- */
  function verificarSesion() {
    var s = C.sesion();
    if (!s || !navigator.onLine || !C.apiUrl()) return;
    C.post({ accion: "sesion", token: s.token }).then(function (r) {
      setEnLinea(true);
      if (r && r.ok) {
        if (Array.isArray(r.modulos) && r.escuela && r.escuela.id === C.idEscuela(C.sesion())) {
          guardarIngreso(Object.assign({}, r, { token: s.token, escuelas: s.escuelas, nombre: s.nombre }));
          if (!moduloActual) pintarInicio();
        }
        sincronizar(true);
      } else pedirReingreso();
    }, function (e) { if (e && e.esRed) setEnLinea(false); });
  }

  function iniciar() {
    // Enlace preconfigurado: index.html?api=URL_DEL_SERVIDOR
    try {
      var api = new URLSearchParams(location.search).get("api");
      if (api && !C.apiUrl() && /^https:\/\/script\.google\.com\/macros\//.test(api)) {
        C.setApiUrl(api);
        history.replaceState(null, "", location.pathname);
      }
    } catch (e) {}
    pintarIconos();
    $("lgOjo").innerHTML = svg("ojo");
    $("lgOjo").onclick = function () {
      var i = $("lgClave"), ver = i.type === "password";
      i.type = ver ? "text" : "password";
      this.innerHTML = svg(ver ? "ojoNo" : "ojo");
    };
    try {
      var t = new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      $("hoy").textContent = t.charAt(0).toUpperCase() + t.slice(1);
    } catch (e) {}

    $("formLogin").addEventListener("submit", ingresar);
    $("lgOffline").onclick = seguirSinConexion;
    $("lgConfig").onclick = function () { configurar(false); };
    $("lgInstalar").onclick = instalarApp;
    $("btnInstalarInicio").onclick = instalarApp;
    $("btnVolver").onclick = volverInicio;
    $("btnCola").onclick = verCola;
    $("btnEscuela").onclick = elegir;
    $("btnPreparar").onclick = preparar;
    $("mdCerrar").onclick = function () { pidiendo = false; cerrarModal(); };
    $("btnMenu").onclick = function (e) { e.stopPropagation(); $("menuFlot").hidden = !$("menuFlot").hidden; };
    document.addEventListener("click", function (e) { if (!e.target.closest("#menuFlot")) $("menuFlot").hidden = true; });
    $("menuFlot").onclick = function (e) {
      var b = e.target.closest("button[data-acc]");
      if (!b) return;
      $("menuFlot").hidden = true;
      var a = b.getAttribute("data-acc");
      if (a === "sync") sincronizar(false);
      else if (a === "escuela") elegir();
      else if (a === "preparar") preparar();
      else if (a === "cola") verCola();
      else if (a === "config") configurar(false);
      else if (a === "instalar") instalarApp();
      else if (a === "salir") cerrarSesion();
    };

    window.addEventListener("online", function () { setEnLinea(true); verificarSesion(); });
    window.addEventListener("offline", function () { setEnLinea(false); });
    clearInterval(tSync);
    tSync = setInterval(function () { if (navigator.onLine) sincronizar(true); }, 120000);

    if ("serviceWorker" in navigator) {
      // Al llegar una versión nueva, se usa enseguida (nunca en medio de una carga)
      var habia = !!navigator.serviceWorker.controller, ya = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () { if (habia && !ya && !moduloActual && $("modal").hidden && !$("lgClave").value) { ya = true; location.reload(); } });
      navigator.serviceWorker.register("sw.js").catch(function (e) { console.warn("SW", e); });
    }

    pintarInstalar();
    var vieja = C.sesion();
    if (vieja && !vieja.porEscuela) { C.setSesion(null); try { localStorage.setItem("sigedApp.ultimo", JSON.stringify({ usuario: vieja.usuario })); } catch (e) {} }
    if (C.sesion()) {
      pintarInicio();
      var h = (location.hash || "").slice(1);
      if (h && MODULOS.some(function (m) { return m.id === h; })) abrirModulo(h);
      verificarSesion();
    } else {
      pintarLogin();
    }
  }

  iniciar();
})();
