-- AgroTech Database Schema
-- Run this script to set up the MySQL database

CREATE DATABASE IF NOT EXISTS agrotech;
USE agrotech;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('farmer', 'buyer', 'expert', 'admin') NOT NULL,
  language ENUM('en', 'af', 'oshi', 'herero') DEFAULT 'en',
  profile_image VARCHAR(500),
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_phone (phone),
  INDEX idx_role (role)
);

-- Insert default admin user (password: Freedom@2025)
-- Password hash generated with bcrypt (12 rounds)
INSERT INTO users (email, phone, password_hash, name, role, language, is_verified, is_active, created_at, updated_at)
VALUES (
  'popyamobile@gmail.com',
  '+264810000000',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X.VQ6l5SByKZDm.8e',
  'Admin User',
  'admin',
  'en',
  TRUE,
  TRUE,
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE email = email;

-- Farmer profiles
CREATE TABLE IF NOT EXISTS farmer_profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNIQUE NOT NULL,
  farm_name VARCHAR(200) NOT NULL,
  region VARCHAR(100) NOT NULL,
  constituency VARCHAR(100),
  farm_size_hectares DECIMAL(10,2),
  farming_type ENUM('crops', 'livestock', 'mixed') DEFAULT 'mixed',
  years_experience INT DEFAULT 0,
  bio TEXT,
  coordinates_lat DECIMAL(10,8),
  coordinates_lng DECIMAL(11,8),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_region (region)
);

-- Buyer profiles
CREATE TABLE IF NOT EXISTS buyer_profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNIQUE NOT NULL,
  business_name VARCHAR(200),
  buyer_type ENUM('individual', 'business', 'cooperative', 'government') DEFAULT 'individual',
  region VARCHAR(100) NOT NULL,
  preferred_crops JSON,
  preferred_livestock JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Expert profiles
CREATE TABLE IF NOT EXISTS expert_profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNIQUE NOT NULL,
  specialization JSON NOT NULL,
  qualifications TEXT NOT NULL,
  years_experience INT DEFAULT 0,
  organization VARCHAR(200),
  hourly_rate DECIMAL(10,2),
  bio TEXT NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Crops catalog
CREATE TABLE IF NOT EXISTS crops (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  name_local VARCHAR(100),
  category ENUM('grain', 'vegetable', 'fruit', 'legume', 'root') NOT NULL,
  growing_season_start TINYINT NOT NULL,
  growing_season_end TINYINT NOT NULL,
  days_to_harvest INT NOT NULL,
  water_needs ENUM('low', 'medium', 'high') NOT NULL,
  soil_type JSON,
  suitable_regions JSON,
  image_url VARCHAR(500),
  description TEXT,
  INDEX idx_category (category)
);

-- Crop plantings
CREATE TABLE IF NOT EXISTS crop_plantings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  crop_id INT NOT NULL,
  field_name VARCHAR(100) NOT NULL,
  area_hectares DECIMAL(10,2) NOT NULL,
  planting_date DATE NOT NULL,
  expected_harvest_date DATE NOT NULL,
  current_stage ENUM('land_preparation', 'planting', 'germination', 'vegetative', 'flowering', 'harvest') DEFAULT 'land_preparation',
  status ENUM('active', 'harvested', 'failed', 'cancelled') DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (crop_id) REFERENCES crops(id),
  INDEX idx_farmer (farmer_id),
  INDEX idx_status (status)
);

-- Crop stage logs
CREATE TABLE IF NOT EXISTS crop_stage_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  planting_id INT NOT NULL,
  stage ENUM('land_preparation', 'planting', 'germination', 'vegetative', 'flowering', 'harvest') NOT NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  notes TEXT,
  images JSON,
  weather_conditions VARCHAR(200),
  FOREIGN KEY (planting_id) REFERENCES crop_plantings(id) ON DELETE CASCADE,
  INDEX idx_planting (planting_id)
);

