<template>
  <div class="login-container">
    <v-row justify="center" align="center" style="min-height: 100vh; margin: 0;">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="pa-8" elevation="8">
          <div class="text-center mb-4">
            <v-avatar color="primary" size="64" class="mb-4">
              <v-icon size="36" color="white">mdi-fingerprint</v-icon>
            </v-avatar>
            <div class="text-h5 font-weight-bold" style="color: #667eea;">CERA Attendance</div>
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

:deep(.v-card) {
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.98) !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

:deep(.v-card-title) {
  color: #667eea;
  font-weight: 700;
  letter-spacing: 0.5px;
  font-size: 28px !important;
}

:deep(.v-card-subtitle) {
  color: #666;
  font-size: 15px;
  font-weight: 500;
}

:deep(.v-text-field .v-field) {
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
}

:deep(.v-text-field input) {
  color: #333;
  font-size: 15px;
}

:deep(.v-text-field .v-field__input) {
  min-height: 45px;
}

:deep(.v-text-field .v-field::before) {
  border-color: rgba(102, 126, 234, 0.3);
}

:deep(.v-text-field:hover .v-field::before) {
  border-color: rgba(102, 126, 234, 0.6);
}

:deep(.v-text-field.v-field--focused .v-field::before) {
  border-color: #667eea;
  border-width: 2px;
}

:deep(.v-btn[type="submit"]) {
  font-weight: 700;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

:deep(.v-btn[type="submit"]:hover:not(:disabled)) {
  transform: translateY(-3px);
  box-shadow: 0 12px 24px rgba(102, 126, 234, 0.4);
}

:deep(.v-alert) {
  border-radius: 8px;
  margin-top: 12px;
}
</style>
