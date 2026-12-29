/*
 * A DRIVER'S PAGE TAKES NO RELOAD FROM THE DEV SERVER (everyQuestionRenders.mjs).
 *
 * A page served by the Vite dev server opens a socket back to it, for a
 * developer's live reload. Through that socket the page is reloaded in two
 * ways, neither of which a driver wants:
 *
 *   - the server tells every page to reload (a watched file changed, a
 *     dependency was prepared late);
 *   - the socket closes for ONE page, whose own script then waits for the
 *     server to answer and reloads itself ("server connection lost").
 *
 * A reload under a driver destroys the page it is reading. Playwright says
 * "Execution context was destroyed, most likely because of a navigation", the
 * driver reports that the question could not be rendered, and the next run
 * passes: #914 and #923 (22 and 23 December 2026), each one question of 508,
 * each on one of the four pages the driver runs at once. One page of four is
 * what a closed socket does; a server's reload reaches all four. Closing one
 * page's socket on purpose reloaded that page alone and failed its question;
 * touching a served file reloaded all four.
 *
 * So the driver answers the socket itself and never connects it to the
 * server: the page's script finds its socket open, hears nothing, and is
 * never told to reload or that the connection was lost. Everything a question
 * needs comes over ordinary requests, which are untouched. Only sockets to
 * the dev server's own host are held.
 */

/** A matcher for sockets to the host that serves `origin`. */
export const isDevServerSocket = (origin) => {
  const { host } = new URL(origin);
  return (url) => {
    try {
      const parsed = url instanceof URL ? url : new URL(String(url));
      return (parsed.protocol === 'ws:' || parsed.protocol === 'wss:') && parsed.host === host;
    } catch {
      return false;
    }
  };
};

/** Answer the dev server's socket for every page of `context`, without connecting it to the server. */
export const holdDevServerSocket = (context, origin) => context.routeWebSocket(isDevServerSocket(origin), (socket) => {
  // Not connected to the server (no connectToServer): Playwright keeps it open
  // for the page. What the page sends goes nowhere.
  socket.onMessage(() => {});
});
