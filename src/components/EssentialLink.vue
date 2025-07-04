<script setup>
import { useRoute } from "vue-router";
import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import routes from "src/router/routes";
import { useAuthStore } from "src/stores/auth-user/auth-store";

const router = useRouter();
const route = useRoute();
const confirm = ref(false);
const menus = ref([]);
const menus_parent = ref(null);
const EmpId = ref(null);
const authStore = useAuthStore();
const userStore = {
  role: "treasury",
};

const users_menu = ref([]);
const user = ref(null); //user info

const currentRouteName = ref(route.name);
const setActiveRoute = (name) => {
  currentRouteName.value = name;
};

const getSessionStorage = () => authStore.getSessionStorage();

const populateMenus = () => {
  let targetMenu = routes.filter(
    (route) => route.name?.indexOf(userStore.role) > -1
  );

  // console.log(targetMenu);

  menus.value = targetMenu.filter(
    (item) => item.children !== undefined
  )[0]?.children;
  // console.log(menus.value);
};

onMounted(async () => {
  populateMenus();

  user.value = getSessionStorage();
  // console.log(user.value.EmpId);

  const menu_list = await authStore.getUserMenu(user.value?.EmpId);

  //get the navCode from current login and nav code menu of navigation routes
  users_menu.value = menus.value.filter((item1) =>
    menu_list.some(
      (item2) => item2.child_code === item1.meta.NavCode && item1.meta.show
    )
  );

  // console.log(users_menu.value);

  menus_parent.value = users_menu.value
    ? Array.from(
        new Set(
          users_menu.value
            .map((item) => ({
              groupName: item.meta.groupName,
              icon: item.meta.icon,
            }))
            .filter(
              (item, index, self) =>
                index ===
                self.findIndex(
                  (t) => t.groupName === item.groupName && t.icon === item.icon
                )
            )
        )
      )
    : [];

  // console.log(menus_parent.value);
});
</script>

<template>
  <q-scroll-area
    style="
      height: calc(100% - 150px);
      margin-top: 30px;
      border-right: 1px solid #ddd;
    "
  >
    <q-list padding>
      <div
        target="_blank"
        v-for="(menuTitle, index) in menus_parent"
        :key="index"
      >
        <!-- <q-item-label header v-if="menuTitle != 'Dashboard'">
          {{ menuTitle }}
        </q-item-label> -->

        <q-expansion-item
          header-class="text-black"
          :icon="menuTitle.icon"
          expand-separator
          :label="menuTitle.groupName"
        >
          <span v-for="menu in users_menu" :key="menu.index">
            <span v-if="menu.meta.groupName == menuTitle.groupName">
              <q-item
                :to="{ name: menu.name }"
                clickable
                v-ripple
                :active="currentRouteName == menu.name"
                @click="setActiveRoute(menu.name)"
                active-class="bg-green-1 rounded-borders"
              >
                <q-item-section avatar>
                  <div class="q-pl-xl">
                    <q-icon name="horizontal_rule" />
                    {{ menu.meta.linkLabel }}
                  </div>
                </q-item-section>
              </q-item>
            </span>
          </span>
        </q-expansion-item>
      </div>
    </q-list>
    <!-- <div style="position: absolute; bottom: 0; width: 100%">
      <q-separator width="100%" />
      <q-card>
        <q-card-section class="q-flex q-items-center">
          <q-avatar size="15px">
            <img src="../assets/copyright.png" />
          </q-avatar>
          <span class="text-caption text-bold text-size-sm">
            Eternal Gardens MIS {{ new Date().getFullYear() }}
          </span>
        </q-card-section>
      </q-card>
    </div> -->
  </q-scroll-area>
</template>
