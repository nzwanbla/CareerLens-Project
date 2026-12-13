const userProgressRepository = require('../repositories/user.progress.repository');
const savedCareerRepository = require('../repositories/saved.career.repository');
const testResultRepository = require('../repositories/test.result.repository');
const roleRepository = require('../repositories/role.repository');

function createHttpError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

class ProgressService {
  async getUserProgress(userId) {
    const [progressItems, savedCareers, testResults] = await Promise.all([
      userProgressRepository.findByUserId(userId),
      savedCareerRepository.findByUserIdWithDetails(userId),
      testResultRepository.findByUserId(userId)
    ]);

    const trackedRoleMap = new Map();

    // 1. Tambahkan role dari Saved Careers
    for (const saved of savedCareers) {
      const role = saved.Role;
      if (!role) continue;
      trackedRoleMap.set(role.role_id, {
        role_id: role.role_id,
        role_name: role.role_name,
        source: 'saved',
        skill_gaps: []
      });
    }

    // 2. Tambahkan top role + skill gap dari riwayat analisis terbaru
    for (const tr of testResults) {
      const recs = tr.result_payload?.recommendations || [];
      for (const rec of recs.slice(0, 3)) {
        const rid = rec.role_id || rec.role_name;
        if (!rid) continue;
        if (!trackedRoleMap.has(rid)) {
          trackedRoleMap.set(rid, {
            role_id: rid,
            role_name: rec.role_name || rid,
            source: 'history',
            skill_gaps: Array.isArray(rec.skill_gap) ? rec.skill_gap : []
          });
        } else if (Array.isArray(rec.skill_gap) && rec.skill_gap.length > 0 && trackedRoleMap.get(rid).skill_gaps.length === 0) {
          trackedRoleMap.get(rid).skill_gaps = rec.skill_gap;
        }
      }
    }

    // 3. Tambahkan role dari item progres yang sudah pernah ditandai
    for (const item of progressItems) {
      if (!trackedRoleMap.has(item.role_id)) {
        trackedRoleMap.set(item.role_id, {
          role_id: item.role_id,
          role_name: item.role_name,
          source: 'progress',
          skill_gaps: []
        });
      }
    }

    const roleIds = Array.from(trackedRoleMap.keys());
    const roleDetailsList = roleIds.length
      ? await roleRepository.findDetailsByIdsOrNames(roleIds, [])
      : [];
    const roleDetailById = new Map(roleDetailsList.map((r) => [r.role_id, r]));

    const itemByComposite = new Map();
    for (const item of progressItems) {
      itemByComposite.set(`${item.role_id}::${item.item_type}::${item.item_key}`, item);
    }

    let totalRoadmapSteps = 0;
    let completedRoadmapSteps = 0;
    let totalTrackedSkills = 0;
    let completedTrackedSkills = 0;

    const roles = [];
    for (const [roleId, info] of trackedRoleMap.entries()) {
      const detail = roleDetailById.get(roleId);
      const learningSteps = (detail?.LearningResources || [])
        .slice()
        .sort((a, b) => a.step_number - b.step_number)
        .map((lr) => {
          const itemKey = `${lr.step_number}:${lr.nama_skill}`;
          const tracked = itemByComposite.get(`${roleId}::roadmap_step::${itemKey}`);
          const isCompleted = Boolean(tracked?.completed);
          totalRoadmapSteps += 1;
          if (isCompleted) completedRoadmapSteps += 1;
          return {
            progress_id: tracked ? Number(tracked.id) : null,
            item_key: itemKey,
            item_label: lr.nama_skill,
            step_number: lr.step_number,
            platform: lr.platform || 'Online',
            link_course: lr.link_course || '#',
            completed: isCompleted,
            completed_at: tracked?.completed_at || null
          };
        });

      // Gabungkan skill gap dari hasil analisis + relevant skills (maks 8) + custom tracked skills
      const skillSet = new Map();
      for (const s of info.skill_gaps) {
        const key = String(s).trim().toLowerCase();
        if (key) skillSet.set(key, String(s).trim());
      }
      for (const s of (detail?.Skills || []).slice(0, 8)) {
        const key = String(s.name).trim().toLowerCase();
        if (key && !skillSet.has(key)) skillSet.set(key, String(s.name).trim());
      }
      for (const item of progressItems) {
        if (item.role_id === roleId && item.item_type === 'skill' && !skillSet.has(item.item_key)) {
          skillSet.set(item.item_key, item.item_label);
        }
      }

      const skills = Array.from(skillSet.entries()).map(([key, label]) => {
        const tracked = itemByComposite.get(`${roleId}::skill::${key}`);
        const isCompleted = Boolean(tracked?.completed);
        totalTrackedSkills += 1;
        if (isCompleted) completedTrackedSkills += 1;
        return {
          progress_id: tracked ? Number(tracked.id) : null,
          item_key: key,
          item_label: label,
          completed: isCompleted,
          completed_at: tracked?.completed_at || null
        };
      });

      const roleDone = learningSteps.filter((s) => s.completed).length + skills.filter((s) => s.completed).length;
      const roleTotal = learningSteps.length + skills.length;

      roles.push({
        role_id: roleId,
        role_name: detail?.role_name || info.role_name,
        source: info.source,
        completion_pct: roleTotal > 0 ? Math.round((roleDone / roleTotal) * 100) : 0,
        roadmap_completed: learningSteps.filter((s) => s.completed).length,
        roadmap_total: learningSteps.length,
        skills_completed: skills.filter((s) => s.completed).length,
        skills_total: skills.length,
        roadmap_steps: learningSteps,
        skills
      });
    }

    const totalItems = totalRoadmapSteps + totalTrackedSkills;
    const totalCompleted = completedRoadmapSteps + completedTrackedSkills;

    return {
      summary: {
        tracked_roles_count: roles.length,
        roadmap_completed: completedRoadmapSteps,
        roadmap_total: totalRoadmapSteps,
        skills_completed: completedTrackedSkills,
        skills_total: totalTrackedSkills,
        overall_pct: totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0
      },
      items: progressItems.map((i) => ({
        id: Number(i.id),
        role_id: i.role_id,
        role_name: i.role_name,
        item_type: i.item_type,
        item_key: i.item_key,
        item_label: i.item_label,
        step_number: i.step_number,
        platform: i.platform,
        completed: i.completed,
        completed_at: i.completed_at
      })),
      roles
    };
  }

