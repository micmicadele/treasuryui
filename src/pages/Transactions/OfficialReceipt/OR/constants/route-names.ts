import { useRouter } from 'vue-router';

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: 'finance-route-official-receipt-dashboard' });
  };

  const add_page = () => {
    return router.push({ name: 'finance-route-official-receipt-add' });
  };

  return { dashboard_page, add_page };
};
