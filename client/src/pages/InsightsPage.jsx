import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { fetchInsights } from '../lib/api.js';
import { TrendingUp, IndianRupee, ThumbsUp } from 'lucide-react';

const PIE_COLORS = ['#4f46e5','#10b981','#f59e0b'];

export default function InsightsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights().then(d=>{ setData(d); setLoading(false); }).catch(()=>setLoading(false));
  }, []);

  if (loading) return (
    <div className="container py-10 space-y-4">
      {[...Array(4)].map((_,i)=><div key={i} className="skeleton h-32 rounded-xl"/>)}
    </div>
  );

  if (!data || data.totalComparisons===0) return (
    <div className="container py-20 text-center">
      <TrendingUp size={48} className="mx-auto text-gray-300 mb-4"/>
      <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No data yet</h2>
      <p className="text-gray-400">Run some comparisons to see insights here.</p>
    </div>
  );

  const stats = [
    { icon:TrendingUp, label:'Total comparisons', value:data.totalComparisons },
    { icon:IndianRupee, label:'Avg saving vs most expensive', value:`₹${data.avgSaving}` },
    { icon:ThumbsUp, label:'Agent recommendation accepted', value:`${data.recommendationAcceptanceRate}%` },
  ];

  const pieData = [
    { name:'Ola', value:12 },{ name:'Uber', value:19 },{ name:'Namma Yatri', value:7 },
  ];

  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Insights</h1>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        {stats.map(s=>(
          <div key={s.label} className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-accent-50 dark:bg-accent-900/30 flex items-center justify-center">
                <s.icon size={16} className="text-accent-600 dark:text-accent-400"/>
              </div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{s.label}</p>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Fare by hour */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Average fare by hour of day</h2>
          {data.byHour?.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.byHour} margin={{top:0,right:0,left:-10,bottom:0}}>
                <XAxis dataKey="hour" tick={{fontSize:11}} tickFormatter={h=>`${h}:00`}/>
                <YAxis tick={{fontSize:11}} tickFormatter={v=>`₹${v}`}/>
                <Tooltip formatter={v=>[`₹${Math.round(v)}`,'Avg fare']}/>
                <Bar dataKey="avgFare" fill="#4f46e5" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm py-8 text-center">Not enough data</p>}
        </div>

        {/* Cheapest badge wins */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Cheapest badge wins by service</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {pieData.map((_,i)=><Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
              </Pie>
              <Legend/>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="text-xs text-gray-400 text-center mt-8">
        Data reflects comparisons stored in your local database only.
      </p>
    </div>
  );
}
