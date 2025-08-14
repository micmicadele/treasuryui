import { formatData } from "src/hooks/DataFormatter";
const { ParseCurrency, FullDate } = formatData();

export const pcv_columns = [
  {
    name: "No",
    required: true,
    label: "No.",
    align: /** @type {"left"} */ ("left"),
    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "pcvnum",
    required: true,
    label: "PCV No.",
    align: /** @type {"left"} */ ("left"),
    field: "pcvnum",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "pcvdate",
    required: true,
    label: "Date",
    align: /** @type {"left"} */ ("left"),
    field: "pcvdate",
    format: (val) => `${val ? FullDate(val) : ""}`,
    sortable: true,
  },
  {
    name: "payee",
    required: true,
    label: "Payee",
    align: /** @type {"left"} */ ("left"),
    field: "payee",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "pcvamount",
    required: true,
    label: "Amount",
    align: /** @type {"right"} */ ("right"),
    field: "pcvamount",
    format: (val) => `${val ? ParseCurrency(val) : ParseCurrency(0)}`,
    sortable: true,
  },
];
