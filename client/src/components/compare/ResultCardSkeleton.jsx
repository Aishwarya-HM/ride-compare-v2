export default function ResultCardSkeleton() {
  return (
    <div className="card p-5">
      <div className="flex justify-between mb-4">
        <div className="skeleton h-5 w-24 rounded"/>
        <div className="skeleton h-5 w-16 rounded-full"/>
      </div>
      <div className="skeleton h-8 w-36 rounded mb-2"/>
      <div className="skeleton h-4 w-20 rounded mb-4"/>
      <div className="skeleton h-10 w-full rounded-lg"/>
    </div>
  );
}
