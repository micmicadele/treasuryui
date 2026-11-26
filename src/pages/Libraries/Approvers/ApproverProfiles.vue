<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import PageContainer from 'src/components/PageContainer.vue';
import { useQuasar } from 'quasar';
import { api } from 'src/boot/axios';

const $q = useQuasar();
const loading = ref(false);
const saving = ref(false);
const employees = ref([]);
const branches = ref([]);
const assignments = ref([]);
const employee = ref(null);
const module = ref(null);
const moduleOptions = [{ label: 'RFV Unposting Requests', value: 'rfv' }, { label: 'JV Unpost/Delete Requests', value: 'jv' }];
const selectedBranches = ref([]);
const employeeSearch = ref('');
const branchSearch = ref('');
const branchSelect = ref(null);
const profileSearch = ref('');
const editingEmployee = ref(null);
function editProfile(row) {
  if (saving.value || loading.value) return;
  if (editingEmployee.value === row.employee_id) {
    selectBranches();
    editingEmployee.value = null;
    return;
  }
  employee.value = row.employee_id;
  selectBranches();
  editingEmployee.value = row.employee_id;
}
function visibleBranches(row) {
  return editingEmployee.value === row.employee_id
    ? selectedBranches.value.map(code => ({ code, label: branchLabel(code) }))
    : row.branchList;
}
function removeBranch(code) {
  if (loading.value || saving.value) return;
  selectedBranches.value = selectedBranches.value.filter(value => value !== code);
}
const employeeOptions = computed(() => employees.value.filter(item => `${item.label} ${item.value}`.toLowerCase().includes(employeeSearch.value.toLowerCase())));
const branchOptions = computed(() => {
  const search = branchSearch.value.trim().toLowerCase();
  return search ? branches.value.filter(item => item.label.toLowerCase().includes(search)) : branches.value;
});
const branchLabel = option => typeof option === 'object' ? option.label : (branches.value.find(item => item.value === option)?.label || option);
function clearBranchSearch() {
  branchSearch.value = '';
  branchSelect.value?.updateInputValue('', true);
}
const allBranchesSelected = computed(() => branches.value.length > 0 && branches.value.every(branch => selectedBranches.value.includes(branch.value)));
const branchSelectionState = computed(() => allBranchesSelected.value ? true : selectedBranches.value.length ? null : false);
function selectAllBranches() {
  if (!module.value || !employee.value || loading.value || saving.value) return;
  selectedBranches.value = allBranchesSelected.value ? [] : branches.value.map(branch => branch.value);
}
const profiles = computed(() => [...new Set(assignments.value.map(item => item.employee_id))].map(id => ({
  employee_id: id,
  name: employees.value.find(item => item.value === id)?.label || id,
  branchList: assignments.value.filter(item => item.employee_id === id).map(item => ({ code: item.brcode, label: branches.value.find(branch => branch.value === item.brcode)?.label || item.brcode })),
  branches: assignments.value.filter(item => item.employee_id === id).map(item => branches.value.find(branch => branch.value === item.brcode)?.label || item.brcode).join(', '),
})));
const columns = [
  { name: 'name', label: 'Employee', field: 'name', align: 'left' },
  { name: 'branches', label: 'Assigned branches', field: 'branches', align: 'left' },
  { name: 'actions', label: 'Action', field: 'employee_id', align: 'center' },
];
function selectBranches() {
  clearBranchSearch();
  selectedBranches.value = assignments.value.filter(item => item.employee_id === employee.value).map(item => item.brcode);
}
watch(employee, () => {
  selectBranches();
  if (editingEmployee.value !== employee.value) editingEmployee.value = null;
});
async function load() {
  if (!module.value) {
    resetForm();
    return;
  }
  loading.value = true;
  editingEmployee.value = null;
  assignments.value = [];
  selectedBranches.value = [];
  try {
    const { data } = await api.get('/treasury/approver-profiles', { params: { module: module.value } });
    employees.value = data.employees;
    branches.value = data.branches;
    assignments.value = data.assignments;
    selectBranches();
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.message || 'Unable to load approver profiles.' });
  } finally { loading.value = false; }
}
async function save() {
  if (!module.value || !employee.value || !selectedBranches.value.length || loading.value || saving.value) return;
  saving.value = true;
  try {
    const { data } = await api.post('/treasury/approver-profiles', { module: module.value, employee_id: employee.value, branches: selectedBranches.value });
    $q.notify({ type: 'positive', message: data.message });
    resetForm();
  } catch (error) {
    $q.notify({ type: 'negative', message: error.response?.data?.message || 'Unable to save approver profile.' });
  } finally { saving.value = false; }
}
function resetForm() {
  editingEmployee.value = null;
  module.value = null;
  employee.value = null;
  selectedBranches.value = [];
  assignments.value = [];
  employeeSearch.value = '';
  profileSearch.value = '';
  clearBranchSearch();
}
onMounted(resetForm);
</script>

