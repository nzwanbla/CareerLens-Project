const savedCareerRepository = require('../repositories/saved.career.repository');
const roleRepository = require('../repositories/role.repository');

function createHttpError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

class SavedCareerService {
  async listSavedCareers(userId) {
    const items = await savedCareerRepository.findByUserIdWithDetails(userId);
    return items.map((item) => {
      const role = item.Role || {};
      const learningPath = (role.LearningResources || [])
        .slice()
        .sort((a, b) => a.step_number - b.step_number);

      return {
        id: Number(item.id),
        role_id: item.role_id,
        role_name: role.role_name || item.role_id,
        field_id: role.field_id || null,
        description: role.description || '',
        salary_range: role.salary_range || 'Menyesuaikan',
        skills: (role.Skills || []).map((s) => s.name),
        roadmap_count: learningPath.length,
        project_count: (role.RoleProjectMappings || []).length,
        notes: item.notes || '',
        source_method: item.source_method || null,
        match_pct: item.match_pct ?? null,
        created_at: item.created_at
      };
    });
  }

  async saveCareer(userId, { role_id, notes = null, source_method = null, match_pct = null }) {
    const role = await roleRepository.findById(role_id);
    if (!role) {
      throw createHttpError('Karier / role tidak ditemukan di database.', 404);
    }

    const existing = await savedCareerRepository.findByUserAndRole(userId, role_id);
    if (existing) {
      const updated = await savedCareerRepository.update(existing.id, {
        notes: notes !== undefined && notes !== null ? notes : existing.notes,
        source_method: source_method || existing.source_method,
        match_pct: match_pct ?? existing.match_pct
      });
      return {
        id: Number((updated || existing).id),
        role_id,
        role_name: role.role_name,
        already_saved: true
      };
    }

    const created = await savedCareerRepository.create({
      user_id: userId,
      role_id,
      notes: notes || null,
      source_method: source_method || null,
      match_pct: match_pct ?? null
    });

    return {
      id: Number(created.id),
      role_id,
      role_name: role.role_name,
      already_saved: false
    };
  }

  async removeSavedCareer(userId, roleId) {
    const existing = await savedCareerRepository.findByUserAndRole(userId, roleId);
    if (!existing) {
      throw createHttpError('Karier tersimpan tidak ditemukan.', 404);
    }
    await savedCareerRepository.delete(existing.id);
    return true;
  }
}

module.exports = new SavedCareerService();
