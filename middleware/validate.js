function validateFields(fields) {
  return (req, res, next) => {
    const data = {};
    for (const field of fields) {
      const value = req.body?.[field];
      if (typeof value !== 'string' || !value.trim()) {
        return res.status(400).json({ error: field + ' must be a non-empty string' });
      }
      data[field] = value.trim();
    }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }
    // Only allow editable fields. IDs and skills are managed separately.
    req.fields = data;
    next();
  };
}

function parseId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
    ? Number(value) : null;
}

module.exports = {
  parseId,
  validateProfile: validateFields(['name', 'email', 'title', 'biography']),
  validateSkill: validateFields(['name', 'level'])
};
