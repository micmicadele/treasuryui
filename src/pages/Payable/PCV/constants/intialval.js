import useAuthStore from "src/stores/auth-user/auth-store";
const { getSessionStorage } = useAuthStore();
const user_details = getSessionStorage();

export const initval = {
  no: null,
  pcvnum: null,
  pcvamount: null,
  recipient: null,
  particular: null,
  brcode: null,
  posted: null,
  cancelled: null,
  printed: null,
  rrfnum: null,
  rfvnum: null,
  cfpnum: null,
  payee: null,
  paytin: null,
  preparedby: user_details.wname,
  auditedby: null,
  checkedby: null,
  approvedby: null,
};

export const tempval = {
  acctcode: null,
  acctname: null,
  gross: null,
  debit: null,
  credit: null,
};

export const required_fields = {
  pcvnum: null,
  pcvamount: 0,
  recipient: null,
  particular: null,
  brcode: null,
  posted: null,
  cancelled: null,
  printed: null,
  rrfnum: null,
  rfvnum: null,
  cfpnum: null,
  payee: null,
  paytin: null,
};
