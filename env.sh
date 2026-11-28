#!/bin/zsh

export SUPABASE_DB_URL='jdbc:postgresql://aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&prepareThreshold=0'
export SUPABASE_DB_USERNAME='postgres.yvllmcgwoluzlicviwsd'
export JWT_SECRET='omnistock-retail-jwt-secret-key-at-least-32-chars-long!'
export JWT_ACCESS_EXPIRATION=900000
export JWT_REFRESH_EXPIRATION=604800000
export AUTH_COOKIE_SECURE=false

export SUPABASE_DB_PASSWORD="${SUPABASE_DB_PASSWORD:-Rahul#1#2#3}"

echo "Environment variables set for OmniStock Retail & Supabase!"
