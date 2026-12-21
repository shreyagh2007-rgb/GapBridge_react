import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';

const seedFacilities = [
  {name:"Kengeri drinking water point",type:"Drinking water",area:"Kengeri",lat:12.9081,lng:77.4874},
  {name:"Kengeri public toilet",type:"Public toilet",area:"Kengeri",lat:12.9112,lng:77.4840},
  {name:"Kengeri Government Hospital",type:"Healthcare",area:"Kengeri",lat:12.9140,lng:77.4900},
  {name:"Rajarajeshwari library",type:"Public library",area:"RR Nagar",lat:12.9275,lng:77.5190},
  {name:"RR Nagar water point",type:"Drinking water",area:"RR Nagar",lat:12.9250,lng:77.5150},
  {name:"Nayandahalli health centre",type:"Healthcare",area:"Nayandahalli",lat:12.9415,lng:77.5260},
  {name:"Nayandahalli public toilet",type:"Public toilet",area:"Nayandahalli",lat:12.9400,lng:77.5220},
  {name:"Ullal community library",type:"Public library",area:"Ullal",lat:12.9490,lng:77.4800}
];
const seedReports = [
  {id:1001,type:"Public library",area:"Ullal",issue:"Facility missing",people:850,description:"Residents and students have limited access to a nearby public library.",status:"Open",date:"2026-11-29"},
  {id:1002,type:"Drinking water",area:"Nayandahalli",issue:"Insufficient capacity",people:620,description:"Existing public water point may not meet local demand.",status:"In review",date:"2026-11-27"},
  {id:1003,type:"Accessibility",area:"Kengeri",issue:"Not accessible",people:210,description:"A public route needs accessibility improvements.",status:"Open",date:"2026-11-25"},
  {id:1004,type:"Public toilet",area:"RR Nagar",issue:"Needs maintenance",people:140,description:"Maintenance attention is requested for the public toilet.",status:"Resolved",date:"2026-11-21"}
];
const partners = [
  {name:"Local Municipal Authority",kind:"Government",role:"Infrastructure planning, approvals and public service coordination.",icon:"⌂"},
  {name:"Community Care Foundation",kind:"NGO",role:"Community outreach, needs assessment and local volunteer coordination.",icon:"♡"},
  {name:"CivicTech Solutions",kind:"Private / CSR",role:"Potential technology support, equipment and CSR contributions.",icon:"⌘"},
  {name:"Neighbourhood College Network",kind:"Education",role:"Student volunteers, field surveys and technical expertise.",icon:"▤"},
  {name:"Residents’ Welfare Groups",kind:"Community",role:"Local feedback, issue verification and progress monitoring.",icon:"♧"}
];
const colors = {"Drinking water":"#3e91d6","Public toilet":"#e5a33d","Healthcare":"#3b9c7b","Public library":"#8a70c6","Accessibility":"#c75b55"};
const sections = {overview:"overview",map:"overview",reports:"all-reports-section",priorities:"priority-section",partnerships:"partners-section",form:"report-form-section"};
const initialReports = () => {
  try { return JSON.parse(localStorage.getItem("gapbridge_reports") || "null") || seedReports; }
  catch { return seedReports; }
};

function MapView() {
  const mapElement = useRef(null);
  const mapRef = useRef(null);
  useEffect(() => {
    if (!mapElement.current || mapRef.current) return;
    const map = L.map(mapElement.current).setView([12.929,77.505],12);
    mapRef.current = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:'&copy; OpenStreetMap contributors', maxZoom:19
    }).addTo(map);
    seedFacilities.forEach(f => L.circleMarker([f.lat,f.lng], {
      radius:8,color:"#fff",weight:2,fillColor:colors[f.type] || "#777",fillOpacity:1
    }).addTo(map).bindPopup(`<b>${f.name}</b><br>${f.type} · ${f.area}`));
    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => { clearTimeout(timer); map.remove(); mapRef.current = null; };
  }, []);
  return <div id="map" ref={mapElement} />;
}

