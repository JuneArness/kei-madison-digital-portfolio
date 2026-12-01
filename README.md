# Kei Madison | Leadership & Mentorship Website

Designed and built for Kei Madison by **SAP Development Solutions, LLC**.

A fast, mobile-friendly static website (GitHub Pages) with an optional Supabase database for the photo gallery, the "Work with Kei" inquiry form and a private Admin page.

**Built with:** HTML · CSS · JavaScript · Python · SQL

---

## What's in this folder

| File | What it does |
|---|---|
| `index.html` | Home: hero, verified career highlights, his story, what he brings, call to action |
| `journey.html` | Career timeline with filters (Prep & College, NBA & US Pro, International, Community) |
| `media.html` | Photo gallery (from Admin) + links to archive photos, articles and podcasts |
| `press.html` | Every source behind the facts on the site |
| `contact.html` | "Work with Kei" inquiry form |
| `admin.html`, `admin.js` | Private admin: upload and order photos, pick the home-page portrait, read inquiries |
| `data.js` | **All the words, facts and links.** Edit this file to change content |
| `app.js` | Fills every page from `data.js` |
| `kei-api.js` | The only file that talks to Supabase |
| `style.css` | All the design |
| `tech.js` | The "Built with" technology logos (same as the SAP site) |
| `supabase.js` | Supabase's official browser library (don't edit) |
| `kei-setup.sql` | Creates the database, photo storage and security rules (run once) |
| `kei-make-me-admin.sql` | Gives a login access to the Admin page |
| `tools/check_links.py` | Python: checks every link in `data.js` |
| `tools/prep_photos.py` | Python: resizes Kei's photos and removes hidden GPS location data |
| `robots.txt` | Keeps search engines out until Kei approves the site |

---

## How facts work (read this first)

Every fact in `data.js` has `verified: true` or `verified: false`.

* **verified: true** facts were checked against the sources listed with them, and show on the site with a "✓ Verified" link.
* **verified: false** items are **hidden** on the live site. Use this for anything new that hasn't been confirmed yet.

### Facts confirmed firsthand (Dec 1, 2026)

These came from Kei's first draft. Public records online didn't cover them, so Stephen Parks Jr., who was there with Kei, confirmed them. They are published and marked "Confirmed firsthand" instead of linking to a source:

1. Iowa Western Community College, and the junior college stats
2. Playing 7 of 8 Seattle SuperSonics preseason games (2.3 points, 3.3 rebounds), and arriving a month early to camp
3. Touring with the Harlem Globetrotters (2005) and the 39-inch vertical
4. Playing in Chile (Español de Talca), the Dominican Republic and Kosovo
5. The 10.0 points / 6.5 rebounds average in Israel
6. Serving as a trustee of The Village99
7. The quote: "Every young person deserves someone who sees their potential before the world does."

If a link turns up later for any of these (a roster, article or box score), add it to `sources` in `data.js` and list it on that item.

### Photos

Kei's photos are built into the site (no database needed) and listed in `data.js` under `photos`:
`kei-dunk-all-american.jpg`, `kei-portrait.jpg` (cropped from The Village99 graphic), `kei-dunk-22.jpg`, `kei-village99-feature.jpg`, `kei-headshot.jpg`.
They appear on the home page (hero, At a glance card, photo strip, call-to-action), at the top of the Journey, Media, Press and Contact pages, beside four Journey milestones, and in the Media gallery. `og-image.jpg` is the preview picture when the site is shared.

These files are small (110–425 pixels wide), so they look soft on big screens. Ask Kei for the original, full-size photos and replace the files with the same names.


Press photos (UPI, Getty, Alamy) belong to the photographers and agencies, so the site **links** to them instead of copying them. Kei's own photos go in through **Admin > Photos**, and the uploader must tick a box confirming Kei owns them or has permission.

---

## Step 1: Put the site on GitHub Pages (no database yet)

1. Go to **github.com**, sign in, click **+** (top right) > **New repository**.
2. Name it `kei-madison`, set it to **Public**, click **Create repository**.
3. Click **uploading an existing file**. Drag in **everything in this folder, including the `tools` folder**. Click **Commit changes**.
4. Click **Settings** > **Pages**. Under "Branch" pick **main** and **/ (root)**, click **Save**.
5. Wait 1–2 minutes. The site is at **https://junearness.github.io/kei-madison/**.

The site works right away. The gallery says "Photos coming soon" and the form says "Online inquiries open soon" until Step 2.

## Step 2: Connect the database (Supabase)

1. Go to **supabase.com**, sign in, click **New project**. Name it `kei-madison`, set a strong database password (save it in a password manager), pick the US East region, click **Create**.
2. When it's ready, click **SQL Editor** > **New query**. Open `kei-setup.sql`, copy everything, paste, click **Run**. You should see "Success".
3. Click **Authentication** > **Users** > **Add user** > **Create new user**. Enter the admin's email and a password, tick **Auto Confirm User**, click **Create**.
4. Back in **SQL Editor** > **New query**: open `kei-make-me-admin.sql`, change the email on line 6 to that login's email, paste, **Run**. The last line should list the email.
5. Click **Project Settings** > **API**. Copy the **Project URL** and the **publishable** (anon) key.
6. In `data.js`, paste them into `supabaseUrl: ""` and `supabaseKey: ""` (between the quotes). **Never paste the `service_role` / secret key anywhere.**
7. On GitHub, open the repository, click `data.js` > the pencil icon, paste the same two values, **Commit changes**.
8. Open `/admin.html` on the live site and sign in.

## Step 3: Launch

When Kei approves the site:
1. Remove the line `<meta name="robots" content="noindex, nofollow">` from each page (except `admin.html`).
2. Replace `robots.txt` with:
   ```
   User-agent: *
   Allow: /
   ```
3. If you changed CSS or JavaScript, change `?v=20261201a` to a new value on every page so browsers load the new files.

---

## The Python tools

You need Python 3 (python.org). Open a terminal in this folder.

**Check every link** (run after editing `data.js`):
```
python tools/check_links.py
```
It prints OK / BROKEN / BLOCKED for each link and saves `link-report.csv`. "BLOCKED" means the site refuses automated checks: open it by hand.

**Get photos ready for the web:**
```
pip install Pillow
python tools/prep_photos.py "C:\Users\you\Pictures\Kei"
```
It makes a `web-ready` folder with resized photos (1600px and 720px), turns sideways phone photos upright, **removes hidden GPS location data**, and writes `photos.csv` for titles and captions. Upload the results in Admin > Photos.

## Security notes

* The website never reads database tables directly: only the functions in `kei-setup.sql`, and every admin function checks that the login is in `public.admins`.
* The publishable key in `data.js` is meant to be public. The secret / `service_role` key must never go in this repository or a browser.
* The contact form has a spam trap and rate limits (3 per email per day, 40 site-wide per hour).
* Photos uploaded in Admin are re-saved in the browser, which strips location data before upload.

---

© Kei Madison. Website design and development: SAP Development Solutions, LLC · sapdevelopmentsolutions@gmail.com
