-- ============================================================================
-- PageTurner Bookstore - Supabase PostgreSQL Schema & Initial Seed Data
-- Run this entire script in the Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. BOOKS TABLE
CREATE TABLE IF NOT EXISTS public.books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL CHECK (price >= 0),
  original_price INTEGER NOT NULL CHECK (original_price >= 0),
  category TEXT NOT NULL,
  book_type TEXT NOT NULL CHECK (book_type IN ('indie', 'thrifted')),
  condition TEXT NOT NULL DEFAULT 'New Copy',
  cover_image TEXT NOT NULL,
  rating NUMERIC(2, 1) NOT NULL DEFAULT 4.5 CHECK (rating >= 0 AND rating <= 5),
  review_count INTEGER NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  stock INTEGER NOT NULL DEFAULT 15 CHECK (stock >= 0),
  is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROFILES TABLE (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatically create a profile row whenever a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email
  )
  ON CONFLICT (id) DO UPDATE
    SET name = COALESCE(NULLIF(EXCLUDED.name, ''), public.profiles.name),
        email = EXCLUDED.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  promo_code TEXT,
  discount_amount INTEGER NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  shipping_amount INTEGER NOT NULL DEFAULT 0 CHECK (shipping_amount >= 0),
  tax_amount INTEGER NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
  status TEXT NOT NULL DEFAULT 'Confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL REFERENCES public.books(id) ON DELETE RESTRICT,
  book_title TEXT NOT NULL,
  book_author TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  book_type TEXT NOT NULL DEFAULT 'indie',
  condition TEXT NOT NULL DEFAULT 'New Copy',
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price INTEGER NOT NULL CHECK (price >= 0)
);

-- 5. FAVORITES / WISHLIST TABLE
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, book_id)
);

-- 6. CART ITEMS TABLE (persists cart for logged-in users across devices/sessions)
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, book_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Books: anyone can read
DROP POLICY IF EXISTS "Books are publicly readable" ON public.books;
CREATE POLICY "Books are publicly readable"
  ON public.books FOR SELECT
  USING (true);

-- Profiles: users can view & update only their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Orders: authenticated users can view only their own orders
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
CREATE POLICY "Users can insert own orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Order items: users can view items belonging to their own orders
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
CREATE POLICY "Users can view own order items"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
        AND orders.user_id = auth.uid()
    )
  );

-- Favorites: users manage only their own favorites
DROP POLICY IF EXISTS "Users can manage own favorites" ON public.favorites;
CREATE POLICY "Users can manage own favorites"
  ON public.favorites FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Cart items: users manage only their own cart
DROP POLICY IF EXISTS "Users can manage own cart" ON public.cart_items;
CREATE POLICY "Users can manage own cart"
  ON public.cart_items FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Table-level role grants (required alongside RLS)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.books,
  public.profiles,
  public.orders,
  public.order_items,
  public.favorites,
  public.cart_items
TO service_role;
GRANT SELECT ON TABLE public.books TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT ON TABLE public.orders TO authenticated;
GRANT SELECT ON TABLE public.order_items TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.favorites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cart_items TO authenticated;

-- ============================================================================
-- SEED EXISTING PAGETURNER BOOK CATALOGUE (28 BOOKS)
-- ============================================================================