-- Livestock breeds
CREATE TABLE IF NOT EXISTS livestock_breeds (
  id INT PRIMARY KEY AUTO_INCREMENT,
  type ENUM('cattle', 'goat', 'sheep', 'pig', 'poultry') NOT NULL,
  name VARCHAR(100) NOT NULL,
  origin VARCHAR(100),
  description TEXT,
  characteristics JSON,
  suitable_regions JSON,
  image_url VARCHAR(500),
  INDEX idx_type (type)
);

-- Animals
CREATE TABLE IF NOT EXISTS animals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  breed_id INT NOT NULL,
  type ENUM('cattle', 'goat', 'sheep', 'pig', 'poultry') NOT NULL,
  tag_number VARCHAR(50) NOT NULL,
  name VARCHAR(100),
  gender ENUM('male', 'female') NOT NULL,
  birth_date DATE,
  acquisition_date DATE NOT NULL,
  acquisition_type ENUM('born', 'purchased', 'gifted') DEFAULT 'purchased',
  weight_kg DECIMAL(8,2),
  status ENUM('active', 'sold', 'deceased', 'transferred') DEFAULT 'active',
  mother_id INT,
  father_id INT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (breed_id) REFERENCES livestock_breeds(id),
  FOREIGN KEY (mother_id) REFERENCES animals(id) ON DELETE SET NULL,
  FOREIGN KEY (father_id) REFERENCES animals(id) ON DELETE SET NULL,
  INDEX idx_farmer (farmer_id),
  INDEX idx_type (type),
  INDEX idx_status (status),
  UNIQUE KEY unique_tag (farmer_id, tag_number)
);

-- Health records
CREATE TABLE IF NOT EXISTS health_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  animal_id INT NOT NULL,
  record_type ENUM('vaccination', 'treatment', 'checkup', 'injury', 'illness') NOT NULL,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  medication VARCHAR(200),
  dosage VARCHAR(100),
  administered_by VARCHAR(100),
  next_due_date DATE,
  cost DECIMAL(10,2),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE,
  INDEX idx_animal (animal_id),
  INDEX idx_next_due (next_due_date)
);

-- Pregnancy records
CREATE TABLE IF NOT EXISTS pregnancy_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  animal_id INT NOT NULL,
  breeding_date DATE NOT NULL,
  expected_due_date DATE NOT NULL,
  actual_birth_date DATE,
  offspring_count TINYINT,
  status ENUM('pregnant', 'delivered', 'miscarried', 'false_alarm') DEFAULT 'pregnant',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE,
  INDEX idx_animal (animal_id)
);

-- Market listings
CREATE TABLE IF NOT EXISTS market_listings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  listing_type ENUM('crop', 'livestock', 'produce') NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  crop_id INT,
  planting_id INT,
  animal_id INT,
  quantity DECIMAL(10,2) NOT NULL,
  unit VARCHAR(50) NOT NULL,
  price_per_unit DECIMAL(12,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'NAD',
  available_date DATE NOT NULL,
  location_region VARCHAR(100) NOT NULL,
  images JSON,
  status ENUM('draft', 'active', 'sold', 'expired', 'cancelled') DEFAULT 'draft',
  views_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE SET NULL,
  FOREIGN KEY (planting_id) REFERENCES crop_plantings(id) ON DELETE SET NULL,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE SET NULL,
  INDEX idx_farmer (farmer_id),
  INDEX idx_status (status),
  INDEX idx_type (listing_type),
  INDEX idx_region (location_region)
);

-- Pre-orders
CREATE TABLE IF NOT EXISTS pre_orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  listing_id INT NOT NULL,
  buyer_id INT NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  status ENUM('pending', 'accepted', 'rejected', 'completed', 'cancelled') DEFAULT 'pending',
  message TEXT,
  farmer_response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (listing_id) REFERENCES market_listings(id) ON DELETE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES buyer_profiles(id) ON DELETE CASCADE,
  INDEX idx_listing (listing_id),
  INDEX idx_buyer (buyer_id),
  INDEX idx_status (status)
);

