import { motion } from "framer-motion";

function SectionHeader({ subtitle, title, description, align = "left" }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className={`mb-12 border-b border-[#f2f5ff]/15 pb-7 ${align === "center" ? "text-center" : "text-left"}`}
    >
      <p className="sqs-eyebrow">{subtitle}</p>
      <h1 className="sqs-display mt-3 max-w-4xl text-5xl leading-[0.92] text-[#f2f5ff] sm:text-6xl md:text-7xl">
        {title}
      </h1>
      {description && (
        <p className={`mt-5 max-w-3xl text-base leading-7 text-[#9ba9c0] ${align === "center" ? "mx-auto" : ""}`}>
          {description}
        </p>
      )}
    </motion.header>
  );
}

export default SectionHeader;
