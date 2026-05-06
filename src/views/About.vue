<template>
  <div>
    <v-row justify="center">
      <v-col cols="12" md="10">
        <v-card class="pa-6" elevation="2">
          <v-card-title class="text-h3 mb-4">
            About This Boilerplate
          </v-card-title>
          <v-card-text>
            <v-timeline>
              <v-timeline-item
                v-for="(feature, i) in features"
                :key="i"
                :dot-color="feature.color"
                size="small"
              >
                <template v-slot:opposite>
                  <span
                    :class="`text-h6 font-weight-bold ${feature.color}--text`"
                    v-text="feature.title"
                  ></span>
                </template>
                <div>
                  <div class="text-h6 mb-1">{{ feature.title }}</div>
                  <p>{{ feature.description }}</p>
                  <v-chip
                    v-for="tag in feature.tags"
                    :key="tag"
                    class="ma-1"
                    size="small"
                    :color="feature.color"
                    variant="outlined"
                  >
                    {{ tag }}
                  </v-chip>
                </div>
              </v-timeline-item>
            </v-timeline>
            
            <v-divider class="my-6"></v-divider>
            
            <v-alert type="info" variant="tonal" class="mb-4">
              <template v-slot:title>
                Getting Started
              </template>
              <template v-slot:text>
                Run <code>npm install</code> and then <code>npm run dev</code> to start the development server.
              </template>
            </v-alert>
            
            <v-card variant="outlined" class="mt-4">
              <v-card-title>Project Structure</v-card-title>
              <v-card-text>
                <pre><code>{{ projectStructure }}</code></pre>
              </v-card-text>
            </v-card>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  name: 'About',
  data() {
    return {
      features: [
        {
          title: 'Vue 3',
          description: 'Latest Vue.js with Composition API and Options API support.',
          color: 'green',
          tags: ['Reactive', 'Composition API', 'TypeScript Ready']
        },
        {
          title: 'Vuetify 3',
          description: 'Material Design component framework with extensive UI components.',
          color: 'blue',
          tags: ['Material Design', 'Dark Mode', 'Responsive']
        },
        {
          title: 'Vuex 4',
          description: 'State management pattern and library for Vue.js applications.',
          color: 'purple',
          tags: ['State Management', 'Modules', 'DevTools']
        },
        {
          title: 'Vue Router 4',
          description: 'Official router for Vue.js with navigation guards.',
          color: 'orange',
          tags: ['Routing', 'Navigation Guards', 'Lazy Loading']
        }
      ],
      projectStructure: `src/
├── components/     # Vue components
├── router/         # Vue Router configuration
├── store/          # Vuex store with modules
├── views/          # Page components
├── App.vue         # Root component
└── main.js         # Application entry point`
    }
  }
}
</script>

<style scoped>
.text-h3 {
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 24px;
}

:deep(.v-card) {
  border-radius: 12px;
  transition: all 0.3s ease;
  border: none;
  background: var(--v-theme-surface);
}

:deep(.v-card:hover) {
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

:deep(.v-timeline) {
  padding: 0;
}

:deep(.v-timeline-item) {
  padding: 24px 0;
}

:deep(.v-timeline-item:not(:last-child)::after) {
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
}

:deep(.v-chip) {
  font-weight: 500;
  border-radius: 6px;
}

:deep(.v-alert) {
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

:deep(code) {
  background: rgba(102, 126, 234, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  color: #667eea;
  font-weight: 500;
}

:deep(pre) {
  background: rgba(102, 126, 234, 0.05);
  border: 1px solid rgba(102, 126, 234, 0.2);
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;
}

.text-h6 {
  font-weight: 600;
}

:deep(.v-btn) {
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
}

:deep(.v-btn:hover:not(:disabled)) {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.2);
}
</style>
