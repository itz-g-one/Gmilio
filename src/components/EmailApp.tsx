import { useState, useCallback, useEffect } from "react";
import { Sparkles, RefreshCw, Copy, UploadCloud, FileCheck, Command, Check, Mail, PenLine } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { BetaPopup, type PopupTrigger } from "./BetaPopup";
import { generateReplyWithPuterStreaming, composeEmailWithPuterStreaming } from "@/hooks/usePuterAI";

type StyleMode = "text" | "file";
type AppMode = "reply" | "compose";

interface EmailAppProps {
  onScrollToBeta: () => void;
}

const EXAMPLE_STYLES = [
  {
    label: "Casual Founder",
    text: `Hey Mike - good call yesterday. Let's ship this week. I'll handle the backend, you take UI. Ping me if stuck.

---

Thanks for the intro! Always looking to meet smart folks. Let's grab coffee next week - Thursday work?

---

Quick update: we closed the round. Took longer than expected but we're funded through next year. Time to build.`
  },
  {
    label: "Professional Sales",
    text: `Hi Sarah,

Thanks for taking my call earlier. As discussed, I've attached our case study showing how we helped Acme Corp reduce churn by 23%.

Would next Tuesday at 2pm work for a deeper dive?

Best,
John

---

Hi Mark,

Following up on my previous email. I know you're busy, but I wanted to make sure this didn't slip through the cracks.

Happy to work around your schedule.

Cheers,
John`
  },
  {
    label: "Friendly Support",
    text: `Hey there!

Thanks for reaching out. I totally understand the frustration - let me help sort this out.

I've gone ahead and applied a credit to your account. You should see it reflected within 24 hours.

Anything else I can help with?

---

Hi!

Great question. Here's how to do it:
1. Go to Settings
2. Click "Integrations"
3. Toggle on the Slack option

Let me know if you hit any snags!`
  }
];

const DEMO_INCOMING_EMAIL = `Hi there,

I came across your product and I'm really interested in learning more. We're a team of 15 and currently struggling with our email workflow.

A few questions:
1. Do you offer team pricing?
2. Is there a free trial available?
3. Can we integrate with Gmail?

Looking forward to hearing from you!

Best,
Sarah from TechCorp`;

const TOTAL_CREDITS = 10;
const BETA_POPUP_THRESHOLD = 8;

