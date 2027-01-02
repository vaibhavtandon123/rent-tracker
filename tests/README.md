# Tests

**Run all tests:** open https://rent-tracker-4uc.pages.dev/tests/ and press **Run all tests**.
(Or open `tests/index.html` through any local web server, for example `python3 -m http.server` in the project folder and then `http://localhost:8000/tests/`.)

- The real app runs inside the page with **made-up data** (`mock-server.js`) and a fake server.
- Nothing is saved to Google Drive, and no email, message or payment is sent.
- The result line shows passed, failed and skipped.

What is covered: money format, Recently Deleted (restore and 30-day clean-up), outstanding and part payments, the colour system and late count, saving a payment with Undo, editing rent, deleting with Undo, building Undo, Undo timers, the shared meter split, View-only and Manager permissions, the tenant payment list, the rating start, Title Case, upload error messages, the crash screen and Hindi messages.

Not covered here: the Apps Script server code (it is not in this public repo) and real login against Google.
