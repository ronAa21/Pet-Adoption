-- Sample pet data (only inserted when the pets table is empty)
INSERT INTO pets (name, species, age, description, image_url, energy_score, independence_score, kid_friendly_score, space_needed_score, shedding_score)
SELECT * FROM (VALUES
  ('Buddy', 'dog', 3, 'A playful golden retriever mix who loves fetch and long walks in the park.', 'https://placedog.net/600/400?id=12', 8, 5, 9, 7, 6),
  ('Luna', 'cat', 2, 'A calm tabby who enjoys sunny windowsills and gentle head scratches.', 'https://cataas.com/cat?width=600&height=400', 4, 8, 6, 3, 5),
  ('Max', 'dog', 5, 'A loyal and mellow companion, house-trained and great with kids.', 'https://placedog.net/600/400?id=25', 6, 4, 8, 6, 7),
  ('Bella', 'cat', 4, 'An independent indoor cat who prefers quiet evenings and cozy laps.', 'https://cataas.com/cat?width=600&height=400', 3, 9, 7, 2, 4),
  ('Rocky', 'dog', 2, 'An energetic husky mix that needs plenty of room to run and explore.', 'https://placedog.net/600/400?id=33', 9, 3, 7, 8, 5),
  ('Milo', 'cat', 1, 'A curious kitten full of energy and always ready to play.', 'https://cataas.com/cat?width=600&height=400', 7, 7, 5, 2, 3),
  ('Daisy', 'dog', 6, 'A gentle family dog who adores children and other pets.', 'https://placedog.net/600/400?id=41', 5, 6, 9, 5, 8),
  ('Oliver', 'cat', 3, 'A friendly cat who warms up quickly and loves company.', 'https://cataas.com/cat?width=600&height=400', 4, 8, 8, 3, 6),
  ('Charlie', 'dog', 4, 'A cheerful beagle mix, great on a leash and always up for adventures.', 'https://placedog.net/600/400?id=52', 7, 5, 8, 6, 5),
  ('Simba', 'cat', 2, 'A confident cat with lots of personality and a love for climbing.', 'https://cataas.com/cat?width=600&height=400', 8, 9, 4, 4, 7)
) AS seed(name, species, age, description, image_url, energy_score, independence_score, kid_friendly_score, space_needed_score, shedding_score)
WHERE NOT EXISTS (SELECT 1 FROM pets);
