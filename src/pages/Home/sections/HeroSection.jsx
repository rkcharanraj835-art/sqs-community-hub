import HeroBackground from "./HeroBackground";
import HeroContent from "./HeroContent";
import HeroStats from "./HeroStats";
import surge from "../../../assets/images/mechs/surge.png";

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#080b12]">
      <HeroBackground />
      <div className="relative mx-auto max-w-7xl px-5 pb-0 pt-32 sm:px-8 lg:px-10 lg:pt-36">
        <div className="grid min-h-[590px] items-center gap-2 lg:grid-cols-[1.02fr_0.98fr] lg:gap-4">
          <HeroContent />

          <div className="relative mx-auto flex w-full max-w-[590px] items-center justify-center py-5 lg:py-0">
            <div className="absolute right-[8%] top-1/2 aspect-square w-[82%] -translate-y-1/2 border border-sky-100/20" />
            <div className="absolute right-[14%] top-1/2 aspect-square w-[70%] -translate-y-1/2 border border-sky-100/10" />
            <img
              src={surge}
              alt="Surge mech from Mech Arena"
              fetchPriority="high"
              draggable="false"
              className="relative z-10 max-h-[420px] w-[88%] object-contain drop-shadow-[0_22px_28px_rgba(0,0,0,0.42)] sm:max-h-[500px]"
            />
            <div className="absolute bottom-8 left-0 z-20 border-l-2 border-sky-300 bg-[#080b12]/90 py-2 pl-4 pr-6">
              <p className="sqs-eyebrow text-[0.62rem]">Mech archive · 01</p>
              <p className="mt-1 text-sm font-semibold text-[#f2f5ff]">Surge / Assault</p>
            </div>
            <span aria-hidden="true" className="absolute right-0 top-10 z-20 font-mono text-[0.62rem] tracking-[0.18em] text-[#9ba9c0]">SQS // FIELD UNIT</span>
          </div>
        </div>

        <HeroStats />
      </div>
    </section>
  );
}

export default HeroSection;
