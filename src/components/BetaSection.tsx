import { useState, forwardRef } from "react";
import { ChevronDown, Sparkles, Check, Clock, Gift, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { validateEmail, sanitizeText } from "@/lib/validation";
import { logError } from "@/lib/errors";

export const BetaSection = forwardRef<HTMLElement>((_, ref) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Founder");
  const [suggestion, setSuggestion] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    const emailResult = validateEmail(email);
    if (!emailResult.valid) {
      toast.error(emailResult.error || "Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const {
        error: signupError
      } = await supabase.from("beta_signups").insert({
        email: emailResult.sanitized
      });
      if (signupError && !signupError.message.includes("duplicate")) {
        throw signupError;
      }

      // Sanitize and submit suggestion if provided
      const sanitizedSuggestion = sanitizeText(suggestion, { maxLength: 1000 });
      if (sanitizedSuggestion) {
        await supabase.from("suggestions").insert({
          email: emailResult.sanitized,
          suggestion: sanitizedSuggestion,
          source: "early_access"
        });
      }
      setIsSubmitted(true);
      toast.success("You're on the list!");
    } catch (error: unknown) {
      logError("BetaSection", error);
      const err = error as {
        message?: string;
      };
      if (err.message?.includes("duplicate")) {
        toast.info("You're already on the list!");
        setIsSubmitted(true);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  return <section ref={ref} className="bg-card border-t border-border py-16 sm:py-20 lg:py-24 px-4 relative overflow-hidden">
    {/* Subtle background pattern */}
    <div className="absolute inset-0 opacity-30" style={{
      backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--border)) 1px, transparent 0)`,
      backgroundSize: '40px 40px'
    }} />

    <motion.div className="max-w-2xl mx-auto space-y-8 sm:space-y-10 lg:space-y-12 relative z-10" initial={{
      opacity: 0,
      y: 40
    }} whileInView={{
      opacity: 1,
      y: 0
    }} viewport={{
      once: true,
      margin: "-100px"
    }} transition={{
      duration: 0.8
    }}>
      <div className="text-center space-y-6">
        <motion.div initial={{
          scale: 0
        }} whileInView={{
          scale: 1
        }} viewport={{
          once: true
        }} transition={{
          delay: 0.2,
          type: "spring",
          stiffness: 200
        }} className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          Limited Beta Access
        </motion.div>
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif">Join the Beta</h2>

        {/* Benefits Grid */}
        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 pt-4">
          <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.3
          }} className="flex items-center gap-2 bg-secondary/80 px-4 py-2.5 rounded-lg border border-border">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
              <Clock className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm font-medium">Be the <strong>first to know</strong> when we launch</span>
          </motion.div>
          <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.4
          }} className="flex items-center gap-2 bg-secondary/80 px-4 py-2.5 rounded-lg border border-border">
            <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center">
              <Gift className="w-4 h-4 text-yellow-600" />
            </div>
            <span className="text-sm font-medium"><strong>50% off</strong> for the first 100 people</span>
          </motion.div>
          <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.5
          }} className="flex items-center gap-2 bg-secondary/80 px-4 py-2.5 rounded-lg border border-border">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Zap className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm font-medium">Chrome extension Early Access
            </span>
          </motion.div>
        </div>
      </div>

      <motion.form onSubmit={handleSubmit} initial={{
        opacity: 0,
        y: 20
      }} whileInView={{
        opacity: 1,
        y: 0
      }} viewport={{
        once: true
      }} transition={{
        delay: 0.3
      }} className="space-y-4 sm:space-y-6 bg-secondary/50 backdrop-blur-sm p-5 sm:p-8 lg:p-12 rounded-2xl border border-border shadow-lg hover:shadow-xl transition-shadow">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Email Address
            </label>
            <input type="email" required placeholder="you@work.com" value={email} onChange={e => setEmail(e.target.value)} disabled={isSubmitted} className="w-full p-4 bg-card border border-border rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-base disabled:opacity-50" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Role
            </label>
            <div className="relative">
              <select value={role} onChange={e => setRole(e.target.value)} disabled={isSubmitted} className="w-full p-4 bg-card border border-border rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-muted-foreground text-base appearance-none cursor-pointer disabled:opacity-50">
                <option>Founder</option>
                <option>Sales</option>
                <option>Marketing</option>
                <option>Support</option>
                <option>Other</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Suggestion / Feedback (Optional)
          </label>
          <textarea placeholder="How can we improve this tool for you?" value={suggestion} onChange={e => setSuggestion(e.target.value)} disabled={isSubmitted} className="w-full p-4 bg-card border border-border rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all h-24 resize-none text-base disabled:opacity-50" />
        </div>

        <motion.button type="submit" disabled={isSubmitting || isSubmitted} whileHover={!isSubmitted ? {
          scale: 1.02,
          y: -2
        } : {}} whileTap={!isSubmitted ? {
          scale: 0.98
        } : {}} className={`w-full py-4 rounded-lg font-bold text-lg transition-all shadow-lg disabled:cursor-not-allowed flex items-center justify-center gap-2 ${isSubmitted ? "bg-green-600 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl"}`}>
          {isSubmitted ? <>
            <Check className="w-5 h-5" />
            You're on the list!
          </> : isSubmitting ? "Submitting..." : "Get Early Access"}
        </motion.button>
      </motion.form>
    </motion.div>
  </section>;
});
BetaSection.displayName = "BetaSection";