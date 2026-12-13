const testResultRepository = require('../repositories/test.result.repository');
const pdfService = require('./pdf.service');
const recommendationService = require('./recommendation.service');

const METHOD_PDF_TYPE = {
  interest: 'minat-karir',
  skill: 'skill',
  riasec: 'bakat'
};

const SECTOR_NAMES = {
  F01: 'Teknologi Informasi & Software Development',
  F02: 'Data Science & Artificial Intelligence',
  F03: 'Desain Kreatif & UI/UX Design',
  F04: 'Digital Marketing & Analytics'
};

function createHttpError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

function summarizeHistoryRecord(record) {
  const recs = record.result_payload?.recommendations || [];
  const topRole = recs[0] || null;
  let inputSummary = '';

  if (record.test_name === 'interest') {
    const interestId = record.test_payload?.interest_id || record.test_payload?.field_id || '';
    inputSummary = SECTOR_NAMES[interestId] || interestId || 'Bidang Minat';
  } else if (record.test_name === 'skill') {
    const skills = record.test_payload?.selected_skills || record.test_payload?.skills || [];
    inputSummary = skills.slice(0, 5).join(', ') + (skills.length > 5 ? ` (+${skills.length - 5} lainnya)` : '');
  } else if (record.test_name === 'riasec') {
    const code = record.result_payload?.interest_code;
    inputSummary = code ? `Interest Code: ${code}` : 'Tes Bakat RIASEC';
  }

  return {
    id: Number(record.id),
    method: record.test_name,
    input_summary: inputSummary,
    top_role_id: topRole?.role_id || null,
    top_role_name: topRole?.role_name || 'Rekomendasi Karier',
    top_match_pct: typeof topRole?.match_pct === 'number' ? topRole.match_pct : null,
    recommendations_count: recs.length,
    interest_code: record.result_payload?.interest_code || null,
    created_at: record.created_at
  };
}

class HistoryService {
  async listHistory(userId, method = null) {
    const allowedMethod = ['interest', 'skill', 'riasec'].includes(method) ? method : null;
    const rows = await testResultRepository.findByUserId(userId, allowedMethod);
    return rows.map(summarizeHistoryRecord);
  }

  async _findOwnedRecord(historyId, userId) {
    const record = await testResultRepository.findById(historyId);
    if (!record) {
      throw createHttpError('Riwayat analisis tidak ditemukan.', 404);
    }
    if (record.user_id !== userId) {
      throw createHttpError('Anda tidak memiliki izin untuk mengakses riwayat analisis ini.', 403);
    }
    return record;
  }

  async getHistoryDetail(historyId, userId) {
    const record = await this._findOwnedRecord(historyId, userId);

    // Pastikan rekomendasi lama (jika ada sebelum pembaruan enrichment) tetap lengkap dengan roadmap/gaji/proyek
    let resultPayload = record.result_payload || {};
    if (Array.isArray(resultPayload.recommendations) && resultPayload.recommendations.length > 0) {
      const firstRec = resultPayload.recommendations[0];
      if (!firstRec.roadmap || !Array.isArray(firstRec.roadmap.learning_path)) {
        resultPayload = await recommendationService._enrichPredictionResult(resultPayload);
      }
    }

    return {
      id: Number(record.id),
      method: record.test_name,
      test_payload: record.test_payload || {},
      result_payload: resultPayload,
      created_at: record.created_at
    };
  }

  async saveAnalysisRecord(userId, { method, test_payload, result_payload }) {
    const enriched = await recommendationService._enrichPredictionResult(result_payload);
    const created = await testResultRepository.create({
      user_id: userId,
      test_name: method,
      test_payload: test_payload || {},
      result_payload: enriched || {},
      passed: true
    });
    return summarizeHistoryRecord(created);
  }

  async deleteHistory(historyId, userId) {
    await this._findOwnedRecord(historyId, userId);
    await testResultRepository.delete(historyId);
    return true;
  }

  async buildHistoryPdf(historyId, userId, userEmail = null) {
    const detail = await this.getHistoryDetail(historyId, userId);
    const pdfType = METHOD_PDF_TYPE[detail.method];
    if (!pdfType) {
      throw createHttpError('Jenis analisis tidak mendukung ekspor PDF.', 400);
    }

    let normalizedPayload = detail.test_payload || {};
    if (detail.method === 'interest') {
      normalizedPayload = { interest_id: normalizedPayload.interest_id || normalizedPayload.field_id || '' };
    } else if (detail.method === 'skill') {
      normalizedPayload = { skills: normalizedPayload.skills || normalizedPayload.selected_skills || [] };
    } else if (detail.method === 'riasec') {
      normalizedPayload = { riasec_scores: normalizedPayload.riasec_scores || normalizedPayload.scores || normalizedPayload };
    }

    const buffer = await pdfService.buildPdfBuffer(
      pdfType,
      userEmail || 'Arsip Akun CareerLens',
      { payload: normalizedPayload },
      detail.result_payload
    );

    return { buffer, pdfType };
  }
}

module.exports = new HistoryService();
