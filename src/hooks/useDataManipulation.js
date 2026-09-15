import { Notify } from "quasar";

export const checkData = (str) => {
  if (typeof str === "string") return str ?? "";
  if (typeof str === "number") return ParseCurrency(str);
};

export function isObject(value) {
  return value !== null && typeof value === "object";
}

export const ParseCurrency = (num) => {
  if (
    num === undefined ||
    num === NaN ||
    num === "" ||
    num === undefined ||
    typeof num === NaN
  )
    return `0.00`;

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "PHP",
  });

  return formatter.format(num);
};

export const formatNumber = (num) => {
  if (
    num === undefined ||
    num === NaN ||
    num === "" ||
    num === undefined ||
    typeof num === NaN
  )
    return `0.00`;

  //convert to 2 decimals
  return parseFloat(num).toFixed(2);
};

export const truncateData = (content, limiter) => {
  if (content.length > limiter) {
    const truncatedContent = content.slice(0, limiter);
    return truncatedContent + "...";
  }
  return content;
};

export const copyText = (text) => {
  navigator.clipboard.writeText(text);

  Notify.create({ type: "positive", message: "Copied to clipboard!" });
};

export const joinArrayOfStrings = (arr_of_string = []) => {
  return arr_of_string.filter((e) => e !== "" && e !== null).join(", ");
};

export const checkTypeOf = (input) => {
  if (typeof input === "string") {
    return input;
  } else if (typeof input === "object" && input !== null) {
    return input.label;
  } else {
    return "";
  }
};
