import { makeDateFirstMonth } from "src/hooks/useDateFormat";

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

  // {
  //   name: "BusName",
  //   required: true,
  //   label: "Company",
  //   align: "left",
  //   field: "BusName",
  //   format: (val) => `${val}`,
  //   sortable: true,
  // },

  // {
  //   name: "BrLoc",
  //   required: true,
  //   label: "Branch Location",
  //   align: "left",
  //   field: "BrLoc",
  //   format: (val) => `${val}`,
  //   sortable: true,
  // },

  // {
  //   name: "bankname",
  //   required: true,
  //   label: "Bank Name",
  //   align: "left",
  //   field: "bankname",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },

  // {
  //   name: "bankbranch",
  //   required: true,
  //   label: "Bank Location",
  //   align: "left",
  //   field: "bankbranch",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },

  {
    name: "acctname",
    required: true,
    label: "Account Name",
    align: "left",
    field: "acctname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "acctnumber",
    required: true,
    label: "Account Number",
    align: "left",
    field: "acctnumber",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "accttype",
    required: true,
    label: "Account Type",
    align: "left",
    field: "accttype",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "BegBal",
    required: true,
    label: "Begining Balance",
    align: "left",
    field: "BegBal",
    format: (val) => `P ${val}`,
    sortable: true,
  },

  {
    name: "begbalsetupdate",
    required: true,
    label: "Begining Balance Update",
    align: "left",
    field: "begbalsetupdate",
    format: (val) => (val ? makeDateFirstMonth(val) : "-"),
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
