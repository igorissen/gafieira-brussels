# Glossary

**Dictionary**:
The per-locale copy object — every string that reaches the DOM. One `Dictionary` interface; `fr` and
`en` each satisfy it, so a missing translation is a type error.
_Avoid_: i18n bundle, translations, strings file

**Seasonal slot**:
A copy position whose text has a summer and a regular variant, swapped before paint. The five slots
are the header CTA, hero subhead, hero CTA, venues note and contact intro.
_Avoid_: seasonal string, summer mode text

**Season**:
The teaching year, September to June, listed session by session in **SCHEDULE**.
_Avoid_: school year, cycle

**Venue**:
A place where classes happen — GC de Maalbeek or The Sister Brussels Café.
_Avoid_: location, studio, room

**Partner venue**:
A **venue** that programmes the classes as part of its own offer rather than renting a room; today
only The Sister Brussels Café.
_Avoid_: host, partner

**Session**:
One dated occurrence at a **venue**, carrying a kind: `class` or `practice`.
_Avoid_: event, date, lesson

**Class day**:
A **session** at The Sister with a class followed by a practice; also the shape of every GC de
Maalbeek session (beginner then intermediate).
_Avoid_: course evening

**Practice day**:
A **session** at The Sister with practice only, 19:30–21:30.
_Avoid_: social, free dance

**Programme**:
The weekly shape of a **venue**'s sessions — which labelled slots run on a class day, and on a
practice day if one exists. Drives the calendar legend, the day tooltip and the cell styling.
_Avoid_: timetable, schedule template

**Subscription rate**:
€10/h, the price for a student paying through a subscription.
_Avoid_: member rate, discount rate

**Non-subscription rate**:
€12/h, the price for a student without a subscription.
_Avoid_: drop-in rate, casual rate, full price
