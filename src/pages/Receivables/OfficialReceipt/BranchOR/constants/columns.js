export const bal_columns = [
  {
    name: "OrNumber",
    required: true,
    label: "OR #",
    align: "left",
    field: "OrNumber",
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
    name: "acctcode",
    required: true,
    label: "Code",
    align: "left",
    field: "acctcode",
    sortable: false,
  },
  {
    name: "acctname",
    required: true,
    label: "Account",
    align: "left",
    field: "acctname",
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
