import { formatData } from "src/hooks/DataFormatter";

const { ParseCurrency } = formatData();

export function useDialogText() {
  const formatCurrency = (value) => ParseCurrency(value ?? 0);

  const intransitDialogBody = (row) => ({
    title: "<div class='text-h6'>Transfer Check Confirmation</div>",
    body: `
      Forward to: <b>${row.to_acctname ?? "-"}</b><br/>
      Account Code: <b>${row.acctcode ?? "-"}</b><br/>
      Check Number: <b>${row.checknumber ?? "-"}</b><br/>
      Amount: <b>${formatCurrency(row.checkamount)}</b><br/>
      Particulars: <b>${row.particulars ?? "-"}</b><br/>
    `,
  });

  const releasedCheckDialogBody = (row) => ({
    title:
      "<div class='text-h6'>Release Check to Disbursement Confirmation</div>",
    body: `
      DV Number: <b>${row.dvnumber ?? "-"}</b><br/>
      Check Number: <b>${row.checknumber ?? "-"}</b><br/>
      Check Date: <b>${row.checkdate ?? "-"}</b><br/>
      Amount: <b>${formatCurrency(row.checkamount)}</b><br/>
      Particulars: <b>${row.particulars ?? "-"}</b><br/>
    `,
  });

  const forReleasedCheckDialogBody = (row) => ({
    title: "<div class='text-h6'>Release Check Confirmation</div>",
    body: `
      DV Number: <b>${row.dvnumber ?? "-"}</b><br/>
      Check Number: <b>${row.checknumber ?? "-"}</b><br/>
      Check Date: <b>${row.checkdate ?? "-"}</b><br/>
      Amount: <b>${formatCurrency(row.checkamount)}</b><br/>
      Particulars: <b>${row.particulars ?? "-"}</b><br/>
    `,
  });

  return {
    intransitDialogBody,
    forReleasedCheckDialogBody,
    releasedCheckDialogBody,
  };
}
