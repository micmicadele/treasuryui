import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { checkData } from "src/hooks/useDateManipulation";

export const useMenuStore = defineStore("menu-store", () => {
  const getDashboard = async () => {
    const { data } = await api.get(`user/dashboard/info`);
    if (data.length <= 0) return [];

    return data.map((info, index) => {
      return {
        No: ++index,
        EmpId: info.EmpId,
        Name: checkData(info.first_name) + " " + checkData(info.last_name),
        Role: checkData(info.role),
        status: parseInt(info.status) == 1 ? "active" : "inactive",
      };
    });
  };

  return { getDashboard };
});
