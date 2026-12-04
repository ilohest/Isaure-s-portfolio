#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

usage() {
  cat <<'EOF'
Deploy le build statique Astro (dossier dist/) sur un VPS via rsync + reload Apache.

Prerequis:
  - npm, rsync, ssh (et acces SSH au VPS)
  - Sur le VPS: sudo systemctl reload apache2 (ou service equivalent)
  - Le formulaire de contact requiert le mini-service Node (cf. mail-service/README.md)
    derriere un reverse-proxy Apache (ProxyPass /api/contact). Deploiement separe.

Config:
  - Copier scripts/deploy-vps.env.example -> scripts/deploy-vps.env
  - Ou exporter les variables d'env avant de lancer le script

Usage:
  ./scripts/deploy-vps.sh
  ./scripts/deploy-vps.sh --no-build
  ./scripts/deploy-vps.sh --no-media-check
  ./scripts/deploy-vps.sh --no-backup
  ./scripts/deploy-vps.sh --no-reload

Options:
  --env <path>      Charge un fichier env (default: scripts/deploy-vps.env si present)
  --no-build        Ne lance pas `npm run build` (sortie statique par defaut: dist)
  --no-media-check  Ne lance pas le check video (build:videos:check) avant le build
  --no-backup       Ne cree pas de backup du dossier distant courant sur le VPS
  --no-reload       Ne reload pas le service (apache2 par defaut)
  --dry-run         Affiche les commandes sans deployer
EOF
}

need_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Erreur: commande manquante: $1" >&2
    exit 1
  fi
}

ENV_FILE=""
DO_BUILD="1"
DO_MEDIA_CHECK="1"
DO_BACKUP="1"
DO_RELOAD="1"
DRY_RUN="0"

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --env)
      ENV_FILE="${2:-}"
      if [[ -z "$ENV_FILE" ]]; then
        echo "Erreur: --env attend un chemin" >&2
        exit 1
      fi
      shift 2
      ;;
    --no-build)
      DO_BUILD="0"
      shift
      ;;
    --no-media-check)
      DO_MEDIA_CHECK="0"
      shift
      ;;
    --no-backup)
      DO_BACKUP="0"
      shift
      ;;
    --no-reload)
      DO_RELOAD="0"
      shift
      ;;
    --dry-run)
      DRY_RUN="1"
      shift
      ;;
    *)
      echo "Option inconnue: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ -z "$ENV_FILE" ]]; then
  if [[ -f "$SCRIPT_DIR/deploy-vps.env" ]]; then
    ENV_FILE="$SCRIPT_DIR/deploy-vps.env"
  fi
fi

if [[ -n "$ENV_FILE" ]]; then
  if [[ ! -f "$ENV_FILE" ]]; then
    echo "Erreur: fichier env introuvable: $ENV_FILE" >&2
    exit 1
  fi

  # shellcheck disable=SC1090
  set -a
  source "$ENV_FILE"
  set +a
fi

: "${DEPLOY_HOST:?DEPLOY_HOST manquant (ex: 187.124.117.46)}"
: "${DEPLOY_USER:?DEPLOY_USER manquant (ex: root)}"
: "${DEPLOY_PATH:?DEPLOY_PATH manquant (ex: /var/www/html/isaure/vue-portfolio)}"

DEPLOY_LOCAL_DIR="${DEPLOY_LOCAL_DIR:-dist}"
DEPLOY_REMOTE_DIR="${DEPLOY_REMOTE_DIR:-dist}"
DEPLOY_SERVICE="${DEPLOY_SERVICE:-apache2}"
DEPLOY_EXCLUDE_2026_INSPO="${DEPLOY_EXCLUDE_2026_INSPO:-0}"

need_cmd npm
need_cmd rsync
need_cmd ssh
need_cmd date

REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
LOCAL_DIST="$REPO_ROOT/$DEPLOY_LOCAL_DIR"

REMOTE="${DEPLOY_USER}@${DEPLOY_HOST}"
REMOTE_DIST="${DEPLOY_PATH%/}/$DEPLOY_REMOTE_DIR"

