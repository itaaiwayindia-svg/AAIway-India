export async function onRequestGet({ request, env }) {
  const assetUrl = new URL("/data/site.json", request.url);
  const assetRes = await env.ASSETS.fetch(assetUrl);

  if (!assetRes.ok) {
    return new Response(
      JSON.stringify({ detail: "Site content not found." }),
      { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  }

  return new Response(assetRes.body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
