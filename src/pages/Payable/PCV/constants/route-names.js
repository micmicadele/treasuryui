import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "treasury-route-petty-cash-voucher-dashboard" });
  };

  const add_page = (branch) => {
    return router.push({
      name: "treasury-route-petty-cash-voucher-add",
      params: { branch: branch },
    });
  };

  const edit_page = (id) => {
    return router.push({
      name: "treasury-route-petty-cash-voucher-edit",
      params: { id: id },
    });
  };

  const get_params = () => {
    return router.currentRoute.value.params.id;
  };

  return { dashboard_page, add_page, edit_page, get_params };
};
