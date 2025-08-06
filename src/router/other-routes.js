export const other_routes = [
  {
    path: "user",
    name: "user-creator",

    meta: {
      role: "menu",
      groupName: "Menu",
      show: true,
      linkLabel: "User Creator",

      icon: "store",
      title: "User Creator",
      NavCode: "003-01",
    },
    component: () => import("src/pages/Others/User/UserDashboard.vue"),
  },
  {
    path: "user",
    name: "menu-creator",

    meta: {
      linkLabel: "User Creator",
      title: "User Creator",
      NavCode: "003-01",
    },
    component: () => import("src/pages/Others/User/UserAdd.vue"),
  },
  {
    path: "user/:empid",
    name: "menu-creator-edit",

    meta: {
      linkLabel: "User Creator",
      title: "User Creator",
      NavCode: "003-01",
    },
    component: () => import("src/pages/Others/User/UserEdit.vue"),
  },
];
