<script setup>
import { onMounted, ref, reactive, watch } from "vue";

import PageContainer from "src/components/PageContainer.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import SelectDialog from "./components/SelectDialog.vue";

import { jv_dashboardcolumns } from "./constants/jv-index";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/jv-route-names";

import { useJVStore } from "src/stores/Payables/JV/jv-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useInitialData } from "../AL/composable/useInitialData";
import { useRoute } from "vue-router";
import moment from "moment";

const jvRows = ref([]);
const loading = ref(false);
const tableFilter = ref("");
const { params } = useRoute();

const { success, danger, pageLoading, truncateData, copyText } = useNotify();
const { branch, filter } = useInitialData();
const { jv_edit_page, jv_add_page } = redirect();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const jvStore = useJVStore();
const { fetchAlljvData, cancelJV } = jvStore;

const dialog = reactive({
  show: false,
  title: "Select JV",
  selected: null,
  jvNo: "",
  action: null,
});

const branches = ref([]);
const branchOptions = ref([]);

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    branchOptions.value = branch.value.filter((item) =>
      item.label.toLocaleLowerCase().includes(needle)
    );
  });
};

const handleNewJv = () => {
  dialog.jvNo = "";
  dialog.selected = null;
  dialog.show = true;
};

const handleSubmitJV = (payload) => {
  dialog.show = false;

  return jv_add_page({
    brcode: payload.branch,
    jvnum: payload.jvNo,
  });
};

const handleCancelJv = async (row) => {
  loading.value = true;
  pageLoading(loading.value);
  try {
    console.log(row);
    const response = await cancelJV({ ...row, empid: currentUser?.EmpId });

    await getJvData();
    success(response?.data?.message ?? "Successfully deleted.");
  } catch (e) {
    console.log(e);
    danger(e?.response?.data?.message ?? "Failed to cancel.");
  }
  loading.value = false;
  pageLoading(loading.value);
};

// const handleCancelJv = async (row) => {
//   loading.value = true;

//   pageLoading(true);

//   try {
//     const response = await cancelJV({
//       brcode: row.brcode,
//       jvnumber: row.jvnumber,
//     });

//     await getJvData();

//     success(response?.data?.message);
//   } catch (e) {
//     console.log(e);

//     danger(e?.response?.data?.message ?? "Failed to cancel.");
//   } finally {
//     loading.value = false;
//     pageLoading(false);
//   }
// };

const getJvData = async () => {
  pageLoading(true);

  try {
    const data = await fetchAlljvData({
      brcode: filter.brcode,
      empid: filter.empid,
      fromDate: filter.datefrom,
      toDate: filter.dateto,
    });

    jvRows.value = data;
  } catch (error) {
    console.log(error);

    danger("Failed to fetch Journal Voucher data!");
  } finally {
    pageLoading(false);
  }
};

onMounted(async () => {
  pageLoading(loading.value);
  filter.brcode = params.brcode ?? null;
  filter.datefrom = moment().format("YYYY-MM-01");
  filter.dateto = moment().format("YYYY-MM-DD");
  branchOptions.value = branch.value;
  await getJvData();
  branches.value = await authStore.fetchBranchAccess();
  pageLoading(loading.value);
});

watch(
  () => [filter.brcode, filter.datefrom, filter.dateto],
  async ([, newFrom, newTo]) => {
    if (newFrom) {
      if (!newTo || moment(newTo).isBefore(moment(newFrom))) {
        filter.dateto = newFrom;
        return;
      }
    }

    if (newTo) {
      if (!newFrom || moment(newFrom).isAfter(moment(newTo))) {
        filter.datefrom = newTo;
        return;
      }
    }

    await getJvData();
  }
);

watch(
  branch,
  (newBranches) => {
    branchOptions.value = newBranches;
  },
  { deep: true }
);
</script>

<template>
  <PageContainer>
    <q-table
      :dense="$q.screen.lt.md"
      :columns="jv_dashboardcolumns"
      :rows="jvRows"
      :filter="tableFilter"
      :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      row-key="jvnumber"
      no-data-label="No Records available."
    >
      <template v-slot:top>
        <q-btn push label="New" icon="add" color="primary" @click="handleNewJv">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New JV
          </q-tooltip>
        </q-btn>
        <q-btn-group push class="q-mx-sm">
          <q-btn push label="POST JV" icon="send"></q-btn>
          <q-btn push label="UNPOST" icon="dynamic_feed"></q-btn>
        </q-btn-group>
        <q-space />
        <q-input
          dense
          class="q-mr-sm"
          debounce="300"
          v-model="tableFilter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
        <BaseTableFilter>
          <q-card style="min-width: 250px">
            <q-card-section class="q-gutter-sm">
              <q-select
                dense
                outlined
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                clearable
                v-model="filter.brcode"
                :options="branchOptions"
                option-label="label"
                @filter="filterFn"
                option-value="value"
                emit-value
                map-options
                label="Select Branch"
                :null-value="null"
              />
              <q-input
                clearable
                dense
                outlined
                v-model="filter.datefrom"
                mask="####-##-##"
                label="JV Date From"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="filter.datefrom" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <q-input
                clearable
                dense
                outlined
                v-model="filter.dateto"
                mask="####-##-##"
                label="JV Date To"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="filter.dateto" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-card-section>
          </q-card>
        </BaseTableFilter>
      </template>

      <template v-slot:body-cell-posted="props">
        <q-td :props="props" class="text-center">
          <q-chip
            dense
            size="12px"
            :color="Number(props.row.posted) === 1 ? 'green' : 'orange'"
            text-color="white"
            class="text-uppercase q-px-sm q-py-xs"
          >
            {{ Number(props.row.posted) === 1 ? "Posted" : "Pending" }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-particulars="props">
        <q-td :props="props">
          <q-btn
            v-if="props.row.particulars"
            dense
            round
            flat
            icon="content_copy"
            @click="copyText(props.row.particulars)"
          />

          {{
            props.row.particulars
              ? truncateData(props.row.particulars, 24)
              : "Not Indicated"
          }}

          <q-tooltip
            v-if="props.row.particulars"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.particulars }}
          </q-tooltip>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td :props="props">
          <BaseButton
            color="black"
            icon="edit"
            tooltip="Edit"
            @click="jv_edit_page(props.row.jvnumber)"
          />

          <BaseButton
            color="black"
            icon="print"
            tooltip="Print"
            @click="() => success('Print functionality coming soon!')"
          />

          <BaseButton
            color="black"
            icon="cancel"
            tooltip="cancel"
            @click="handleCancelJv(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <SelectDialog
      :dialog="dialog"
      :options="branches"
      @submit-jv="handleSubmitJV"
    />
  </PageContainer>
</template>
