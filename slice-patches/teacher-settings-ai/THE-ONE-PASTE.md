# The one paste for the owner's terminal

**Ready for the owner.** Audit ten took this runner on 30 December 2026 (`b043c8382`). The owner's yes: Q774, the same day. Use only the line below: two earlier runners must not be run.

**First, the key:** open `platform.claude.com`, sign in to the company's account, open **API keys**, press **Create key**, name it, and copy it. If the account has no monthly spending limit, set one.

**Then, in Cloud Shell, paste this one line and press Enter:**

```
curl -fsSL https://raw.githubusercontent.com/matthewhawkinsus1-crypto/mathmaster-platform/eb4df39bf1fd7bb53460791ebbd44f04225b6d36/slice-patches/teacher-settings-ai/run-the-proof.sh -o ~/run-the-proof.sh && echo "8bfdef4ee795cadf4b32b99b8b421eb4fdfb857052fa55b4cf409071ed9769ce  $HOME/run-the-proof.sh" | sha256sum -c && bash ~/run-the-proof.sh
```

1. It says `OK`, then makes a copy of MathMaster. That takes a minute or two.
2. **Wait until it asks for the key.** Paste the key once and press Enter. **Nothing shows. That is on purpose.** Never paste the key anywhere else.
3. It asks you to type SEND, in capitals. That does not show either.
4. It sends 40 made-up sentences, one at a time, and says for each if it was right. About 5 minutes, about $1.30. It stops before $5.
5. It ends with **PASSED** or **NOT PASSED**, and says where the report is. Send the integrator what is in the report. The key is not in it.

To stop before anything is sent, press Enter alone at either question. After that, Ctrl and C together stops it.

Nothing is released and no switch is changed. No class, student or project is opened. The only file it leaves, beside itself, is the report.

| | |
| --- | --- |
| The runner | `slice-patches/teacher-settings-ai/run-the-proof.sh` at `eb4df39bf1fd` |
| sha256 | `8bfdef4ee795cadf4b32b99b8b421eb4fdfb857052fa55b4cf409071ed9769ce` |
| The copy it builds, and refuses if different | tree `c4de9e2b990a`: the launch line `745464a64f62` with its patches 34 to 61 (this lane's first are 53g to 53i), this lane's 04 and 06, and the notes lane's 05 to 08 |

**Checked, with no real key:** the paste itself, up to the key prompt, with Enter alone: it stopped and sent nothing. With a stand-in in place of the program that sends: the key does not show, is not on a command line and is not in the report, and a report that did hold it is deleted. A made-up key was pasted too early, twice, joined, after an empty line, at the wrong question and while it was sending, and it was stopped with Ctrl and C at four places: the key never showed, never reached the shell or its history, and no copy was left.
