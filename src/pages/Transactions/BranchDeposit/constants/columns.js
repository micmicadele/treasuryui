import { formatData } from "src/hooks/DataFormatter";
const format = formatData();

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
    label: "Account Name",
    align: "left",
    field: "bankname",
    format: (val) => `${val}`,
    sortable: true,
  },
  // {
  //   name: "bankbranch",
  //   required: true,
  //   label: "Bank Locatioin",
  //   align: "left",
  //   field: "bankbranch",
  //   format: (val) => `${val}`,
  //   sortable: true,
  // },

  {
    name: "acctcode",
    required: true,
    label: "Account Code",
    align: "left",
    field: "acctcode",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "amount",
    required: true,
    label: "Amount",
    align: "left",
    field: "amount",
    format: (val) => `${format.ParseCurrency(val)}`,
    sortable: true,
  },

  {
    name: "collectiondate",
    required: true,
    label: "Collection Date",
    align: "left",
    field: "collectiondate",
    format: (val) => `${format.FullDate(val)}`,
    sortable: true,
  },

  {
    name: "depositdate",
    required: true,
    label: "Deposit Date",
    align: "left",
    field: "depositdate",
    format: (val) => `${format.FullDate(val)}`,
    sortable: true,
  },
  {
    name: "remarks",
    required: true,
    label: "Remarks",
    align: "left",
    field: "remarks",
    format: (val) => `${val ?? ""}`,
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