# Une seule connexion SSH physique est reutilisee (ControlMaster) pour tous les
# appels ssh/rsync du script : evite d'ouvrir 3-4 connexions separees en
# quelques secondes, ce qui peut declencher un rate-limit / fail2ban cote VPS.
# Chemin court et fixe (/tmp + %C = hash court) : un chemin base sur mktemp -d
# sous macOS (/var/folders/.../T/...) depasse la limite de 104 caracteres pour
# un socket Unix domain et fait echouer ssh ("... too long for Unix domain socket").
CONTROL_PATH="/tmp/isaure-deploy-ssh-%C"
DEPLOY_SSH_OPTS="${DEPLOY_SSH_OPTS:-"-o BatchMode=yes"} -o ControlMaster=auto -o ControlPath=$CONTROL_PATH -o ControlPersist=60s"

cleanup() {
  ssh $DEPLOY_SSH_OPTS -O exit "$REMOTE" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "Deploy:"
echo "  Local:  $LOCAL_DIST/"
echo "  Remote: $REMOTE:$REMOTE_DIST/"

if [[ "$DO_BUILD" == "1" ]]; then
  if [[ "$DO_MEDIA_CHECK" == "1" ]]; then
    echo "Check video: npm run build:videos:check"
    if [[ "$DRY_RUN" == "0" ]]; then
      (cd "$REPO_ROOT" && npm run build:videos:check)
    fi
  fi

  echo "Build: npm run build (astro build, sortie -> dist/)"
  if [[ "$DRY_RUN" == "0" ]]; then
    (cd "$REPO_ROOT" && EXCLUDE_2026_INSPO="$DEPLOY_EXCLUDE_2026_INSPO" npm run build)
    if [[ -d "$LOCAL_DIST/assets/media/pages/2026-inspo" ]]; then
      find "$LOCAL_DIST/assets/media/pages/2026-inspo" -maxdepth 1 -type f \( -name '*.jpg' -o -name '*.jpeg' -o -name '*.png' \) -delete
    fi
    chmod -R a+rX "$LOCAL_DIST"
  fi
fi

if [[ ! -d "$LOCAL_DIST" ]]; then
  echo "Erreur: dossier de sortie introuvable: $LOCAL_DIST" >&2
  exit 1
fi

REMOTE_PRE_CMD="sudo mkdir -p \"${DEPLOY_PATH%/}\" \"${REMOTE_DIST%/}\""
if [[ "$DO_BACKUP" == "1" ]]; then
  REMOTE_PRE_CMD="$REMOTE_PRE_CMD && (if [ -d \"${REMOTE_DIST%/}\" ]; then sudo rm -rf \"${REMOTE_DIST%/}.backup\" && sudo cp -a \"${REMOTE_DIST%/}\" \"${REMOTE_DIST%/}.backup\"; fi)"
fi

REMOTE_RELOAD_CMD=""
if [[ "$DO_RELOAD" == "1" ]]; then
  REMOTE_RELOAD_CMD="sudo systemctl reload \"$DEPLOY_SERVICE\""
fi

# -e ssh partage la meme connexion (ControlMaster) que les appels ssh ci-dessus/dessous.
RSYNC_CMD=(rsync -avzL --delete --delete-excluded --exclude=.DS_Store -e "ssh $DEPLOY_SSH_OPTS" "$LOCAL_DIST/" "$REMOTE:$REMOTE_DIST/")

echo "SSH pre (mkdir + backup): $REMOTE_PRE_CMD"
if [[ "$DO_BACKUP" == "1" ]]; then
  echo "SSH backup mode: overwrite single backup at ${REMOTE_DIST%/}.backup"
fi
echo "Rsync: ${RSYNC_CMD[*]}"
if [[ -n "$REMOTE_RELOAD_CMD" ]]; then
  echo "SSH reload: $REMOTE_RELOAD_CMD"
fi

if [[ "$DRY_RUN" == "1" ]]; then
  exit 0
fi

ssh $DEPLOY_SSH_OPTS "$REMOTE" "$REMOTE_PRE_CMD"
"${RSYNC_CMD[@]}"
if [[ -n "$REMOTE_RELOAD_CMD" ]]; then
  ssh $DEPLOY_SSH_OPTS "$REMOTE" "$REMOTE_RELOAD_CMD"
fi

echo "OK"
