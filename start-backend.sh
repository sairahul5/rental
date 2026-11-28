#!/bin/zsh

set -e
cd "${0:A:h}/backend"

export SUPABASE_DB_URL='jdbc:postgresql://aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true'
export SUPABASE_DB_USERNAME='postgres.yvllmcgwoluzlicviwsd'

read -s "SUPABASE_DB_PASSWORD?Database password: "
print
if [[ -z "$SUPABASE_DB_PASSWORD" ]]; then
  print -u2 "Database password is required."
  exit 1
fi
export SUPABASE_DB_PASSWORD

export JWT_SECRET="$(openssl rand -hex 32)"
export JWT_ACCESS_EXPIRATION=900000
export JWT_REFRESH_EXPIRATION=604800000
export AUTH_COOKIE_SECURE=false

exec ./mvnw spring-boot:run