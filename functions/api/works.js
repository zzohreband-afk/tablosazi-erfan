
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function auth(request, env) {
  return !!env.ADMIN_PASSWORD &&
    request.headers.get("Authorization") ===
    "Bearer " + env.ADMIN_PASSWORD;
}

export async function onRequest({ request, env, params }) {
  if (!env.DB) {
    return json({ error: "D1 database not configured" }, 503);
  }

  const id = params?.id;
if (request.method === "POST" && !id) {
  return json({
    diagnostic: true,
    message: "POST handler reached successfully"
  }, 418);
}
  if (request.method === "GET" && !id) {
    try {
      const { results = [] } = await env.DB
        .prepare(
          "SELECT id, title, description, created_at FROM works ORDER BY created_at DESC"
        )
        .all();

      return json(results);
    } catch (error) {
      console.error("GET works error:", error);
      return json({
        error: "Database read failed",
        details: error.message
      }, 500);
    }
  }

  if (!auth(request, env)) {
    return json({ error: "Unauthorized" }, 401);
  }

  if (request.method === "POST" && !id) {
    try {
      const form = await request.formData();

      const title = String(form.get("title") || "").trim();
      const description = String(form.get("description") || "").trim();
      const file = form.get("image");

      if (!title || !file || typeof file.arrayBuffer !== "function") {
        return json({ error: "Title and image required" }, 400);
      }

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
      ];

      if (file.size > 716800 || !allowedTypes.includes(file.type)) {
        return json({
          error: "Image must be JPG, PNG or WebP and smaller than 700 KB"
        }, 400);
      }

      const imageData = await file.arrayBuffer();
      const imageId = crypto.randomUUID();

      const result = await env.DB.prepare(
        `INSERT INTO works
        (id, title, description, image_key, created_at, image_data, image_type)
        VALUES (?, ?, ?, '', ?, ?, ?)`
      ).bind(
        imageId,
        title,
        description,
        Date.now(),
        imageData,
        file.type
      ).run();

      console.log("Image saved successfully:", imageId, result.success);

      return json({
        ok: true,
        id: imageId
      }, 201);

    } catch (error) {
      console.error("POST works error:", error);

      return json({
        error: "Image upload failed",
        details: error.message || String(error)
      }, 500);
    }
  }

  if (request.method === "DELETE" && id) {
    try {
      const row = await env.DB
        .prepare("SELECT id FROM works WHERE id = ?")
        .bind(id)
        .first();

      if (!row) {
        return json({ error: "Not found" }, 404);
      }

      await env.DB
        .prepare("DELETE FROM works WHERE id = ?")
        .bind(id)
        .run();

      return json({ ok: true });

    } catch (error) {
      console.error("DELETE works error:", error);
      return json({
        error: "Delete failed",
        details: error.message
      }, 500);
    }
  }

  return json({ error: "Method not allowed" }, 405);
}
