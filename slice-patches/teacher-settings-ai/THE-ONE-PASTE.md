# The one paste for the owner's terminal

**Not before audit ten has taken the runner.** The owner's yes: Q774, 30 December 2026.

**First, the key:** open `platform.claude.com`, sign in to the company's account, open **API keys**, press **Create key**, name it, and copy it. If the account has no monthly spending limit, set one.

**Then, in Cloud Shell, paste this one line and press Enter:**

```
curl -fsSL https://raw.githubusercontent.com/matthewhawkinsus1-crypto/mathmaster-platform/d74c76630825a240015f22532da10df22db1c492/slice-patches/teacher-settings-ai/run-the-proof.sh -o ~/run-the-proof.sh && echo "06f9cdfd88c85f28255e03bd3375630054db90ec2044af418667640e4b8d5427  $HOME/run-the-proof.sh" | sha256sum -c && bash ~/run-the-proof.sh
```

1. It says `OK`, then makes a copy of MathMaster. That takes a minute or two.
2. It asks for the key. Paste the key and press Enter. **Nothing shows. That is on purpose.** Never paste the key anywhere else.
3. It asks you to type SEND, in capitals. **Only that word goes here, never the key: what you type here shows.**
4. It sends 40 made-up sentences, one at a time, and says for each if it was right. About 5 minutes, about $1.30. It stops before $5.
5. It ends with **PASSED** or **NOT PASSED**, and says where the report is. Send the integrator what is in the report. The key is not in it.

To stop before anything is sent, press Enter alone at either question. After that, Ctrl and C together stops it.

Nothing is released and no switch is changed. No class, student or project is opened. The only file it leaves, beside itself, is the report.

| | |
| --- | --- |
| The runner | `slice-patches/teacher-settings-ai/run-the-proof.sh` at `d74c76630825` |
| sha256 | `06f9cdfd88c85f28255e03bd3375630054db90ec2044af418667640e4b8d5427` |
| The copy it builds, and refuses if different | tree `c4de9e2b990a`: the launch line `745464a64f62` with its patches 34 to 61 (this lane's first are 53g to 53i), this lane's 04 and 06, and the notes lane's 05 to 08 |

**Checked, with no key:** the paste itself, up to the key prompt, with Enter alone: it stopped and sent nothing. With a stand-in in place of the program that sends: the key does not show, is not on a command line and is not in the report, and a report that did hold it is deleted.
