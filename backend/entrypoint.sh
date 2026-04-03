#!/bin/bash

# Wait for database to be ready
echo "Waiting for postgres..."
while ! nc -z $DB_HOST $DB_PORT; do
  sleep 0.1
done
echo "PostgreSQL started"

# Apply migrations
echo "Applying migrations..."
python manage.py migrate

# Start Gunicorn
echo "Starting server..."
exec "$@"
