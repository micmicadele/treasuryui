import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = (id) => {
    return router.push({
      name: "treasury-route-branch-official-receipt-dashboard",
      params: { id: id },
    });
  };

  const edit_page = (brcode, ornumber, id, uniqueID) => {
    return router.push({
      name: "treasury-route-branch-official-receipt-edit",
      //trim values but retain their original type
      params: {
        id: id,
        brcode: brcode,
        ornumber: ornumber.trim(),
        uniqueID: uniqueID ?? null,
      },
    });
  };
  return { dashboard_page, edit_page };
};
