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
        icon: "folder_copy",
        title: "Find Payee",
        NavCode: "005-01",
      },
      component: () =>
        import("src/pages/Reports/FindingPayee/FindPayeePage.vue"),
    },
    {
      path: "/iaps-report",
      name: " treasury-route-iaps-report-page",
      meta: {
        role: "treasury",
        groupName: "Reports",
        show: true,
        linkLabel: "IAPS Reports",
        icon: "folder_copy",
        title: "IAPS Reports",
        NavCode: "005-02",
      },
      component: () => import("pages/IAPSReports/IAPSReports.vue"),
    },
  ],
};
