import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { checkData } from "src/hooks/useDataManipulation";
import useAuthStore from "../auth-user/auth-store";
import { useNotify } from "src/hooks/useNotify";
import moment from "moment/moment";

export const useCheckDVStore = defineStore("check-dv-store", () => {
  const { getSessionStorage } = useAuthStore();
  const { showNotify } = useNotify();
  const user = getSessionStorage();

  const baseUrl = "check/prep";
  const status = ["pending", "released", "cleared", "cancelled", "cancelled"];

  const getDashboard = async (formdata) => {
    try {
      const { data } = await api.get(`${baseUrl}/dashboard`, {
        params: formdata,
      });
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
          CheckStatus: parseInt(info.CheckStatus),
          Payee: checkData(info.Payee),
        };
      });
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const getBank = async (brcode) => {
    try {
      const { data } = await api.get(`${baseUrl}/banks/${brcode}`);
      return data;
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const getCheckData = async (formdata) => {
    try {
      const { data } = await api.get(`${baseUrl}/data`, { params: formdata });
      return data;
    } catch (e) {
      console.log(e);
      return {};
    }
  };

  const getPrintData = async (formdata) => {
    try {
      const { data } = await api.get(`${baseUrl}/print-data`, {
        params: formdata,
      });
      return data;
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const checkForm = async (formdata) => {
    const { data } = await api.get(`${baseUrl}/check-form`, {
      params: formdata,
    });
    return data;
  };

  const getDv = async (brcode, dvnumber) => {
    const { data } = await api.get(`${baseUrl}/dv/${brcode}/${dvnumber}`);
    return data;
  };

  const getDvPayees = async (brcode, dvnumber) => {
    const { data } = await api.get(`${baseUrl}/dv/payee/${brcode}/${dvnumber}`);
    return data;
  };

  const getTransmital = async () => {
    try {
      const { data } = await api.get(`${baseUrl}/transmit`);
      if (data.length <= 0) return [];
      return data.map((transmit) => {
        return {
          ...transmit,
          label:
            transmit.dvnumber +
            " ~ " +
            transmit.bank +
            " ~ " +
            transmit.brcode +
            " ~ " +
            transmit.checknumber +
            " ~ " +
            transmit.checkamount,
        };
      });
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const printCheck = async (formdata) => {
    const { data } = await api.post(
      `${baseUrl}/print`,
      { data: formdata },
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    window.open(url, "_blank", "width=1250,height=500,top=100,left=150");
  };

  const printTransmit = async () => {
    const { request, data } = await api.get(
      `${baseUrl}/print-transmit/${user.EmpId}`
    );

    if (data.status === 400) return showNotify("negative", data.message);
    let { responseURL: formurl } = request;
    if (formurl) {
      window.open(formurl, "_blank", "width=1250,height=500,top=100,left=150");
    }

    return await api.delete(`${baseUrl}/delete-transmit/${user.EmpId}`);
  };

  const printForRelease = async () => {
    const { request } = await api.get(`${baseUrl}/for-release`);

    let { responseURL: formurl } = request;
    if (formurl) {
      window.open(formurl, "_blank", "width=1250,height=500,top=100,left=150");
    }
  };

  const printCheckNew = async (formdata) => {
    const { data } = await api.post(`check/print/new`, formdata, {
      responseType: "blob",
      headers: {
        Accept: "application/pdf",
      },
    });

    if (status === 400) return showNotify("negative", data.message);

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    window.open(url, "_blank", "width=1250,height=500,top=100,left=150");
  };

  const getForRelease = async () => {
    const { data } = await api.get(`${baseUrl}/for-release/data`);
    return data;
  };

  const multipleRelease = async (formdata) => {
    const { data } = await api.post(`${baseUrl}/multiple-release`, formdata);
    return data;
  };

  const releaseCheck = async (formdata) => {
    const { data } = await api.post(`${baseUrl}/release`, formdata);
    return data;
  };

  const saveTransmit = async (formdata) => {
    const { data } = await api.post(`${baseUrl}/transmit`, formdata);
    return data;
  };

  const saveCheckPrep = async (formdata) => {
    const { data } = await api.post(`${baseUrl}/save`, formdata);
    return data;
  };

  const extractChecks = async (formdata) => {
    const response = await api.post(`${baseUrl}/extract`, {
      ...formdata,
      UserID: user?.EmpId,
    });
    return response;
  };

  return {
    checkForm,
    getDashboard,
    getForRelease,
    getDv,
    getBank,
    getCheckData,
    getPrintData,
    getTransmital,
    multipleRelease,
    printCheck,
    printCheckNew,
    printForRelease,
    printTransmit,
    releaseCheck,
    saveTransmit,
    saveCheckPrep,
    extractChecks,
    getDvPayees,
  };
});
