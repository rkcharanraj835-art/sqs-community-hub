import announcements from "../../../data/announcements";

function AnnouncementSection() {
  const visibleAnnouncements = announcements.filter((item) => {
    const date = Date.parse(item.date);
    return Number.isNaN(date) || date >= Date.now();
  });

  return (
    <section className="bg-[#070a12] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-9 border-b border-[#f2f5ff]/15 pb-6 sm:flex sm:items-end sm:justify-between sm:gap-6">
          <div>
            <p className="sqs-eyebrow">Dispatch / 02</p>
            <h2 className="sqs-display mt-3 text-5xl leading-none text-[#f2f5ff] sm:text-6xl">Community notes</h2>
          </div>
          <p className="mt-4 max-w-lg text-sm leading-6 text-[#9ba9c0] sm:mt-0">
            Updates currently listed by the SQS community. For time-sensitive information, confirm details in the official channels.
          </p>
        </div>

        {visibleAnnouncements.length > 0 ? (
          <div className="divide-y divide-[#f2f5ff]/10 border-y border-[#f2f5ff]/10">
            {visibleAnnouncements.map((item, index) => (
              <article key={item.id} className="grid gap-4 py-6 sm:grid-cols-[100px_1fr_220px] sm:items-start sm:gap-8">
                <p className="sqs-eyebrow pt-1 text-[0.62rem]">Note / 0{index + 1}</p>
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-[#f2f5ff] sm:text-xl">{item.title}</h3>
                    <span className="border border-sky-300/20 px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-wider text-sky-200">{item.type}</span>
                  </div>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9ba9c0]">{item.description}</p>
                </div>
                <p className="text-xs text-[#899185] sm:pt-1 sm:text-right">{item.date}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="border-y border-[#f2f5ff]/10 py-10 text-sm text-[#9ba9c0]">No current announcements are listed. Check the official SQS channels for updates.</p>
        )}
      </div>
    </section>
  );
}

export default AnnouncementSection;
