import { getDevActorHeaders } from "@/lib/api/roles";

export async function GET(request: Request) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!baseUrl) {
    return Response.json({ error: { message: "NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi." } }, { status: 500 });
  }

  const upstreamUrl = new URL(`${baseUrl.replace(/\/+$/, "")}/learning/materials`);
  const requestUrl = new URL(request.url);

  for (const key of ["topicId", "page", "limit"]) {
    const value = requestUrl.searchParams.get(key);

    if (value !== null) {
      upstreamUrl.searchParams.set(key, value);
    }
  }

  const headers = new Headers({ Accept: "application/json" });
  Object.entries(getDevActorHeaders()).forEach(([key, value]) => headers.set(key, value));

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      headers,
      cache: "no-store",
    });

    const responseBody = await upstreamResponse.text();
    const responseHeaders = new Headers();
    const contentType = upstreamResponse.headers.get("content-type");

    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }

    return new Response(responseBody || null, {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "API Gateway tidak dapat dijangkau.";

    return Response.json({ error: { message, code: "UPSTREAM_UNAVAILABLE" } }, { status: 502 });
  }
}
