export const initval = {
  body: [],
  dmcmno: "Auto Generated",
  BrCode: null,
  PayCoBrCode: null,
  company: null,
  TransDate: null,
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
  particular: "ADVANCES - AFFIALIATED COMPANIES",
  monthly_due: null,
  amount: null,

  salary_deduction: false,
  debit: false,
  credit: false,
};

export const required_fields = {
  empname: "Memo For?",
  memotype: "Memo Type (Debit/Credit)?",
  empid: "SD?",
  reftype: "Reference Type?",
  refno: "Reference Number?",
  sign1: "Prepared by?",
  sign2: "Checked by?",
  sign3: "Approved by?",
};

export const balance_required_fields = {
  empname: "Please select name!",
  particular: "Please select advances type!",
  // dmcm_no: "Please enter memo number!",
  ornumber: "OR Number?",
  ordate: "OR Date?",
  oramount: "Amount?",
};
