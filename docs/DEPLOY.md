# Production deployment

The public site runs on one Hostinger KVM VPS (Ubuntu 24.04) with Docker Compose
(`compose.prod.yaml`) behind Caddy, which obtains and renews the TLS certificate. Decision: MEMORY D-15.

Production differs from local Compose:

- `APP_ENV=production`: drafts, samples and mock fares are hidden; `/foundation` returns 404.
- FastMyTrip stays `disabled`. Enquiries are off (`ENQUIRIES=disabled`) until the privacy notice and key
  management are reviewed (DISC-05).
- Destination and holiday pages stay empty until an editor publishes entries. Owner-confirmed offices are shown.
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

4. Add a DNS A record for the subdomain pointing to `SERVER_IP` (and AAAA if the VPS has IPv6). Caddy cannot
   issue the certificate until the record resolves.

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

```sh
cd ~/americco && bash infra/deploy.sh
```

The script refuses to run if tracked files were edited on the server. It then:

1. Checks out `origin/main` detached.
2. Creates missing secrets in `.local/`. Existing ones are kept.
3. Takes a database backup if Postgres is running.
4. Builds the images and starts them. Migrations and the insert-only content import run first.
5. Smoke-tests `/`, `/destinations`, `/our-offices` and `/flights` (200) and `/foundation` (404) over HTTPS.

The first deploy can take a minute longer while the certificate is issued.

**Roll back:** `bash infra/deploy.sh <commit>`. Migrations are additive (RULES), so older code runs on the newer
schema. If a release needs a destructive migration, restore the pre-deploy backup instead (below).

**Logs and status:** `docker compose -f compose.prod.yaml ps` and
`docker compose -f compose.prod.yaml logs --tail 100 caddy web api`.

## 4. Backups

The `backup` service writes a `pg_dump` custom-format file to the `backups` volume every 24 hours, keeps 14 days,
and `deploy.sh` adds one before every release. Take one by hand with
`docker compose -f compose.prod.yaml run --rm --no-deps backup once`.

Restore (stops the site briefly):

```sh
docker compose -f compose.prod.yaml stop web api worker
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
