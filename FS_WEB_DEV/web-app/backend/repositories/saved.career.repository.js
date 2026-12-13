const BaseRepository = require('./base.repository');
const { SavedCareer, Role, Skill, LearningResource, RoleProjectMapping } = require('../models');

class SavedCareerRepository extends BaseRepository {
  constructor() {
    super(SavedCareer);
  }

  async findByUserIdWithDetails(userId) {
    return await this.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      include: [
        {
          model: Role,
          attributes: ['role_id', 'field_id', 'role_name', 'description', 'salary_range'],
          include: [
            { model: Skill, attributes: ['name'] },
            { model: LearningResource, attributes: ['step_number', 'nama_skill', 'link_course', 'tipe', 'platform'] },
            { model: RoleProjectMapping, attributes: ['project_id'] }
          ]
        }
      ]
    });
  }

  async findByUserAndRole(userId, roleId) {
    return await this.findOne({
      where: { user_id: userId, role_id: roleId }
    });
  }
}

module.exports = new SavedCareerRepository();
