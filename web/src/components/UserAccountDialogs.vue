<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import { ElMessage, type FormRules } from "element-plus";
import { ZttDialog, ZttForm } from "@ztt/ui";
import {
  DEFAULT_USER,
  MIN_PASSWORD_LENGTH,
  validatePasswordChange,
  type UserProfile,
} from "../state/userSession";

export type AccountDialogMode = "password" | "logout" | "login" | null;

const props = defineProps<{
  mode: AccountDialogMode;
  user: UserProfile | null;
}>();

const emit = defineEmits<{
  "update:mode": [mode: AccountDialogMode];
  "logged-out": [];
  "logged-in": [user: UserProfile];
  "password-changed": [];
}>();

const passwordFormRef = ref<InstanceType<typeof ZttForm> | null>(null);
const loginFormRef = ref<InstanceType<typeof ZttForm> | null>(null);

const passwordForm = reactive({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const loginForm = reactive({
  username: DEFAULT_USER.name,
  password: "",
});

const passwordRules: FormRules = {
  oldPassword: [{ required: true, message: "请输入原密码", trigger: "blur" }],
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: MIN_PASSWORD_LENGTH, message: `新密码至少 ${MIN_PASSWORD_LENGTH} 位`, trigger: "blur" },
    {
      validator: (_rule, value: string, callback) => {
        if (value && value === passwordForm.oldPassword) {
          callback(new Error("新密码不能与原密码相同"));
          return;
        }
        callback();
      },
      trigger: "blur",
    },
  ],
  confirmPassword: [
    { required: true, message: "请再次输入新密码", trigger: "blur" },
    {
      validator: (_rule, value: string, callback) => {
        if (value && value !== passwordForm.newPassword) {
          callback(new Error("两次输入的新密码不一致"));
          return;
        }
        callback();
      },
      trigger: "blur",
    },
  ],
};

const loginRules: FormRules = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
};

function resetPasswordForm(): void {
  passwordForm.oldPassword = "";
  passwordForm.newPassword = "";
  passwordForm.confirmPassword = "";
  passwordFormRef.value?.clearValidate();
}

function resetLoginForm(): void {
  loginForm.username = props.user?.name || DEFAULT_USER.name;
  loginForm.password = "";
  loginFormRef.value?.clearValidate();
}

watch(
  () => props.mode,
  (next) => {
    if (next === "password") resetPasswordForm();
    else if (next === "login") resetLoginForm();
  },
);

function close(): void {
  emit("update:mode", null);
}

function onDialogVisible(visible: boolean): void {
  if (!visible) close();
}

async function onSubmitPassword(): Promise<void> {
  const valid = await passwordFormRef.value?.validate();
  if (!valid) return;
  const check = validatePasswordChange(passwordForm);
  if (!check.ok) {
    ElMessage.warning(check.message);
    return;
  }
  emit("password-changed");
  ElMessage.success("密码修改成功");
  close();
}

function onConfirmLogout(): void {
  emit("logged-out");
  ElMessage.success("已退出登录");
  close();
}

async function onSubmitLogin(): Promise<void> {
  const valid = await loginFormRef.value?.validate();
  if (!valid) return;
  const name = loginForm.username.trim();
  if (!name) return;
  emit("logged-in", { name });
  ElMessage.success("登录成功");
  close();
}
</script>

<template>
  <ZttDialog
    :model-value="props.mode === 'password'"
    title="修改密码"
    width="440px"
    confirm-text="确认修改"
    @update:model-value="onDialogVisible"
    @confirm="onSubmitPassword"
    @cancel="close"
  >
    <ZttForm
      ref="passwordFormRef"
      class="account-dialog__form"
      :model="passwordForm"
      :rules="passwordRules"
      label-width="96px"
    >
      <el-form-item label="原密码" prop="oldPassword">
        <el-input
          v-model="passwordForm.oldPassword"
          type="password"
          show-password
          autocomplete="current-password"
          placeholder="请输入原密码"
        />
      </el-form-item>
      <el-form-item label="新密码" prop="newPassword">
        <el-input
          v-model="passwordForm.newPassword"
          type="password"
          show-password
          autocomplete="new-password"
          placeholder="至少 6 位字符"
        />
      </el-form-item>
      <el-form-item label="确认新密码" prop="confirmPassword">
        <el-input
          v-model="passwordForm.confirmPassword"
          type="password"
          show-password
          autocomplete="new-password"
          placeholder="请再次输入新密码"
          @keydown.enter.prevent="onSubmitPassword"
        />
      </el-form-item>
    </ZttForm>
  </ZttDialog>

  <ZttDialog
    :model-value="props.mode === 'logout'"
    title="退出登录"
    width="400px"
    confirm-text="退出登录"
    @update:model-value="onDialogVisible"
    @confirm="onConfirmLogout"
    @cancel="close"
  >
    <p class="account-dialog__prompt">
      确定退出当前账号（{{ props.user?.name ?? "" }}）吗？
    </p>
  </ZttDialog>

  <ZttDialog
    :model-value="props.mode === 'login'"
    title="账号登录"
    width="420px"
    confirm-text="登录"
    @update:model-value="onDialogVisible"
    @confirm="onSubmitLogin"
    @cancel="close"
  >
    <ZttForm
      ref="loginFormRef"
      class="account-dialog__form"
      :model="loginForm"
      :rules="loginRules"
      label-width="76px"
    >
      <el-form-item label="用户名" prop="username">
        <el-input
          v-model="loginForm.username"
          autocomplete="username"
          placeholder="请输入用户名"
        />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          show-password
          autocomplete="current-password"
          placeholder="请输入密码"
          @keydown.enter.prevent="onSubmitLogin"
        />
      </el-form-item>
    </ZttForm>
  </ZttDialog>
</template>

<style scoped>
.account-dialog__form :deep(.el-form-item:last-child) {
  margin-bottom: var(--ztt-space-2);
}

.account-dialog__prompt {
  margin: var(--ztt-space-2) 0;
  color: var(--ztt-color-text-primary);
  font-size: var(--ztt-font-size-md);
  line-height: var(--ztt-font-line-height-md);
}
</style>
