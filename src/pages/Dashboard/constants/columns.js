import { formatData } from "src/hooks/DataFormatter";

const { ParseCurrency } = formatData();
export const columns = [
  // {
  //   name: "No",
  //   required: true,
  //   label: "No",
  //   align: "left",
  //   field: "No",
  //   format: (val) => ` ${val ?? ""}`,
  //   sortable: true,
  // },

  {
    name: "BranchName",
    required: true,
    label: "Branch Name",
    align: "left",
    field: "BranchName",
    format: (val) => ` ${val ?? ""}`,
    sortable: true,
  },

  {
    name: "BankName",
    required: true,
    label: "Account Name",
    align: "left",
    field: "BankName",
    format: (val) => ` ${val ?? ""}`,
    sortable: true,
  },

  {
    name: "AcctNum",
    required: true,
    label: "Account Number",
    align: "left",
    field: "AcctNum",
    format: (val) => ` ${val ?? ""}`,
    sortable: true,
  },
  {
    name: "AcctCode",
    required: true,
    label: "Account Code",
    align: "left",
    field: "AcctCode",
    format: (val) => ` ${val ?? ""}`,
    sortable: true,
  },

  {
    name: "BegBal",
    required: true,
    label: "Actual Begining Balance",
    align: "left",
    field: "BegBal",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  {
    name: "Daily",
    required: true,
    label: "Daily Collections",
    align: "left",
    field: "Daily",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  {
    name: "intransitFundsReceived",
    required: true,
    label: "Fund Transfer Receipts",
    align: "left",
    field: "TotalIntransitReceivedFunds",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  {
    name: "disbursement",
    required: true,
    label: "Disbursement",
    align: "left",
    field: "TotalDV",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  {
    name: "BankBalance",
    required: true,
    label: "Bank Balance",
    align: "left",
    field: "BankBalance",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  {
    name: "intransitFunds",
    required: true,
    label: "Fund Transfer In Transit",
    align: "left",
    field: "TotalIntransitFunds",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  // {
  //   field: "",
  //   required: true,
  //   label: "Ref. Sch.",
  //   align: "left",
  //   field: "",
  //   format: (val) => ` ${val ?? ""}`,
  //   sortable: true,
  // },

  {
    name: "TotalForReleaseCheck",
    required: true,
    label: "Scheduled Release Checks",
    align: "left",
    field: "TotalForReleaseCheck",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  {
    name: "TotalReleasedCheck",
    required: true,
    label: "Release Checks",
    align: "left",
    field: "TotalReleasedCheck",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  {
    name: "AdjustedBalance",
    required: true,
    label: "Adjusted Bank Balance",
    align: "left",
    field: "AdjustedBalance",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },

  // {
  //   name: "action",
  //   required: true,
  //   label: "Action",w
  //   align: "left",
  //   field: "uid",
  // },
];

export const disbursementColumn = [
  {
    name: "No",
    required: true,
    label: "No",
    align: "left",
    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "checkamount",
    required: true,
    label: "Amount",
    align: "left",
    field: "checkamount",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency("0")}`,
    sortable: true,
  },
  {
    name: "checkdate",
    required: true,
    label: "Date",
    align: "left",
    field: "checkdate",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "dvnumber",
    required: true,
    label: "DVNumber",
    align: "left",
    field: "dvnumber",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },

  {
    name: "checknumber",
    required: true,
    label: "Check Number",
    align: "left",
    field: "checknumber",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },

  {
    name: "particulars",
    required: true,
    label: "Particulars",
    align: "left",
    field: "particulars",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
];

export const fundReceiptColumns = [
  ...disbursementColumn,

  {
    name: "from_acctname",
    required: true,
    label: "From",
    align: "left",
    field: "from_acctname",
  },
];
export const releasedCheckColumns = [
  ...disbursementColumn,

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "checknumber",
  },
];
export const fundTransitColumns = [
  ...disbursementColumn,

  {
    name: "acctcode",
    required: true,
    label: "Account Code",
    align: "left",
    field: "acctcode",
  },

  {
    name: "toacctname",
    required: true,
    label: "Forward To",
    align: "left",
    field: "to_acctname",
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "checknumber",
  },
];
