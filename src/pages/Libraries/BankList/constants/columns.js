export const columns = [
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
    name: "bankname",
    required: true,
    label: "Bank Name",
    align: "left",
    field: "bankname",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "bankinitial",
    required: true,
    label: "Bank Initial",
    align: "left",
    field: "bankinitial",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "id",
  },
];
