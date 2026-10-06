import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const add_page = (data = {}) => {
    return router.push({
      name: "treasury-route-revolving-fund-voucher-add",
      params: {
        brcode: data.branch_code,
        brname: data.branch_location || "",
      },
    });
  };

  const dashboard_page = () => {
    return router.push({ name: "treasury-route-rfv" });
  };
  const edit_page = (row) => {
    return router.push({
      name: "treasury-route-revolving-fund-voucher-edit",
      params: { rfvnum: row.rfvnum, rfvdate: row.rfvdate, brcode: row.brcode },
      query: { selectedBranchCode: row.selectedBranchCode || undefined },
    });
  };
  const replenish = (brcode) => {
    return router.push({
      name: "treasury-route-revolving-fund-voucher-replenish",
      params: {
        brcode: brcode,
      },
    });
  };

  return { add_page, dashboard_page, edit_page, replenish };
};
