import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref } from "vue";
import { checkData } from "src/hooks/useDataManipulation";
import moment from "moment/moment";

export const useCheckDVStore = defineStore("check-dv-store", () => {
  const baseUrl = "check/prep";

  const status = ["pending", "released", "cleared", "cancelled", "cancelled"];

  const getDashboard = async (formdata) => {
    try {
      const { brcode, year } = formdata;
      const { data } = await api.get(`${baseUrl}/dashboard/${brcode}/${year}`);
      if (data.length <= 0) return [];
      return data.map((info, index) => {
        return {
          No: ++index,
          BrCode: info.BrCode,
          BrLoc: checkData(info.BrLoc),
          DVNumber: checkData(info.DVNumber),
          CheckNumber: checkData(info.CheckNumber),
          Bank: checkData(info.Bank),
          CheckDate: moment(info.CheckDate).format("MMMM DD, YYYY"),
          CheckAmount: checkData(parseFloat(info.CheckAmount)),
          status: status[parseInt(info.CheckStatus)],
        };
      });
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const getCheckData = async (formdata) => {
    try {
      const { data } = await api.get(`${baseUrl}/data`, { params: formdata });
      if (data && status == 200) return data;
      return data;
    } catch (e) {
      console.log(e);
      return {};
    }
  };

  return { getDashboard, getCheckData };
});
