import { Mail } from "lucide-react";
import { motion } from "framer-motion";

interface NavbarProps {
  onGetAccess: () => void;
}

export const Navbar = ({ onGetAccess }: NavbarProps) => {
  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed w-full z-40 top-0 left-0 bg-background/80 backdrop-blur-xl border-b border-border/50 transition-all duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <motion.div
            className="flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md shadow-sm">
              <Mail className="h-4 w-4" />
            </div>
            <span className="text-xl font-bold tracking-tight font-serif">gml<span className="text-accent">io</span></span>
          </motion.div>
          <div className="flex items-center gap-4">
            <motion.button
              onClick={onGetAccess}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              className="bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors rounded-md shadow-sm hover:shadow-md"
            >
              Get Access
            </motion.button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};
