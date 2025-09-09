export const other_routes = [
  {
    path: "menu-creator",
    name: "treasury-route-menu-creator",

    meta: {
      role: "treasury",
      groupName: "Others",
      show: true,
      linkLabel: "Menu Creator",
      icon: "more",
      title: "Menu Creator",
      NavCode: "004-01",
    },
    component: () => import("src/pages/UAC/MenuCreator/MenuCreatorPage.vue"),
  },
];
