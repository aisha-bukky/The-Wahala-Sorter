ORIGINAL LINE
const dateString = now.toLocaleDateString([], { month: "short", day: "numeric", });

PREDICTION
if I change the short in the date string to long it make the app display the full month name instead of shortening it.

CHANGE MADE
const dateString = now.toLocaleDateString([], { month: "long", day: "numeric", });

RESULT
After running the app, the month format changed from "jun 4" to "june 4"

WHAT I LEARNED
The toLocalDateString() options object controls how dates are displayed. The month property determines whether the month will be displayed as an abbreviation or in full.
