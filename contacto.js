// La dirección vieja (github.io) lleva sola a la nueva, en la misma página y sección
if (/\.github\.io$/.test(location.hostname)) {
  location.replace("https://pueblodedios.pages.dev" + location.pathname.replace(/^\/[^\/]+/, "") + location.search + location.hash);
}
// Datos de contacto de la iglesia. Es el único lugar donde se cargan: de acá los toma toda la web.
// Lo que queda vacío no se muestra.
window.IGLESIA = {
  buzon: "9544bef9-101d-42c0-b43e-4bed7f7d54c8",       // clave de Web3Forms: con ella, las cajas de mensaje llegan al mail de quien la pidió. La clave puede ser pública; el mail no se escribe acá
  whatsapp: "",    // solo números, con 549 adelante: "549291XXXXXXX"
  mail: "",        // "contacto@..."
  instagram: "",   // dirección completa: "https://www.instagram.com/..."
  facebook: "",
  youtube: "",
  culto: "https://youtu.be/y3W6iPS7AjA"        // link del culto de refundación: es el "Video de prueba" de Testimonios
};
(function () {
  "use strict";
  // Los botones que llevan a la caja de mensaje la dejan empezada con lo que la persona eligió
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-mensaje]");
    if (!a) return;
    try { sessionStorage.setItem("pdd-mensaje", a.dataset.mensaje); } catch (x) { /* la caja se abre vacía */ }
    if (window.ponerMensaje) window.ponerMensaje();
  });
  // Manda un mensaje al buzón. Devuelve una promesa: se cumple solo si el mensaje salió
  window.mandar = function (asunto, datos) {
    if (!window.IGLESIA.buzon) return Promise.reject(new Error("sin buzón"));
    var d = { access_key: window.IGLESIA.buzon, subject: asunto, from_name: "Web Pueblo de Dios" };
    Object.keys(datos).forEach(function (k) { if (datos[k]) d[k] = datos[k]; });
    return fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d)
    }).then(function (r) { return r.json(); }).then(function (r) { if (!r.success) throw new Error("no salió"); });
  };
})();
