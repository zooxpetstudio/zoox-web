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
      const fotos = lista.objects.map(o => o.key.split("/").pop()).filter(n => /^[\w.-]+$/.test(n));
      return json({ mascota: ses.mascota, paquete: ses.paquete, fase: ses.fase, fotos });
    }
    if (url.pathname === "/api/foto") {
      const s = url.searchParams.get("s") || "";
      const clave = url.searchParams.get("k") || "";
      const f = url.searchParams.get("f") || "";
      if (!/^[a-z0-9-]{4,40}$/.test(s) || !/^[\w.-]+$/.test(f)) return new Response("No", { status: 400 });
      const raw = await env.FAVORITAS.get("sesion:" + s);
      const ses = raw && JSON.parse(raw);
      if (!ses || ses.clave !== clave) return new Response("No", { status: 401 });
      const obj = await env.FOTOS.get(`${s}/${ses.fase}/${f}`);
      if (!obj) return new Response("No existe", { status: 404 });
      const h = new Headers({ "Content-Type": obj.httpMetadata?.contentType || "image/jpeg", "Cache-Control": "private, max-age=3600" });
      if (url.searchParams.get("d") === "1" && ses.fase === "entrega") h.set("Content-Disposition", `attachment; filename="${f}"`);
      return new Response(obj.body, { headers: h });
    }
        if (url.pathname === "/api/fav" && request.method === "POST") {
      const { s, clave, f, on } = await request.json().catch(() => ({}));
      if (!/^[a-z0-9-]{4,40}$/.test(s || "")) return json({ error: "No" }, 401);
      const raw = await env.FAVORITAS.get("sesion:" + s);
      const ses = raw && JSON.parse(raw);
      if (!ses || ses.clave !== clave) return json({ error: "No" }, 401);
      const key = "fav:" + s;
      let favs = JSON.parse((await env.FAVORITAS.get(key)) || "[]");
      if (f !== undefined) {
        if (ses.fase !== "seleccion") return json({ error: "Selección cerrada" }, 403);
        if (!/^[\w.-]+$/.test(f) || !(await env.FOTOS.head(`${s}/seleccion/${f}`))) return json({ error: "Foto inválida" }, 400);
        favs = favs.filter(x => x !== f);
        if (on) {
          if (favs.length >= ses.paquete) return json({ error: "limite", favoritas: favs }, 409);
          favs.push(f);
        }
        await env.FAVORITAS.put(key, JSON.stringify(favs));
      }
      return json({ favoritas: favs, paquete: ses.paquete });
    }
        if (url.pathname === "/galeria-cliente" || url.pathname === "/galeria-cliente/") {
      url.pathname = "/galeria-cliente/index.html";
      return env.ASSETS.fetch(new Request(url, request));
    }
    return env.ASSETS.fetch(request);
  }
};