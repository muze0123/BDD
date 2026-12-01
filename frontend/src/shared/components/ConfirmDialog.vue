<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import { IconClose, IconInfoCircle } from '@arco-design/web-vue/es/icon';

const props = defineProps<{
  visible: boolean;
  title: string;
  description: string[];
  closeLabel: string;
  cancelLabel: string;
  confirmLabel: string;
  loading: boolean;
}>();

const emit = defineEmits<{ cancel: []; confirm: [] }>();
const titleId = useId();
const descriptionId = useId();
const closeButton = ref<HTMLButtonElement | null>(null);
let returnTarget: HTMLElement | null = null;
let cancelled = false;

watch(() => props.visible, (visible) => {
  if (!visible) return;
  cancelled = false;
  returnTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null;
});

function cancel() {
  if (props.loading) return;
  cancelled = true;
  emit('cancel');
}

function restoreFocus() {
  if (cancelled) returnTarget?.focus({ preventScroll: true });
  returnTarget = null;
}
</script>

<template>
  <a-modal
    :visible="visible"
    role="alertdialog"
    aria-modal="true"
    :aria-labelledby="titleId"
    :aria-describedby="descriptionId"
    modal-class="app-confirm-dialog"
    :width="560"
    align-center
    :closable="false"
    :mask-closable="!loading"
    :esc-to-close="!loading"
    @cancel="cancel"
    @open="closeButton?.focus({ preventScroll: true })"
    @close="restoreFocus"
  >
    <template #title>
      <button v-if="!loading" ref="closeButton" class="confirm-close" type="button" :aria-label="closeLabel" @click="cancel">
        <IconClose />
      </button>
    </template>
    <div class="confirm-main">
      <span class="confirm-icon" aria-hidden="true"><IconInfoCircle /></span>
      <div class="confirm-copy">
        <h2 :id="titleId">{{ title }}</h2>
        <div :id="descriptionId" class="confirm-description">
          <p v-for="(line, index) in description" :key="index">{{ line }}</p>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button class="app-btn-neutral" :disabled="loading" @click="cancel">{{ cancelLabel }}</a-button>
      <a-button type="primary" :loading="loading" @click="emit('confirm')">{{ confirmLabel }}</a-button>
    </template>
  </a-modal>
</template>

<style scoped>
/* Arco locks the body width while the modal is open. Keep that width within the viewport. */
:global(body:has(.app-confirm-dialog)) { max-width: 100%; }
:global(.app-confirm-dialog.arco-modal) {
  display: inline-flex;
  flex-direction: column;
  height: 250px;
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 32px);
  border-radius: 4px;
}
:global(.app-confirm-dialog .arco-modal-header) { height: 48px; border-bottom: 0; }
:global(.app-confirm-dialog .arco-modal-body) {
  display: flex;
  flex: 1;
  align-items: safe center;
  min-height: 0;
  padding: 0 20px;
  overflow: auto;
}
:global(.app-confirm-dialog.arco-modal .arco-modal-footer) {
  padding: 16px 20px 18px;
  border-top: 0;
}
.confirm-close {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 4px;
  color: var(--color-text-2);
  background: transparent;
  font-size: 14px;
  cursor: pointer;
}
.confirm-close:hover { background: var(--color-fill-2); }
.confirm-main { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.confirm-icon { display: grid; flex: 0 0 20px; height: 24px; place-items: center; color: var(--app-confirm-icon); font-size: 20px; }
.confirm-copy { min-width: 0; overflow-wrap: anywhere; }
.confirm-copy h2 { margin: 0; color: var(--color-text-1); font-size: 16px; font-weight: 600; line-height: 24px; }
.confirm-description { display: grid; gap: 4px; margin-top: 8px; color: var(--app-confirm-desc); font-size: 14px; line-height: 22px; }
.confirm-description:empty { display: none; }
.confirm-description p { margin: 0; }
</style>
