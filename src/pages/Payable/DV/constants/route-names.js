import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "treasury-route-official-receipt-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "treasury-route-official-receipt-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "treasury-route-official-receipt-edit",
      params: { UniqueId: id },
    });
  };
  return { dashboard_page, add_page, edit_page };
};
