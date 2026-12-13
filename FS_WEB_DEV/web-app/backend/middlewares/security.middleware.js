const Joi = require('joi');

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Recursively sanitizes strings and strips prototype-pollution keys from input objects.
 */
function sanitizeValue(value, depth = 0) {
  if (depth > 10) return value;

  if (typeof value === 'string') {
    return value
      .replace(CONTROL_CHAR_REGEX, '')
      .replace(/<\s*\/?\s*script[^>]*>/gi, '')
      .trim();
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }

  if (value && typeof value === 'object') {
    const cleaned = {};
    for (const [key, val] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      cleaned[key] = sanitizeValue(val, depth + 1);
    }
    return cleaned;
  }

  return value;
}

/**
 * Express middleware that sanitizes req.body, req.query, and req.params.
 */
function sanitizeRequest(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
}

const uuidSchema = Joi.string().guid({ version: ['uuidv4', 'uuidv1', 'uuidv5'] });
const safeTextSchema = Joi.string().min(1).max(150).pattern(/^[^<>]*$/);

const predictSchema = Joi.object({
  user_id: uuidSchema.allow(null, '').optional(),
  method: Joi.string().valid('interest', 'skill', 'riasec').required(),
  payload: Joi.object().required()
}).unknown(false);

const interestPayloadSchema = Joi.object({
  interest_id: safeTextSchema.optional(),
  field_id: safeTextSchema.optional()
}).or('interest_id', 'field_id').unknown(false);

const skillPayloadSchema = Joi.object({
  skills: Joi.array().items(safeTextSchema).min(2).max(50).optional(),
  selected_skills: Joi.array().items(safeTextSchema).min(2).max(50).optional(),
  selected_fields: Joi.array().items(safeTextSchema).max(10).optional(),
  fields: Joi.array().items(safeTextSchema).max(10).optional()
}).or('skills', 'selected_skills').unknown(false);

const riasecScoreValue = Joi.number().min(0).max(100);
const riasecScoresObject = Joi.object({
  r: riasecScoreValue.required(),
  i: riasecScoreValue.required(),
  a: riasecScoreValue.required(),
  s: riasecScoreValue.required(),
  e: riasecScoreValue.required(),
  c: riasecScoreValue.required()
}).unknown(false);

const riasecPayloadSchema = Joi.object({
  riasec_scores: riasecScoresObject.optional(),
  scores: riasecScoresObject.optional(),
  r: riasecScoreValue.optional(),
  i: riasecScoreValue.optional(),
  a: riasecScoreValue.optional(),
  s: riasecScoreValue.optional(),
  e: riasecScoreValue.optional(),
  c: riasecScoreValue.optional()
}).unknown(false);

const predictSkillSchema = Joi.object({
  user_id: uuidSchema.allow(null, '').optional(),
  selected_skills: Joi.array().items(safeTextSchema).min(2).max(50).required(),
  selected_fields: Joi.array().items(safeTextSchema).max(10).optional()
}).unknown(false);

const pdfEmailSchema = Joi.object({
  email: Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(254).required(),
  confirmEmail: Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(254).optional(),
  consent: Joi.boolean().valid(true).optional(),
  reqData: Joi.object().required(),
  resData: Joi.object().required(),
  userId: uuidSchema.allow(null, '').optional()
}).unknown(false);

const pdfDownloadSchema = Joi.object({
  type: Joi.string().valid('minat-karir', 'skill', 'bakat').required(),
  reqData: Joi.object().required(),
  resData: Joi.object().required(),
  userId: uuidSchema.allow(null, '').optional()
}).unknown(false);

const idParamSchema = Joi.object({
  id: Joi.string().trim().min(1).max(64).pattern(/^[a-zA-Z0-9_-]+$/).required()
});

const userIdParamSchema = Joi.object({
  userId: uuidSchema.required()
});

