const { pool } = require('../config/db');

class BaseRepository {
  constructor(client) {
    // If client is provided, repo uses the transactional client, otherwise uses the global pool
    this.db = client || pool;
  }
}

module.exports = BaseRepository;
