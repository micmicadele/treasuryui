import { jvEntryTotals, money, normalizeJvEntries } from "./jv-entry";

const firstArray = (...values) => {
  for (const value of values) {
    if (Array.isArray(value)) return value;
  }

  return [];
};

const firstValue = (...values) =>
  values.find((value) => value !== undefined && value !== null) ?? "";

export const isMainTakeUpSharingBranch = (branch) =>
  ["003", "001"].includes(String(branch || "").trim());

export const normalizeTakeUpSharingRows = (rows) =>
  normalizeJvEntries(firstArray(rows), "take-up-sharing");

export const normalizeTakeUpSharingPayload = (response) => {
  const data =
    response?.data && !Array.isArray(response.data) && !response.entries
      ? response.data
      : response ?? {};
  const entries = normalizeTakeUpSharingRows(
    firstArray(
      data.entries,
      data.jv_entries,
      data.jvEntries,
      data.rows,
      data.data,
      Array.isArray(data) ? data : undefined
    )
  );

  return {
    entries,
    shareArray: firstArray(data.shareArray, data.share_array, data.shares),
    details: normalizeTakeUpSharingRows(
      firstArray(data.details, data.dvd, data.dvds, data.dvdArray)
    ),
    particulars: firstValue(
      data.particulars,
      data.particular,
      data.meta?.particulars
    ),
    transferTakeup: firstValue(data.transferTakeup, data.transfer_takeup, "takeup"),
    message: firstValue(
      response?.message,
      data.message,
      "Take Up Sharing extracted successfully."
    ),
    summary: data.summary,
  };
};

export const takeUpSharingTotals = (rows) => ({
  debit: jvEntryTotals(firstArray(rows)).debit,
  credit: jvEntryTotals(firstArray(rows)).credit,
});

// Extraction keeps individual records. Only Apply JV groups posting accounts.
export const buildTakeUpSharingApplication = (payload) => {
  const grouped = new Map();
  for (const row of normalizeTakeUpSharingRows(payload.entries)) {
    const key = String(row.acctcode).trim();
    if (!grouped.has(key)) {
      grouped.set(key, { ...row, acctcode: key, debit: 0, credit: 0 });
    }
    const entry = grouped.get(key);
    entry.debit += Math.round(row.debit * 100);
    entry.credit += Math.round(row.credit * 100);
  }

  const entries = normalizeTakeUpSharingRows(
    [...grouped.values()]
      .filter((row) => row.debit !== 0 || row.credit !== 0)
      .map((row) => ({
        ...row,
        debit: row.debit / 100,
        credit: row.credit / 100,
        formattedDebit: undefined,
        formattedCredit: undefined,
        amounts: undefined,
      }))
  );
  const details = buildTakeUpSharingDetails(payload);

  return { ...payload, entries, details };
};

export const buildTakeUpSharingDetails = (payload) => {
  if (!payload) return [];
  const details = payload.details.map((row) => ({ ...row }));
  // Include balancing accounts without replacing individual expense records.
  const controls = normalizeTakeUpSharingRows(payload.entries).filter(
    (row) => !/^(90[1-7]|1000|1100)/.test(row.acctcode)
  );
  for (const row of controls) {
    details.push({ ...row, id: `takeup-control-${row.acctcode}` });
  }

  return normalizeTakeUpSharingRows(details);
};

export { money };
