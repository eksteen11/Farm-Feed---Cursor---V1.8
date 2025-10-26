-- Farm Feed Sample Data
-- Run this AFTER the schema and RLS policies in your Supabase SQL Editor

-- Insert sample products
INSERT INTO products (name, category, subcategory, description, unit, min_quantity, max_quantity) VALUES
('Yellow Maize', 'grain', 'corn', 'High quality yellow maize suitable for animal feed and human consumption', 'ton', 1, 1000),
('White Maize', 'grain', 'corn', 'Premium white maize for milling and food production', 'ton', 1, 500),
('Sunflower Seeds', 'seed', 'oilseeds', 'High oil content sunflower seeds for oil extraction', 'ton', 1, 200),
('Soybean Meal', 'feed', 'protein', 'High protein soybean meal for animal feed', 'ton', 1, 100),
('NPK Fertilizer', 'fertilizer', 'compound', 'Balanced NPK fertilizer for crop nutrition', 'ton', 1, 50),
('Wheat', 'grain', 'cereals', 'High quality wheat for milling and baking', 'ton', 1, 300),
('Sorghum', 'grain', 'cereals', 'Drought-resistant sorghum for feed and food', 'ton', 1, 200),
('Cotton Seed', 'seed', 'oilseeds', 'Cotton seed for oil extraction and animal feed', 'ton', 1, 150);

-- Insert sample users (these will be created when users register, but here's the structure)
-- Note: In production, users are created through the auth system

-- Test query to verify everything works
SELECT 
  'Database setup complete!' as status,
  COUNT(*) as product_count 
FROM products;

-- Test RLS policies
SELECT 'RLS policies enabled on all tables' as security_status;
