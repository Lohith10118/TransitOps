const AuthService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Handle user registration requests
   */
  register = async (req, res) => {
    const { username, email, password, roleName } = req.body;
    const result = await this.authService.registerUser({
      username,
      email,
      password,
      roleName,
    });
    return sendSuccess(res, result, 'User registered successfully', 201);
  };

  /**
   * Handle user login authentication
   */
  login = async (req, res) => {
    const { email, password } = req.body;
    const result = await this.authService.loginUser({
      email,
      password,
    });
    return sendSuccess(res, result, 'Login successful', 200);
  };

  /**
   * Handle retrieving current logged-in user profile details
   */
  me = async (req, res) => {
    // req.user is set by authenticate middleware
    const result = await this.authService.getUserProfile(req.user.id);
    return sendSuccess(res, result, 'User profile retrieved successfully', 200);
  };
}

module.exports = new AuthController();
