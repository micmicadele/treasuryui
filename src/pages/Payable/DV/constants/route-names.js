import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "treasury-route-dv-dashboard",
    });
  };

  const add_page = (brcode) => {
    return router.push({
      name: "treasury-route-dv-add",
      params: { brcode: brcode },
    });
  };

  const edit_page = (dvnum, branch_code) => {
    return router.push({
      name: "treasury-route-dv-edit",
      params: { dvnumber: dvnum, brcode: branch_code },
    });
  };
  return { dashboard_page, add_page, edit_page };
};
