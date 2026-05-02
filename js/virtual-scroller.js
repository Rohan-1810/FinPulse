class VirtualScroller {
    constructor(container, spacer, viewport, itemHeight, renderItem) {
        this.container = container;
        this.spacer = spacer;
        this.viewport = viewport;
        this.itemHeight = itemHeight;
        this.renderItem = renderItem;
        
        this.data = [];
        this.visibleNodes = new Map(); // Map of data index -> DOM node
        this.nodePool = []; // Array of recycled DOM nodes
        
        this.scrollTop = 0;
        this.containerHeight = 0;
        this.buffer = 5; // Render extra items outside viewport
        
        this.onScroll = this.onScroll.bind(this);
        this.container.addEventListener('scroll', this.onScroll, { passive: true });
        
        this.onResize = this.onResize.bind(this);
        window.addEventListener('resize', this.onResize, { passive: true });
        
        // Initial measurement
        setTimeout(() => this.onResize(), 0);
    }
    
    updateData(newData) {
        this.data = newData;
        this.spacer.style.height = `${this.data.length * this.itemHeight}px`;
        this.render();
    }
    
    onResize() {
        this.containerHeight = this.container.clientHeight;
        this.render();
    }
    
    onScroll() {
        this.scrollTop = this.container.scrollTop;
        this.render();
    }
    
    render() {
        if (!this.containerHeight || this.data.length === 0) return;
        
        const startIndex = Math.max(0, Math.floor(this.scrollTop / this.itemHeight) - this.buffer);
        const endIndex = Math.min(
            this.data.length - 1,
            Math.ceil((this.scrollTop + this.containerHeight) / this.itemHeight) + this.buffer
        );
        
        const indicesToRender = new Set();
        for (let i = startIndex; i <= endIndex; i++) {
            indicesToRender.add(i);
        }
        
        // 1. Recycle nodes that are out of bounds
        for (const [index, node] of this.visibleNodes.entries()) {
            if (!indicesToRender.has(index)) {
                this.nodePool.push(node);
                this.visibleNodes.delete(index);
                node.style.display = 'none';
            }
        }
        
        // 2. Assign and render nodes for current bounds
        for (const index of indicesToRender) {
            let node = this.visibleNodes.get(index);
            
            if (!node) {
                // Get from pool or create
                if (this.nodePool.length > 0) {
                    node = this.nodePool.pop();
                    node.style.display = '';
                } else {
                    node = document.createElement('div');
                    node.className = 'data-row';
                    // Data attribute to identify for event delegation
                    this.viewport.appendChild(node);
                }
                
                this.visibleNodes.set(index, node);
            }
            
            node.dataset.index = index;
            node.dataset.id = this.data[index].id;
            
            // Absolutely position node
            node.style.transform = `translateY(${index * this.itemHeight}px)`;
            
            // Apply content via callback
            this.renderItem(node, this.data[index], index);
        }
    }
    
    // Updates specific nodes that are currently visible
    updateSpecificNodes(changedIndices) {
        for (const index of changedIndices) {
            if (this.visibleNodes.has(index)) {
                const node = this.visibleNodes.get(index);
                this.renderItem(node, this.data[index], index);
            }
        }
    }
}
