import { useNotify } from "src/hooks/useNotify";
import { useMenuStore } from "src/stores/auth-user/menu-store";

export const useForm = (formdata) => {
  const { pageLoading, showNotify } = useNotify();
  const { saveMenu } = useMenuStore();
  const handleSave = async () => {
    if (formdata.menus.length <= 0)
      return showNotify("warning", "Please select menu before saving!");

    pageLoading(true);
    const { message, status } = await saveMenu(formdata);
    pageLoading(false);

    if (status === 401) return showNotify("negative", "Query Error!");
    showNotify("positive", message);
  };
  return { handleSave };
};
