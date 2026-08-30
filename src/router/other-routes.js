export const other_routes = [
  {
    path: "menu-creator",
    name: "treasury-route-menu-creator",

    meta: {
      role: "treasury",
      groupName: "Others",
      show: true,
      linkLabel: "User Access Control",
      icon: "more",
      title: "User Access Control",
      // NavCode: "004-01",
      NavCode: "000-01",
    },
    // component: () => import("src/pages/UAC/MenuCreator/MenuCreatorPage.vue"),
    component: () => import("src/pages/Others/UAC/AccessControlPage.vue"),
  },
];
