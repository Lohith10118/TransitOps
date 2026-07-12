const BaseRepository = require('./base.repository');

class UserRepository extends BaseRepository {
  /**
   * Find a user by email address, joining the roles table
   * @param {string} email 
   * @returns {Promise<object|null>}
   */
  async findByEmail(email) {
    const sql = `
      SELECT u.id, u.username, u.email, u.password_hash, u.is_active, r.name AS role
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.email = $1 AND u.is_active = TRUE;
    `;
    const result = await this.db.query(sql, [email]);
    return result.rows[0] || null;
  }

  /**
   * Find a user by username
   * @param {string} username 
   * @returns {Promise<object|null>}
   */
  async findByUsername(username) {
    const sql = `
      SELECT u.id, u.username, u.email, u.is_active, r.name AS role
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.username = $1 AND u.is_active = TRUE;
    `;
    const result = await this.db.query(sql, [username]);
    return result.rows[0] || null;
  }

  /**
   * Find user metadata by ID (for auth/me)
   * @param {string} id 
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    const sql = `
      SELECT u.id, u.username, u.email, u.is_active, r.name AS role
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = $1 AND u.is_active = TRUE;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rows[0] || null;
  }

  /**
   * Look up role details by their unique name identifier
   * @param {string} roleName 
   * @returns {Promise<object|null>}
   */
  async findRoleByName(roleName) {
    const sql = `
      SELECT id, name 
      FROM roles 
      WHERE name = $1;
    `;
    const result = await this.db.query(sql, [roleName]);
    return result.rows[0] || null;
  }

  /**
   * Create a new user record
   * @param {object} userData 
   * @param {string} userData.username
   * @param {string} userData.email
   * @param {string} userData.passwordHash
   * @param {number} userData.roleId
   * @returns {Promise<object>}
   */
  async createUser({ username, email, passwordHash, roleId }) {
    const sql = `
      INSERT INTO users (username, email, password_hash, role_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id, username, email;
    `;
    const result = await this.db.query(sql, [username, email, passwordHash, roleId]);
    return result.rows[0];
  }
}

module.exports = UserRepository;
