'use client';

import { Suspense } from 'react';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { paymentService } from '@/services/paymentService';
import './cancel.css';

export default function PaymentCancelPage() {
    return (
        <Suspense fallback={<PaymentCancelFallback />}>
            <PaymentCancelContent />
        </Suspense>
    );
}

function PaymentCancelFallback() {
    return (
        <div className="payment-container">
            <div className="container">
                <div className="loading-state">
                    <div className="loading-spinner"></div>
                    <p>Loading...</p>
                </div>
            </div>
        </div>
    );
}

function PaymentCancelContent() {

    const searchParams = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const [orderId, setOrderId] = useState<number | null>(null);

    useEffect(() => {
        if (sessionId) {
            fetchCancelledOrder();
        }
    }, [sessionId]);

    const fetchCancelledOrder = async () => {
        try {
            const result = await paymentService.cancelPayment(sessionId);
            if (result?.order_id) {
                setOrderId(result.order_id);
            }
        } catch (err) {
            console.error('Failed to fetch cancelled order:', err);
        }
    };

    return (
        <div className="payment-container">
            <div className="container">
                <div className="cancel-card">
                    <div className="cancel-icon">✗</div>
                    <h1>Payment cancelled</h1>
                    <p>No charges were made. Your items are still sitting in your cart.</p>

                    {orderId && (
                        <div className="order-info">
                            <p>Order #{orderId} was cancelled.</p>
                        </div>
                    )}

                    <div className="button-group">
                        <Link href="/cart" className="back-to-cart-btn">
                            ← Back to cart
                        </Link>
                        <Link href="/products" className="continue-shopping-btn">
                            Back to items
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
