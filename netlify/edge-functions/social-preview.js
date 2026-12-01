// Complete localized HTML is identical for visitors and crawlers.
import pages from './generated/pages.js';

export default async (request, context) => {
  if (!['GET', 'HEAD'].includes(request.method)) return context.next();
  const url = new URL(request.url);
  if (url.hostname === 'www.qse-lab.com') {
    url.hostname = 'qse-lab.com'; url.protocol = 'https:';
    return Response.redirect(url, 301);
  }
  const russianPath = /^\/ru(?:\/|$)/.test(url.pathname);
  const path = russianPath ? url.pathname.slice(3) || '/' : url.pathname;
  const bareRoute = path === '/index.html' ? '/' : path.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const route = Object.hasOwn(pages, bareRoute) ? bareRoute : bareRoute.replace(/\/index$/, '') + '/';
  if (!Object.hasOwn(pages, route)) return context.next();
  const requested = url.searchParams.get('lang');
  const recognized = Object.hasOwn(pages[route], requested);
  const language = recognized ? requested : russianPath ? 'ru' : 'en';
  const pathname = language === 'ru' ? '/ru' + route : route;
  if (url.pathname !== pathname || requested !== null && (!recognized || language === 'ru')) {
    url.pathname = pathname;
    if (!recognized || language === 'ru') url.searchParams.delete('lang');
    return Response.redirect(url, 301);
  }
  return new Response(request.method === 'HEAD' ? null : pages[route][language], {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Language': language, 'Cache-Control': 'public, max-age=0, must-revalidate', 'X-Content-Type-Options': 'nosniff' }
  });
};

export const config = { path: ['/', '/index.html', '/beauty', '/beauty/', '/beauty.html', '/clinic-demo', '/clinic-demo/', '/clinic-demo.html', '/consultant-demo', '/consultant-demo/', '/consultant-demo.html', '/terms', '/terms/', '/terms.html', '/warranty', '/warranty/', '/warranty.html', '/services', '/services.html', '/services/*', '/portfolio', '/portfolio/', '/portfolio.html', '/contact', '/contact/', '/contact.html', '/business-start', '/business-start.html', '/business-start/', '/business-start/index.html', '/ru', '/ru/*'] };
