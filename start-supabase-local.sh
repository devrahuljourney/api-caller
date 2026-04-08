#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FUNCTION_ENV_FILE="$ROOT_DIR/supabase/functions/.env"

if [[ ! -f "$FUNCTION_ENV_FILE" ]]; then
  echo "Missing $FUNCTION_ENV_FILE"
  echo "Create it first, for example:"
  echo "cp $ROOT_DIR/supabase/functions/.env.example $FUNCTION_ENV_FILE"
  exit 1
fi

echo "Starting local Supabase stack..."
supabase start

echo
echo "Serving Edge Functions..."
echo "Proxy URL:      http://127.0.0.1:54321/functions/v1/tripjack-hotel-proxy"
echo "Playground URL: http://127.0.0.1:54321/functions/v1/tripjack-playground"
echo "Studio URL:     http://127.0.0.1:54323"
echo

supabase functions serve --env-file "$FUNCTION_ENV_FILE"
