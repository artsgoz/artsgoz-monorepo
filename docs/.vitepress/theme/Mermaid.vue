<script setup lang="ts">
import { useData } from 'vitepress';
import { onMounted, ref, watch } from 'vue';

const props = defineProps<{
  code: string;
}>();

const { isDark } = useData();
const svg = ref('');
const error = ref('');

let renderCount = 0;
const instanceId = Math.random().toString(36).slice(2, 9);

async function renderDiagram() {
  try {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark.value ? 'dark' : 'default',
      securityLevel: 'loose',
    });

    const decoded = decodeURIComponent(props.code);
    const id = `mermaid-${instanceId}-${++renderCount}`;
    const { svg: rendered } = await mermaid.render(id, decoded);
    svg.value = rendered;
    error.value = '';
  } catch (err) {
    svg.value = '';
    error.value = err instanceof Error ? err.message : String(err);
  }
}

onMounted(renderDiagram);
watch([isDark, () => props.code], renderDiagram);
</script>

<template>
  <div class="mermaid-diagram">
    <div v-if="svg" class="mermaid-svg" v-html="svg" />
    <pre v-else-if="error" class="mermaid-error">{{ error }}</pre>
  </div>
</template>

<style scoped>
.mermaid-diagram {
  margin: 16px 0;
  overflow-x: auto;
}

.mermaid-svg {
  display: flex;
  justify-content: center;
}

.mermaid-svg :deep(svg) {
  max-width: 100%;
  height: auto;
}

.mermaid-error {
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--vp-c-danger-soft);
  color: var(--vp-c-danger-1);
  font-size: 13px;
  white-space: pre-wrap;
}
</style>
