# Church App — customizable Pentecostal church app

Next.js 14 + PostgreSQL (Drizzle ORM). Runs entirely on your own VPS, with no outside services.
It installs on phones as an app (PWA). Any church can rebrand it from **Admin → Church settings**:
name, logo, colours, service times, livestream link, bank account and approval rules.

## Build plan

| Stage | Module | Status |
|---|---|---|
| 1 | Foundation: database for all modules, sign-up/login (phone or email), 7 roles, member approval, church branding, profile, admin shell, PWA | ✅ Done |
| 2 | Daily devotions (scripture, message, prayer, confession, audio), sermon library (audio/YouTube), Watch Live | Next |
| 3 | Bible: KJV + World English Bible (both public domain), offline, search, bookmarks, read-aloud | |
| 4 | Giving: tithes (by month), offerings, project donations with progress bars, slip upload → Finance confirms → receipt, giving history & statements | |
| 5 | Talk to Pastor: private chat threads by topic (counselling, prayer, marriage, deliverance…) | |
| 6 | Kids Church: Sunday school classes by age, weekly lessons, memory verse, story, quiz; parents add children | |
| 7 | Prayer wall (private/public, "I prayed"), testimonies with approval | |
| 8 | Events & programmes (crusades, vigils, conventions), RSVP, service attendance check-in by code, first-timers | |
| 9 | Departments & cell groups, targeted announcements | |
| 10 | Push notifications, reports/exports, backups, hardening | |

## Roles
Super Admin · Pastor · Finance Officer · Media Team · Sunday School Teacher · Dept/Cell Leader · Member
(see `src/lib/roles.ts`). **The first account to register becomes Super Admin.**

## Run locally
```bash
cp .env.example .env        # set DATABASE_URL and AUTH_SECRET
npm install
npx drizzle-kit migrate     # creates all tables
npm run seed                # giving categories, departments, kids classes, optional admin
npm run dev                 # http://localhost:3030
```

## Deploy on the VPS (PM2 + Nginx, port 3030)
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
