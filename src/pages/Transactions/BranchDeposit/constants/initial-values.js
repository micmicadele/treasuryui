import { transaction } from "src/router/Transactions/transactions.routes";
import useAuthStore from "src/stores/auth-user/auth-store";

const { getSessionStorage } = useAuthStore(); // Ensure the auth store is initialized

export const depositInitialValue = {
  brcode: "",
  acctcode: "",
  acctnumber: "",
  bankname: "",
  bankbranch: "",
  amount: "",
  collectiondate: "",
  depositdate: "",
  remarks: "",
  uploaded_by: getSessionStorage().EmpId,
  branch: "",
  files: [],
  removed_files: [],
  users: ["1348"],
  notification_type: 1,
};