function App() {
  const [page, setPage] = useState("overview");
  const [reports, setReports] = useState(initialReports);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({type:"",area:"",issue:"",people:"100",description:""});
  const toastTimer = useRef(null);

  useEffect(() => {
    localStorage.setItem("gapbridge_reports", JSON.stringify(reports));
  }, [reports]);

  const priorities = useMemo(() => {
    const grouped = {};
    reports.filter(r => r.status !== "Resolved").forEach(r => {
      if (!grouped[r.area]) grouped[r.area] = {area:r.area,people:0,count:0,types:[]};
      grouped[r.area].people += Number(r.people) || 0;
      grouped[r.area].count++;
      grouped[r.area].types.push(r.type);
    });
    return Object.values(grouped).map(x => ({
      ...x, score:Math.min(99,Math.round(Math.min(x.people/12,55)+x.count*12))
    })).sort((a,b) => b.score-a.score);
  }, [reports]);

  const notify = message => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  };
  const showPage = next => {
    setPage(next);
    if (next === "form") setForm({type:"",area:"",issue:"",people:"100",description:""});
    window.scrollTo({top:0,behavior:"smooth"});
    if (next === "map") setTimeout(() => window.dispatchEvent(new Event("resize")), 100);
  };
  const updateField = e => setForm(old => ({...old,[e.target.name]:e.target.value}));
  const submitReport = e => {
    e.preventDefault();
    const report = {
      id:Date.now(), type:form.type, area:form.area.trim(), issue:form.issue,
      people:Number(form.people), description:form.description.trim(),
      status:"Open", date:new Date().toISOString().slice(0,10)
    };
    setReports(old => [report,...old]);
    showPage("reports");
    notify("Community report submitted successfully.");
  };
  const updateStatus = (id,status) => {
    setReports(old => old.map(r => r.id === id ? {...r,status} : r));
    notify("Report status updated.");
  };

  const nav = [
    ["overview","▦","Overview"],["map","⌖","Facility map"],["reports","＋","Community reports"],
    ["priorities","↗","Priority areas"],["partnerships","♧","Partnerships"]
  ];
  const openReports = reports.filter(r => r.status !== "Resolved");
  const sortedReports = [...reports].sort((a,b) => b.id-a.id);

  return <>
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">◎</div><div><strong>Gap<span>Bridge</span></strong><small>COMMUNITY INFRASTRUCTURE</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{nav.map(([key,icon,label]) => <a key={key} className={`nav-link ${(page===key || (page==="form"&&key==="reports"))?"active":""}`} href={`#${key}`} onClick={e=>{e.preventDefault();showPage(key);}}><span>{icon}</span>{label}</a>)}</nav>
      <div className="sidebar-bottom"><div className="sdg-badge"><b>17</b><span>PARTNERSHIPS<br/>FOR THE GOALS</span></div><p>Working together for communities that are not left behind.</p><small>PROJECT DEMO · 2026</small></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div><div className="eyebrow">COMMUNITY DEVELOPMENT PLATFORM</div><h1>Public Facility Gap Detector</h1></div>
        <div className="top-actions"><span className="demo-pill"><i/> Demonstration data</span><button className="primary-btn" onClick={()=>showPage("form")}>＋ Report a gap</button></div>
      </header>

      <section id="overview" className={`page-section ${page!=="overview"&&page!=="map"?"hidden":""}`}>
        <div className="welcome-row"><div><h2>Community overview</h2><p>Understand where essential public services are missing — and bring partners together to act.</p></div><span className="location-chip">⌖ Bengaluru pilot area</span></div>
        <div className="stats-grid">
          <article className="stat-card"><div className="stat-top"><span>Facilities mapped</span><span className="stat-icon blue">⌖</span></div><strong>{seedFacilities.length}</strong><small>Across selected categories</small></article>
          <article className="stat-card"><div className="stat-top"><span>Open community reports</span><span className="stat-icon orange">!</span></div><strong>{openReports.length}</strong><small>Awaiting review or action</small></article>
          <article className="stat-card"><div className="stat-top"><span>Priority gaps</span><span className="stat-icon red">↗</span></div><strong>{priorities.length}</strong><small>Areas needing attention</small></article>
          <article className="stat-card"><div className="stat-top"><span>Active partners</span><span className="stat-icon green">♧</span></div><strong>{partners.length}</strong><small>Organisations in the network</small></article>
        </div>
        <div className="content-grid">
          <article className="panel map-panel" id="map-section">
            <div className="panel-heading"><div><h3>Facility distribution</h3><p>Explore mapped public facilities in the pilot area.</p></div><button className="text-btn" onClick={()=>showPage("map")}>View map ↗</button></div>
            <div className="map-legend"><span><i className="dot water"/> Drinking water</span><span><i className="dot toilet"/> Public toilet</span><span><i className="dot health"/> Healthcare</span><span><i className="dot library"/> Library</span></div>
            <MapView/>
            <div className="map-foot"><span>Map uses OpenStreetMap data tiles.</span><span className="muted">Illustrative sample locations</span></div>
          </article>
          <article className="panel priority-panel" id="priorities">
            <div className="panel-heading"><div><h3>Areas to look at first</h3><p>Sample priority ranking based on service gaps.</p></div><span className="tag">TOP 3</span></div>
            <div className="priority-list">{priorities.length ? priorities.slice(0,3).map((x,i)=><div className="priority-item" key={x.area}><div className="rank">0{i+1}</div><div><strong>{x.area}</strong><small>{x.count} open report(s) · {x.people.toLocaleString()} people estimated</small><div className="bar"><i style={{width:`${x.score}%`}}/></div></div><div className="score">{x.score}/99</div></div>) : <p className="muted">No open priority reports at the moment.</p>}</div>
            <button className="outline-btn full" onClick={()=>showPage("priorities")}>Explore priority analysis</button>
          </article>
        </div>
        <div className="content-grid lower-grid">
          <article className="panel" id="reports"><div className="panel-heading"><div><h3>Recent community reports</h3><p>Issues submitted by local residents.</p></div><button className="text-btn" onClick={()=>showPage("reports")}>View all →</button></div>
            <div className="table-wrap"><table><thead><tr><th>REPORT</th><th>LOCATION</th><th>STATUS</th></tr></thead><tbody>{sortedReports.slice(0,4).map(r=><tr key={r.id}><td><strong>{r.type}</strong><br/><small>{r.date}</small></td><td>{r.area}</td><td><span className={`status ${r.status.replace(/\s/g,'.')}`}>{r.status}</span></td></tr>)}</tbody></table></div>
          </article>
          <article className="panel" id="partnerships"><div className="panel-heading"><div><h3>Partnership network</h3><p>Organisations that can help close the gaps.</p></div><button className="text-btn" onClick={()=>showPage("partnerships")}>View network →</button></div>
            <div className="partner-list">{partners.slice(0,3).map(p=><div className="partner-row" key={p.name}><div className="partner-logo">{p.icon}</div><div><strong>{p.name}</strong><small>{p.kind}</small></div><span className="kind">Potential partner</span></div>)}</div>
          </article>
        </div>
      </section>

      <section className={`page-section ${page!=="form"?"hidden":""}`}>
        <div className="welcome-row"><div><h2>Submit a community report</h2><p>Share a missing, insufficient or inaccessible public facility.</p></div></div>
        <div className="panel form-panel"><form onSubmit={submitReport}><div className="form-grid">
          <label>Facility category<select name="type" value={form.type} onChange={updateField} required><option value="">Choose a category</option><option>Drinking water</option><option>Public toilet</option><option>Public library</option><option>Healthcare</option><option>Accessibility</option></select></label>
          <label>Area / locality<input name="area" value={form.area} onChange={updateField} required placeholder="e.g. Kengeri"/></label>
          <label>Issue type<select name="issue" value={form.issue} onChange={updateField} required><option value="">Choose issue</option><option>Facility missing</option><option>Insufficient capacity</option><option>Not accessible</option><option>Needs maintenance</option></select></label>
          <label>People affected (estimate)<input name="people" type="number" min="1" value={form.people} onChange={updateField} required/></label>
          <label className="wide">Description<textarea name="description" rows="4" value={form.description} onChange={updateField} required placeholder="Describe the issue and how it affects the community..."/></label>
        </div><div className="form-note">For this academic prototype, reports are saved in this browser only. Please do not enter private or sensitive personal information.</div><div className="form-actions"><button type="button" className="outline-btn" onClick={()=>showPage("overview")}>Cancel</button><button type="submit" className="primary-btn">Submit report</button></div></form></div>
      </section>

      <section className={`page-section ${page!=="reports"?"hidden":""}`}>
        <div className="welcome-row"><div><h2>Community reports</h2><p>Review and update submitted facility issues.</p></div><button className="primary-btn" onClick={()=>showPage("form")}>＋ New report</button></div>
        <div className="panel"><div className="table-wrap"><table><thead><tr><th>REPORT</th><th>AREA</th><th>CATEGORY</th><th>PEOPLE AFFECTED</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{sortedReports.map(r=><tr key={r.id}><td><strong>#{r.id}</strong></td><td>{r.area}</td><td>{r.type}</td><td>{Number(r.people).toLocaleString()}</td><td><span className={`status ${r.status.replace(/\s/g,'.')}`}>{r.status}</span></td><td><select aria-label="Update report status" value={r.status} onChange={e=>updateStatus(r.id,e.target.value)}><option>Open</option><option>In review</option><option>Resolved</option></select></td></tr>)}</tbody></table></div></div>
      </section>

      <section className={`page-section ${page!=="priorities"?"hidden":""}`}>
        <div className="welcome-row"><div><h2>Priority area analysis</h2><p>A transparent sample score helps demonstrate which gaps may need attention first.</p></div></div>
        <div className="panel"><div className="info-banner"><b>How the demo score works:</b> The score combines the estimated number of people affected and the severity of the reported gap. It is a simple demonstration rule, not an official government assessment.</div>
          <div className="full-priority-list">{priorities.length ? priorities.map((x,i)=><div className="full-priority" key={x.area}><div className="rank">{i+1}</div><div><h4>{x.area}</h4><p>{x.count} open report(s) · {x.people.toLocaleString()} people estimated · {[...new Set(x.types)].join(", ")}</p><div className="bar"><i style={{width:`${x.score}%`}}/></div></div><b>{x.score}</b></div>) : <p className="muted">No open reports to rank yet.</p>}</div>
        </div>
      </section>

      <section className={`page-section ${page!=="partnerships"?"hidden":""}`}>
        <div className="welcome-row"><div><h2>Partnership network</h2><p>Illustrative stakeholders who could coordinate resources and expertise.</p></div></div>
        <div className="partner-cards">{partners.map(p=><article className="partner-card" key={p.name}><div className="partner-logo">{p.icon}</div><h3>{p.name}</h3><p>{p.role}</p><span>{p.kind}</span></article>)}</div>
        <div className="panel partnership-note"><h3>Why partnerships matter</h3><p>Identifying a gap does not build a facility by itself. Local authorities, NGOs, companies, educational institutions and residents need to coordinate responsibilities, funding, volunteers and follow-up. This collaboration is the project's connection to <b>SDG 17 — Partnerships for the Goals</b>.</p></div>
      </section>
      <footer>GapBridge · Public Facility Gap Detector <span>Academic prototype · Sample data only</span></footer>
    </main>
    <div className={`toast ${toast?"show":""}`}>{toast}</div>
  </>;
}
export default App;
