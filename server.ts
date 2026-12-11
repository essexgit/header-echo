// header-echo: answers every request with the headers it arrived with,
// so you can see what a host's front door (proxy) adds, keeps or replaces.
// It keeps nothing and logs nothing: each caller sees only their own request.

const port = Number(process.env.PORT ?? 8080);

const server = Bun.serve({
  port,
  fetch(request, server) {
    const url = new URL(request.url);
    const body = {
      method: request.method,
      path: url.pathname,
      // The address of whatever connected to this process: behind a host's proxy, that's the proxy.
      connectedFrom: server.requestIP(request)?.address ?? null,
      headers: Object.fromEntries(request.headers),
    };
    return new Response(JSON.stringify(body, null, 2) + "\n", {
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  },
});

console.log(`header-echo listening on port ${server.port}`);
