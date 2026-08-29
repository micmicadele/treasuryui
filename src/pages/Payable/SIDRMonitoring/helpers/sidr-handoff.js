const HANDOFF_TARGETS = {
  dv: "sidr:handoff:dv",
  jv: "sidr:handoff:jv",
};

const getStorageKey = (target) => HANDOFF_TARGETS[target] || null;

export const uniqueSidrValues = (rows, key) => [
  ...new Set(
    rows
      .map((row) => String(row[key] || "").trim())
      .filter((value) => value !== "")
  ),
];

export const normalizeSidrHandoffRows = (rows = []) =>
  rows.map((row) => ({
    brcode: String(row.brcode ?? "").trim(),
    transnum: String(row.transnum ?? "").trim(),
    transdate: row.transdate,
    entrydate: row.entrydate,
    referencedoc: row.referencedoc,
    referencenum: row.referencenum,
    tin: row.tin,
    supplier: row.supplier,
    particulars: row.particulars,
    amount: row.amount,
    jvnumber: row.jvnumber,
    dvnumber: row.dvnumber,
    history: row.history || null,
  }));

const parseRows = (value) => {
  try {
    const rows = JSON.parse(value || "[]");

    return Array.isArray(rows) ? normalizeSidrHandoffRows(rows) : [];
  } catch (error) {
    return [];
  }
};

export const saveSidrHandoff = (target, rows, history = null) => {
  const storageKey = getStorageKey(target);

  if (!storageKey) {
    return;
  }

  const normalizedRows = normalizeSidrHandoffRows(rows).map((row) => ({
    ...row,
    history: history || row.history || null,
  }));

  localStorage.setItem(storageKey, JSON.stringify(normalizedRows));
};

export const clearSidrHandoff = (target) => {
  const storageKey = getStorageKey(target);

  if (!storageKey) {
    return;
  }

  localStorage.removeItem(storageKey);
};

export const readSidrHandoff = (target) => {
  const storageKey = getStorageKey(target);

  if (!storageKey) {
    return [];
  }

  return parseRows(localStorage.getItem(storageKey));
};
