import { motion } from "framer-motion";
import { Mail, Sparkles, Cpu, Send, Shield, Lock, EyeOff, Server, Star, Users } from "lucide-react";

const steps = [
  {
    step: 1,
    title: "Paste Your Style",
    description: "Share 3-5 emails you've sent before",
    detail: "LinkedIn posts, Slack messages — anything that sounds like you",
    icon: Mail,
    accent: Sparkles,
    color: "bg-accent/10 text-accent",
  },
  {
    step: 2,
    title: "AI Learns You",
    description: "We analyze your patterns in seconds",
    detail: "Sentence length, tone, directness, word choices",
    icon: Cpu,
    color: "bg-emerald-500/10 text-emerald-600",
  },
  {
    step: 3,
    title: "Get Your Reply",
    description: "Click generate. Review. Send.",
    detail: "Short, natural, human. Like you wrote it.",
    icon: Send,
    color: "bg-amber-500/10 text-amber-600",
  },
];

const trustPoints = [
  {
    icon: Shield,
    title: "Processed, Never Stored",
    description: "Your emails are processed in real-time and immediately discarded",
  },
  {
    icon: Lock,
    title: "No AI Training",
    description: "We never train our models on your content. Ever.",
  },
  {
    icon: EyeOff,
    title: "Anonymous Usage",
    description: "No account required. No tracking. No strings attached.",
  },
  {
    icon: Server,
    title: "Session-Based",
    description: "All data is deleted when you close the tab. Zero footprint.",
  },
];

const testimonials = [
  {
    quote: "Finally, AI that doesn't sound like a robot.",
    author: "Sarah K.",
    role: "Founder @ TechStartup",
  },
  {
    quote: "Cut my email time in half. Still sounds like me.",
    author: "Mike R.",
    role: "Head of Sales",
  },
  {
    quote: "My team thinks I got faster at typing.",
    author: "Lisa M.",
    role: "Customer Success Lead",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export const HowItWorksSection = () => {
  return (
    <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-background relative overflow-hidden">
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="max-w-5xl mx-auto relative z-10 space-y-16 sm:space-y-20 lg:space-y-24">
        {/* Part 1: How It Works */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="text-center"
        >
          <motion.div variants={itemVariants} className="mb-12">
            <span className="inline-block px-3 py-1 text-xs font-medium tracking-wider uppercase bg-accent/10 text-accent rounded-full mb-4">
              How It Works
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-4">
              Simple. Fast. Still You.
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg lg:text-lg max-w-2xl mx-auto">
              Three steps to emails that sound exactly like you wrote them.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.step}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="relative bg-card rounded-xl sm:rounded-2xl p-5 sm:p-6 lg:p-8 border-2 border-primary shadow-[4px_4px_0px_0px_hsl(var(--primary))] sm:shadow-[6px_6px_0px_0px_hsl(var(--primary))] transition-all duration-200 hover:shadow-[6px_6px_0px_0px_hsl(var(--primary))] sm:hover:shadow-[8px_8px_0px_0px_hsl(var(--primary))]"
              >
                {/* Step number */}
                <div className="absolute -top-3 -left-3 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-sm">
                  {step.step}
                </div>

                {/* Icon */}
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl ${step.color} flex items-center justify-center mb-4 sm:mb-5 mx-auto relative`}>
                  <step.icon className="w-6 h-6 sm:w-7 sm:h-7" />
                  {step.accent && (
                    <step.accent className="w-4 h-4 absolute -top-1 -right-1 text-accent" />
                  )}
                </div>

                <h3 className="font-serif text-lg sm:text-xl lg:text-xl text-foreground mb-2">{step.title}</h3>
                <p className="text-foreground font-medium mb-1 text-sm sm:text-base lg:text-base">{step.description}</p>
                <p className="text-muted-foreground text-sm">{step.detail}</p>

                {/* Connector line for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 lg:-right-5 w-8 lg:w-10 h-0.5 bg-border" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Part 2: Privacy & Safety - Compact Version */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="bg-card rounded-xl border border-primary/60 shadow-[4px_4px_0px_0px_hsl(var(--primary)/0.6)] p-5 sm:p-6 lg:p-8"
        >
          {/* Compact Header */}
          <motion.div variants={itemVariants} className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full text-xs font-medium mb-2">
              <Shield className="w-3 h-3" />
              Your Privacy Matters
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-foreground mb-1.5">
              Built for Trust
            </h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              We don't want your data. We just want to help you write faster.
            </p>
          </motion.div>

          {/* Compact 4-Column Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {trustPoints.map((point) => (
              <motion.div
                key={point.title}
                variants={itemVariants}
                className="text-center p-2 sm:p-3"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <point.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h4 className="font-semibold text-foreground text-sm mb-0.5">{point.title}</h4>
                <p className="text-muted-foreground text-xs leading-tight">{point.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Part 3: Social Proof */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="text-center"
        >
          {/* Rating */}
          <motion.div variants={itemVariants} className="mb-12">
            <div className="flex items-center justify-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                >
                  <Star
                    className={`w-7 h-7 ${i < 5 ? 'text-amber-400 fill-amber-400' : 'text-muted'}`}
                  />
                </motion.div>
              ))}
            </div>
            <p className="text-2xl font-serif text-foreground mb-1">4.9 / 5</p>
            <p className="text-muted-foreground text-sm">from 500+ beta users</p>
          </motion.div>

          {/* Testimonials */}
          <div className="grid md:grid-cols-3 gap-6 mb-10">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                className="bg-card rounded-xl p-6 border border-border relative"
              >
                {/* Quote mark */}
                <span className="absolute top-4 left-4 text-4xl text-accent/20 font-serif">"</span>

                <p className="text-foreground font-medium mb-4 pt-4 italic">
                  "{testimonial.quote}"
                </p>
                <div className="text-sm">
                  <p className="text-foreground font-semibold">{testimonial.author}</p>
                  <p className="text-muted-foreground">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Trust badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary rounded-full"
          >
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Trusted by <span className="font-semibold text-foreground">500+</span> beta users
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