const userOutputSchema = Joi.object({
  output_type: safeTextSchema.max(64).required(),
  output_value: Joi.alternatives().try(Joi.object(), Joi.array(), safeTextSchema).required(),
  context: Joi.object().optional()
}).unknown(false);

const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
  .messages({
    'string.min': 'Password minimal 8 karakter.',
    'string.max': 'Password maksimal 128 karakter.',
    'string.pattern.base': 'Password harus mengandung minimal 1 huruf dan 1 angka.'
  });

const emailSchema = Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(254);

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).pattern(/^[^<>]*$/).required(),
  email: emailSchema.required(),
  password: passwordSchema.required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Konfirmasi password tidak cocok dengan password.'
  })
}).unknown(false);

const loginSchema = Joi.object({
  email: emailSchema.required(),
  password: Joi.string().min(1).max(128).required()
}).unknown(false);

const forgotPasswordSchema = Joi.object({
  email: emailSchema.required()
}).unknown(false);

const resetPasswordSchema = Joi.object({
  token: Joi.string().trim().hex().min(32).max(256).required(),
  password: passwordSchema.required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Konfirmasi password tidak cocok dengan password.'
  })
}).unknown(false);

const verifyEmailSchema = Joi.object({
  token: Joi.string().trim().hex().min(32).max(256).required()
}).unknown(false);

const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).pattern(/^[^<>]*$/).required()
}).unknown(false);

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().min(1).max(128).required(),
  newPassword: passwordSchema.required(),
  confirmNewPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Konfirmasi password baru tidak cocok.'
  })
}).unknown(false);

const saveHistorySchema = Joi.object({
  method: Joi.string().valid('interest', 'skill', 'riasec').required(),
  test_payload: Joi.object().required(),
  result_payload: Joi.object().required()
}).unknown(false);

const historyIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});

const saveCareerSchema = Joi.object({
  role_id: Joi.string().trim().min(1).max(64).pattern(/^[a-zA-Z0-9_-]+$/).required(),
  notes: Joi.string().allow('', null).max(500).pattern(/^[^<>]*$/).optional(),
  source_method: Joi.string().valid('interest', 'skill', 'riasec', 'manual').allow(null, '').optional(),
  match_pct: Joi.number().min(0).max(100).allow(null).optional()
}).unknown(false);

const roleIdParamSchema = Joi.object({
  roleId: Joi.string().trim().min(1).max(64).pattern(/^[a-zA-Z0-9_-]+$/).required()
});

const toggleProgressSchema = Joi.object({
  role_id: Joi.string().trim().min(1).max(64).pattern(/^[^<>]*$/).required(),
  role_name: Joi.string().trim().min(1).max(150).pattern(/^[^<>]*$/).required(),
  item_type: Joi.string().valid('roadmap_step', 'skill').required(),
  item_key: Joi.string().trim().min(1).max(200).pattern(/^[^<>]*$/).required(),
  item_label: Joi.string().trim().min(1).max(250).pattern(/^[^<>]*$/).required(),
  step_number: Joi.number().integer().min(1).max(100).allow(null).optional(),
  platform: Joi.string().allow('', null).max(100).pattern(/^[^<>]*$/).optional(),
  completed: Joi.boolean().optional()
}).unknown(false);

function makeValidator(schema, prefix, target = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[target], { abortEarly: false });
    if (error) {
      return res.status(400).json({
        status: 'error',
        message: `${prefix}: ${formatJoiError(error)}`
      });
    }
    req[target] = value;
    return next();
  };
}

