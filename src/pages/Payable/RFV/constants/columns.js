export const columns = [
  {
    name: "No",
    required: true,
    label: "No",
    align: /** @type {"left"} */ ("left"),
    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "rfvnum",
    required: true,
    label: "RFV Number",
    field: "rfvnum",
    align: /** @type {"left"} */ ("left"),
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "brcode",
    required: true,
    label: "Branch Code",
    field: "brcode",
    align: /** @type {"left"} */ ("left"),
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "recipient",
    required: true,
    label: "Recipient",
    field: "recipient",
    align: /** @type {"left"} */ ("left"),
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "rfvdate",
    required: true,
    label: "RFVDate",
    field: "rfvdate",
    align: /** @type {"left"} */ ("left"),
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "actions",
    required: true,
    label: "Actions",
    align: /** @type {"left"} */ ("left"),
    field: "actions",
  },
];
export const addColumns = [
  {
    name: "acctcode",
    required: true,
    label: "Account Code",
    align: /** @type {"left"} */ ("left"),
    field: "acctcode",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "acctname",
    required: true,
    label: "Account Name",
    field: "acctname",
    align: /** @type {"left"} */ ("left"),
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "paidto",
    required: true,
    label: "Paid To",
    field: "paidto",
    align: /** @type {"left"} */ ("left"),
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "particulars",
    required: true,
    label: "particulars",
    field: "particulars",
    align: /** @type {"left"} */ ("left"),
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "tax",
    required: true,
    label: "ATC Code",
    align: /** @type {"left"} */ ("left"),
    field: "tax",
  },
  {
    name: "gross",
    required: true,
    label: "Gross",
    align: "right", // ✅ align right
    field: "gross",
    format: (val) =>
      val != null && !isNaN(val) ? Number(val).toFixed(2) : "0.00",
  },
  {
    name: "debit",
    required: true,
    label: "Debit",
    align: "right", // ✅ align right
    field: "debit",
    format: (val) =>
      val != null && !isNaN(val) ? Number(val).toFixed(2) : "0.00",
  },
  {
    name: "credit",
    required: true,
    label: "Credit",
    align: "right", // ✅ align right
    field: "credit",
    format: (val) =>
      val != null && !isNaN(val) ? Number(val).toFixed(2) : "0.00",
  },
  {
    name: "actions",
    required: true,
    label: "Actions",
    align: "center",
    field: "actions",
    format: (val) =>
      val != null && !isNaN(val) ? Number(val).toFixed(2) : "0.00",
  },
];
