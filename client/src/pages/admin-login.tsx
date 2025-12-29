import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAdminLogin } from "@/hooks/use-access";
import { Layout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminLogin() {
  const [key, setKey] = useState("");
  const [, setLocation] = useLocation();
  const { mutate, isPending } = useAdminLogin();
  const { toast } = useToast();

  useEffect(() => {
    // Check if already authenticated
    const savedKey = localStorage.getItem("logicchef_admin_key");
    if (savedKey) {
      mutate(savedKey, {
        onSuccess: () => setLocation("/admin-63552"),
        onError: () => localStorage.removeItem("logicchef_admin_key")
      });
    }
  }, [mutate, setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;

    mutate(key, {
      onSuccess: () => {
        localStorage.setItem("logicchef_admin_key", key);
        setLocation("/admin-63552");
        toast({ title: "Admin Access Granted" });
      },
      onError: () => {
        toast({ 
          title: "Access Denied", 
          description: "Invalid admin key.", 
          variant: "destructive" 
        });
      }
    });
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center">
            <ShieldCheck className="w-12 h-12 mx-auto text-zinc-500 mb-4" />
            <h1 className="text-2xl font-bold">Admin Panel</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              placeholder="Admin Key"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="bg-zinc-900 border-zinc-800 text-center"
              autoFocus
            />
            
            <Button 
              type="submit" 
              disabled={isPending} 
              className="w-full"
            >
              {isPending ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : "Verify Access"}
            </Button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
