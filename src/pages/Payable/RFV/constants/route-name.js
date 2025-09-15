import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const add_page = (query = {}) => {
    return router.push({
      name: "treasury-route-revolving-fund-voucher-add",
      query,
    });
  };
  const dashboard_page = () => {
    return router.push({ name: "treasury-route-rfv" });
  };
  const edit_page = (row) => {
    return router.push({
      name: "treasury-route-revolving-fund-voucher-edit",
      query: row,
    });
  };
  return { add_page, dashboard_page, edit_page };
};
