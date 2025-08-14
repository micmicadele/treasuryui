import { useRoute, useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();
  const route = useRoute();

  const dashboard_page = () => {
    return router.push({ name: "treasury-route-check-dv" });
  };

  const add_page = (brcode) => {
    return router.push({
      name: "treasury-route-check-dv-add",
      params: { brcode: brcode },
    });
  };

  const params = route?.params;

  return { dashboard_page, add_page, params };
};
