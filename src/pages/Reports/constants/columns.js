export const columns = [
  {
    name: "No",
    required: true,
    label: "No",

    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "rfvnum",
    required: true,
    label: "RFV Number",
    field: "rfvnum",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "brcode",
    required: true,
    label: "Branch Code",
    field: "brcode",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "recipient",
    required: true,
    label: "Recipient",
    field: "recipient",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    field: "uid",
  },
];
