/* Zoox Bot - paso 15: burbuja, ventana y menu (botones aun sin flujo) */
(function () {
  var MENU = [
    "🐾 Reservar sesión (ZOOX Studio)",
    "💰 Paquetes y precios",
    "🎨 ZOOX Arts",
    "🏢 ZOOX Brands (negocios pet)",
    "💬 Hablar por WhatsApp",
    "✍️ Escribir mi duda"
  ];

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  var btn = el("button", "", "🐾");
  btn.id = "zbot-btn";
  btn.setAttribute("aria-label", "Abrir chat con Zoox Bot");

  var win = el("div");
  win.id = "zbot-win";
  win.setAttribute("role", "dialog");
  win.setAttribute("aria-label", "Zoox Bot");

  var head = el("div", "zbot-head");
  head.appendChild(el("span", "zbot-title", "Zoox Bot"));
  var close = el("button", "", "✕");
  close.id = "zbot-close";
  close.setAttribute("aria-label", "Cerrar chat");
  head.appendChild(close);

  var msgs = el("div");
  msgs.id = "zbot-msgs";
  var opts = el("div", "zbot-opts");

  win.appendChild(head);
  win.appendChild(msgs);
  win.appendChild(opts);

  function say(text, who) {
    msgs.appendChild(el("div", "zbot-msg zbot-" + who, text));
    msgs.scrollTop = msgs.scrollHeight;
  }

  MENU.forEach(function (t) {
    var b = el("button", "zbot-opt", t);
    b.addEventListener("click", function () {
      say(t, "user");
      say("Pronto podré ayudarte con esto 🐾", "bot");
    });
    opts.appendChild(b);
  });

  var started = false;
  function toggle() {
    var open = win.classList.toggle("zbot-open");
    if (open && !started) {
      started = true;
      say("¡Hola! Soy Zoox Bot 🐾 ¿En qué te ayudo?", "bot");
    }
  }
  btn.addEventListener("click", toggle);
  close.addEventListener("click", toggle);

  document.body.appendChild(btn);
  document.body.appendChild(win);
})();
