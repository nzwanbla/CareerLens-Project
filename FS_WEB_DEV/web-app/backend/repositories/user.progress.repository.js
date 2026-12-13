const BaseRepository = require('./base.repository');
const { UserProgressItem } = require('../models');

class UserProgressRepository extends BaseRepository {
  constructor() {
    super(UserProgressItem);
  }

  async findByUserId(userId) {
    return await this.findAll({
      where: { user_id: userId },
      order: [['updated_at', 'DESC'], ['id', 'DESC']]
    });
  }

  async findByKey(userId, roleId, itemType, itemKey) {
    return await this.findOne({
      where: {
        user_id: userId,
        role_id: roleId,
        item_type: itemType,
        item_key: itemKey
      }
    });
  }
}

module.exports = new UserProgressRepository();
