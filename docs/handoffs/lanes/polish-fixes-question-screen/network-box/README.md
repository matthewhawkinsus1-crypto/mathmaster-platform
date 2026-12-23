# A network box the app does not call offline

Copies for reading. They ran from a scratch folder, written `<scratch>` here.

**The problem.** In a network namespace with only the loopback address, Chromium says it is offline (`navigator.onLine` is false). The app then shows "Waiting for connection" and queues what a student saves. Journeys fail for that alone: `submitAndFinishJourneys` had 6 failures there. In this box main passes it, 51 of 51.

**What `netns2.py` does.** It starts loopback, then adds one more network interface, of type "bridge", with an address and no route. The browser takes that for a connection. Nothing can leave through it. A "dummy" interface is not supported in this container.

| File | What it is |
| --- | --- |
| `netns2.py` | Sets up the namespace, then runs the command it is given |
| `inside2.sh` | Drops the proxy settings and starts a command in that namespace: `inside2.sh node driver.mjs` |
| `guarded.mjs` | Playwright with every non-local request refused and logged. Drivers take it through `PLAYWRIGHT_MODULE` |
| `proveblock.mjs`, `online.mjs` | The proof run, and what the browser says of its connection |

**The proof run, 23 December, before any page of the app was opened in this box**

| Check | Result |
| --- | --- |
| `navigator.onLine` | true; with loopback only, false |
| Six calls from an empty page (five hosts and a web socket), both layers on | 6 refused |
| Opening a real address as a page | refused |
| The same six calls with the request block off, namespace alone | 6 refused |
| Got out | 0 |

**Do not rely on Chromium's `--host-resolver-rules` as a layer.** The Chromium installed here sends its traffic through this machine's proxy, which gets round that switch.

**Start one or two dev servers at a time.** Each takes a lot of memory; my container restarted while eleven were running.
