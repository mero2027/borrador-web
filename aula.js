// Plataforma de cursos de Pueblo de Dios.
// El contenido de cada curso está en cursos/<curso>.js. Acá está solo el funcionamiento.
(function () {
  "use strict";
  var B = "\u0001";
  var CLAVE = "pdd-cursos-2";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var plano = function (h) { var d = document.createElement("i"); d.innerHTML = h; return d.textContent.trim(); };
  var norma = function (t) { return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, ""); };

  // ---------- Lo que queda guardado en este aparato ----------
  var M = { r: {}, h: {}, u: "", f: {} };   // r: respuestas, h: pasos hechos, u: último paso, f: lo elegido en el filtro de cada curso
  // La copia de prueba lleva <html data-sin-memoria>: arranca siempre de cero, en la portada. La web no lo lleva y recuerda.
  var RECUERDA = !document.documentElement.hasAttribute("data-sin-memoria");
  if (!RECUERDA) {
    try { localStorage.removeItem(CLAVE); } catch (e) { /* no había nada */ }
    try { history.scrollRestoration = "manual"; if (location.hash) history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* sigue igual */ }
  }
  if (RECUERDA) try { var g = JSON.parse(localStorage.getItem(CLAVE) || "null"); if (g && g.r && g.h) { M = g; M.f = M.f || {}; delete M.e; } } catch (e) { /* sin memoria, funciona igual */ }
  function guardar() { if (RECUERDA) try { localStorage.setItem(CLAVE, JSON.stringify(M)); } catch (e) { /* sigue sin guardar */ } }

  // ---------- Dibujos ----------
  function svg(s, v) { return '<svg viewBox="' + (v || "0 0 24 24") + '" aria-hidden="true" focusable="false">' + s + "</svg>"; }
  var IC = {
    leer: "M3 5.5C6 4 9 4 12 6v14c-3-2-6-2-9-.5zM21 5.5C18 4 15 4 12 6v14c3-2 6-2 9-.5z",
    verso: "M6 3h12v18l-6-4.5L6 21z",
    preg: "M4 20l1-4L16.5 4.5l3 3L8 19zM14 7l3 3",
    hacer: "M4 12.5l5 5L20 6.5",
    pensar: "M9 18h6M10 21h4M12 3a6.5 6.5 0 0 1 4 11.6V16H8v-1.4A6.5 6.5 0 0 1 12 3z",
    charla: "M3 5h12v8H8l-3 3v-3H3zM18 9h3v8h-2v3l-3-3h-6v-1",
    orar: "M12 3c2.5 3 3 4.5 3 6a3 3 0 0 1-6 0c0-1.5.5-3 3-6zM9 13h6v8H9z",
    taller: "M8 21c-2-2-4-5-4-7l2-1 2 2V6a1.3 1.3 0 0 1 2.6 0v5V4.5a1.3 1.3 0 0 1 2.6 0V11 5.5a1.3 1.3 0 0 1 2.6 0V12 8a1.3 1.3 0 0 1 2.6 0v7c0 3-1 4-2 6z",
    alerta: "M12 3l10 18H2zM12 10v5M12 17.8v.4",
    idea: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7"
  };
  function ico(k) { return svg('<path d="' + (IC[k] || IC.hacer) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'); }

  // Tapas: en fotos/c-<curso>.jpg
  var ALT = {
    discipulado: "El pastor Esteban leyendo el acta en el culto", familia: "Un matrimonio de la iglesia sonriendo", liderazgo: "Los pastores juntos, uno al lado del otro",
    finanzas: "Una mano escribiendo en un cuaderno", historia: "El pastor Esteban leyendo el acta en el culto", teologia: "El pastor Esteban hablando en el culto"
  };
  function tapa(id) { return '<span class="tapa-curso"><img src="fotos/c-' + id + '.jpg" width="1200" height="750" alt="' + ALT[id] + '"></span>'; }

  // ---------- Catálogo ----------
  var CURSOS = [
    { id: "discipulado", n: "Discipulado", manual: "Consolidado como discípulo", dato: "8 lecciones, una por semana", listo: 1, pdf: 1, para: "El que recién empieza con Jesús, o quiere empezar de nuevo.", antes: "Nada. Se empieza por acá." },
    { id: "familia", n: "Familia", manual: "Enseñado como Discípulo 1 – Familia", dato: "10 temas", listo: 1, para: "El que quiere vivir mejor en su casa y con los suyos.", antes: "Discipulado." },
    { id: "teologia", n: "Teología 1", manual: "Creo en Jesús. ¿Y ahora?", dato: "7 clases de una hora. Teología 2 y 3, próximamente", listo: 1, para: "El que ya cree en Jesús y quiere entender lo básico.", antes: "Discipulado." },
    { id: "liderazgo", n: "Liderazgo", manual: "Preparado para servir", dato: "8 clases de una hora", listo: 1, para: "El que quiere encontrar su lugar para servir.", antes: "Discipulado, Familia y Teología 1." },
    { id: "finanzas", n: "Finanzas del reino" },
    { id: "historia", n: "Historia de la iglesia" }
  ];
  // En la lista de cursos va la tapa del manual: manuales/<curso>.jpg, o la de una de sus versiones
  var TAPAS = { teologia: "teologia-hasta-30" };
  function tapaManual(c) { return '<img class="curso-libro" src="manuales/' + (TAPAS[c.id] || c.id) + '.jpg" width="362" height="513" alt="Tapa del manual de ' + c.n + '">'; }
  function info(id) { return CURSOS.filter(function (c) { return c.id === id; })[0]; }
  var DATOS = {}, espera = {};
  window.CURSO = function (c) { DATOS[c.id + (c.version ? "-" + c.version : "")] = c; };
  function cargar(id, listo) {
    var suyo = elegido(id); if (suyo && suyo.v) id += "-" + suyo.v;   // el curso escrito para esa opción
    else if (!suyo && filtro(id) && !filtro(id).general) id += "-" + filtro(id).opciones[0].v;   // todavía no eligió y no hay manual general: se abre para poder preguntar
    if (DATOS[id]) return listo(DATOS[id]);
    if (espera[id]) return espera[id].push(listo);
    espera[id] = [listo];
    var s = document.createElement("script");
    s.src = "cursos/" + id + ".js";
    s.onload = function () { var c = espera[id]; delete espera[id]; c.forEach(function (f) { f(DATOS[id]); }); };
    s.onerror = function () { delete espera[id]; aula.innerHTML = '<div class="ancho aula-aviso"><h1>No se pudo abrir</h1><p>Fijate si tenés conexión y probá de nuevo.</p><p><a class="boton" href="#educacion">Volver a Educación</a></p></div>'; };
    document.head.appendChild(s);
  }
  // ---------- Filtro de cada curso: las opciones están en filtros.js ----------
  function filtro(id) { return (window.FILTROS || {})[id]; }
  function versiones(id) { var f = filtro(id); return f ? f.opciones.concat(f.general || []) : info(id).pdf ? [{ v: "" }] : []; }   // pdf: 1 en el catálogo: un solo manual, sin elegir
  function elegido(id) { return versiones(id).filter(function (m) { return (m.v || "general") === M.f[id]; })[0]; }
  function archivo(id, m) { return "manuales/" + id + (m.v ? "-" + m.v : ""); }
  function verManuales(c) {
    var f = filtro(c.id), suyo = elegido(c.id);
    if (!f) return !info(c.id).pdf ? "" : '<section class="manuales" aria-labelledby="manuales-t"><div class="manuales-t"><h2 id="manuales-t">El manual</h2></div><ul style="grid-template-columns:minmax(0,10rem)"><li><a href="#' + c.id + '-manual-general"><img src="manuales/' + c.id + '.jpg" width="362" height="513" alt=""><span>Verlo o descargarlo</span></a></li></ul></section>';
    return '<section class="manuales" aria-labelledby="manuales-t"><div class="manuales-t"><h2 id="manuales-t">' + f.titulo + '</h2><button class="enlace" type="button" data-otra>' + f.cambiar + "</button></div><ul>" + versiones(c.id).map(function (m) {
      return '<li' + (m === suyo ? ' class="suyo"' : "") + '><a href="#' + c.id + "-manual-" + (m.v || "general") + '"><img src="' + archivo(c.id, m) + '.jpg" width="362" height="513" alt=""><span>' + m.t + (m === suyo ? "<small>El tuyo</small>" : "") + "</span></a></li>";
    }).join("") + "</ul></section>";
  }
  function pasosDe(c) {
    var t = [];
    c.lecciones.forEach(function (l, i) { l.pasos.forEach(function (p, j) { t.push({ l: l, p: p, i: i, j: j, id: c.id + "-" + l.id + "-" + p.id }); }); });
    return t;
  }
  function hechos(c) { return pasosDe(c).filter(function (x) { return M.h[x.id]; }).length; }
  // Escalonado: cada clase se abre cuando están hechos todos los pasos de las anteriores
  function abierta(c, l) { return c.lecciones.slice(0, c.lecciones.indexOf(l)).every(function (a) { return a.pasos.every(function (p) { return M.h[c.id + "-" + a.id + "-" + p.id]; }); }); }
  function rotulo(c, l) { return l.sin ? "Para empezar" : c.unidad + " " + l.id.slice(1); }
  // Lleva a la caja de mensaje de la iglesia, ya empezada
  function avisar(t) { return ' href="index.html#contacto" data-mensaje="' + esc(t) + '"'; }

  function pintarCatalogo() {
    var ul = $("#catalogo"); if (!ul) return;
    ul.innerHTML = CURSOS.map(function (c, i) {
      var de = M.u.indexOf(c.id + "-") === 0 || Object.keys(M.h).some(function (k) { return k.indexOf(c.id + "-") === 0; });
      return '<li class="curso c-' + c.id + (c.listo ? "" : " curso--prox") + '"><div class="curso-tapa">' + tapaManual(c) + "</div>" +
        '<div class="curso-datos"><p class="curso-nivel">Nivel ' + (i + 1) + (i ? "" : ", se empieza por acá") + "</p><h3>" +
        (c.listo ? '<a href="#curso-' + c.id + '">' + c.n + "</a>" : c.n) + "</h3>" +
        (c.dato ? '<p class="curso-dato">' + c.dato + "</p>" : "") +
        (c.para ? '<p class="curso-para"><b>Para quién:</b> ' + c.para + '</p><p class="curso-para"><b>Antes recomendamos:</b> ' + c.antes + "</p>" : "") +
        (c.listo ? '<span class="curso-entrar" aria-hidden="true">' + (de ? "Seguir" : "Entrar") + "</span>" : '<p class="proximamente">Próximamente</p>') + "</div></li>";
    }).join("");
    // portada: solo aparece si la persona ya dejó algo empezado
    var t = $("#portada-curso"), m = /^([a-z]+)-/.exec(M.u), c = m && info(m[1]) && info(m[1]).listo ? info(m[1]) : CURSOS[0], sigue = !!m && c.id === (m && m[1]);
    t.hidden = !sigue; if (!sigue) { t.innerHTML = ""; return; }
    t.className = "portada-curso c-" + c.id;
    t.innerHTML = '<a href="#' + (sigue ? M.u : "curso-" + c.id) + '">' + tapa(c.id) + '<span class="portada-curso-pie"><span><small>' + (sigue ? "Seguí donde quedaste" : "Se empieza por acá") +
      "</small><strong>" + c.n + '</strong></span></span></a>';
  }

  // ---------- Página de un curso ----------
  var aula = $("#aula"), main = $("main");
  function barraAvance(a, b) { var p = b ? Math.round(a * 100 / b) : 0; return '<div class="avance" role="img" aria-label="Hiciste ' + a + " de " + b + ' pasos"><i style="width:' + p + '%"></i></div>'; }
  function recorrido(c, actual) {
    return c.lecciones.map(function (l) {
      var ids = l.pasos.map(function (p) { return c.id + "-" + l.id + "-" + p.id; }), n = ids.filter(function (x) { return M.h[x]; }).length;
      var aqui = actual && actual.l === l;
      if (!abierta(c, l)) return '<div class="leccion leccion--cerrada"><p><span class="leccion-n">' + rotulo(c, l) + '</span><span class="leccion-t">' + l.t + '</span><span class="leccion-c">Se abre al terminar lo anterior</span></p></div>';
      return '<details class="leccion"' + (aqui || (!actual && l === c.lecciones[0]) ? " open" : "") + "><summary><span class=\"leccion-n\">" + rotulo(c, l) + '</span><span class="leccion-t">' + l.t + '</span><span class="leccion-c">' +
        (n === ids.length ? "Lista" : n + " de " + ids.length) + "</span></summary><ol>" +
        l.pasos.map(function (p, k) {
          var id = ids[k];
          return '<li class="' + (M.h[id] ? "hecho" : "") + '"><a href="#' + id + '"' + (actual && actual.id === id ? ' aria-current="step"' : "") + '><span class="marca-paso">' + (M.h[id] ? ico("hacer") : "") + "</span><span>" + p.t + (p.prox ? " <em>Próximamente</em>" : "") + (M.h[id] ? '<span class="solo-lectores"> (hecho)</span>' : "") + "</span></a></li>";
        }).join("") + "</ol></details>";
    }).join("");
  }
  function preguntar(c) {
    var f = filtro(c.id), boton = function (m, t, k) { var v = m.v || "general"; return "<button" + (k ? ' class="enlace"' : "") + ' type="button" data-filtro="' + v + '"' + (M.f[c.id] === v ? ' aria-pressed="true"' : "") + ">" + t + "</button>"; };
    aula.className = "c-" + c.id;
    aula.innerHTML = '<section class="curso-cabeza"><div class="ancho curso-cabeza-grilla"><div><p class="volver"><a href="#educacion">Volver a Educación</a></p><h1 tabindex="-1">' + c.n + '</h1><h2 class="filtro-t" id="filtro-t">' + f.pregunta + '</h2><div class="filtro" role="group" aria-labelledby="filtro-t">' +
      f.opciones.map(function (m) { return boton(m, m.t); }).join("") + "</div>" + (f.general ? boton(f.general, f.general.boton, 1) : "") + '<p class="filtro-nota">Queda guardado solo en este aparato.</p></div>' + tapa(c.id) + "</div></section>";
    aula.querySelectorAll("[data-filtro]").forEach(function (b) { b.addEventListener("click", function () { M.f[c.id] = b.dataset.filtro; guardar(); if (/^#curso-[a-z]+-/.test(location.hash)) history.replaceState(null, "", "#curso-" + c.id); mostrar(true); }); });
  }
  // La edad que eligió en el filtro, para que la iglesia sepa quién lo puede acompañar
  function edad(id) { var f = filtro(id), o = f && f.opciones.filter(function (m) { return m.v === M.f[id]; })[0]; return o ? " Mi edad: " + o.t.toLowerCase() + "." : " Mi edad: "; }
  function verCurso(c) {
    if (filtro(c.id) && !elegido(c.id)) return preguntar(c);
    var i = info(c.id), t = pasosDe(c), n = hechos(c), primero = t.filter(function (x) { return !M.h[x.id]; })[0] || t[0];
    var sigue = n > 0 || M.u.indexOf(c.id + "-") === 0;
    var ir = t.some(function (x) { return x.id === M.u && abierta(c, x.l); }) ? M.u : primero.id;
    aula.className = "c-" + c.id;
    aula.innerHTML = '<section class="curso-cabeza"><div class="ancho curso-cabeza-grilla"><div><p class="volver"><a href="#educacion">Volver a Educación</a></p><h1 tabindex="-1">' + c.n + "</h1>" +
      '<p class="curso-sub">' + i.dato + '.</p><p class="curso-abierto">Es de la iglesia y está abierto para todos. No se vende ni hay que registrarse.</p>' +
      (n ? barraAvance(n, t.length) + '<p class="avance-txt">Hiciste ' + n + " de " + t.length + " pasos</p>" : "") +
      '<div class="acciones">' + (sigue ? '<a class="boton boton--sol" href="#' + ir + '">Seguir donde quedé</a>' : '<button class="boton boton--sol" type="button" data-quiero>Quiero hacerlo</button>') + '<a class="boton boton--clara"' + avisar("Hola, quiero un tutor para " + c.n + "." + edad(c.id)) + '>Quiero un tutor</a>' + "</div></div>" + tapa(c.id) + "</div></section>" +
      '<div class="ancho curso-cuerpo"><section>' + verManuales(c) + '<h2>El recorrido</h2>' + recorrido(c) + '</section><aside><h2>Cómo se hace</h2><ol class="como"><li>Leés una parte corta.</li><li>Hacés la tarea ahí mismo.</li><li>Tocás "Listo, sigo" y pasás a lo que viene.</li></ol><p class="aclara-aula">Lo que escribís queda guardado solo en este aparato.</p>' +
      '<h2>Recursos</h2><ul class="recursos">' + (filtro(c.id) ? "" : i.pdf ? '<li><strong><a href="manuales/' + c.id + '.pdf" download>Descargar el manual en PDF</a></strong></li>' : '<li><strong>Manual en PDF</strong><span>' + c.manual + '</span><span class="proximamente">Próximamente</span></li>') +
      (c.guia ? '<li><strong><a href="#' + c.id + '-guia">' + c.guia.t + "</a></strong></li>" : "") + (c.hizo ? '<li><strong><a href="#' + c.id + '-hizo">' + c.hizo.t + "</a></strong></li>" : "") + "</ul></aside></div>" + dialogo(c, ir);
    var otra = $("[data-otra]", aula); if (otra) otra.addEventListener("click", function () { preguntar(c); scrollTo(0, 0); $("h1", aula).focus({ preventScroll: true }); });
    var d = $("dialog", aula), q = $("[data-quiero]", aula);
    if (q) q.addEventListener("click", function () { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); });
    $("[data-cerrar]", d).addEventListener("click", function () { d.close ? d.close() : d.removeAttribute("open"); });
  }
  function dialogo(c, ir) {
    return '<dialog class="quiero" aria-labelledby="quiero-t"><h2 id="quiero-t">Quiero hacer ' + c.n + '</h2><a class="boton" href="#' + ir + '">Empezar ahora</a>' +
      '<a class="boton boton--clara"' + avisar("Hola, quiero hacer " + c.n + " con la iglesia.") + '>Avisarle a la iglesia</a>' +
      '<button class="enlace" type="button" data-cerrar>Ahora no</button></dialog>';
  }

  // ---------- Piezas de cada paso ----------
  function area(id, et, filas) {
    var v = M.r[id] || "";
    return '<div class="campo-aula">' + (et ? '<label for="' + id + '">' + et + "</label>" : "") + '<textarea id="' + id + '" data-r rows="' + (filas || 2) + '"' + (et ? "" : ' aria-label="Tu respuesta"') + ">" + esc(v) + "</textarea></div>";
  }
  function opciones(id, et, op, multi) {
    var v = M.r[id];
    return '<fieldset class="ops">' + (et ? "<legend>" + et + "</legend>" : '<legend class="solo-lectores">Elegí</legend>') + '<div class="ops-fila' + (op.some(function (o) { return o.length > 20; }) ? " ops-fila--larga" : "") + '">' + op.map(function (o, k) {
      var si = multi ? (v || []).indexOf(k) >= 0 : v === k;
      return '<label class="op"><input type="' + (multi ? "checkbox" : "radio") + '" name="' + id + '" value="' + k + '" data-op="' + (multi ? "m" : "u") + '"' + (si ? " checked" : "") + "><span>" + o + "</span></label>";
    }).join("") + "</div></fieldset>";
  }
  function huecos(id, html) {
    var n = 0;
    return html.split(B).map(function (t, k, a) {
      if (k === a.length - 1) return t;
      var f = id + "." + n++; return t + '<input class="hueco" type="text" autocomplete="off" autocapitalize="none" id="' + f + '" data-r aria-label="Palabra ' + n + '" value="' + esc(M.r[f] || "") + '">';
    }).join("");
  }
  function palabras(id, html) {
    var on = M.r[id] || [], n = 0;
    return plano(html).split(/(\s+|[-\/](?=\S))/).map(function (t) {
      if (!t || /^(\s+|[-\/])$/.test(t)) return esc(t);
      var k = n++; return '<button type="button" class="pal" data-pal="' + id + '" value="' + k + '" aria-pressed="' + (on.indexOf(k) >= 0) + '">' + esc(t) + "</button>";
    }).join("");
  }
  function tablaHtml(f) { return '<div class="tabla-aula"><table><thead><tr>' + f[0].map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + f.slice(1).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>"; }
  var ING = ["Sueldo él", "Sueldo ella", "Otro ingreso"], EGR = ["Diezmos", "Ofrendas", "Servicios (luz, gas, agua, cable, internet, celular)", "Impuestos", "Gastos accesorios (Inglés, club, danzas, etc)", "Imprevistos"];
  function presupuesto(id) {
    var fila = function (t, k) { return '<label class="presu-fila"><span>' + t + '</span><input type="number" inputmode="decimal" min="0" id="' + id + "." + k + '" data-r data-suma="' + k.charAt(0) + '" value="' + esc(M.r[id + "." + k] || "") + '"></label>'; };
    return '<div class="presu" data-presu><h4>Presupuesto familiar</h4><label class="presu-fila"><span>Mes</span><input type="text" id="' + id + '.mes" data-r value="' + esc(M.r[id + ".mes"] || "") + '"></label><h5>Ingresos</h5>' + ING.map(function (t, k) { return fila(t, "i" + k); }).join("") +
      '<p class="presu-fila presu-total"><span>Total ingresos</span><output data-t="i"></output></p><h5>Egresos</h5>' + EGR.map(function (t, k) { return fila(t, "e" + k); }).join("") + '<p class="presu-fila presu-total"><span>Total egresos</span><output data-t="e"></output></p><p class="presu-fila presu-total presu-saldo"><span>Saldo final</span><output data-t="s"></output></p></div>';
  }
  function sumar(c) {
    var s = { i: 0, e: 0 }; c.querySelectorAll("[data-suma]").forEach(function (x) { s[x.dataset.suma] += parseFloat(x.value) || 0; }); s.s = s.i - s.e;
    c.querySelectorAll("output").forEach(function (o) { o.textContent = "$ " + s[o.dataset.t].toLocaleString("es-AR"); });
  }
  var DEDOS = [[92, 176, 38, 122, 1], [118, 150, 104, 62, 2], [160, 146, 160, 38, 3], [202, 150, 216, 58, 4], [236, 178, 270, 108, 5]];
  function mano(id, l) {
    return '<div class="mano"><svg viewBox="0 0 310 310" role="img" aria-label="Una mano con los cinco dedos numerados"><g stroke="#fff" stroke-width="40" stroke-linecap="round">' + DEDOS.map(function (d) { return '<path d="M' + d[0] + " " + d[1] + "L" + d[2] + " " + d[3] + '"' + (d[4] === 1 ? ' stroke-width="44"' : "") + "/>"; }).join("") +
      '</g><path fill="#fff" d="M98 150Q178 128 256 172L252 220Q240 284 172 286 116 284 96 226L74 176z"/>' + DEDOS.map(function (d) { return '<circle cx="' + d[2] + '" cy="' + d[3] + '" r="14" fill="#FFD84D"/><text x="' + d[2] + '" y="' + (d[3] + 6) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#2A1230">' + d[4] + "</text>"; }).join("") + "</svg><ol>" +
      l.map(function (t, k) { return "<li>" + area(id + "." + k, t, 2) + "</li>"; }).join("") + "</ol></div>";
  }
  function clave(b, m) { return b[0] === "op" && b[3] ? b[3] : m; }   // para que las respuestas no se mezclen si cambia la opción elegida
  function pieza(b, id) {
    switch (b[0]) {
      case "p": return "<p>" + b[1] + "</p>";
      case "h": return "<h3>" + b[1] + "</h3>";
      case "li": return '<ul class="puntos-aula">' + b[1].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
      case "ol": return '<ol class="numeros-aula">' + b[1].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>";
      case "cita": return "<blockquote>" + b[1] + "</blockquote>";
      case "idea": return '<p class="idea-hoy">' + b[1] + "</p>";
      case "verso": return '<figure class="verso"><blockquote>' + b[1] + "</blockquote><figcaption>" + b[2] + "</figcaption></figure>";
      case "memo": return '<details class="tapado"><summary>Ver el texto</summary><figure class="verso"><blockquote>' + b[1] + "</blockquote><figcaption>" + b[2] + "</figcaption></figure></details>";
      case "preg": return area(id, b[1], b[2]);
      case "hice": return '<label class="hice"><input type="checkbox" id="' + id + '" data-ok' + (M.r[id] ? " checked" : "") + "><span>" + b[1] + "</span></label>";
      case "op": return opciones(id, b[1], b[2]);
      case "multi": return opciones(id, b[1], b[2], true);
      case "texto": return '<div class="con-huecos" data-clave="' + (b[2] ? esc(JSON.stringify(b[2])) : "") + '"><p>' + huecos(id, b[1]) + "</p>" + (b[2] ? '<button type="button" class="boton boton--clara boton--chico" data-comprobar>Comprobar</button><p class="resultado" role="status"></p>' : "") + "</div>";
      case "hueco": return '<div class="con-huecos verso-huecos" data-clave="' + esc(JSON.stringify(b[2])) + '"><p>' + huecos(id, b[1]) + '</p><button type="button" class="boton boton--clara boton--chico" data-comprobar>Comprobar</button><p class="resultado" role="status"></p></div>';
      case "marca": return '<div class="marcar"><p class="aclara-aula">Tocá las palabras para marcarlas.</p><p class="marcar-txt">' + palabras(id, b[1]) + "</p>" + (b[2] ? '<details class="tapado"><summary>Comparar con el texto</summary><blockquote>' + b[2] + "</blockquote></details>" : "") + "</div>";
      case "vf": return '<div class="vf">' + b[1].map(function (t, k) { return opciones(id + "." + k, t, b[3] || ["Verdadero", "Falso"]) + (b[2] ? area(id + "." + k + "j", "", 1).replace("Tu respuesta", "Corregila o justificá") .replace("<textarea", '<textarea placeholder="Si es falsa, corregila o justificá"') : ""); }).join("") + "</div>";
      case "lista": return '<ol class="lista-aula">' + b[1].map(function (t, k) { var f = id + "." + k; return '<li><label for="' + f + '">' + t + '</label><input type="text" id="' + f + '" data-r value="' + esc(M.r[f] || "") + '"></li>'; }).join("") + "</ol>";
      case "une": return '<div class="une">' + b[1].map(function (t, k) { var f = id + "." + k; return '<label><span>' + t + '</span><select id="' + f + '" data-r><option value="">Elegí</option>' + b[2].map(function (o) { return "<option" + (M.r[f] === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></label>"; }).join("") + "</div>";
      case "sopa": var on = M.r[id] || []; return '<div class="sopa" style="--n:' + b[1][0].length + '">' + b[1].join("").split("").map(function (x, k) { return '<button type="button" class="letra" data-pal="' + id + '" value="' + k + '" aria-pressed="' + (on.indexOf(k) >= 0) + '">' + x + "</button>"; }).join("") + "</div>" + opciones(id + "p", "Encontré:", b[2], true);
      case "presu": return presupuesto(id);
      case "mano": return mano(id, b[1]);
      case "semaforo": return '<ul class="semaforo">' + b[1].slice(1).map(function (f, k) { return '<li class="luz-' + k + '"><strong>' + f[0].replace(/^[^A-Za-zÁ-ú]+/, "") + "</strong><p>" + f[1] + "</p><p><b>" + f[2] + "</b></p></li>"; }).join("") + "</ul>";
      case "tabla": return tablaHtml(b[1]);
      case "prox": return '<p class="proximamente-bloque">' + (b[1] ? b[1] + " " : "") + "Próximamente</p>";
    }
    return "";
  }

  // ---------- Un paso ----------
  function verPaso(c, x) {
    var t = pasosDe(c), k = t.map(function (y) { return y.id; }).indexOf(x.id), n = hechos(c), ult = x.j === x.l.pasos.length - 1;
    M.u = x.id; guardar();
    aula.className = "en-paso c-" + c.id;
    aula.innerHTML = '<div class="aula-barra"><div class="aula-barra-fila"><a class="aula-volver" href="#curso-' + c.id + '">' + c.n + "</a>" + barraAvance(n, t.length) + '<button class="aula-abre" type="button" aria-expanded="false" aria-controls="aula-recorrido">El recorrido</button></div></div>' +
      '<div class="aula-grilla"><nav class="aula-recorrido" id="aula-recorrido" aria-label="El recorrido">' + recorrido(c, x) + '</nav><article class="paso"><header><p class="paso-leccion">' + rotulo(c, x.l) + (x.l.sin ? "" : ": " + x.l.t) + '</p><ol class="tira">' +
      x.l.pasos.map(function (p, j) { var id = c.id + "-" + x.l.id + "-" + p.id; return '<li><a href="#' + id + '" class="' + (M.h[id] ? "hecho" : "") + '"' + (p === x.p ? ' aria-current="step"' : "") + ' aria-label="' + esc(p.t) + (M.h[id] ? ", hecho" : "") + '">' + (M.h[id] ? ico("hacer") : /^d\d$/.test(p.id) ? p.id.slice(1) : c.id === "discipulado" ? ico(p.id === "semana" ? "idea" : "verso") : j + 1) + "</a></li>"; }).join("") + '</ol><h1 tabindex="-1">' + x.p.t + "</h1></header>" +
      (x.p.prox ? '<p class="proximamente-bloque">Próximamente</p>' : x.p.partes.map(function (q, i) {
        var solo = !q.t || q.t === x.p.t;
        return '<section class="parte k-' + q.k + '">' + (solo ? "" : '<h2><span class="parte-ico">' + ico(q.k) + "</span>" + q.t + "</h2>") + q.b.map(function (b, m) { return pieza(b, x.id + "." + i + "." + clave(b, m)); }).join("") + "</section>";
      }).join("")) +
      '<footer class="paso-pie">' + (k ? '<a class="boton boton--clara" href="#' + t[k - 1].id + '">Anterior</a>' : "<span></span>") + '<button class="boton boton--sol" type="button" data-listo>' + (x.p.prox ? "Seguir" : "Listo, sigo") + "</button></footer></article></div>";
    var ab = $(".aula-abre", aula), nav = $("#aula-recorrido");
    ab.addEventListener("click", function () { var a = nav.toggleAttribute("data-abierto"); ab.setAttribute("aria-expanded", String(a)); ab.textContent = a ? "Cerrar" : "El recorrido"; });
    $("[data-listo]", aula).addEventListener("click", function () {
      M.h[x.id] = 1; guardar(); location.hash = ult ? c.id + "-" + x.l.id + "-fin" : t[k + 1].id;
    });
    aula.querySelectorAll("[data-presu]").forEach(sumar);
    var act = $('.aula-recorrido [aria-current]', aula); if (act && act.offsetParent && nav.scrollHeight > nav.clientHeight) nav.scrollTop = act.offsetTop - 120;
  }

  // ---------- Fin de una lección ----------
  function respuestas(c, l) {
    var o = [];
    l.pasos.forEach(function (p) {
      (p.partes || []).forEach(function (q, i) {
        q.b.forEach(function (b, m) {
          var id = c.id + "-" + l.id + "-" + p.id + "." + i + "." + clave(b, m), r = M.r, v = r[id], t = function (e, x) { if (x !== undefined && x !== "" && x !== null) o.push((e ? plano(e) + "\n" : "") + "> " + x); };
          if (b[0] === "preg") t(b[1], v);
          else if (b[0] === "op" && v !== undefined) t(b[1], plano(b[2][v]));
          else if (b[0] === "multi" && v && v.length) t(b[1], v.map(function (k) { return plano(b[2][k]); }).join(", "));
          else if (b[0] === "texto") { var n = 0, hay = 0, s = b[1].split(B).map(function (z, k, a) { if (k === a.length - 1) return z; var w = r[id + "." + n++]; if (w) hay = 1; return z + (w ? esc(w) : "____"); }).join(""); if (hay) o.push("> " + plano(s)); }
          else if (b[0] === "vf") b[1].forEach(function (z, k) { if (r[id + "." + k] !== undefined) t(z, (b[3] || ["Verdadero", "Falso"])[r[id + "." + k]] + (r[id + "." + k + "j"] ? ". " + r[id + "." + k + "j"] : "")); });
          else if (b[0] === "lista" || b[0] === "mano" || b[0] === "une") b[1].forEach(function (z, k) { t(z, r[id + "." + k]); });
        });
      });
    });
    return o;
  }
  function verFin(c, l) {
    var i = c.lecciones.indexOf(l), s = c.lecciones[i + 1], r = respuestas(c, l), txt = c.n + ". " + rotulo(c, l) + (l.sin ? "" : ": " + l.t) + "\n\n" + r.join("\n\n");
    var falta = s && !abierta(c, s) && pasosDe(c).filter(function (x) { return !M.h[x.id]; })[0];
    aula.className = "en-paso en-fin c-" + c.id;
    aula.innerHTML = '<div class="aula-barra"><div class="aula-barra-fila"><a class="aula-volver" href="#curso-' + c.id + '">' + c.n + "</a>" + barraAvance(hechos(c), pasosDe(c).length) + '</div></div><div class="fin-leccion">' + tapa(c.id) +
      '<h1 tabindex="-1">' + (falta ? "Te quedaron pasos sin hacer" : l.sin ? "Ya podés empezar" : "Terminaste la " + rotulo(c, l).toLowerCase()).replace("Terminaste la tema", "Terminaste el tema") + "</h1><p>" + (l.sin ? "" : l.t) + "</p>" +
      (falta ? '<a class="boton boton--sol" href="#' + falta.id + '">Completar lo que falta</a>' : s ? '<a class="boton boton--sol" href="#' + c.id + "-" + s.id + "-" + s.pasos[0].id + '">Ir a la ' + rotulo(c, s).toLowerCase() + "</a>" : '<a class="boton boton--sol" href="#educacion">Volver a Educación</a>').replace("Ir a la tema", "Ir al tema") +
      (r.length ? '<section class="entregar"><h2>Mostrarle la tarea a alguien</h2><p>Se arma un mensaje con tus ' + r.length + " respuestas. Vos elegís a quién mandárselo.</p><div class=\"acciones\">" + (navigator.share ? '<button class="boton" type="button" data-compartir>Compartir</button>' : "") + '<button class="boton boton--clara" type="button" data-copiar>Copiar mis respuestas</button></div><p class="resultado" role="status"></p></section>' : "") + "</div>";
    var b = $("[data-copiar]", aula), k = $("[data-compartir]", aula);
    // abre el menú del teléfono (mail, mensajes, redes); si el navegador no deja, copia
    if (k) k.addEventListener("click", function () {
      navigator.share({ text: txt }).catch(function (e) { if (e.name !== "AbortError") b.click(); });
    });
    if (b) b.addEventListener("click", function () {
      var m = $(".entregar .resultado", aula), mal = function () { m.textContent = "No se pudo copiar desde este aparato."; };
      try { navigator.clipboard.writeText(txt).then(function () { m.textContent = "Copiado. Ya lo podés pegar en un mensaje."; }, mal); } catch (e) { mal(); }
    });
  }
  function verGuia(c, k) {
    aula.className = "en-paso c-" + c.id;
    aula.innerHTML = '<div class="aula-barra"><div class="aula-barra-fila"><a class="aula-volver" href="#curso-' + c.id + '">' + c.n + '</a></div></div><article class="paso paso--solo"><header><h1 tabindex="-1">' + c[k].t + '</h1></header><section class="parte">' + c[k].b.map(function (b, m) { return pieza(b, c.id + "-" + k + "." + m); }).join("") + "</section></article>";
  }

  // ---------- Lector de los manuales: dibuja solo las hojas que están cerca, para no cargar el teléfono ----------
  var cierraLector = null;
  function verManual(c, m) {
    var ruta = archivo(c.id, m) + ".pdf", vivo = true, doc = null, tarea = null, ojo = null, yo;
    aula.className = "en-paso en-manual c-" + c.id;
    aula.innerHTML = '<div class="aula-barra"><div class="aula-barra-fila"><a class="aula-volver" href="#curso-' + c.id + '">' + c.n + '</a><h1 tabindex="-1">' + (m.v ? m.t : filtro(c.id) ? "Manual general" : c.manual) + "</h1>" +
      (/claude/.test(location.hostname) ? "" : '<a class="aula-abre" href="' + ruta + '" download>Descargar</a>') + '</div></div><div class="hojas"><p class="hojas-estado" role="status">Abriendo el manual…</p></div>';
    var caja = $(".hojas", aula), estado = $(".hojas-estado", aula);
    cierraLector = yo = function () { vivo = false; if (ojo) ojo.disconnect(); if (tarea) tarea.destroy().catch(function () {}); if (cierraLector === yo) cierraLector = null; };
    var base = new URL("lector/", document.baseURI).href;
    import(base + "pdf.js").then(function (P) {
      P.GlobalWorkerOptions.workerSrc = base + "pdf.worker.js";
      if (!vivo) return null;
      var t = tarea = P.getDocument({ url: new URL(ruta, document.baseURI).href, isEvalSupported: false });
      t.onProgress = function (x) { if (x.total && vivo) estado.textContent = "Abriendo el manual… " + Math.min(100, Math.round(x.loaded * 100 / x.total)) + "%"; };
      return t.promise;
    }).then(function (d) {
      if (!vivo || !d) return; doc = d;
      estado.remove();
      ojo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) dibuja(e.target); else e.target.textContent = ""; }); }, { rootMargin: "120% 0px" });
      for (var k = 1; k <= d.numPages; k++) { var h = document.createElement("div"); h.className = "hoja"; h.dataset.n = k; h.setAttribute("role", "img"); h.setAttribute("aria-label", "Hoja " + k + " de " + d.numPages); caja.appendChild(h); ojo.observe(h); }
    }).catch(function () { if (vivo) estado.innerHTML = 'No se pudo abrir el manual. Fijate si tenés conexión y probá de nuevo. El texto también está en <a href="#curso-' + c.id + '">El recorrido</a>.'; });
    function dibuja(h) {
      if (h.firstChild) return;
      var v = document.createElement("canvas"); h.appendChild(v);
      doc.getPage(+h.dataset.n).then(function (p) {
        if (!vivo || v.parentNode !== h) return;
        var w = h.clientWidth * Math.min(window.devicePixelRatio || 1, 2), s = p.getViewport({ scale: w / p.getViewport({ scale: 1 }).width });
        v.width = Math.round(s.width); v.height = Math.round(s.height);
        return p.render({ canvas: v, viewport: s }).promise;
      }).catch(function () { /* se cerró mientras dibujaba */ });
    }
  }

  // ---------- Respuestas: se guardan mientras se escribe ----------
  aula.addEventListener("input", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-r")) { if (t.value) M.r[t.id] = t.value; else delete M.r[t.id]; }
    else if (t.hasAttribute("data-ok")) { if (t.checked) M.r[t.id] = 1; else delete M.r[t.id]; }
    else if (t.dataset.op === "u") M.r[t.name] = +t.value;
    else if (t.dataset.op === "m") M.r[t.name] = [].map.call(aula.querySelectorAll('input[name="' + t.name + '"]:checked'), function (x) { return +x.value; });
    guardar();
    var p = t.closest("[data-presu]"); if (p) sumar(p);
    if (t.classList.contains("hueco")) t.classList.remove("bien", "mal");
  });
  aula.addEventListener("click", function (e) {
    var p = e.target.closest("[data-pal]"), q = e.target.closest("[data-comprobar]");
    if (p) {
      var l = M.r[p.dataset.pal] || [], v = +p.value, k = l.indexOf(v);
      if (k < 0) l.push(v); else l.splice(k, 1);
      M.r[p.dataset.pal] = l; p.setAttribute("aria-pressed", String(k < 0)); guardar();
    }
    if (q) {
      var c = q.closest(".con-huecos"), cl = JSON.parse(c.dataset.clave), h = c.querySelectorAll(".hueco"), b = 0;
      h.forEach(function (x, i) { var ok = norma(x.value) === norma(cl[i]); if (ok) b++; x.classList.toggle("bien", ok); x.classList.toggle("mal", !ok); });
      $(".resultado", c).innerHTML = b === h.length ? "¡Muy bien! Están todas." : "Tenés " + b + " de " + h.length + '. <button type="button" class="enlace" data-ver>Ver las palabras</button>';
    }
    if (e.target.closest("[data-ver]")) { var d = e.target.closest(".con-huecos"); $(".resultado", d).textContent = JSON.parse(d.dataset.clave).map(function (w) { return w.replace(/[.,;:”“"]+/g, ""); }).join(", "); }
  });

  // ---------- Direcciones: #curso-familia, #familia-l1-p2, #familia-l1-fin. Con la edad ya elegida: #curso-teologia-hasta-30 ----------
  var TITULO = document.title;
  function mostrar(foco) {
    var h = location.hash.slice(1), d = /^curso-([a-z]+)-([a-z0-9-]+)$/.exec(h);
    if (d && versiones(d[1]).some(function (z) { return (z.v || "general") === d[2]; })) { M.f[d[1]] = d[2]; guardar(); h = "curso-" + d[1]; }
    var m = /^curso-([a-z]+)$/.exec(h) || /^([a-z]+)-(l\d+)-([a-z0-9]+)$/.exec(h) || /^([a-z]+)-(guia|hizo)$/.exec(h) || /^([a-z]+)-(manual)-([a-z0-9-]+)$/.exec(h), i = m && info(m[1]);
    if (!i || !i.listo) {
      if (cierraLector) cierraLector();
      if (!aula.hidden) { aula.hidden = true; aula.innerHTML = ""; main.hidden = false; document.body.classList.remove("en-aula"); document.title = TITULO; pintarCatalogo(); var e = h && document.getElementById(h); if (e) e.scrollIntoView(); else scrollTo(0, 0); }
      return;
    }
    cargar(i.id, function (c) {
      if (cierraLector) cierraLector();
      var pdf = m[2] === "manual" && versiones(c.id).filter(function (z) { return (z.v || "general") === m[3]; })[0];
      var l = m[2] && !/guia|hizo|manual/.test(m[2]) && c.lecciones.filter(function (x) { return x.id === m[2]; })[0], x = l && pasosDe(c).filter(function (y) { return y.id === h; })[0];
      var cerrada = c.lecciones.filter(function (z) { return z.id === m[2]; })[0];
      if (cerrada && !abierta(c, cerrada)) { l = x = null; history.replaceState(null, "", "#curso-" + c.id); }
      main.hidden = true; aula.hidden = false; document.body.classList.add("en-aula");
      if (pdf) verManual(c, pdf); else if (m[2] === "guia" && c.guia) verGuia(c, "guia"); else if (m[2] === "hizo" && c.hizo) verGuia(c, "hizo"); else if (l && m[3] === "fin") verFin(c, l); else if (x) verPaso(c, x); else verCurso(c);
      document.title = c.n + (x ? ", " + rotulo(c, l).toLowerCase() : "") + " | Pueblo de Dios";
      document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, 0); document.documentElement.style.scrollBehavior = "";
      if (foco) { var t = $("h1", aula); if (t) t.focus({ preventScroll: true }); }
    });
  }
  window.addEventListener("hashchange", function () { mostrar(true); });
  pintarCatalogo();
  mostrar(false);
  if (aula.hidden && location.hash.length > 1) { var ancla = document.getElementById(location.hash.slice(1)); if (ancla) requestAnimationFrame(function () { ancla.scrollIntoView({ behavior: "instant" }); }); }
})();
