<script lang="ts">
  // Logo provisório (docs/brand/logo.svg): 5 botões Ameixa ligados por um fio. Sem o nome
  // escrito: o nome aparece ao lado, como texto (appName). Decorativo.
  const { size = 28 }: { size?: number } = $props()
  const buttons = [20, 40, 60, 80, 100]
</script>

<svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
  <rect x="2" y="2" width="116" height="116" rx="28" fill="#1E2A33" />
  <rect
    x="8"
    y="8"
    width="104"
    height="104"
    rx="22"
    fill="none"
    stroke="#4E6578"
    stroke-width="2"
    stroke-dasharray="5 4"
  />
  <g transform="translate(60 60) scale(.8) translate(-60 -60)">
    <line
      x1="11"
      y1="109"
      x2="109"
      y2="11"
      stroke="#E8B04A"
      stroke-width="4"
      stroke-linecap="round"
    />
    {#each buttons as cx (cx)}
      <circle {cx} cy={120 - cx} r="10.5" fill="#A78BFA" stroke="#F4EBDD" stroke-width="3" />
      <circle cx={cx - 3.5} cy={120 - cx - 3.5} r="1.9" fill="#1E2A33" />
      <circle cx={cx - 3.5} cy={120 - cx + 3.5} r="1.9" fill="#1E2A33" />
      <circle cx={cx + 3.5} cy={120 - cx - 3.5} r="1.9" fill="#1E2A33" />
      <circle cx={cx + 3.5} cy={120 - cx + 3.5} r="1.9" fill="#1E2A33" />
    {/each}
  </g>
</svg>
