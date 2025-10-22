import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Upload, Video, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function Studio() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<"text-to-video" | "image-to-video">("text-to-video");
  
  // Text-to-video state
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [duration, setDuration] = useState<"4s" | "6s" | "8s">("8s");
  const [resolution, setResolution] = useState<"720p" | "1080p">("720p");
  const [seed, setSeed] = useState<number | undefined>();
  const [enhancePrompt, setEnhancePrompt] = useState(true);
  const [autoFix, setAutoFix] = useState(true);
  const [generateAudio, setGenerateAudio] = useState(true);

  // Image-to-video state
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [animationPrompt, setAnimationPrompt] = useState("");

  const generateTextToVideo = trpc.video.generateTextToVideo.useMutation({
    onSuccess: (data) => {
      toast.success("Video generation started!", {
        description: "Your video is being generated. Check the Gallery to see progress.",
      });
      // Reset form
      setPrompt("");
      setNegativePrompt("");
    },
    onError: (error) => {
      toast.error("Failed to generate video", {
        description: error.message,
      });
    },
  });

  const generateImageToVideo = trpc.video.generateImageToVideo.useMutation({
    onSuccess: (data) => {
      toast.success("Video generation started!", {
        description: "Your video is being generated. Check the Gallery to see progress.",
      });
      // Reset form
      setAnimationPrompt("");
      setReferenceImages([]);
    },
    onError: (error) => {
      toast.error("Failed to generate video", {
        description: error.message,
      });
    },
  });

  const uploadImage = trpc.video.uploadReferenceImage.useMutation({
    onSuccess: (data) => {
      setReferenceImages([...referenceImages, data.url]);
      toast.success("Image uploaded successfully");
    },
    onError: (error) => {
      toast.error("Failed to upload image", {
        description: error.message,
      });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload image files only");
        continue;
      }

      if (file.size > 8 * 1024 * 1024) {
        toast.error("Image size must be less than 8MB");
        continue;
      }

      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(",")[1];
        
        uploadImage.mutate({
          fileName: file.name,
          fileData: base64Data,
          contentType: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = () => {
    if (mode === "text-to-video") {
      if (!prompt.trim()) {
        toast.error("Please enter a prompt");
        return;
      }
      generateTextToVideo.mutate({
        prompt,
        negativePrompt: negativePrompt || undefined,
        aspectRatio,
        duration,
        resolution,
        seed,
        enhancePrompt,
        autoFix,
        generateAudio,
      });
    } else {
      if (referenceImages.length === 0) {
        toast.error("Please upload at least one reference image");
        return;
      }
      if (!animationPrompt.trim()) {
        toast.error("Please enter an animation prompt");
        return;
      }
      generateImageToVideo.mutate({
        imageUrls: referenceImages,
        prompt: animationPrompt,
        resolution,
        generateAudio,
      });
    }
  };

  const isGenerating = generateTextToVideo.isPending || generateImageToVideo.isPending;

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
            Please sign in to access the video studio.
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
      <div className="container py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gradient flex items-center gap-3">
            <Sparkles className="h-8 w-8" />
            Video Studio
          </h1>
          <p className="text-muted-foreground">
            Create stunning AI-generated videos with advanced controls
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Generation Panel */}
          <Card className="p-6 glass">
            <Tabs value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="text-to-video">
                  <Video className="h-4 w-4 mr-2" />
                  Text to Video
                </TabsTrigger>
                <TabsTrigger value="image-to-video">
                  <Upload className="h-4 w-4 mr-2" />
                  Image to Video
                </TabsTrigger>
              </TabsList>

              <TabsContent value="text-to-video" className="space-y-4">
                <div>
                  <Label htmlFor="prompt">Prompt *</Label>
                  <Textarea
                    id="prompt"
                    placeholder="Describe the video you want to generate..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={4}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="negative-prompt">Negative Prompt</Label>
                  <Textarea
                    id="negative-prompt"
                    placeholder="What to avoid in the video..."
                    value={negativePrompt}
                    onChange={(e) => setNegativePrompt(e.target.value)}
                    rows={2}
                    className="mt-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Aspect Ratio</Label>
                    <Select value={aspectRatio} onValueChange={(v: any) => setAspectRatio(v)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                        <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                        <SelectItem value="1:1">1:1 (Square)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Duration</Label>
                    <Select value={duration} onValueChange={(v: any) => setDuration(v)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="4s">4 seconds</SelectItem>
                        <SelectItem value="6s">6 seconds</SelectItem>
                        <SelectItem value="8s">8 seconds</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Resolution</Label>
                  <Select value={resolution} onValueChange={(v: any) => setResolution(v)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="720p">720p</SelectItem>
                      <SelectItem value="1080p">1080p</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="seed">Seed (optional)</Label>
                  <Input
                    id="seed"
                    type="number"
                    placeholder="Random seed for reproducibility"
                    value={seed || ""}
                    onChange={(e) => setSeed(e.target.value ? parseInt(e.target.value) : undefined)}
                    className="mt-2"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="enhance-prompt">Enhance Prompt</Label>
                    <Switch
                      id="enhance-prompt"
                      checked={enhancePrompt}
                      onCheckedChange={setEnhancePrompt}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-fix">Auto Fix</Label>
                    <Switch
                      id="auto-fix"
                      checked={autoFix}
                      onCheckedChange={setAutoFix}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="generate-audio">Generate Audio</Label>
                    <Switch
                      id="generate-audio"
                      checked={generateAudio}
                      onCheckedChange={setGenerateAudio}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="image-to-video" className="space-y-4">
                <div>
                  <Label>Reference Images *</Label>
                  <div className="mt-2 border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload images (max 8MB each)
                      </p>
                    </label>
                  </div>

                  {referenceImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      {referenceImages.map((url, i) => (
                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden">
                          <img src={url} alt={`Reference ${i + 1}`} className="w-full h-full object-cover" />
                          <button
                            onClick={() => setReferenceImages(referenceImages.filter((_, idx) => idx !== i))}
                            className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="animation-prompt">Animation Prompt *</Label>
                  <Textarea
                    id="animation-prompt"
                    placeholder="Describe how the images should be animated..."
                    value={animationPrompt}
                    onChange={(e) => setAnimationPrompt(e.target.value)}
                    rows={4}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Resolution</Label>
                  <Select value={resolution} onValueChange={(v: any) => setResolution(v)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="720p">720p</SelectItem>
                      <SelectItem value="1080p">1080p</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Label htmlFor="generate-audio-img">Generate Audio</Label>
                  <Switch
                    id="generate-audio-img"
                    checked={generateAudio}
                    onCheckedChange={setGenerateAudio}
                  />
                </div>
              </TabsContent>
            </Tabs>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full mt-6 gradient-purple-cyan glow-purple"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Video
                </>
              )}
            </Button>
          </Card>

          {/* Preview/Tips Panel */}
          <Card className="p-6 glass">
            <h3 className="text-xl font-bold mb-4">Pro Tips</h3>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2">Text-to-Video</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Be descriptive and specific in your prompts</li>
                  <li>Include subject, context, action, and style</li>
                  <li>Add camera motion for dynamic shots</li>
                  <li>Use negative prompts to avoid unwanted elements</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Image-to-Video</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Upload clear, high-quality reference images</li>
                  <li>Describe the desired animation between frames</li>
                  <li>Fixed 8-second duration for image-to-video</li>
                  <li>Images up to 8MB in size supported</li>
                </ul>
              </div>

              <div className="pt-4 border-t border-border">
                <h4 className="font-semibold mb-2">Settings Guide</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li><strong>Enhance Prompt:</strong> AI improves your prompt</li>
                  <li><strong>Auto Fix:</strong> Automatically fixes policy violations</li>
                  <li><strong>Seed:</strong> Use same number for reproducible results</li>
                  <li><strong>Audio:</strong> Disable to save 33% credits</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

