<script setup lang="ts">
import { computed, h, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Message, type TableColumnData } from '@arco-design/web-vue';
import { IconDownload, IconFilter, IconRefresh, IconSearch, IconSettings } from '@arco-design/web-vue/es/icon';
import { useUserProfileStore } from '../../../app/stores/userProfile';
import ColumnSettingsPopover, { type ColumnSettingsItem } from '../../../shared/components/ColumnSettingsPopover.vue';
import ConfirmDialog from '../../../shared/components/ConfirmDialog.vue';
import { useTaskCenterStore } from '../../task-center/stores/taskCenter';
import { makeBatteryExport } from '../data/export';
import { failures, type FailureRecord } from '../data/failures';
import BatteryPagination from './BatteryPagination.vue';

defineProps<{ active: boolean }>();

const { t, locale } = useI18n();
const profile = useUserProfileStore();
const taskCenter = useTaskCenterStore();
const widths = {
  serialNumber: 195,
  dynamicDataAccessCode: 224,
  type: 170,
  errorCode: 190,
  errorMessage: 240,
  failedAt: 185,
};
type Field = keyof typeof widths;
const fields = Object.keys(widths) as Field[];
const types = ['notFound', 'callFailed'] as const;
const label = (key: Field) => key === 'serialNumber' || key === 'dynamicDataAccessCode'
  ? t(`battery.fields.${key}`)
  : t(`battery.failures.${key}`);
const typeLabel = (type: FailureRecord['type']) => t(`battery.failures.types.${type}`);

function valueOf(record: FailureRecord, key: Field) {
  if (key === 'type') return typeLabel(record.type);
  if (key === 'errorMessage') {
    return record.errorMessage ?? t(`battery.failures.messages.${record.messageKey}`, { status: record.httpStatus });
  }
  return record[key];
}

const defaults = computed<ColumnSettingsItem[]>(() => fields.map((key, index) => ({
  key, label: label(key), visible: true, disabled: index === 0,
})));
type FieldSetting = { key: Field; visible: boolean };
const filterSettings = ref<FieldSetting[]>(fields.map((key) => ({ key, visible: true })));
const columnSettings = ref<FieldSetting[]>(fields.map((key) => ({ key, visible: true })));
const settingsItems = (settings: FieldSetting[]) => settings.map(({ key, visible }) => ({
  key, label: label(key), visible, disabled: key === 'serialNumber',
}));
const visibleFilters = computed(() => filterSettings.value.filter((item) => item.visible).map((item) => item.key));
const visibleColumns = computed(() => columnSettings.value.filter((item) => item.visible).map((item) => item.key));
const filterOpen = ref(false);
const columnsOpen = ref(false);
const emptyFilters = () => ({
  serialNumber: '', dynamicDataAccessCode: '', type: undefined as FailureRecord['type'] | undefined,
  errorCode: '', errorMessage: '', failedAt: [] as string[],
});
const draft = ref(emptyFilters());
const applied = ref(emptyFilters());
const page = ref(1);
const pageSize = ref(10);
const sort = ref<{ key: Field; direction: 'ascend' | 'descend' } | null>({ key: 'failedAt', direction: 'descend' });
const collator = computed(() => new Intl.Collator(locale.value, { numeric: true }));

function applyFilters() {
  applied.value = { ...draft.value, failedAt: [...(draft.value.failedAt ?? [])] };
  page.value = 1;
}

function resetFilters() {
  draft.value = emptyFilters();
  applyFilters();
}

function updateFilters(items: ColumnSettingsItem[]) {
  filterSettings.value = items.map(({ key, visible }) => ({ key: key as Field, visible }));
  const empty = emptyFilters();
  for (const { key, visible } of filterSettings.value) {
    if (!visible) {
      Object.assign(draft.value, { [key]: empty[key] });
      Object.assign(applied.value, { [key]: empty[key] });
    }
  }
  page.value = 1;
}

function updateColumns(items: ColumnSettingsItem[]) {
  columnSettings.value = items.map(({ key, visible }) => ({ key: key as Field, visible }));
  if (sort.value && !visibleColumns.value.includes(sort.value.key)) changeSort(sort.value.key, '');
}

function changeSort(key: string, direction: string) {
  sort.value = direction === 'ascend' || direction === 'descend' ? { key: key as Field, direction } : null;
  page.value = 1;
}

