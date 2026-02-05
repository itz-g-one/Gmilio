import { Mail, Heart } from "lucide-react";
import { motion } from "framer-motion";

export const Footer = () => {
  return (
    <motion.footer 
      className="border-t border-border py-12 px-4 bg-secondary/30"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <motion.div 
          className="flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
        >
          <div className="bg-primary text-primary-foreground p-2 rounded-lg shadow-sm">
            <Mail className="h-4 w-4" />
          </div>
          <span className="text-lg font-bold tracking-tight font-serif">gml<span className="text-accent">io</span></span>
        </motion.div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Made with</span>
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <Heart className="w-4 h-4 text-red-500 fill-red-500" />
          </motion.div>
          <span>for better emails</span>
        </div>

        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} gmlio. All rights reserved.
        </p>
      </div>
    </motion.footer>
  );
};
