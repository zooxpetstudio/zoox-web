const json = (d, status = 200) =>
  new Response(JSON.stringify(d), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/login" && request.method === "POST") {
      const { s, clave } = await request.json().catch(() => ({}));
      if (!/^[a-z0-9-]{4,40}$/.test(s || "")) return json({ error: "Datos incorrectos" }, 401);
      const raw = await env.FAVORITAS.get("sesion:" + s);
      const ses = raw && JSON.parse(raw);
      if (!ses || ses.clave !== clave) return json({ error: "Datos incorrectos" }, 401);
      const lista = await env.FOTOS.list({ prefix: `${s}/${ses.fase}/` });
      const fotos = lista.objects.map(o => o.key.split("/").pop());
      return json({ mascota: ses.mascota, paquete: ses.paquete, fase: ses.fase, fotos });
    }

    return env.ASSETS.fetch(request);
  }
};