-- Consultations
CREATE TABLE IF NOT EXISTS consultations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  expert_id INT NOT NULL,
  topic VARCHAR(200) NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMP NULL,
  duration_minutes INT,
  status ENUM('requested', 'scheduled', 'completed', 'cancelled') DEFAULT 'requested',
  rating TINYINT,
  feedback TEXT,
  cost DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (expert_id) REFERENCES expert_profiles(id) ON DELETE CASCADE,
  INDEX idx_farmer (farmer_id),
  INDEX idx_expert (expert_id)
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('task', 'weather', 'market', 'health', 'system') NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  action_url VARCHAR(500),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_read (is_read)
);

-- Insert default crops for Namibia
INSERT INTO crops (name, name_local, category, growing_season_start, growing_season_end, days_to_harvest, water_needs, soil_type, suitable_regions, description) VALUES
('Maize', 'Omahangu', 'grain', 11, 3, 120, 'medium', '["loamy", "sandy loam"]', '["Omusati", "Oshana", "Ohangwena", "Kavango East", "Kavango West", "Zambezi"]', 'Staple grain crop, drought-tolerant varieties available'),
('Pearl Millet', 'Omahangu', 'grain', 11, 2, 90, 'low', '["sandy", "sandy loam"]', '["Omusati", "Oshana", "Ohangwena", "Oshikoto"]', 'Traditional Namibian staple, very drought resistant'),
('Sorghum', 'Omalodu', 'grain', 11, 3, 100, 'low', '["sandy", "clay", "loamy"]', '["Kavango East", "Kavango West", "Zambezi", "Otjozondjupa"]', 'Heat and drought tolerant grain'),
('Groundnuts', 'Eengongo', 'legume', 11, 2, 120, 'medium', '["sandy", "sandy loam"]', '["Kavango East", "Kavango West", "Zambezi", "Ohangwena"]', 'Nitrogen-fixing legume, good rotation crop'),
('Cowpeas', 'Omakunde', 'legume', 11, 2, 75, 'low', '["sandy", "loamy"]', '["Omusati", "Oshana", "Ohangwena", "Kavango East"]', 'Drought resistant, high protein content'),
('Watermelon', 'Eeshama', 'fruit', 10, 1, 80, 'medium', '["sandy", "sandy loam"]', '["Hardap", "Karas", "Erongo", "Kunene"]', 'Popular in arid regions, good market value'),
('Tomatoes', NULL, 'vegetable', 4, 9, 70, 'high', '["loamy", "sandy loam"]', '["Khomas", "Erongo", "Hardap", "Otjozondjupa"]', 'Year-round in irrigated areas'),
('Onions', NULL, 'vegetable', 4, 8, 110, 'medium', '["loamy", "clay loam"]', '["Khomas", "Hardap", "Karas"]', 'Good storage crop, consistent demand'),
('Cabbage', NULL, 'vegetable', 4, 9, 90, 'high', '["loamy", "clay loam"]', '["Khomas", "Erongo", "Otjozondjupa"]', 'Cool season crop, high nutritional value'),
('Spinach', 'Omboga', 'vegetable', 3, 10, 45, 'high', '["loamy", "sandy loam"]', '["Khomas", "Erongo", "Omusati", "Oshana"]', 'Quick growing leafy green'),
('Sweet Potato', 'Omapombu', 'root', 10, 2, 120, 'medium', '["sandy", "sandy loam"]', '["Kavango East", "Kavango West", "Zambezi", "Ohangwena"]', 'Nutritious root crop, drought tolerant'),
('Cassava', NULL, 'root', 10, 12, 270, 'low', '["sandy", "loamy"]', '["Kavango East", "Kavango West", "Zambezi"]', 'Very drought resistant, long harvest window');

