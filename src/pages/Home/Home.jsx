import HeroSection from "./sections/HeroSection";
import AnnouncementSection from "./sections/AnnouncementSection";
import FeaturedMechs from "./sections/FeaturedMechs";
import UpcomingEvents from "./sections/UpcomingEvents";
import CommunityCTA from "./sections/CommunityCTA";

function Home() {
  return (
    <>
      <HeroSection />
      <UpcomingEvents />
      <AnnouncementSection />
      <FeaturedMechs />
      <CommunityCTA />
    </>
  );
}

export default Home;
