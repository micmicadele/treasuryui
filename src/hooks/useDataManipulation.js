import { NumberFormat } from "vue-i18n";

export const checkData = (str) => {
  if (typeof str === "string") return str ?? "";
  if (typeof str === "number") return ParseCurrency(str);
};

const ParseCurrency = (str) => {
  if (str) {
    const data = parseFloat(str).toFixed(2); // Convert to float and round off to 2 decimal places

    const formatted = parseFloat(data).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }); // Format with commas and retain 2 decimal places

    return `₱ ${formatted}`;
  }
  return `₱ 0.00`;
};
