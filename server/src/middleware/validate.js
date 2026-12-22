const HttpError = require('../utils/httpError');

function issueMessage(i) {
  switch (i.code) {
    case 'invalid_type':
      return i.received === 'undefined' ? 'Обязательное поле' : 'Неверный тип данных';
    case 'too_small':
      if (i.type === 'string') return i.minimum === 1 ? 'Не может быть пустым' : `Минимум ${i.minimum} симв.`;
      if (i.type === 'array') return `Минимум ${i.minimum} эл.`;
      return `Не меньше ${i.minimum}`;
    case 'too_big':
      if (i.type === 'string') return `Максимум ${i.maximum} симв.`;
      if (i.type === 'array') return `Максимум ${i.maximum} эл.`;
      return `Не больше ${i.maximum}`;
    case 'invalid_string':
      return i.validation === 'email' ? 'Некорректный email' : 'Некорректный формат';
    case 'invalid_enum_value':
      return 'Недопустимое значение';
    case 'invalid_date':
      return 'Некорректная дата';
    default:
      return i.message;
  }
}

const formatIssues = (issues) =>
  issues.map((i) => ({ field: i.path.join('.'), message: issueMessage(i) }));

// source: 'body' — результат кладётся в req.body, 'query' — в req.validQuery
const validate = (schema, source = 'body') => (req, res, next) => {
  const r = schema.safeParse(source === 'body' ? req.body : req.query);
  if (!r.success) {
    return next(new HttpError(400, 'VALIDATION_ERROR', 'Некорректные данные', formatIssues(r.error.issues)));
  }
  if (source === 'body') req.body = r.data;
  else req.validQuery = r.data;
  next();
};

module.exports = { validate, formatIssues };
