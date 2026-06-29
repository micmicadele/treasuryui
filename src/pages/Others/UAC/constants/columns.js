export const menu_columns = [
  {
    name: "child_name",
    required: true,
    label: "Title",
    align: "left",
    field: "child_name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "child_code",
    required: true,
    label: "Code",
    align: "left",
    field: "child_code",
    format: (val) => `${val}`,
    sortable: true,
  },
];

export const branch_columns = [
  {
    name: "BrLoc",
    required: true,
    label: "Branch Name",
    align: "left",
    field: "BrLoc",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "BrCode",
    required: true,
    label: "Branch Code",
    align: "left",
    field: "BrCode",
    format: (val) => `${val}`,
    sortable: true,
  },
];
