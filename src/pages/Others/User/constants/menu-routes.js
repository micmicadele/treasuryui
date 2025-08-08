import { useRoute, useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();
  const route = useRoute();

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

  const empid = route?.params?.empid;

  return { dashboard_page, add_page, edit_page, empid };
};
