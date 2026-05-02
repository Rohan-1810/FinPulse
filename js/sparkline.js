class Sparkline {
    static draw(canvas, dataPoints, isPositive) {
        if (!canvas || !dataPoints || dataPoints.length === 0) return;
        
        const ctx = canvas.getContext('2d', { alpha: true });
        // Handle High-DPI displays for crisp rendering
        const dpr = window.devicePixelRatio || 1;
        
        // Only resize canvas if needed to avoid unnecessary repaints
        const rect = canvas.getBoundingClientRect();
        const displayWidth = rect.width;
        const displayHeight = rect.height || 40; // fallback

        if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
            canvas.width = displayWidth * dpr;
            canvas.height = displayHeight * dpr;
            ctx.scale(dpr, dpr);
        } else {
            // Reset scale if it was already set but we just cleared
            // Actually, we don't need to scale again if width/height didn't change
            // but we must clear it relative to the true width/height
            ctx.clearRect(0, 0, displayWidth, displayHeight);
        }
        
        const width = displayWidth;
        const height = displayHeight;
        
        const min = Math.min(...dataPoints);
        const max = Math.max(...dataPoints);
        const range = max - min === 0 ? 1 : max - min;
        
        const stepX = width / (dataPoints.length - 1);
        
        ctx.beginPath();
        
        for (let i = 0; i < dataPoints.length; i++) {
            const x = i * stepX;
            // Pad 10% top and bottom
            const normalizedY = (dataPoints[i] - min) / range;
            const y = height * 0.9 - (normalizedY * height * 0.8);
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.strokeStyle = isPositive ? '#10b981' : '#ef4444'; // Neon green or red
        ctx.lineWidth = 1.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
    }
}
