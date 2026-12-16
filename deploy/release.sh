#!/usr/bin/env bash
set -euo pipefail
umask 027
sha=${1:?Missing commit SHA}
run=${2:?Missing run identifier}
[[ "$sha" =~ ^[a-f0-9]{40}$ ]] || exit 2
[[ "$run" =~ ^[0-9]+-[0-9]+$ ]] || exit 2
[[ $(id -un) == branogreen ]] || { echo 'Run as branogreen'; exit 2; }
base=/opt/branogreen-releases
legacy=/opt/branogreen-website
exec 9>"$base/deploy.lock"
flock -w 600 9
release="$base/releases/$sha-$run"
[[ ! -e "$release" ]] || { echo 'Release already exists; rerun the workflow to create a new attempt.'; exit 1; }
previous=$(readlink -f "$base/current")
[[ -d "$previous" ]] || { echo 'Run VPS setup first'; exit 1; }
mkdir "$release"
archive=$(mktemp "$base/incoming.XXXXXX")
switched=0
cleanup() {
  result=$?
  trap - EXIT
  rm -f "$archive" "$base/current.next"
  if [[ $result -ne 0 && $switched == 1 ]]; then
    echo 'Health check failed; restoring previous release.'
    ln -s "$previous" "$base/current.next"
    mv -Tf "$base/current.next" "$base/current"
    if ! sudo -n /usr/bin/systemctl restart branogreen.service; then
      echo 'ROLLBACK RESTART FAILED: operator action required.' >&2
    fi
    curl --fail --silent --show-error --max-time 5 --retry 5 --retry-connrefused http://127.0.0.1:3100/ >/dev/null || echo 'ROLLBACK HEALTH CHECK FAILED: operator action required.' >&2
  fi
  exit "$result"
}
trap cleanup EXIT
cat > "$archive"
tar -xzf "$archive" --no-same-owner -C "$release"
[[ -f "$release/.next/BUILD_ID" && -f "$release/node_modules/next/dist/bin/next" ]]
[[ $(cat "$release/public/deployment-version.txt") == "$sha" ]]
# Preserve existing dotenv files, but never put them in the build artifact.
for name in .env .env.local .env.production .env.production.local; do
  if [[ -f "$legacy/$name" ]]; then
    [[ ! -e "$release/$name" ]] || { echo 'Unexpected environment file in artifact'; exit 1; }
    ln -s "$legacy/$name" "$release/$name"
  fi
done
ln -s "$release" "$base/current.next"
mv -Tf "$base/current.next" "$base/current"
switched=1
sudo -n /usr/bin/systemctl restart branogreen.service
healthy=0
for attempt in {1..20}; do
  if [[ $(curl --fail --silent --max-time 3 http://127.0.0.1:3100/deployment-version.txt || true) == "$sha" ]]; then
    healthy=1
    break
  fi
  sleep 2
done
[[ $healthy == 1 ]] || { echo 'New release did not become healthy.'; exit 1; }
printf '%s\n' "$previous" > "$base/previous-release"
echo "Deployed $sha successfully."
# Retain releases for manual rollback; review disk usage periodically.
