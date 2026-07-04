-- Migration number: 0001 	 2026-06-30T19:16:41.972Z
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL,
  dietary_preference TEXT,
  address TEXT,
  created_at TEXT
);

CREATE TABLE food_banks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  opening_hours TEXT,
  closing_hours TEXT,
  opening_date TEXT
);

CREATE TABLE food_items (
  id TEXT PRIMARY KEY,
  foodbank_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  category TEXT,
  quantity INTEGER,
  unit TEXT,
  expiration_date TEXT
);

CREATE TABLE donations (
  id TEXT PRIMARY KEY,
  donor_user_id TEXT NOT NULL,
  food_item_id TEXT NOT NULL,
  foodbank_id TEXT NOT NULL,
  donation_date TEXT,
  quantity INTEGER,
  status TEXT
);

CREATE TABLE reservations (
  id TEXT PRIMARY KEY,
  recipient_user_id TEXT NOT NULL,
  food_item_id TEXT NOT NULL,
  pickup_time TEXT,
  quantity INTEGER,
  status TEXT
);
