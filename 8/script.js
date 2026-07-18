// W3.5 Activity 8: Local Storage and Caching Implementation
// STUDENT TEMPLATE - Complete the TODO items to achieve full functionality
// Learning Objectives: Implement intelligent caching with TTL and performance optimization

class CacheManager {
    constructor() {
        this.cacheTTL = 5 * 60 * 1000; // 5 minutes in milliseconds
        this.stats = {
            hits: 0,
            misses: 0
        };

        this.initializeEventListeners();
        this.updateCacheDisplay();
        this.updateStats();

        // TODO 2: Initialize automatic cache cleanup (Medium - 45 min) ⚠️
        // STUDENT: Uncomment and implement the automatic cleanup feature
        // Success Criteria:
        // - Call startAutoCleanup() method here
        // - Cleanup should run every 60 seconds (autoCleanupInterval)
        // - Remove expired entries automatically in the background
        // Hint: This method is defined below but needs to be initialized
        this.startAutoCleanup();
    }

    initializeEventListeners() {
        // Main controls
        document.getElementById('loadFreshData').addEventListener('click', () => this.loadAllDataFresh());
        document.getElementById('loadCachedData').addEventListener('click', () => this.loadAllDataCached());
        document.getElementById('clearCache').addEventListener('click', () => this.clearAllCache());
        document.getElementById('applyCacheSettings').addEventListener('click', () => this.applyCacheSettings());

        // Auto-refresh cache display every 10 seconds
        setInterval(() => {
            this.updateCacheDisplay();
            this.updateStats();
        }, 10000);
    }

    // Cache Core Methods

    async setCache(key, data, customTTL = null) {
        const ttl = customTTL || this.cacheTTL;
        const cacheData = {
            data: data,
            timestamp: Date.now(),
            expiry: Date.now() + ttl,
            ttl: ttl
        };

        try {
            localStorage.setItem(`cache_${key}`, JSON.stringify(cacheData));
            this.updateCacheDisplay();
            return true;
        } catch (error) {
            console.error('Cache storage failed:', error);
            this.handleStorageQuotaExceeded();
            return false;
        }
    }

    getCache(key) {
        try {
            const cached = localStorage.getItem(`cache_${key}`);
            if (!cached) {
                this.stats.misses++;
                return null;
            }

            const cacheData = JSON.parse(cached);

            // TODO 1: Implement Cache Expiration Logic (Easy - 20 min) ⚠️
            // STUDENT: Add expiration check logic here
            // Success Criteria:
            // - Check if Date.now() > cacheData.expiry
            // - If expired: call this.removeCache(key) and increment this.stats.misses
            // - If expired: return null
            // - If NOT expired: continue to return cache data below
            // Hint: Look at the Solution file for the complete implementation
            if (Date.now() > cacheData.expiry) {
                this.removeCache(key);
                this.stats.misses++;
                return null;
            }

            this.stats.hits++;
            return cacheData;
        } catch (error) {
            console.error('Cache retrieval failed:', error);
            this.stats.misses++;
            return null;
        }
    }

    removeCache(key) {
        localStorage.removeItem(`cache_${key}`);
        this.updateCacheDisplay();
    }

    clearAllCache() {
        const keys = Object.keys(localStorage).filter(key => key.startsWith('cache_'));
        keys.forEach(key => localStorage.removeItem(key));

        this.updateCacheDisplay();
        this.updateStats();
        this.showMessage('All cache cleared successfully', 'success');
    }

    // Data Loading Methods with Cache-First Strategy

    async loadUserData() {
        const cacheKey = 'users';
        const sectionId = 'userData';
        const indicatorId = 'userCacheIndicator';

        await this.loadDataWithCache(cacheKey, sectionId, indicatorId, this.fetchUserData.bind(this));
    }

    async loadProductData() {
        const cacheKey = 'products';
        const sectionId = 'productData';
        const indicatorId = 'productCacheIndicator';

        await this.loadDataWithCache(cacheKey, sectionId, indicatorId, this.fetchProductData.bind(this));
    }

