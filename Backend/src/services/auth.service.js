const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/user.repository');
const { ConflictError, BadRequestError, UnauthorizedError } = require('../utils/AppError');
const { logger } = require('../config/logger');

class AuthService {
  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Registers a new user into the platform
   * @param {object} details
   * @param {string} details.username
   * @param {string} details.email
   * @param {string} details.password
   * @param {string} details.roleName
   * @returns {Promise<object>} Created user metadata
   */
  async registerUser({ username, email, password, roleName }) {
    // 1. Check if email already registered
    const existingEmail = await this.userRepository.findByEmail(email);
    if (existingEmail) {
      throw new ConflictError('Email address is already registered');
    }

    // 2. Check if username already registered
    const existingUsername = await this.userRepository.findByUsername(username);
    if (existingUsername) {
      throw new ConflictError('Username is already taken');
    }

    // 3. Resolve roleName to roleId
    const roleRecord = await this.userRepository.findRoleByName(roleName);
    if (!roleRecord) {
      throw new BadRequestError(`System role '${roleName}' does not exist`);
    }

    // 4. Hash the password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 5. Save the user record
    const newUser = await this.userRepository.createUser({
      username,
      email,
      passwordHash,
      roleId: roleRecord.id,
    });

    logger.info({ userId: newUser.id, username: newUser.username, role: roleName }, 'New user registered');

    return {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: roleName,
    };
  }

  /**
   * Authenticates credentials and returns a session token
   * @param {object} credentials
   * @param {string} credentials.email
   * @param {string} credentials.password
   * @returns {Promise<object>} Token and user summary info
   */
  async loginUser({ email, password }) {
    // 1. Fetch user by email
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      // Avoid revealing detail about whether user exists or not for security
      throw new UnauthorizedError('Invalid email or password');
    }

    // 2. Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // 3. Generate token
    const tokenPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const jwtSecret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_transitops_hackathon';
    const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';

    const token = jwt.sign(tokenPayload, jwtSecret, { expiresIn: jwtExpiresIn });

    logger.info({ userId: user.id, username: user.username }, 'User logged in successfully');

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * Resolve user profile details for a authenticated session
   * @param {string} id User ID
   * @returns {Promise<object>} Profile details
   */
  async getUserProfile(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new UnauthorizedError('User session is invalid');
    }
    return user;
  }
}

module.exports = AuthService;
