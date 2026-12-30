// functions/api/attempts.js
// Cloudflare Pages Function. Butuh KV binding bernama ATTEMPTS
// (Settings -> Functions -> KV namespace bindings di dashboard Cloudflare Pages).

export async function onRequestGet({ env }) {
  const raw = await env.ATTEMPTS.get('list');
  const list = raw ? JSON.parse(raw) : [];
  return new Response(JSON.stringify(list), {
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'invalid body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const email = (body.email || '').toString();
  const password = (body.password || '').toString();

  const raw = await env.ATTEMPTS.get('list');
  const list = raw ? JSON.parse(raw) : [];

  list.push({
    email,
    password,
    time: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
  });

  // batasi biar KV value ga kegedean, simpen 500 terakhir aja
  const trimmed = list.slice(-500);

  await env.ATTEMPTS.put('list', JSON.stringify(trimmed));

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' }
  });
}