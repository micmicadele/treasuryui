import { useNotificationStore } from "src/stores/notification-store/notification-store";
import { depositColumns } from "../constants/columns";
import { ref } from "vue";
import { useTransfromNotifData } from "./useTransfromNotifData";
import useAuthStore from "src/stores/auth-user/auth-store";

const { depositRequestData } = useTransfromNotifData();
const { getNotifDashboard } = useNotificationStore();
const { getSessionStorage } = useAuthStore();

export const useFetchNotif = () => {
  const responseData = ref([]);
  const columns = ref([]);
  const title = ref("");

  const notificationMessage = ["Do you want to approve this deposit request?"];

  const getNotification = async (id) => {
    console.log(id);

    const formData = {
      approver_id: getSessionStorage().EmpId,
      notification_type: id,
    };

    try {
      const response = await getNotifDashboard(formData);
      console.log("xxxxxx");
      console.log(response);
      console.log("xxxxxx");
      const handlers = {
        1: {
          columns: depositColumns,
          formatData: depositRequestData,
          title: "Deposit Requests",
        },
      };

      const handler = handlers[id];

      if (handler) {
        columns.value = handler.columns;
        responseData.value = handler.formatData(response);
        title.value = handler.title;
      } else {
        columns.value = [];
        responseData.value = [];
        title.value = "";
      }
    } catch (error) {
      console.error("Error fetching notification data:", error);
    }
  };

  return { getNotification, columns, responseData, title, notificationMessage };
};
