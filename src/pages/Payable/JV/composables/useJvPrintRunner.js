import { useJVStore } from "src/stores/Payables/JV/jv-store";
import {
  JV_PRINT_POPUP_SIZE,
  PRINT_POPUP_OFFSET,
} from "src/constants/printDefaults";
import { usePrintPopup } from "./usePrintPopup";

const normalizeBrcode = (value) =>
  String(value?.branch_code ?? value?.brcode ?? value ?? "").trim();

const shouldPrintTransferSummary = ({ brcode, jvnumber }) =>
  ["003", "011"].includes(normalizeBrcode(brcode)) &&
  String(jvnumber ?? "").trim().endsWith("-05");

export const useJvPrintRunner = ({ danger }) => {
  const jvStore = useJVStore();
  const { getBlobErrorMessage, openPrintWindow, showPrintError, showPrintWindow } =
    usePrintPopup({ danger });

  const printJvForms = async (payload) => {
    const formData = {
      ...payload,
      jvnumber: payload.jvnumber || payload.jvNo,
      brcode: normalizeBrcode(payload.brcode),
    };

    const posx = Math.max(window.screenX + PRINT_POPUP_OFFSET, 0);
    const posy = Math.max(window.screenY + PRINT_POPUP_OFFSET, 0);
    const jvWindow = openPrintWindow(
      `JV_${formData.jvnumber}`,
      `${JV_PRINT_POPUP_SIZE},left=${posx},top=${posy}`
    );
    const jvDetailWindow = openPrintWindow(
      `JVDetail_${formData.jvnumber}`,
      `${JV_PRINT_POPUP_SIZE},left=0,top=0`
    );
    const jvTransferWindow = openPrintWindow(
      `JV_Transfer_${formData.jvnumber}`,
      `${JV_PRINT_POPUP_SIZE},left=0,top=${posy}`
    );
    const jvTransferSummaryWindow = shouldPrintTransferSummary(formData)
      ? openPrintWindow(
          `JV_Transfer_Summary_${formData.jvnumber}`,
          `${JV_PRINT_POPUP_SIZE},left=${posx},top=0`
        )
      : null;
    const jvArWindow = openPrintWindow(
      `JVUGP_${formData.jvnumber}`,
      `${JV_PRINT_POPUP_SIZE},left=100,top=${posy}`
    );

    // Main JV is required; optional forms close when their data does not exist.
    const printJobs = [
      {
        title: `JV_${formData.jvnumber}`,
        print: jvStore.printJV,
        popup: jvWindow,
        required: true,
        fallback: "Failed to print JV",
      },
      {
        title: `JVDetail_${formData.jvnumber}`,
        print: jvStore.printJvDetail,
        popup: jvDetailWindow,
        required: false,
        fallback: "Failed to print JV Detail",
      },
      {
        title: `JV_transfer1_${formData.jvnumber}`,
        print: jvStore.printJvDvTransfer,
        popup: jvTransferWindow,
        required: false,
        fallback: "Failed to print JV Transfer",
      },
      ...(shouldPrintTransferSummary(formData)
        ? [
            {
              title: `JV_transfer_summary_${formData.jvnumber}`,
              print: jvStore.printJvDvTransferSummary,
              popup: jvTransferSummaryWindow,
              required: false,
              fallback: "Failed to print JV Transfer Summary",
            },
          ]
        : []),
      {
        title: `JVUGP_${formData.jvnumber}`,
        print: jvStore.printJvAr,
        popup: jvArWindow,
        required: false,
        fallback: "Failed to print JV AR",
      },
    ];

    for (const job of printJobs) {
      try {
        const response = await job.print(formData);

        showPrintWindow(job.popup, job.title, response);
      } catch (error) {
        if (!job.required) {
          if (error?.response?.status === 404) {
            job.popup?.close?.();
            continue;
          }

          await showPrintError(job.popup, error, job.fallback);
          continue;
        }

        job.popup?.close?.();
        const message = await getBlobErrorMessage(error, job.fallback);

        danger(message);
      }
    }
  };

  return {
    printJvForms,
  };
};
