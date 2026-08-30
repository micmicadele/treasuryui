const firstValue = (...values) =>
  values.find((value) => value !== undefined && value !== null) ?? "";

export const money = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
  });

export const normalizeJvEntry = (
  row = {},
  index = 0,
  fallbackPrefix = "jv"
) => {
  const debit = Number(firstValue(row.debit, row.amounts?.debit, row.Debit, 0));
  const credit = Number(
    firstValue(row.credit, row.amounts?.credit, row.Credit, 0)
  );

  const acctcode = firstValue(
    row.acctcode,
    row.accountCode,
    row.account?.code,
    row.AccountCode
  );

  const acctname = firstValue(
    row.acctname,
    row.accountName,
    row.account?.name,
    row.AccountName
  );

  return {
    ...row,

    id: firstValue(row.id, row.recno, `${fallbackPrefix}-${index}`),

    acctcode,
    acctname,

    accountCode: acctcode,
    accountName: acctname,

    debit,
    credit,

    formattedDebit:
      debit === 0
        ? ""
        : firstValue(
            row.formattedDebit,
            row.amounts?.formatted_debit,
            money(debit)
          ),

    formattedCredit:
      credit === 0
        ? ""
        : firstValue(
            row.formattedCredit,
            row.amounts?.formatted_credit,
            money(credit)
          ),

    tags: row.tags || {},
  };
};

export const normalizeJvEntries = (rows = [], fallbackPrefix = "jv") =>
  (rows || []).map((row, index) =>
    normalizeJvEntry(row, index, fallbackPrefix)
  );

export const jvEntryTotals = (rows = []) => ({
  debit: (rows || []).reduce((sum, row) => sum + Number(row.debit || 0), 0),
  credit: (rows || []).reduce((sum, row) => sum + Number(row.credit || 0), 0),
});
