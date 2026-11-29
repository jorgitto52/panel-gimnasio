/* Captura de leads para la web del gimnasio.
 *
 * Se pega UNA vez en la web del gimnasio (antes de </body>):
 *
 *   <script src="https://TU-USUARIO.github.io/motor-piloto/captura.js"
 *           data-clave="CLAVE-WEB-DEL-GIMNASIO"
 *           data-url="https://xxxxxxxx.supabase.co"
 *           data-key="sb_publishable_..." defer></script>
 *
 * Cada vez que alguien envía un formulario de contacto con teléfono o correo,
 * se manda una copia a nuestra base de datos. El formulario sigue funcionando
 * igual que antes (al gimnasio le sigue llegando su correo de siempre).
 * No lee nada de la base de datos: solo puede crear leads de ese gimnasio.
 * Para excluir un formulario: <form data-sin-captura>.
 */
(function () {
  var s = document.currentScript;
  if (!s) return;
  var CLAVE = s.getAttribute("data-clave"), URL = s.getAttribute("data-url"), KEY = s.getAttribute("data-key");
  if (!CLAVE || !URL || !KEY) return;

  var CAMPOS = {
    nombre: /(^|[_\-\s])(nombre|name|first|nom|full)/i,
    telefono: /(tel|phone|movil|m[oó]vil|whatsapp|celular)/i,
    email: /(e-?mail|correo)/i,
    mensaje: /(mensaje|message|comentario|consulta|coment|texto|pregunta)/i
  };
  function etiqueta(el) {
    var t = [el.name, el.id, el.getAttribute("placeholder"), el.getAttribute("aria-label"), el.type].join(" ");
    if (el.id) { var l = document.querySelector('label[for="' + el.id + '"]'); if (l) t += " " + l.textContent; }
    var p = el.closest("label"); if (p) t += " " + p.textContent;
    return t;
  }
  function leer(form) {
    var out = {};
    var els = form.querySelectorAll("input, textarea");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], v = (el.value || "").trim();
      if (!v || el.type === "hidden" || el.type === "password" || el.type === "checkbox" || el.type === "radio") continue;
      var t = etiqueta(el);
      if (!out.email && (el.type === "email" || CAMPOS.email.test(t))) out.email = v;
      else if (!out.telefono && (el.type === "tel" || CAMPOS.telefono.test(t))) out.telefono = v;
      else if (!out.mensaje && (el.tagName === "TEXTAREA" || CAMPOS.mensaje.test(t))) out.mensaje = v;
      else if (!out.nombre && CAMPOS.nombre.test(t)) out.nombre = v;
    }
    return out;
  }
  function enviar(d) {
    try {
      fetch(URL.replace(/\/$/, "") + "/rest/v1/rpc/registrar_lead", {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: KEY },
        body: JSON.stringify({ p_clave: CLAVE, p_nombre: d.nombre || null, p_telefono: d.telefono || null,
          p_email: d.email || null, p_mensaje: d.mensaje || null, p_pagina: location.pathname })
      }).catch(function () {});
    } catch (e) {}
  }
  document.addEventListener("submit", function (ev) {
    var f = ev.target;
    if (!f || f.tagName !== "FORM" || f.hasAttribute("data-sin-captura")) return;
    if (f.querySelector('input[type="password"]')) return;          // formularios de acceso: nunca
    var d = leer(f);
    if (d.telefono || d.email) enviar(d);                            // buscadores y similares: se ignoran
  }, true);
})();
