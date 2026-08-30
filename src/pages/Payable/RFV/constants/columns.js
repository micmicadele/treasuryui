export const columns = [
  {
    name: "No",
    required: true,
    label: "No",
    align: /** @type {"left"} */ ("left"),
    field: "No",
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },

  {
    name: "rfvnum",
    required: true,
    label: "RFV Number",
    field: "rfvnum",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "brname",
    required: true,
    label: "Branch",
    field: "brname",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "recipient",
    required: true,
    label: "Recipient",
    field: "recipient",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "rfvdate",
    required: true,
    label: "RFVDate",
    field: "rfvdate",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "posted",
    required: true,
    label: "Posted",
    align: "left",
    field: "posted",
    format: (val) => (val == 1 ? "Posted" : "Pending"),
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
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },

  {
    name: "acctname",
    required: true,
    label: "Account Name",
    field: "acctname",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "paidto",
    required: true,
    label: "Paid To",
    field: "paidto",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "particulars",
    required: true,
    label: "Particulars",
    field: "particulars",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "atc_code",
    required: true,
    label: "ATC Code",
    align: /** @type {"left"} */ ("left"),
    field: "atc_code",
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

export const variousPayeeColumns = [
  {
    name: "payee",
    required: true,
    label: "Payee",
    align: "left",
    field: "payee",
    sortable: false,
  },
  {
    name: "tin",
    required: true,
    label: "TIN",
    align: "left",
    field: "tin",
    sortable: false,
  },
  {
    name: "amount",
    required: true,
    label: "Amount",
    align: "right",
    field: "amount",
    sortable: false,
    format: (val) =>
      val != null && !isNaN(val) ? Number(val).toFixed(2) : "0.00",
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "center",
    field: "action",
  },
];
export const replenishCol = [
  {
    name: "rfvnum",
    label: "RFV Number",
    field: "rfvnum",
    align: "center",
    sortable: true,
  },
  {
    name: "rfvdate",
    label: "RFV Date",
    field: "rfvdate",
    align: "center",
    format: (val) => new Date(val).toLocaleDateString(),
    sortable: true,
  },
  {
    name: "vatable",
    label: "Vatable",
    field: "vatable",
    align: "center",
    format: (val) => (val == 1 ? "Yes" : "No"),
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
export const accountCol = [
  {
    name: "acctcode",
    required: true,
    label: "Account Code",
    align: /** @type {"left"} */ ("left"),
    field: "acctcode",
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "acctname",
    required: true,
    label: "Account Name",
    field: "acctname",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "tin",
    required: true,
    label: "TIN",
    align: /** @type {"left"} */ ("left"),
    field: "tin",
  },
  {
    name: "paidto",
    required: true,
    label: "Paid To",
    field: "paidto",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "details",
    required: true,
    label: "Particulars",
    field: "details",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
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
];
