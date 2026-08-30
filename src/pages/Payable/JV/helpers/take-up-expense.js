import { jvEntryTotals, money, normalizeJvEntries } from "./jv-entry";

const firstArray = (...values) => {
  for (const value of values) {
    if (Array.isArray(value)) return value;
  }

  return [];
};

const firstValue = (...values) =>
  values.find((value) => value !== undefined && value !== null) ?? "";

export const takeUpExpenseJvNo = (bookdate) => {
  const [month, day, year] = String(bookdate || "").split("/");
  const parsedBookDate =
    month && day && year
      ? new Date(Number(year), Number(month) - 1, Number(day))
      : new Date(bookdate);

  if (Number.isNaN(parsedBookDate.getTime())) return "";

  return `${parsedBookDate.getFullYear()}-${String(
    parsedBookDate.getMonth() + 1
  ).padStart(2, "0")}-04`;
};

export const normalizeTakeUpExpensePayload = (response) => {
  const data =
    response?.data && !Array.isArray(response.data) && !response.entries
      ? response.data
      : response ?? {};
  const entries = normalizeJvEntries(
    firstArray(
      data.entries,
      data.jv_entries,
      data.jvEntries,
      data.rows,
      data.data,
      Array.isArray(data) ? data : undefined
    ),
    "take-up-expense"
  );

  return {
    entries,
    shareArray: firstArray(data.shareArray, data.share_array, data.shares),
    details: firstArray(data.details, data.dvd, data.dvds, data.dvdArray),
    particulars: firstValue(
      data.particulars,
      data.particular,
      data.meta?.particulars
    ),
    transferTakeup: firstValue(
      data.transferTakeup,
      data.transfer_takeup,
      "takeupexpense"
    ),
    message: firstValue(
      response?.message,
      data.message,
      "Take Up Expense extracted successfully."
    ),
    summary: data.summary,
  };
};

export const takeUpExpenseTotals = (rows) => jvEntryTotals(firstArray(rows));

export { money };
