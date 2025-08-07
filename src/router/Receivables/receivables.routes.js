export const receivables = {
  routes: [
    {
      path: "official-receipt",
      name: "treasury-route-official-receipt-dashboard",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Receivable",
        show: true,
        linkLabel: "Sales Invoice",
        icon: "account_balance_wallet",
        title: "Sales Invoice",
        NavCode: "002-01",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/OR/ORPage.vue"),
    },
    {
      path: "official-receipt-add",
      name: "treasury-route-official-receipt-add",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        title: "New Sales Invoice",
        NavCode: "002-01",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/OR/ORAdd.vue"),
    },
    {
      path: "official-receipt-edit/:UniqueId",
      name: "treasury-route-official-receipt-edit",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        title: "Edit Sales Invoice",
        NavCode: "002-01",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/OR/OREdit.vue"),
    },
  ],
};
