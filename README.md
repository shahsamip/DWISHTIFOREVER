# Dwij & Pushti — Engagement Invitation

Static invitation for 24 January 2027, 6:30 PM onwards, at Ocean Hall, Waves Club, Bhayli, Vadodara.

Open `index.html` in a browser, or preview locally with:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

The couple photo is in `assets/couple.jpeg`. The song is in `assets/engagement-music.mp3`; it loops the 1:12–1:50 excerpt at 1.1× speed, starts when a guest opens the invitation and can be paused or resumed with the music button. If playback is blocked, the guest can tap that button. Music pauses when the page is hidden.

## GitHub

Upload `index.html`, `features.js`, `config.js`, the complete `assets` folder, `.nojekyll`, `.gitignore`, and this README to the repository root. The ZIP is a delivery package; extract it before uploading the contents. No build step is needed. For GitHub Pages, publish the branch containing these files from its root directory.

The original Desktop HTML is unchanged. This project preserves its event details, envelope animation, Ganesha artwork, countdown, calendar download, and map links. Google Fonts requires an internet connection; local assets use relative paths for repository-based hosting.

## New interactions

The gold foil sits directly over the couple photo, inside its arched frame. Guests can scratch with a finger/mouse, double tap, or use the keyboard-accessible Reveal our photo button. Calendar, directions, and copy-address actions share aligned buttons with matching icons and stack on small screens. Copy venue copies the full address, with a selectable address fallback if clipboard permission is unavailable. WhatsApp sharing opens a prefilled message for the guest to send; it never sends automatically. It uses the final page URL, or `publicUrl` from `config.js`. Localhost sharing is blocked because guests cannot open your local address.

The RSVP form accepts name, attendance, party size (1–20, including the person filling the form), an optional blessing, and permission to display the blessing. Shared counts are fetched from the optional backend; no browser-local or invented totals are shown. Attendance counts people, not forms. Blessing counts include nonempty wishes, including private ones; the public list includes only approved, opted-in wishes and the first name. The venue remains Ocean Hall pending confirmation of the difference from the reference.

## Connect email and shared counts

See [backend/SETUP.md](backend/SETUP.md). For email only, obtain a Web3Forms form access key linked to your receiving email and put it in `web3formsAccessKey` in `config.js`. This is a browser form key intended to be public; do not paste a password, account token, or private API credential. Email works without the backend, but shared attendance totals and the public blessings list require the backend.

RSVP currently stays closed until the email key is configured. No real email has been sent or live backend deployed. If you connect both services, the form stores the RSVP before attempting email, so a mail outage does not lose the response. The hosts can review all records in their private D1 console. Check that console if an email is missing.

Validation: `node --check features.js`, `node --check backend/worker.js`, and `node backend/check.mjs` (Node 22.13+ with built-in SQLite). The backend check uses an in-memory database and sends no email.
