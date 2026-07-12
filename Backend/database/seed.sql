-- ============================================================
-- TransitOps Seed Data — Indian Fleet Operations Context
-- Default password for ALL users: "password123"
-- Hash: $2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO
-- ============================================================

-- 1. Insert Roles
INSERT INTO roles (id, name) VALUES
  (1, 'fleet_manager'),
  (2, 'driver'),
  (3, 'safety_officer'),
  (4, 'financial_analyst')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- 2. Insert Users (all password = "password123")
INSERT INTO users (id, username, email, password_hash, role_id) VALUES
  ('b1111111-1111-1111-1111-111111111111', 'manager_bob',   'bob@transitops.com',   '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 1),
  ('b2222222-2222-2222-2222-222222222222', 'driver_dan',    'dan@transitops.com',   '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 2),
  ('b3333333-3333-3333-3333-333333333333', 'safety_sarah',  'sarah@transitops.com', '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 3),
  ('b4444444-4444-4444-4444-444444444444', 'analyst_anna',  'anna@transitops.com',  '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 4),
  ('b5555555-5555-5555-5555-555555555555', 'driver_dave',   'dave@transitops.com',  '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO', 2)
ON CONFLICT (id) DO UPDATE SET
  email         = EXCLUDED.email,
  password_hash = EXCLUDED.password_hash;

-- 3. Insert Vehicles — Indian registration plates and Indian city regions
INSERT INTO vehicles (id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'TS-09-AB-1234', 'Tata Prima 4928.S Heavy Truck',     'Truck', 'Diesel', 25000.00, 152300.50, 4500000.00, 'Hyderabad',    'Available'),
  ('a2222222-2222-2222-2222-222222222222', 'MH-12-CD-5678', 'Ashok Leyland Dost Plus',            'Truck', 'Diesel', 12000.00,  89100.20, 2800000.00, 'Pune',         'Available'),
  ('a3333333-3333-3333-3333-333333333333', 'KA-01-EF-9012', 'Mahindra Bolero Camper',             'Van',   'Diesel',  3500.00,  45600.00, 1200000.00, 'Bengaluru',    'Available'),
  ('a4444444-4444-4444-4444-444444444444', 'TS-11-GH-3456', 'Eicher Pro 6025 Medium Duty',        'Truck', 'Diesel', 18000.00, 210400.10, 3800000.00, 'Secunderabad', 'In Shop'),
  ('a5555555-5555-5555-5555-555555555555', 'AP-39-JK-7890', 'Force Traveller 26 Passenger Bus',   'Bus',   'Diesel',  8000.00, 310500.00, 2200000.00, 'Vijayawada',   'Available'),
  ('a6666666-6666-6666-6666-666666666666', 'RJ-14-LM-2345', 'Tata Ace Gold Mini Truck',           'Van',   'Petrol',  1500.00,  22400.00,  850000.00, 'Jaipur',       'Available'),
  ('a7777777-7777-7777-7777-777777777777', 'DL-01-NP-6789', 'Volvo FH 500 Heavy Duty Truck',      'Truck', 'Diesel', 28000.00, 490200.00, 8500000.00, 'Delhi',        'Retired')
ON CONFLICT (id) DO UPDATE SET
  registration_number = EXCLUDED.registration_number,
  model               = EXCLUDED.model,
  type                = EXCLUDED.type,
  fuel_type           = EXCLUDED.fuel_type,
  capacity_kg         = EXCLUDED.capacity_kg,
  odometer_km         = EXCLUDED.odometer_km,
  acquisition_cost    = EXCLUDED.acquisition_cost,
  region              = EXCLUDED.region,
  status              = EXCLUDED.status;

-- 4. Insert Drivers — Indian names, mobile numbers, Indian DL format
INSERT INTO drivers (id, user_id, full_name, license_number, license_category, license_expiry, contact, safety_score, status) VALUES
  ('d1111111-1111-1111-1111-111111111111', 'b2222222-2222-2222-2222-222222222222', 'Danesh Kumar',       'DL-TS-2019-0012345', 'HMV', '2028-12-31', '+91 98765 43210', 97.50, 'Available'),
  ('d2222222-2222-2222-2222-222222222222', 'b5555555-5555-5555-5555-555555555555', 'Devendra Rao',       'DL-AP-2020-0054321', 'HMV', '2027-05-15', '+91 99887 76655', 92.00, 'Available'),
  ('d3333333-3333-3333-3333-333333333333', NULL,                                    'Suresh Verma',       'DL-MH-2018-0078900', 'LMV', '2029-08-20', '+91 88776 65544', 45.00, 'Suspended'),
  ('d4444444-4444-4444-4444-444444444444', NULL,                                    'Rajan Mishra',       'DL-DL-2015-0034567', 'HMV', '2028-01-01', '+91 77665 54433', 88.00, 'Available'),
  ('d5555555-5555-5555-5555-555555555555', NULL,                                    'Priya Mehta',        'DL-KA-2021-0098765', 'LMV', '2030-03-22', '+91 93456 12340', 99.00, 'Available'),
  ('d6666666-6666-6666-6666-666666666666', NULL,                                    'Arjun Sharma',       'DL-RJ-2019-0011223', 'HMV', '2026-11-30', '+91 85321 67890', 82.50, 'Off Duty')
ON CONFLICT (id) DO UPDATE SET
  full_name        = EXCLUDED.full_name,
  license_number   = EXCLUDED.license_number,
  license_expiry   = EXCLUDED.license_expiry,
  contact          = EXCLUDED.contact,
  safety_score     = EXCLUDED.safety_score,
  status           = EXCLUDED.status;

-- 5. Insert Trips — Indian city pairs (source → destination)
INSERT INTO trips (id, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status, start_odometer, end_odometer, created_by, dispatched_at, completed_at) VALUES
  ('c1111111-1111-1111-1111-111111111111',
   'Hyderabad — Begumpet Warehouse', 'Mumbai — Bhiwandi Logistics Hub',
   'a1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111',
   12500.00, 710.00, 'Completed', 151870.50, 152580.50,
   'b1111111-1111-1111-1111-111111111111', '2026-07-01 08:00:00', '2026-07-01 22:30:00'),

  ('c2222222-2222-2222-2222-222222222222',
   'Pune — Chakan Industrial Area', 'Bengaluru — Peenya KIADB',
   'a2222222-2222-2222-2222-222222222222', 'd2222222-2222-2222-2222-222222222222',
   11000.00, 840.00, 'Dispatched', 89100.20, NULL,
   'b1111111-1111-1111-1111-111111111111', '2026-07-10 06:00:00', NULL),

  ('c3333333-3333-3333-3333-333333333333',
   'Delhi — Okhla Phase II', 'Jaipur — Sitapura Industrial Zone',
   'a6666666-6666-6666-6666-666666666666', 'd5555555-5555-5555-5555-555555555555',
   1400.00, 270.00, 'Draft', NULL, NULL,
   'b1111111-1111-1111-1111-111111111111', NULL, NULL),

  ('c4444444-4444-4444-4444-444444444444',
   'Bengaluru — Electronic City', 'Chennai — Ambattur Industrial Estate',
   'a5555555-5555-5555-5555-555555555555', 'd1111111-1111-1111-1111-111111111111',
   7500.00, 350.00, 'Completed', 310500.00, 310850.00,
   'b1111111-1111-1111-1111-111111111111', '2026-06-28 07:00:00', '2026-06-28 14:00:00'),

  ('c5555555-5555-5555-5555-555555555555',
   'Hyderabad — Nacharam TSIIC', 'Vijayawada — Autonagar',
   'a3333333-3333-3333-3333-333333333333', 'd2222222-2222-2222-2222-222222222222',
   3200.00, 274.00, 'Cancelled', NULL, NULL,
   'b1111111-1111-1111-1111-111111111111', NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  source      = EXCLUDED.source,
  destination = EXCLUDED.destination,
  status      = EXCLUDED.status;

-- 6. Insert Maintenance Logs
-- Note: 'description' column is included for backward compatibility with live DB NOT NULL constraint
INSERT INTO maintenance_logs (id, vehicle_id, type, notes, description, status, cost, started_at, completed_at) VALUES
  ('bbaa1111-1111-1111-1111-111111111111',
   'a4444444-4444-4444-4444-444444444444',
   'Engine Service', 'Regular engine service and oil change — 50,000 km check',
   'Engine Service — 50,000 km check',
   'Open', 0.00, '2026-07-10 09:00:00', NULL),

  ('bbaa2222-2222-2222-2222-222222222222',
   'a1111111-1111-1111-1111-111111111111',
   'Brake Service', 'Front and rear brake pad replacement — heavy wear after Mumbai run',
   'Brake Service — brake pad replacement',
   'Closed', 18500.00, '2026-06-15 08:00:00', '2026-06-15 17:00:00'),

  ('bbaa3333-3333-3333-3333-333333333333',
   'a5555555-5555-5555-5555-555555555555',
   'Tyre Replace', 'Replaced all 6 tyres — worn beyond safe limit',
   'Tyre Replace — full set replacement',
   'Closed', 42000.00, '2026-05-20 10:00:00', '2026-05-21 14:00:00')
ON CONFLICT (id) DO UPDATE SET
  type  = EXCLUDED.type,
  notes = EXCLUDED.notes,
  status = EXCLUDED.status,
  cost  = EXCLUDED.cost;

-- 7. Insert Fuel Logs — Indian fuel prices (per liter in INR)
INSERT INTO fuel_logs (id, vehicle_id, driver_id, trip_id, fuel_quantity_liters, cost, fuel_date, odometer_reading) VALUES
  ('f1111111-1111-1111-1111-111111111111',
   'a1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111',
   120.00, 11400.00, '2026-07-01', 152000.00),

  ('f2222222-2222-2222-2222-222222222222',
   'a1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111',
   110.00, 10450.00, '2026-07-01', 152300.50),

  ('f3333333-3333-3333-3333-333333333333',
   'a2222222-2222-2222-2222-222222222222', 'd2222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222',
   95.00,  9025.00, '2026-07-10', 89500.00),

  ('f4444444-4444-4444-4444-444444444444',
   'a5555555-5555-5555-5555-555555555555', 'd1111111-1111-1111-1111-111111111111', 'c4444444-4444-4444-4444-444444444444',
   80.00,  7600.00, '2026-06-28', 310600.00)
ON CONFLICT (id) DO NOTHING;

-- 8. Insert Expenses — Indian toll and maintenance costs
INSERT INTO expenses (id, vehicle_id, trip_id, maintenance_log_id, type, amount, description, expense_date) VALUES
  ('ee110000-0000-0000-0000-000000000001',
   'a1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', NULL,
   'Toll', 1240.00, 'NH-65 Pune-Hyderabad Expressway toll charges', '2026-07-01'),

  ('ee220000-0000-0000-0000-000000000002',
   'a1111111-1111-1111-1111-111111111111', NULL, 'bbaa2222-2222-2222-2222-222222222222',
   'Maintenance', 18500.00, 'Front and rear brake pad replacement cost', '2026-06-15'),

  ('ee330000-0000-0000-0000-000000000003',
   'a5555555-5555-5555-5555-555555555555', 'c4444444-4444-4444-4444-444444444444', NULL,
   'Toll', 680.00, 'NH-44 Bengaluru–Chennai corridor toll', '2026-06-28'),

  ('ee440000-0000-0000-0000-000000000004',
   'a5555555-5555-5555-5555-555555555555', NULL, 'bbaa3333-3333-3333-3333-333333333333',
   'Maintenance', 42000.00, 'Full tyre replacement — 6 tyres', '2026-05-21'),

  ('ee550000-0000-0000-0000-000000000005',
   'a2222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222', NULL,
   'Permit', 2500.00, 'Interstate goods carriage permit — MH to KA', '2026-07-10')
ON CONFLICT (id) DO NOTHING;
