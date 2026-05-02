document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('virtualScroller');
    const spacer = document.getElementById('virtualSpacer');
    const viewport = document.getElementById('virtualViewport');
    
    const searchInput = document.getElementById('searchInput');
    const capFilter = document.getElementById('marketCapFilter');
    const rowCountEl = document.getElementById('rowCount');
    
    // Get the custom property for row height. Fallback to 60.
    const style = getComputedStyle(document.body);
    const rowHeight = parseInt(style.getPropertyValue('--row-height')) || 60;

    // Initialize Engine with 10,000 items
    const engine = new DataEngine(10000);
    
    // Formatters
    const formatPrice = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val);
    const formatCap = (val) => `$${val.toFixed(2)}B`;
    const formatChange = (val) => `${val > 0 ? '+' : ''}${val.toFixed(2)}%`;

    // Render callback for a row
    const renderRow = (node, item, index) => {
        const isPositive = item.change24h >= 0;
        const flashClass = item.lastDirection === 'up' ? 'flash-up' : item.lastDirection === 'down' ? 'flash-down' : '';
        const changeClass = isPositive ? 'positive' : 'negative';

        // Set innerHTML (fast enough for our small node pool of ~20 items)
        node.innerHTML = `
            <div class="col col-symbol">
                ${item.symbol}
                <span class="sub-name">${item.name}</span>
            </div>
            <div class="col col-price ${flashClass}">${formatPrice(item.price)}</div>
            <div class="col col-change ${changeClass}">${formatChange(item.change24h)}</div>
            <div class="col col-marketcap">${formatCap(item.marketCap)}</div>
            <div class="col col-sparkline">
                <canvas></canvas>
            </div>
        `;

        // Clear flash directions so it doesn't flash continuously on scrolling
        item.lastDirection = null; 

        // Draw sparkline
        const canvas = node.querySelector('canvas');
        Sparkline.draw(canvas, item.history, isPositive);
    };

    // Initialize Scroller
    const scroller = new VirtualScroller(container, spacer, viewport, rowHeight, renderRow);
    
    // Initial Data Payload
    scroller.updateData(engine.filteredData);
    rowCountEl.textContent = engine.filteredData.length;

    // Throttle Update System
    let pendingUpdates = new Set();

    engine.onUpdate = (changedIndices) => {
        // Accumulate index changes
        changedIndices.forEach(idx => pendingUpdates.add(idx));
    };

    // 100ms UI Render Loop to prevent Layout Thrashing
    setInterval(() => {
        if (pendingUpdates.size === 0) return;
        
        // Pass to scroller to update only the visible nodes that changed
        scroller.updateSpecificNodes(pendingUpdates);
        pendingUpdates.clear();
    }, 100);

    // Event Delegation for Memory Efficiency
    viewport.addEventListener('click', (e) => {
        const row = e.target.closest('.data-row');
        if (!row) return;
        
        // Provide visual feedback
        const index = row.dataset.index;
        const item = engine.filteredData[index];
        alert(`Selected: ${item.symbol}\nPrice: ${formatPrice(item.price)}\nMarket Cap: ${formatCap(item.marketCap)}`);
    });

    // Filtering System
    const applyFilters = () => {
        const searchTerm = searchInput.value;
        const cap = capFilter.value;
        const result = engine.filter(searchTerm, cap);
        
        scroller.updateData(result);
        rowCountEl.textContent = result.length;
        container.scrollTop = 0; // Reset scroll position
    };

    searchInput.addEventListener('input', () => {
        // Debounce search slightly for better typing performance
        clearTimeout(window.searchTimeout);
        window.searchTimeout = setTimeout(applyFilters, 150);
    });
    
    capFilter.addEventListener('change', applyFilters);
});
