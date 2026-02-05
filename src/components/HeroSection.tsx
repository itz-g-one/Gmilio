import { Building2, TrendingUp, Megaphone, HeartHandshake, ArrowRight } from "lucide-react";
import { motion, type Variants } from "framer-motion";

interface HeroSectionProps {
  onScrollToBeta?: () => void;
}

const audiences = [
  {
    icon: Building2,
    title: "Founders",
    description: "Focus on building, not typing.",
  },
  {
    icon: TrendingUp,
    title: "Sales Teams",
    description: "Personalization at scale.",
  },
  {
    icon: Megaphone,
    title: "Marketers",
    description: "Keep voice consistent.",
  },
  {
    icon: HeartHandshake,
    title: "Support",
    description: "Fast, human responses.",
  },
];

const steps = [
  { number: "1", title: "Upload Context", description: "Provide ~20 of your best emails." },
  { number: "2", title: "AI Learning", description: "We analyze your tone & style." },
  { number: "3", title: "Perfect Reply", description: "Click generate. Review. Send.", isActive: true },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

export const HeroSection = ({ onScrollToBeta }: HeroSectionProps) => {
  return (
    <motion.div
      className="lg:col-span-5 flex flex-col justify-center space-y-8 sm:space-y-10 lg:space-y-12 lg:sticky lg:top-32"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="space-y-6">
        <motion.h1
          variants={itemVariants}
          className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight font-serif"
        >
          Write emails in <br />
          <span className="italic text-muted-foreground">your voice.</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-lg sm:text-xl lg:text-xl text-muted-foreground leading-relaxed max-w-md font-normal"
        >
          Don't sound like a robot. Upload your best emails, and let AI write the
          perfect reply in your exact style.
        </motion.p>

        {/* CTA Button */}
        {onScrollToBeta && (
          <motion.div variants={itemVariants}>
            <motion.button
              onClick={onScrollToBeta}
              whileHover={{ scale: 1.02, x: 4 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-accent text-accent-foreground rounded-lg font-bold text-sm sm:text-base hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl group"
            >
              Join the Beta
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>
            <p className="text-xs text-muted-foreground mt-2">
              50% off for early adopters • No credit card required
            </p>
          </motion.div>
        )}
      </div>

      {/* Target Audience */}
      <motion.div variants={itemVariants} className="space-y-6">
        <h3 className="font-serif italic text-xl sm:text-2xl lg:text-2xl text-muted-foreground mb-4 border-b border-border pb-2 inline-block">
          Built specifically for...
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {audiences.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
              whileHover={{ x: 8, backgroundColor: "hsl(var(--card))" }}
              className="flex items-center gap-4 sm:gap-5 p-3 sm:p-4 -mx-3 sm:-mx-4 rounded-xl border border-transparent hover:border-border transition-all duration-300 group cursor-default hover:shadow-lg"
            >
              <motion.div
                className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-secondary rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0 shadow-sm"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <item.icon className="w-6 h-6" />
              </motion.div>
              <div>
                <h4 className="font-bold text-base sm:text-lg lg:text-lg leading-tight">{item.title}</h4>
                <p className="text-sm sm:text-base lg:text-base text-muted-foreground leading-snug mt-0.5 group-hover:text-foreground/70">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Workflow Timeline */}
      <motion.div variants={itemVariants} className="pt-8 sm:pt-12 border-t border-border">
        <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-6 sm:mb-10">
          The Workflow
        </h3>
        <div className="relative space-y-8 sm:space-y-12 pl-2">
          {/* Vertical Line */}
          <motion.div
            className="absolute left-[19px] top-2 bottom-4 w-0.5 bg-border -z-10"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            style={{ originY: 0 }}
          />

          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              className="flex items-start gap-6 group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 + index * 0.15, duration: 0.5 }}
            >
              <motion.div
                whileHover={{ scale: 1.15 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className={`w-10 h-10 rounded-full border-2 border-primary flex items-center justify-center font-bold text-base step-shadow z-10 shrink-0 ${step.isActive
                  ? "bg-primary text-primary-foreground animate-pulse-glow"
                  : "bg-card"
                  }`}
              >
                {step.number}
              </motion.div>
              <div className="pt-0.5">
                <h4 className="font-bold text-xl">{step.title}</h4>
                <p className="text-base text-muted-foreground mt-1">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};
