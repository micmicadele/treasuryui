import { useNotify } from "src/hooks/useNotify";
import { useCheckStore } from "src/stores/check-store/check-store";

export const useChecksAction = (bankRows, tableRows, selectedRow) => {
  const { updateCheck, getCheckReceiver } = useCheckStore();
  const { success, danger } = useNotify();

  const getIndexByCheckNumber = (checknumber, table, key) => {
    return table.value.findIndex((item) => item[key] == checknumber);
  };

  const removeSelectedRow = (index, table) => {
    table.value.splice(index, 1);
  };

  const restructureRowData = (table) => {
    return table.value.map((row, index) => ({
      ...row,
      No: ++index,
    }));
  };

  const updateBankRowTotals = (bankIndex, amount, field, operation) => {
    if (operation === "add") {
      bankRows.value[bankIndex][field] += parseFloat(amount);
    } else if (operation === "subtract") {
      bankRows.value[bankIndex][field] -= parseFloat(amount);
    }
  };

  const releaseCheck = async (row) => {
    try {
      const checkStatus = 2; // Status for Released Checks
      // const response = await updateCheck(
      //   confirmationData.selectedCheck.checknumber,
      //   checkStatus
      // );

      //remove check from table
      const selectedTableIndex = getIndexByCheckNumber(
        row.checknumber,
        tableRows,
        "checknumber"
      );

      removeSelectedRow(selectedTableIndex, tableRows);

      if (row.particulars.includes("FUND TRANSFER")) {
        const formData = {
          dvnumber: row.dvnumber,
          brcode: row.brcode,
        };

        // const result = await checkStore.getCheckReceiver(formData);
        // console.log(result);
        // if (result.status === 200) {
        // }

        const selectedBankIndex = getIndexByCheckNumber(
          row.accountnumber,
          bankRows,
          "AcctNum"
        );
        const newIntransitTotal =
          parseFloat(bankRows.value[selectedBankIndex].TotalIntransitFunds) +
          parseFloat(row.checkamount);
        console.log("newIntransitTotal:", newIntransitTotal);
        bankRows.value[selectedBankIndex].TotalIntransitFunds =
          newIntransitTotal;
      } else {
        const selectedBankIndex = getIndexByCheckNumber(
          row.accountnumber,
          bankRows,
          "AcctNum"
        );

        console.log(row.checkamount);
        console.log(bankRows.value[selectedBankIndex].TotalDV);

        const newDVTotal =
          parseFloat(bankRows.value[selectedBankIndex].TotalDV) +
          parseFloat(row.checkamount);
        console.log("newDVTotal:", newDVTotal);

        //to update selectedRow reactive object

        const newReleaseCheckTotal =
          parseFloat(selectedRow.total) - parseFloat(row.checkamount);
        selectedRow.total = newReleaseCheckTotal;

        bankRows.value[selectedBankIndex].TotalReleasedCheck =
          newReleaseCheckTotal;

        bankRows.value[selectedBankIndex].TotalDV = newDVTotal;
      }
    } catch (error) {
      console.error("Error releasing check:", error);
    }
  };

  const forwardFundsTransfer = async (row) => {
    try {
      const checkStatus = 5;

      // Get the check amount before removing the row
      const selectedTableIndex = getIndexByCheckNumber(
        row.checknumber,
        tableRows,
        "checknumber"
      );
      removeSelectedRow(selectedTableIndex, tableRows, "checknumber");
      restructureRowData(tableRows);

      const selectedBankIndex = getIndexByCheckNumber(
        row.acctcode,
        bankRows,
        "AcctCode"
      );

      const checkAmount = row.checkamount;

      const newTotalIntransitFunds =
        parseFloat(bankRows.value[selectedBankIndex].TotalIntransitFunds) -
        parseFloat(checkAmount);
      console.log("newTotalIntransitFunds:", newTotalIntransitFunds);

      bankRows.value[selectedBankIndex].TotalIntransitFunds =
        newTotalIntransitFunds;

      const newTotalReceivedFunds =
        parseFloat(
          bankRows.value[selectedBankIndex].TotalIntransitReceivedFunds
        ) + parseFloat(checkAmount);
      console.log("newTotalReceivedFunds:", newTotalReceivedFunds);

      bankRows.value[selectedBankIndex].TotalIntransitReceivedFunds =
        newTotalReceivedFunds;

      const newTotalBankBalance =
        parseFloat(bankRows.value[selectedBankIndex].BankBalance) +
        parseFloat(checkAmount);
      console.log("newTotalBankBalance:", newTotalBankBalance);

      bankRows.value[selectedBankIndex].BankBalance = newTotalBankBalance;

      // Bank bal + fund transit - checks released
      const newAdjustedBankBalance =
        newTotalBankBalance +
        newTotalIntransitFunds -
        parseFloat(bankRows.value[selectedBankIndex].TotalReleasedCheck);

      bankRows.value[selectedBankIndex].AdjustedBalance =
        newAdjustedBankBalance;

      console.log("newAdjustedBankBalance:", newAdjustedBankBalance);

      console.log(row);
      console.log(selectedBankIndex);
    } catch (error) {
      console.error("Error forwarding funds transfer:", error);
    }
    // Implementation moved to AccountDashboard.vue
  };

  return {
    forwardFundsTransfer,
    releaseCheck,
  };
};
