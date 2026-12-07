/* AI SL Smart Design 10.31 - where the panel's requests go.
   The panel is served either by this PC's service (https://localhost:44317/, development and the developer
   registration) or from the public web (GitHub Pages: Microsoft 365 Centralized Deployment does not accept localhost
   addresses in a manifest). Loaded first by every page:
     AIVB_SERVICE  the service on this PC - every /api/ request goes there (activation, Claude, PowerPoint commands)
     AIVB_HERE     the folder the page came from - the panel's own files (scripts, packs, icons) are taken from there
     aivbUrl(u)    an absolute path ("/api/x", "/assets/y.png") made into the right full address
   fetch() is wrapped once so the rest of the code keeps its absolute paths. The page itself holds no key and no secret:
   without the service on this PC (installed by AI-SL-Smart-Design-Setup.exe) and an activation key it does nothing. */
(function () {
  const local = /^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
  window.AIVB_SERVICE = local ? location.origin : 'https://localhost:44317';
  window.AIVB_HERE = local ? location.origin + '/' : location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  window.AIVB_WEB = !local;
  window.aivbUrl = u => (typeof u !== 'string' || u.charAt(0) !== '/' || u.charAt(1) === '/') ? u
    : (u.indexOf('/api/') === 0 ? window.AIVB_SERVICE + u : window.AIVB_HERE + u.slice(1));
  if (local) return;
  const f = window.fetch.bind(window);
  window.fetch = (u, o) => f(typeof u === 'string' ? window.aivbUrl(u) : u, o);
})();
