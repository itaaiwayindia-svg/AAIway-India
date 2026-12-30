async function serveContent(request, env, isHead = false) {
  const assetUrl = new URL("/data/site.json", request.url);
  const assetRes = await env.ASSETS.fetch(assetUrl);

  if (!assetRes.ok) {
    return new Response(
      isHead ? null : JSON.stringify({ detail: "Site content not found." }),
      {
        status: 503,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }

  return new Response(isHead ? null : assetRes.body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

export async function onRequestGet({ request, env }) {
  return serveContent(request, env, false);
}

export async function onRequestHead({ request, env }) {
  return serveContent(request, env, true);
}
