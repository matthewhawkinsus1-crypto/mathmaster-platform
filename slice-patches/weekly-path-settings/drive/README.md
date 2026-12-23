# How these were driven

On the emulators, inside the one rig (`safari-firefox-walk/rig` on `claude/lane-safari-firefox-walk`), made-up school only.

```
export RIG=<the rig's folder> RIG_TREE=<checkout under test> RIG_WORK=<scratch folder> OUT=<pictures>
bash $RIG/start.sh
bash $RIG/in.sh node setup.mjs            # the starter practice bank, and a second class (once)
bash $RIG/in.sh node setup-students.mjs   # three more students in it (once)
TAG=x bash $RIG/in.sh node two-classes.mjs             # one class's settings on another
bash $RIG/in.sh node sessions-per-week.mjs             # needs a stored setting: run two-classes first. RED on main at 5 and 6
TAG=x bash $RIG/in.sh node every-session-choice.mjs
```
