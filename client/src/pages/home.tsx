import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useValidateAccessKey } from "@/hooks/use-access";
import { Layout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, KeyRound } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Home() {
  const [key, setKey] = useState("");
  const [, setLocation] = useLocation();
  const { mutate, isPending } = useValidateAccessKey();
  const { toast } = useToast();

  useEffect(() => {
    // Check if already authenticated
    const savedKey = localStorage.getItem("logicchef_access_key");
    if (savedKey) {
      mutate(savedKey, {
        onSuccess: () => setLocation("/projects"),
        onError: () => localStorage.removeItem("logicchef_access_key")
      });
    }
  }, [mutate, setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;

    mutate(key, {
      onSuccess: () => {
        localStorage.setItem("logicchef_access_key", key);
        setLocation("/projects");
        toast({ title: "Access Granted", description: "Welcome to LogicChef" });
      },
      onError: (error: any) => {
        toast({ 
          title: "Access Denied", 
          description: error.message || "Invalid access key. Please try again.", 
          variant: "destructive" 
        });
      }
    });
  };

  return (
    <Layout>
      <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-900 via-black to-black opacity-50 z-0 pointer-events-none" />
        
        <div className="w-full max-w-md relative z-10 text-center space-y-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-2">LogicChef</h1>
            <p className="text-zinc-500 font-mono text-sm">PREMIUM CODE REPOSITORY</p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-xl font-medium">Enter Access Key</h2>
              <p className="text-sm text-zinc-400">Restricted Area. Authorized Personnel Only.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Paste your key here..."
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  className="bg-zinc-900/50 border-zinc-800 text-center h-12 text-lg tracking-widest font-mono placeholder:tracking-normal focus:border-white transition-all"
                  autoFocus
                />
              </div>
              
              <Button 
                type="submit" 
                disabled={isPending} 
                className="w-full h-12 text-base font-semibold bg-white text-black hover:bg-zinc-200 transition-colors"
              >
                {isPending ? <Loader2 className="animate-spin mr-2" /> : "Unlock Access"}
              </Button>
            </form>

            <div className="pt-4 border-t border-zinc-900">
              <Link href="/get-key">
                <button className="text-sm text-zinc-500 hover:text-white transition-colors flex items-center justify-center mx-auto gap-2 group">
                  <KeyRound className="w-4 h-4" />
                  <span>Don't have a key? Get one here</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
