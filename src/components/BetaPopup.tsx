import { useState } from "react";
import { Sparkles, Zap, Clock, Gift, Copy, AlertCircle, PartyPopper } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { validateEmail } from "@/lib/validation";
import { logError } from "@/lib/errors";

export type PopupTrigger = "credits_milestone" | "first_generation" | "first_copy" | "credits_exhausted";

interface PopupContent {
  icon: typeof Sparkles;
  iconColor: string;
  title: string;
  description: React.ReactNode;
}

const getPopupContent = (trigger: PopupTrigger, creditsUsed: number): PopupContent => {
  switch (trigger) {
    case "first_generation":
      return {
        icon: PartyPopper,
        iconColor: "from-green-500 to-emerald-600",
        title: "Your first reply! 🎉",
        description: (
          <>
            Sounds like you, right?
            <br />
            Join the beta to unlock <strong>unlimited emails</strong>.
          </>
        ),
      };
    case "first_copy":
      return {
        icon: Copy,
        iconColor: "from-blue-500 to-indigo-600",
        title: "Ready to send! ✉️",
        description: (
          <>
            Love how fast that was?
            <br />
            Get <strong>unlimited access</strong> when we launch.
          </>
        ),
      };
    case "credits_exhausted":
      return {
        icon: AlertCircle,
        iconColor: "from-amber-500 to-orange-600",
        title: "You're out of credits 😢",
        description: (
          <>
            You've used all 10 free emails.
            <br />
            Join the beta for <strong>unlimited access</strong>!
          </>
        ),
      };
    case "credits_milestone":
    default:
      return {
        icon: Sparkles,
        iconColor: "from-accent to-accent/60",
        title: "You're on fire! 🔥",
        description: (
          <>
            You've used <strong>{creditsUsed}</strong> of your 10 free emails.
            <br />
            Don't miss out when we launch!
          </>
        ),
      };
  }
};

interface BetaPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creditsUsed: number;
  trigger?: PopupTrigger;
}

export const BetaPopup = ({ open, onOpenChange, creditsUsed, trigger = "credits_milestone" }: BetaPopupProps) => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const content = getPopupContent(trigger, creditsUsed);
  const IconComponent = content.icon;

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
      const { error: signupError } = await supabase
        .from("beta_signups")
        .insert({ email: emailResult.sanitized });

      if (signupError && !signupError.message.includes("duplicate")) {
        throw signupError;
      }

      setIsSubmitted(true);
      toast.success("You're on the list! 🎉");

      setTimeout(() => {
        onOpenChange(false);
        // Reset state for next time
        setTimeout(() => {
          setIsSubmitted(false);
          setEmail("");
        }, 300);
      }, 2000);
    } catch (error: unknown) {
      logError("BetaPopup", error);
      const err = error as { message?: string };
      if (err.message?.includes("duplicate")) {
        toast.info("You're already on the list!");
        setIsSubmitted(true);
        setTimeout(() => onOpenChange(false), 1500);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-2 border-accent/30 bg-card">
        <DialogHeader className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
            className={`mx-auto w-16 h-16 rounded-full bg-gradient-to-br ${content.iconColor} flex items-center justify-center`}
          >
            <IconComponent className="w-8 h-8 text-white" />
          </motion.div>
          <DialogTitle className="text-2xl font-serif">
            {content.title}
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            {content.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Benefits */}
          <div className="grid gap-3">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 text-sm"
            >
              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-green-600" />
              </div>
              <span>Be the <strong>first to know</strong> when we launch</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3 text-sm"
            >
              <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center">
                <Gift className="w-4 h-4 text-yellow-600" />
              </div>
              <span><strong>50% off</strong> for the first 100 people</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-3 text-sm"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <Zap className="w-4 h-4 text-blue-600" />
              </div>
              <span>Unlimited emails + Chrome extension</span>
            </motion.div>
          </div>

          {/* Form */}
          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <input
                  type="email"
                  required
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-3 bg-secondary border border-border rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-base"
                />
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-bold text-base hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
                >
                  {isSubmitting ? "Joining..." : "Join the Beta"}
                </motion.button>
              </motion.form>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4"
              >
                <div className="text-4xl mb-2">🎉</div>
                <p className="text-lg font-medium text-green-600">You're on the list!</p>
                <p className="text-sm text-muted-foreground">We'll be in touch soon.</p>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-xs text-center text-muted-foreground">
            No spam, ever. Unsubscribe anytime.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
