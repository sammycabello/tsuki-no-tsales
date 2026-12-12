'use client';

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { productService } from "@/services/productService";
import { cartService } from "@/services/cartService";
import { authService } from "@/services/authService";
import { resolveMediaUrl } from "@/services/apiUrl";
import { getTntItemMeta } from "@/lib/tntMeta";
import "./productsPage.css";

function ProductsContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const categoryIdParam = searchParams.get("categoryId");

    const [products, setProducts] = useState<any[]>([]);
    const [cartItemsMap, setCartItemsMap] = useState<Record<number, number>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState("name_asc");
    const [selectedCategory, setSelectedCategory] = useState<number | null>(
        categoryIdParam ? parseInt(categoryIdParam, 10) : null
    );

    useEffect(() => {
        setSelectedCategory(categoryIdParam ? parseInt(categoryIdParam, 10) : null);
    }, [categoryIdParam]);

    const fetchCartItems = async () => {
        if (!authService.isAuthenticated()) {
            setCartItemsMap({});
            return;
        }
        try {
            const cart = await cartService.getCart();
            const map: Record<number, number> = {};
            cart.items?.forEach((item: any) => {
                map[item.productId] = item.quantity;
            });
            setCartItemsMap(map);
        } catch {
            setCartItemsMap({});
        }
    };

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await productService.getProducts(selectedCategory || undefined);
            setProducts(data || []);
        } catch (err: any) {
            setError(err.message || "Couldn't load items.");
        } finally {
            setLoading(false);
        }
    }, [selectedCategory]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        fetchCartItems();
        window.addEventListener("cartUpdated", fetchCartItems);
        window.addEventListener("authChange", fetchCartItems);
        return () => {
            window.removeEventListener("cartUpdated", fetchCartItems);
            window.removeEventListener("authChange", fetchCartItems);
        };
    }, []);

    const showToast = (message: string, type: "success" | "error" = "success") => {
        const toast = document.createElement("div");
        toast.className = `toast-notification ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2800);
    };

    const handleAddToCart = async (product: any) => {
        if (!authService.isAuthenticated()) {
            router.push("/login");
            return;
        }
        try {
            await cartService.addToCart(product.id, 1);
            await fetchCartItems();
            window.dispatchEvent(new Event("cartUpdated"));
            showToast(`Added "${product.name}" to your cart.`);
        } catch (err: any) {
            showToast(err.message || "Couldn't add item to cart.", "error");
        }
    };

    const handleUpdateQty = async (productId: number, delta: number) => {
        try {
            if (delta > 0) {
                await cartService.addToCart(productId, 1);
            } else {
                await cartService.decrementItem(productId);
            }
            await fetchCartItems();
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err: any) {
            showToast(err.message || "Couldn't update cart.", "error");
        }
    };

    const filtered = products
        .filter((p) => {
            if (!searchTerm.trim()) return true;
            const q = searchTerm.toLowerCase();
            return (
                p.name?.toLowerCase().includes(q) ||
                p.description?.toLowerCase().includes(q)
            );
        })
        .sort((a, b) => {
            switch (sortBy) {
                case "price_asc":
                    return parseFloat(a.price) - parseFloat(b.price);
                case "price_desc":
                    return parseFloat(b.price) - parseFloat(a.price);
                case "name_desc":
                    return b.name.localeCompare(a.name);
                default:
                    return a.name.localeCompare(b.name);
            }
        });

    return (
        <div className="container tnt-products-page">
            <h1 className="tnt-section-title">Items</h1>

            <div className="tnt-filters-bar">
                <input
                    type="text"
                    placeholder="Search items or feelings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="tnt-input"
                />
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="tnt-select"
                >
                    <option value="name_asc">Name A-Z</option>
                    <option value="name_desc">Name Z-A</option>
                    <option value="price_asc">Price: low to high</option>
                    <option value="price_desc">Price: high to low</option>
                </select>
                {selectedCategory && (
                    <button
                        type="button"
                        className="btn-box"
                        onClick={() => {
                            setSelectedCategory(null);
                            window.history.pushState({}, "", "/products");
                        }}
                    >
                        ✕ Clear filter
                    </button>
                )}
            </div>

            {loading ? (
                <p className="tnt-center-msg">Loading items...</p>
            ) : error ? (
                <div className="tnt-center-msg">
                    <p style={{ color: "#d83169" }}>{error}</p>
                    <button type="button" className="btn-box" onClick={fetchProducts}>
                        Try Again
                    </button>
                </div>
            ) : filtered.length === 0 ? (
                <p className="tnt-center-msg">No items match that search.</p>
            ) : (
                <>
                    <div className="tnt-products-grid">
                        {filtered.map((product) => {
                            const meta = getTntItemMeta(product.name);
                            const qtyInCart = cartItemsMap[product.id] || 0;
                            return (
                                <article key={product.id} className="tnt-product-card">
                                    <Link
                                        href={`/products/${product.id}`}
                                        className="tnt-product-image-link"
                                    >
                                        <div className="tnt-product-image-frame">
                                            <img
                                                src={resolveMediaUrl(product.imageUrl)}
                                                alt={product.name}
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.src = "/images/product.jpeg";
                                                }}
                                            />
                                        </div>
                                    </Link>

                                    <div className="tnt-product-meta">
                                        <Link
                                            href={`/products/${product.id}`}
                                            className="tnt-product-name"
                                        >
                                            {product.name}
                                        </Link>
                                        <span className="tnt-product-seller">
                                            {meta.feeling} · Stock: {product.stockQuantity}
                                        </span>
                                        <p className="tnt-product-price">
                                            Price:{" "}
                                            <strong>${parseFloat(product.price).toFixed(2)}</strong>
                                        </p>

                                        <div className="tnt-card-actions">
                                            {qtyInCart > 0 ? (
                                                <div className="tnt-qty-row">
                                                    <button
                                                        type="button"
                                                        className="btn-box"
                                                        onClick={() =>
                                                            handleUpdateQty(product.id, -1)
                                                        }
                                                    >
                                                        −
                                                    </button>
                                                    <span className="tnt-qty-num">{qtyInCart}</span>
                                                    <button
                                                        type="button"
                                                        className="btn-box"
                                                        disabled={
                                                            qtyInCart >= product.stockQuantity
                                                        }
                                                        onClick={() =>
                                                            handleUpdateQty(product.id, 1)
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                    <Link
                                                        href="/cart"
                                                        className="tnt-inline-cart-link"
                                                    >
                                                        View cart →
                                                    </Link>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="tnt-card-add-btn"
                                                    disabled={product.stockQuantity === 0}
                                                    onClick={() => handleAddToCart(product)}
                                                >
                                                    {product.stockQuantity === 0
                                                        ? "Sold out"
                                                        : "Add to cart"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    <p className="tnt-results-count">
                        Showing {filtered.length} of {products.length} items
                    </p>
                </>
            )}
        </div>
    );
}

export default function ProductsPage() {
    return (
        <Suspense fallback={<p className="tnt-center-msg">Loading items...</p>}>
            <ProductsContent />
        </Suspense>
    );
}
