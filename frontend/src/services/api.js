async function check(res) {
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  throw new Error(body.error || 'Server error. Is the backend running?');
}
export async function uploadFile(file) {
  const body = new FormData();
  body.append('file', file);
  return (await check(await fetch('/api/upload', { method: 'POST', body }))).json();
}
export async function exportFile(columns, rows, format) {
  const res = await check(await fetch('/api/export', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ columns, rows, format }),
  }));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await res.blob());
  a.download = `cleaned-inventory.${format}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
