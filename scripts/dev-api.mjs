// `astro dev` serves only the static site. This runs /api/* through the same
// worker used in production, so the forms can be tried locally. Without
// DCM_API_URL in the environment, submissions go to the live DCM.
export default function devApi() {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        try {
          const { default: worker } = await server.ssrLoadModule('/worker/index.ts');
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
          const request = new Request(new URL(req.url, 'http://localhost'), {
            method: req.method,
            headers: { 'content-type': req.headers['content-type'] ?? 'application/json' },
            body: hasBody ? Buffer.concat(chunks) : undefined,
          });
          const env = {
            ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) },
            DCM_API_URL: process.env.DCM_API_URL,
            DCM_TENANT_SLUG: process.env.DCM_TENANT_SLUG,
            DCM_CATEGORY_SLUG: process.env.DCM_CATEGORY_SLUG,
          };
          const response = await worker.fetch(request, env);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
