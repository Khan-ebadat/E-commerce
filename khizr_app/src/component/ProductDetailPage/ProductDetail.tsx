'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { createSupabaseBrowserClient } from '../../../lib/supabase';
import { Heart, Star, Send } from 'lucide-react';

// Define the Product interface (should be consistent with your App.tsx)
interface Product {
    id: string;
    name: string;
    image: string;
    price: string;
    originalPrice?: string;
    discount?: string;
    rating: number;
    reviews: number;
    tag?: string;
    description?: string; // Added for product details
    colors?: { id: string; hex: string; }[]; // Added for color options
    sizes?: string[]; // Added for size options
    material?: string; // Example product detail
    fit?: string; // Example product detail
    length?: string; // Example product detail
    occasion?: string; // Example product detail
    pattern?: string; // Example product detail
}

// Define the Review interface
interface Review {
    id: string;
    author: string;
    rating: number;
    comment: string;
    image?: string;
}

interface ProductDetailPageProps {
    product: Product | null; // The product to display
    onBack: () => void; // Function to go back to the home page
}

import { useCart } from '../../context/CartContext';
import Navbar from '../layout/Web_navbar';
import WebFooter from '../layout/Web_footer';

const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ product, onBack }) => {
    const { addToCart } = useCart();
    const { user } = useAuth();
    const router = useRouter();
    const supabase = createSupabaseBrowserClient();

    const [reviews, setReviews] = useState<Review[]>([]);
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [isLoadingReviews, setIsLoadingReviews] = useState(true);

    useEffect(() => {
        if (product) {
            fetchReviews();
            checkWishlist();
        }
    }, [product]);

    const fetchReviews = async () => {
        if (!product) return;
        setIsLoadingReviews(true);
        const { data, error } = await supabase
            .from('reviews')
            .select('*')
            .eq('product_id', product.id)
            .order('created_at', { ascending: false });

        if (!error && data) {
            const mappedReviews: Review[] = data.map((r: any) => ({
                id: r.id,
                author: 'User', // In a real app, join with profiles table
                rating: r.rating,
                comment: r.comment,
                image: r.image_url
            }));
            setReviews(mappedReviews);
        }
        setIsLoadingReviews(false);
    };

    const checkWishlist = async () => {
        if (!product || !user) return;
        const { data, error } = await supabase
            .from('wishlists')
            .select('id')
            .eq('user_id', user.id)
            .eq('product_id', product.id)
            .single();

        if (!error && data) {
            setIsInWishlist(true);
        }
    };

    const toggleWishlist = async () => {
        if (!user) {
            router.push('/login');
            return;
        }

        if (isInWishlist) {
            await (supabase.from('wishlists') as any)
                .delete()
                .eq('user_id', user.id)
                .eq('product_id', product?.id!);
            setIsInWishlist(false);
        } else {
            await (supabase.from('wishlists') as any)
                .insert({ user_id: user.id, product_id: product?.id! });
            setIsInWishlist(true);
        }
    };

    const handleSubmitReview = async () => {
        if (!user) {
            router.push('/login');
            return;
        }
        if (!newReview.comment) return;

        setIsSubmittingReview(true);
        const { error } = await (supabase.from('reviews') as any)
            .insert({
                user_id: user.id,
                product_id: product?.id!,
                rating: newReview.rating,
                comment: newReview.comment
            });

        if (error) {
            alert('Error submitting review: ' + error.message);
        } else {
            setNewReview({ rating: 5, comment: '' });
            fetchReviews();
        }
        setIsSubmittingReview(false);
    };

    if (!product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
                <p className="text-xl text-gray-700">Product not found.</p>
                <button
                    onClick={onBack}
                    className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200"
                >
                    Go Back Home
                </button>
            </div>
        );
    }

    // Placeholder for recommended products (can be filtered from allProducts or a new list)
    const recommendedProducts: Product[] = [
        { id: 'rec1', name: 'Another Cotton Shirt', image: 'https://placehold.co/200x150/A0D995/FFFFFF?text=Another+Shirt', price: '$29', originalPrice: '$35', discount: '17% OFF', rating: 4.3, reviews: 300 },
        { id: 'rec2', name: 'Stylish Denim Jeans', image: 'https://placehold.co/200x150/5A6A7C/FFFFFF?text=Denim+Jeans', price: '$40', originalPrice: '$50', discount: '20% OFF', rating: 4.5, reviews: 500 },
        { id: 'rec3', name: 'Casual T-Shirt', image: 'https://placehold.co/200x150/FFC72C/FFFFFF?text=T-Shirt', price: '$20', originalPrice: '$25', discount: '20% OFF', rating: 4.0, reviews: 250 },
        { id: 'rec4', name: 'Sporty Sneakers', image: 'https://placehold.co/200x150/3357FF/FFFFFF?text=Sneakers', price: '$55', originalPrice: '$65', discount: '15% OFF', rating: 4.7, reviews: 600 },
    ];

    const handleAddToCart = () => {
        const priceValue = typeof product.price === 'string' 
            ? parseFloat(product.price.replace(/[^\d.]/g, ''))
            : product.price;

        addToCart({
            id: product.id,
            name: product.name,
            price: priceValue,
            quantity: 1,
            image: product.image,
            product_id: product.id
        });
        alert(`${product.name} added to cart!`);
    };

    const handleBuyNow = () => {
        const priceValue = typeof product.price === 'string' 
            ? parseFloat(product.price.replace(/[^\d.]/g, ''))
            : product.price;

        addToCart({
            id: product.id,
            name: product.name,
            price: priceValue,
            quantity: 1,
            image: product.image,
            product_id: product.id
        });
        router.push('/cart');
    };

    return (
        <div className="min-h-screen bg-gray-100 font-inter flex flex-col">
            <Navbar />
            {/* Header */}
            <div className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10 md:px-6 lg:px-8">
                <button onClick={onBack} className="text-gray-700 mr-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                </button>
                <h1 className="text-lg font-semibold text-gray-800 flex-grow md:text-xl">Product Details</h1>
                <button 
                    onClick={toggleWishlist}
                    className={`p-2 rounded-full transition-colors ${isInWishlist ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:bg-gray-100'}`}
                    aria-label="Favorite"
                >
                    <Heart className={`w-6 h-6 ${isInWishlist ? 'fill-current' : ''}`} />
                </button>
            </div>

            <main className="flex-grow p-4 pb-20 md:p-6 md:pb-24 lg:p-8 lg:pb-28">
                {/* Product Image Carousel (Placeholder - single image for simplicity) */}
                <div className="bg-white rounded-lg shadow-sm mb-4 overflow-hidden md:flex md:justify-center md:items-center">
                    <img src={product.image} alt={product.name} className="w-full h-80 object-cover object-center md:h-96 md:w-auto lg:h-[500px]"
                      onError={(e) => { (e.target as HTMLImageElement).src = '/images/khizr.png'; }} />
                </div>

                {/* Product Info */}
                <div className="bg-white p-4 rounded-lg shadow-sm mb-4 md:p-6 lg:p-8">
                    <p className="text-gray-500 text-sm mb-1 md:text-base">Company/Brand</p>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2 md:text-2xl lg:text-3xl">{product.name}</h2>
                    <div className="flex items-center text-sm mb-3 md:text-base text-black">
                        <span className="text-yellow-500 mr-1">⭐</span>
                        <span>{product.rating}/5 ({product.reviews} Reviews)</span>
                    </div>
                    <div className="flex items-baseline mb-3">
                        <span className="text-2xl font-bold text-gray-900 md:text-3xl lg:text-4xl">{product.price}</span>
                        {product.originalPrice && (
                            <span className="text-sm text-gray-500 line-through ml-2 md:text-base">
                                {product.originalPrice}
                            </span>
                        )}
                        {product.discount && (
                            <span className="text-sm text-green-600 font-semibold ml-2 md:text-base">
                                {product.discount}
                            </span>
                        )}
                    </div>

                    {/* Size Options */}
                    {product.sizes && product.sizes.length > 0 && (
                        <div className="mb-4">
                            <h3 className="text-md font-semibold text-gray-800 mb-2 md:text-lg">SIZE</h3>
                            <div className="flex flex-wrap gap-2 text-black">
                                {product.sizes.map((size) => (
                                    <button
                                        key={size}
                                        className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-100 md:px-5 md:py-2.5 md:text-base"
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Color Options */}
                    {product.colors && product.colors.length > 0 && (
                        <div className="mb-4">
                            <h3 className="text-md font-semibold text-gray-800 mb-2 md:text-lg">COLOR</h3>
                            <div className="flex flex-wrap gap-2">
                                {product.colors.map((color) => (
                                    <button
                                        key={color.id}
                                        className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center md:w-10 md:h-10"
                                        style={{ backgroundColor: color.hex }}
                                        title={color.id}
                                    >
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Delivery Options */}
                    <div className="mb-4">
                        <h3 className="text-md font-semibold text-gray-800 mb-2 md:text-lg">Delivery Options</h3>
                        <div className="flex border border-gray-300 rounded-md overflow-hidden text-black">
                            <input
                                type="text"
                                placeholder="Enter your pincode"
                                className="flex-grow p-2 text-sm focus:outline-none md:p-3 md:text-base"
                            />
                            <button className="bg-blue-100 text-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-200 md:px-5 md:py-3 md:text-base">
                                CHECK
                            </button>
                        </div>
                    </div>
                </div>
                    {/* Fixed Footer for Add to Cart / Buy Now */}
                <div className=" bottom-0 left-0 right-0 bg-white p-4 shadow-lg flex justify-around items-center z-20 md:p-6 lg:p-8 mb-4">
                    <button
                        onClick={handleAddToCart}
                        className="flex-1 mr-2 px-4 py-3 bg-blue-100 text-blue-600 rounded-md font-semibold hover:bg-blue-200 transition duration-200 md:text-lg md:py-4"
                    >
                        Add to cart
                    </button>
                    <button
                        onClick={handleBuyNow}
                        className="flex-1 ml-2 px-4 py-3 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 transition duration-200 md:text-lg md:py-4"
                    >
                        Buy now
                    </button>

                </div>

                {/* Product Details */}
                <div className="bg-white p-4 rounded-lg shadow-sm mb-4 md:p-6 lg:p-8">
                    <h3 className="text-md font-semibold text-gray-800 mb-3 md:text-lg">PRODUCT DETAILS</h3>
                    <ul className="text-gray-700 text-sm space-y-1 md:text-base">
                        {product.material && <li>• Material: {product.material}</li>}
                        {product.fit && <li>• Fit: {product.fit}</li>}
                        {product.length && <li>• Length: {product.length}</li>}
                        {product.occasion && <li>• Occasion: {product.occasion}</li>}
                        {product.pattern && <li>• Pattern: {product.pattern}</li>}
                        {product.description && <li>• {product.description}</li>}
                    </ul>
                    <button className="text-blue-600 text-sm font-medium mt-3 md:text-base">
                        View More →
                    </button>
                </div>

                {/* Ratings & Reviews */}
                <div className="bg-white p-4 rounded-lg shadow-sm mb-4 md:p-6 lg:p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-md font-semibold text-gray-800 md:text-lg">Ratings & Reviews</h3>
                    </div>

                    {/* Submit Review */}
                    {user && (
                        <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-100">
                            <h4 className="text-sm font-semibold text-gray-800 mb-3">WRITE A REVIEW</h4>
                            <div className="flex mb-3">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <button 
                                        key={s} 
                                        onClick={() => setNewReview(prev => ({ ...prev, rating: s }))}
                                        className="focus:outline-none"
                                    >
                                        <Star className={`w-6 h-6 ${s <= newReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                    </button>
                                ))}
                            </div>
                            <div className="relative">
                                <textarea
                                    value={newReview.comment}
                                    onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                                    placeholder="Share your thoughts about this product..."
                                    className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black text-sm"
                                    rows={3}
                                />
                                <button
                                    onClick={handleSubmitReview}
                                    disabled={isSubmittingReview || !newReview.comment}
                                    className="absolute right-3 bottom-3 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="flex items-center mb-6">
                        <span className="text-3xl font-bold text-gray-800 mr-2 md:text-4xl">{product.rating}/5</span>
                        <div className="flex flex-col">
                            <span className="text-gray-600 md:text-lg font-medium">Overall Rating</span>
                            <span className="text-xs text-gray-400">{reviews.length} reviews verified</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm mb-4">
                        <div className="flex items-center">
                            <span className="text-yellow-500 mr-1">⭐⭐⭐⭐⭐</span>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '90%' }}></div>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <span className="text-yellow-500 mr-1">⭐⭐⭐⭐</span>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '70%' }}></div>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <span className="text-yellow-500 mr-1">⭐⭐⭐</span>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '50%' }}></div>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <span className="text-yellow-500 mr-1">⭐⭐</span>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '30%' }}></div>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <span className="text-yellow-500 mr-1">⭐</span>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '10%' }}></div>
                            </div>
                        </div>
                    </div>

                    {reviews.map((review) => (
                        <div key={review.id} className="mb-4 pb-4 border-b border-gray-200 last:border-b-0">
                            <div className="flex items-center mb-2">
                                <span className="font-semibold text-gray-800 mr-2 md:text-base">{review.author}</span>
                                <span className="text-yellow-500">
                                    {'⭐'.repeat(Math.floor(review.rating))}
                                </span>
                            </div>
                            <p className="text-sm text-gray-700 mb-2 md:text-base">{review.comment}</p>
                            {review.image && (
                                <img src={review.image} alt="Review" className="w-16 h-16 object-cover rounded-md mt-2 md:w-20 md:h-20"
                                  onError={(e) => { (e.target as HTMLImageElement).src = '/images/khizr.png'; }} />
                            )}
                        </div>
                    ))}
                    <button className="text-blue-600 text-sm font-medium mt-3 md:text-base">
                        View All Reviews →
                    </button>
                </div>

                {/* You may also like section */}
                <div className="bg-white p-4 rounded-lg shadow-sm md:p-6 lg:p-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800 md:text-xl">You may also like</h3>
                        <a href="#" className="text-blue-600 text-sm font-medium md:text-base">
                            View All →
                        </a>
                    </div>
                    <div className="flex overflow-x-auto space-x-4 pb-4 scrollbar-hide lg:grid lg:grid-cols-4 lg:space-x-0 lg:gap-4">
                        {recommendedProducts.map((product) => (
                            <a key={product.id} href={`/buy/${product.id}`} className="flex-shrink-0 w-40 bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-200 md:w-48 lg:w-full">
                                <div className="relative">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-24 object-cover md:h-32"
                                    />
                                    {product.tag && (
                                        <span className="absolute top-1 left-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                                            {product.tag}
                                        </span>
                                    )}
                                </div>
                                <div className="p-2 md:p-3">
                                    <h4 className="text-sm font-medium text-gray-800 truncate md:text-base">{product.name}</h4>
                                    <div className="flex items-baseline mt-1">
                                        <span className="text-md font-bold text-gray-800 md:text-lg">{product.price}</span>
                                        {product.originalPrice && (
                                            <span className="text-xs text-gray-500 line-through ml-1 md:text-sm">
                                                {product.originalPrice}
                                            </span>
                                        )}
                                    </div>
                                    {product.discount && (
                                        <span className="text-xs text-green-600 font-semibold md:text-sm">{product.discount}</span>
                                    )}
                                    <div className="flex items-center text-xs text-gray-600 mt-1 md:text-sm">
                                        <span className="text-yellow-500 mr-0.5">⭐</span>
                                        <span>{product.rating} ({product.reviews})</span>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            </main>


            <WebFooter />
        </div>
    );
};

export default ProductDetailPage;