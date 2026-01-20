import { storeToRefs } from "pinia";
import { bankUpdateApi } from "src/api/bankEventsApi";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useCheckStore } from "src/stores/check-store/check-store";
import { ref } from "vue";

export const useChecksAction = (bankRows, tableRows, selectedRow) => {
  const checkStore = useCheckStore();
  const { getSessionStorage } = useAuthStore();
  const currentUser = getSessionStorage();
  const {
    updateCheck,
    getCheckReceiver,
    setNewRecords,
    clearNewRecords,
    updateForReleaseChecks,
  } = checkStore;

  // Store changes as key-value pairs for easy updates
  const changes = ref({});
  const currentAccountInfo = ref({});

  const { newDisbursements, newFundReceipts, newReleasedChecks } =
    storeToRefs(checkStore);

  const { success, danger } = useNotify();

  const getAlertCount = (status, brcode, checknumber) => {
    let alertCount = 0;

    if (status == 5) {
      alertCount = newFundReceipts.value.filter(
        (item) => item.brcode === brcode && item.checknumber === checknumber
      ).length;
    } else if (status == 2) {
      alertCount = newDisbursements.value.filter(
        (item) => item.brcode === brcode && item.checknumber === checknumber
      ).length;
    } else if (status == 1) {
      alertCount = newReleasedChecks.value.filter(
        (item) => item.brcode === brcode && item.checknumber === checknumber
      ).length;
    }

    return alertCount;
  };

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

  // Clear changes and set account info for new transaction
  const initializeChanges = (accountNumber, brcode, bankName) => {
    currentAccountInfo.value = {
      accountNumber,
      brcode,
      bankName,
      timestamp: new Date().toISOString(),
      changes: changes.value,
    };
  };

  const updateBnkRowTotals = (bankIndex, total, key) => {
    selectedRow[key] = total;
    bankRows.value[bankIndex][key] = total;
  };

  const releaseCheck = async (row) => {
    console.log(row);

    try {
      const checkStatus = 2;

      // Status for Released Checks
      const response = await updateCheck(
        row.checknumber,
        checkStatus,
        row.brcode,
        row.acctcode
      );

      if (response.status === 200) {
        const checkData = {
          checknumber: row.checknumber,
          checkstatus: checkStatus,
          brcode: row.brcode,
        };
        // setNewRecords(checkStatus, {
        //   checkData,
        // });

        //remove check from table
        const selectedTableIndex = getIndexByCheckNumber(
          row.checknumber,
          tableRows,
          "checknumber"
        );

        //remove selected row from table
        removeSelectedRow(selectedTableIndex, tableRows);

        const selectedBankIndex = getIndexByCheckNumber(
          row.accountnumber,
          bankRows,
          "AcctNum"
        );

        // // Initialize changes for this transaction
        // initializeChanges(row.acctcode, row.brcode, row.BankName);

        //set the notification alert for counts of record

        const alertCount = getAlertCount(
          checkStatus,
          row.brcode,
          row.checknumber
        );

        bankRows.value[selectedBankIndex].alert_dv += alertCount;

        const newReleaseCheckTotal =
          parseFloat(selectedRow.total) - parseFloat(row.checkamount);

        selectedRow.total = newReleaseCheckTotal;

        updateBnkRowTotals(
          selectedBankIndex,
          newReleaseCheckTotal,
          "TotalReleasedCheck"
        );

        if (row.particulars.includes("FUND TRANSFER")) {
          const formData = {
            dvnumber: row.dvnumber,
            brcode: row.brcode,
          };

          const result = await getCheckReceiver(formData);
          console.log(result);

          if (result.status === 200) {
            const newIntransitTotal =
              parseFloat(
                bankRows.value[selectedBankIndex].TotalIntransitFunds
              ) + parseFloat(row.checkamount);
            console.log("newIntransitTotal:", newIntransitTotal);

            updateBnkRowTotals(
              selectedBankIndex,
              newIntransitTotal,
              "TotalIntransitFunds"
            );
          }
        } else {
          console.log(row.checkamount);
          console.log(bankRows.value[selectedBankIndex].TotalDV);

          const newDVTotal =
            parseFloat(bankRows.value[selectedBankIndex].TotalDV) +
            parseFloat(row.checkamount);
          console.log("newDVTotal:", newDVTotal);

          //to update selectedRow reactive object

          updateBnkRowTotals(selectedBankIndex, newDVTotal, "TotalDV");
        }

        // Prepare data for broadcasting
        await bankUpdateApi({
          ...selectedRow,
          alert_dv: 1,
          checkData: { ...checkData, AcctCode: selectedRow.AcctCode },
          updated_by: currentUser.EmpId,
        });
      }
    } catch (error) {
      console.error("Error releasing check:", error);
    } finally {
      console.log(selectedRow);

      success("Check Released Successfully");
      //  clearChanges();
    }
  };

  const forwardFundsTransfer = async (row) => {
    console.log(row);
    try {
      const checkStatus = 5;

      const response = await updateCheck(
        row.checknumber,
        checkStatus,
        row.brcode,
        row.AcctCode
      );

      if (response.status === 200) {
        const checkData = {
          checknumber: row.checknumber,
          checkstatus: checkStatus,
          brcode: row.brcode,
        };

        // Get the check amount before removing the row
        const selectedTableIndex = getIndexByCheckNumber(
          row.checknumber,
          tableRows,
          "checknumber"
        );
        removeSelectedRow(selectedTableIndex, tableRows, "checknumber");
        // restructureRowData(tableRows);

        const selectedBankIndex = getIndexByCheckNumber(
          row.acctcode,
          bankRows,
          "AcctCode"
        );

        //set the notification alert for counts of record
        const alertCount = getAlertCount(
          checkStatus,
          row.brcode,
          row.checknumber
        );
        bankRows.value[selectedBankIndex].alert_received += alertCount;

        const checkAmount = row.checkamount;

        const newTotalIntransitFunds =
          parseFloat(bankRows.value[selectedBankIndex].TotalIntransitFunds) -
          parseFloat(checkAmount);
        console.log("newTotalIntransitFunds:", newTotalIntransitFunds);

        updateBnkRowTotals(
          selectedBankIndex,
          newTotalIntransitFunds,
          "TotalIntransitFunds"
        );

        const newTotalReceivedFunds =
          parseFloat(
            bankRows.value[selectedBankIndex].TotalIntransitReceivedFunds
          ) + parseFloat(checkAmount);
        console.log("newTotalReceivedFunds:", newTotalReceivedFunds);

        updateBnkRowTotals(
          selectedBankIndex,
          newTotalReceivedFunds,
          "TotalIntransitReceivedFunds"
        );

        const newTotalBankBalance =
          parseFloat(bankRows.value[selectedBankIndex].BankBalance) +
          parseFloat(checkAmount);
        console.log("newTotalBankBalance:", newTotalBankBalance);

        updateBnkRowTotals(
          selectedBankIndex,
          newTotalBankBalance,
          "BankBalance"
        );

        // Bank bal + fund transit - checks released
        const newAdjustedBankBalance =
          newTotalBankBalance +
          newTotalIntransitFunds -
          parseFloat(bankRows.value[selectedBankIndex].TotalReleasedCheck);

        updateBnkRowTotals(
          selectedBankIndex,
          newAdjustedBankBalance,
          "AdjustedBalance"
        );

        console.log("newAdjustedBankBalance:", newAdjustedBankBalance);

        console.log(row);
        console.log(selectedBankIndex);

        const newIntransitTotal =
          parseFloat(selectedRow.total) - parseFloat(row.checkamount);
        selectedRow.total = newIntransitTotal;

        // Prepare data for broadcasting
        await bankUpdateApi({
          ...selectedRow,
          alert_received: 1,
          checkData: { ...checkData, AcctCode: selectedRow.AcctCode },
          updated_by: currentUser.EmpId,
        });
        success("Funds Transfer Forwarded Successfully");
      }
    } catch (error) {
      console.error("Error forwarding funds transfer:", error);
    }

    // Implementation moved to AccountDashboard.vue
  };

  //review this if needed
  const forReleaseCheck = async (row) => {
    // console.log(selectedRow);
    // console.log(row);

    try {
      console.log(row);
      const checkData = {
        checknumber: row.checknumber,
        brcode: row.brcode,
        checkStatus: checkStatus,
      };
      const response = await updateForReleaseChecks(checkData);

      if (response.status === 200) {
        const selectedBankIndex = getIndexByCheckNumber(
          row.accountnumber,
          bankRows,
          "AcctNum"
        );
        console.log(selectedBankIndex);

        const newTotalReleasedCheck =
          parseFloat(bankRows.value[selectedBankIndex].TotalReleasedCheck) +
          parseFloat(row.checkamount);

        updateBnkRowTotals(
          selectedBankIndex,
          newTotalReleasedCheck,
          "TotalReleasedCheck"
        );

        const newForReleaseTotal =
          parseFloat(selectedRow.TotalForReleaseCheck) -
          parseFloat(row.checkamount);

        updateBnkRowTotals(
          selectedBankIndex,
          newForReleaseTotal,
          "TotalForReleaseCheck"
        );

        const checkStatus = 1;

        const checkData = {
          checknumber: row.checknumber,
          brcode: row.brcode,
          checkStatus: checkStatus,
        };
        // const alertCount = getAlertCount(checkStatus, row.brcode, row.checknumber);

        // bankRows.value[selectedBankIndex].alert_released += alertCount;

        const alertCount = getAlertCount(
          checkStatus,
          row.brcode,
          row.checknumber
        );

        if (!bankRows.value[selectedBankIndex].alert_released) {
          bankRows.value[selectedBankIndex].alert_released = 0;
        }

        bankRows.value[selectedBankIndex].alert_released += 1;

        // Prepare data for broadcasting
        await bankUpdateApi({
          ...selectedRow,
          alert_released: 1,
          checkData: { ...checkData, AcctCode: selectedRow.AcctCode },
          updated_by: currentUser.EmpId,
        });

        success(
          response.data.message || "Check marked for release successfully."
        );
      }
    } catch (error) {
      danger("Error marking check for release");
    }
  };

  return {
    forwardFundsTransfer,
    releaseCheck,
    forReleaseCheck,
  };
};
