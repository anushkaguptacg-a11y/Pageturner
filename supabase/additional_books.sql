-- ============================================================================
-- PageTurner - Additional Books Expansion (29 New Books -> 57 Total)
-- Safe, idempotent SQL script. Does NOT drop tables or delete existing data.
-- Preserves all existing RLS policies and table permissions.
-- Run this in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- ============================================================================

INSERT INTO public.books (
  id, title, author, description, price, original_price, category, book_type, condition, cover_image, rating, review_count, stock, is_bestseller
) VALUES
  -- MYSTERY & THRILLER (+5)
  ('gone-girl', 'Gone Girl', 'Gillian Flynn', 'On a warm summer morning in Missouri, Nick Dunne discovers his wife Amy has vanished on their fifth wedding anniversary—turning a marriage into a razor-sharp psychological puzzle.', 299, 499, 'Mystery & Thriller', 'thrifted', 'Good Condition', '/assets/book_gone_girl.jpg', 4.4, 3120, 9, FALSE),
  ('girl-dragon-tattoo', 'The Girl with the Dragon Tattoo', 'Stieg Larsson', 'Disgraced journalist Mikael Blomkvist and brilliant hacker Lisbeth Salander investigate a forty-year-old disappearance inside a powerful Swedish family.', 349, 599, 'Mystery & Thriller', 'thrifted', 'Like New', '/assets/book_girl_dragon_tattoo.jpg', 4.6, 2740, 7, FALSE),
  ('and-then-there-were-none', 'And Then There Were None', 'Agatha Christie', 'Ten strangers are lured to an isolated mansion off the Devon coast by a mysterious host, only to face a chilling rhyme and an impossible locked-island mystery.', 249, 350, 'Mystery & Thriller', 'indie', 'New Copy', '/assets/book_and_then_there_were_none.jpg', 4.8, 4180, 16, TRUE),
  ('murder-roger-ackroyd', 'The Murder of Roger Ackroyd', 'Agatha Christie', 'Hercule Poirot comes out of retirement in an English village after a wealthy widower is murdered—leading to one of detective fiction''s most celebrated twists.', 199, 299, 'Mystery & Thriller', 'thrifted', 'Good Condition', '/assets/book_murder_roger_ackroyd.jpg', 4.7, 1650, 8, FALSE),
  ('thursday-murder-club', 'The Thursday Murder Club', 'Richard Osman', 'In a peaceful retirement village, four witty friends meet every Thursday to solve cold cases—until a real murder lands right on their doorstep.', 399, 499, 'Mystery & Thriller', 'indie', 'New Copy', '/assets/book_thursday_murder_club.jpg', 4.5, 1980, 12, FALSE),

  -- ACADEMIC (+8)
  ('deep-work', 'Deep Work', 'Cal Newport', 'Rules for focused success in a distracted world. Learn how cultivating sustained concentration helps students and creators master hard concepts faster.', 349, 450, 'Academic', 'indie', 'New Copy', '/assets/book_deep_work.jpg', 4.6, 2640, 15, FALSE),
  ('brief-history-of-time', 'A Brief History of Time', 'Stephen Hawking', 'From the Big Bang to black holes, Stephen Hawking explains cosmology, space-time, and quantum mechanics in clear, unforgettable prose.', 249, 450, 'Academic', 'thrifted', 'Good Condition', '/assets/book_brief_history_of_time.jpg', 4.7, 3410, 10, FALSE),
  ('elements-of-style', 'The Elements of Style', 'William Strunk Jr. & E.B. White', 'The timeless pocket guide to crisp, clear English composition, grammar, and essay writing for students and writers everywhere.', 199, 299, 'Academic', 'indie', 'New Copy', '/assets/book_elements_of_style.jpg', 4.5, 1120, 20, FALSE),
  ('clean-code', 'Clean Code', 'Robert C. Martin', 'A handbook of agile software craftsmanship packed with practical principles, naming patterns, and refactoring lessons for developers.', 549, 899, 'Academic', 'thrifted', 'Like New', '/assets/book_clean_code.jpg', 4.7, 2890, 6, FALSE),
  ('thinking-fast-and-slow', 'Thinking, Fast and Slow', 'Daniel Kahneman', 'Nobel laureate Daniel Kahneman unpacks the two systems that drive the way we think—fast intuitive judgment and slow deliberate reasoning.', 329, 599, 'Academic', 'thrifted', 'Good Condition', '/assets/book_thinking_fast_and_slow.jpg', 4.6, 3750, 9, FALSE),
  ('cosmos', 'Cosmos', 'Carl Sagan', 'A luminous exploration of astronomy, human curiosity, and fifteen billion years of cosmic evolution that inspired generations of scientists.', 449, 599, 'Academic', 'indie', 'New Copy', '/assets/book_cosmos.jpg', 4.9, 3180, 11, FALSE),
  ('art-of-science-engineering', 'The Art of Doing Science and Engineering', 'Richard Hamming', 'Based on Hamming''s legendary lectures on taste, scientific creativity, and learning to think deeply about consequential problems.', 520, 650, 'Academic', 'indie', 'New Copy', '/assets/book_art_of_science_engineering.jpg', 4.7, 540, 8, FALSE),
  ('atomic-habits-thrifted', 'Atomic Habits', 'James Clear', 'An easy and proven way to build good habits and break bad ones. Inspected pre-loved edition with clean margins and intact binding.', 279, 499, 'Academic', 'thrifted', 'Like New', '/assets/book_atomic_habits.png', 4.8, 5430, 7, FALSE),

  -- NON-FICTION (+8)
  ('sapiens', 'Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', 'An illuminating journey from ancient human species through the Agricultural and Scientific Revolutions to the forces shaping modern society.', 449, 599, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_sapiens.jpg', 4.7, 4890, 14, TRUE),
  ('educated', 'Educated', 'Tara Westover', 'A powerful memoir about a young woman raised off the grid in Idaho who teaches herself enough to earn a doctorate at Cambridge University.', 299, 550, 'Non-Fiction', 'thrifted', 'Like New', '/assets/book_educated.jpg', 4.7, 3560, 8, FALSE),
  ('mans-search-for-meaning', 'Man''s Search for Meaning', 'Viktor E. Frankl', 'Psychiatrist Viktor Frankl''s enduring classic on resilience, human dignity, and finding purpose even in the darkest circumstances.', 229, 299, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_mans_search_for_meaning.jpg', 4.8, 4210, 19, FALSE),
  ('psychology-of-money', 'The Psychology of Money', 'Morgan Housel', 'Timeless lessons on wealth, greed, and happiness told through nineteen short stories about how real people think about money.', 319, 399, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_psychology_of_money.jpg', 4.7, 3940, 17, FALSE),
  ('ikigai-thrifted', 'Ikigai', 'Hector Garcia', 'The Japanese secret to a long and happy life. Gently read pre-loved hardcover inspected for quality.', 199, 399, 'Non-Fiction', 'thrifted', 'Good Condition', '/assets/book_ikigai.png', 4.6, 2310, 6, FALSE),
  ('quiet-susan-cain', 'Quiet: The Power of Introverts', 'Susan Cain', 'A deeply researched celebration of quiet thinkers, showing how introverts shape art, leadership, and innovation in an extroverted world.', 269, 499, 'Non-Fiction', 'thrifted', 'Good Condition', '/assets/book_quiet.jpg', 4.5, 2140, 9, FALSE),
  ('meditations', 'Meditations', 'Marcus Aurelius', 'Private philosophical reflections of the Roman emperor on stoicism, gratitude, self-discipline, and living calmly in an uncertain world.', 189, 250, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_meditations.jpg', 4.8, 2790, 22, FALSE),
  ('when-breath-becomes-air', 'When Breath Becomes Air', 'Paul Kalanithi', 'A deeply moving memoir by a young neurosurgeon facing terminal illness who reflects on what makes life worth living.', 249, 399, 'Non-Fiction', 'thrifted', 'Like New', '/assets/book_when_breath_becomes_air.jpg', 4.8, 3190, 7, FALSE),

  -- POETRY (+8)
  ('milk-and-honey', 'Milk and Honey', 'Rupi Kaur', 'A collection of poetry and prose about survival, love, loss, and healing—divided into four tender chapters of bittersweet moments.', 279, 399, 'Poetry', 'indie', 'New Copy', '/assets/book_milk_and_honey.jpg', 4.4, 3650, 15, FALSE),
  ('sun-and-her-flowers', 'The Sun and Her Flowers', 'Rupi Kaur', 'A vibrant journey of wilting, falling, rooting, rising, and blooming—honoring love, ancestry, and self-acceptance.', 219, 399, 'Poetry', 'thrifted', 'Like New', '/assets/book_sun_and_her_flowers.jpg', 4.5, 2420, 8, FALSE),
  ('leaves-of-grass', 'Leaves of Grass', 'Walt Whitman', 'Walt Whitman''s landmark American poetry collection celebrating nature, democracy, individuality, and the joy of everyday existence.', 159, 250, 'Poetry', 'thrifted', 'Acceptable', '/assets/book_leaves_of_grass.jpg', 4.5, 780, 9, FALSE),
  ('devotions-mary-oliver', 'Devotions', 'Mary Oliver', 'Over two hundred luminous poems curated by Pulitzer Prize winner Mary Oliver across fifty years of attentive observation of the natural world.', 499, 650, 'Poetry', 'indie', 'New Copy', '/assets/book_devotions.jpg', 4.9, 1480, 10, FALSE),
  ('gitanjali', 'Gitanjali', 'Rabindranath Tagore', 'Nobel Prize-winning song offerings of devotion, beauty, and spiritual wonder translated into lyrical English prose poetry by Tagore.', 149, 199, 'Poetry', 'indie', 'New Copy', '/assets/book_gitanjali.jpg', 4.8, 1640, 18, FALSE),
  ('the-prophet', 'The Prophet', 'Kahlil Gibran', 'Twenty-six poetic essays on love, friendship, work, joy, and sorrow spoken by the sage Almustafa before setting sail for home.', 139, 220, 'Poetry', 'thrifted', 'Good Condition', '/assets/book_the_prophet.jpg', 4.7, 2590, 11, FALSE),
  ('pillow-thoughts', 'Pillow Thoughts', 'Courtney Peppernell', 'A comforting collection of late-night poems and prose written for the heart—meant to be kept beside your bed for quiet evenings.', 299, 399, 'Poetry', 'indie', 'New Copy', '/assets/book_pillow_thoughts.jpg', 4.4, 930, 13, FALSE),
  ('the-waste-land', 'The Waste Land and Other Poems', 'T.S. Eliot', 'A cornerstone of twentieth-century modernist poetry, pairing Prufrock''s quiet longing with the fractured voices of The Waste Land.', 179, 275, 'Poetry', 'thrifted', 'Good Condition', '/assets/book_the_waste_land.jpg', 4.4, 670, 8, FALSE)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  author = EXCLUDED.author,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  category = EXCLUDED.category,
  book_type = EXCLUDED.book_type,
  condition = EXCLUDED.condition,
  cover_image = EXCLUDED.cover_image,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  stock = EXCLUDED.stock,
  is_bestseller = EXCLUDED.is_bestseller;
