import { ref } from 'vue';
import { defineStore } from 'pinia';

export interface UserCenterProfile {
  displayName: string;
  loginAccount?: string;
  department?: string;
  role?: 'superAdmin';
  avatarUrl: string | null;
  canViewAudit?: boolean;
}

export const useUserProfileStore = defineStore('user-profile', () => {
  // 本地演示数据；接入用户中心后由其响应替换此值。
  const profile = ref<UserCenterProfile>({ displayName: '张三', loginAccount: '199****0100', department: '平台运营部', role: 'superAdmin', avatarUrl: null, canViewAudit: true });

  function setUserCenterProfile(next: UserCenterProfile) {
    profile.value = next;
  }

  return { profile, setUserCenterProfile };
});
