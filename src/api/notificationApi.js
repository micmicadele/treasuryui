import { api } from "src/boot/axios";

const prefix = "event";

export const notificationEventApi = async (formData) => {
  const response = await api.post(`/${prefix}/notification`, formData);
  console.log(response);
  return response.data;
};
