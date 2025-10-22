/**
 * FAL AI Video Generation Integration
 * Handles both text-to-video and image-to-video generation using Veo 3/3.1
 */

const FAL_API_KEY = "969a9bdd-53f6-4420-940d-a71a9daeaf0c:4edb284e935af6d3bae6d13cdb565146";
const FAL_API_BASE = "https://queue.fal.run";

export type TextToVideoParams = {
  prompt: string;
  aspect_ratio?: "9:16" | "16:9" | "1:1";
  duration?: "4s" | "6s" | "8s";
  resolution?: "720p" | "1080p";
  negative_prompt?: string;
  enhance_prompt?: boolean;
  seed?: number;
  auto_fix?: boolean;
  generate_audio?: boolean;
};

export type ImageToVideoParams = {
  image_urls: string[];
  prompt: string;
  duration?: "8s";
  resolution?: "720p" | "1080p";
  generate_audio?: boolean;
};

export type VideoGenerationResult = {
  video: {
    url: string;
    content_type?: string;
    file_name?: string;
    file_size?: number;
  };
};

export type QueueStatus = {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  logs?: Array<{ message: string; timestamp: string }>;
};

/**
 * Submit a text-to-video generation request
 */
export async function submitTextToVideo(params: TextToVideoParams): Promise<{ request_id: string }> {
  const response = await fetch(`${FAL_API_BASE}/fal-ai/veo3`, {
    method: "POST",
    headers: {
      "Authorization": `Key ${FAL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: params.prompt,
      aspect_ratio: params.aspect_ratio || "16:9",
      duration: params.duration || "8s",
      resolution: params.resolution || "720p",
      negative_prompt: params.negative_prompt,
      enhance_prompt: params.enhance_prompt ?? true,
      seed: params.seed,
      auto_fix: params.auto_fix ?? true,
      generate_audio: params.generate_audio ?? true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`FAL API error: ${response.status} ${error}`);
  }

  const data = await response.json();
  return { request_id: data.request_id };
}

/**
 * Submit an image-to-video generation request
 */
export async function submitImageToVideo(params: ImageToVideoParams): Promise<{ request_id: string }> {
  const response = await fetch(`${FAL_API_BASE}/fal-ai/veo3.1/reference-to-video`, {
    method: "POST",
    headers: {
      "Authorization": `Key ${FAL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      image_urls: params.image_urls,
      prompt: params.prompt,
      duration: params.duration || "8s",
      resolution: params.resolution || "720p",
      generate_audio: params.generate_audio ?? true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`FAL API error: ${response.status} ${error}`);
  }

  const data = await response.json();
  return { request_id: data.request_id };
}

/**
 * Check the status of a generation request
 */
export async function checkRequestStatus(
  requestId: string,
  model: "fal-ai/veo3" | "fal-ai/veo3.1/reference-to-video"
): Promise<QueueStatus> {
  const response = await fetch(`${FAL_API_BASE}/${model}/requests/${requestId}/status`, {
    headers: {
      "Authorization": `Key ${FAL_API_KEY}`,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`FAL API error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Get the result of a completed generation request
 */
export async function getRequestResult(
  requestId: string,
  model: "fal-ai/veo3" | "fal-ai/veo3.1/reference-to-video"
): Promise<VideoGenerationResult> {
  const response = await fetch(`${FAL_API_BASE}/${model}/requests/${requestId}`, {
    headers: {
      "Authorization": `Key ${FAL_API_KEY}`,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`FAL API error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Upload a file to FAL storage and return the URL
 */
export async function uploadToFalStorage(file: Buffer, contentType: string): Promise<string> {
  const response = await fetch("https://fal.run/storage/upload", {
    method: "POST",
    headers: {
      "Authorization": `Key ${FAL_API_KEY}`,
      "Content-Type": contentType,
    },
    body: file as any,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`FAL storage upload error: ${response.status} ${error}`);
  }

  const data = await response.json();
  return data.url;
}

