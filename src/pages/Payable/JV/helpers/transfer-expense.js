const HO_TRANSFER_BRANCHES = ["003"];

export const isHoTransferBranch = (branch) =>
  HO_TRANSFER_BRANCHES.includes(String(branch || "").trim());

export const transferShareBranches = [
  "004",
  "005",
  "009",
  "010",
  "011",
  "018",
  "019",
  "020",
  "021",
];

export const moneyValue = (value) => Number(Number(value || 0).toFixed(2));

export const transferRecno = (number) => `transfer-detail-${number}`;

const visibleTransferEntry = (recno, accountCode, accountName) => ({
  id: transferRecno(recno),
  accountCode,
  accountName,
  debit: "",
  credit: "",
});

const hasTransferEntryAmount = (entry = {}) =>
  Number(entry.debit || 0) > 0 || Number(entry.credit || 0) > 0;

const LOCAL_TRANSFER_ENTRY_DEFINITIONS = [
  [1, "100 900-03", "ADVANCES TO EGMPC LIPA"],
  [2, "900 000", "HEAD OFFICE EXPENSE"],
  [3, "1000 000", "EXECUTIVE EXPENSE"],
  [4, "1100 000", "CENTRAL DEPARTMENT EXPENSE"],
];

const HO_TRANSFER_ENTRY_DEFINITIONS = [
  [1, "400 400-31", "MISCELLANEOUS INCOME - MANAGEMENT FEE"],
  [9, "901 100", "FINANCE DEPARTMENT"],
  [10, "902 100", "MARKETING DEPARTMENT"],
  [11, "903 100", "ADMINISTRATION DEPARTMENT"],
  [12, "904 100", "HUMAN RESOURCE/PERSONNEL DEPARTMENT"],
  [13, "905 100", "MANAGEMENT INFORMATION SYSTEM DEPARTMENT"],
  [14, "906 100", "OFFICE OF THE PRESIDENT"],
  [15, "907 100", "CREMATORY BRANCH 907"],
  [16, "1000 000", "EXECUTIVE EXPENSE"],
  [17, "1100 000", "CENTRAL DEPARTMENT EXPENSES"],
];

const transferExpenseTemplateEntries = (branch) => {
  const definitions = isHoTransferBranch(branch)
    ? HO_TRANSFER_ENTRY_DEFINITIONS
    : LOCAL_TRANSFER_ENTRY_DEFINITIONS;

  return definitions.map(([recno, accountCode, accountName]) =>
    visibleTransferEntry(recno, accountCode, accountName)
  );
};

const distributeTransferShare = ({ branch, jvNo, expense, netAmount }) => {
  if (isHoTransferBranch(branch)) {
    let remainingDebit = netAmount;
    let remainingCredit = 0;
    const fixedDebitShare = Number(
      (netAmount / transferShareBranches.length).toFixed(2)
    );

    return transferShareBranches.map((brcode, index) => {
      const debit =
        index === transferShareBranches.length - 1
          ? Number(remainingDebit.toFixed(2))
          : fixedDebitShare;
      const credit =
        index === transferShareBranches.length - 1
          ? Number(remainingCredit.toFixed(2))
          : 0;

      remainingDebit -= debit;
      remainingCredit -= credit;

      return {
        source: branch,
        brcode,
        jvnumber: jvNo,
        acctcode: expense.accountCode,
        acctname: expense.accountName,
        debit: debit.toFixed(2),
        credit: credit.toFixed(2),
      };
    });
  }

  return [
    {
      source: branch,
      brcode: "003",
      jvnumber: jvNo,
      acctcode: expense.accountCode,
      acctname: expense.accountName,
      debit: netAmount,
      credit: 0,
    },
  ];
};

const groupTransferExpenses = (expenses) => {
  const accounts = new Map();
  expenses.forEach((expense) => {
    const accountCode = String(expense.accountCode || expense.acctcode || "").trim();
    if (!/^(90[1-7]|1000|1100)/.test(accountCode)) return;
    const row = accounts.get(accountCode) || {
      accountCode,
      accountName: expense.accountName || expense.acctname || "",
      debit: 0,
      credit: 0,
    };
    row.debit = moneyValue(row.debit + Number(expense.debit || 0));
    row.credit = moneyValue(row.credit + Number(expense.credit || 0));
    accounts.set(accountCode, row);
  });
  return [...accounts.values()].filter((row) => row.debit !== 0 || row.credit !== 0);
};

// Legacy details reverse the two totals separately, retaining both sides.
export const buildTransferExpenseDetails = (expenses) =>
  groupTransferExpenses(expenses).map((expense, index) => ({
    id: transferRecno(index + 1),
    accountCode: expense.accountCode,
    accountName: expense.accountName,
    taxpayer: "",
    tin: "",
    particulars: "",
    gross: "",
    debit: expense.credit,
    credit: expense.debit,
  }));

