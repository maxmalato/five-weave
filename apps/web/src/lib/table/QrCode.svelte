<script lang="ts">
  import qrcode from 'qrcode-generator'

  // QR do endereço da sala (sempre visível no lobby da mesa). Desenhado em SVG, nítido em TV.
  const { url, label }: { url: string; label: string } = $props()
  const matrix = $derived.by(() => {
    const qr = qrcode(0, 'M')
    qr.addData(url)
    qr.make()
    const size = qr.getModuleCount()
    const dark: [number, number][] = []
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) if (qr.isDark(r, c)) dark.push([r, c])
    }
    return { size, dark }
  })
</script>

<svg viewBox="-2 -2 {matrix.size + 4} {matrix.size + 4}" role="img" aria-label={label} class="qr">
  <rect x="-2" y="-2" width={matrix.size + 4} height={matrix.size + 4} fill="#F4EBDD" />
  {#each matrix.dark as [r, c] (`${String(r)}-${String(c)}`)}
    <rect x={c} y={r} width="1.02" height="1.02" fill="#1E2A33" />
  {/each}
</svg>

<style>
  .qr {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
