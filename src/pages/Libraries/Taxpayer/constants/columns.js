import { makeDateFirstMonth } from "src/hooks/useDateFormat";

export const columns = [
  {
    name: "TIN",
    required: true,
    label: "TIN #",
    align: "left",
    field: "TIN",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "RegName",
    required: true,
    label: "Registered Name",
    align: "left",
    field: "RegName",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Individual",
    required: true,
    label: "Type",
    align: "left",
    field: "Individual",
    sortable: true,
  },
  {
    name: "vat",
    required: true,
    label: "Vatable",
    align: "left",
    field: "vat",
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "uid",
  },
];
