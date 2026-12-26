
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function isAuthorized(request, env) {
  const password = env.ADMIN_PASSWORD;
  const authorization = request.headers.get("Authorization");
  return Boolean(password) && authorization === `Bearer ${password}`;
}

export async function onRequest({ request, env }) {
  const method = request.method;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const adminView = url.searchParams.get("admin") === "1";

  if (method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (!env.DB) {
    return json({
      step: "database_binding",
      error: "اتصال پایگاه داده برقرار نیست."
    }, 503);
  }

  // فهرست عمومی برای نمایش گالری سایت
  if (method === "GET" && !adminView) {
    try {
      const { results = [] } = await env.DB
        .prepare(
          "SELECT id, title, description, created_at FROM works ORDER BY created_at DESC"
        )
        .all();
      return json(results);
    } catch (error) {
      console.error("PUBLIC GET ERROR:", error);
      return json({
        step: "database_read",
        error: error.message || String(error)
      }, 500);
    }
  }

  // فهرست مدیریتی، ثبت و حذف فقط با رمز مدیریت
  if (!isAuthorized(request, env)) {
    return json({
      step: "authentication",
      error: "رمز مدیریت صحیح نیست."
    }, 401);
  }

  if (method === "GET" && adminView) {
    try {
      const { results = [] } = await env.DB
        .prepare(
          "SELECT id, title, description, created_at FROM works ORDER BY created_at DESC"
        )
        .all();
      return json(results);
    } catch (error) {
      console.error("ADMIN GET ERROR:", error);
      return json({
        step: "database_read",
        error: error.message || String(error)
      }, 500);
    }
  }

  if (method === "POST") {
    try {
      const form = await request.formData();
      const title = String(form.get("title") || "").trim();
      const description = String(form.get("description") || "").trim();
      const file = form.get("image");

      if (!title || !file || typeof file.arrayBuffer !== "function") {
        return json({
          step: "form_validation",
          error: "عنوان و تصویر الزامی است."
        }, 400);
      }

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        return json({
          step: "image_validation",
          error: "فرمت تصویر باید JPG، PNG یا WebP باشد."
        }, 400);
      }

      if (file.size <= 0 || file.size > 716800) {
        return json({
          step: "image_validation",
          error: "حجم تصویر باید بیشتر از صفر و حداکثر ۷۰۰ کیلوبایت باشد."
        }, 400);
      }

      const imageData = new Uint8Array(await file.arrayBuffer());
      const imageId = crypto.randomUUID();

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

  if (method === "DELETE") {
    try {
      if (!id) {
        return json({
          step: "delete_validation",
          error: "شناسه نمونه‌کار ارسال نشده است."
        }, 400);
      }

      await env.DB
        .prepare("DELETE FROM works WHERE id = ?")
        .bind(id)
        .run();

      return json({ ok: true });
    } catch (error) {
      console.error("DELETE ERROR:", error);
      return json({
        step: "delete",
        error: error.message || String(error)
      }, 500);
    }
  }

  return json({ error: "Method not allowed" }, 405);
}
