#!/usr/bin/env bash
set -euo pipefail

prompt_index="${1:?prompt index required}"
rollout_index="${2:?rollout index required}"
shift 2

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
log_dir="$repo_root/rollout_artifacts/verify_logs"
mkdir -p "$log_dir"

log_file="$log_dir/repo_q0102__411775fd-p${prompt_index}-r${rollout_index}-verify.log"

if [[ "$#" -eq 0 ]]; then
  printf 'verification not run\n' > "$log_file"
else
  (
    cd "$repo_root"
    "$@"
  ) > "$log_file" 2>&1
fi

printf '%s\n' "$log_file"

