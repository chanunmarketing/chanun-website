// Send visitors from the old address and from www to https://chanunclinic.com (same path).
// Preview deployments (xxxx.chanunclinic.pages.dev) are left alone.
const CANONICAL = 'chanunclinic.com';
// chanunclinic.pages.dev is added back once the new DNS has spread everywhere (from 15 Dec 2026).
const OLD_HOSTS = new Set(['www.chanunclinic.com']);

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (OLD_HOSTS.has(url.hostname)) {
    url.hostname = CANONICAL;
    url.protocol = 'https:';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
