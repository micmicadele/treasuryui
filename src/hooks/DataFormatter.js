import moment from "moment";
export const formatData = () => {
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

  const FullDate = (date) =>
    date ? moment(date).format("ddd, MMM D, YYYY") : "";
  return { ParseCurrency, FullDate };
};
