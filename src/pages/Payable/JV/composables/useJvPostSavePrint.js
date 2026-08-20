import { useJvPrintRunner } from "./useJvPrintRunner";

export const useJvPostSavePrint = ({ danger }) => {
  const { printJvForms } = useJvPrintRunner({ danger });

  const printAfterSave = async ({ payload, empid }) =>
    printJvForms({
      jvnumber: payload.jvnumber || payload.jvNo,
      brcode: payload.brcode,
      empid,
    });

  return {
    printAfterSave,
  };
};
