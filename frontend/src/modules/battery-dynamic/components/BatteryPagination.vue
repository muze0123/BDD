<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { IconLeft, IconRight } from '@arco-design/web-vue/es/icon';

const props = defineProps<{ total: number; label: string }>();
const page = defineModel<number>('page', { required: true });
const pageSize = defineModel<number>('pageSize', { required: true });
const { t } = useI18n();
const id = useId();
const jumpPage = ref<number>();
const totalPages = computed(() => Math.max(1, Math.ceil(props.total / pageSize.value)));
const pageNumbers = computed(() => {
  const count = Math.min(totalPages.value, 5);
  const start = Math.min(Math.max(page.value - Math.floor(count / 2), 1), totalPages.value - count + 1);
  return Array.from({ length: count }, (_, index) => start + index);
});

watch([page, pageSize, () => props.total], () => { jumpPage.value = undefined; });

function setPage(value: number) {
  page.value = Math.min(Math.max(Math.trunc(value), 1), totalPages.value);
  jumpPage.value = undefined;
}

function changePageSize(value: unknown) {
  if (typeof value !== 'number') return;
  pageSize.value = value;
  setPage(1);
}
</script>

<template>
  <nav class="pagination app-pagination" :aria-label="label">
    <span class="pagination-total">{{ t('audit.pagination.total', { count: total }) }}</span>
    <a-select class="app-page-size" :model-value="pageSize" :aria-label="t('audit.table.pageSize')" @update:model-value="changePageSize">
      <a-option v-for="size in [10, 20, 50]" :key="size" :value="size">{{ t('audit.pagination.perPage', { count: size }) }}</a-option>
    </a-select>
    <div class="pagination-pages">
      <button class="pagination-arrow" type="button" :disabled="page === 1" :aria-label="t('audit.pagination.previous')" @click="setPage(page - 1)">
        <IconLeft />
      </button>
      <button
        v-for="number in pageNumbers"
        :key="number"
        class="pagination-number"
        :class="{ active: page === number }"
        type="button"
        :aria-current="page === number ? 'page' : undefined"
        @click="setPage(number)"
      >{{ number }}</button>
      <button class="pagination-arrow" type="button" :disabled="page === totalPages" :aria-label="t('audit.pagination.next')" @click="setPage(page + 1)">
        <IconRight />
      </button>
    </div>
    <div class="pagination-jumper">
      <label :for="`battery-page-jump-${id}`">{{ t('audit.pagination.jumpTo') }}</label>
      <a-input-number
        v-model="jumpPage"
        class="app-page-jump"
        :min="1"
        :max="totalPages"
        :precision="0"
        :placeholder="String(page)"
        :input-attrs="{ id: `battery-page-jump-${id}` }"
        hide-button
        @press-enter="setPage(jumpPage ?? page)"
      />
      <span>{{ t('audit.pagination.totalPages', { count: totalPages }) }}</span>
    </div>
  </nav>
</template>

<style scoped>
.pagination { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 16px; }
.pagination-total, .pagination-jumper { color: var(--color-text-3); font-size: 14px; line-height: 22px; }
.pagination-total, .pagination-pages { margin-inline-end: 8px; }
.pagination-pages, .pagination-jumper { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
</style>
