import {writeFileSync} from 'node:fs'
const q = '{user(login:"suri9515"){repositories(privacy:PUBLIC,ownerAffiliations:OWNER){totalCount} followers{totalCount} contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}'
const res = await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({query:q})})
const {data,errors}=await res.json()
if(errors||!data)throw Error(JSON.stringify(errors))
const {repositories,followers,contributionsCollection:{contributionCalendar:c}}=data.user
let blocks='',points=[]
const polygon=(p,color)=>'<polygon points="'+p+'" fill="'+color+'"/>'
for(const [i,week] of c.weeks.entries()){
 for(const [j,day] of week.contributionDays.entries()){
  const x=122+i*17-j*14,y=132+i*1.7+j*9,n=day.contributionCount,h=Math.min(107,Math.round(20*Math.log2(1+n)))
  const pt=(a,b)=> (x+a)+','+(y+b)
  blocks+='<g><title>'+day.date+' · '+n+'</title>'
  if(n){
   blocks+=polygon([pt(-14,8),pt(1,10),pt(1,10-h),pt(-14,8-h)].join(' '),'#5344b9')
   blocks+=polygon([pt(1,10),pt(15,2),pt(15,2-h),pt(1,10-h)].join(' '),'#168398')
  }
  blocks+=polygon([pt(0,-h),pt(15,2-h),pt(1,10-h),pt(-14,8-h)].join(' '),n?'#66fff4':'#233050')+'</g>'
  points.push([x,y-h+5,i])
 }
}
let route=points.sort((a,b)=>a[2]-b[2] || (a[2]%2?-1:1)*(a[1]-b[1])).map(p=>p.slice(0,2).join(',')).join(' ')
const footer=c.totalContributions+' contributions in the past year    /    '+repositories.totalCount+' public repositories'
writeFileSync('activity.svg','<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="370" viewBox="0 0 1080 370"><rect width="1080" height="370" rx="18" fill="#080d20"/><g font-family="monospace" font-size="18" fill="#c6d7ff"><text x="36" y="45" letter-spacing="3">GITHUB ACTIVITY</text><text x="36" y="337">'+footer+'</text></g>'+blocks+'<style>@media(prefers-reduced-motion:no-preference){path{animation:slither 38s linear infinite}}@keyframes slither{to{stroke-dashoffset:-1000}}</style><path d="M'+route+'" pathLength="1000" stroke="#f5c673" stroke-width="5" stroke-linecap="round" stroke-dasharray="15 985" fill="none"/></svg>')
