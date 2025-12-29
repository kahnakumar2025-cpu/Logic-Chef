import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useProject } from "@/hooks/use-projects";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Download, Youtube, ArrowLeft, Terminal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function ProjectDetail() {
  const [, params] = useRoute("/project/:id");
  const [, setLocation] = useLocation();
  const id = params ? parseInt(params.id) : 0;
  const { data: project, isLoading } = useProject(id);
  const { toast } = useToast();
  
  // State for optional inputs
  const [inputValues, setInputValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const key = localStorage.getItem("logicchef_access_key");
    if (!key) {
      setLocation("/");
    }
  }, [setLocation]);

  if (isLoading) {
    return (
      <Layout showNav>
        <div className="flex h-[80vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout showNav>
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Project Not Found</h1>
          <Button onClick={() => setLocation("/projects")} variant="outline">Back to Projects</Button>
        </div>
      </Layout>
    );
  }

  const handleDownload = () => {
    // Check if required inputs are filled
    const optionalInputs = project.optionalInputs as string[] | null;
    
    if (optionalInputs && optionalInputs.length > 0) {
      const missing = optionalInputs.filter(label => !inputValues[label]?.trim());
      if (missing.length > 0) {
        toast({
          title: "Missing Information",
          description: `Please fill in: ${missing.join(", ")}`,
          variant: "destructive"
        });
        return;
      }
    }

    // In a real app, we might send these inputs to the backend to generate a custom file
    // For now, we simulate "processing" and then redirect to download URL
    
    toast({ title: "Preparing Download..." });
    
    setTimeout(() => {
      window.open(project.downloadUrl, "_blank");
    }, 1000);
  };

  return (
    <Layout showNav>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/projects")}
          className="mb-8 hover:bg-zinc-900 text-zinc-400 hover:text-white pl-0"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Projects
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column: Image */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900 aspect-video shadow-2xl">
              <img 
                src={project.imageUrl} 
                alt={project.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60";
                }}
              />
            </div>
            
            {/* Action Buttons for Mobile */}
            <div className="lg:hidden space-y-4">
              <ProjectActions 
                project={project} 
                inputValues={inputValues} 
                setInputValues={setInputValues} 
                onDownload={handleDownload} 
              />
            </div>
          </motion.div>

          {/* Right Column: Details */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{project.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-zinc-400 mb-8">
                <span className="flex items-center"><Terminal className="w-4 h-4 mr-1" /> Source Code</span>
                <span>•</span>
                <span>Updated recently</span>
              </div>
              <p className="text-lg text-zinc-300 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            <div className="hidden lg:block border-t border-zinc-900 pt-8">
              <ProjectActions 
                project={project} 
                inputValues={inputValues} 
                setInputValues={setInputValues} 
                onDownload={handleDownload} 
              />
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}

function ProjectActions({ 
  project, 
  inputValues, 
  setInputValues, 
  onDownload 
}: { 
  project: any, 
  inputValues: Record<string, string>, 
  setInputValues: (v: Record<string, string>) => void, 
  onDownload: () => void 
}) {
  const optionalInputs = project.optionalInputs as string[] | null;

  return (
    <div className="space-y-6 bg-zinc-900/30 p-6 rounded-xl border border-zinc-800/50">
      <h3 className="text-lg font-semibold mb-4">Get the Code</h3>
      
      {optionalInputs && optionalInputs.length > 0 && (
        <div className="space-y-4 mb-6">
          <p className="text-sm text-zinc-400">Please provide the following details to customize your download:</p>
          {optionalInputs.map((label) => (
            <div key={label} className="space-y-1">
              <Label>{label}</Label>
              <Input 
                value={inputValues[label] || ""}
                onChange={(e) => setInputValues({ ...inputValues, [label]: e.target.value })}
                placeholder={`Enter ${label}...`}
                className="bg-black border-zinc-700 focus:border-white"
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <Button size="lg" onClick={onDownload} className="flex-1 bg-white text-black hover:bg-zinc-200">
          <Download className="w-4 h-4 mr-2" /> Download Code
        </Button>
        
        {project.tutorialUrl && (
          <Button size="lg" variant="outline" className="flex-1" asChild>
            <a href={project.tutorialUrl} target="_blank" rel="noopener noreferrer">
              <Youtube className="w-4 h-4 mr-2" /> Watch Tutorial
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
