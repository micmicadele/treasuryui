import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const add_page = (query = {}) => {
    return router.push({
      name: "treasury-route-revolving-fund-voucher-add",
      params: { query },
    });
  };
  const dashboard_page = () => {
    return router.push({ name: "treasury-route-rfv" });
  };
  const edit_page = (row) => {
    return router.push({
      name: "treasury-route-revolving-fund-voucher-edit",
      query: { rfvnum: row.rfvnum, rfvdate: row.rfvdate, brcode: row.brcode },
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
