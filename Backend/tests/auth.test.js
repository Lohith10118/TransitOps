const request = require('supertest');
const app = require('../src/app');
const { query } = require('../src/config/db');
const bcrypt = require('bcryptjs');

// Mock the database query helper
jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  pool: {
    on: jest.fn(),
  },
}));

describe('Authentication Module API Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should successfully register a new user with valid inputs', async () => {
      // Mock UserRepository.findByEmail to return null (not registered)
      // Mock UserRepository.findByUsername to return null (not taken)
      // Mock UserRepository.findRoleByName to return a valid role row
      // Mock UserRepository.createUser to return the created user row
      query
        .mockResolvedValueOnce({ rows: [] }) // findByEmail
        .mockResolvedValueOnce({ rows: [] }) // findByUsername
        .mockResolvedValueOnce({ rows: [{ id: 1, name: 'fleet_manager' }] }) // findRoleByName
        .mockResolvedValueOnce({ rows: [{ id: 'user-uuid-123', username: 'john_doe', email: 'john@example.com' }] }); // createUser

      const payload = {
        username: 'john_doe',
        email: 'john@example.com',
        password: 'password123',
        roleName: 'fleet_manager',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(payload);

      expect(response.statusCode).toBe(201);
      expect(response.body).toEqual({
        success: true,
        data: {
          id: 'user-uuid-123',
          username: 'john_doe',
          email: 'john@example.com',
          role: 'fleet_manager',
        },
        message: 'User registered successfully',
      });
    });

    it('should return 400 Bad Request if validation fails (e.g. invalid email)', async () => {
      const payload = {
        username: 'jd', // too short
        email: 'not-an-email',
        password: '123', // too short
        roleName: 'invalid_role',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(payload);

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation Failed');
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should return 409 Conflict if email is already taken', async () => {
      // Mock findByEmail to return an existing user row
      query.mockResolvedValueOnce({ rows: [{ id: 'user-1' }] });

      const payload = {
        username: 'john_doe',
        email: 'john@example.com',
        password: 'password123',
        roleName: 'fleet_manager',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(payload);

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already registered');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should successfully log in with correct credentials and return a token', async () => {
      const plainPassword = 'password123';
      const passwordHash = await bcrypt.hash(plainPassword, 10);

      // Mock findByEmail to return the user with hashed password
      query.mockResolvedValueOnce({
        rows: [{
          id: 'user-uuid-123',
          username: 'john_doe',
          email: 'john@example.com',
          password_hash: passwordHash,
          is_active: true,
          role: 'fleet_manager',
        }],
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'john@example.com',
          password: plainPassword,
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user).toEqual({
        id: 'user-uuid-123',
        username: 'john_doe',
        email: 'john@example.com',
        role: 'fleet_manager',
      });
    });

    it('should return 401 Unauthorized for incorrect password', async () => {
      const passwordHash = await bcrypt.hash('correct_password', 10);

      query.mockResolvedValueOnce({
        rows: [{
          id: 'user-uuid-123',
          username: 'john_doe',
          email: 'john@example.com',
          password_hash: passwordHash,
          is_active: true,
          role: 'fleet_manager',
        }],
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'john@example.com',
          password: 'wrong_password',
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid email or password');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return 401 Unauthorized if authorization header is missing', async () => {
      const response = await request(app)
        .get('/api/auth/me');

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('missing or malformed');
    });
  });
});
