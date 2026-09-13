export const reports = {
  routes: [
    {
      path: "find-payee",
      alias: "/find-payee",
      name: "treasury-route-find-payee-dashboard",
      meta: {
        role: "treasury",
        groupName: "Reports",
        show: true,
        linkLabel: "Find Payee",
        icon: "files",
        title: "Find Payee",
        NavCode: "005-01",
      },
      component: () =>
        import("src/pages/Reports/FindingPayee/FindPayeePage.vue"),
    },
  ],
};
