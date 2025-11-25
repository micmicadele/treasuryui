import { api } from "src/boot/axios";

const prefix = "event";

export const bankUpdateApi = async (formData) => {
  const response = await api.post(`/${prefix}/bank-update`, formData);
  console.log(response);

  return response.data;
};