    async loadAnalyticsData() {
        const cacheKey = 'analytics';
        const sectionId = 'analyticsData';
        const indicatorId = 'analyticsCacheIndicator';

        await this.loadDataWithCache(cacheKey, sectionId, indicatorId, this.fetchAnalyticsData.bind(this));
    }

    async loadDataWithCache(cacheKey, sectionId, indicatorId, fetchFunction) {
        const section = document.getElementById(sectionId);
        const indicator = document.getElementById(indicatorId);

        // Show loading state
        section.classList.add('loading');

        try {
            // Try cache first
            const cached = this.getCache(cacheKey);

            if (cached) {
                this.renderData(section, cached.data);
                this.updateCacheIndicator(indicator, 'cached', cached.timestamp);
                this.updatePerformanceMetrics('Cache', '< 1ms');
            } else {
                // Cache miss - fetch from API
                const startTime = Date.now();
                const data = await fetchFunction();
                const requestTime = Date.now() - startTime;

                // Cache the fresh data
                await this.setCache(cacheKey, data);

                this.renderData(section, data);
                this.updateCacheIndicator(indicator, 'fresh', Date.now());
                this.updatePerformanceMetrics('API', `${requestTime}ms`);
            }

        } catch (error) {
            console.error('Data loading failed:', error);
            this.renderError(section, error.message);
            this.updateCacheIndicator(indicator, 'error', Date.now());
        } finally {
            section.classList.remove('loading');
            this.updateStats();
        }
    }

    // Mock API Functions

    async fetchUserData() {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

        return {
            users: [
                { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', lastActive: '2024-01-15' },
                { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'User', lastActive: '2024-01-14' },
                { id: 3, name: 'Carol Davis', email: 'carol@example.com', role: 'Moderator', lastActive: '2024-01-15' },
                { id: 4, name: 'David Wilson', email: 'david@example.com', role: 'User', lastActive: '2024-01-13' }
            ],
            total: 4,
            timestamp: new Date().toISOString()
        };
    }

    async fetchProductData() {
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1500));

