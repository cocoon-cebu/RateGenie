import React, {useState} from 'react';

function formatMoney(n){ return '$' + n.toFixed(2); }

export default function App(){
  const [facility, setFacility] = useState('My Storage Co');
  const [unitSize, setUnitSize] = useState('10x10');
  const [currentPrice, setCurrentPrice] = useState(90);
  const [occupancy, setOccupancy] = useState(75);
  const [zip, setZip] = useState('10001');
  const [radius, setRadius] = useState(10);
  const [loading, setLoading] = useState(false);
  const [competitors, setCompetitors] = useState([]);
  const [suggestion, setSuggestion] = useState(null);
  const [error, setError] = useState(null);

  async function scan(){
    setError(null); setSuggestion(null); setCompetitors([]);
    setLoading(true);
    try{
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ zip, radius, unitSize })
      });
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || 'scan failed');
      setCompetitors(data.competitors || []);
    }catch(err){ setError(err.message); }
    finally{ setLoading(false); }
  }

  async function getSuggestion(){
    setError(null);
    setLoading(true);
    try{
      const payload = { facility, unitSize, currentPrice:Number(currentPrice), occupancy:Number(occupancy), zip, competitors };
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || 'suggest failed');
      setSuggestion(data);
    }catch(err){ setError(err.message); }
    finally{ setLoading(false); }
  }

  return (
    <div className='page'>
      <header className='header'>
        <div className='brand'><h1>RateGenie</h1><div className='tag'>Smart, local dynamic pricing for self-storage</div></div>
      </header>

      <main className='container'>
        <section className='card'>
          <h2>Facility</h2>
          <label>Facility name<input value={facility} onChange={e=>setFacility(e.target.value)} /></label>
          <label>ZIP / City<input value={zip} onChange={e=>setZip(e.target.value)} /></label>
          <label>Unit size<input value={unitSize} onChange={e=>setUnitSize(e.target.value)} /></label>
          <label>Current price ($)<input type='number' value={currentPrice} onChange={e=>setCurrentPrice(e.target.value)} /></label>
          <label>Occupancy (%)<input type='number' value={occupancy} onChange={e=>setOccupancy(e.target.value)} /></label>
          <label>Search radius (miles)<input type='number' value={radius} onChange={e=>setRadius(e.target.value)} /></label>
          <div className='actions'>
            <button onClick={scan} disabled={loading}>Scan market</button>
            <button onClick={getSuggestion} disabled={loading || competitors.length===0}>Get suggestion</button>
          </div>
        </section>

        <section className='card'>
          <h2>Competitors ({competitors.length})</h2>
          {loading && <div className='notice'>Working…</div>}
          {error && <div className='error'>{error}</div>}
          <div className='list'>
            {competitors.map((c,i)=>(
              <div key={i} className='item'>
                <div><strong>{c.name}</strong><div className='muted'>{c.address}</div></div>
                <div className='price'>{c.price?formatMoney(c.price):'—'}</div>
              </div>
            ))}
          </div>
        </section>

        <section className='card'>
          <h2>Suggestion</h2>
          {suggestion ? (
            <div>
              <div className='big'>Recommended: <strong>{formatMoney(suggestion.recommendedPrice)}</strong></div>
              <div className='muted'>Rationale: {suggestion.rationale}</div>
              <div className='muted'>Confidence: {Math.round((suggestion.confidence||0)*100)}%</div>
            </div>
          ) : <div className='muted'>No suggestion yet. Scan market first and then click Get suggestion.</div>}
        </section>
      </main>

      <footer className='footer'>RateGenie — built to help owners stay competitive</footer>
    </div>
  );
}
