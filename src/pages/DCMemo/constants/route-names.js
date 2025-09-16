import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "treasury-route-debit-credit-memo" });
  };

  const add_page = (brcode) => {
    return router.push({
      name: "treasury-route-debit-credit-memo-add",
      params: { brcode: brcode },
    });
  };

  const edit_page = (id) => {
    return router.push({
      name: "treasury-route-debit-credit-memo-edit",
      params: { id: id },
    });
  };

  const memo_balance = () => {
    return router.push({
      name: "treasury-route-debit-credit-memo-balance",
    });
  };

  const get_params = () => {
    return {
      id: router.currentRoute.value.params.id,
      brcode: router.currentRoute.value.params.brcode,
    };
  };

  return { dashboard_page, add_page, edit_page, memo_balance, get_params };
};
