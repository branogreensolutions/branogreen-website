#!/usr/bin/env bash
set -euo pipefail
[[ $EUID == 0 ]] || { echo 'Run as root'; exit 1; }
cd /opt/branogreen-website
node=/opt/branogreen-runtime/bin/node
[[ -x "$node" ]] || { echo "Missing $node"; exit 1; }
[[ $("$node" -p 'process.arch') == x64 ]] || { echo 'This workflow builds for x64; adjust it for this server architecture.'; exit 1; }
[[ $("$node" -p 'process.versions.node.split(".")[0]') == 24 ]] || { echo 'Node 24 is required'; exit 1; }
for command in curl flock tar ssh-keygen visudo; do command -v "$command" >/dev/null; done
id branogreen >/dev/null
[[ -f .next/BUILD_ID ]] || { echo 'Existing production build missing'; exit 1; }
base=/opt/branogreen-releases
if [[ -e /etc/systemd/system/branogreen.service.d/autodeploy.conf ]]; then
  echo 'Already configured. See deploy/AUTODEPLOY.md for checks and updates.'
  exit 0
fi
curl --fail --silent --show-error --max-time 10 http://127.0.0.1:3100/ >/dev/null
install -d -o branogreen -g branogreen -m 750 "$base" "$base/releases"
[[ -e "$base/current" ]] || ln -s /opt/branogreen-website "$base/current"
install -o root -g root -m 755 deploy/release.sh /usr/local/bin/branogreen-release
# Reuse the restricted application account. Only this service restart receives sudo permission.
usermod -s /bin/bash branogreen
account_home=$(getent passwd branogreen | cut -d: -f6)
[[ -d "$account_home" ]] || { echo 'Service account home does not exist'; exit 1; }
install -d -o branogreen -g branogreen -m 700 "$account_home/.ssh"
install -d -m 700 /root/branogreen-deploy
if [[ ! -f /root/branogreen-deploy/id_ed25519 ]]; then
  ssh-keygen -q -t ed25519 -N '' -C branogreen-github-actions -f /root/branogreen-deploy/id_ed25519
fi
key=$(cat /root/branogreen-deploy/id_ed25519.pub)
touch "$account_home/.ssh/authorized_keys"
grep -qF "$key" "$account_home/.ssh/authorized_keys" || printf 'restrict %s\n' "$key" >> "$account_home/.ssh/authorized_keys"
chown branogreen:branogreen "$account_home/.ssh/authorized_keys"
chmod 600 "$account_home/.ssh/authorized_keys"
printf 'branogreen ALL=(root) NOPASSWD: /usr/bin/systemctl restart branogreen.service\n' > /etc/sudoers.d/branogreen-website
chmod 440 /etc/sudoers.d/branogreen-website
visudo -cf /etc/sudoers.d/branogreen-website
install -d -o branogreen -g branogreen -m 700 /var/lib/branogreen /var/lib/branogreen/leads
install -d /etc/systemd/system/branogreen.service.d
cat > /etc/systemd/system/branogreen.service.d/autodeploy.conf <<'UNIT'
[Service]
WorkingDirectory=/opt/branogreen-releases/current
ExecStart=
ExecStart=/opt/branogreen-runtime/bin/node /opt/branogreen-releases/current/node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3100
Environment=NODE_ENV=production
Environment=QUOTE_LEADS_DIR=/var/lib/branogreen/leads
EnvironmentFile=-/etc/branogreen.env
UNIT
systemctl daemon-reload
if ! systemctl restart branogreen.service || ! curl --fail --silent --show-error --max-time 5 --retry 10 --retry-connrefused http://127.0.0.1:3100/ >/dev/null; then
  mv /etc/systemd/system/branogreen.service.d/autodeploy.conf /root/branogreen-deploy/failed-autodeploy.conf
  systemctl daemon-reload
  systemctl restart branogreen.service
  echo 'Setup health check failed; original service configuration restored.'
  exit 1
fi
echo 'VPS setup completed. Add the GitHub secrets listed in deploy/AUTODEPLOY.md. Private key was not printed.'
