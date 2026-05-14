export default function RewardsPage() {
  const rewards = [
    {
      brand: "Amazon",
      name: "₹500 gift card",
      points: 2500,
      affordable: false,
    },
    {
      brand: "Flipkart",
      name: "₹300 voucher",
      points: 1500,
      affordable: false,
    },
    {
      brand: "Zomato",
      name: "₹200 voucher",
      points: 1000,
      affordable: true,
    },
    {
      brand: "Swiggy",
      name: "₹200 voucher",
      points: 1000,
      affordable: true,
    },
    {
      brand: "Notion Pro",
      name: "1 month",
      points: 800,
      affordable: true,
    },
    {
      brand: "Starbucks",
      name: "₹100 voucher",
      points: 500,
      affordable: true,
    },
  ];

  // V1 — user starts at 0 points, earns via quest completion (Q6 wiring next)
  const balance = 0;

  return (
    <main className="mx-auto max-w-[1200px] px-10 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl font-bold uppercase tracking-tight text-zinc-900">
          Rewards
        </h1>
        <div className="rounded-2xl bg-[#F5F5F5] px-6 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[1px] text-zinc-500">
            Points balance
          </p>
          <p className="mt-1 text-3xl font-semibold text-zinc-900">{balance}</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            Earn points by completing quests
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {["All", "Affordable now", "Vouchers", "Brand cards"].map((c, i) => (
          <button
            key={c}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              i === 0
                ? "bg-zinc-900 text-white"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rewards.map((r) => (
          <div key={r.brand + r.name} className="rounded-2xl bg-[#F5F5F5] p-6">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white text-xs font-semibold text-zinc-500">
              {r.brand.split(" ")[0].slice(0, 4)}
            </div>
            <p className="text-[15px] font-semibold text-zinc-900">{r.brand}</p>
            <p className="mt-0.5 text-[13px] text-zinc-600">{r.name}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-500">
                {r.points.toLocaleString()} pts
              </span>
              {r.affordable && balance >= r.points ? (
                <button className="rounded-full bg-[#2D5BFF] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1E47D9]">
                  Redeem
                </button>
              ) : (
                <span className="rounded-full bg-zinc-200 px-3 py-1.5 text-[11px] font-medium text-zinc-500">
                  Need {(r.points - balance).toLocaleString()} more
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-10 text-center text-[12px] text-zinc-400">
        Rewards powered by Xoxoday partnership. Cash-equivalent vouchers.
      </p>
    </main>
  );
}
