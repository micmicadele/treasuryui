import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
const { approveDeposit } = useDepositStore();

export const useNotifiActions = (responseData) => {
  const { getSessionStorage } = useAuthStore();
  const { success, danger } = useNotify();
  const removeRowData = (key, value) => {
    const selectedIndex = responseData.value.findIndex(
      (row) => row[key] == value
    );
    if (selectedIndex !== -1) {
      responseData.value.splice(selectedIndex, 1);
    }
  };

  const approveDepositRequest = async (
    transaction_id,
    confirm,
    amount = null
  ) => {
    if (confirm) {
      try {
        const formData = {
          id: transaction_id,
          approved_by: getSessionStorage()?.EmpId,
          amount,
        };

        const response = await approveDeposit(formData);

        if (response.status === 200) {
          removeRowData("uid", formData.id);
          success("Deposit request approved successfully.");
        } else {
          danger("Failed to approve deposit request.");
        }
      } catch (error) {
        console.log(error);

        danger(error?.response?.data?.message || "An error occurred.");
      }
    }
  };

  return { approveDepositRequest };
};
