const PLACES = {
  'mg road, bengaluru':                           {lat:12.9757,lng:77.6097},
  'koramangala, bengaluru':                       {lat:12.9352,lng:77.6245},
  'indiranagar, bengaluru':                       {lat:12.9784,lng:77.6408},
  'whitefield, bengaluru':                        {lat:12.9698,lng:77.7500},
  'electronic city, bengaluru':                   {lat:12.8399,lng:77.6770},
  'jayanagar, bengaluru':                         {lat:12.9250,lng:77.5938},
  'hsr layout, bengaluru':                        {lat:12.9116,lng:77.6474},
  'marathahalli, bengaluru':                      {lat:12.9591,lng:77.7001},
  'yeshwanthpur, bengaluru':                      {lat:13.0280,lng:77.5540},
  'hebbal, bengaluru':                            {lat:13.0353,lng:77.5970},
  'bannerghatta road, bengaluru':                 {lat:12.8780,lng:77.6017},
  'bellandur, bengaluru':                         {lat:12.9262,lng:77.6762},
  'kempegowda international airport, bengaluru':  {lat:13.1986,lng:77.7066},
  'bengaluru airport':                            {lat:13.1986,lng:77.7066},
  'majestic bus stand, bengaluru':                {lat:12.9767,lng:77.5713},
  'lalbagh, bengaluru':                           {lat:12.9507,lng:77.5848},
  'cubbon park, bengaluru':                       {lat:12.9763,lng:77.5929},
  'ub city, bengaluru':                           {lat:12.9711,lng:77.5966},
  'jp nagar, bengaluru':                          {lat:12.9079,lng:77.5935},
  'rajajinagar, bengaluru':                       {lat:12.9893,lng:77.5533},
};

export const MockPlaceSearchProvider = {
  search(query) {
    const q = query.toLowerCase().trim();
    return Object.entries(PLACES)
      .filter(([k])=>k.includes(q))
      .slice(0,5)
      .map(([label,coords])=>({ label: label.split(',')[0].trim().replace(/\b\w/g,c=>c.toUpperCase())+', Bengaluru', coords }));
  },
  resolve(query) {
    const k = query.toLowerCase().trim();
    return PLACES[k] || PLACES[Object.keys(PLACES).find(p=>p.includes(k))] || {lat:12.9716,lng:77.5946};
  }
};
