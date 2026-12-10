function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(115deg,#080b12_0%,#080b12_46%,rgba(16,20,17,0.72)_70%,#080b12_100%)]" />
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(238,238,222,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(238,238,222,0.35)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="absolute right-[8%] top-1/2 h-[min(70vw,620px)] w-[min(70vw,620px)] -translate-y-1/2 rounded-full border border-sky-100/10" />
      <div className="absolute right-[13%] top-1/2 h-[min(56vw,500px)] w-[min(56vw,500px)] -translate-y-1/2 rounded-full border border-sky-100/10" />
      <div className="absolute bottom-0 left-0 h-48 w-full bg-gradient-to-t from-[#080b12] to-transparent" />
    </div>
  );
}

export default HeroBackground;