const textFields = ['serialNumber', 'dynamicDataAccessCode', 'errorCode', 'errorMessage'] as const;
const hasFilters = computed(() => Object.values(applied.value).some((value) => typeof value === 'string' ? value.trim() : value?.length));
const filteredRows = computed(() => {
  const filters = applied.value;
  const [start, end] = filters.failedAt;
  const textQueries = textFields.map((key) => [key, filters[key].trim().toLowerCase()] as const);
  const matches = failures.filter((record) => {
    const date = record.failedAt.slice(0, 10);
    return (!filters.type || record.type === filters.type)
      && (!start || date >= start)
      && (!end || date <= end)
      && textQueries.every(([key, query]) => !query || valueOf(record, key)?.toLowerCase().includes(query));
  });
  if (!sort.value) return matches;
  const { key, direction } = sort.value;
  return matches.sort((left, right) => {
    const a = valueOf(left, key);
    const b = valueOf(right, key);
    if (!a || !b) return Number(!a) - Number(!b);
    const order = collator.value.compare(a, b);
    return direction === 'ascend' ? order : -order;
  });
});
const rows = computed(() => filteredRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const columns = computed<TableColumnData[]>(() => visibleColumns.value.map((key) => ({
  title: () => h('button', { type: 'button', class: 'app-table-sort-label' }, label(key)),
  dataIndex: key,
  slotName: key,
  width: widths[key],
  fixed: key === 'serialNumber' ? 'left' : undefined,
  cellClass: key === 'failedAt' ? 'battery-failed-at' : undefined,
  headerCellClass: key === 'failedAt' ? 'battery-failed-at' : undefined,
  sortable: { sorter: true, sortDirections: ['ascend', 'descend'], sortOrder: sort.value?.key === key ? sort.value.direction : '' },
})));
const tableWidth = computed(() => visibleColumns.value.reduce((sum, key) => sum + widths[key], 0));

const exportOpen = ref(false);
const exporting = ref(false);

async function exportRows() {
  if (exporting.value || !filteredRows.value.length) return;
  exporting.value = true;
  try {
    const name = t('battery.failures.tab');
    const keys = visibleColumns.value;
    const blob = await makeBatteryExport([{
      name, headers: keys.map(label), rows: filteredRows.value.map((record) => keys.map((key) => valueOf(record, key))),
    }]);
    const time = new Date().toLocaleString('sv-SE');
    const stamp = time.replace(/\D/g, '');
    taskCenter.addDownloadTask({
      id: `battery-failures-${Date.now()}`, module: 'batteryDynamic', fileStamp: stamp,
      operator: profile.profile.displayName, time, status: 'success', fileUrl: URL.createObjectURL(blob),
      fileName: `${name}_${stamp}.xlsx`,
    });
    exportOpen.value = false;
    Message.success(t('battery.exported'));
    taskCenter.open('download');
  } catch {
    Message.error(t('audit.export.fail'));
  } finally {
    exporting.value = false;
  }
}
</script>

<template>
  <div class="battery-filter-panel">
    <slot name="tabs" />
    <div v-show="!active"><slot name="filters" /></div>
    <form v-show="active" class="app-filter-strip" @submit.prevent="applyFilters">
      <div v-for="key in visibleFilters" :key="key" class="app-filter-field">
        <label class="app-field-label" :for="`battery-failure-filter-${key}`">{{ label(key) }}</label>
        <a-range-picker
          v-if="key === 'failedAt'"
          id="battery-failure-filter-failedAt"
          v-model="draft.failedAt"
          class="app-filter-control"
          value-format="YYYY-MM-DD"
          :trigger-props="{ contentClass: 'battery-date-popup' }"
          role="group"
          :aria-label="label(key)"
        />
        <a-select
          v-else-if="key === 'type'"
          id="battery-failure-filter-type"
          v-model="draft.type"
          class="app-filter-control"
          :placeholder="t('audit.filters.all')"
          :aria-label="label(key)"
          allow-clear
        >
          <a-option v-for="type in types" :key="type" :value="type">{{ typeLabel(type) }}</a-option>
        </a-select>
        <a-input
          v-else
          v-model="draft[key]"
          :input-attrs="{ id: `battery-failure-filter-${key}` }"
          class="app-filter-control"
          :placeholder="t('battery.input', { field: label(key) })"
          allow-clear
        />
      </div>
      <div class="app-filter-actions">
        <a-button type="primary" html-type="submit">
          <template #icon><IconSearch /></template>
          {{ t('audit.filters.search') }}
        </a-button>
        <a-button class="app-btn-neutral" @click="resetFilters">
          <template #icon><IconRefresh /></template>
          {{ t('audit.filters.reset') }}
        </a-button>
        <ColumnSettingsPopover
          v-model:visible="filterOpen"
          :items="settingsItems(filterSettings)"
          :default-items="defaults"
          :title="t('audit.filters.settings')"
          :list-aria-label="t('audit.filters.settings')"
          :show-label="t('audit.filters.show')"
          :restore-label="t('audit.filters.restore')"
          @change="updateFilters"
        >
          <a-tooltip :content="t('audit.filters.settings')">
            <a-button class="app-btn-neutral icon-button" :aria-label="t('audit.filters.settings')"><IconFilter /></a-button>
          </a-tooltip>
        </ColumnSettingsPopover>
      </div>
    </form>
  </div>

  <div v-show="!active"><slot name="list" /></div>
  <section v-if="active" class="battery-failures" :aria-label="t('battery.failures.tab')">
    <div class="list-toolbar">
      <a-button class="app-btn-neutral" :disabled="!filteredRows.length || exporting" @click="exportOpen = true">
        <template #icon><IconDownload /></template>
        {{ t('audit.actions.export') }}
      </a-button>
      <ColumnSettingsPopover
        v-model:visible="columnsOpen"
        :items="settingsItems(columnSettings)"
        :default-items="defaults"
        :title="t('audit.columns.settings')"
        :list-aria-label="t('audit.columns.settings')"
        :show-label="t('audit.filters.show')"
        :restore-label="t('audit.filters.restore')"
        @change="updateColumns"
      >
        <a-tooltip :content="t('audit.columns.settings')">
          <a-button class="app-btn-neutral icon-button" :aria-label="t('audit.columns.settings')"><IconSettings /></a-button>
        </a-tooltip>
      </ColumnSettingsPopover>
    </div>
    <a-table
      row-key="id"
      :columns="columns"
      :data="rows"
      :pagination="false"
      :bordered="false"
      :scroll="{ x: tableWidth }"
      @sorter-change="changeSort"
    >
      <template v-for="key in fields" #[key]="{ record }">{{ valueOf(record, key) || '—' }}</template>
      <template #empty>
        <a-empty :description="hasFilters ? t('battery.failures.noMatch') : t('battery.failures.empty')" />
      </template>
    </a-table>
    <BatteryPagination v-model:page="page" v-model:page-size="pageSize" :total="filteredRows.length" :label="t('battery.failures.pagination')" />
  </section>
  <ConfirmDialog
    :visible="exportOpen"
    :title="t('audit.exportNotice.title')"
    :description="[t('battery.failures.exportScope', { count: filteredRows.length }), t('audit.exportNotice.line2')]"
    :close-label="t('audit.actions.close')"
    :cancel-label="t('audit.exportNotice.cancel')"
    :confirm-label="t('audit.exportNotice.confirm')"
    :loading="exporting"
    @cancel="exportOpen = false"
    @confirm="exportRows"
  />
</template>

<style scoped>
.battery-filter-panel, .battery-failures { min-width: 0; padding: 16px; border-radius: 2px; background: var(--app-surface); }
.list-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.icon-button { display: inline-grid; width: 32px; height: 32px; padding: 0; place-items: center; }
.battery-failures :deep(.arco-table-th) { font-weight: 400; white-space: nowrap; }
.battery-failures :deep(.arco-table-td) { word-break: normal; overflow-wrap: anywhere; }
.battery-failures :deep(.arco-table-th.battery-failed-at.arco-table-col-sorted) { background-color: var(--color-neutral-2); }
.battery-failures :deep(.battery-failed-at .arco-table-cell-with-sorter:hover) { background-color: transparent; }
.battery-failures :deep(.arco-table-td.battery-failed-at.arco-table-col-sorted) { background-color: var(--app-surface); }
</style>
