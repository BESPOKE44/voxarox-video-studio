import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, RefreshCw, Video, Image as ImageIcon, Clock, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function Gallery() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { data: videos, isLoading, refetch } = trpc.video.list.useQuery(undefined, {
    enabled: isAuthenticated,
    refetchInterval: (query) => {
      // Auto-refresh if there are pending/processing videos
      const data = query?.state.data;
      const hasPending = data?.some((v: any) => v.status === "pending" || v.status === "processing");
      return hasPending ? 5000 : false;
    },
  });

  const checkStatus = trpc.video.checkStatus.useQuery;

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
      toast.success("Video downloaded successfully");
    } catch (error) {
      toast.error("Failed to download video");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">Sign in Required</h2>
          <p className="text-muted-foreground mb-6">
            Please sign in to view your video gallery.
          </p>
          <Button onClick={() => window.location.href = "/api/oauth/login"}>
            Sign In
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-gradient">
      <div className="container py-8 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-gradient flex items-center gap-3">
              <Video className="h-8 w-8" />
              Your Videos
            </h1>
            <p className="text-muted-foreground">
              View and manage your generated videos
            </p>
          </div>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : videos && videos.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <Card key={video.id} className="overflow-hidden glass">
                {/* Video Preview */}
                <div className="aspect-video bg-muted relative">
                  {video.status === "completed" && video.videoUrl ? (
                    <video
                      src={video.videoUrl}
                      controls
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {video.status === "pending" || video.status === "processing" ? (
                        <div className="text-center">
                          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            {video.status === "pending" ? "Queued..." : "Generating..."}
                          </p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <XCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
                          <p className="text-sm text-destructive">Failed</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Video Info */}
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm line-clamp-2 flex-1">{video.prompt}</p>
                    <Badge variant={
                      video.status === "completed" ? "default" :
                      video.status === "failed" ? "destructive" :
                      "secondary"
                    }>
                      {video.status === "completed" && <CheckCircle className="h-3 w-3 mr-1" />}
                      {video.status === "failed" && <XCircle className="h-3 w-3 mr-1" />}
                      {(video.status === "pending" || video.status === "processing") && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                      {video.status}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      {video.generationType === "text-to-video" ? (
                        <Video className="h-3 w-3" />
                      ) : (
                        <ImageIcon className="h-3 w-3" />
                      )}
                      {video.generationType === "text-to-video" ? "Text" : "Image"}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {video.duration}
                    </div>
                    <div>{video.resolution}</div>
                    {video.aspectRatio && <div>{video.aspectRatio}</div>}
                  </div>

                  {video.status === "completed" && video.videoUrl && (
                    <Button
                      onClick={() => handleDownload(video.videoUrl!, `video-${video.id}.mp4`)}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  )}

                  {video.status === "failed" && video.errorMessage && (
                    <p className="text-xs text-destructive">{video.errorMessage}</p>
                  )}

                  <p className="text-xs text-muted-foreground">
                    {new Date(video.createdAt).toLocaleString()}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center glass">
            <Video className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No videos yet</h3>
            <p className="text-muted-foreground mb-6">
              Start creating amazing AI-generated videos in the Studio
            </p>
            <Button onClick={() => window.location.href = "/studio"}>
              Go to Studio
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}

