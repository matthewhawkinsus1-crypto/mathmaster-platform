# The one paste for the owner's terminal

**Not before audit ten has taken the runner.** The owner's yes: Q774, 30 December 2026.

**First, the key:** open `platform.claude.com`, sign in to the company's account, open **API keys**, press **Create key**, name it, and copy it. If the account has no monthly spending limit, set one.

**Then, in Cloud Shell, paste this one line and press Enter:**

```
curl -fsSL https://raw.githubusercontent.com/matthewhawkinsus1-crypto/mathmaster-platform/895452a541c77617dfad297f25185468080b4d66/slice-patches/teacher-settings-ai/run-the-proof.sh -o ~/run-the-proof.sh && echo "d805b17e99388b2dad652265f3628d004d03efb2233ed12d940e1a387a677cc3  $HOME/run-the-proof.sh" | sha256sum -c && bash ~/run-the-proof.sh
```

1. It says `OK`, then makes a copy of MathMaster. That takes a minute or two.
2. It asks for the key. Paste the key and press Enter. **Nothing shows. That is on purpose.** Never paste the key anywhere else.
3. It sends 40 made-up sentences, one at a time, and says RIGHT or WRONG for each. About 5 minutes, about $1.30. It stops before $5.
4. It ends with **PASSED** or **NOT PASSED**, and says where the report is. Send the integrator what is in the report. The key is not in it.

To stop before anything is sent, press Enter alone when it asks for the key. After that, Ctrl and C together stops it.

Nothing is released and no switch is changed. No class, student or project is opened. The only file it leaves, beside itself, is the report.

| | |
| --- | --- |
| The runner | `slice-patches/teacher-settings-ai/run-the-proof.sh` at `895452a541c7` |
| sha256 | `d805b17e99388b2dad652265f3628d004d03efb2233ed12d940e1a387a677cc3` |
| The copy it builds, and refuses if different | tree `18dbd12ebc15`: the launch line `694dccb8007f`, its patches 34 to 61, this lane's 02 to 05, and the notes lane's 05 to 08 |

**Checked, with no key:** the paste itself, up to the key prompt, with Enter alone: it stopped and sent nothing. With a stand-in in place of the program that sends: the key does not show, is not on a command line and is not in the report, and a report that did hold it is deleted.
