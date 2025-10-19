module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
    const { zip = '10001', radius = 10, unitSize = '10x10' } = req.body || {};
    // Simulate competitor discovery and price scraping using deterministic pseudo-random based on zip
    const seed = (zip.toString().split('').reduce((a,c)=>a+parseInt(c||0),0) + unitSize.length) % 10;
    const base = 70 + seed * 5; // base price in area
    const competitors = [];
    const names = ['StorageOne','UnitPlus','SafeKeep','Pack-n-Store','LocalStorage'];
    for(let i=0;i<6;i++){
      const volatility = ((i - 2.5) * 4) + (seed - 5);
      const price = Math.max(30, Math.round((base + volatility) * 1)/1);
      competitors.push({
        name: names[i%names.length] + ' ' + (i+1),
        address: `Near ${zip}`,
        distance: (i+1) * 0.8,
        price
      });
    }
    return res.json({ competitors });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};
