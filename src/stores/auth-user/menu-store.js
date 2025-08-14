import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { checkData } from "src/hooks/useDataManipulation";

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

  const getMenu = async () => {
    try {
      const { data } = await api.get(`user/menu/treasury`);
      if (data.length <= 0) return [];

      return data.map((info, index) => {
        return {
          No: ++index,
          ParentName: checkData(info.parent_name),
          ChildName: checkData(info.child_name),
          ChildCode: info.child_code,
        };
      });
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const getMenuAccess = async (EmpId) => {
    const { data } = await api.get(`user/menu-access/${EmpId}/treasury`);
    return data;
  };

  const saveMenu = async (formdata) => {
    const { data } = await api.post(`user/menu`, formdata);
    return data;
  };

  return { getDashboard, getMenu, getMenuAccess, saveMenu };
});
