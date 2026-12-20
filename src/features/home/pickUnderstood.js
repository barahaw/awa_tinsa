export async function pickFirstUnderstood(alternatives, understand, context) {
  const list = Array.isArray(alternatives) ? alternatives.slice(0, 5) : []
  for (const alt of list) {
    const res = await understand(alt, context)
    if (res?.status === 'ok') return { alt, res }
  }
  return null
}
