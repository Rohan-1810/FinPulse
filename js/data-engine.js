class DataEngine {
    constructor(size = 10000) {
        this.size = size;
        this.data = [];
        this.filteredData = [];
        this.onUpdate = null;
        this.generateData();
        this.startSimulation();
    }

    generateData() {
        const prefixes = ['BTC', 'ETH', 'SOL', 'ADA', 'XRP', 'DOT', 'DOGE', 'AVAX', 'LINK', 'LTC'];
        for (let i = 0; i < this.size; i++) {
            const basePrice = Math.random() * 1000 + 10;
            const marketCapCategory = this.getRandomMarketCap();
            
            // Generate some past price history for sparklines (e.g. 20 points)
            const history = [];
            let currentPrice = basePrice;
            for(let j=0; j<20; j++) {
                currentPrice = currentPrice * (1 + (Math.random() - 0.5) * 0.02);
                history.push(currentPrice);
            }
            
            this.data.push({
                id: i,
                symbol: `${prefixes[i % prefixes.length]}${i}`,
                name: `Asset ${i}`,
                price: history[history.length - 1],
                change24h: (Math.random() - 0.5) * 10, // -5% to +5%
                marketCap: marketCapCategory.value,
                marketCapClass: marketCapCategory.class,
                history: history,
                lastDirection: null
            });
        }
        this.filteredData = [...this.data];
    }

    getRandomMarketCap() {
        const rand = Math.random();
        if (rand < 0.1) return { value: Math.random() * 900 + 100, class: 'mega' }; // >100B
        if (rand < 0.4) return { value: Math.random() * 90 + 10, class: 'large' }; // 10-100B
        if (rand < 0.7) return { value: Math.random() * 8 + 2, class: 'mid' }; // 2-10B
        return { value: Math.random() * 1.9 + 0.1, class: 'small' }; // <2B
    }

    startSimulation() {
        // Update 5% of the items every 50ms to simulate high frequency
        setInterval(() => {
            let changedIndices = new Set();
            const updatesCount = Math.floor(this.filteredData.length * 0.05);
            
            for (let i = 0; i < updatesCount; i++) {
                const index = Math.floor(Math.random() * this.filteredData.length);
                if (changedIndices.has(index)) continue;
                changedIndices.add(index);
                
                const item = this.filteredData[index];
                const changePercent = (Math.random() - 0.5) * 0.02; // -1% to +1%
                const newPrice = item.price * (1 + changePercent);
                
                item.history.shift();
                item.history.push(newPrice);
                item.change24h += changePercent * 100; // rough approximation
                
                // Track direction for UI flashes
                item.lastDirection = newPrice >= item.price ? 'up' : 'down';
                item.price = newPrice;
            }
            
            if (this.onUpdate) {
                // Pass indices that changed relative to the filtered array
                this.onUpdate(changedIndices);
            }
        }, 50);
    }

    filter(searchTerm, marketCapFilter) {
        const lowerSearch = searchTerm.toLowerCase();
        
        this.filteredData = this.data.filter(item => {
            const matchesSearch = item.symbol.toLowerCase().includes(lowerSearch) || item.name.toLowerCase().includes(lowerSearch);
            const matchesCap = marketCapFilter === 'all' || item.marketCapClass === marketCapFilter;
            return matchesSearch && matchesCap;
        });
        
        return this.filteredData;
    }
}
