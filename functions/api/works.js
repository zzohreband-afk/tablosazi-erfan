
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function auth(request, env) {
  return !!env.ADMIN_PASSWORD &&
    request.headers.get("Authorization") ===
    "Bearer " + env.ADMIN_PASSWORD;
}

export async function onRequest({ request, env, params }) {
  const id = params?.id;

  console.log("STEP 1: Request received", request.method);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (!env.DB) {
    console.error("STEP ERROR: DB binding missing");
    return json({ step: "database_binding", error: "DB missing" }, 503);
  }

  if (request.method === "GET" && !id) {
    try {
      console.log("STEP 2: Reading database");

      const { results = [] } = await env.DB
        .prepare(
          "SELECT id, title, description, created_at FROM works ORDER BY created_at DESC"
        )
        .all();

      return json(results);
    } catch (error) {
      console.error("GET ERROR:", error);
      return json({
        step: "database_read",
        error: error.message
      }, 500);
    }
  }

  if (!auth(request, env)) {
    console.error("STEP ERROR: Authentication failed");
    return json({
      step: "authentication",
      error: "Unauthorized"
    }, 401);
  }

  if (request.method === "POST" && !id) {
    try {
      console.log("STEP 2: Reading form");

      const form = await request.formData();

      const title = String(form.get("title") || "").trim();
      const description = String(form.get("description") || "").trim();
      const file = form.get("image");

      if (!title || !file || typeof file.arrayBuffer !== "function") {
        return json({
          step: "form_validation",
          error: "Title and image required"
        }, 400);
      }

      console.log("STEP 3: Validating image", file.size, file.type);

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
      ];

      if (!allowedTypes.includes(file.type)) {
        return json({
          step: "image_validation",
          error: "Invalid image type"
        }, 400);
      }

      if (file.size > 716800) {
        return json({
          step: "image_validation",
          error: "Image exceeds 700 KB"
        }, 400);
      }

      console.log("STEP 4: Reading image");

      const imageData = new Uint8Array(
        await file.arrayBuffer()
      );

      const imageId = crypto.randomUUID();

      console.log("STEP 5: Saving to D1");

      await env.DB.prepare(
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

      console.log("STEP 6: Upload successful");

      return json({
        ok: true,
        step: "complete",
        id: imageId
      }, 201);

    } catch (error) {
      console.error("POST ERROR:", error);

      return json({
        step: "upload_processing",
        error: error.message || String(error)
      }, 500);
    }
  }

  if (request.method === "DELETE" && id) {
    try {
      await env.DB
        .prepare("DELETE FROM works WHERE id = ?")
        .bind(id)
        .run();

      return json({ ok: true });
    } catch (error) {
      console.error("DELETE ERROR:", error);

      return json({
        step: "delete",
        error: error.message
      }, 500);
    }
  }

  return json({ error: "Method not allowed" }, 405);
}
