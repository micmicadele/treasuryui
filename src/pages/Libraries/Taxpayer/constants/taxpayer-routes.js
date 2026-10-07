import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "treasury-route-taxpayer-dashboard" });
  };

  const add_page = () => {
    return router.push({
      name: "treasury-route-taxpayer-add",
    });
  };

  const edit_page = (id) => {
    return router.push({
      name: "treasury-route-taxpayer-edit",
      params: { id: id },
    });
  };

  const getParams = () => {
    return router.currentRoute.value.params.id;
  };

  return { dashboard_page, add_page, edit_page, getParams };
};
