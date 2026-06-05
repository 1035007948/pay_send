#!/usr/bin/env bash
set -euo pipefail

prompt_index="${1:?prompt index required}"
rollout_index="${2:?rollout index required}"
mode="${3:-}"

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
patch_dir="$repo_root/rollout_artifacts/patches"
mkdir -p "$patch_dir"

patch_file="$patch_dir/repo_q0102__411775fd-p${prompt_index}-r${rollout_index}.patch"

if [[ "$mode" == "--analysis-only" ]]; then
  printf 'analysis-only, no code changes\n' > "$patch_file"
else
  git -C "$repo_root" diff --binary > "$patch_file"
fi

printf '%s\n' "$patch_file"

