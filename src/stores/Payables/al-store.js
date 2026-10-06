import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "src/stores/auth-user/auth-store";
import { checkData } from "src/hooks/useDataManipulation";
import { formatData } from "src/hooks/DataFormatter";

export const useALStore = defineStore("alStore", () => {
  const { FullDate } = formatData();
  const getDashboard = async (formdata) => {
    try {
      const { data } = await api.get(`al/dashboard`, {
        params: formdata,
      });
      if (data.length <= 0) return [];
      return data.map((info) => {
        return {
          brcode: checkData(info.brcode),
          jvnum: info.jvnum,
          rfvnum: info.rfvnum,
          Preparedby: checkData(info.Preparedby),
          jvdate: info.jvdate ? FullDate(info.jvdate) : "",
          rfvdate: info.rfvdate ? FullDate(info.rfvdate) : "",
          status: info.Cancelled == 1 ? 2 : info.Posted == 1 ? 1 : 0,
        };
      });
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const getCOA = async (brcode) => {
    const { data } = await api.get(`al/coa/${brcode}`);
    if (data.length <= 0) return [];
    return data.map((info) => {
      return {
        label: info.cde + " | " + info.nme,
        value: info.cde,
        cde: info.cde,
        nme: info.nme,
      };
    });
  };

  const checkIfValid = async (formdata) => {
    const { rfvnum, brcode } = formdata;
    const { data } = await api.get(`al/check/${rfvnum}/${brcode}`);
    return data;
  };

  const getInitialData = async (formdata) => {
    const { rfvnum, brcode } = formdata;
    const { data } = await api.get(`al/initial-data/${rfvnum}/${brcode}`);
    return data;
  };

  const getALData = async (formdata) => {
    const user = useAuthStore().getSessionStorage();
    const { rfvnum, brcode, jvnum } = formdata;
    const { data } = await api.get(`al/get-data/${rfvnum}/${brcode}/${jvnum}`, {
      params: { selectedBranchCode: formdata.selectedBranchCode, editorEmpId: String(user?.EmpId ?? "").trim() || undefined },
    });
    return data;
  };

  const getParticulars = async () => {
    const { data } = await api.get(`al/particulars`);
    return data;
  };

  const printAL = async (formdata) => {
    const response = await api.post(`al/print-data`, formdata, {
      responseType: "blob",
      headers: {
        Accept: "application/pdf",
      },
    });

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    window.open(url, "al-printout", "width=1250,height=500,top=100,left=150");
  };

  const cancelAL = async (formData) => {
    const res = await api.post(`al/cancel`, formData);
    return res;
  };

  const saveForm = async (formdata) => {
    const user = useAuthStore().getSessionStorage();
    const { data } = await api.post(`al/save`, { ...formdata, editorEmpId: String(user?.EmpId ?? "").trim() || undefined });
    return data;
  };

  return {
    checkIfValid,
    getCOA,
    getDashboard,
    getInitialData,
    getParticulars,
    printAL,
    saveForm,
    cancelAL,
    getALData,
  };
});
