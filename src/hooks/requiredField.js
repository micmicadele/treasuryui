export const isRequired = (value) => {
  return value !== null && value !== undefined && String(value).trim() !== "";
};

export const getFirstMissingField = (fields) => {
  for (const key in fields) {
    if (!isRequired(fields[key])) {
      return key;
    }
  }
  return null;
};
