const HANDOFF_TARGETS = {
  dv: "sidr:handoff:dv",
  jv: "sidr:handoff:jv",
};

// Pick where to temporarily remember selected SIDR rows.
const getStorageKey = (target) => HANDOFF_TARGETS[target] || null;

// Join selected values without repeating the same text.
export const uniqueSidrValues = (rows, key) => [
  ...new Set(
    rows
      .map((row) => String(row[key] || "").trim())
      .filter((value) => value !== "")
  ),
];

// Keep only the SIDR details needed when making a JV or DV.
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

// Safely read saved rows, even if the saved browser data is broken.
const parseRows = (value) => {
  try {
    const rows = JSON.parse(value || "[]");

    return Array.isArray(rows) ? normalizeSidrHandoffRows(rows) : [];
  } catch (error) {
    return [];
  }
};

// Remember selected SIDR rows until the JV or DV form opens.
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

// Forget old selected rows after they are used.
export const clearSidrHandoff = (target) => {
  const storageKey = getStorageKey(target);

  if (!storageKey) {
    return;
  }

  localStorage.removeItem(storageKey);
};

// Get the selected SIDR rows for the JV or DV form.
export const readSidrHandoff = (target) => {
  const storageKey = getStorageKey(target);

  if (!storageKey) {
    return [];
  }

  return parseRows(localStorage.getItem(storageKey));
};
