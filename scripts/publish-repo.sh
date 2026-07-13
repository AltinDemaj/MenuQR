#!/usr/bin/env bash
# Run ONCE on your PC as Altin (must be logged in: gh auth login)
# Creates MenuQR repo, pushes code, invites collaborator.
set -euo pipefail

REPO_OWNER="${REPO_OWNER:-AltinDemaj}"
REPO_NAME="${REPO_NAME:-MenuQR}"
SOURCE_REPO="${SOURCE_REPO:-AltinDemaj/Marketi-Juaj}"
SOURCE_BRANCH="${SOURCE_BRANCH:-menuqr-standalone}"
COLLABORATOR_EMAIL="${COLLABORATOR_EMAIL:-dev.lorenttiku@gmail.com}"
WORKDIR="${WORKDIR:-/tmp/menuqr-publish}"

echo "==> MenuQR one-step publish"
echo "    Owner: ${REPO_OWNER}"
echo "    Repo:  ${REPO_NAME}"
echo "    Collaborator: ${COLLABORATOR_EMAIL}"
echo ""

if ! command -v gh &>/dev/null; then
  echo "Install GitHub CLI first: https://cli.github.com/"
  exit 1
fi

if ! gh auth status &>/dev/null; then
  echo "Run: gh auth login"
  exit 1
fi

echo "==> 1/4 Create repository (if missing)"
if ! gh repo view "${REPO_OWNER}/${REPO_NAME}" &>/dev/null; then
  gh repo create "${REPO_OWNER}/${REPO_NAME}" \
    --public \
    --description "MenuQR - Digital menus, POS and QR codes for restaurants and cafes"
  echo "    Created https://github.com/${REPO_OWNER}/${REPO_NAME}"
else
  echo "    Repo already exists"
fi

echo "==> 2/4 Clone standalone MenuQR source"
rm -rf "${WORKDIR}"
git clone --branch "${SOURCE_BRANCH}" --depth 1 \
  "https://github.com/${SOURCE_REPO}.git" "${WORKDIR}"
cd "${WORKDIR}"

echo "==> 3/4 Push to MenuQR"
git remote set-url origin "https://github.com/${REPO_OWNER}/${REPO_NAME}.git"
git push -u origin HEAD:main --force

echo "==> 4/4 Invite collaborator"
gh api \
  -X POST \
  "repos/${REPO_OWNER}/${REPO_NAME}/invitations" \
  -f email="${COLLABORATOR_EMAIL}" \
  -f permission=push \
  && echo "    Invitation sent to ${COLLABORATOR_EMAIL}" \
  || echo "    Invite may already exist — check GitHub → Settings → Collaborators"

echo ""
echo "Done!"
echo "  Repo:  https://github.com/${REPO_OWNER}/${REPO_NAME}"
echo "  Clone: git clone https://github.com/${REPO_OWNER}/${REPO_NAME}.git"
