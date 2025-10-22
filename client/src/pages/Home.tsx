import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Video, Sparkles, Zap, Image as ImageIcon, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 animated-gradient opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        
        <div className="relative container py-24 md:py-32">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Powered by Advanced AI</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Create Stunning
              <br />
              <span className="text-gradient">AI-Generated Videos</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Transform your ideas into professional videos with cutting-edge AI technology. 
              From text prompts to image animations, bring your vision to life in seconds.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link href="/studio">
                  <Button size="lg" className="gradient-purple-cyan glow-purple text-lg px-8">
                    <Sparkles className="mr-2 h-5 w-5" />
                    Open Studio
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  className="gradient-purple-cyan glow-purple text-lg px-8"
                  onClick={() => window.location.href = "/api/oauth/login"}
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              )}
              
              <Link href="/gallery">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  <Video className="mr-2 h-5 w-5" />
                  View Gallery
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Two Powerful Generation Modes
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choose the perfect method for your creative vision
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Text-to-Video */}
            <Card className="p-8 glass hover:scale-105 transition-transform">
              <div className="w-12 h-12 rounded-lg gradient-purple-cyan glow-purple flex items-center justify-center mb-6">
                <Video className="h-6 w-6 text-white" />
              </div>
              
              <h3 className="text-2xl font-bold mb-4">Text-to-Video</h3>
              
              <p className="text-muted-foreground mb-6">
                Describe your vision in words and watch it come to life. Perfect for creating 
                original content from scratch with full creative control.
              </p>
              
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Multiple aspect ratios (16:9, 9:16, 1:1)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Flexible duration (4s, 6s, 8s)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Up to 1080p resolution</span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">AI-enhanced prompts & auto-fix</span>
                </li>
              </ul>
            </Card>

            {/* Image-to-Video */}
            <Card className="p-8 glass hover:scale-105 transition-transform">
              <div className="w-12 h-12 rounded-lg gradient-blue-cyan glow-cyan flex items-center justify-center mb-6">
                <ImageIcon className="h-6 w-6 text-white" />
              </div>
              
              <h3 className="text-2xl font-bold mb-4">Image-to-Video</h3>
              
              <p className="text-muted-foreground mb-6">
                Bring your images to life with smooth animations. Upload reference frames 
                and describe how they should move and transform.
              </p>
              
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Upload multiple reference images</span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Natural motion & realistic animations</span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Up to 1080p output quality</span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Supports images up to 8MB</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 animated-gradient opacity-20" />
        
        <div className="relative container">
          <Card className="max-w-4xl mx-auto p-12 text-center glass">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Create Amazing Videos?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Join creators worldwide who are transforming their ideas into stunning visual content.
            </p>
            
            {isAuthenticated ? (
              <Link href="/studio">
                <Button size="lg" className="gradient-purple-cyan glow-purple text-lg px-8">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Creating Now
                </Button>
              </Link>
            ) : (
              <Button 
                size="lg" 
                className="gradient-purple-cyan glow-purple text-lg px-8"
                onClick={() => window.location.href = "/api/oauth/login"}
              >
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}

