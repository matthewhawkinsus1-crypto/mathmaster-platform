/*
 * THE LAUNCH CERTIFICATION'S DEVICE FARM: a class's simulated student devices
 * spread over worker threads (deviceFarmWorker.mjs), driven from the test.
 *
 * Each worker hosts its share of devices and its own copy of the callables.
 * The test addresses a device by student id; the farm forwards the call to
 * the worker that holds it and returns plain data (a device's `view()`).
 */
import { Worker } from 'node:worker_threads';
import os from 'node:os';

const WORKER_URL = new URL('./deviceFarmWorker.mjs', import.meta.url);

/**
 * A TRANSPORT FAULT: the SDK's report of a Listen stream that died on a
 * mis-framed gRPC message — "RESOURCE_EXHAUSTED: Received message larger than
 * max (N vs 17825792)", where N is four bytes from inside a message read as
 * its length (CI, 20 and 21 Dec 2026: 1970168680 is ASCII "unch"). The device
 * is then deaf through the SDK's maximum backoff, about 60 s. That is this
 * harness's own transport (grpc-js in Node; a screen in a browser uses
 * WebChannel), so it is reported as the test's fault, never the product's.
 * Any other SDK warning (a refused connection, an offline device) is not one.
 */
export const isTransportFault = (message) => /RPC 'Listen' stream/.test(String(message))
  && /RESOURCE_EXHAUSTED: Received message larger than max/.test(String(message));

export async function createDeviceFarm({ workers = Math.max(2, Math.min(4, os.availableParallelism?.() || os.cpus().length)) } = {}) {
  // Transport faults the workers reported (deviceFarmWorker.mjs), and who is
  // waiting to hear of one (onTransportFault).
  const transportFaults = [];
  const faultListeners = new Set();
  let workerSeq = 0;
  const pool = await Promise.all(Array.from({ length: workers }, () => new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_URL, { env: process.env });
    const workerIndex = workerSeq;
    workerSeq += 1;
    const pending = new Map();
    let seq = 0;
    worker.on('message', (message) => {
      if (message.ready) { resolve(handle); return; }
      if (message.transportFault) {
        const fault = { worker: workerIndex, ...message.transportFault };
        transportFaults.push(fault);
        faultListeners.forEach((listener) => listener(fault));
        return;
      }
      const waiter = pending.get(message.id);
      if (!waiter) return;
      pending.delete(message.id);
      if (message.ok) waiter.resolve(message.result);
      else waiter.reject(new Error(message.error));
    });
    worker.on('error', (error) => {
      reject(error);
      pending.forEach((waiter) => waiter.reject(error));
      pending.clear();
    });
    const handle = {
      worker,
      rpc: (op, payload = {}) => new Promise((done, fail) => {
        seq += 1;
        pending.set(seq, { resolve: done, reject: fail });
        worker.postMessage({ id: seq, op, ...payload });
      }),
    };
  })));

  const home = new Map(); // studentId -> worker handle
  let next = 0;
  const workerOf = (studentId) => {
    const handle = home.get(studentId);
    if (!handle) throw new Error(`No device for ${studentId}.`);
    return handle;
  };
  const invoke = (studentId, method, ...args) => workerOf(studentId).rpc('invoke', { studentId, method, args });
  const everyWorker = (op, payload) => Promise.all(pool.map((handle) => handle.rpc(op, payload)));

  return {
    workers,
    /** A new device for a student, with a profile (plain data). */
    async add(studentId, profile = {}) {
      const handle = pool[next % pool.length];
      next += 1;
      home.set(studentId, handle);
      await handle.rpc('create', { studentId, profile });
      return this.device(studentId);
    },
    device(studentId) {
      return {
        studentId,
        open: (invite) => invoke(studentId, 'open', invite),
        followInvites: () => invoke(studentId, 'followInvites'),
        goOffline: () => invoke(studentId, 'goOffline'),
        goOnline: () => invoke(studentId, 'goOnline'),
        freeze: () => invoke(studentId, 'freeze'),
        thaw: () => invoke(studentId, 'thaw'),
        refresh: () => invoke(studentId, 'refresh'),
      };
    },
    /** Every device's view, by student id. */
    async views() {
      const lists = await everyWorker('views', {});
      return new Map(lists.flat().map((view) => [view.studentId, view]));
    },
    /** Every device's open listeners by kind (room, standings, self, summary, players, invite) and in total. */
    async listeners() {
      const counts = await everyWorker('listeners', {});
      return counts.reduce((sum, count) => {
        Object.entries(count).forEach(([kind, value]) => { sum[kind] = (sum[kind] || 0) + value; });
        return sum;
      }, { room: 0, standings: 0, self: 0, summary: 0, players: 0, invite: 0, total: 0 });
    },
    /**
     * Every listener still open, named: its kind, device, path, when it was
     * opened and whether its device had already been shut down by then.
     */
    async openListenerList() {
      return (await everyWorker('openListenerList', {})).flat();
    },
    /** Heap used across the farm's workers after a forced GC, in MB. */
    async heapMb() {
      const bytes = await everyWorker('heap', {});
      return Math.round(bytes.reduce((sum, value) => sum + value, 0) / 1e5) / 10;
    },
    async invocations() {
      return Object.assign({}, ...(await everyWorker('invocations', {})));
    },
    /** Each worker's event loop since its last sample: how busy the harness itself was. */
    async load() {
      return everyWorker('load', {});
    },
    /** Transport faults reported so far: a device's Listen stream that died on a mis-framed message. */
    transportFaults: () => transportFaults.slice(),
    /**
     * Call `listener(fault)` on a transport fault — at once for one already
     * reported. Returns the function that stops listening.
     */
    onTransportFault(listener) {
      transportFaults.forEach((fault) => listener(fault));
      faultListeners.add(listener);
      return () => faultListeners.delete(listener);
    },
    /** The client SDK's own warnings and errors in each worker, with when (the last few per worker). */
    async sdkLog() {
      return (await everyWorker('sdkLog', {})).flatMap((entries, worker) => entries.map((entry) => ({ worker, ...entry })));
    },
    /** Every device's standings/answer trace (devices with `trace` in their profile). */
    async traces(studentIds = null) {
      return (await everyWorker('traces', { studentIds })).flat();
    },
    /** What each worker's copy of the server read and wrote since `sinceMs`. */
    async accounting(sinceMs = 0) {
      const parts = await everyWorker('accounting', { sinceMs });
      return { events: parts.flatMap((part) => part.events), calls: parts.flatMap((part) => part.calls), commits: parts.flatMap((part) => part.commits) };
    },
    async resetAccounting() {
      await everyWorker('resetAccounting', {});
    },
    /** Close devices (all of them by default): their listeners, timers and connections. */
    async shutdown(studentIds = null) {
      await everyWorker('shutdown', { studentIds });
      (studentIds || [...home.keys()]).forEach((id) => home.delete(id));
    },
    async close() {
      await this.shutdown().catch(() => {});
      await Promise.all(pool.map((handle) => handle.worker.terminate()));
    },
  };
}
