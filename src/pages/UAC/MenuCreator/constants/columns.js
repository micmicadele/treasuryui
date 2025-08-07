export const menu_columns = [
  {
    name: "menu_title",
    required: true,
    label: "Title",
    align: "left",
    field: "menu_title",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "menu_code",
    required: true,
    label: "Code",
    align: "left",
    field: "menu_code",
    format: (val) => `${val}`,
    sortable: true,
  },
];

export const branch_columns = [
  {
    name: "brloc",
    required: true,
    label: "Branch Name",
    align: "left",
    field: "brloc",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "brcode",
    required: true,
    label: "Branch Code",
    align: "left",
    field: "brcode",
    format: (val) => `${val}`,
    sortable: true,
  },
];
