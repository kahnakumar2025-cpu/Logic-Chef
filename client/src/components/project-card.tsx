import { Project } from "@shared/schema";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link href={`/project/${project.id}`}>
      <motion.div 
        whileHover={{ y: -5 }}
        className="group relative h-full flex flex-col bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden cursor-pointer hover:border-zinc-600 transition-colors"
      >
        <div className="aspect-video w-full overflow-hidden bg-zinc-800">
          <img 
            src={project.imageUrl} 
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-80 group-hover:opacity-100"
            onError={(e) => {
              e.currentTarget.src = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60"; // fallback
            }}
          />
        </div>
        
        <div className="p-6 flex flex-col flex-1">
          <h3 className="text-xl font-bold mb-2 group-hover:text-white transition-colors text-zinc-100">{project.title}</h3>
          <p className="text-zinc-400 text-sm line-clamp-3 mb-6 flex-1">{project.description}</p>
          
          <div className="mt-auto flex items-center text-sm font-medium text-white group-hover:underline decoration-zinc-500 underline-offset-4">
            View Project <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
