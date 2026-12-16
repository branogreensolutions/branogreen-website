# Automatic VPS deployment

Pushes and merges to `main` deploy after enquiry tests and a production build pass. Manual runs are available through Actions → Deploy Brano Green website → Run workflow (main only). The workflow is inactive until the repository variable `WEBSITE_DEPLOY_ENABLED` is `true`.

## One-time server setup

This setup targets the existing Debian x64 VPS, app `/opt/branogreen-website`, service `branogreen`, Node 24 under `/opt/branogreen-runtime/bin/node`, and Apache forwarding to 127.0.0.1:3100. It preserves Apache, domain and certificate configuration. It does not install a GitHub runner on the VPS.

On the VPS as root:

```bash
cd /opt/branogreen-website
git pull --ff-only origin main
bash deploy/setup-autodeploy.sh
```

The script checks the existing app, prepares `/opt/branogreen-releases`, installs a service override, and grants the existing `branogreen` account SSH access using a generated key. That key disables forwarding and PTY access. The account can restart only `branogreen.service` with sudo. SSH access is application-level access, including access to this app's runtime secrets and private leads; keep this key exclusive to this repository.

The initial current symlink points to the existing checkout. New releases arrive already built from GitHub. The Node executable remains the existing Node 24 runtime. Systemd reads `/etc/branogreen.env`; existing dotenv files in `/opt/branogreen-website` are linked into releases so existing settings survive. Keep that legacy directory. Private enquiry data stays at `/var/lib/branogreen/leads`; if you already use another location, retain that path in `/etc/branogreen.env` before enabling. No production data is included in an artifact or deleted by deployment.

## GitHub settings

Repository → Settings → Secrets and variables → Actions → Secrets:

| Name | Value |
|---|---|
| `WEBSITE_SSH_HOST` | VPS public IP or direct SSH hostname, not the Cloudflare-proxied website hostname |
| `WEBSITE_SSH_KEY` | Entire private key from `/root/branogreen-deploy/id_ed25519` |
| `WEBSITE_SSH_KNOWN_HOSTS` | Host identity line generated below from the server's actual host public key |
| `WEBSITE_SSH_PORT` | Optional; defaults to `22` |

Keep private keys out of chat and Git. If GitHub CLI is authenticated on the VPS, store the key without printing it:

```bash
gh secret set WEBSITE_SSH_KEY --repo branogreensolutions/branogreen-website < /root/branogreen-deploy/id_ed25519
```

To create the known-hosts value, replace `YOUR_VPS_IP` with the exact value chosen for WEBSITE_SSH_HOST:

```bash
awk -v host='YOUR_VPS_IP' '{print host " " $1 " " $2}' /etc/ssh/ssh_host_ed25519_key.pub
```

For a custom SSH port, use `[YOUR_VPS_IP]:PORT` as the host in that command. Copy the resulting PUBLIC host-key line to WEBSITE_SSH_KNOWN_HOSTS. Host verification is strict; do not disable it to fix a mismatch. If sshd uses AllowUsers/AllowGroups, allow the branogreen account explicitly, and ensure the configured SSH port is reachable by GitHub-hosted runners. Do not broaden unrelated service access.

Then add the Actions **repository variable** `WEBSITE_DEPLOY_ENABLED` with value `true`. If using environment secrets, put them in `website-production`. Any environment reviewer requirement adds manual approval to each release; omit that requirement for fully automatic deployment.

Run Actions → Deploy Brano Green website → Run workflow → main for the first deployment. Future pushes to main will deploy automatically. No live deployment has been verified until this first run succeeds.

## Verification and rollback

The server checks the exact commit at `/deployment-version.txt` on localhost after restarting. If that fails, it restores the previous current link and restarts the previous app. Build failures occur before production changes. There is a short service restart interruption; this is not zero-downtime deployment.

A public HTTPS check then verifies that Cloudflare/Apache serve that commit. A public-only failure is reported without rolling back a locally healthy release; investigate proxy, DNS or cache settings. Exclude deployment-version.txt from any Cloudflare Cache Everything rule.

Manual rollback on the VPS:

```bash
sudo -u branogreen bash -c '
set -e
base=/opt/branogreen-releases
exec 9>"$base/deploy.lock"
flock -w 60 9
previous=$(cat "$base/previous-release")
test -d "$previous"
ln -s "$previous" "$base/current.rollback"
mv -Tf "$base/current.rollback" "$base/current"
sudo -n /usr/bin/systemctl restart branogreen.service
'
curl -I http://127.0.0.1:3100/
```

Releases are retained. Monitor disk usage and remove only old, inactive releases after identifying current and previous targets. To pause auto-deploy, set WEBSITE_DEPLOY_ENABLED to false. Subsequent edits to deploy/release.sh require root to reinstall it with `install -o root -g root -m 755 deploy/release.sh /usr/local/bin/branogreen-release`; workflows cannot replace root-owned deployment tooling. The original standalone `deploy/branogreen.service` and Nginx templates are not used by this VPS setup.
