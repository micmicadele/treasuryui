export const ParseCurrency = (str) => {
  if (str) {
    const data = parseFloat(str).toFixed(2);

    const formatted = parseFloat(data).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return `₱ ${formatted}`;
  }
  return `₱ 0.00`;
};

export const absoluteWithPrecision = (number, precision) => {
  const absolute = Math.abs(number);
  return parseFloat(absolute.toFixed(precision));
};

export const formatData = (info) => {
  const data = {};
  Object.keys(info).forEach((key) => {
    if (typeof key === "number") {
      info[key] = ParseCurrency(info[key]);
    } else if (typeof key === "string") {
      info[key] = trim(info[key]);
    } else {
      info[key] = info[key];
    }
  });
  return data;
};
