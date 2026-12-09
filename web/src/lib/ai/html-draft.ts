/** AI drafts are untrusted content and must not be rendered without isolation or published without review. */
export async function generateHtmlDraft(instructions: string, apiKey: string, model: string, fetcher: typeof fetch = fetch): Promise<string> {
  const response = await fetcher("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, temperature: 0.3, max_tokens: 1800, messages: [
      { role: "system", content: "สร้าง HTML fragment ภาษาไทยสำหรับโปรโมชั่นหรือข่าวสารตามข้อมูลที่ผู้ใช้ให้เท่านั้น ไม่แต่งราคา วันที่ เงื่อนไข หรือข้อเท็จจริงที่ไม่ได้ระบุ หากข้อมูลไม่พอให้ระบุว่าต้องตรวจสอบ ห้าม script, form, iframe, inline event handler หรือ JavaScript URL ตอบเฉพาะ HTML fragment ไม่ใช้ markdown" },
      { role: "user", content: instructions },
    ] }), signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("provider error");
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim() || content.length > 30000) throw new Error("invalid response");
  return content.trim().replace(/^```(?:html)?\s*/i, "").replace(/\s*```$/, "");
}
