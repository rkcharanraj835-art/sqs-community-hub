import DashboardHeader from "../components/DashboardHeader";
import ProfileCard from "../components/ProfileCard";
import QuickActions from "../components/QuickActions";
import ActivityCard from "../components/ActivityCard";
import UpcomingEventsCard from "../components/UpcomingEventsCard";

function Dashboard() {
  return (
    <main className="min-h-screen bg-[#080b12] pt-36 pb-20">
      <div className="mx-auto max-w-7xl px-6">

        <DashboardHeader />

        <div className="mt-10 grid gap-8 lg:grid-cols-3">

          <ProfileCard />

          <div className="lg:col-span-2 space-y-8">
            <QuickActions />
            <ActivityCard />
            <UpcomingEventsCard />
          </div>

        </div>

      </div>
    </main>
  );
}

export default Dashboard;
