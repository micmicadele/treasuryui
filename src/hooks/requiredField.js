export const isRequired = (value) => {
  return value != null && value != undefined && String(value).trim() != "";
};

export const getFirstMissingFieldWithLabel = (data, required_fields) => {
  for (const key in required_fields) {
    const value = data[key];
    if (value == null || value === undefined || String(value).trim() === "") {
      return { key, label: required_fields[key] };
    }
  }
  return null;
};
