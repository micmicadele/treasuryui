export const initval = {
  body: [],
  dmcm_no: null,
  brcode: null,
  PayCoBrCode: null,
  company: null,
  FirstDueDate: null,
  memoType: null,
  name: null,
  empid: null,
  division: null,
  department: null,
  reference: null,
  remarks: null,
  sd: false,
  debit: false,
  credit: false,
  AdvNumber: null,
};

export const balance_init = {
  empid: null,
  descript: null,
  empname: null,
  particular: null,
  ornumber: null,
  ordate: null,
  amountbal: null,
  oramount: null,
  remarks: null,
  loan: null,
  monthly_due: null,
  amountpaid: null,
  pdate: null,
};

export const tempval = {
  no: null,
  particular: null,
  monthly_due: null,
  amount: null,

  salary_deduction: false,
  debit: false,
  credit: false,
};

export const required_fields = {
  name: "Memo For?",
  memoType: "Memo Type?",
  ref_type: "Reference Type?",
  refno: "Reference Number?",
  preparedby: "Prepared by?",
  checkedby: "Checked by?",
  approvedby: "Approved by?",
};

export const balance_required_fields = {
  empname: "Please select name!",
  particular: "Please select advances type!",
  // dmcm_no: "Please enter memo number!",
  ornumber: "OR Number?",
  ordate: "OR Date?",
  oramount: "Amount?",
};
