// ارتباط ساده با API تلگرام
export function createApi(token) {
  async function call(method, body) {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!data.ok) console.error(method, 'failed:', JSON.stringify(data));
    return data;
  }
  return { call };
}
