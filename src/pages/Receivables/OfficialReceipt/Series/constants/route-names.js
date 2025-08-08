import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "treasury-route-official-receipt-series-dashboard",
    });
  };

  const add_page = () => {
    return router.push({ name: "treasury-route-official-receipt-series-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "treasury-route-official-receipt-series-edit",
      params: { BrCode: id },
    });
  };
  return { dashboard_page, add_page, edit_page };
};
