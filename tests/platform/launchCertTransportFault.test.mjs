// What the launch certifications' device farm calls a TRANSPORT FAULT
// (tests/integration/support/deviceFarm.mjs, isTransportFault): the client
// SDK's report of a Listen stream that died on a mis-framed gRPC message. A
// scenario that sees one fails at once as the test's fault, so the pattern is
// held here to the lines CI printed, and to the warnings that must not count
// (an offline or refused device is a scenario, not a broken transport).
import test from 'node:test';
import assert from 'node:assert/strict';
import { isTransportFault } from '../integration/support/deviceFarm.mjs';

// Verbatim from CI: job 156039385881 (20 Dec 2026) and job 156997612934 (21 Dec 2026).
const SEEN_IN_CI = [
  "Firestore (12.17.0): GrpcConnection RPC 'Listen' stream 0x39275bc8 error. Code: 8 Message: 8 RESOURCE_EXHAUSTED: Received message larger than max (1970168680 vs 17825792)",
  "Firestore (12.17.0): GrpcConnection RPC 'Listen' stream 0x8542406c error. Code: 8 Message: 8 RESOURCE_EXHAUSTED: Received message larger than max (3641053336 vs 17825792)",
];

test('a Listen stream that died on a mis-framed message is a transport fault', () => {
  SEEN_IN_CI.forEach((line) => assert.equal(isTransportFault(line), true, line));
});

test('other SDK warnings are not: a refused or offline connection, the follow-up lines, another RPC', () => {
  [
    "Firestore (12.17.0): GrpcConnection RPC 'Listen' stream 0x1ac07ecd error. Code: 14 Message: 14 UNAVAILABLE: No connection established. Last error: connect ECONNREFUSED 127.0.0.1:1",
    'Firestore (12.17.0): Could not reach Cloud Firestore backend. Connection failed 1 times.',
    'Firestore (12.17.0): Using maximum backoff delay to prevent overloading the backend.',
    "Firestore (12.17.0): GrpcConnection RPC 'Write' stream 0x1 error. Code: 8 Message: 8 RESOURCE_EXHAUSTED: Received message larger than max (3641053336 vs 17825792)",
    'Firestore (12.17.0): INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)',
    '',
    undefined,
  ].forEach((line) => assert.equal(isTransportFault(line), false, String(line)));
});
