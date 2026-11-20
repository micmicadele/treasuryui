export const account_columns = [
  {
    name: "acctcode",
    required: true,
    label: "Accounts",
    align: "left",
    field: "acctcode",
  },
  {
    name: "action",
    label: "Action",
    align: "right",
    field: "action",
  },
];

export const data_columns = [
  {
    required: true,
    align: "left",
  },
  {
    name: "code",
    required: true,
    label: "Account",
    align: "left",
    field: "code",
  },
];

export const detail_columns = [
  {
    name: "dvnumber",
    required: true,
    label: "Ref No",
    align: "left",
    field: "dvnumber",
    val: (val) => ` ${val ?? "-"}`,
  },
  {
    name: "dvdate",
    required: true,
    label: "Ref Date",
    align: "left",
    field: "dvdate",
    val: (val) => ` ${val ?? "-"}`,
  },
  {
    name: "refdoc",
    required: true,
    label: "Doc No",
    align: "left",
    field: "refdoc",
    val: (val) => ` ${val ?? "-"}`,
  },
  {
    name: "particulars",
    required: true,
    label: "Particulars",
    align: "left",
    field: "particulars",
    val: (val) => ` ${val ?? "-"}`,
  },
  {
    name: "debit",
    required: true,
    label: "Debit",
    align: "right",
    field: "debit",
    val: (val) => ` ${+val > 0 ? val : "-"}`,
  },
  {
    name: "credit",
    required: true,
    label: "Credit",
    align: "right",
    field: "credit",
    val: (val) => ` ${+val > 0 ? val : "-"}`,
  },
];
