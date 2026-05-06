<template>
  <div class="text-center">
    <v-row justify="center">
      <v-col cols="12" md="8">
        <v-card class="pa-8" elevation="2">
          <v-card-text>
            <v-icon size="120" color="grey-lighten-1">
              mdi-help-circle
            </v-icon>
            <h1 class="text-h2 mt-4 mb-2">404</h1>
            <h2 class="text-h4 mb-4">Page Not Found</h2>
            <p class="text-body-1 mb-6">
              The page you're looking for doesn't exist or has been moved.
            </p>
            <v-btn color="primary" variant="elevated" to="/">
              <v-icon class="mr-2">mdi-home</v-icon>
              Go Home
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  name: 'NotFound'
}
</script>

<style scoped>
.text-center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

:deep(.v-card) {
  border-radius: 16px;
  transition: all 0.3s ease;
  border: none;
  background: var(--v-theme-surface);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
}

:deep(.v-card:hover) {
  transform: translateY(-8px);
  box-shadow: 0 30px 80px rgba(102, 126, 234, 0.2);
}

h1 {
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 16px;
  font-size: 72px !important;
}

h2 {
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.text-body-1 {
  color: #666;
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 24px;
}

:deep(.v-btn) {
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

:deep(.v-btn:hover:not(:disabled)) {
  transform: translateY(-3px);
  box-shadow: 0 12px 24px rgba(102, 126, 234, 0.4);
}

:deep(.v-icon) {
  animation: fadeInScale 0.6s ease;
}

@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