function formatJoiError(error) {
  return error.details.map((d) => d.message.replace(/"/g, '')).join('; ');
}

function validatePredictRequest(req, res, next) {
  const { error, value } = predictSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ status: 'error', message: `Input tidak valid: ${formatJoiError(error)}` });
  }

  let payloadCheck;
  if (value.method === 'interest') {
    payloadCheck = interestPayloadSchema.validate(value.payload, { abortEarly: false });
  } else if (value.method === 'skill') {
    payloadCheck = skillPayloadSchema.validate(value.payload, { abortEarly: false });
  } else if (value.method === 'riasec') {
    payloadCheck = riasecPayloadSchema.validate(value.payload, { abortEarly: false });
    if (!payloadCheck.error && !value.payload.riasec_scores && !value.payload.scores) {
      payloadCheck = riasecScoresObject.validate(value.payload, { abortEarly: false });
    }
  }

  if (payloadCheck && payloadCheck.error) {
    return res.status(400).json({
      status: 'error',
      message: `Payload ${value.method} tidak valid: ${formatJoiError(payloadCheck.error)}`
    });
  }

  req.body = value;
  return next();
}

function validatePredictSkillRequest(req, res, next) {
  const { error, value } = predictSkillSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ status: 'error', message: `Input skill tidak valid: ${formatJoiError(error)}` });
  }
  req.body = value;
  return next();
}

function validatePdfEmailRequest(req, res, next) {
  const { error, value } = pdfEmailSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ status: 'error', message: `Input pengiriman PDF tidak valid: ${formatJoiError(error)}` });
  }
  if (value.confirmEmail && value.confirmEmail !== value.email) {
    return res.status(400).json({ status: 'error', message: 'Konfirmasi email tidak cocok dengan alamat email.' });
  }
  req.body = value;
  return next();
}

function validatePdfDownloadRequest(req, res, next) {
  const { error, value } = pdfDownloadSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ status: 'error', message: `Input unduh PDF tidak valid: ${formatJoiError(error)}` });
  }
  req.body = value;
  return next();
}

function validateIdParam(req, res, next) {
  const { error } = idParamSchema.validate(req.params);
  if (error) {
    return res.status(400).json({ status: 'error', message: 'Parameter ID tidak valid.' });
  }
  return next();
}

function validateUserIdParam(req, res, next) {
  const { error } = userIdParamSchema.validate(req.params);
  if (error) {
    return res.status(400).json({ status: 'error', message: 'Format userId tidak valid.' });
  }
  return next();
}

function validateUserOutputRequest(req, res, next) {
  const { error, value } = userOutputSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ status: 'error', message: `Input tidak valid: ${formatJoiError(error)}` });
  }
  req.body = value;
  return next();
}

module.exports = {
  sanitizeRequest,
  sanitizeValue,
  validatePredictRequest,
  validatePredictSkillRequest,
  validatePdfEmailRequest,
  validatePdfDownloadRequest,
  validateIdParam,
  validateUserIdParam,
  validateUserOutputRequest,
  validateRegisterRequest: makeValidator(registerSchema, 'Registrasi tidak valid'),
  validateLoginRequest: makeValidator(loginSchema, 'Login tidak valid'),
  validateForgotPasswordRequest: makeValidator(forgotPasswordSchema, 'Email tidak valid'),
  validateResetPasswordRequest: makeValidator(resetPasswordSchema, 'Reset password tidak valid'),
  validateVerifyEmailRequest: makeValidator(verifyEmailSchema, 'Token verifikasi tidak valid'),
  validateUpdateProfileRequest: makeValidator(updateProfileSchema, 'Profil tidak valid'),
  validateChangePasswordRequest: makeValidator(changePasswordSchema, 'Perubahan password tidak valid'),
  validateSaveHistoryRequest: makeValidator(saveHistorySchema, 'Data riwayat tidak valid'),
  validateHistoryIdParam: makeValidator(historyIdParamSchema, 'ID riwayat tidak valid', 'params'),
  validateSaveCareerRequest: makeValidator(saveCareerSchema, 'Data karier tersimpan tidak valid'),
  validateRoleIdParam: makeValidator(roleIdParamSchema, 'ID role tidak valid', 'params'),
  validateToggleProgressRequest: makeValidator(toggleProgressSchema, 'Data progres tidak valid'),
  validateNumericIdParam: makeValidator(historyIdParamSchema, 'ID item tidak valid', 'params')
};
