import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiShoppingCart, FiTrash2, FiPlus, FiMinus, FiLoader, FiBell } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { themeColors } from '../../../../theme';
import BottomNav from '../../components/layout/BottomNav';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useCart } from '../../../../context/CartContext';
import electricianIcon from '../../../../assets/images/icons/services/electrician.png';
import womensSalonIcon from '../../../../assets/images/icons/services/womens-salon-spa-icon.png';
import massageMenIcon from '../../../../assets/images/icons/services/massage-men-icon.png';
import cleaningIcon from '../../../../assets/images/icons/services/cleaning-icon.png';
import acApplianceRepairIcon from '../../../../assets/images/icons/services/ac-appliance-repair-icon.png';
import NotificationBell from '../../components/common/NotificationBell';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, isLoading: loading, removeItem, removeCategoryItems, updateItem } = useCart();

  // Category icon mapping
  const getCategoryIcon = (category) => {
    const iconMap = {
      'Electrician': electricianIcon,
      'Electricity': electricianIcon,
      "Women's Salon & Spa": womensSalonIcon,
      'Salon for Women': womensSalonIcon,
      'Salon Prime': womensSalonIcon,
      'Massage for Men': massageMenIcon,
      'Cleaning': cleaningIcon,
      'Bathroom & Kitchen Cleaning': cleaningIcon,
      'Sofa & Carpet Cleaning': cleaningIcon,
      'AC Service and Repair': acApplianceRepairIcon,
      'AC & Appliance Repair': acApplianceRepairIcon,
    };
    return iconMap[category] || electricianIcon; // Default icon
  };

  // Group items by category
  const groupedItems = useMemo(() => {
    const groups = {};
    cartItems.forEach(item => {
      const category = item.category || 'Other';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(item);
    });
    return groups;
  }, [cartItems]);

  const cartCount = cartItems.length;

  const handleBack = () => {
    navigate(-1);
  };

  const handleDeleteCategory = async (category) => {
    try {
      const response = await removeCategoryItems(category);
      if (response.success) {
        toast.success('Category items removed');
      } else {
        toast.error(response.message || 'Failed to remove category items');
      }
    } catch (error) {
      toast.error('Failed to remove category items');
    }
  };

  const handleDelete = async (itemId) => {
    try {
      const response = await removeItem(itemId);
      if (response.success) {
        toast.success('Item removed from cart');
      } else {
        toast.error(response.message || 'Failed to remove item');
      }
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleQuantityChange = async (itemId, change) => {
    try {
      const item = cartItems.find(i => (i._id || i.id) === itemId);
      if (!item) return;

      const newCount = Math.max(1, (item.serviceCount || 1) + change);
      const response = await updateItem(itemId, newCount);

      if (!response.success) {
        toast.error(response.message || 'Failed to update quantity');
      }
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleAddServices = (category) => {
    // Navigate back to home with instructions to open the category modal
    const itemsInCategory = groupedItems[category];
    const categoryId = itemsInCategory?.[0]?.categoryId;

    navigate('/user', {
      state: {
        openCategoryId: categoryId,
        openCategoryName: category
      }
    });
  };

  const handleCategoryCheckout = (category) => {
    navigate('/user/checkout', { state: { category: category } });
  };

  const handleCartClick = () => {
    // Already on cart page
  };

  // Calculate totals for all items
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price || 0), 0);
  const totalOriginalPrice = cartItems.reduce((sum, item) => {
    const unitOriginalPrice = item.originalPrice || (item.unitPrice || (item.price / (item.serviceCount || 1)));
    return sum + (unitOriginalPrice * (item.serviceCount || 1));
  }, 0);
  return (
    <div className="min-h-screen pb-32 relative bg-white">
      {/* Refined Modern Clean Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 10% 0%, ${themeColors?.brand?.teal || '#347989'}12 0%, transparent 40%),
              radial-gradient(circle at 90% 0%, ${themeColors?.brand?.teal || '#347989'}08 0%, transparent 40%),
              linear-gradient(180deg, #F4FBFB 0%, #FFFFFF 35%)
            `
          }}
        />
      </div>

      <div className="relative z-10">
        {/* Modern Glassmorphism Header */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/40 border-b border-black/[0.03] px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-black/[0.02]"
            >
              <FiArrowLeft className="w-5 h-5 text-black" />
            </button>
            <div className="flex items-center gap-2">
              <FiShoppingCart className="w-5 h-5" style={{ color: themeColors.button }} />
              <h1 className="text-xl font-extrabold text-black">Your Cart</h1>
              {cartCount > 0 && (
                <span className="bg-gray-100 text-gray-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </div>
          </div>
          <NotificationBell />
        </header>

        {/* Cart Items - Grouped by Category */}
        <main className="px-4 py-4" style={{ paddingBottom: cartItems.length > 0 ? '70px' : '100px' }}>
          {loading ? (
            <div className="space-y-6">
              {[1, 2].map(i => (
                <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 animate-pulse">
                  {/* Category Header Skeleton */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
                    <div className="space-y-2">
                      <div className="h-4 w-32 bg-gray-200 rounded"></div>
                      <div className="h-3 w-24 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                  {/* Items Skeleton */}
                  <div className="space-y-3">
                    <div className="h-10 w-full bg-gray-100 rounded"></div>
                    <div className="h-10 w-full bg-gray-100 rounded"></div>
                  </div>
                  {/* Buttons Skeleton */}
                  <div className="flex gap-2 mt-4">
                    <div className="flex-1 h-10 bg-gray-200 rounded-xl"></div>
                    <div className="flex-1 h-10 bg-gray-300 rounded-xl"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : cartItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="w-28 h-28 rounded-full flex items-center justify-center mb-6 relative">
                <div className="absolute inset-0 rounded-full" style={{ background: `${themeColors.button}10` }} />
                <div className="absolute inset-3 rounded-full" style={{ background: `${themeColors.button}08` }} />
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                >
                  <FiShoppingCart className="w-12 h-12" style={{ color: themeColors.button }} />
                </motion.div>
              </div>
              <p className="text-gray-900 text-lg font-bold">Your Cart is Empty</p>
              <p className="text-gray-400 text-sm mt-2 max-w-xs text-center">Browse our services and add items to your cart to get started</p>
              <button
                onClick={() => navigate('/user')}
                className="mt-6 px-6 py-3 rounded-xl text-white font-bold text-sm transition-all active:scale-95 shadow-lg"
                style={{ background: themeColors.button, boxShadow: `0 4px 14px -3px ${themeColors.button}50` }}
              >
                Browse Services
              </button>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedItems).map(([category, items]) => {
                const categoryTotal = items.reduce((sum, item) => sum + (item.price || 0), 0);
                const categoryIcon = getCategoryIcon(category);
                const serviceCount = items.reduce((sum, item) => sum + (item.serviceCount || 1), 0);

                return (
                  <div
                    key={category}
                    className="bg-white rounded-2xl shadow-md border border-gray-100"
                    style={{
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.05)',
                      padding: '16px'
                    }}
                  >
                    {/* Category Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        {/* Category Icon */}
                        <div
                          className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
                          style={{
                            backgroundColor: `${themeColors.brand.teal}15`,
                            border: `2px solid ${themeColors.brand.teal}20`
                          }}
                        >
                          <img
                            src={categoryIcon}
                            alt={category}
                            className="w-12 h-12 object-contain"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              if (e.target.nextSibling) {
                                e.target.nextSibling.style.display = 'flex';
                              }
                            }}
                          />
                          <div
                            className="hidden items-center justify-center"
                            style={{
                              width: '48px',
                              height: '48px',
                              display: 'none'
                            }}
                          >
                            <FiShoppingCart className="w-8 h-8" style={{ color: themeColors.button }} />
                          </div>
                        </div>

                        {/* Category Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-black mb-1">{category}</h3>
                          <p className="text-sm text-gray-600">
                            {serviceCount} {serviceCount === 1 ? 'service' : 'services'} • ₹{categoryTotal.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* Delete Category Button */}
                      <button
                        onClick={() => handleDeleteCategory(category)}
                        className="p-2 hover:bg-red-50 rounded-full transition-colors shrink-0"
                      >
                        <FiTrash2 className="w-5 h-5 text-red-500" />
                      </button>
                    </div>

                    {/* Services List */}
                    <div className="mb-4 space-y-3 divide-y divide-gray-100">
                      {items.map((item) => (
                        <div key={item._id || item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate">
                              {item.title}
                            </p>
                            {item.description && (
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{item.description}</p>
                            )}
                            <p className="text-xs font-bold text-[#347989] mt-1">
                              ₹{(item.price || 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                          
                          {/* Quantity Stepper */}
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl p-1 border border-slate-200">
                              <motion.button
                                whileTap={{ scale: 0.85 }}
                                onClick={() => handleQuantityChange(item._id || item.id, -1)}
                                className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-700 font-bold hover:bg-slate-50 active:bg-slate-100 transition-colors"
                              >
                                <FiMinus className="w-3.5 h-3.5" />
                              </motion.button>
                              <span className="w-6 text-center text-xs font-extrabold text-gray-900">
                                {item.serviceCount || 1}
                              </span>
                              <motion.button
                                whileTap={{ scale: 0.85 }}
                                onClick={() => handleQuantityChange(item._id || item.id, 1)}
                                className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-700 font-bold hover:bg-slate-50 active:bg-slate-100 transition-colors"
                              >
                                <FiPlus className="w-3.5 h-3.5" />
                              </motion.button>
                            </div>
                            
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => handleDelete(item._id || item.id)}
                              className="p-2 hover:bg-rose-50 text-rose-500 rounded-xl transition-colors"
                              title="Remove item"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAddServices(category)}
                        className="flex-1 px-4 py-2.5 bg-white border-2 border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all active:scale-95"
                      >
                        Add Services
                      </button>
                      <button
                        onClick={() => handleCategoryCheckout(category)}
                        className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95 shadow-md"
                        style={{
                          backgroundColor: themeColors.button,
                          boxShadow: `0 2px 6px ${themeColors.brand.teal}4D`
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = themeColors.brand.teal;
                          e.target.style.boxShadow = `0 4px 12px ${themeColors.brand.teal}66`;
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = themeColors.button;
                          e.target.style.boxShadow = `0 2px 6px ${themeColors.brand.teal}4D`;
                        }}
                      >
                        Book
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

      </div>
    </div>
  );
};

export default Cart;