        return {
            products: [
                { id: 101, name: 'Wireless Headphones', price: 299.99, category: 'Electronics', stock: 45 },
                { id: 102, name: 'Smart Watch', price: 399.99, category: 'Electronics', stock: 23 },
                { id: 103, name: 'Coffee Maker', price: 149.99, category: 'Home', stock: 67 },
                { id: 104, name: 'Desk Lamp', price: 79.99, category: 'Home', stock: 34 }
            ],
            total: 4,
            timestamp: new Date().toISOString()
        };
    }

    async fetchAnalyticsData() {
        await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 1800));

        return {
            pageViews: Math.floor(Math.random() * 10000) + 5000,
            uniqueVisitors: Math.floor(Math.random() * 1000) + 500,
            bounceRate: (Math.random() * 30 + 20).toFixed(1) + '%',
            avgSessionDuration: (Math.random() * 180 + 120).toFixed(0) + 's',
            topPages: [
                { page: '/dashboard', views: 1250 },
                { page: '/products', views: 980 },
                { page: '/users', views: 750 },
                { page: '/analytics', views: 620 }
            ],
            timestamp: new Date().toISOString()
        };
    }

    // Bulk Operations

    async loadAllDataFresh() {
        this.clearAllCache();
        await Promise.all([
            this.loadUserData(),
            this.loadProductData(),
            this.loadAnalyticsData()
        ]);
        this.showMessage('All data loaded fresh from APIs', 'success');
    }

    async loadAllDataCached() {
        await Promise.all([
            this.loadUserData(),
            this.loadProductData(),
            this.loadAnalyticsData()
        ]);
        this.showMessage('Data loaded with cache optimization', 'info');
    }

    // UI Update Methods

    renderData(section, data) {
        if (data.users) {
            this.renderUsers(section, data);
        } else if (data.products) {
            this.renderProducts(section, data);
        } else if (data.pageViews) {
            this.renderAnalytics(section, data);
        }
    }

    renderUsers(section, data) {
        const html = `
            <div class="data-grid">
                ${data.users.map(user => `
                    <div class="data-item">
                        <h4>${user.name} (${user.role})</h4>
                        <p>Email: ${user.email}</p>
                        <p>Last Active: ${user.lastActive}</p>
                    </div>
                `).join('')}
            </div>
            <p><small>Total Users: ${data.total} | Loaded: ${new Date(data.timestamp).toLocaleTimeString()}</small></p>
        `;
        section.innerHTML = html;
    }

    renderProducts(section, data) {
        const html = `
            <div class="data-grid">
                ${data.products.map(product => `
                    <div class="data-item">
                        <h4>${product.name}</h4>
                        <p>Price: $${product.price} | Category: ${product.category}</p>
                        <p>Stock: ${product.stock} units</p>
                    </div>
                `).join('')}
            </div>
            <p><small>Total Products: ${data.total} | Loaded: ${new Date(data.timestamp).toLocaleTimeString()}</small></p>
        `;
        section.innerHTML = html;
    }

    renderAnalytics(section, data) {
        const html = `
            <div class="data-grid">
                <div class="data-item">
                    <h4>Page Views</h4>
                    <p>${data.pageViews.toLocaleString()}</p>
                </div>
                <div class="data-item">
                    <h4>Unique Visitors</h4>
                    <p>${data.uniqueVisitors.toLocaleString()}</p>
                </div>
                <div class="data-item">
                    <h4>Bounce Rate</h4>
                    <p>${data.bounceRate}</p>
                </div>
                <div class="data-item">
                    <h4>Avg Session Duration</h4>
                    <p>${data.avgSessionDuration}</p>
                </div>
            </div>
            <h4>Top Pages:</h4>
            <div class="data-grid">
                ${data.topPages.map(page => `
                    <div class="data-item">
                        <h4>${page.page}</h4>
                        <p>${page.views} views</p>
                    </div>
                `).join('')}
            </div>
            <p><small>Loaded: ${new Date(data.timestamp).toLocaleTimeString()}</small></p>
        `;
        section.innerHTML = html;
    }

    renderError(section, message) {
        section.innerHTML = `
            <div style="text-align: center; color: #f44336; padding: 20px;">
                <h4>Error Loading Data</h4>
                <p>${message}</p>
            </div>
        `;
    }

    updateCacheIndicator(indicator, status, timestamp) {
        const statusElement = indicator.querySelector('.cache-status');
        const timestampElement = indicator.querySelector('.cache-timestamp');

        indicator.className = `cache-indicator ${status}`;

        switch (status) {
            case 'cached':
                statusElement.textContent = '📦 From Cache';
                break;
            case 'fresh':
                statusElement.textContent = '🔄 Fresh Data';
                break;
            case 'error':
                statusElement.textContent = '❌ Error';
                break;
            default:
                statusElement.textContent = 'No Data';
        }

        timestampElement.textContent = timestamp ? new Date(timestamp).toLocaleTimeString() : '-';
    }

    // TODO 5: Track Performance Metrics (Easy - 15 min) ⚠️
    // STUDENT: Implement performance tracking for cache operations
    // Success Criteria:
    // - Update the 'lastRequestTime' element with the time parameter
    // - Update the 'dataSource' element with the source parameter
    // - Both should show in the Performance Metrics section of the UI
    // Hint: Use document.getElementById() to access elements
    updatePerformanceMetrics(source, time) {
        const lastRequestTimeEl = document.getElementById('lastRequestTime');
        const dataSourceEl = document.getElementById('dataSource');
        if (lastRequestTimeEl) lastRequestTimeEl.textContent = time;
        if (dataSourceEl) dataSourceEl.textContent = source;
        console.log(`Performance: ${source} - ${time}`);
    }

    updateStats() {
        const total = this.stats.hits + this.stats.misses;
        const hitRate = total > 0 ? ((this.stats.hits / total) * 100).toFixed(1) : 0;

        document.getElementById('cacheHits').textContent = this.stats.hits;
        document.getElementById('cacheMisses').textContent = this.stats.misses;
        document.getElementById('hitRate').textContent = `${hitRate}%`;

        // Calculate storage usage
        const storageUsed = this.calculateStorageUsage();
        document.getElementById('storageUsed').textContent = storageUsed;
    }

    updateCacheDisplay() {
        const keys = Object.keys(localStorage).filter(key => key.startsWith('cache_'));
        const keysList = document.getElementById('cacheKeysList');

        if (keys.length === 0) {
            keysList.innerHTML = 'No cached data available';
            return;
        }

        const keysHtml = keys.map(key => {
            const shortKey = key.replace('cache_', '');
            const cacheData = JSON.parse(localStorage.getItem(key));
            const isExpired = Date.now() > cacheData.expiry;

            return `<span class="cache-key ${isExpired ? 'expired' : ''}"
                          onclick="cacheManager.showCacheDetails('${shortKey}')">
                        ${shortKey}
                    </span>`;
        }).join('');

        keysList.innerHTML = keysHtml;
    }

    showCacheDetails(key) {
        const cached = this.getCache(key);
        const detailsElement = document.getElementById('cacheDetailsJson');

        if (cached) {
            const details = {
                key: key,
                dataSize: JSON.stringify(cached.data).length,
                timestamp: new Date(cached.timestamp).toISOString(),
                expiry: new Date(cached.expiry).toISOString(),
                ttl: `${cached.ttl / 1000}s`,
                isExpired: Date.now() > cached.expiry,
                data: cached.data
            };

            detailsElement.textContent = JSON.stringify(details, null, 2);
        } else {
            detailsElement.textContent = `Cache key "${key}" not found or expired`;
        }
    }

    calculateStorageUsage() {
        let totalSize = 0;
        const keys = Object.keys(localStorage).filter(key => key.startsWith('cache_'));

        keys.forEach(key => {
            totalSize += localStorage.getItem(key).length;
        });

        return totalSize < 1024 ? `${totalSize} B` : `${(totalSize / 1024).toFixed(1)} KB`;
    }

    applyCacheSettings() {
        const newTTL = parseInt(document.getElementById('cacheExpiry').value) * 60 * 1000;
        this.cacheTTL = newTTL;

        document.getElementById('cacheExpiry').textContent = `${newTTL / 60000}min`;
        this.showMessage(`Cache TTL updated to ${newTTL / 60000} minutes`, 'success');
    }

    // TODO 3: Implement Storage Quota Exceeded Handler (Medium - 30 min) ⚠️
    // STUDENT: Complete the storage quota handling logic
    // Success Criteria:
    // - Find the oldest cache entry using findOldestCacheKey()
    // - Remove that entry from cache using this.removeCache()
    // - Show a warning message using this.showMessage()
    // - Handle the case when no cache entries exist
    // Hint: Remember to strip the 'cache_' prefix from the key before removing
    handleStorageQuotaExceeded() {
        const oldestKey = this.findOldestCacheKey();
        if (oldestKey) {
            const shortKey = oldestKey.replace('cache_', '');
            this.removeCache(shortKey);
            this.showMessage('Storage quota exceeded. Oldest cache entry removed.', 'warning');
        } else {
            this.showMessage('Storage quota exceeded and no cache entries exist.', 'error');
        }
    }

    findOldestCacheKey() {
        const keys = Object.keys(localStorage).filter(key => key.startsWith('cache_'));
        let oldestKey = null;
        let oldestTime = Infinity;

        keys.forEach(key => {
            const cacheData = JSON.parse(localStorage.getItem(key));
            if (cacheData.timestamp < oldestTime) {
                oldestTime = cacheData.timestamp;
                oldestKey = key;
            }
        });

        return oldestKey;
    }

    // TODO 2 (Part B): Implement Automatic Cache Cleanup Methods (Hard - 60 min) ⚠️
    // STUDENT: Implement the automatic cleanup system
    // Success Criteria:
    // - startAutoCleanup() should use setInterval to run cleanupExpiredEntries every 60 seconds
    // - cleanupExpiredEntries() should loop through all cache entries
    // - Remove entries where Date.now() > cached.expiry
    // - Count how many entries were removed
    // - Update stats.deletions counter
    // - Log cleanup results to console
    // - Update cache display after cleanup
    // Hint: The Solution file has the complete implementation

    startAutoCleanup() {
        this.autoCleanupInterval = setInterval(() => {
            this.cleanupExpiredEntries();
        }, 60000);
    }

    cleanupExpiredEntries() {
        const keys = Object.keys(localStorage).filter(key => key.startsWith('cache_'));
        let removedCount = 0;

        keys.forEach(key => {
            try {
                const cacheData = JSON.parse(localStorage.getItem(key));
                if (Date.now() > cacheData.expiry) {
                    localStorage.removeItem(key);
                    removedCount++;
                }
            } catch (error) {
                console.error('Error parsing cache entry during cleanup', error);
            }
        });

        if (removedCount > 0) {
            this.stats.deletions = (this.stats.deletions || 0) + removedCount;
            console.log(`Auto-cleanup removed ${removedCount} expired entries`);
            this.updateCacheDisplay();
        }
    }

    showMessage(message, type) {
        console.log(`[${type.toUpperCase()}] ${message}`);

        // Could be extended to show toast notifications
        const statusElement = document.querySelector('.status-indicator');
        const originalText = statusElement.textContent;

        statusElement.textContent = message;
        statusElement.className = `status-indicator ${type}`;

        setTimeout(() => {
            statusElement.textContent = originalText;
            statusElement.className = 'status-indicator';
        }, 3000);
    }
}

