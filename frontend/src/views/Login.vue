<template>
  <div class="login-container">
    <v-row justify="center" align="center" style="min-height: 100vh; margin: 0;">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="login-card pa-8" elevation="0">
          <div class="text-center mb-4">
            <v-avatar color="primary" size="56" class="mb-4">
              <v-icon size="36" color="white">mdi-fingerprint</v-icon>
            </v-avatar>
            <div class="text-h5 font-weight-bold login-title">CERA Attendance</div>
            <div class="text-body-2 text-medium-emphasis mt-1">Sign in to continue</div>
          </div>
          
          <v-card-text>
            <v-form @submit.prevent="handleLogin" ref="form">
              <v-text-field
                v-model="email"
                label="Email"
                type="email"
                prepend-inner-icon="mdi-email"
                :rules="[rules.required, rules.email]"
                variant="outlined"
                class="mb-2"
              ></v-text-field>
              
              <v-text-field
                v-model="password"
                label="Password"
                :type="showPassword ? 'text' : 'password'"
                prepend-inner-icon="mdi-lock"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                @click:append-inner="showPassword = !showPassword"
                :rules="[rules.required]"
                variant="outlined"
                class="mb-4"
              ></v-text-field>
              
              <v-btn
                type="submit"
                color="primary"
                size="large"
                block
                :loading="loading"
                :disabled="loading"
              >
                Sign In
              </v-btn>
            </v-form>
          </v-card-text>
          
          <v-card-text v-if="error" class="text-center">
            <v-alert type="error" variant="tonal">
              {{ error }}
            </v-alert>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import api from '../../api-utils'

export default {
  name: 'Login',
  data() {
    return {
      email: '',
      password: '',
      showPassword: false,
      loading: false,
      error: '',
      rules: {
        required: v => !!v || 'This field is required',
        email: v => /.+@.+\..+/.test(v) || 'Invalid email address'
      }
    }
  },
  methods: {
    async handleLogin() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      this.loading = true
      this.error = ''

      try {
        const result = await api.auth.login(this.email, this.password)
        this.$router.push('/punch')
      } catch (err) {
        this.error = err.message || 'Login failed. Please try again.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  width: 100%;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

.login-card {
  border-radius: 20px;
  background: #ffffff !important;
  border: 1px solid #e5e7eb;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
}

.login-title {
  color: #0f172a;
}

:deep(.v-card-subtitle) {
  color: #666;
  font-size: 15px;
  font-weight: 500;
}

:deep(.v-text-field .v-field) {
  border-radius: 10px;
  background: #ffffff;
}

:deep(.v-text-field input) {
  color: #333;
  font-size: 15px;
}

:deep(.v-text-field .v-field__input) {
  min-height: 45px;
}

:deep(.v-text-field .v-field::before) {
  border-color: #cbd5e1;
}

:deep(.v-text-field:hover .v-field::before) {
  border-color: #94a3b8;
}

:deep(.v-text-field.v-field--focused .v-field::before) {
  border-color: #0f4c81;
  border-width: 2px;
}

:deep(.v-btn[type="submit"]) {
  font-weight: 700;
  text-transform: none;
  background: #0f4c81;
}

:deep(.v-alert) {
  border-radius: 8px;
  margin-top: 12px;
}
</style>
