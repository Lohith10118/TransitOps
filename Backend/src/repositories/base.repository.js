const db = require('../config/db');

class BaseRepository {
  constructor(client) {
    // If transactional client is provided, use it. Otherwise, fall back to the db module object (which contains query)
    this.db = client || db;
  }
}

module.exports = BaseRepository;
