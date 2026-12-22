/*
 * FOR THE PREVIEW ONLY: Live Challenge in the made-up school. The server's own file (functions/liveChallengeFunctions.js),
 * unchanged, as one bundle a page can load (scripts/lib/previewLiveChallenge.mjs makes it, with firebase.js and node.js
 * beside this file in place of the packages it names), over the school kept in this browser.
 *
 * Its two lobby settings functions are in functions/entry.js, which starts Google's services when it is loaded and which
 * the preview therefore never loads; experienceFunctions below restates them over the same shared rules.
 */
import served from '../../../../functions/liveChallengeFunctions.js';
import * as rules from '../../../../functions/shared/liveChallengeExperience.mjs';
import algebra1 from '../../../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json';
import algebra2 from '../../../../functions/seeds/pathQuestionBank/algebra2_pathQuestionBank_seed.json';
import { FieldValue, HttpsError, getFirestore, openDatabase, pack, useDatabase } from './firebase.js';

// The question bank the repository keeps, for the two courses the made-up teacher teaches.
const bank = new Map([...algebra1.documents, ...algebra2.documents].map((question) => [question.id, question]));

/** functions/entry.js getLiveChallengeExperience and configureLiveChallengeExperience: the same shared rules and writes. */
const experienceFunctions = (() => {
  const settingsOf = (given = {}) => ({
    speedInfluencePercent: rules.normalizeSpeedInfluencePercent(given.speedInfluencePercent ?? 20),
    playerDisplayMode: rules.normalizePlayerDisplayMode(given.playerDisplayMode),
  });
  const ownRoom = async ({ auth, data }) => {
    const roomRef = getFirestore().collection('liveChallengeRooms').doc(String(data?.roomId || ''));
    const room = (await roomRef.get()).data();
    if (!room) throw new HttpsError('not-found', 'That Live Challenge room no longer exists.');
    if (auth?.token?.role !== 'teacher' || room.teacherEmail !== auth.token.email) {
      throw new HttpsError('permission-denied', 'Only the teacher who created this room may change its experience settings.');
    }
    return { roomRef, room, kept: getFirestore().collection('liveChallengeExperience').doc(roomRef.id) };
  };
  return {
    getLiveChallengeExperience: async (request) => {
      const { roomRef, kept } = await ownRoom(request);
      return { roomId: roomRef.id, ...settingsOf((await kept.get()).data()) };
    },
    configureLiveChallengeExperience: async (request) => {
      const { roomRef, room, kept } = await ownRoom(request);
      if (['finished', 'cancelled'].includes(room.status)) {
        throw new HttpsError('failed-precondition', 'That Live Challenge has ended; its settings can no longer change.');
      }
      const settings = settingsOf(request.data);
      const updatedAt = FieldValue.serverTimestamp();
      await kept.set({ roomId: roomRef.id, teacherEmail: room.teacherEmail, ...settings, updatedAt }, { merge: true });
      await roomRef.set({ ...settings, updatedAt }, { merge: true });
      const seats = (await getFirestore().collection('liveChallengePrivate').doc(roomRef.id).collection('players').get()).docs;
      await Promise.all(seats.map(async (seat) => {
        const { codeAlias, playerKey } = seat.data();
        const student = { ...(await getFirestore().collection('grades').doc(seat.id).get()).data(), studentId: seat.id };
        const alias = rules.displayAliasForStudent({ student, mode: settings.playerDisplayMode, codeAlias });
        await seat.ref.set({ alias, updatedAt }, { merge: true });
        const invite = await getFirestore().collection('liveChallengeInvites').doc(seat.id).get();
        if (invite.data()?.roomId === roomRef.id) await invite.ref.set({ alias, updatedAt }, { merge: true });
        const shown = await roomRef.collection('players').doc(playerKey).get();
        if (shown.exists) await shown.ref.set({ alias, updatedAt }, { merge: true });
      }));
      return { roomId: roomRef.id, ...settings, playersConfigured: seats.length };
    },
  };
})();

const callables = { ...served, ...experienceFunctions };

/** One call, as the signed-in person `auth`, over `school`. The caller sees that only one runs at a time. */
export const callLiveChallenge = async (name, { auth, data, school }) => {
  if (!Object.hasOwn(callables, name)) throw new HttpsError('not-found', `The preview has no ${name}.`);
  useDatabase(openDatabase({ school, bank }));
  return pack(await callables[name]({ auth, data, rawRequest: { headers: {} } }) ?? null);
};
