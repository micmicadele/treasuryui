import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const jv_dashboard_page = () => {
    return router.push({
      name: "treasury-route-jv-dashboard",
    });
  };

  const jv_add_page = (data) => {
    const { jvnum, brcode } = data;
    return router.push({
      name: "treasury-route-jv-add",
      params: { jvnum: jvnum }, //brcode: brcode
      query: { brcode, jvnum },
    });
  };

  const jv_edit_page = (jvnum) => {
    return router.push({
      name: "treasury-route-jv-edit",
      params: { jvnumber: jvnum },
    });
  };
  return { jv_dashboard_page, jv_add_page, jv_edit_page };
};
