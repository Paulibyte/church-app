# Church App — customizable Pentecostal church app

Next.js 14 + PostgreSQL (Drizzle ORM). Runs entirely on your own VPS, with no outside services.
It installs on phones as an app (PWA). Any church can rebrand it from **Admin → Church settings**:
name, logo, colours, service times, livestream link, bank account and approval rules.

## Build plan

| Stage | Module | Status |
|---|---|---|
| 1 | Foundation: sign-up/login, 7 roles, member approval, church branding, profile, admin shell, PWA | ✅ |
| 2 | Daily devotions (auto-filled scripture, prayer, confession, audio or read-aloud), sermon library (YouTube/audio, series, search), Watch Live | ✅ |
| 3 | Bible: KJV + World English Bible, book/chapter browser, search by word or reference, verse share, read-aloud, font size, continue reading | ✅ |
| 4 | Giving: tithes by month, offerings, project donations with progress bars, slip upload → Finance confirms → receipt; yearly tithe card; CSV export | ✅ |
| 5 | Talk to Pastor: private conversations by topic, pastor's inbox, unread counts, mark resolved | ✅ |
| 6 | Kids Church: children placed in classes by age, weekly lessons with memory verse, story, read-aloud, quiz & progress; teacher screens | ✅ |
| 7 | Prayer wall (private or on the wall, anonymous option, "I prayed" count, answered), testimonies with approval | ✅ |
| 8 | Events & programmes with flyers, RSVP + guests, add-to-calendar; service check-in by 6-digit code / QR, usher marking, first-timers & headcount, attendance history | ✅ |
| 9 | Departments & house fellowships (join/leave, leaders, rosters), announcements to whole church / unit / fellowship, pinned notices on home | ✅ |
| 10 | Push notifications, reports, backups, hardening | Next |

## Roles
Super Admin · Pastor · Finance Officer · Media Team · Sunday School Teacher · Dept/Cell Leader · Member
(see `src/lib/roles.ts`). **The first account to register becomes Super Admin.**

## Run locally
```bash
cp .env.example .env        # set DATABASE_URL and AUTH_SECRET
npm install
npx drizzle-kit migrate     # creates all tables
npm run seed                # giving categories, departments, kids classes, optional admin
npm run bible:import        # loads KJV + WEB (about 10 seconds)
npm run seed:demo           # optional sample devotions, project and kids lesson
npm run dev                 # http://localhost:3040
```

## Deploy on the VPS (PM2 + Nginx or Caddy, port 3040)
```bash
sudo -u postgres psql -c "CREATE USER church WITH PASSWORD '...';" -c "CREATE DATABASE church OWNER church;"
sudo mkdir -p /var/www/church-uploads && sudo chown $USER /var/www/church-uploads
git clone <repo> /var/www/church && cd /var/www/church
cp .env.example .env && nano .env
./deploy/deploy.sh && npm run seed
sudo cp deploy/nginx.conf /etc/nginx/sites-available/church   # edit domain
sudo ln -s /etc/nginx/sites-available/church /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d your.domain
```
HTTPS is required for the "install app" prompt on phones.

## Schema changes
Edit `src/db/schema.ts` → `npx drizzle-kit generate` → commit the new file in `drizzle/` → deploy.

## Bible note
The KJV and the World English Bible are public domain. The RSV is still under copyright (National Council of Churches),
so it can only be added later with a licence or through a licensed API.
