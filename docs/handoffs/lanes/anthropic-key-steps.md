# The Anthropic key: the owner's steps

For the owner, in the owner's own terminal (Cloud Shell, or a computer with this repository). Nobody else needs the key. **Never paste it into a chat, a file, an email or GitHub.** Written 22 December 2026.

These steps turn nothing on. After them MathMaster's AI still runs on today's two companies.

## 1. Make the key

1. Open `platform.claude.com` and sign in to the company's account.
2. Open **API keys**, press **Create key**, and name it `mathmaster-production`.
3. Set a monthly spending limit on the account, if it has none. It is a second guard behind MathMaster's own $25 a district.
4. Copy the key. It is shown once.

## 2. Test the key (costs a cent or less)

In the terminal, in the repository's folder, on the branch the integrator names:

```
npm ci
npm ci --prefix functions
node scripts/anthropic-dry-run.mjs
```

That last line sends nothing. It prints what a request looks like. Then:

```
read -rs ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY
```

Paste the key and press Enter. Nothing shows on the screen. That is on purpose, and it keeps the key out of the terminal's history. Then:

```
node scripts/anthropic-dry-run.mjs --send
```

It should end with **"The key works. No switch was changed and nothing was stored."** Send the integrator everything it printed. The key is not in it.

To see what a real lesson costs and how long it takes, run this once. It can cost up to 87 cents:

```
node scripts/anthropic-dry-run.mjs --send --build
```

The lesson is made up. No teacher, student or class is read, and the lesson is not saved.

## 3. Put the key in Secret Manager

```
firebase functions:secrets:set ANTHROPIC_API_KEY --project mathmaster-aleks
```

Paste the key when it asks. Then forget it in the terminal:

```
unset ANTHROPIC_API_KEY
```

If the command offers to redeploy functions, answer **no**. Tell the integrator "the key is in".

## If something goes wrong

- **"Anthropic answered 401"**: the key was not copied whole. Go back to step 2.
- **"Anthropic answered 402"** or **429**: the account has no credit, or has reached its limit.
- **"Anthropic answered 404"**: the account may not use this model. Send the integrator the words.
- **You think someone saw the key**: delete it on the **API keys** page, make a new one, and do steps 2 and 3 again.

## Later, and each one is a separate yes

1. **Give the functions the key.** One line in the code (`ANTHROPIC_KEY_BOUND`), then a release. Done before step 3, the release stops, because Firebase refuses a secret that is not there. Nothing changes for anyone.
2. **Turn Anthropic on.** In the Firebase console: Firestore, `platformSettings`, new document `aiProvider`, field `provider`, text `anthropic`. The next request goes to Anthropic. To go back, change the text to `current`.
3. **Remove the other two companies.** Their code, their keys and their accounts.
