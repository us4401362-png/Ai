interface Env {
  REMOVE_BG_API_KEY?: string;
}

export async function onRequestGet(context: { env: Env }): Promise<Response> {
  const cloudAiConfigured = Boolean(context.env.REMOVE_BG_API_KEY?.trim());
  return new Response(
    JSON.stringify({
      cloudAiConfigured,
      maxFileSizeBytes: 10 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    }
  );
}
