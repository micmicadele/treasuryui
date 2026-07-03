export const iaps_routes = {
  routes: [
    ///IAPS Miscellaneous Report
    {
      path: "/iaps-report",
      name: " treasury-route-iaps-report-page",
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: "treasury",
        title: "IAPS Report",
        NavCode: "400-01",
        show: true,
        groupName: "IAPS Report",
        parentMenu: "IAPS Report",
        linkLabel: "IAPS Report",
        MenuCreatorTitle: "IAPS Report",
        icon: "discount",
      },
      component: () => import("pages/IAPSReports/IAPSReports.vue"),
    },
  ],
};
