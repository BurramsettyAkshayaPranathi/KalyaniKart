
-- Optional standalone SQL seed for Kalyani Kart
-- PostgreSQL version
-- Spring Boot DataSeeder also handles initial data.

INSERT INTO categories (name, slug, channel, description, active) VALUES
('Rice & Grains', 'retail-rice-grains', 'RETAIL', 'Premium everyday rice, basmati, millets, and wheat', TRUE),
('Dals & Pulses', 'retail-dals-pulses', 'RETAIL', 'Farm-fresh toor dal, moong dal, chana dal, and rajma', TRUE),
('Cooking Oils & Ghee', 'retail-oils-ghee', 'RETAIL', 'Cold-pressed groundnut, sunflower, mustard oil, and pure ghee', TRUE),
('Spices & Masalas', 'retail-spices-masalas', 'RETAIL', 'Whole spices, turmeric, chilli powder, and blended masalas', TRUE),
('Snacks & Biscuits', 'retail-snacks-biscuits', 'RETAIL', 'Tea-time biscuits, namkeen, rusks, and crispy snacks', TRUE),
('Beverages', 'retail-beverages', 'RETAIL', 'Filter coffee, Assam tea, health drinks, and juices', TRUE),
('Personal Care', 'retail-personal-care', 'RETAIL', 'Herbal soaps, shampoos, toothpaste, and daily hygiene', TRUE),
('Household Products', 'retail-household', 'RETAIL', 'Detergents, dishwash liquids, floor cleaners, and essentials', TRUE),
('Bulk Rice & Atta Bags', 'wholesale-rice-bags', 'WHOLESALE', '25 kg and 50 kg commercial bags for kirana stores and hotels', TRUE),
('Bulk Dals & Pulses', 'wholesale-dals-bags', 'WHOLESALE', '30 kg sacks of graded pulses and legumes', TRUE),
('Bulk Oils & Tins', 'wholesale-oils-tins', 'WHOLESALE', '15 L tins and 12-pack cartons of cooking oil', TRUE),
('Bulk Spices & Condiments', 'wholesale-spices-cases', 'WHOLESALE', 'Master cartons of retail spice pouches and bulk masala packs', TRUE),
('FMCG Snacks & Biscuits Cases', 'wholesale-snacks-cases', 'WHOLESALE', 'Display cases and master cartons for retail shelves', TRUE),
('Wholesale Beverages', 'wholesale-beverages-cases', 'WHOLESALE', 'Bulk tea, coffee, and soft drink cases', TRUE),
('Wholesale Personal & Home Care', 'wholesale-home-care-cases', 'WHOLESALE', 'Bulk cartons of soaps, detergents, and cleaning supplies', TRUE)
ON CONFLICT (slug) DO NOTHING;
