import "server-only";

export async function readBoundedText(
  body: ReadableStream<Uint8Array> | null,
  maximum: number,
  signal: AbortSignal,
) {
  if (!body) throw new Error("missing_body");
  const reader = body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  const cancel = () => {
    void reader.cancel().catch(() => {});
  };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    signal.throwIfAborted();
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maximum) throw new Error("oversized_body");
      parts.push(chunk.value);
    }
    signal.throwIfAborted();
    return Buffer.concat(parts).toString("utf8");
  } finally {
    signal.removeEventListener("abort", cancel);
    cancel();
  }
}
