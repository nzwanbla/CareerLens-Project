const { Op } = require('sequelize');
const BaseRepository = require('./base.repository');
const { User } = require('../models');

// Repository untuk User (Pengguna).
class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  async findByExternalRef(externalRef) {
    return await this.findOne({ where: { external_ref: externalRef } });
  }

  async findByEmail(email) {
    return await this.findOne({ where: { email } });
  }

  async findRegisteredByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    return await this.findOne({
      where: {
        is_registered: true,
        [Op.and]: [
          this.model.sequelize.where(
            this.model.sequelize.fn('lower', this.model.sequelize.col('email')),
            normalized
          )
        ]
      }
    });
  }
}

module.exports = new UserRepository();
