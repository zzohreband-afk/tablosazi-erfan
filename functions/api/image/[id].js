
export async function onRequest({ params, env }) {
  if (!env.DB) {
    return new Response("D1 database not configured", {
      status: 503
    });
  }

  const row = await env.DB
    .prepare("SELECT image_data, image_type FROM works WHERE id = ?")
    .bind(params.id)
    .first();

  if (!row || !row.image_data) {
    return new Response("Not found", {
      status: 404
    });
  }

  const headers = new Headers();

  headers.set(
    "content-type",
    row.image_type || "application/octet-stream"
  );

  headers.set("cache-control", "public, max-age=3600");

  return new Response(row.image_data, {
    status: 200,
    headers
  });
}