export const EmailApp = ({ onScrollToBeta }: EmailAppProps) => {
  // App mode: reply to email or compose from scratch (compose is default)
  const [appMode, setAppMode] = useState<AppMode>("compose");

  const [styleMode, setStyleMode] = useState<StyleMode>("text");
  const [styleText, setStyleText] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Reply mode state
  const [incomingEmail, setIncomingEmail] = useState("");
  const [replyIntent, setReplyIntent] = useState("");

  // Compose mode state
  const [composeTopic, setComposeTopic] = useState("");
  const [composeRecipient, setComposeRecipient] = useState("");
  const [composeTone, setComposeTone] = useState<"formal" | "professional" | "casual">("professional");
  const [generatedReply, setGeneratedReply] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [credits, setCredits] = useState(TOTAL_CREDITS);
  const [displayedText, setDisplayedText] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [hasUsedFreeRegenerate, setHasUsedFreeRegenerate] = useState(false);
  const [showBetaPopup, setShowBetaPopup] = useState(false);
  const [popupTrigger, setPopupTrigger] = useState<PopupTrigger>("credits_milestone");

  // Track which popups have been shown
  const [shownPopups, setShownPopups] = useState<Set<PopupTrigger>>(new Set());
  const [generationCount, setGenerationCount] = useState(0);
  const [copyCount, setCopyCount] = useState(0);

  // Load credits from localStorage on mount (per-device persistence)
  useEffect(() => {
    const savedCredits = localStorage.getItem("gmlio_credits");
    if (savedCredits !== null) {
      const parsedCredits = parseInt(savedCredits, 10);
      if (!isNaN(parsedCredits) && parsedCredits >= 0) {
        setCredits(parsedCredits);
      }
    }
  }, []);

  // Save credits to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("gmlio_credits", credits.toString());
  }, [credits]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setStyleText(text);
      };
      reader.readAsText(file);
    }
  };

  // Track active step based on input
  useEffect(() => {
    if (generatedReply) {
      setActiveStep(4);
    } else if (appMode === "reply") {
      // Reply mode step tracking
      if (replyIntent.trim() || incomingEmail.trim()) {
        setActiveStep(3);
      } else if (styleText.trim() || uploadedFile) {
        setActiveStep(2);
      } else {
        setActiveStep(1);
      }
    } else {
      // Compose mode step tracking
      if (composeTopic.trim()) {
        setActiveStep(3);
      } else if (styleText.trim() || uploadedFile) {
        setActiveStep(2);
      } else {
        setActiveStep(1);
      }
    }
  }, [styleText, uploadedFile, incomingEmail, replyIntent, generatedReply, appMode, composeTopic]);

  const typewriterEffect = useCallback((text: string) => {
    setDisplayedText("");
    setIsTyping(true);
    let i = 0;

    const typeChar = () => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
        setTimeout(typeChar, 20);
      } else {
        setIsTyping(false);
      }
    };

    typeChar();
  }, []);

  const showPopup = useCallback((trigger: PopupTrigger) => {
    if (shownPopups.has(trigger)) return;

    setPopupTrigger(trigger);
    setShowBetaPopup(true);
    setShownPopups(prev => new Set(prev).add(trigger));
  }, [shownPopups]);

  const generateEmail = async (isRegenerate = false) => {
    // Check if this is a free regenerate
    const isFreeRegenerate = isRegenerate && !hasUsedFreeRegenerate && generatedReply;

    if (credits <= 0 && !isFreeRegenerate) {
      // Show credits exhausted popup
      showPopup("credits_exhausted");
      return;
    }

    const hasStyle = styleText.trim() || uploadedFile;

    // Validate inputs based on mode
    if (appMode === "reply") {
      if (!hasStyle || !incomingEmail.trim()) {
        toast.error("Please provide your style samples and the email you received.");
        return;
      }
    } else {
      if (!hasStyle || !composeTopic.trim()) {
        toast.error("Please provide your style samples and the email topic.");
        return;
      }
    }

    setIsGenerating(true);
    setGeneratedReply("");
    setDisplayedText("");

    try {
      let fullReply = "";

      if (appMode === "reply") {
        // Use reply streaming for Reply mode
        await generateReplyWithPuterStreaming({
          styleEmails: styleText,
          incomingEmail: incomingEmail,
          replyIntent: replyIntent,
          onChunk: (chunk) => {
            fullReply += chunk;
            setDisplayedText(fullReply);
          },
        });
      } else {
        // Use compose streaming for Compose mode
        await composeEmailWithPuterStreaming({
          styleEmails: styleText,
          topic: composeTopic,
          recipient: composeRecipient,
          tone: composeTone,
          onChunk: (chunk) => {
            fullReply += chunk;
            setDisplayedText(fullReply);
          },
        });
      }

      setGeneratedReply(fullReply);

      // Handle credits and free regenerate
      if (isFreeRegenerate) {
        setHasUsedFreeRegenerate(true);
        toast.success("Free regenerate used! Next one costs a credit.");
      } else {
        const newCredits = credits - 1;
        setCredits(newCredits);
        setHasUsedFreeRegenerate(false); // Reset for new email

        // Increment generation count
        const newGenCount = generationCount + 1;
        setGenerationCount(newGenCount);

        // Show first generation popup
        if (newGenCount === 1) {
          setTimeout(() => {
            showPopup("first_generation");
          }, 2000);
        }
        // Show credits milestone popup at 8 credits used
        else {
          const creditsUsed = TOTAL_CREDITS - newCredits;
          if (creditsUsed >= BETA_POPUP_THRESHOLD) {
            setTimeout(() => {
              showPopup("credits_milestone");
            }, 1500);
          }
        }

        // Check if credits are exhausted
        if (newCredits <= 0) {
          setTimeout(() => {
            showPopup("credits_exhausted");
          }, 2500);
        }
      }
    } catch (error: unknown) {
      console.error("Generation error:", error);
      const errorMessage = error instanceof Error ? error.message : "Something went wrong";

      if (errorMessage.includes("not loaded")) {
        toast.error("AI is loading. Please try again in a moment.");
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (isTyping || !generatedReply) return;
    navigator.clipboard.writeText(generatedReply);
    setCopied(true);

    // Increment copy count and show popup on first copy
    const newCopyCount = copyCount + 1;
    setCopyCount(newCopyCount);

    if (newCopyCount === 1) {
      setTimeout(() => {
        showPopup("first_copy");
      }, 500);
    } else {
      toast.success("Copied to clipboard!", {
        action: {
          label: "Have a suggestion?",
          onClick: onScrollToBeta,
        },
      });
    }

    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        if (!isGenerating) {
          generateEmail();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isGenerating, styleText, incomingEmail, replyIntent, appMode, composeTopic]);

  const getStepIndicator = (step: number) => {
    if (step < activeStep) {
      return (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center"
        >
          <Check className="w-3 h-3 text-white" />
        </motion.div>
      );
    }
    return (
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold ${step === activeStep ? "border-accent bg-accent text-accent-foreground" : "border-border text-muted-foreground"
        }`}>
        {step}
      </div>
    );
  };

  return (
    <motion.div
      className="lg:col-span-7 w-full"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
    >
      <div className="bg-card rounded-xl brutalist-shadow overflow-hidden">
        {/* App Header */}
        <div className="bg-secondary border-b border-border p-4 flex justify-between items-center">
          <div className="flex gap-2">
            <motion.div
              className="w-3 h-3 rounded-full bg-red-400 border border-red-500"
              whileHover={{ scale: 1.2 }}
            />
            <motion.div
              className="w-3 h-3 rounded-full bg-yellow-400 border border-yellow-500"
              whileHover={{ scale: 1.2 }}
            />
            <motion.div
              className="w-3 h-3 rounded-full bg-green-400 border border-green-500"
              whileHover={{ scale: 1.2 }}
            />
          </div>
          <div className="flex items-center gap-4">
            <motion.div
              className="text-[11px] font-mono text-muted-foreground flex items-center gap-1 bg-card px-2 py-1 rounded border border-border shadow-sm select-none"
              whileHover={{ scale: 1.05 }}
            >
              <Command className="w-3 h-3" />
              +Enter to Run
            </motion.div>
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider select-none">
              Credits: <motion.span
                key={credits}
                initial={{ scale: 1.3, color: "hsl(var(--accent))" }}
                animate={{ scale: 1, color: "hsl(var(--foreground))" }}
                className="font-bold text-sm"
              >
                {credits}
              </motion.span>
            </div>
          </div>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="px-5 sm:px-8 lg:px-10 pt-5 sm:pt-6">
          <div className="flex bg-secondary rounded-lg p-1 border border-border w-fit">
            <button
              onClick={() => {
                setAppMode("reply");
                setGeneratedReply("");
                setDisplayedText("");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all ${appMode === "reply"
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
                }`}
            >
              <Mail className="w-4 h-4" />
              Reply
            </button>
            <button
              onClick={() => {
                setAppMode("compose");
                setGeneratedReply("");
                setDisplayedText("");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all ${appMode === "compose"
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
                }`}
            >
              <PenLine className="w-4 h-4" />
              Compose
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-8 lg:p-10 space-y-10 sm:space-y-12">
          {/* Step 1: User Style */}
          <motion.div
            className="space-y-4 sm:space-y-5"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex flex-wrap justify-between items-end gap-3">
              <label className="text-base font-bold flex items-center gap-2 sm:gap-3">
                {getStepIndicator(1)}
                Your Writing Style
                <span className="text-xs font-normal text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                  Required
                </span>
              </label>
              <div className="flex text-xs bg-secondary rounded-lg p-1 border border-border">
                <button
                  onClick={() => setStyleMode("text")}
                  className={`px-3 py-1.5 rounded-md font-medium transition-all ${styleMode === "text"
                    ? "bg-card shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  Paste Text
                </button>
                <button
                  onClick={() => setStyleMode("file")}
                  className={`px-3 py-1.5 rounded-md font-medium transition-all ${styleMode === "file"
                    ? "bg-card shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  Upload File
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {styleMode === "text" ? (
                <motion.div
                  key="text"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  {/* Example samples */}
                  <div className="flex flex-wrap gap-2.5 sm:gap-3 items-center">
                    <span className="text-xs text-muted-foreground">Try an example:</span>
                    {EXAMPLE_STYLES.map((example, index) => (
                      <motion.button
                        key={example.label}
                        onClick={() => setStyleText(example.text)}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className="text-xs px-3 py-1.5 bg-secondary hover:bg-accent hover:text-accent-foreground border border-border rounded-lg font-medium transition-colors"
                      >
                        {example.label}
                      </motion.button>
                    ))}
                  </div>

                  <div className="relative group">
                    <textarea
                      value={styleText}
                      onChange={(e) => setStyleText(e.target.value)}
                      className="w-full h-36 p-4 pb-8 bg-secondary border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all text-base font-mono text-foreground/80 resize-none placeholder-muted-foreground shadow-inner"
                      placeholder="Paste 3-5 of your best emails, LinkedIn posts, or any writing that sounds like you..."
                    />
                    <div className="absolute bottom-3 right-3 text-[11px] font-mono pointer-events-none flex items-center gap-2">
                      <span className={styleText.length >= 500 ? "text-green-600" : "text-muted-foreground"}>
                        {styleText.length} chars
                      </span>
                      <AnimatePresence mode="wait">
                        {styleText.length < 500 ? (
                          <motion.span
                            key="warning"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-amber-500"
                          >
                            • 500+ recommended
                          </motion.span>
                        ) : (
                          <motion.span
                            key="success"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-green-600 flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Good length
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="file"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="drop-zone w-full h-32 flex flex-col items-center justify-center cursor-pointer rounded-lg bg-secondary hover:bg-secondary/80 transition-colors">
                    <motion.div
                      className="flex flex-col items-center justify-center pt-5 pb-6"
                      whileHover={{ scale: 1.02 }}
                    >
                      <UploadCloud className="w-8 h-8 mb-2 text-muted-foreground" />
                      <p className="text-base text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> your writing samples
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">Emails, posts, or any text that sounds like you</p>
                    </motion.div>
                    <input
                      type="file"
                      className="hidden"
                      accept=".txt,.pdf,.docx"
                      onChange={handleFileChange}
                    />
                  </label>
                  <AnimatePresence>
                    {uploadedFile && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-3 text-sm flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-lg border border-green-100"
                      >
                        <FileCheck className="w-4 h-4" />
                        <span className="truncate font-medium">{uploadedFile.name}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Step 2 & 3: Mode-specific inputs */}
          <AnimatePresence mode="wait">
            {appMode === "reply" ? (
              /* Reply Mode: Received Email + Intent */
              <motion.div
                key="reply-mode"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-10 sm:space-y-12"
              >
                {/* Step 2: Incoming Email */}
                <div className="space-y-4 sm:space-y-5 relative">
                  <div className="flex flex-wrap justify-between items-end gap-3">
                    <label className="text-base font-bold flex items-center gap-2 sm:gap-3">
                      {getStepIndicator(2)}
                      Received Email
                      <span className="text-xs font-normal text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                        Required
                      </span>
                    </label>
                  </div>

                  {/* Demo email example */}
                  <div className="flex flex-wrap gap-2.5 sm:gap-3 items-center">
                    <span className="text-xs text-muted-foreground">Try a demo:</span>
                    <motion.button
                      onClick={() => setIncomingEmail(DEMO_INCOMING_EMAIL)}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="text-xs px-3 py-1.5 bg-secondary hover:bg-accent hover:text-accent-foreground border border-border rounded-lg font-medium transition-colors"
                    >
                      Sales Inquiry
                    </motion.button>
                  </div>

                  <textarea
                    value={incomingEmail}
                    onChange={(e) => setIncomingEmail(e.target.value)}
                    className="w-full h-36 p-4 pb-8 bg-secondary border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all text-base resize-none placeholder-muted-foreground shadow-inner"
                    placeholder="Paste the email you received here..."
                  />
                  <div className="absolute bottom-3 right-3 text-[11px] text-muted-foreground font-mono pointer-events-none">
                    {incomingEmail.length} chars
                  </div>
                </div>

                {/* Step 3: Intent */}
                <div className="space-y-4 sm:space-y-5 relative">
                  <label className="text-base font-bold flex items-center gap-2 sm:gap-3">
                    {getStepIndicator(3)}
                    <span>What to say?</span>
                    <span className="font-normal text-muted-foreground text-xs bg-secondary px-2 py-0.5 rounded-full">
                      Optional
                    </span>
                  </label>
                  <textarea
                    value={replyIntent}
                    onChange={(e) => {
                      setReplyIntent(e.target.value);
                      e.target.style.height = 'auto';
                      e.target.style.height = `${Math.max(56, e.target.scrollHeight)}px`;
                    }}
                    onFocus={(e) => {
                      e.target.style.height = 'auto';
                      e.target.style.height = `${Math.max(56, e.target.scrollHeight)}px`;
                    }}
                    rows={1}
                    className="w-full min-h-[56px] p-4 bg-secondary border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all text-base placeholder-muted-foreground shadow-sm resize-none overflow-hidden"
                    placeholder="e.g., Say yes but I am busy until Tuesday"
                    style={{ height: '56px' }}
                  />
                </div>
              </motion.div>
            ) : (
              /* Compose Mode: Topic + Recipient + Tone */
              <motion.div
                key="compose-mode"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-10 sm:space-y-12"
              >
                {/* Step 2: Email Topic */}
                <div className="space-y-4 sm:space-y-5 relative">
                  <div className="flex flex-wrap justify-between items-end gap-3">
                    <label className="text-base font-bold flex items-center gap-2 sm:gap-3">
                      {getStepIndicator(2)}
                      What's the email about?
                      <span className="text-xs font-normal text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                        Required
                      </span>
                    </label>
                  </div>

                  {/* Example topics */}
                  <div className="flex flex-wrap gap-2.5 sm:gap-3 items-center">
                    <span className="text-xs text-muted-foreground">Try an example:</span>
                    <motion.button
                      onClick={() => setComposeTopic("Pitch my freelance web development services to a potential client")}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="text-xs px-3 py-1.5 bg-secondary hover:bg-accent hover:text-accent-foreground border border-border rounded-lg font-medium transition-colors"
                    >
                      Service Pitch
                    </motion.button>
                    <motion.button
                      onClick={() => setComposeTopic("Follow up on our meeting last week about the partnership opportunity")}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="text-xs px-3 py-1.5 bg-secondary hover:bg-accent hover:text-accent-foreground border border-border rounded-lg font-medium transition-colors"
                    >
                      Follow-up
                    </motion.button>
                    <motion.button
                      onClick={() => setComposeTopic("Introduce myself and request an informational interview about career opportunities")}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="text-xs px-3 py-1.5 bg-secondary hover:bg-accent hover:text-accent-foreground border border-border rounded-lg font-medium transition-colors"
                    >
                      Networking
                    </motion.button>
                  </div>

                  <textarea
                    value={composeTopic}
                    onChange={(e) => setComposeTopic(e.target.value)}
                    className="w-full h-28 p-4 pb-8 bg-secondary border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all text-base resize-none placeholder-muted-foreground shadow-inner"
                    placeholder="Describe what you want to write about... e.g., Pitch my SaaS product to a potential investor"
                  />
                  <div className="absolute bottom-3 right-3 text-[11px] text-muted-foreground font-mono pointer-events-none">
                    {composeTopic.length} chars
                  </div>
                </div>

                {/* Step 3: Recipient + Tone */}
                <div className="space-y-4 sm:space-y-5">
                  <label className="text-base font-bold flex items-center gap-2 sm:gap-3">
                    {getStepIndicator(3)}
                    <span>Who are you writing to?</span>
                    <span className="font-normal text-muted-foreground text-xs bg-secondary px-2 py-0.5 rounded-full">
                      Optional
                    </span>
                  </label>
                  <input
                    value={composeRecipient}
                    onChange={(e) => setComposeRecipient(e.target.value)}
                    className="w-full p-4 bg-secondary border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all text-base placeholder-muted-foreground shadow-sm"
                    placeholder="e.g., CEO of a tech startup, HR manager, potential investor"
                  />

                  {/* Tone selector */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <span className="text-sm text-muted-foreground">Tone:</span>
                    <div className="flex bg-secondary rounded-lg p-1 border border-border">
                      {(["formal", "professional", "casual"] as const).map((tone) => (
                        <button
                          key={tone}
                          onClick={() => setComposeTone(tone)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${composeTone === tone
                            ? "bg-card shadow-sm text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                          {tone}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Button */}
          <motion.div
            className="relative pt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <motion.button
              onClick={() => generateEmail(false)}
              disabled={isGenerating}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold text-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-3 group shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <span>{isGenerating ? "Generating..." : "AI Write"}</span>
              <motion.div
                animate={isGenerating ? { rotate: 360 } : { rotate: 0 }}
                transition={isGenerating ? { duration: 1, repeat: Infinity, ease: "linear" } : {}}
              >
                <Sparkles className="w-5 h-5 text-yellow-300" />
              </motion.div>
            </motion.button>

            {/* Loading State */}
            <AnimatePresence>
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-card/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-lg"
                >
                  <div className="w-2 h-2 rounded-full bg-primary animate-loader mb-4" />
                  <p className="text-base text-muted-foreground font-mono">
                    Reading your style...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Output Area */}
          <AnimatePresence>
            {(generatedReply || displayedText) && (
              <motion.div
                initial={{ opacity: 0, y: 20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: 20, height: 0 }}
                className="space-y-4 pt-6 border-t border-dashed border-border"
              >
                <div className="flex justify-between items-center">
                  <label className="text-base font-bold flex items-center gap-3">
                    {getStepIndicator(4)}
                    {appMode === "reply" ? "Your Reply" : "Your Email"}
                  </label>
                  <div className="flex gap-2">
                    <motion.button
                      onClick={() => generateEmail(true)}
                      disabled={isGenerating}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="text-xs flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 hover:bg-secondary rounded-md font-medium"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {!hasUsedFreeRegenerate ? "Regenerate (free)" : "Regenerate"}
                    </motion.button>
                    <motion.button
                      onClick={copyToClipboard}
                      disabled={isTyping}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`text-xs flex items-center gap-1 transition-colors px-3 py-1.5 rounded-md font-medium ${copied
                        ? "bg-green-100 text-green-700"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                        }`}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? "Copied!" : "Copy"}
                    </motion.button>
                  </div>
                </div>
                <motion.div
                  className="bg-accent/5 p-6 rounded-lg border border-accent/20 min-h-[140px] relative group hover:border-accent/40 transition-colors shadow-sm"
                  whileHover={{ scale: 1.005 }}
                >
                  <p className="text-base sm:text-lg leading-relaxed font-medium whitespace-pre-wrap">
                    {displayedText}
                    {isTyping && (
                      <span className="inline-block w-0.5 h-6 bg-accent ml-1 animate-blink align-middle" />
                    )}
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Beta Popup */}
      <BetaPopup
        open={showBetaPopup}
        onOpenChange={setShowBetaPopup}
        creditsUsed={TOTAL_CREDITS - credits}
        trigger={popupTrigger}
      />
    </motion.div>
  );
};