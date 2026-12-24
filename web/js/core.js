/* =============================================================
   SIGED® App · núcleo compartido (app + módulos)
   - Sesión guardada en el equipo
   - Llamadas al servidor (AppGateway.gs)
   - Modo sin conexión: lecturas desde cache, cambios a la cola
   - Sincronización de la cola
============================================================= */
(function (global) {
  "use strict";

  var CFG = global.SIGED_APP_CONFIG || {};
  var LS_SESION = "sigedApp.sesion";
  var LS_API = "sigedApp.apiUrl";
  var TIMEOUT_MS = 45000;

  /* ---------- clasificación de funciones ---------- */
  // Necesitan conexión sí o sí (PDF, enlaces, envío de correos, fotos)
  var RE_SOLO_ONLINE = /(pdf|exportar|generar|link|descargar|imprimir|mail|correo|foto|subirArchivo)/i;
  // También las que borran, promocionan o escriben en una fila de la planilla: si se
  // enviaran más tarde, esa fila ya podría ser de otra persona.
  var SOLO_ONLINE = /^(eliminar|borrar|api_eliminar|apiLibroTemasEliminar|iniciarPromocion|procesarDecision|promocionAutomatica|registrarPase|sincronizarCurso|darAltaDocente|guardarNotaPrevia$|modificarNotaPrevia$|modificarDatosPrevia$|guardarCeldaCRUD$|apiFirmarObservacionClase$|supConformar$|supResponder$|supCerrarPedido$|supBorrarVisita$)/;
  // Cambian datos: sin conexión se guardan en la cola
  var RE_ESCRITURA = /(guardar|actualizar|modificar|eliminar|borrar|crear|create|save|registrar|editar|insert|update|delete|marcar|subir|alta|baja|enviar|firmar|cerrar|confirmar|promocion|procesar|sincronizar|set[A-Z]|agregar|quitar)/i;

  function tipoFuncion(fn) {
    fn = String(fn || "");
    if (RE_SOLO_ONLINE.test(fn) || SOLO_ONLINE.test(fn)) return "online";
    if (RE_ESCRITURA.test(fn)) return "escritura";
    return "lectura";
  }

  /* ---------- lecturas sin conexión ----------
     Lo que se vio con conexión se muestra igual sin ella. Sólo estas consultas pueden
     usar una copia que no es exactamente la pedida, siempre del mismo curso:
     se quita de la clave lo que cambia (la fecha) y se limpia la respuesta. */
  function hoy() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function copia(v) { return JSON.parse(JSON.stringify(v)); }
  var PARECIDAS = {
    apiAsistenciaGetFormulario: { siempre: true, clave: function () { return []; }, ajustar: function (r) { if (r && r.data) r.data.fecha = hoy(); return r; } },
    apiAsistenciaCargar: {
      clave: function (a) { var p = Object.assign({}, a[0]); delete p.fecha; return [p]; },
      ajustar: function (r) { r.existe = false; r.origen = ""; r.modo = "nuevo"; r.data = []; return r; }
    },
    api_prepararCarga: {
      clave: function (a) { return [a[1], a[2]]; },
      ajustar: function (r, a) {
        var igual = new Date(r.fecha + "T12:00").getDay() === new Date(a[0] + "T12:00").getDay();
        r.fecha = a[0]; r.existentes = [];
        if (!igual) { r.efHabilitado = true; r.efDetalle = ""; r.efMsg = "Sin conexión: verificá si hay Educación Física"; }
        return r;
      }
    }
  };

  /* ---------- utilidades ---------- */
  // Manda la dirección de config.js. La cargada a mano en el equipo vale mientras config.js no cambie:
  // así, al publicar una dirección nueva, ningún equipo queda apuntando al SIGED anterior.
  var BASE = String(CFG.API_URL || "").trim();
  function apiUrl() {
    try {
      var u = JSON.parse(localStorage.getItem(LS_API) || "null");
      if (u && u.url && u.base === BASE) return u.url;
    } catch (e) {
      if (!BASE) { try { return String(localStorage.getItem(LS_API) || "").trim(); } catch (x) {} }
    }
    return BASE;
  }
  function setApiUrl(u) {
    try { localStorage.setItem(LS_API, JSON.stringify({ url: String(u || "").trim(), base: BASE })); } catch (e) {}
  }

  function sesion() {
    try { return JSON.parse(localStorage.getItem(LS_SESION) || "null"); } catch (e) { return null; }
  }
  function setSesion(s) {
    try {
      if (s) localStorage.setItem(LS_SESION, JSON.stringify(s));
      else localStorage.removeItem(LS_SESION);
    } catch (e) {}
  }
  function token() { var s = sesion(); return (s && s.token) || ""; }

  // Copia profunda apta para JSON (formularios -> objeto simple)
  function limpiarArgs(args) {
    return JSON.parse(JSON.stringify(Array.prototype.map.call(args || [], function (a) {
      if (typeof HTMLFormElement !== "undefined" && a instanceof HTMLFormElement) {
        var o = {};
        Array.prototype.forEach.call(a.elements, function (el) {
          if (!el.name || el.disabled) return;
          if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;
          if (el.type === "file") return;
          if (o[el.name] !== undefined) {
            if (!Array.isArray(o[el.name])) o[el.name] = [o[el.name]];
            o[el.name].push(el.value);
          } else o[el.name] = el.value;
        });
        return o;
      }
      return a === undefined ? null : a;
    })));
  }

  // Reemplaza el token viejo por el actual dentro de los argumentos
  function cambiarToken(valor, viejo, nuevo) {
    if (!viejo || viejo === nuevo) return valor;
    if (typeof valor === "string") return valor === viejo ? nuevo : valor;
    if (Array.isArray(valor)) return valor.map(function (v) { return cambiarToken(v, viejo, nuevo); });
    if (valor && typeof valor === "object") {
      var o = {};
      Object.keys(valor).forEach(function (k) { o[k] = cambiarToken(valor[k], viejo, nuevo); });
      return o;
    }
    return valor;
  }

  // Clave estable para guardar respuestas (sin el token)
  function estable(v, tk) {
    if (typeof v === "string") return JSON.stringify(tk && v === tk ? "" : v);
    if (Array.isArray(v)) return "[" + v.map(function (x) { return estable(x, tk); }).join(",") + "]";
    if (v && typeof v === "object") {
      return "{" + Object.keys(v).sort().filter(function (k) { return k !== "token"; })
        .map(function (k) { return JSON.stringify(k) + ":" + estable(v[k], tk); }).join(",") + "}";
    }
    return JSON.stringify(v === undefined ? null : v);
  }
  function claveCache(modulo, fn, args) {
    var s = sesion() || {};
    return (s.usuario || "anon") + "|" + idEscuela(s) + "|" + modulo + "|" + fn + "|" + estable(args, s.token);
  }
  function claveParecida(modulo, fn, args) {
    var s = sesion() || {}, p = PARECIDAS[fn];
    return p ? (s.usuario || "anon") + "|" + idEscuela(s) + "|" + modulo + "|" + fn + "|~" + estable(p.clave(args), s.token) : "";
  }
  function idEscuela(s) { return (s && s.escuela && s.escuela.id) || ""; }

  function uid() {
    try { return crypto.randomUUID(); } catch (e) { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
  }

  /* ---------- red ---------- */
  function ErrorRed(msg) { var e = new Error(msg || "Sin conexión"); e.esRed = true; return e; }

  function post(cuerpo) {
    var url = apiUrl();
    if (!url) return Promise.reject(new Error("Falta configurar la dirección del servidor (Configuración)."));
    if (typeof navigator !== "undefined" && navigator.onLine === false) return Promise.reject(ErrorRed());

    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);

    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(cuerpo),
      redirect: "follow",
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw ErrorRed("El servidor respondió " + r.status);
      return r.text();
    }, function () {
      clearTimeout(t);
      throw ErrorRed();
    }).then(function (txt) {
      try { return JSON.parse(txt); }
      catch (e) { throw new Error("Respuesta inválida del servidor. Revisá que la implementación permita el acceso a «Cualquier usuario»."); }
    });
  }

  /* ---------- avisos a la app ---------- */
  function avisar(tipo, datos) {
    try {
      var m = { sigedApp: true, tipo: tipo, datos: datos || null };
      if (global.top && global.top !== global) global.top.postMessage(m, location.origin);
      if (global.dispatchEvent && typeof CustomEvent !== "undefined")
        global.dispatchEvent(new CustomEvent("siged-app", { detail: m }));
    } catch (e) {}
  }

  /* ---------- llamada principal ---------- */
  function respuestaPendiente(fn) {
    var msg = "Guardado en este dispositivo. Se enviará automáticamente cuando haya conexión.";
    return {
      ok: true, success: true, offline: true, pendiente: true,
      msg: msg, message: msg, mensaje: msg,
      data: { claseNro: "(pendiente)", pendiente: true },
      resumen: {}, action: "pendiente", rowNumber: null
    };
  }

  function llamar(modulo, fn, argsCrudos) {
    var args = limpiarArgs(argsCrudos);
    var tipo = tipoFuncion(fn);
    var s = sesion();
    var id = uid();   // si se corta la conexión, el servidor reconoce el mismo cambio y no lo carga dos veces

    if (!s || !s.token) return Promise.reject(new Error("Sesión no iniciada. Volvé a ingresar."));

    var enLinea = function () {
      return post({ accion: "llamar", token: s.token, escuela: idEscuela(s), modulo: modulo, fn: fn, args: args, id: tipo === "lectura" ? "" : id })
        .then(function (r) {
          if (r && r.ok) {
            if (tipo === "lectura") {
              SIGEDDB.cachePut(claveCache(modulo, fn, args), r.resultado).catch(function () {});
              var par = claveParecida(modulo, fn, args);
              if (par && r.resultado && r.resultado.ok !== false) SIGEDDB.cachePut(par, r.resultado).catch(function () {});
            }
            avisar("enlinea");
            return { resultado: r.resultado, offline: false };
          }
          if (r && r.codigo === "SESION") { avisar("sesion"); }
          var e = new Error((r && r.msg) || "Error del servidor");
          e.codigo = r && r.codigo;
          throw e;
        });
    };

    var sinConexion = function () {
      avisar("offline");
      if (tipo === "online") {
        return Promise.reject(new Error("Esta acción necesita conexión a internet."));
      }
      if (tipo === "escritura") {
        var item = {
          id: id, ts: Date.now(), usuario: s.usuario, token: s.token, escuela: idEscuela(s), escuelaNombre: (s.escuela && s.escuela.nombre) || "",
          modulo: modulo, fn: fn, args: args, estado: "pendiente", error: ""
        };
        return SIGEDDB.colaAgregar(item).then(function () {
          avisar("cola");
          return { resultado: respuestaPendiente(fn), offline: true };
        });
      }
      return SIGEDDB.cacheGet(claveCache(modulo, fn, args)).then(function (c) {
        if (c) return { resultado: PARECIDAS[fn] && PARECIDAS[fn].siempre ? PARECIDAS[fn].ajustar(copia(c.valor), args) : c.valor, offline: true };
        var par = claveParecida(modulo, fn, args), mal = function () { throw new Error("Sin conexión: estos datos todavía no se descargaron en este dispositivo. Abrí esta pantalla una vez con conexión."); };
        if (!par) return mal();
        return SIGEDDB.cacheGet(par).then(function (u) {
          return u ? { resultado: PARECIDAS[fn].ajustar(copia(u.valor), args), offline: true } : mal();
        });
      });
    };

    return enLinea().catch(function (e) {
      // Sin red o con la sesión vencida: se trabaja con lo guardado y los
      // cambios quedan en la cola hasta volver a ingresar.
      if (e && (e.esRed || e.codigo === "SESION")) return sinConexion();
      throw e;
    });
  }

  /* ---------- sincronización de la cola ---------- */
  var sincronizando = false;

  function sincronizar() {
    if (sincronizando) return Promise.resolve({ enviados: 0, errores: 0, pendientes: 0 });
    var s = sesion();
    if (!s || !s.token || !apiUrl()) return Promise.resolve({ enviados: 0, errores: 0, pendientes: 0 });
    sincronizando = true;
    var res = { enviados: 0, errores: 0, pendientes: 0, sesion: false };

    return SIGEDDB.colaListar().then(function (lista) {
      // Sólo los de la escuela abierta: los de otra se envían al entrar en ella
      lista = lista.filter(function (x) { return x.usuario === s.usuario && x.estado === "pendiente" && x.escuela === idEscuela(s); });
      var i = 0;
      function sig() {
        if (i >= lista.length) return Promise.resolve();
        var it = lista[i++];
        var args = cambiarToken(it.args, it.token, s.token);
        return post({ accion: "llamar", token: s.token, escuela: it.escuela, modulo: it.modulo, fn: it.fn, args: args, id: it.id })
          .then(function (r) {
            if (r && r.ok) {
              var rr = r.resultado;
              if (rr && typeof rr === "object" && (rr.ok === false || rr.success === false)) {
                it.estado = "error";
                it.error = rr.msg || rr.message || rr.error || "El servidor rechazó el cambio.";
                res.errores++;
                return SIGEDDB.colaActualizar(it).then(sig);
              }
              res.enviados++;
              return SIGEDDB.colaBorrar(it.id).then(sig);
            }
            if (r && r.codigo === "SESION") { res.sesion = true; throw ErrorRed("sesion"); }
            if (r && r.codigo === "EN_CURSO") return sig();   // el servidor todavía lo está guardando
            it.estado = "error";
            it.error = (r && r.msg) || "Error del servidor";
            res.errores++;
            return SIGEDDB.colaActualizar(it).then(sig);
          });
      }
      return sig();
    }).catch(function () { /* corte de red o sesión: se reintenta después */ })
      .then(function () { return SIGEDDB.colaListar(); })
      .then(function (l) {
        res.pendientes = l.filter(function (x) { return x.usuario === s.usuario && x.estado === "pendiente" && x.escuela === idEscuela(s); }).length;
        sincronizando = false;
        if (res.sesion) avisar("sesion");
        avisar("cola");
        return res;
      }, function () { sincronizando = false; return res; });
  }

  global.SIGEDCore = {
    apiUrl: apiUrl, setApiUrl: setApiUrl,
    sesion: sesion, setSesion: setSesion, token: token,
    post: post, llamar: llamar, sincronizar: sincronizar,
    tipoFuncion: tipoFuncion, avisar: avisar, idEscuela: idEscuela
  };
})(self);
