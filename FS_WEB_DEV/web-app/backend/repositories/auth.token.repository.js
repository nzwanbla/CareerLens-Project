const BaseRepository = require('./base.repository');
const { AuthToken } = require('../models');

class AuthTokenRepository extends BaseRepository {
  constructor() {
    super(AuthToken);
  }

  async findByTokenHash(tokenHash, tokenType) {
    return await this.findOne({
      where: {
        token_hash: tokenHash,
        token_type: tokenType
      }
    });
  }

  async invalidateActiveTokens(userId, tokenType) {
    return await this.model.update(
      { used_at: new Date() },
      {
        where: {
          user_id: userId,
          token_type: tokenType,
          used_at: null
        }
      }
    );
  }
}

module.exports = new AuthTokenRepository();
