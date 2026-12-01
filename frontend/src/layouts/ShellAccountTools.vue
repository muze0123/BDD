<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { IconCheck, IconHistory, IconMoon, IconNotification, IconPoweroff, IconRight, IconSun, IconUser } from '@arco-design/web-vue/es/icon';
import { useUserProfileStore } from '../app/stores/userProfile';
import { setThemeMode, themeMode } from '../design/theme';
import avatarPlaceholder from '../assets/user-avatar-placeholder.svg';

const { t } = useI18n();
const route = useRoute();
const user = useUserProfileStore();
const themeOpen = ref(false);
const messageHintOpen = ref(false);
const accountOpen = ref(false);
const avatarButton = ref<HTMLButtonElement | null>(null);
const avatarFailed = ref(false);
const openDataOrigin = import.meta.env.VITE_OPENDATA_ORIGIN?.trim();
let auditHref: string | undefined;
if (openDataOrigin) {
  try {
    const url = new URL('/settings/audit', openDataOrigin);
    if (url.protocol === 'https:' || url.protocol === 'http:') auditHref = url.href;
  } catch {
    // Use the pending destination until the OpenData origin is configured.
  }
}
const avatarSrc = computed(() => (!avatarFailed.value && user.profile.avatarUrl) || avatarPlaceholder);

watch(() => user.profile.avatarUrl, () => { avatarFailed.value = false; });
watch(() => route.fullPath, () => {
  accountOpen.value = false;
  messageHintOpen.value = false;
});

function selectTheme(value: unknown) {
  if (value === 'light' || value === 'dark') setThemeMode(value);
  themeOpen.value = false;
}

function openAccountFromKeyboard() {
  accountOpen.value = true;
  void nextTick(() => document.getElementById('shell-account-first-link')?.focus());
}

function dismissAccount() {
  accountOpen.value = false;
  avatarButton.value?.focus();
}
</script>

<template>
  <a-dropdown v-model:popup-visible="themeOpen" trigger="hover" position="br" @select="selectTheme">
    <button class="shell-icon-button" type="button" :aria-label="t('shell.theme')" @click="themeOpen = true" @keydown.esc="themeOpen = false">
      <IconMoon v-if="themeMode === 'dark'" :size="19" />
      <IconSun v-else :size="19" />
    </button>
    <template #content>
      <a-doption value="light" :class="{ 'shell-option-selected': themeMode === 'light' }">
        <template #icon><IconSun /></template>
        {{ t('shell.light') }}<IconCheck v-if="themeMode === 'light'" class="shell-option-check" />
      </a-doption>
      <a-doption value="dark" :class="{ 'shell-option-selected': themeMode === 'dark' }">
        <template #icon><IconMoon /></template>
        {{ t('shell.dark') }}<IconCheck v-if="themeMode === 'dark'" class="shell-option-check" />
      </a-doption>
    </template>
  </a-dropdown>

  <slot />

  <a-tooltip v-model:popup-visible="messageHintOpen" :content="t('shell.messageCenter')" position="bottom" content-class="app-tooltip-light" arrow-class="app-tooltip-light-arrow">
    <router-link class="shell-icon-button" to="/opendata/messages" :aria-label="t('shell.messageCenter')" @focus="messageHintOpen = true" @blur="messageHintOpen = false" @keydown.esc="messageHintOpen = false">
      <IconNotification :size="19" />
    </router-link>
  </a-tooltip>

  <a-popover v-model:popup-visible="accountOpen" trigger="hover" position="br" :show-arrow="false" content-class="shell-account-popover">
    <button ref="avatarButton" class="shell-icon-button shell-profile-trigger" type="button" :aria-label="t('shell.accountMenu')" :aria-expanded="accountOpen" @click="accountOpen = true" @keydown.enter.prevent="openAccountFromKeyboard" @keydown.space.prevent="openAccountFromKeyboard" @keydown.esc="dismissAccount">
      <a-avatar :size="28"><img :src="avatarSrc" alt="" @error="avatarFailed = true" /></a-avatar>
    </button>
    <template #content>
      <section class="shell-account-panel" :aria-label="t('shell.accountMenu')" @keydown.esc.stop="dismissAccount">
        <div class="shell-profile">
          <a-avatar :size="48"><img :src="avatarSrc" alt="" @error="avatarFailed = true" /></a-avatar>
          <div class="shell-profile-details">
            <div>{{ user.profile.loginAccount }}<template v-if="user.profile.loginAccount"> ({{ user.profile.displayName }})</template><template v-else>{{ user.profile.displayName }}</template></div>
            <div v-if="user.profile.department" class="shell-profile-department">{{ user.profile.department }}</div>
            <a-tag v-if="user.profile.role === 'superAdmin'" size="small">{{ t('shell.superAdmin') }}</a-tag>
          </div>
        </div>
        <router-link id="shell-account-first-link" class="shell-account-link" to="/opendata/account" @click="accountOpen = false">
          <IconUser :size="16" />{{ t('shell.accountInfo') }}<IconRight class="shell-account-chevron" />
        </router-link>
        <template v-if="user.profile.canViewAudit">
          <a v-if="auditHref" class="shell-account-link" :href="auditHref">
            <IconHistory :size="16" />{{ t('shell.auditManagement') }}<IconRight class="shell-account-chevron" />
          </a>
          <router-link v-else class="shell-account-link" :to="{ name: 'opendata-audit' }" @click="accountOpen = false">
            <IconHistory :size="16" />{{ t('shell.auditManagement') }}<IconRight class="shell-account-chevron" />
          </router-link>
        </template>
        <router-link class="shell-account-link shell-account-logout" to="/opendata/login" @click="accountOpen = false">
          <IconPoweroff :size="16" />{{ t('shell.logout') }}
        </router-link>
      </section>
    </template>
  </a-popover>
</template>

<style scoped>
.shell-profile-trigger { padding: 0; }
.shell-account-panel { width: min(240px, calc(100vw - 56px)); }
.shell-profile { display: flex; align-items: flex-start; gap: 16px; padding: 12px 12px 20px; }
.shell-profile :deep(.arco-avatar) { flex: none; }
.shell-profile-details { display: grid; justify-items: start; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
.shell-profile-department { color: var(--color-text-3); font-size: 12px; }
.shell-profile-details :deep(.arco-tag) { margin-top: 8px; }
.shell-account-link { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 8px 12px; border-radius: 2px; color: var(--color-text-1); text-decoration: none; }
.shell-account-link:hover { background: var(--color-fill-2); }
.shell-account-chevron { margin-left: auto; color: var(--color-text-3); }
.shell-account-logout { margin-top: 8px; border-top: 1px solid var(--app-divider); }
</style>
