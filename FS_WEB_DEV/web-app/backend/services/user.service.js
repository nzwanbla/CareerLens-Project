const BaseService = require('./base.service');
const userRepository = require('../repositories/user.repository');
const testResultRepository = require('../repositories/test.result.repository');
const userOutputRepository = require('../repositories/user.output.repository');

class UserService extends BaseService {
  constructor() {
    super(userRepository);
  }

//Mengambil seluruh riwayat pengguna berdasarkan ID.
  async getUserHistory(userId) {
    const testResults = await testResultRepository.findByUserId(userId);
    const userOutputs = await userOutputRepository.findByUserId(userId);

    return {
      test_results: testResults,
      user_outputs: userOutputs
    };
  }

  async getUserSummary(userId) {
    const testResults = await testResultRepository.findByUserId(userId);
    const latestByMethod = {};

    for (const item of testResults) {
      const method = item.test_name;
      if (!method) continue;
      if (!latestByMethod[method] || new Date(item.created_at) > new Date(latestByMethod[method].created_at)) {
        latestByMethod[method] = item;
      }
    }

    const roleMap = new Map();
    const completedMethods = Object.keys(latestByMethod);

    for (const method of completedMethods) {
      const resultPayload = latestByMethod[method].result_payload || {};
      const recs = resultPayload.recommendations || [];
      for (const rec of recs) {
        const key = rec.role_id || rec.role_name;
        if (!key) continue;
        if (!roleMap.has(key)) {
          roleMap.set(key, {
            role_id: rec.role_id || key,
            role_name: rec.role_name || key,
            description: rec.description || '',
            salary_range: rec.salary_range || '-',
            methods: [],
            scores: []
          });
        }
        const entry = roleMap.get(key);
        if (!entry.methods.includes(method)) entry.methods.push(method);
        if (typeof rec.match_pct === 'number') entry.scores.push(rec.match_pct);
      }
    }

    const combinedRecommendations = Array.from(roleMap.values())
      .map((entry) => ({
        role_id: entry.role_id,
        role_name: entry.role_name,
        description: entry.description,
        salary_range: entry.salary_range,
        matched_methods: entry.methods,
        method_count: entry.methods.length,
        avg_match_pct: entry.scores.length > 0
          ? Number((entry.scores.reduce((a, b) => a + b, 0) / entry.scores.length).toFixed(1))
          : null
      }))
      .sort((a, b) => {
        if (b.method_count !== a.method_count) return b.method_count - a.method_count;
        return (b.avg_match_pct ?? 0) - (a.avg_match_pct ?? 0);
      })
      .slice(0, 6);

    return {
      completed_methods: completedMethods,
      total_tests: testResults.length,
      latest_by_method: Object.fromEntries(
        completedMethods.map((m) => [m, {
          test_name: m,
          created_at: latestByMethod[m].created_at,
          top_roles: (latestByMethod[m].result_payload?.recommendations || []).slice(0, 3).map((r) => ({
            role_id: r.role_id,
            role_name: r.role_name,
            match_pct: r.match_pct ?? null
          }))
        }])
      ),
      combined_recommendations: combinedRecommendations
    };
  }

  /**
   * Menyimpan output spesifik pengguna (misalnya saat pengguna menyimpan hasil rekomendasi karir).
   * @param {string} userId 
   * @param {string} outputType 
   * @param {object} outputValue 
   * @param {object} context 
   */
  async saveUserOutput(userId, outputType, outputValue, context = {}) {
    return await userOutputRepository.create({
      user_id: userId,
      output_type: outputType,
      output_value: outputValue,
      context
    });
  }
}

module.exports = new UserService();