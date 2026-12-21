interface Env {
  REMOVE_BG_API_KEY?: string;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

function isValidImageMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  return isJpeg || isPng || isWebp;
}

function jsonError(error: string, code: string, status: number): Response {
  return new Response(JSON.stringify({ error, code }), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const apiKey = context.env.REMOVE_BG_API_KEY?.trim();
  if (!apiKey) {
    return jsonError(
      'Cloud AI is not configured on this deployment yet. Add REMOVE_BG_API_KEY in Cloudflare Pages Environment Variables, or switch to Browser AI for instant private local processing.',
      'CLOUD_AI_NOT_CONFIGURED',
      503
    );
  }

  let incomingForm: FormData;
  try {
    incomingForm = await context.request.formData();
  } catch {
    return jsonError('Invalid multipart upload payload.', 'UPLOAD_ERROR', 400);
  }

  const file = incomingForm.get('image_file');
  if (!(file instanceof File)) {
    return jsonError('No image file was received. Please upload a JPG, PNG, or WEBP image.', 'MISSING_FILE', 400);
  }

  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return jsonError('Unsupported file type. Please upload a JPG, PNG, or WEBP image.', 'INVALID_FILE_TYPE', 400);
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return jsonError('Image exceeds the 10 MB upload limit.', 'FILE_TOO_LARGE', 413);
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!isValidImageMagicBytes(buffer)) {
    return jsonError('The uploaded file is not a valid JPG, PNG, or WEBP image.', 'INVALID_IMAGE_SIGNATURE', 400);
  }

  const requestedSize = incomingForm.get('size') === 'auto' ? 'auto' : 'preview';
  const outbound = new FormData();
  const safeMime = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  outbound.append('image_file', new Blob([buffer], { type: safeMime }), 'upload');
  outbound.append('size', requestedSize);
  outbound.append('format', 'png');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30_000);

  try {
    const upstream = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: outbound,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!upstream.ok) {
      if (upstream.status === 402) {
        return jsonError('Remove.bg Cloud AI credits are exhausted. Please switch to Browser AI.', 'QUOTA_EXHAUSTED', 402);
      }
      if (upstream.status === 403) {
        return jsonError('The server Remove.bg API key was rejected.', 'INVALID_API_KEY', 403);
      }
      if (upstream.status === 429) {
        return jsonError('Remove.bg API rate limit reached. Please wait and retry.', 'PROVIDER_RATE_LIMIT', 429);
      }
      return jsonError('Cloud AI could not process this image. Please try another photo or switch to Browser AI.', 'PROVIDER_ERROR', 502);
    }

    const resultBytes = await upstream.arrayBuffer();
    return new Response(resultBytes, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof Error && err.name === 'AbortError') {
      return jsonError('Cloud AI request timed out. Please try again or switch to Browser AI.', 'TIMEOUT', 504);
    }
    return jsonError('Unable to reach the Cloud AI service.', 'NETWORK_ERROR', 502);
  }
}
