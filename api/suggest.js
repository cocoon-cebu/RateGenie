module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
    const { facilityName, unitSize, currentPrice = 0, occupancy = 0, zip = '10001', competitors = [] } = req.body || {};

    // Compute market average from competitors if present
    const compPrices = (competitors || []).map(c=>Number(c.price)).filter(n=>!Number.isNaN(n));
    const marketAvg = compPrices.length ? compPrices.reduce((a,b)=>a+b,0)/compPrices.length : currentPrice || 0;

    // Occupancy factor
    const occ = Math.max(0, Math.min(100, Number(occupancy)));
    // occupancy weight: linear scale: below 60% -> -10%, 60-85 neutral, >85 -> + up to 12%
    let occFactor = 0;
    if (occ < 60) occFactor = -0.10;
    else if (occ <= 85) occFactor = (occ - 75) / 100; // mild
    else occFactor = 0.05 + (occ - 85) / 100; // up to +0.12

    // Season factor (month-based)
    const month = new Date().getUTCMonth() + 1;
    let seasonFactor = 0;
    if ([5,6,7,8].includes(month)) seasonFactor = 0.06; // summer moving season
    if ([11,12,1].includes(month)) seasonFactor -= 0.03; // slow months

    // Trend factor: simple simulated trend using zip hash and current day
    const zipSum = zip.toString().split('').reduce((a,c)=>a+parseInt(c||0),0);
    const trend = ((zipSum % 7) - 3) / 100; // between -0.03 and +0.03

    // Combine factors with weights
    const weights = { occ: 0.6, season: 0.25, trend: 0.15 };
    const combinedFactor = occFactor * weights.occ + seasonFactor * weights.season + trend * weights.trend;

    const base = marketAvg || Number(currentPrice) || 0;
    let recommended = Math.round((base * (1 + combinedFactor)) * 100) / 100;
    // safety caps: don't go below 50% or above 200% of base
    const floor = Math.round(base * 0.5 * 100) / 100;
    const ceil = Math.round(base * 2 * 100) / 100;
    recommended = Math.max(floor, Math.min(ceil, recommended));

    const rationale = `Base $${base.toFixed(2)} • occupancy ${occ}% (factor ${ (occFactor*100).toFixed(1)}%) • season ${(seasonFactor*100).toFixed(1)}% • trend ${(trend*100).toFixed(2)}%`;

    return res.json({ recommendedPrice: recommended, rationale, confidence: 0.7, marketAvg, combinedFactor });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};
