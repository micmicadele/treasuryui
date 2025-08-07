export const checkData = (str) => {
  if (typeof str === "string") return str ?? "";
  if (typeof str === "number") return str ?? "0.00";
};
