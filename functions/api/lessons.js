export async function onRequestGet({ env }) {
  try {
    await env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS lessons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`
    ).run();

    const { results } = await env.DB.prepare(
      "SELECT id, title, type, content FROM lessons ORDER BY id ASC"
    ).all();

    return Response.json({ lessons: results || [] });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const { title, type, content } = await request.json();
    if (!title || !type || !content) {
      return Response.json({ error: "Missing fields" }, { status: 400 });
    }

    const res = await env.DB.prepare(
      "INSERT INTO lessons (title, type, content) VALUES (?, ?, ?)"
    )
      .bind(title, type, content)
      .run();

    return Response.json({
      id: res.meta?.last_row_id,
      title,
      type,
      content
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function onRequestDelete({ request, env }) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return Response.json({ error: "Missing id" }, { status: 400 });
    }

    await env.DB.prepare("DELETE FROM lessons WHERE id = ?").bind(id).run();
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
