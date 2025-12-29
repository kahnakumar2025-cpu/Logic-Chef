import { useState } from "react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Check, Copy, ArrowLeft } from "lucide-react";
import { useGenerateAccessKey } from "@/hooks/use-access";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function GetKey() {
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const { mutate, isPending } = useGenerateAccessKey();
  const { toast } = useToast();

  const handlePayment = async () => {
    try {
      // 1. Create order on backend
      const orderRes = await fetch("/api/access/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: 9 }),
      });
      
      if (!orderRes.ok) throw new Error("Failed to create order");
      const order = await orderRes.json();

      // 2. Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "LogicChef",
        description: "Full Access Key",
        order_id: order.id,
        handler: async function (response: any) {
          // 3. Verify payment on backend
          const verifyRes = await fetch("/api/access/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          
          if (verifyRes.ok) {
            const data = await verifyRes.json();
            setGeneratedKey(data.key);
            toast({ title: "Payment Successful", description: "Your access key is ready." });
          } else {
            toast({ variant: "destructive", title: "Verification Failed", description: "Please contact support." });
          }
        },
        prefill: {
          name: "LogicChef User",
          email: "user@example.com",
        },
        theme: {
          color: "#000000",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Could not initiate payment." });
    }
  };

  const copyKey = () => {
    if (generatedKey) {
      navigator.clipboard.writeText(generatedKey);
      toast({ title: "Copied to clipboard" });
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <Link href="/">
            <a className="inline-flex items-center text-sm text-zinc-500 hover:text-white mb-8 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
            </a>
          </Link>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-zinc-950 border-zinc-800 p-8 shadow-2xl">
              <div className="text-center space-y-6">
                <div>
                  <h1 className="text-3xl font-bold mb-2">Get Full Access</h1>
                  <p className="text-zinc-400">Unlock the complete LogicChef project repository.</p>
                </div>

                {!generatedKey ? (
                  <div className="space-y-8 py-4">
                    <div className="flex flex-col items-center justify-center space-y-2 p-6 bg-zinc-900/50 rounded-lg border border-zinc-800 border-dashed">
                      <span className="text-zinc-500 text-sm uppercase tracking-wider font-semibold">One-time Fee</span>
                      <span className="text-5xl font-bold text-white">₹9</span>
                      <span className="text-zinc-500 text-sm">Lifetime Access</span>
                    </div>

                    <ul className="text-left space-y-3 text-sm text-zinc-300 mx-auto max-w-xs">
                      <li className="flex items-center"><Check className="w-4 h-4 mr-2 text-green-500" /> Unlimited Project Downloads</li>
                      <li className="flex items-center"><Check className="w-4 h-4 mr-2 text-green-500" /> Full Source Code Access</li>
                      <li className="flex items-center"><Check className="w-4 h-4 mr-2 text-green-500" /> Premium Tutorials</li>
                      <li className="flex items-center"><Check className="w-4 h-4 mr-2 text-green-500" /> Regular Updates</li>
                    </ul>

                    <Button 
                      size="lg" 
                      className="w-full bg-white text-black hover:bg-zinc-200 font-bold"
                      onClick={handlePayment}
                      disabled={isPending}
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
                        </>
                      ) : (
                        "Pay Securely with Razorpay"
                      )}
                    </Button>
                    <p className="text-xs text-zinc-600">Secure payment powered by Razorpay</p>
                  </div>
                ) : (
                  <div className="space-y-8 py-4">
                    <div className="bg-green-500/10 border border-green-500/20 text-green-500 p-4 rounded-lg flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" /> Payment Successful
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-zinc-400">Your Access Key:</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 bg-zinc-900 p-4 rounded border border-zinc-800 text-xl font-mono text-center tracking-widest break-all">
                          {generatedKey}
                        </code>
                        <Button variant="outline" size="icon" className="h-full aspect-square" onClick={copyKey}>
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-zinc-500">Save this key. You will need it to login.</p>
                    </div>

                    <Button asChild size="lg" className="w-full">
                      <Link href="/">Proceed to Login</Link>
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