export const buildTransferExpensePayload = ({ expenses, branch, jvNo }) => {
  const entries = transferExpenseTemplateEntries(branch);
  const shareArray = [];
  const details = buildTransferExpenseDetails(expenses);
  const totals = {
    total9: 0,
    total10: 0,
    total11: 0,
    total91: 0,
    total92: 0,
    total93: 0,
    total94: 0,
    total95: 0,
    total96: 0,
    total97: 0,
    total10x: 0,
    total11x: 0,
  };

  groupTransferExpenses(expenses).forEach((expense) => {
    const accountCode = String(expense.accountCode || "");
    const debit = Number(expense.debit || 0);
    const credit = Number(expense.credit || 0);
    const netAmount = debit - credit;
    const department = accountCode.substring(0, 3);
    const group = accountCode.substring(0, 4);

    if (department === "901") totals.total91 += netAmount;
    else if (department === "902") totals.total92 += netAmount;
    else if (department === "903") totals.total93 += netAmount;
    else if (department === "904") totals.total94 += netAmount;
    else if (department === "905") totals.total95 += netAmount;
    else if (department === "906") totals.total96 += netAmount;
    else if (department === "907") totals.total97 += netAmount;
    else if (group === "1000") totals.total10x += netAmount;
    else if (group === "1100") totals.total11x += netAmount;
    else return;

    if (accountCode.substring(0, 2) === "90") totals.total9 += netAmount;
    if (accountCode.substring(0, 2) === "10") totals.total10 += netAmount;
    if (accountCode.substring(0, 2) === "11") totals.total11 += netAmount;

    shareArray.push(...distributeTransferShare({
      branch, jvNo, expense, netAmount: moneyValue(netAmount),
    }));
  });

  if (!isHoTransferBranch(branch)) {
    entries[0].debit = moneyValue(
      totals.total9 + totals.total10 + totals.total11
    );
    entries[1].credit = moneyValue(totals.total9);
    entries[2].credit = moneyValue(totals.total10);
    entries[3].credit = moneyValue(totals.total11);
  } else {
    entries[1].credit = moneyValue(totals.total91);
    entries[2].credit = moneyValue(totals.total92);
    entries[3].credit = moneyValue(totals.total93);
    entries[4].credit = moneyValue(totals.total94);
    entries[5].credit = moneyValue(totals.total95);
    entries[6].credit = moneyValue(totals.total96);
    entries[7].credit = moneyValue(totals.total97);
    entries[8].credit = moneyValue(totals.total10x);
    entries[9].credit = moneyValue(totals.total11x);

    if (shareArray.length > 0) {
      entries[0].debit = transferShareBranches.reduce((sum, brcode) => {
        const branchShare = shareArray
          .filter((share) => share.brcode === brcode)
          .reduce(
            (branchSum, share) =>
              branchSum + Number(share.debit || 0) - Number(share.credit || 0),
            0
          );

        return sum + Number(branchShare.toFixed(2));
      }, 0);
    }
  }

  // Summarize the same net-per-account rows displayed in the preview.
  // Retain separate debit/credit sides when different expense accounts offset,
  // so grouping does not change the totals after Apply JV.
  const preview = buildTransferExpensePreview({ expenses, branch });
  entries.forEach((entry) => { entry.debit = 0; entry.credit = 0; });
  preview.forEach((row) => {
    let code = row.accountCode;
    if (row.id !== 'transfer-preview-counterpart') {
      if (isHoTransferBranch(branch)) {
        if (code.startsWith('90')) code = `${code.substring(0, 3)} 100`;
        else code = code.startsWith('1000') ? '1000 000' : '1100 000';
      } else {
        code = code.startsWith('90') ? '900 000'
          : code.startsWith('1000') ? '1000 000' : '1100 000';
      }
    }
    const entry = entries.find((item) => item.accountCode === code);
    if (entry) {
      entry.debit = moneyValue(Number(entry.debit) + Number(row.debit || 0));
      entry.credit = moneyValue(Number(entry.credit) + Number(row.credit || 0));
    }
  });

  return {
    entries: entries.filter(hasTransferEntryAmount),
    shareArray,
    details,
  };
};

// Expand the transfer into its expense reversals plus the existing transfer
// counterpart. Do not add the grouped expense controls again: the details
// already represent those credits/debits.
export const buildTransferExpensePreview = ({ expenses, branch }) => {
  const details = buildTransferExpenseDetails(expenses).map((row) => {
    const netCents = Math.round(Number(row.credit || 0) * 100)
      - Math.round(Number(row.debit || 0) * 100);
    return {
      ...row,
      debit: netCents < 0 ? -netCents / 100 : 0,
      credit: netCents > 0 ? netCents / 100 : 0,
    };
  });
  const transferCents = details.reduce(
    (sum, row) => sum + Math.round(Number(row.credit || 0) * 100)
      - Math.round(Number(row.debit || 0) * 100),
    0
  );
  if (transferCents === 0) return details;

  const counterpart = transferExpenseTemplateEntries(branch)[0];
  return [
    ...details,
    {
      ...counterpart,
      id: 'transfer-preview-counterpart',
      debit: transferCents > 0 ? transferCents / 100 : 0,
      credit: transferCents < 0 ? -transferCents / 100 : 0,
    },
  ];
};