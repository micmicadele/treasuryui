import { defineStore } from "pinia";
import { api } from "src/boot/axios";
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
          jvnum: checkData(info.jvnum),
          rfvnum: checkData(info.rfvnum),
          Preparedby: checkData(info.Preparedby),
          jvdate: info.jvdate ? FullDate(info.jvdate) : "",
          rfvdate: info.rfvdate ? FullDate(info.rfvdate) : "",
          status: info.Posted == 1 ? 1 : info.Cancelled == 1 ? 2 : 0,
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

  const getParticulars = async () => {
    const { data } = await api.get(`al/particulars`);
    return data;
  };

  const printAL = async (formdata) => {
    const { request } = await api.get(`al/print-data`, {
      params: formdata,
    });

    const { responseURL: formurl } = request;
    if (formurl) {
      window.open(formurl, "_blank", "width=1250,height=500,top=100,left=150");
    }
  };

  const saveForm = async (formdata) => {
    const { data } = await api.post(`al/save`, formdata);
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
  };
});
