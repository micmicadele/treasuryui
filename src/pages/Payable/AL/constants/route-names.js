import { useRoute, useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();
  const route = useRoute();

  const dashboard_page = (brcode = null) => {
    if (brcode)
      return router.push({
        name: "treasury-route-al-dashboard",
        params: { brcode: brcode },
      });
    return router.push({ name: "treasury-route-al" });
  };

  const add_page = (data) => {
    const { rfvnum, brcode } = data;
    return router.push({
      name: "treasury-route-al-add",
      params: { rfvnum: rfvnum, brcode: brcode },
    });
  };

  const params = route?.params;

  return { dashboard_page, add_page, params };
};
