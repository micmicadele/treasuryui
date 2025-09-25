import { useAuthStore } from "src/stores/auth-user/auth-store";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useNotify } from "src/hooks/useNotify";

export const useAction = (row = {}) => {
  const { getSessionStorage } = useAuthStore();
  const { getPrintData, printCheck, printForRelease, releaseCheck } =
    useCheckDVStore();
  const { pageLoading, showNotify } = useNotify();
  const handlePrint = async () => {
    pageLoading(true);
    const data = await getPrintData(row);
    pageLoading(false);
    if (typeof data !== "object") return showNotify("warning", "Query Error!");
    return await printCheck(JSON.stringify(data));
  };

  const handleRelease = async () => {
    try {
      if (row.CheckStatus > 0) {
        if (row.CheckStatus == 1)
          return showNotify("warning", "Check has been previously released.");
        if (row.CheckStatus == 2)
          return showNotify("warning", "Check has been previously cleared.");
        if (row.CheckStatus > 2)
          return showNotify("warning", "Check has been previously cancelled.");
      }

      pageLoading(true);
      const formdata = { ...row, empid: getSessionStorage()?.EmpId };
      const { message, status } = await releaseCheck(formdata);
      pageLoading(false);
      if (status == 401) return showNotify("warning", message);
      return showNotify("positive", message);
    } catch (e) {
      pageLoading(false);
    }
  };

  const handleForRelease = async () => {
    try {
      pageLoading(true);
      await printForRelease();
      pageLoading(false);
    } catch (e) {
      console.log(e);
      pageLoading(false);
    }
  };

  return { handlePrint, handleRelease, handleForRelease };
};