// Initialize the cache manager when DOM is loaded
let cacheManager;

document.addEventListener('DOMContentLoaded', () => {
    cacheManager = new CacheManager();

    // Initial cache expiry display
    document.getElementById('cacheExpiry').textContent = '5min';
});

// TESTING APPROACH: Cache Testing Strategies
// How would you test cache behavior across browser sessions?
// Consider: Cache poisoning, race conditions, storage persistence
// Research: Property-based testing for cache implementations

// TODO 4: Implement Advanced Cache Strategies (Hard - 90 min) 🚀
// STUDENT: Implement three different caching strategies
// This is an EXTENSION challenge for advanced students

// The CacheUtils object should contain three async functions:
// 1. cacheFirst - Returns cached data if available, otherwise fetches and caches
// 2. networkFirst - Tries network first, falls back to cache on error
// 3. staleWhileRevalidate - Returns cached data immediately, revalidates in background
//
// Success Criteria for each strategy:
// - cacheFirst:
//   - Check cache using cacheManager.getCache(key)
//   - If cache hit: return cached.data immediately
//   - If cache miss: call fetchFunction(), cache result, return data
//
// - networkFirst:
//   - Try to fetch fresh data using fetchFunction()
//   - Cache the fresh data if successful
//   - On error: check cache and return cached data if available
//   - Throw error only if both network and cache fail
//
// - staleWhileRevalidate:
//   - Check cache first
//   - If cached: return cached.data immediately AND revalidate in background
//   - Background revalidation: call fetchFunction() and update cache (async)
//   - If no cache: fetch fresh data and cache it
//
// Each function should accept: (key, fetchFunction, ttl = 300000)
// Hint: See the Solution file for complete implementation

const CacheUtils = {
    cacheFirst: async (key, fetchFunction, ttl = 300000) => {
        const cached = cacheManager.getCache(key);
        if (cached) {
            return cached.data;
        }
        const data = await fetchFunction();
        await cacheManager.setCache(key, data, ttl);
        return data;
    },

    networkFirst: async (key, fetchFunction, ttl = 300000) => {
        try {
            const data = await fetchFunction();
            await cacheManager.setCache(key, data, ttl);
            return data;
        } catch (error) {
            const cached = cacheManager.getCache(key);
            if (cached) {
                return cached.data;
            }
            throw error;
        }
    },

    staleWhileRevalidate: async (key, fetchFunction, ttl = 300000) => {
        const cached = cacheManager.getCache(key);
        if (cached) {
            fetchFunction().then(async data => {
                await cacheManager.setCache(key, data, ttl);
            }).catch(error => console.error('Background revalidation failed', error));
            return cached.data;
        }
        
        const data = await fetchFunction();
        await cacheManager.setCache(key, data, ttl);
        return data;
    }
};