const BaseRepository = require('./base.repository');
const { TestResult } = require('../models');

// Repository untuk menyimpan dan mengambil riwayat hasil tes AI milik pengguna.
class TestResultRepository extends BaseRepository {
  constructor() {
    super(TestResult);
  }

  async findByUserId(userId, method = null) {
    const where = { user_id: userId };
    if (method) {
      where.test_name = method;
    }
    return await this.findAll({
      where,
      order: [['created_at', 'DESC'], ['id', 'DESC']]
    });
  }

  async findByTestName(testName) {
    return await this.findAll({
      where: { test_name: testName },
      order: [['created_at', 'DESC'], ['id', 'DESC']]
    });
  }
}

module.exports = new TestResultRepository();
