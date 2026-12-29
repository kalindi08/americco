# Production deployment

The public site runs on one Hostinger KVM VPS (Ubuntu 24.04) with Docker Compose
(`compose.prod.yaml`) behind Caddy, which obtains and renews the TLS certificate. Decision: MEMORY D-15.

Production differs from local Compose:

- With `APP_ENV=production`, `/foundation` returns 404. Destination drafts retain review labels.
- `AMERICCO_CATALOGUE=approved` serves the versioned display extract, three owner tours and the
  six published examples. Update the extract and its validation together when releasing more trips.
  Private workstation exports never load in production. Indicative prices require a quote.
- FastMyTrip stays disabled. `SAMPLE_FLIGHTS=true` runs only the labelled offline flight examples.
  No partner calls, live fares, payment or booking.
- `ENQUIRIES=enabled` on API and web pairs with the web build argument `NEXT_PUBLIC_ENQUIRY_MODE=live`.
  Sales staff sign in at `/staff/login` with an authenticator and check `/admin/enquiries` manually.
  Newsletter signup and automatic email delivery stay off. The retention service checks for expired
  enquiries hourly after 180 days. Keep the encryption key backed up separately from database dumps.
- Owner-confirmed offices are shown. Content can be updated later through the import files.
- Every response carries `X-Robots-Tag: noindex, nofollow` until SEO-01.
- Only Caddy publishes ports (80 and 443). The API, Postgres and Redis sit on internal networks.

## 1. Prepare the server (once)

1. On your computer, create a key if you don't have one: `ssh-keygen -t ed25519`. In hPanel → VPS → SSH keys,
   add the contents of `~/.ssh/id_ed25519.pub`. Never send the root password in chat or commit it.
2. If the hPanel firewall is enabled, allow TCP 22, 80, 443 and UDP 443.
3. Copy and run the setup script as root:

   ```sh
   scp infra/server-setup.sh root@SERVER_IP:/root/
   ssh root@SERVER_IP bash /root/server-setup.sh
   ```

   It installs Docker, unattended security upgrades and ufw (SSH, 80, 443 only), creates the `deploy` user
   from root's keys, and turns off SSH password login. Check `ssh deploy@SERVER_IP` works in a new terminal
   before closing the root session.

4. Point the domain's A record at `SERVER_IP`. Caddy cannot issue the certificate until the record resolves.

### Live server (23 Dec 2026)

- Hostinger VPS `srv2297343`, `62.72.13.125`, **Arch Linux**. `server-setup.sh` is Ubuntu-only, so the equivalent
  steps were done by hand as root: Docker was already installed and enabled; `ufw` allows only 22/tcp, 80/tcp,
  443/tcp and 443/udp and is enabled at boot; the clock syncs through systemd-timesyncd; `komal` (wheel) is in the
  `docker` group and runs deploys. SSH password login stays on at the owner's request. Arch has no unattended
  upgrades: run `pacman -Syu` regularly.
- Checkout: `/home/komal/projects/americco`, with `.env` setting `SITE_HOST=americcoholidays.com`.
  `www.americcoholidays.com` redirects to the main domain.
- DNS is managed in GoDaddy (`ns19.domaincontrol.com`, `ns20.domaincontrol.com`) as of 23 Dec 2026. `@` A is
  `62.72.13.125` (TTL 600). `www` and `ftp` are CNAMEs to `@`. `mail` and `webmail` stay `190.92.174.194`. MX is
  `mail.americcoholidays.com`. SPF and DMARC were copied from the previous Host2Go zone. Do not add an AAAA record.
- Previous nameservers were `ns1`–`ns4.mysecurecloudhost.com`. The previous website A record was `190.92.174.194`.
  That host is left running.
- **Back to the old website:** in GoDaddy DNS, set `@` A back to `190.92.174.194`. With the 600-second TTL this
  takes a few minutes. A full nameserver rollback to Host2Go can take up to 48 hours.

## 2. Get the code (once)

As `deploy`:

```sh
git clone https://github.com/kalindi08/americco.git ~/americco
cd ~/americco
printf 'SITE_HOST=%s\nACME_EMAIL=%s\n' trips.example.com ops@example.com > .env
```

If the repository is private, create a read-only deploy key on the server (`ssh-keygen -t ed25519 -f
~/.ssh/americco_deploy`), add the public half under GitHub → Settings → Deploy keys without write access, and
clone with `git@github.com:kalindi08/americco.git` instead.

## 3. Deploy

Push the approved commit to GitHub `main` first. Then on the VPS, as root or `komal`:

```sh
bash /home/komal/projects/americco/scripts/production_deploy.sh
```

If the command is started as root, it switches to `komal` before Git runs. That avoids Git's dubious-ownership refusal. The JobsRow-style output is numbered:

1. Git sync: fetch `origin/main` and check it out detached. Tracked server edits stop the deploy.
2. Pre-deploy backup, and create any missing `.local/` secrets.
3. Build the Compose images.
4. Start the stack. Alembic and the insert-only content import run before api and web.
5. Confirm postgres, redis, api, web, retention and caddy are running.
6. Check HTTPS for public pages, Jerusalem, pilgrimage, all three tour pages and PDFs, the private
   foundation page (404) and the www redirect (301). Check catalogue counts in a browser after streaming.

The script then prints `=== Deploy complete ===`.

The first deploy can take a minute longer while the certificate is issued.

**Roll back:** `bash /home/komal/projects/americco/scripts/production_deploy.sh <commit>`. Migrations are additive (RULES), so older code runs on the newer
schema. If a release needs a destructive migration, restore the pre-deploy backup instead (below).

`SKIP_PULL=1 bash /home/komal/projects/americco/scripts/production_deploy.sh` rebuilds the current checkout without fetching.

**Logs and status:** `docker compose -f compose.prod.yaml ps` and
`docker compose -f compose.prod.yaml logs --tail 100 caddy web api`.

## 4. Backups

The `backup` service writes a `pg_dump` custom-format file to the `backups` volume every 24 hours, keeps 14 days,
and `scripts/production_deploy.sh` adds one before every release. Take one by hand with
`docker compose -f compose.prod.yaml run --rm --no-deps backup once`.

Restore (stops the site briefly):

```sh
docker compose -f compose.prod.yaml stop web api worker retention
docker compose -f compose.prod.yaml run --rm --no-deps --entrypoint sh backup -c \
  'export PGPASSWORD="$(cat /run/secrets/postgres_admin)"; pg_restore -h postgres -U postgres -d americco --clean --if-exists /backups/americco-YYYYMMDDTHHMMSSZ.dump'
docker compose -f compose.prod.yaml up -d --wait
```

`.local/` holds the only copy of the database passwords and the enquiry encryption key. Copy it somewhere safe
off the server, and never into the repository or chat.

## 5. Known limits

- One server: no failover. A VPS outage takes the site down until Hostinger restores it.
- Backups live on the same server. Off-site copies (Hostinger snapshots or object storage) are not set up yet.
- No uptime monitoring or alerting yet.
- Not indexed by search engines until SEO-01.
