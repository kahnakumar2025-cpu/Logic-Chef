import { useEffect } from "react";
import { useLocation } from "wouter";
import { useProjects } from "@/hooks/use-projects";
import { Layout } from "@/components/layout";
import { ProjectCard } from "@/components/project-card";
import { Loader2 } from "lucide-react";

export default function Projects() {
  const [, setLocation] = useLocation();
  const { data: projects, isLoading, error } = useProjects();

  useEffect(() => {
    const key = localStorage.getItem("logicchef_access_key");
    if (!key) {
      setLocation("/");
    }
  }, [setLocation]);

  return (
    <Layout showNav>
      <div className="container mx-auto px-4 py-12">
        <div className="mb-12 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Latest Projects</h1>
          <p className="text-zinc-400 max-w-2xl">
            Explore our collection of premium projects. All source code is ready for download and customization.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
          </div>
        ) : error ? (
          <div className="text-center py-24 text-red-500">
            Failed to load projects. Please try again.
          </div>
        ) : projects?.length === 0 ? (
          <div className="text-center py-24 text-zinc-500 border border-dashed border-zinc-800 rounded-lg bg-zinc-900/30">
            No projects available yet. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects?.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
