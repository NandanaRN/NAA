-- Create blogs table
CREATE TABLE IF NOT EXISTS blogs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    date TEXT NOT NULL,
    images TEXT[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Insert initial blog data
INSERT INTO blogs (title, excerpt, date, images) VALUES
(
    'The Grace of Mohiniyattam',
    'Discover the enchanting dance form of Kerala.',
    'March 15, 2024',
    ARRAY[
        'https://images.unsplash.com/photo-1583224964050-a69e43b4c881?w=600&q=80',
        'https://images.unsplash.com/photo-1599899211665-e7c33c0e1d70?w=600&q=80',
        'https://images.unsplash.com/photo-1580477667995-2b94f01c9516?w=600&q=80'
    ]
),
(
    'Kathak: Stories in Motion',
    'Explore the rhythmic beauty of North Indian classical dance.',
    'March 10, 2024',
    ARRAY[
        'https://images.unsplash.com/photo-1599899211665-e7c33c0e1d70?w=600&q=80',
        'https://images.unsplash.com/photo-1583224964050-a69e43b4c881?w=600&q=80',
        'https://images.unsplash.com/photo-1596524430615-b46475ddff6e?w=600&q=80'
    ]
),
(
    'Western Dance Techniques',
    'Learn about contemporary and jazz dance forms.',
    'March 5, 2024',
    ARRAY[
        'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&q=80',
        'https://images.unsplash.com/photo-1547153760-18fc9498041f?w=600&q=80',
        'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=600&q=80'
    ]
),
(
    'The Art of Classical Music',
    'Understanding the relationship between music and dance.',
    'February 28, 2024',
    ARRAY[
        'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=600&q=80',
        'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=600&q=80',
        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&q=80'
    ]
);

-- Insert initial review data
INSERT INTO reviews (name, role, rating, text) VALUES
(
    'Priya Sharma',
    'Student',
    5,
    'Learning Kathak at Natyakshetra has been transformative. The teachers are patient, knowledgeable, and truly passionate about dance. I''ve grown so much as a performer!'
),
(
    'Rajesh Kumar',
    'Parent',
    5,
    'My daughter has been learning Mohiniyattam here for three years. The structured curriculum and individual attention have helped her excel. Highly recommended!'
),
(
    'Ananya Menon',
    'Student',
    5,
    'The fusion of traditional and contemporary styles makes learning here unique. The academy provides excellent performance opportunities and the atmosphere is very encouraging.'
),
(
    'Deepa Iyer',
    'Parent',
    5,
    'Exceptional training and a warm, supportive environment. The teachers genuinely care about each student''s progress. Our son''s confidence has soared since joining!'
);

-- Enable Row Level Security
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public read access for blogs
CREATE POLICY "Public can view blogs" ON blogs
    FOR SELECT USING (true);

-- Public read access for reviews
CREATE POLICY "Public can view reviews" ON reviews
    FOR SELECT USING (true);

-- Admin access for blogs (authenticated users with admin claim)
CREATE POLICY "Authenticated users can insert blogs" ON blogs
    FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'authenticated');

CREATE POLICY "Authenticated users can update blogs" ON blogs
    FOR UPDATE USING (auth.jwt() ->> 'role' = 'authenticated');

CREATE POLICY "Authenticated users can delete blogs" ON blogs
    FOR DELETE USING (auth.jwt() ->> 'role' = 'authenticated');

-- Admin access for reviews
CREATE POLICY "Authenticated users can insert reviews" ON reviews
    FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'authenticated');

CREATE POLICY "Authenticated users can update reviews" ON reviews
    FOR UPDATE USING (auth.jwt() ->> 'role' = 'authenticated');

CREATE POLICY "Authenticated users can delete reviews" ON reviews
    FOR DELETE USING (auth.jwt() ->> 'role' = 'authenticated');
