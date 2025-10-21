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
    name: "BankName",
    required: true,
    label: "Account Name",
    align: "left",
    field: "BankName",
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
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
    sortable: true,
  },

  {
    name: "Daily",
    required: true,
    label: "Daily Collections",
    align: "left",
    field: "Daily",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
    sortable: true,
  },

  {
    name: "intransitFundsReceived",
    required: true,
    label: "Fund Transfer Receipts",
    align: "left",
    field: "TotalIntransitReceivedFunds",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
    sortable: true,
  },

  {
    name: "disbursement",
    required: true,
    label: "Disbursement",
    align: "left",
    field: "TotalDV",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
    sortable: true,
  },

  {
    name: "BankBalance",
    required: true,
    label: "Bank Balance",
    align: "left",
    field: "BankBalance",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
    sortable: true,
  },

  {
    name: "intransitFunds",
    required: true,
    label: "Fund Transfer In Transit",
    align: "left",
    field: "TotalIntransitFunds",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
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
    name: "TotalReleasedCheck",
    required: true,
    label: "Release Checks",
    align: "left",
    field: "TotalReleasedCheck",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
    sortable: true,
  },

  // {
  //   name: "",
  //   required: true,
  //   label: "Adjusted Bank Balance",
  //   align: "left",
  //   field: "",
  //   format: (val) => ` ${val ?? ""}`,
  //   sortable: true,
  // },

  // {
  //   name: "action",
  //   required: true,
  //   label: "Action",
  //   align: "left",
  //   field: "uid",
  // },
];
