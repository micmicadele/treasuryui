import { makeDateFirstMonth } from "src/hooks/useDateFormat";

export const bal_columns = [
  {
    name: "dvnumber",
    required: true,
    label: "DV #",
    align: "left",
    field: "dvnumber",
    sortable: false,
  },
  {
    name: "BrLoc",
    required: true,
    label: "Branch",
    align: "left",
    field: "BrLoc",
    sortable: false,
  },
  {
    name: "dvdate",
    required: true,
    label: "DV Date",
    align: "left",
    field: "dvdate",
    sortable: false,
    format: (val) => ` ${makeDateFirstMonth(val)}`,
  },
  {
    name: "payee",
    required: true,
    label: "Payee",
    align: "left",
    field: "payee",
    sortable: false,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "center",
    field: "action",
    sortable: false,
  },
];

export const form_columns = [
  {
    name: "accountcode",
    required: true,
    label: "Code",
    align: "left",
    field: "accountcode",
    sortable: false,
  },
  {
    name: "accountname",
    required: true,
    label: "Account",
    align: "left",
    field: "accountname",
    sortable: false,
  },
  {
    name: "debit",
    required: true,
    label: "Debit",
    align: "right",
    field: "debit",
    sortable: false,
    format: (val) => ` ${val ?? "-"}`,
  },
  {
    name: "credit",
    required: true,
    label: "Credit",
    align: "right",
    field: "credit",
    sortable: false,
    format: (val) => ` ${val ?? "-"}`,
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "center",
    field: "action",
    sortable: false,
  },
];
