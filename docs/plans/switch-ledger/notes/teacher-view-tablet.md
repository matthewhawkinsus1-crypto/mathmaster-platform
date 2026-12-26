# The new teacher view on an upright iPad

From 761 to 860px wide (an upright iPad is 768 to 834) every screen of the new
view began 558px down: `App.css` stacks the classic navigation over the page at
860px, and the new view's phone layout starts at 760. The rail now stays beside
the page down to 760. Up to 1240px the tabs take a line of their own, as on a
phone: beside the class and Find, an iPad showed one and a half of Grading's
six. Styles of the new view only; the classic view is untouched. Check:
`tests/browser/teacherWorkflow/newTeacherViewWidths.mjs`, 13 widths.
