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

describe('Driver Module API Tests', () => {
  let managerToken;
  let driverToken;

  beforeAll(() => {
    managerToken = getMockToken('fleet_manager');
    driverToken = getMockToken('driver');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/drivers', () => {
    it('should allow fleet_manager to retrieve all drivers', async () => {
      query.mockResolvedValueOnce({
        rows: [
          { id: 'd-1', full_name: 'John Doe', license_number: 'DL-12345', license_expiry: '2028-12-31', status: 'Available' },
        ],
      });

      const response = await request(app)
        .get('/api/drivers')
        .set('Authorization', `Bearer ${managerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].full_name).toBe('John Doe');
    });

    it('should block unauthorized roles', async () => {
      const response = await request(app)
        .get('/api/drivers')
        .set('Authorization', `Bearer ${driverToken}`);

      expect(response.statusCode).toBe(403);
    });
  });

  describe('POST /api/drivers', () => {
    it('should block driver registration if license number is already registered', async () => {
      query.mockResolvedValueOnce({ rows: [{ id: 'd-1', license_number: 'DL-12345' }] });

      const response = await request(app)
        .post('/api/drivers')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          full_name: 'John Doe',
          license_number: 'DL-12345',
          license_expiry: '2028-12-31',
          safety_score: 95,
        });

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already registered');
    });

    it('should successfully register a driver with valid unique info', async () => {
      query
        .mockResolvedValueOnce({ rows: [] }) // findByLicenseNumber -> null
        .mockResolvedValueOnce({
          rows: [{ id: 'd-2', full_name: 'New Driver', license_number: 'DL-99999', license_expiry: '2029-01-01', status: 'Available' }],
        }); // create

      const response = await request(app)
        .post('/api/drivers')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          full_name: 'New Driver',
          license_number: 'DL-99999',
          license_expiry: '2029-01-01',
          safety_score: 100,
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.full_name).toBe('New Driver');
    });
  });

  describe('PATCH /api/drivers/:id/status', () => {
    it('should block changing status to Available if license is expired', async () => {
      // Mock findById to return expired driver info
      query.mockResolvedValueOnce({
        rows: [{
          id: 'd-1',
          full_name: 'Expired Driver',
          license_number: 'DL-EXPIRED',
          license_expiry: '2020-01-01', // expired
          status: 'Off Duty',
        }],
      });

      const response = await request(app)
        .patch('/api/drivers/d-1/status')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          status: 'Available',
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('license has expired');
    });
  });
});
