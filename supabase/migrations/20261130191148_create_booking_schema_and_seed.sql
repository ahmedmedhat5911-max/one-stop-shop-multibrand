/*
# Create categories, services and bookings tables + seed content

1. New Tables
- `categories`: the 8 main service categories shown on the homepage.
  - `id` (uuid, primary key)
  - `slug` (text, unique) - stable identifier used by the frontend
  - `name_ar` (text) - Arabic category name
  - `tagline_ar` (text) - short Arabic tagline for the card
  - `description_ar` (text) - longer Arabic description
  - `icon` (text) - lucide icon name for the card
  - `gradient` (text) - tailwind gradient classes for the card artwork
  - `image_url` (text, nullable) - optional photo, set later from the admin panel
  - `sort_order` (integer) - display order
- `services`: individual services and packages inside each category.
  - `id` (uuid, primary key)
  - `category_id` (uuid, foreign key to categories, on delete cascade)
  - `name_ar` (text)
  - `description_ar` (text)
  - `price_from` (numeric) - starting price in local currency
  - `duration_minutes` (integer, nullable)
  - `is_package` (boolean) - true for bundled packages (e.g. complete groom packages)
  - `sort_order` (integer)
- `bookings`: real appointment requests submitted by customers.
  - `id` (uuid, primary key)
  - `service_id` (uuid, foreign key to services, on delete set null)
  - `customer_name`, `phone`, `city` (text)
  - `preferred_date` (date), `preferred_time` (text)
  - `notes` (text, nullable)
  - `status` (text, default 'pending')
  - `created_at` (timestamptz)

2. Security
- RLS enabled on all three tables.
- Categories and services are intentionally public: anon + authenticated can SELECT.
- Bookings are write-only for the public: anon + authenticated can INSERT only,
  no SELECT (customer booking details are never publicly readable).
- Grants limited to the verbs above; service_role granted for future admin backend.

3. Notes
- All seeded content is Arabic sample content with realistic prices.
- Seeding is idempotent via ON CONFLICT on the unique slug.
- No fake booking confirmations are generated; bookings are stored as pending
  requests for the future administration dashboard to review.
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name_ar text NOT NULL,
  tagline_ar text NOT NULL,
  description_ar text NOT NULL,
  icon text NOT NULL DEFAULT 'sparkles',
  gradient text NOT NULL DEFAULT 'from-[#7a1f2b] to-[#3d0e14]',
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name_ar text NOT NULL,
  description_ar text NOT NULL,
  price_from numeric(10,2) NOT NULL,
  duration_minutes integer,
  is_package boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  city text,
  preferred_date date NOT NULL,
  preferred_time text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_category ON services(category_id);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON categories, services TO anon, authenticated;
GRANT INSERT ON bookings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON categories, services, bookings TO service_role;

DROP POLICY IF EXISTS "Public can view categories" ON categories;
CREATE POLICY "Public can view categories" ON categories
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can view services" ON services;
CREATE POLICY "Public can view services" ON services
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can submit a booking" ON bookings;
CREATE POLICY "Anyone can submit a booking" ON bookings
  FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Seed the 8 main categories
INSERT INTO categories (slug, name_ar, tagline_ar, description_ar, icon, gradient, sort_order) VALUES
  ('mens-barber', 'صالون الحلاقة الرجالي', 'أناقة الرجل تبدأ من كرسي الحلاقة', 'قص شعر، تشذيب لحية، وتصفيف احترافي بأيدي أمهر الحلاقين في أجواء فاخرة تليق بمظهرك.', 'scissors', 'from-[#7a1f2b] via-[#5c1220] to-[#2b070d]', 1),
  ('womens-salon', 'صالون الشعر النسائي', 'جمالك يستحق عناية استثنائية', 'قص وتصفيف وصبغات وعلاجات شعر متكاملة بأرقى المستحضرات العالمية وأطباء تجميل الشعر.', 'sparkles', 'from-[#8c2434] via-[#6b1626] to-[#33101a]', 2),
  ('mens-hammam', 'الحمام التركي الرجالي', 'استرخاء ملكي يليق بك', 'حمام مغربي وتركي تقليدي مع تدليك عطري وغسول بالصابون البلدي في أقسام خاصة وراقية.', 'waves', 'from-[#6e1a28] via-[#4a0f1a] to-[#26060c]', 3),
  ('womens-hammam', 'الحمام المغربي النسائي', 'نقاء وعطر من لحظة أولى', 'جلسات حمام مغربي خاص بالسيدات مع تقشير بالكيس والمغربي وماسكات طبيعية للأعراس والمناسبات.', 'flower', 'from-[#8c2434] via-[#641226] to-[#2e0c16]', 4),
  ('makeup-bridal', 'المكياج وتجهيز العروس', 'ليلة العروسة بأبهى صورة', 'مكياج عروس بلمسات خبيرات دوليين، مع جلسات تجهيز متكاملة ليلة العمر ولمشهات المسائية.', 'crown', 'from-[#7a1f2b] via-[#551120] to-[#2b070d]', 5),
  ('photography-events', 'التصوير والمناسبات', 'لحظاتكم الخالدة تتوَّج بالفن', 'تصوير زفاف، جلسات خطوبة، وفيديوهات دعائية بمعايير سينمائية وأفخم الإعدادات.', 'camera', 'from-[#5f1523] via-[#430d18] to-[#21050a]', 6),
  ('wedding-cars', 'تأجير سيارات الأفراح', 'موكب مهيب يليق بالليلة الكبرى', 'أسطول سيارات فاخرة مزينة بعرف وتنسيق زهور، مع سائق خاص وباقات متكاملة للعريس والعائلة.', 'car', 'from-[#8c2434] via-[#5c1220] to-[#2e0c16]', 7),
  ('accessories', 'الإكسسوارات', 'تفاصيل صغيرة تصنع الفارق', 'باقات العروس: باقة ورد، تيجان وإكسسوارات الشعر. وباقات العريس: بابيون، ربطات وعقود أكمام فاخرة.', 'gem', 'from-[#6e1a28] via-[#470e1a] to-[#25060c]', 8)
ON CONFLICT (slug) DO NOTHING;

-- Seed services and packages per category (referenced by stable category slug)
INSERT INTO services (category_id, name_ar, description_ar, price_from, duration_minutes, is_package, sort_order)
SELECT c.id, v.name_ar, v.description_ar, v.price_from, v.duration_minutes, v.is_package, v.sort_order
FROM categories c
JOIN (VALUES
  ('mens-barber', 'قصة شعر كلاسيكية', 'قصة شعر عصرية مع استشارة مظهر وغسيل وتصفيف نهائي.', 120, 45, false, 1),
  ('mens-barber', 'تشذيب وتنسيق اللحية', 'تشذيب دقيق للحية مع زيت أرغان ومساج مرطب للوجه.', 60, 30, false, 2),
  ('mens-barber', 'الحلاقة الملكية بالموس', 'جلسة حلاقة حكامة كاملة تعتمد الطراز التقليدي مع كمامات ساخنة.', 180, 60, false, 3),
  ('mens-barber', 'باقة العريس المتكاملة', 'قصة شعر، لحية، تنظيف بشرة، تدليك مريح، وقطع أكسسوار فاخر.', 650, 150, true, 4),
  ('womens-salon', 'قصة وتصفيف شعر', 'قصة مدروسة حسب شكل الوجه مع تصفيف ناعم أو مجعد بالسيراميك.', 180, 60, false, 1),
  ('womens-salon', 'صبغة وهايلايت', 'صبغة بلمسات أوروبية بمواد خالية من الأمونيا مع علاج مرطب.', 420, 150, false, 2),
  ('womens-salon', 'علاج البروتين والكيراتين', 'علاج بالبروتين البرازيلي لتجديد الشعر وإصلاح الأطراف.', 700, 180, false, 3),
  ('womens-salon', 'باقة العروس للشعر', 'جلسات عناية مسبقة، ثم تسريحة العروس بالتنسيق مع الطلائع والأكسسوار.', 1100, 240, true, 4),
  ('mens-hammam', 'الحمام المغربي الملكي', 'تقشير بالكيس المغربي، غسول بالصابون البلدي، ومساج عطري بالسدر.', 300, 90, false, 1),
  ('mens-hammam', 'جلسة البخار والتدليك', 'جلسة بخار منعشة تتبعها مساج سويدي متخصص لإرخاء العضلات.', 250, 75, false, 2),
  ('mens-hammam', 'باقة ما قبل الزفاف للعريس', 'حمام مغربي، عناية بالوجه، مساج كامل، وتجهيز نهائي ليلة الزفاف.', 700, 180, true, 3),
  ('womens-hammam', 'الحمام المغربي الخاص', 'قسم خاص بالسيدات مع تقشير وغسول ومساج بزيوت الورد الفاخرة.', 320, 90, false, 1),
  ('womens-hammam', 'جلسة تقشير بالعسل والحليب', 'مقشرات طبيعية فاخرة لترطيب عميق وإشراقة فورية.', 380, 75, false, 2),
  ('womens-hammam', 'باقة تجهيز العروس للحمام', 'جلسة حمام كاملة مع ماسكات الجسم ومساج ملكي ما قبل الليلة الكبرى.', 850, 180, true, 3),
  ('makeup-bridal', 'مكياج العروس الفاخر', 'مكياج زفاف بلمسات خبيرة مكياج دولية مع تجربة أولى مجانية.', 1200, 180, false, 1),
  ('makeup-bridal', 'مكياج سواريه مسائي', 'مكياج مسائي راقٍ يناسب المناسبات واللمشيات.', 400, 90, false, 2),
  ('makeup-bridal', 'مكياج الخطوبة', 'مكياج ناعم وجذاب يجمع بين الطبيعية واللمسة الفخمة لجلسة الخطوبة.', 600, 120, false, 3),
  ('makeup-bridal', 'باقة تجهيز العروس المتكاملة', 'مكياج، تسريحة، جلسة حمام، وعناية كاملة ليلة العمر.', 2200, 300, true, 4),
  ('photography-events', 'جلسة تصوير احترافية', 'جلسة تصوير داخل الاستوديو أو في الأماكن المميزة مع معالجة احترافية للصور.', 900, 120, false, 1),
  ('photography-events', 'فيديو دعائي للمشروع', 'تصوير وتحرير فيديو إعلاني سينمائي لشركتك أو منتجك.', 2500, 480, false, 2),
  ('photography-events', 'جلسة تصوير الخطوبة', 'توثيق لحظة الخطوبة بأسلوب عصري وأجواء راقية مع ألبوم مطبوع.', 1800, 240, false, 3),
  ('photography-events', 'تغطية الزفاف المتكاملة', 'فريق مصورين وفديو لتغطية كل لحظة من زفافكم مع فيلم سينمائي قصير.', 5500, 600, true, 4),
  ('wedding-cars', 'سيارة مزينة للعروس', 'سيارة فاخرة بتنسيق زهور وديكور كامل لليوم الكبير مع سائق خاص.', 1500, 300, false, 1),
  ('wedding-cars', 'سيارة سيدان فاخرة مع سائق', 'تنقلات مريحة وراقية خلال يوم الزفاف بسائق متمرس.', 900, 240, false, 2),
  ('wedding-cars', 'باقة العريس المتكاملة', 'سيارة مزينة، تجهيز العريس، وتنقلات يوم كامل من البيت للقاعة.', 3000, 480, true, 3),
  ('wedding-cars', 'باقة موكب العائلة', 'أسطول من 3 سيارات مزينة لتجهيز موكب العائلة بالكامل.', 6000, 600, true, 4),
  ('accessories', 'باقة ورد العروس', 'تنسيق باقة ورد طبيعية فاخرة بألوان تناسب فساتين الزفاف.', 350, NULL, false, 1),
  ('accessories', 'تيجان وإكسسوارات الشعر', 'تشكيلة تيجان مرصعة بألماس الزركون وربطات شعر راقية.', 250, NULL, false, 2),
  ('accessories', 'بابيون وربطات العريس', 'بابيون حرير فاخر مع ربطات عنب وعقود أكمام بألوان مناسبة للعريس.', 180, NULL, false, 3),
  ('accessories', 'طقم العريس الكامل', 'بابيون، ربطة عنق، عقد أكمام، وشارة صدرية في علبة هدية فخمة.', 480, NULL, true, 4)
) AS v(cat_slug, name_ar, description_ar, price_from, duration_minutes, is_package, sort_order)
  ON v.cat_slug = c.slug
WHERE NOT EXISTS (
  SELECT 1 FROM services s
  JOIN categories c2 ON s.category_id = c2.id
  WHERE c2.slug = v.cat_slug AND s.name_ar = v.name_ar
);
