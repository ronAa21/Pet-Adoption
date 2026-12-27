-- Pet Society PostgreSQL schema
-- Create the database first (as a superuser):
--   CREATE DATABASE pet_society;
-- Then connect to pet_society and run this file.

CREATE TABLE IF NOT EXISTS owners (
  id SERIAL PRIMARY KEY,
  username VARCHAR(30),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS owners_username_unique ON owners (LOWER(username));

CREATE TABLE IF NOT EXISTS pets (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES owners(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  species VARCHAR(50),
  age INTEGER,
  description TEXT,
  image_url TEXT,
  energy_score INTEGER,
  independence_score INTEGER,
  kid_friendly_score INTEGER,
  space_needed_score INTEGER,
  shedding_score INTEGER,
  is_adopted INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS swipes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  decision VARCHAR(10) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  owner_seen BOOLEAN NOT NULL DEFAULT FALSE,
  requester_seen BOOLEAN NOT NULL DEFAULT FALSE,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, pet_id)
);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES owners(id) ON DELETE CASCADE,
  energy_pref INTEGER,
  independence_pref INTEGER,
  kids_pref INTEGER,
  space_pref INTEGER,
  shedding_pref INTEGER
);

CREATE TABLE IF NOT EXISTS password_resets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
