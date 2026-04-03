import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ProductCard } from '../components/product/ProductCard';
import {
    Filter, SlidersHorizontal, ChevronRight, LayoutGrid,
    LayoutList, RefreshCw, Search, X, ChevronDown, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { productsAPI } from '../services/api';
import { toast } from 'react-hot-toast';

export const Shop = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeCategory = searchParams.get('category') || '';
    const activeBrand = searchParams.get('brand') || '';
    const minPrice = searchParams.get('min_price') || '';
    const maxPrice = searchParams.get('max_price') || '';
    const activeSort = searchParams.get('ordering') || '-created_at';
    const searchQuery = searchParams.get('search') || '';

    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [brands, setBrands] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [catsLoading, setCatsLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const updateFilter = (key: string, value: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) newParams.set(key, value);
        else newParams.delete(key);
        setSearchParams(newParams);
    };

    const resetFilters = () => setSearchParams(new URLSearchParams());

    useEffect(() => {
        const fetchFilters = async () => {
            setCatsLoading(true);
            try {
                const [cRes, bRes] = await Promise.all([
                    productsAPI.categories(),
                    productsAPI.brands()
                ]);
                setCategories(Array.isArray(cRes.data) ? cRes.data : (cRes.data.results || []));
                setBrands(Array.isArray(bRes.data) ? bRes.data : (bRes.data.results || []));
            } catch {
                toast.error('Failed to load filter options.');
            } finally {
                setCatsLoading(false);
            }
        };
        fetchFilters();
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            const params: Record<string, string> = {};
            if (activeCategory) params.category = activeCategory;
            if (activeBrand) params.brand = activeBrand;
            if (minPrice) params.min_price = minPrice;
            if (maxPrice) params.max_price = maxPrice;
            if (activeSort) params.ordering = activeSort;
            if (searchQuery) params.search = searchQuery;

            try {
                const pRes = await productsAPI.list(params);
                setProducts(pRes.data.results || pRes.data || []);
            } catch {
                toast.error('Failed to fetch product catalog.');
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [activeCategory, activeBrand, minPrice, maxPrice, activeSort, searchQuery]);

    return (
        <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh' }}>

            {/* ── Breadcrumbs & Page Title ────────────────────────── */}
            <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '24px 20px 12px' }}>
                <div className="breadcrumb">
                    <Link to="/">Home</Link>
                    <span className="breadcrumb-sep">/</span>
                    <span className="breadcrumb-active">All Products</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        {activeCategory ? `Category: ${activeCategory}` : searchQuery ? `Search: "${searchQuery}"` : 'Shop All Products'}
                    </h1>
                    <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>
                        Showing {products.length} products
                    </span>
                </div>
            </div>

            {/* ── Main Layout (Sidebar + Content) ─────────────────── */}
            <div style={{
                maxWidth: 'var(--content-max)',
                margin: '0 auto',
                padding: '12px 20px 60px',
                display: 'grid',
                gridTemplateColumns: showFilters ? '260px 1fr' : '1fr',
                gap: '24px',
            }}
                className="shop-main-grid"
            >
                {/* ── Sidebar Filters ─────────────────────────────────── */}
                <AnimatePresence>
                    {showFilters && (
                        <aside style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: '20px',
                            position: 'sticky',
                            top: 'calc(var(--topbar-height) + var(--navbar-height) + 24px)',
                            height: 'fit-content'
                        }}>
                            {/* Categories */}
                            <div className="filter-card">
                                <h4 className="filter-title">Categories</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <button
                                        onClick={() => updateFilter('category', '')}
                                        className={`filter-btn ${!activeCategory ? 'active' : ''}`}
                                    >
                                        All Products
                                    </button>
                                    {categories.map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => updateFilter('category', cat.slug)}
                                            className={`filter-btn ${activeCategory === cat.slug ? 'active' : ''}`}
                                        >
                                            {cat.name}
                                            <span style={{ marginLeft: 'auto', opacity: 0.6 }}>({cat.product_count || 0})</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price range */}
                            <div className="filter-card">
                                <h4 className="filter-title">Price Range</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <div style={{ flex: 1 }}>
                                            <label style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Min</label>
                                            <input
                                                type="number"
                                                value={minPrice}
                                                onChange={e => updateFilter('min_price', e.target.value)}
                                                placeholder="0"
                                                className="input-field"
                                                style={{ padding: '8px 10px', fontSize: '13px' }}
                                            />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <label style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Max</label>
                                            <input
                                                type="number"
                                                value={maxPrice}
                                                onChange={e => updateFilter('max_price', e.target.value)}
                                                placeholder="Any"
                                                className="input-field"
                                                style={{ padding: '8px 10px', fontSize: '13px' }}
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={resetFilters}
                                        style={{
                                            width: '100%', padding: '8px',
                                            fontSize: '12.5px', fontWeight: 700,
                                            background: 'var(--bg-secondary)', border: '1.5px solid var(--border)',
                                            borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                                        }}
                                        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
                                        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                                    >
                                        <RefreshCw size={14} /> Reset
                                    </button>
                                </div>
                            </div>

                            {/* Brands */}
                            <div className="filter-card">
                                <h4 className="filter-title">Brands</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {brands.map(brand => (
                                        <button
                                            key={brand.id}
                                            onClick={() => updateFilter('brand', activeBrand === brand.slug ? '' : brand.slug)}
                                            style={{
                                                padding: '6px 14px',
                                                fontSize: '12px', fontWeight: 600,
                                                background: activeBrand === brand.slug ? 'var(--accent-soft)' : 'var(--bg-surface)',
                                                border: '1.5px solid',
                                                borderColor: activeBrand === brand.slug ? 'var(--accent)' : 'var(--border)',
                                                color: activeBrand === brand.slug ? 'var(--accent)' : 'var(--text-secondary)',
                                                borderRadius: 'var(--radius-full)',
                                                transition: 'all 0.15s',
                                            }}
                                        >
                                            {brand.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    )}
                </AnimatePresence>

                {/* ── Product Area ───────────────────────────────────── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* Controls bar */}
                    <div style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '12px 18px',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: '16px', flexWrap: 'wrap'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    padding: '7px 14px', borderRadius: 'var(--radius-md)',
                                    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                                    fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)',
                                }}
                            >
                                <Filter size={16} /> {showFilters ? 'Hide Filters' : 'Show Filters'}
                            </button>
                            <div style={{ height: '24px', width: '1px', background: 'var(--border)' }} />
                            <div style={{ display: 'flex', gap: '4px' }}>
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`btn-icon ${viewMode === 'grid' ? 'active' : ''}`}
                                    style={{ color: viewMode === 'grid' ? 'var(--accent)' : 'var(--text-muted)' }}
                                ><LayoutGrid size={18} /></button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`btn-icon ${viewMode === 'list' ? 'active' : ''}`}
                                    style={{ color: viewMode === 'list' ? 'var(--accent)' : 'var(--text-muted)' }}
                                ><LayoutList size={18} /></button>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Sort by:</span>
                            <div style={{ position: 'relative' }}>
                                <select
                                    value={activeSort}
                                    onChange={e => updateFilter('ordering', e.target.value)}
                                    style={{
                                        appearance: 'none',
                                        padding: '7px 32px 7px 14px',
                                        fontSize: '13px', fontWeight: 600,
                                        background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                        borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                                        cursor: 'pointer', outline: 'none'
                                    }}
                                >
                                    <option value="-created_at">Latest Arrivals</option>
                                    <option value="price">Price: Low to High</option>
                                    <option value="-price">Price: High to Low</option>
                                    <option value="-average_rating">Highest Rated</option>
                                </select>
                                <ChevronDown size={14} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)' }} />
                            </div>
                        </div>
                    </div>

                    {/* Shop header banner */}
                    {!searchQuery && !activeCategory && (
                        <div style={{
                            background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                            borderRadius: 'var(--radius-xl)',
                            padding: '32px 40px',
                            color: '#fff',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            overflow: 'hidden', position: 'relative'
                        }}>
                            <div style={{ position: 'relative', zIndex: 1, maxWidth: '400px' }}>
                                <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '8px' }}>Summer Tech Sale</h2>
                                <p style={{ fontSize: '14px', opacity: 0.8, marginBottom: '20px' }}>Get up to 40% off on all selected premium laptops and audio gear. Valid until end of the month.</p>
                                <button className="btn-primary" style={{ padding: '8px 20px', fontSize: '13px' }}>Explore Deals</button>
                            </div>
                            <div style={{ fontSize: '100px', opacity: 0.15, transform: 'rotate(-20deg) translateY(20px)' }}>💻</div>
                            <div style={{
                                position: 'absolute', top: '-20px', right: '-20px',
                                width: '200px', height: '200px',
                                background: 'rgba(234,88,12,0.15)',
                                borderRadius: '50%', filter: 'blur(60px)'
                            }} />
                        </div>
                    )}

                    {/* Results grid */}
                    {loading ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(210px, 1fr))' : '1fr',
                            gap: '20px'
                        }}>
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="skeleton" style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div style={{
                            background: 'var(--bg-surface)', border: '2px dashed var(--border)',
                            borderRadius: 'var(--radius-xl)', padding: '80px 40px',
                            textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center'
                        }}>
                            <div style={{
                                width: '64px', height: '64px', borderRadius: '50%',
                                background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--text-light)', marginBottom: '20px'
                            }}>
                                <Search size={32} />
                            </div>
                            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>No products found</h3>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '300px', marginBottom: '24px' }}>
                                We couldn't find any items matching your current filters. Try adjusting your search or resetting.
                            </p>
                            <button onClick={resetFilters} className="btn-primary" style={{ padding: '10px 24px' }}>
                                Reset All Filters
                            </button>
                        </div>
                    ) : (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(210px, 1fr))' : '1fr',
                            gap: '20px'
                        }}>
                            {products.map((product, i) => (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.04 }}
                                >
                                    <ProductCard product={product} />
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {!loading && products.length > 0 && (
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            marginTop: '20px', padding: '24px 0', borderTop: '1px solid var(--border)',
                            gap: '8px'
                        }}>
                            <button className="btn-icon" style={{ borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}><ChevronRight size={18} style={{ transform: 'rotate(180deg)' }} /></button>
                            {[1].map(p => (
                                <button
                                    key={p}
                                    style={{
                                        width: '36px', height: '36px', borderRadius: 'var(--radius-md)',
                                        background: p === 1 ? 'var(--accent)' : 'var(--bg-surface)',
                                        color: p === 1 ? '#fff' : 'var(--text-primary)',
                                        border: '1px solid',
                                        borderColor: p === 1 ? 'var(--accent)' : 'var(--border)',
                                        fontSize: '13px', fontWeight: 700
                                    }}
                                >
                                    {p}
                                </button>
                            ))}
                            <button className="btn-icon" style={{ borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}><ChevronRight size={18} /></button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
