import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "treasury-route-petty-cash-voucher-dashboard" });
  };

  const add_page = (brcode) => {
    return router.push({
      name: "treasury-route-petty-cash-voucher-add",
      params: { brcode: brcode },
    });
  };

  const edit_page = (id, brcode) => {
    return router.push({
      name: "treasury-route-petty-cash-voucher-edit",
      params: { id: id, brcode: brcode },
    });
  };

  const posting_page = (id, brcode) => {
    return router.push({
      name: "treasury-route-petty-cash-voucher-posting",
      params: { id: id, brcode: brcode },
    });
  };

  const get_params = () => {
    return {
      id: router.currentRoute.value.params.id,
      brcode: router.currentRoute.value.params.brcode,
    };
  };

  return { dashboard_page, add_page, edit_page, posting_page, get_params };
};
