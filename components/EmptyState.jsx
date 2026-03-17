function SkeletonRows({ rows = 5 }) {
  return (
    <div className="animate-pulse p-6 space-y-3">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="h-6 bg-gradient-to-br from-[#f6f6f6] to-[#eeeeee] rounded-md" />
      ))}
    </div>
  );
}


function EmptyState({ text }) {
  return (
    <div className="flex flex-col items-center justify-center py-14">
      <img src="/imgfallback.jpeg" className="w-40 opacity-60" />
      <p className="mt-3 text-gray-500 text-sm">{text}</p>
    </div>
  );
}

export { SkeletonRows, EmptyState };