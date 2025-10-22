import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createVideo, getUserVideos, getVideoById, updateVideoStatus } from "./db";
import { submitTextToVideo, submitImageToVideo, checkRequestStatus, getRequestResult, uploadToFalStorage } from "./fal";
import { storagePut } from "./storage";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  video: router({
    // List user's videos
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserVideos(ctx.user.id);
    }),

    // Get single video details
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const video = await getVideoById(input.id);
        if (!video || video.userId !== ctx.user.id) {
          throw new Error("Video not found");
        }
        return video;
      }),

    // Generate text-to-video
    generateTextToVideo: protectedProcedure
      .input(z.object({
        prompt: z.string().min(1),
        negativePrompt: z.string().optional(),
        aspectRatio: z.enum(["9:16", "16:9", "1:1"]).default("16:9"),
        duration: z.enum(["4s", "6s", "8s"]).default("8s"),
        resolution: z.enum(["720p", "1080p"]).default("720p"),
        seed: z.number().optional(),
        enhancePrompt: z.boolean().default(true),
        autoFix: z.boolean().default(true),
        generateAudio: z.boolean().default(true),
      }))
      .mutation(async ({ input, ctx }) => {
        // Create database record
        const video = await createVideo({
          userId: ctx.user.id,
          generationType: "text-to-video",
          prompt: input.prompt,
          negativePrompt: input.negativePrompt,
          aspectRatio: input.aspectRatio,
          duration: input.duration,
          resolution: input.resolution,
          seed: input.seed,
          enhancePrompt: input.enhancePrompt,
          autoFix: input.autoFix,
          generateAudio: input.generateAudio,
          status: "pending",
        });

        try {
          // Submit to FAL API
          const { request_id } = await submitTextToVideo({
            prompt: input.prompt,
            negative_prompt: input.negativePrompt,
            aspect_ratio: input.aspectRatio,
            duration: input.duration,
            resolution: input.resolution,
            seed: input.seed,
            enhance_prompt: input.enhancePrompt,
            auto_fix: input.autoFix,
            generate_audio: input.generateAudio,
          });

          // Update with request ID
          await updateVideoStatus(video.id, "processing", { falRequestId: request_id });

          return { id: video.id, requestId: request_id };
        } catch (error) {
          await updateVideoStatus(video.id, "failed", {
            errorMessage: error instanceof Error ? error.message : "Unknown error",
          });
          throw error;
        }
      }),

    // Generate image-to-video
    generateImageToVideo: protectedProcedure
      .input(z.object({
        imageUrls: z.array(z.string()).min(1),
        prompt: z.string().min(1),
        resolution: z.enum(["720p", "1080p"]).default("720p"),
        generateAudio: z.boolean().default(true),
      }))
      .mutation(async ({ input, ctx }) => {
        // Create database record
        const video = await createVideo({
          userId: ctx.user.id,
          generationType: "image-to-video",
          prompt: input.prompt,
          duration: "8s",
          resolution: input.resolution,
          generateAudio: input.generateAudio,
          referenceImages: JSON.stringify(input.imageUrls),
          status: "pending",
        });

        try {
          // Submit to FAL API
          const { request_id } = await submitImageToVideo({
            image_urls: input.imageUrls,
            prompt: input.prompt,
            resolution: input.resolution,
            generate_audio: input.generateAudio,
          });

          // Update with request ID
          await updateVideoStatus(video.id, "processing", { falRequestId: request_id });

          return { id: video.id, requestId: request_id };
        } catch (error) {
          await updateVideoStatus(video.id, "failed", {
            errorMessage: error instanceof Error ? error.message : "Unknown error",
          });
          throw error;
        }
      }),

    // Check generation status and update if completed
    checkStatus: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const video = await getVideoById(input.id);
        if (!video || video.userId !== ctx.user.id) {
          throw new Error("Video not found");
        }

        // If already completed or failed, return current status
        if (video.status === "completed" || video.status === "failed") {
          return video;
        }

        // Check FAL API status
        if (!video.falRequestId) {
          return video;
        }

        try {
          const model = video.generationType === "text-to-video" 
            ? "fal-ai/veo3" 
            : "fal-ai/veo3.1/reference-to-video";

          const status = await checkRequestStatus(video.falRequestId, model);

          if (status.status === "COMPLETED") {
            // Fetch the result
            const result = await getRequestResult(video.falRequestId, model);
            
            // Update database
            await updateVideoStatus(video.id, "completed", {
              videoUrl: result.video.url,
              completedAt: new Date(),
            });

            return getVideoById(input.id);
          } else if (status.status === "FAILED") {
            await updateVideoStatus(video.id, "failed", {
              errorMessage: "Generation failed",
            });
          }

          return video;
        } catch (error) {
          console.error("Error checking video status:", error);
          return video;
        }
      }),

    // Upload reference image for image-to-video
    uploadReferenceImage: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64
        contentType: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Decode base64
        const buffer = Buffer.from(input.fileData, 'base64');
        
        // Upload to S3 storage
        const { url } = await storagePut(
          `reference-images/${Date.now()}-${input.fileName}`,
          buffer,
          input.contentType
        );

        return { url };
      }),
  }),
});

export type AppRouter = typeof appRouter;

