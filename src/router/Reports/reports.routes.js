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
      path: "/summary-reports",
      name: " treasury-route-summary-reports-page",
      meta: {
        role: "treasury",
        groupName: "Reports",
        show: true,
        linkLabel: "Summary Reports",
        icon: "folder_copy",
        title: "Summary Reports",
        NavCode: "005-02",
      },
      component: () => import("pages/Reports/SummaryReports/IAPSReports.vue"),
    },
  ],
};
