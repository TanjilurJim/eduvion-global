#!/usr/bin/env bash
# Local Docker only. Neither Compose stack depends on this optional network.
set -euo pipefail

network=eduvion-rehearsal-inspection
admin=eduvion-dev-pgadmin-1
db=eduvion-rehearsal-db-1

attached() {
  docker network inspect "$network" --format '{{range .Containers}}{{println .Name}}{{end}}' | grep -Fxq "$1"
}

case "${1:-}" in
  on)
    for container in "$admin" "$db"; do
      if [[ $(docker inspect -f '{{.State.Running}}' "$container") != true ]]; then
        echo "Start $container first." >&2
        exit 1
      fi
    done
    if ! docker network inspect "$network" >/dev/null 2>&1; then
      docker network create --internal "$network" >/dev/null
    fi
    [[ $(docker network inspect -f '{{.Internal}}' "$network") == true ]]
    attached "$db" || docker network connect --alias rehearsal-db "$network" "$db"
    attached "$admin" || docker network connect "$network" "$admin"

    # Import once into the existing profile without replacing saved servers.
    docker exec -i "$admin" /venv/bin/python - <<'PY'
import json, os, sqlite3, subprocess, sys, tempfile

email = os.environ["PGADMIN_DEFAULT_EMAIL"]
name = "Eduvion Production Simulation"
catalog = sqlite3.connect("file:/var/lib/pgadmin/pgadmin4.db?mode=ro", uri=True)
saved = catalog.execute("""
    SELECT s.host, s.port, s.username, s.maintenance_db
    FROM server s JOIN user u ON s.user_id=u.id
    WHERE u.email=? AND s.name=?
""", (email, name)).fetchall()
if saved:
    if saved != [("rehearsal-db", 5432, "eduvion_app", "eduvion")]:
        sys.exit("Existing registration differs. Review it in pgAdmin before continuing.")
else:
    server = dict(Name=name, Group="Servers", Host="rehearsal-db", Port=5432,
                  MaintenanceDB="eduvion", Username="eduvion_app", SSLMode="prefer")
    with tempfile.NamedTemporaryFile(mode="w", suffix=".json") as file:
        json.dump({"Servers": {"1": server}}, file)
        file.flush()
        subprocess.run([sys.executable, "/pgadmin4/setup.py", "load-servers",
                        file.name, "--user", email], check=True)
PY
    echo "Refresh Servers in pgAdmin. Use APP_DB_PASSWORD from the rehearsal environment."
    ;;
  off)
    if docker network inspect "$network" >/dev/null 2>&1; then
      for container in "$admin" "$db"; do
        if attached "$container"; then
          docker network disconnect "$network" "$container"
        fi
      done
      docker network rm "$network" >/dev/null
    fi
    echo "Rehearsal access disabled. Saved registrations are retained."
    ;;
  *) echo "Usage: $0 on|off" >&2; exit 2 ;;
esac
