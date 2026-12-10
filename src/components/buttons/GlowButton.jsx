import { motion } from "framer-motion";
import clsx from "clsx";

const variants = {
  primary:
    "bg-sky-500 text-white shadow-[0_0_25px_rgba(96,165,250,0.45)] hover:bg-sky-400 hover:shadow-[0_0_40px_rgba(96,165,250,0.8)]",

  secondary:
    "bg-orange-500 text-white shadow-[0_0_25px_rgba(249,115,22,0.45)] hover:bg-orange-400 hover:shadow-[0_0_40px_rgba(249,115,22,0.8)]",

  outline:
    "border border-sky-500 text-sky-400 bg-transparent hover:bg-sky-500 hover:text-white hover:shadow-[0_0_35px_rgba(96,165,250,0.8)]",

  ghost:
    "bg-white/5 backdrop-blur-md border border-white/10 text-white hover:bg-white/10",
};

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
};

function GlowButton({
  children,
  variant = "primary",
  size = "md",
  icon = null,
  fullWidth = false,
  disabled = false,
  onClick,
  href,
  target = "_blank",
  type = "button",
}) {
  // Safe fallbacks (prevents crash if wrong prop is passed)
  const safeVariant = variants[variant] || variants.primary;
  const safeSize = sizes[size] || sizes.md;

  const className = clsx(
        "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold",
        "transition-all duration-300 uppercase tracking-wide",
        "cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        safeSize,
        safeVariant,
        fullWidth && "w-full"
      );
  const contents = (
    <>
      {icon && <span className="flex items-center text-lg">{icon}</span>}
      {children}
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className={className}
      >
        {contents}
      </motion.a>
    );
  }

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.05 }}
      whileTap={disabled ? {} : { scale: 0.96 }}
      transition={{ duration: 0.2 }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={className}
    >
      {contents}
    </motion.button>
  );
}

export default GlowButton;