INSERT INTO public.books (
  id, title, author, description, price, original_price, category, book_type, condition, cover_image, rating, review_count, stock, is_bestseller
) VALUES
  -- INDIE BOOKS
  ('atomic-habits', 'Atomic Habits', 'James Clear', 'An easy and proven way to build good habits and break bad ones. Tiny changes, remarkable results — learn how small daily improvements compound into extraordinary transformation.', 399, 499, 'Academic', 'indie', 'New Copy', '/assets/book_atomic_habits.png', 4.8, 5430, 20, TRUE),
  ('ikigai', 'Ikigai', 'Hector Garcia', 'The Japanese secret to a long and happy life. Discover how finding your purpose brings meaning, joy, and balance to every single day.', 299, 399, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_ikigai.png', 4.6, 2310, 18, TRUE),
  ('alchemist', 'The Alchemist', 'Paulo Coelho', 'A magical fable about following your dreams. Journey alongside Santiago, an Andalusian shepherd boy, in search of a worldly treasure and his Personal Legend.', 199, 299, 'Fiction', 'indie', 'New Copy', '/assets/book_alchemist.png', 4.7, 4320, 25, TRUE),
  ('kafka-on-the-shore', 'Kafka on the Shore', 'Haruki Murakami', 'A mesmerizing metaphysical mystery following runaway teenager Kafka Tamura and an aging simpleton named Nakata across strange, dreamlike realms.', 599, 699, 'Fiction', 'indie', 'New Copy', '/assets/book_kafka_shore.png', 4.5, 1420, 12, FALSE),
  ('midnight-library-new', 'The Midnight Library', 'Matt Haig', 'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived. To see how things would be if you had made other choices... Would you have done anything different, if you had the chance to undo your regrets?', 499, 499, 'Mystery & Thriller', 'indie', 'New Copy', '/assets/book_midnight_library.png', 4.5, 1280, 15, TRUE),
  ('silent-patient-new', 'The Silent Patient', 'Alex Michaelides', 'Alicia Berenson''s life is seemingly perfect until one evening she shoots her husband five times and never speaks another word. A gripping psychological thriller of obsession and hidden truth.', 499, 599, 'Mystery & Thriller', 'indie', 'New Copy', '/assets/book_silent_patient.png', 4.4, 1890, 14, TRUE),
  ('blue-castle', 'The Blue Castle', 'L.M. Montgomery', 'Valancy Stirling has lived a timid, colorless life under her overbearing family until startling news inspires her to rebel and claim a life—and love—of her own.', 249, 299, 'Fiction', 'indie', 'New Copy', '/assets/book_blue_castle.png', 4.6, 340, 10, FALSE),
  ('radio-silence', 'Radio Silence', 'Alice Oseman', 'Frances Janvier is a study machine until she meets Aled, the shy creator behind her favorite podcast. A heartfelt story about friendship, identity, and finding your voice.', 380, 420, 'Fiction', 'indie', 'New Copy', '/assets/book_radio_silence.jpg', 4.7, 680, 12, FALSE),
  ('piranesi', 'Piranesi', 'Susanna Clarke', 'Piranesi''s house is no ordinary building: its rooms are infinite, its corridors endless, and an ocean is imprisoned within its walls. An unforgettable labyrinth of wonder and mystery.', 450, 550, 'Fiction', 'indie', 'New Copy', '/assets/book_piranesi.jpg', 4.5, 910, 11, FALSE),
  ('song-of-achilles', 'The Song of Achilles', 'Madeline Miller', 'A deeply moving retelling of the Trojan War and the enduring bond between Patroclus and Achilles, told with poetic grace and unforgettable emotion.', 399, 499, 'Fiction', 'indie', 'New Copy', '/assets/book_song_of_achilles.jpg', 4.7, 1840, 16, FALSE),
  ('starless-sea', 'The Starless Sea', 'Erin Morgenstern', 'Zachary Ezra Rawlins discovers a mysterious book in his university library—and inside its pages, a story from his own childhood. An enchanting ode to stories and secret worlds.', 499, 599, 'Fiction', 'indie', 'New Copy', '/assets/book_starless_sea.jpg', 4.4, 760, 9, FALSE),
  ('sea-of-tranquility', 'Sea of Tranquility', 'Emily St. John Mandel', 'Spanning centuries from 1912 Vancouver Island to a dark moon colony, a luminous novel of art, time travel, pandemics, and human connection.', 420, 480, 'Fiction', 'indie', 'New Copy', '/assets/book_sea_of_tranquility.jpg', 4.6, 620, 12, FALSE),
  ('klara-and-the-sun', 'Klara and the Sun', 'Kazuo Ishiguro', 'From her place in the store, Klara, an Artificial Friend with outstanding observational qualities, watches carefully the behavior of those who come in to browse, hoping a customer will soon choose her.', 480, 580, 'Fiction', 'indie', 'New Copy', '/assets/book_klara_and_the_sun.jpg', 4.3, 1120, 10, FALSE),

  -- THRIFTED BOOKS
  ('midnight-library', 'The Midnight Library', 'Matt Haig', 'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived. To see how things would be if you had made other choices... Would you have done anything different, if you had the chance to undo your regrets?', 399, 499, 'Mystery & Thriller', 'thrifted', 'Good Condition', '/assets/book_midnight_library.png', 4.5, 1280, 8, TRUE),
  ('silent-patient', 'The Silent Patient', 'Alex Michaelides', 'Alicia Berenson''s life is seemingly perfect until one evening she shoots her husband five times and never speaks another word. A pre-loved copy inspected for crisp, clean pages.', 349, 599, 'Mystery & Thriller', 'thrifted', 'Good Condition', '/assets/book_silent_patient.png', 4.4, 1890, 7, TRUE),
  ('verity', 'Verity', 'Colleen Hoover', 'Lowen Ashleigh is hired to complete the remaining books in a successful series by bestselling author Verity Crawford—until she uncovers a chilling unfinished autobiography.', 329, 599, 'Mystery & Thriller', 'thrifted', 'Good Condition', '/assets/book_verity.png', 4.3, 2010, 9, TRUE),
  ('secret-history', 'The Secret History', 'Donna Tartt', 'Under the influence of their charismatic classics professor, a group of clever, eccentric misfits at an elite New England college discover a way of thinking and living worlds away from their peers.', 450, 899, 'Fiction', 'thrifted', 'Good Condition', '/assets/book_secret_history.png', 4.6, 890, 6, FALSE),
  ('a-little-life', 'A Little Life', 'Hanya Yanagihara', 'Four college classmates move to New York to make their way. A sweeping, deeply affecting portrait of friendship, memory, and resilience.', 399, 750, 'Fiction', 'thrifted', 'Like New', '/assets/book_little_life.png', 4.7, 1560, 5, FALSE),
  ('circe', 'Circe', 'Madeline Miller', 'Banished to the island of Aiaia, the witch Circe hones her craft and crosses paths with mortals and gods alike in a luminous reimagining of Greek myth.', 280, 399, 'Fiction', 'thrifted', 'Acceptable', '/assets/book_circe.png', 4.4, 950, 6, FALSE),
  ('normal-people', 'Normal People', 'Sally Rooney', 'Connell and Marianne grow up in the same small town in Ireland, weaving in and out of each other''s lives through school and university in a tender exploration of intimacy.', 320, 450, 'Fiction', 'thrifted', 'Good Condition', '/assets/book_normal_people.png', 4.2, 1720, 8, FALSE),
  ('seven-husbands', 'The Seven Husbands of Evelyn Hugo', 'Taylor Jenkins Reid', 'Aging Hollywood icon Evelyn Hugo is finally ready to tell the truth about her glamorous and scandalous life—and chooses unknown magazine reporter Monique Grant to write it.', 490, 650, 'Fiction', 'thrifted', 'Like New', '/assets/book_evelyn_hugo.png', 4.6, 2280, 7, FALSE),
  ('crime-punishment', 'Crime and Punishment', 'Fyodor Dostoevsky', 'Raskolnikov, a destitute former student in St. Petersburg, formulates a theory of extraordinary men—leading to a devastating psychological descent and search for redemption.', 180, 299, 'Fiction', 'thrifted', 'Good Condition', '/assets/book_crime_and_punishment.jpg', 4.7, 540, 10, FALSE),
  ('great-gatsby', 'The Great Gatsby', 'F. Scott Fitzgerald', 'Nick Carraway arrives in 1922 New York and is drawn into the dazzling, tragic world of his mysterious millionaire neighbor Jay Gatsby.', 150, 220, 'Fiction', 'thrifted', 'Good Condition', '/assets/book_great_gatsby.jpg', 4.4, 820, 12, FALSE),
  ('wuthering-heights', 'Wuthering Heights', 'Emily Brontë', 'Set on the windswept Yorkshire moors, Emily Brontë''s timeless gothic masterpiece chronicles the tempestuous passion between Catherine Earnshaw and Heathcliff.', 160, 240, 'Fiction', 'thrifted', 'Acceptable', '/assets/book_wuthering_heights.jpg', 4.3, 460, 8, FALSE),
  ('jane-eyre', 'Jane Eyre', 'Charlotte Brontë', 'Orphaned Jane Eyre grows into an independent governess at Thornfield Hall, where she meets the brooding Mr. Rochester and uncovers a dark secret.', 175, 260, 'Fiction', 'thrifted', 'Good Condition', '/assets/book_jane_eyre.jpg', 4.5, 680, 9, FALSE),
  ('dune', 'Dune', 'Frank Herbert', 'Set on the desert planet Arrakis, Dune is the sweeping sci-fi epic of Paul Atreides, political intrigue, ecology, and destiny.', 299, 499, 'Fiction', 'thrifted', 'Good Condition', '/assets/book_dune.jpg', 4.6, 1950, 7, FALSE),
  ('frankenstein', 'Frankenstein', 'Mary Shelley', 'Victor Frankenstein''s ambition to conquer death gives life to a sentient creature—sparking one of literature''s most enduring reflections on creation and responsibility.', 140, 199, 'Fiction', 'thrifted', 'Acceptable', '/assets/book_frankenstein.jpg', 4.4, 380, 9, FALSE),
  ('hobbit', 'The Hobbit', 'J.R.R. Tolkien', 'Bilbo Baggins, a comfort-loving hobbit, is swept into an unexpected quest with Gandalf and thirteen dwarves to reclaim the Lonely Mountain.', 220, 350, 'Fiction', 'thrifted', 'Like New', '/assets/book_hobbit.jpg', 4.8, 2840, 11, FALSE),

  -- EXPANDED CATALOGUE (+29 NEW BOOKS = 57 TOTAL)
  ('gone-girl', 'Gone Girl', 'Gillian Flynn', 'On a warm summer morning in Missouri, Nick Dunne discovers his wife Amy has vanished on their fifth wedding anniversary—turning a marriage into a razor-sharp psychological puzzle.', 299, 499, 'Mystery & Thriller', 'thrifted', 'Good Condition', '/assets/book_gone_girl.jpg', 4.4, 3120, 9, FALSE),
  ('girl-dragon-tattoo', 'The Girl with the Dragon Tattoo', 'Stieg Larsson', 'Disgraced journalist Mikael Blomkvist and brilliant hacker Lisbeth Salander investigate a forty-year-old disappearance inside a powerful Swedish family.', 349, 599, 'Mystery & Thriller', 'thrifted', 'Like New', '/assets/book_girl_dragon_tattoo.jpg', 4.6, 2740, 7, FALSE),
  ('and-then-there-were-none', 'And Then There Were None', 'Agatha Christie', 'Ten strangers are lured to an isolated mansion off the Devon coast by a mysterious host, only to face a chilling rhyme and an impossible locked-island mystery.', 249, 350, 'Mystery & Thriller', 'indie', 'New Copy', '/assets/book_and_then_there_were_none.jpg', 4.8, 4180, 16, TRUE),
  ('murder-roger-ackroyd', 'The Murder of Roger Ackroyd', 'Agatha Christie', 'Hercule Poirot comes out of retirement in an English village after a wealthy widower is murdered—leading to one of detective fiction''s most celebrated twists.', 199, 299, 'Mystery & Thriller', 'thrifted', 'Good Condition', '/assets/book_murder_roger_ackroyd.jpg', 4.7, 1650, 8, FALSE),
  ('thursday-murder-club', 'The Thursday Murder Club', 'Richard Osman', 'In a peaceful retirement village, four witty friends meet every Thursday to solve cold cases—until a real murder lands right on their doorstep.', 399, 499, 'Mystery & Thriller', 'indie', 'New Copy', '/assets/book_thursday_murder_club.jpg', 4.5, 1980, 12, FALSE),
  ('deep-work', 'Deep Work', 'Cal Newport', 'Rules for focused success in a distracted world. Learn how cultivating sustained concentration helps students and creators master hard concepts faster.', 349, 450, 'Academic', 'indie', 'New Copy', '/assets/book_deep_work.jpg', 4.6, 2640, 15, FALSE),
  ('brief-history-of-time', 'A Brief History of Time', 'Stephen Hawking', 'From the Big Bang to black holes, Stephen Hawking explains cosmology, space-time, and quantum mechanics in clear, unforgettable prose.', 249, 450, 'Academic', 'thrifted', 'Good Condition', '/assets/book_brief_history_of_time.jpg', 4.7, 3410, 10, FALSE),
  ('elements-of-style', 'The Elements of Style', 'William Strunk Jr. & E.B. White', 'The timeless pocket guide to crisp, clear English composition, grammar, and essay writing for students and writers everywhere.', 199, 299, 'Academic', 'indie', 'New Copy', '/assets/book_elements_of_style.jpg', 4.5, 1120, 20, FALSE),
  ('clean-code', 'Clean Code', 'Robert C. Martin', 'A handbook of agile software craftsmanship packed with practical principles, naming patterns, and refactoring lessons for developers.', 549, 899, 'Academic', 'thrifted', 'Like New', '/assets/book_clean_code.jpg', 4.7, 2890, 6, FALSE),
  ('thinking-fast-and-slow', 'Thinking, Fast and Slow', 'Daniel Kahneman', 'Nobel laureate Daniel Kahneman unpacks the two systems that drive the way we think—fast intuitive judgment and slow deliberate reasoning.', 329, 599, 'Academic', 'thrifted', 'Good Condition', '/assets/book_thinking_fast_and_slow.jpg', 4.6, 3750, 9, FALSE),
  ('cosmos', 'Cosmos', 'Carl Sagan', 'A luminous exploration of astronomy, human curiosity, and fifteen billion years of cosmic evolution that inspired generations of scientists.', 449, 599, 'Academic', 'indie', 'New Copy', '/assets/book_cosmos.jpg', 4.9, 3180, 11, FALSE),
  ('art-of-science-engineering', 'The Art of Doing Science and Engineering', 'Richard Hamming', 'Based on Hamming''s legendary lectures on taste, scientific creativity, and learning to think deeply about consequential problems.', 520, 650, 'Academic', 'indie', 'New Copy', '/assets/book_art_of_science_engineering.jpg', 4.7, 540, 8, FALSE),
  ('atomic-habits-thrifted', 'Atomic Habits', 'James Clear', 'An easy and proven way to build good habits and break bad ones. Inspected pre-loved edition with clean margins and intact binding.', 279, 499, 'Academic', 'thrifted', 'Like New', '/assets/book_atomic_habits.png', 4.8, 5430, 7, FALSE),
  ('sapiens', 'Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', 'An illuminating journey from ancient human species through the Agricultural and Scientific Revolutions to the forces shaping modern society.', 449, 599, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_sapiens.jpg', 4.7, 4890, 14, TRUE),
  ('educated', 'Educated', 'Tara Westover', 'A powerful memoir about a young woman raised off the grid in Idaho who teaches herself enough to earn a doctorate at Cambridge University.', 299, 550, 'Non-Fiction', 'thrifted', 'Like New', '/assets/book_educated.jpg', 4.7, 3560, 8, FALSE),
  ('mans-search-for-meaning', 'Man''s Search for Meaning', 'Viktor E. Frankl', 'Psychiatrist Viktor Frankl''s enduring classic on resilience, human dignity, and finding purpose even in the darkest circumstances.', 229, 299, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_mans_search_for_meaning.jpg', 4.8, 4210, 19, FALSE),
  ('psychology-of-money', 'The Psychology of Money', 'Morgan Housel', 'Timeless lessons on wealth, greed, and happiness told through nineteen short stories about how real people think about money.', 319, 399, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_psychology_of_money.jpg', 4.7, 3940, 17, FALSE),
  ('ikigai-thrifted', 'Ikigai', 'Hector Garcia', 'The Japanese secret to a long and happy life. Gently read pre-loved hardcover inspected for quality.', 199, 399, 'Non-Fiction', 'thrifted', 'Good Condition', '/assets/book_ikigai.png', 4.6, 2310, 6, FALSE),
  ('quiet-susan-cain', 'Quiet: The Power of Introverts', 'Susan Cain', 'A deeply researched celebration of quiet thinkers, showing how introverts shape art, leadership, and innovation in an extroverted world.', 269, 499, 'Non-Fiction', 'thrifted', 'Good Condition', '/assets/book_quiet.jpg', 4.5, 2140, 9, FALSE),
  ('meditations', 'Meditations', 'Marcus Aurelius', 'Private philosophical reflections of the Roman emperor on stoicism, gratitude, self-discipline, and living calmly in an uncertain world.', 189, 250, 'Non-Fiction', 'indie', 'New Copy', '/assets/book_meditations.jpg', 4.8, 2790, 22, FALSE),
  ('when-breath-becomes-air', 'When Breath Becomes Air', 'Paul Kalanithi', 'A deeply moving memoir by a young neurosurgeon facing terminal illness who reflects on what makes life worth living.', 249, 399, 'Non-Fiction', 'thrifted', 'Like New', '/assets/book_when_breath_becomes_air.jpg', 4.8, 3190, 7, FALSE),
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