-- Insert default livestock breeds for Namibia
INSERT INTO livestock_breeds (type, name, origin, description, characteristics, suitable_regions) VALUES
-- Cattle
('cattle', 'Brahman', 'India/USA', 'Heat tolerant beef breed', '["heat tolerant", "tick resistant", "good maternal instincts"]', '["Otjozondjupa", "Omaheke", "Kunene", "Erongo"]'),
('cattle', 'Bonsmara', 'South Africa', 'Composite beef breed adapted to Africa', '["heat tolerant", "good fertility", "excellent meat quality"]', '["Otjozondjupa", "Omaheke", "Khomas", "Hardap"]'),
('cattle', 'Nguni', 'Southern Africa', 'Indigenous African breed', '["very hardy", "disease resistant", "low maintenance"]', '["Kunene", "Omusati", "Ohangwena", "Kavango East"]'),
('cattle', 'Simmentaler', 'Switzerland', 'Dual purpose breed', '["good milk production", "fast growth", "docile"]', '["Khomas", "Erongo", "Hardap"]'),
('cattle', 'Sanga', 'Africa', 'Traditional Namibian cattle', '["drought resistant", "indigenous", "cultural significance"]', '["Kunene", "Omusati", "Ohangwena", "Kavango East", "Kavango West"]'),
-- Goats
('goat', 'Boer Goat', 'South Africa', 'Premier meat goat breed', '["fast growth", "good carcass", "adaptable"]', '["Erongo", "Hardap", "Karas", "Kunene"]'),
('goat', 'Kalahari Red', 'South Africa', 'Hardy meat goat', '["drought resistant", "good mothering", "red pigmentation"]', '["Hardap", "Karas", "Omaheke", "Otjozondjupa"]'),
('goat', 'Damara Goat', 'Namibia', 'Indigenous Namibian breed', '["very hardy", "drought tolerant", "excellent foragers"]', '["Kunene", "Erongo", "Hardap", "Karas"]'),
('goat', 'Saanen', 'Switzerland', 'Dairy goat breed', '["high milk yield", "docile", "white coat"]', '["Khomas", "Erongo", "Otjozondjupa"]'),
-- Sheep
('sheep', 'Damara Sheep', 'Namibia', 'Fat-tailed indigenous breed', '["very hardy", "drought resistant", "fat tail"]', '["Kunene", "Erongo", "Hardap", "Karas"]'),
('sheep', 'Dorper', 'South Africa', 'Meat sheep breed', '["fast growth", "no shearing needed", "adaptable"]', '["Hardap", "Karas", "Omaheke", "Otjozondjupa"]'),
('sheep', 'Karakul', 'Namibia', 'Pelt sheep breed', '["drought tolerant", "valuable pelts", "hardy"]', '["Hardap", "Karas", "Erongo"]'),
('sheep', 'Van Rooy', 'South Africa', 'Fat-tailed meat breed', '["heat tolerant", "good fertility", "white wool"]', '["Hardap", "Karas", "Khomas"]'),
-- Pigs
('pig', 'Large White', 'England', 'Popular commercial breed', '["fast growth", "lean meat", "good litter size"]', '["Khomas", "Otjozondjupa", "Kavango East"]'),
('pig', 'Landrace', 'Denmark', 'Bacon type pig', '["long body", "good mothering", "lean"]', '["Khomas", "Erongo", "Otjozondjupa"]'),
('pig', 'Kolbroek', 'South Africa', 'Indigenous hardy breed', '["hardy", "disease resistant", "fat type"]', '["Kavango East", "Kavango West", "Zambezi"]'),
-- Poultry
('poultry', 'Boschveld', 'South Africa', 'Indigenous chicken', '["hardy", "disease resistant", "free range suitable"]', '["Omusati", "Oshana", "Ohangwena", "Kavango East"]'),
('poultry', 'Rhode Island Red', 'USA', 'Dual purpose chicken', '["good layers", "meat production", "hardy"]', '["Khomas", "Erongo", "Otjozondjupa"]'),
('poultry', 'Potchefstroom Koekoek', 'South Africa', 'Dual purpose indigenous', '["excellent layers", "hardy", "good foragers"]', '["Omusati", "Oshana", "Kavango East", "Kavango West"]');
