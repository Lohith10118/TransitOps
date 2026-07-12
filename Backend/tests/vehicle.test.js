const request = require('supertest');
const app = require('../src/app');
const { query } = require('../src/config/db');
const jwt = require('jsonwebtoken');

// Mock database query
jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  pool: {
    on: jest.fn(),
  },
}));

// Setup auth token helper
const getMockToken = (role) => {
  const jwtSecret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_transitops_hackathon';
  return jwt.sign(
    { id: 'user-uuid-123', username: 'manager_test', email: 'test@example.com', role },
    jwtSecret,
    { expiresIn: '1h' }
  );
};

describe('Vehicle Module API Tests', () => {
  let managerToken;
  let driverToken;

  beforeAll(() => {
    managerToken = getMockToken('fleet_manager');
    driverToken = getMockToken('driver');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/vehicles', () => {
    it('should allow fleet_manager to retrieve all vehicles', async () => {
      query.mockResolvedValueOnce({
        rows: [
          { id: 'v-1', registration_number: 'NY-123-A', model: 'Truck A', capacity_kg: 5000, status: 'Available' },
        ],
      });

      const response = await request(app)
        .get('/api/vehicles')
        .set('Authorization', `Bearer ${managerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].registration_number).toBe('NY-123-A');
    });

    it('should block non-staff roles from reading vehicles', async () => {
      const response = await request(app)
        .get('/api/vehicles')
        .set('Authorization', `Bearer ${driverToken}`);

      expect(response.statusCode).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/vehicles', () => {
    it('should block vehicle registration if registration plate already registered', async () => {
      // Mock findByRegistrationNumber to return an existing vehicle
      query.mockResolvedValueOnce({ rows: [{ id: 'v-1', registration_number: 'NY-123-A' }] });

      const response = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          registration_number: 'NY-123-A',
          model: 'Volvo F12',
          capacity_kg: 10000,
          odometer_km: 1500,
          acquisition_cost: 85000,
        });

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already registered');
    });

    it('should register a vehicle if inputs are valid and plate is unique', async () => {
      query
        .mockResolvedValueOnce({ rows: [] }) // findByRegistrationNumber -> null
        .mockResolvedValueOnce({
          rows: [{ id: 'v-2', registration_number: 'CA-999-B', model: 'Scania R500', capacity_kg: 12000, odometer_km: 0, status: 'Available' }],
        }); // create

      const response = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          registration_number: 'CA-999-B',
          model: 'Scania R500',
          capacity_kg: 12000,
          odometer_km: 0,
          acquisition_cost: 95000,
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.registration_number).toBe('CA-999-B');
    });
  });

  describe('PUT /api/vehicles/:id', () => {
    it('should reject updating odometer to a value lower than the current odometer reading', async () => {
      // Mock findById to return current vehicle status (odometer is 5000)
      query.mockResolvedValueOnce({
        rows: [{
          id: 'v-1',
          registration_number: 'NY-123-A',
          model: 'Truck A',
          capacity_kg: 5000,
          odometer_km: 5000.00,
          status: 'Available',
        }],
      });

      const response = await request(app)
        .put('/api/vehicles/v-1')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          odometer_km: 4999.90, // decrease mileage
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('cannot be decreased');
    });
  });

  describe('PATCH /api/vehicles/:id/status', () => {
    it('should block manual status changes for active dispatched On Trip vehicles', async () => {
      query.mockResolvedValueOnce({
        rows: [{
          id: 'v-1',
          registration_number: 'NY-123-A',
          model: 'Truck A',
          capacity_kg: 5000,
          odometer_km: 5000.00,
          status: 'On Trip', // vehicle is currently dispatched
        }],
      });

      const response = await request(app)
        .patch('/api/vehicles/v-1/status')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          status: 'Available',
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Complete or cancel the trip first');
    });
  });
});
