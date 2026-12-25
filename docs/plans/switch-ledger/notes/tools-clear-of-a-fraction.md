# The Language tools keep clear of a fraction in the task

On a phone the "Language tools" button sits right under the task. The task's box ends where its mathematics ends, so under a fraction the button was
drawn hard against the denominator: in "Write 6/8 in lowest terms." the 8 looked covered. It was whole, with 0 px between them.

When the task has mathematics in it, the tools now have 6 px above them (`src/components/student/MathToolMobileLayout.css`). That is 6 px less for
the work on those questions only. A laptop draws the tools elsewhere and does not change. The same rule covers a phone on its side, and a student
whose plan keeps the tools open. Found by audit eight.
