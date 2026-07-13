#!/usr/bin/env bash
# Run this ONCE as Altin (repo owner) after creating empty GitHub repo "MenuQR"
set -euo pipefail

REPO_OWNER="${REPO_OWNER:-AltinDemaj}"
REPO_NAME="${REPO_NAME:-MenuQR}"
COLLABORATOR_EMAIL="${COLLABORATOR_EMAIL:-dev.lorenttiku@gmail.com}"

echo "==> Pushing MenuQR to github.com/${REPO_OWNER}/${REPO_NAME}"

if ! gh repo view "${REPO_OWNER}/${REPO_NAME}" &>/dev/null; then
  echo "Creating repository ${REPO_NAME}..."
  gh repo create "${REPO_OWNER}/${REPO_NAME}" \
    --public \
    --description "MenuQR - Digital menus, POS and QR codes for restaurants and cafes"
fi

git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/${REPO_OWNER}/${REPO_NAME}.git"
git push -u origin main

echo "==> Inviting collaborator ${COLLABORATOR_EMAIL}"
gh api \
  -X POST \
  "repos/${REPO_OWNER}/${REPO_NAME}/invitations" \
  -f email="${COLLABORATOR_EMAIL}" \
  -f permission=push \
  || echo "Invite failed — add manually in GitHub Settings → Collaborators"

echo "Done: https://github.com/${REPO_OWNER}/${REPO_NAME}"