<template>
  <PageContainer>
    <div class="profiles-page">
    <q-card flat bordered class="profile-editor">
      <q-card-section>
        <div class="assignment-form">
        <q-select v-model="module" :options="moduleOptions" emit-value map-options clearable outlined dense label="Select module" :disable="loading || saving" @update:model-value="load" />
        <q-select v-model="employee" :options="employeeOptions" emit-value map-options use-input input-debounce="0" outlined dense label="Employee" :disable="!module || loading || saving" @filter="(value, update) => update(() => employeeSearch = value)" />
        <q-select ref="branchSelect" v-model="selectedBranches" :options="branchOptions" :option-label="branchLabel" multiple emit-value map-options use-input input-debounce="0" outlined dense label="Assigned branches" :disable="!module || !employee || loading || saving" @popup-hide="clearBranchSearch" @filter="(value, update) => update(() => branchSearch = value)">
          <template #selected>
            <span v-if="selectedBranches.length" class="branch-selection-count">{{ selectedBranches.length }} of {{ branches.length }} selected</span>
          </template>
          <template #before-options>
            <div class="branch-select-all">
              <q-checkbox :model-value="branchSelectionState" label="Select all branches" dense :disable="!branches.length || loading || saving" @update:model-value="selectAllBranches" />
            </div>
            <q-separator />
          </template>
          <template #option="scope">
            <q-item v-bind="scope.itemProps" dense>
              <q-item-section side>
                <q-checkbox :model-value="scope.selected" dense tabindex="-1" aria-hidden="true" class="branch-option-checkbox" />
              </q-item-section>
              <q-item-section>{{ scope.opt.label }}</q-item-section>
            </q-item>
          </template>
          <template #no-option>
            <q-item><q-item-section class="text-grey">No matching branches</q-item-section></q-item>
          </template>
        </q-select>
                <div class="editor-actions">
          <q-btn unelevated no-caps label="Save" color="primary" icon="save" :disable="!module || !employee || !selectedBranches.length || loading" :loading="saving" @click="save" />
        </div>
        </div>
      </q-card-section>
    </q-card>
    <q-card flat bordered class="saved-profiles">
      <q-table flat :rows="profiles" :columns="columns" :filter="profileSearch" row-key="employee_id" wrap-cells :loading="loading" :rows-per-page-options="[10, 20, 50]" :pagination="{ rowsPerPage: 10 }">
        <template #top>
          <div class="saved-toolbar">
            <q-input v-model="profileSearch" dense outlined debounce="300" placeholder="Search profiles" aria-label="Search saved approvers" clearable class="profile-search"><template #prepend><q-icon name="search" /></template></q-input>
          </div>
        </template>
        <template #body-cell-name="props">
          <q-td :props="props" class="profile-name-cell">
            <div class="profile-name">{{ props.row.name }}</div>
          </q-td>
        </template>
        <template #body-cell-branches="props">
          <q-td :props="props" class="profile-branches-cell">
            <div class="branch-tags">
              <span v-for="branch in visibleBranches(props.row)" :key="branch.code" class="branch-tag">
                <span>{{ branch.label }}</span>
                <q-btn v-if="editingEmployee === props.row.employee_id" flat round dense size="sm" icon="close" color="negative" :disable="loading || saving" :aria-label="`Remove ${branch.label}`" @click.stop="removeBranch(branch.code)"><q-tooltip>Remove branch</q-tooltip></q-btn>
              </span>
            </div>
          </q-td>
        </template>
        <template #body-cell-actions="props">
          <q-td :props="props"><q-btn flat round dense :icon="editingEmployee === props.row.employee_id ? 'close' : 'edit'" color="primary" :disable="loading || saving" :aria-label="`${editingEmployee === props.row.employee_id ? 'Cancel editing' : 'Edit'} ${props.row.name}`" @click.stop="editProfile(props.row)"><q-tooltip>{{ editingEmployee === props.row.employee_id ? 'Cancel editing' : 'Edit assignment' }}</q-tooltip></q-btn></q-td>
        </template>
        <template #no-data>
          <div class="text-grey-7 q-pa-sm">{{ !module ? 'Select a module to view approvers.' : profileSearch ? 'No matching profiles.' : 'No saved approvers yet.' }}</div>
        </template>
      </q-table>
    </q-card>
    </div>
  </PageContainer>
</template>

<style scoped>
.branch-selection-count { font-size: 14px; margin-right: 8px; white-space: nowrap; }
.branch-select-all { padding: 12px 16px; }
.branch-option-checkbox { pointer-events: none; }
.profiles-page { display: grid; gap: 16px; padding-top: 8px; }
.profile-editor, .saved-profiles { border-color: #dfe5e7; border-radius: 6px; overflow: hidden; }
.assignment-form { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.5fr) auto; gap: 12px; align-items: start; }
.assignment-form > * { min-width: 0; }
.editor-actions { display: flex; gap: 8px; align-items: center; min-height: 40px; }
.saved-toolbar { display: flex; align-items: center; justify-content: flex-end; gap: 16px; width: 100%; }
.profile-search { width: 240px; max-width: 100%; }
.saved-profiles :deep(.q-table th) { font-size: 14px; font-weight: 600; }
.saved-profiles :deep(thead tr) { background: #f7f9fa; }
.saved-profiles :deep(.q-table) { table-layout: fixed; }
.saved-profiles :deep(th:first-child) { width: 220px; }
.saved-profiles :deep(tbody td) { padding-top: 10px; padding-bottom: 10px; vertical-align: top; }
.profile-name { font-size: 15px; font-weight: 600; color: #263c43; line-height: 1.6; overflow-wrap: anywhere; }
.branch-tags { display: flex; flex-wrap: wrap; gap: 4px; }
.branch-tag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; border: 1px solid #e1e8eb; border-radius: 4px; background: #f7f9fa; color: #42565e; font-size: 14px; line-height: 1.5; max-width: 100%; overflow-wrap: anywhere; }
.saved-profiles :deep(td:last-child), .saved-profiles :deep(th:last-child) { width: 88px; text-align: center; }
.saved-profiles :deep(tbody td:last-child) { vertical-align: middle; }
@media (max-width: 1023px) {
  .assignment-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .editor-actions { justify-content: flex-end; }
}
@media (max-width: 599px) {
  .saved-profiles :deep(th:first-child) { width: 160px; }
  .saved-profiles :deep(.q-table) { min-width: 600px; }
  .assignment-form { grid-template-columns: 1fr; }
  .saved-toolbar { flex-wrap: wrap; }
  .profile-search { width: 100%; }
}
</style>