  async toggleProgressItem(userId, payload) {
    const {
      role_id,
      role_name,
      item_type,
      item_key,
      item_label,
      step_number = null,
      platform = null,
      completed
    } = payload;

    const existing = await userProgressRepository.findByKey(userId, role_id, item_type, item_key);

    if (existing) {
      const nextCompleted = typeof completed === 'boolean' ? completed : !existing.completed;
      const updated = await userProgressRepository.update(existing.id, {
        role_name,
        item_label,
        step_number: step_number ?? existing.step_number,
        platform: platform ?? existing.platform,
        completed: nextCompleted,
        completed_at: nextCompleted ? new Date() : null
      });
      return updated;
    }

    const isCompleted = typeof completed === 'boolean' ? completed : true;
    return await userProgressRepository.create({
      user_id: userId,
      role_id,
      role_name,
      item_type,
      item_key,
      item_label,
      step_number,
      platform,
      completed: isCompleted,
      completed_at: isCompleted ? new Date() : null
    });
  }

  async deleteProgressItem(userId, itemId) {
    const item = await userProgressRepository.findById(itemId);
    if (!item) {
      throw createHttpError('Item progres tidak ditemukan.', 404);
    }
    if (item.user_id !== userId) {
      throw createHttpError('Anda tidak memiliki izin untuk menghapus progres milik pengguna lain.', 403);
    }
    await userProgressRepository.delete(itemId);
    return true;
  }
}

module.exports = new ProgressService();
