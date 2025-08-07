import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "user-creator" });
  };

  const add_page = () => {
    return router.push({
      name: "menu-creator",
    });
  };

  const edit_page = (empid) => {
    return router.push({
      name: "menu-creator-edit",
      params: { empid: empid },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
