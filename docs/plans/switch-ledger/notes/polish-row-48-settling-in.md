# Polish walk row 48: a class that is settling in is not an alarm

In the live room, for the first five minutes after the bell a student who has
not started has a calm card. The rule is row 638's, not a second one
(`liveRowGroup` in liveAttendance.js): whoever it leaves out of "need a look"
has the calm card, so the line above the cards, the Attention tab and the red
cards say the same number. Before the bell, and with no bell, it is as it was.

After that the card is the red alert it was, says "Not started" once instead of
three times, and keeps its follow-up buttons behind "More…". Raised hands and
every other alert are unchanged. With nothing for the class to open, the card
says that (row 459), also in the first minutes. The room is the same in both
teacher views. Styles no screen draws are removed, so every first load is
smaller.

Two browser journeys counted the card's second "Has not started", which is
gone. They ask for the same students as strictly by the words that stay: eight
"Not started" for eight students, and exactly one on a card.
