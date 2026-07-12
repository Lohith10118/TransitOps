-- Seed script for TransitOps database
-- Default password for all seeded users is "password123"
-- Hashed using bcryptjs with 10 rounds: $2a$10$r.7gU6V2T9W7O0BwK94GZ.Q58vC3qN5fQ/Qd/fJ0.g3yY3V3e3sXe

-- 1. Insert Roles
INSERT INTO roles (id, name) VALUES
(1, 'fleet_manager'),
(2, 'driver'),
(3, 'safety_officer'),
(4, 'financial_analyst')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- 2. Insert Users
INSERT INTO users (id, username, email, password_hash, role_id) VALUES
<<<<<<< HEAD
('b1111111-1111-1111-1111-111111111111', 'manager_bob', 'bob@transitops.com', '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 1),
('b2222222-2222-2222-2222-222222222222', 'driver_dan', 'dan@transitops.com', '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 2),
('b3333333-3333-3333-3333-333333333333', 'safety_sarah', 'sarah@transitops.com', '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 3),
('b4444444-4444-4444-4444-444444444444', 'analyst_anna', 'anna@transitops.com', '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 4),
('b5555555-5555-5555-5555-555555555555', 'driver_dave', 'dave@transitops.com', '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 2)
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Vehicles (Varying capacities, odometers, acquisition costs and statuses)
INSERT INTO vehicles (id, registration_number, model, capacity_kg, odometer_km, acquisition_cost, status) VALUES
('a1111111-1111-1111-1111-111111111111', 'NY-789-ABC', 'Volvo FH16 Heavy Duty', 25000.00, 152300.50, 145000.00, 'Available'),
('a2222222-2222-2222-2222-222222222222', 'CA-456-XYZ', 'Scania V8 Streamline', 20000.00, 89100.20, 120000.00, 'Available'),
('a3333333-3333-3333-3333-333333333333', 'TX-123-LMN', 'Isuzu NPR Medium Duty', 8000.00, 45600.00, 65000.00, 'Available'),
('a4444444-4444-4444-4444-444444444444', 'FL-321-OPQ', 'Mercedes-Benz Actros', 18000.00, 210400.10, 135000.00, 'In Shop'),
('a5555555-5555-5555-5555-555555555555', 'NV-999-OLD', 'Ford Transit Cargo Van', 3500.00, 310500.00, 40000.00, 'Retired')
=======
('b1111111-1111-1111-1111-111111111111', 'manager_bob', 'fleet@transitops.io', '$2a$10$k1LZWzkDg0fOnM.S03cybe6ufiy1okgYo3lgMPHT4dR.DTLp5gQWW', 1),
('b2222222-2222-2222-2222-222222222222', 'driver_dan', 'driver@transitops.io', '$2a$10$k1LZWzkDg0fOnM.S03cybe6ufiy1okgYo3lgMPHT4dR.DTLp5gQWW', 2),
('b3333333-3333-3333-3333-333333333333', 'safety_sarah', 'safety@transitops.io', '$2a$10$k1LZWzkDg0fOnM.S03cybe6ufiy1okgYo3lgMPHT4dR.DTLp5gQWW', 3),
('b4444444-4444-4444-4444-444444444444', 'analyst_anna', 'finance@transitops.io', '$2a$10$k1LZWzkDg0fOnM.S03cybe6ufiy1okgYo3lgMPHT4dR.DTLp5gQWW', 4),
('b5555555-5555-5555-5555-555555555555', 'driver_dave', 'dave@transitops.io', '$2a$10$k1LZWzkDg0fOnM.S03cybe6ufiy1okgYo3lgMPHT4dR.DTLp5gQWW', 2)
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, password_hash = EXCLUDED.password_hash;

-- 3. Insert Vehicles (Varying capacities, odometers, acquisition costs and statuses)
INSERT INTO vehicles (id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status) VALUES
('a1111111-1111-1111-1111-111111111111', 'NY-789-ABC', 'Volvo FH16 Heavy Duty', 'Truck', 'Diesel', 25000.00, 152300.50, 145000.00, 'Hyderabad', 'Available'),
('a2222222-2222-2222-2222-222222222222', 'CA-456-XYZ', 'Scania V8 Streamline', 'Truck', 'Diesel', 20000.00, 89100.20, 120000.00, 'Hyderabad', 'Available'),
('a3333333-3333-3333-3333-333333333333', 'TX-123-LMN', 'Isuzu NPR Medium Duty', 'Truck', 'Diesel', 8000.00, 45600.00, 65000.00, 'Secunderabad', 'Available'),
('a4444444-4444-4444-4444-444444444444', 'FL-321-OPQ', 'Mercedes-Benz Actros', 'Truck', 'Diesel', 18000.00, 210400.10, 135000.00, 'Hyderabad', 'In Shop'),
('a5555555-5555-5555-5555-555555555555', 'NV-999-OLD', 'Ford Transit Cargo Van', 'Van', 'Petrol', 3500.00, 310500.00, 40000.00, 'Warangal', 'Retired')
>>>>>>> refs/remotes/origin/main
ON CONFLICT (id) DO NOTHING;

-- 4. Insert Drivers (Associated with Users and having licensing info)
INSERT INTO drivers (id, user_id, full_name, license_number, license_category, license_expiry, contact, safety_score, status) VALUES
('d1111111-1111-1111-1111-111111111111', 'b2222222-2222-2222-2222-222222222222', 'Dan Driver', 'DL-CA-987654', 'HMV', '2028-12-31', '+91 9876543210', 98.50, 'Available'),
('d2222222-2222-2222-2222-222222222222', 'b5555555-5555-5555-5555-555555555555', 'Dave Driver', 'DL-TX-123456', 'LMV', '2027-05-15', '+91 9988776655', 92.00, 'Available'),
('d3333333-3333-3333-3333-333333333333', NULL, 'Suspended Sam', 'DL-FL-444444', 'HMV', '2029-08-20', '+91 8877665544', 45.00, 'Suspended'),
('d4444444-4444-4444-4444-444444444444', NULL, 'Expired Eddie', 'DL-NY-555555', 'LMV', '2025-01-01', '+91 7766554433', 88.00, 'Available') -- Note: expired license
ON CONFLICT (id) DO NOTHING;

-- 5. Insert Trips
-- We seed: 
-- - 1 Completed trip
-- - 1 Draft trip
INSERT INTO trips (id, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status, start_odometer, end_odometer, created_by, dispatched_at, completed_at) VALUES
<<<<<<< HEAD
('c1111111-1111-1111-1111-111111111111', 'Los Angeles Port', 'Las Vegas Hub', 'a1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 12500.00, 430.00, 'Completed', 151870.50, 152300.50, 'b1111111-1111-1111-1111-111111111111', '2026-07-01 08:00:00', '2026-07-01 16:30:00'),
('c2222222-2222-2222-2222-222222222222', 'San Francisco Warehouse', 'Seattle Depot', 'a2222222-2222-2222-2222-222222222222', 'd2222222-2222-2222-2222-222222222222', 15000.00, 1300.00, 'Draft', NULL, NULL, 'b1111111-1111-1111-1111-111111111111', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- 6. Insert Maintenance Logs (Active log for Florida vehicle)
INSERT INTO maintenance_logs (id, vehicle_id, description, status, cost, started_at, completed_at) VALUES
('71111111-1111-1111-1111-111111111111', 'a4444444-4444-4444-4444-444444444444', 'Regular Engine Service & Oil Change', 'Active', 0.00, '2026-07-10 09:00:00', NULL),
('72222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'Brake Pad Replacement', 'Closed', 650.00, '2026-06-15 08:00:00', '2026-06-15 17:00:00')
=======
('c1111111-1111-1111-1111-111111111111', 'Maharashtra', 'Delhi', 'a1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 12500.00, 430.00, 'Completed', 151870.50, 152300.50, 'b1111111-1111-1111-1111-111111111111', '2026-07-01 08:00:00', '2026-07-01 16:30:00'),
('c2222222-2222-2222-2222-222222222222', 'Telangana', 'Karnataka', 'a2222222-2222-2222-2222-222222222222', 'd2222222-2222-2222-2222-222222222222', 15000.00, 1300.00, 'Draft', NULL, NULL, 'b1111111-1111-1111-1111-111111111111', NULL, NULL)
ON CONFLICT (id) DO UPDATE SET source = EXCLUDED.source, destination = EXCLUDED.destination;

-- 6. Insert Maintenance Logs (Active log for Florida vehicle)
INSERT INTO maintenance_logs (id, vehicle_id, type, notes, status, cost, started_at, completed_at) VALUES
('11111111-1111-1111-1111-111111111111', 'a4444444-4444-4444-4444-444444444444', 'Engine Service', 'Regular Engine Service & Oil Change', 'Open', 0.00, '2026-07-10 09:00:00', NULL),
('22222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'Brakes', 'Brake Pad Replacement', 'Closed', 650.00, '2026-06-15 08:00:00', '2026-06-15 17:00:00')
>>>>>>> refs/remotes/origin/main
ON CONFLICT (id) DO NOTHING;

-- 7. Insert Fuel Logs
INSERT INTO fuel_logs (id, vehicle_id, driver_id, trip_id, fuel_quantity_liters, cost, fuel_date, odometer_reading) VALUES
('f1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 120.00, 180.00, '2026-07-01', 152000.00),
('f2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 110.00, 175.50, '2026-07-01', 152300.50)
ON CONFLICT (id) DO NOTHING;

-- 8. Insert Expenses
INSERT INTO expenses (id, vehicle_id, trip_id, maintenance_log_id, type, amount, description, expense_date) VALUES
('e1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', NULL, 'Toll', 45.00, 'I-15 Toll Passage', '2026-07-01'),
<<<<<<< HEAD
('e2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', NULL, '72222222-2222-2222-2222-222222222222', 'Maintenance', 650.00, 'Brake Pad Replacement Cost', '2026-06-15')
=======
('e2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', NULL, '22222222-2222-2222-2222-222222222222', 'Maintenance', 650.00, 'Brake Pad Replacement Cost', '2026-06-15')
>>>>>>> refs/remotes/origin/main
ON CONFLICT (id) DO NOTHING;
