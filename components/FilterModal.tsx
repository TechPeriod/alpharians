import React, { useState } from 'react';
import { X, Filter, MapPin, Church, Heart, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    filters: DiscoveryFilters;
    onApply: (filters: DiscoveryFilters) => void;
}

export interface DiscoveryFilters {
    minAge: number;
    maxAge: number;
    denomination: string;
    maxDistance: number; // km
    relationshipGoal: string;
    hasPhotos: boolean;
    isVerified: boolean;
}

const DENOMINATIONS = ['Any', 'Protestant', 'Catholic', 'Orthodox', 'Non-Denominational', 'Baptist', 'Methodist', 'Pentecostal', 'Lutheran', 'Anglican'];
const RELATIONSHIP_GOALS = ['Any', 'Marriage', 'Serious Relationship', 'Friendship First', 'Open to See'];

export const FilterModal = ({ isOpen, onClose, filters, onApply }: FilterModalProps) => {
    const [localFilters, setLocalFilters] = useState<DiscoveryFilters>(filters);

    const handleApply = () => {
        onApply(localFilters);
        onClose();
    };

    const handleReset = () => {
        const defaults: DiscoveryFilters = {
            minAge: 18,
            maxAge: 60,
            denomination: 'Any',
            maxDistance: 100,
            relationshipGoal: 'Any',
            hasPhotos: false,
            isVerified: false
        };
        setLocalFilters(defaults);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[700] flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-indigo-900/60 backdrop-blur-md"
                    />
                    <motion.div
                        initial={{ scale: 0.9, y: 20, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.9, y: 20, opacity: 0 }}
                        className="relative bg-white w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="sticky top-0 bg-white p-8 border-b flex items-center justify-between z-10">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                                    <Filter className="w-6 h-6 text-indigo-600" />
                                </div>
                                <h3 className="text-2xl font-black text-gray-800">Discover Filters</h3>
                            </div>
                            <button onClick={onClose} className="p-2 text-gray-300 hover:text-gray-500">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Age Range */}
                            <div className="space-y-4">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Users className="w-4 h-4" /> Age Range
                                </label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="number"
                                        min={18}
                                        max={100}
                                        value={localFilters.minAge}
                                        onChange={(e) => setLocalFilters({ ...localFilters, minAge: parseInt(e.target.value) || 18 })}
                                        className="w-24 bg-gray-50 rounded-xl p-4 text-center font-bold text-gray-700 focus:ring-4 focus:ring-indigo-100 outline-none"
                                    />
                                    <span className="text-gray-400 font-bold">to</span>
                                    <input
                                        type="number"
                                        min={18}
                                        max={100}
                                        value={localFilters.maxAge}
                                        onChange={(e) => setLocalFilters({ ...localFilters, maxAge: parseInt(e.target.value) || 60 })}
                                        className="w-24 bg-gray-50 rounded-xl p-4 text-center font-bold text-gray-700 focus:ring-4 focus:ring-indigo-100 outline-none"
                                    />
                                </div>
                            </div>

                            {/* Distance */}
                            <div className="space-y-4">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <MapPin className="w-4 h-4" /> Max Distance: {localFilters.maxDistance} km
                                </label>
                                <input
                                    type="range"
                                    min={5}
                                    max={500}
                                    value={localFilters.maxDistance}
                                    onChange={(e) => setLocalFilters({ ...localFilters, maxDistance: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
                                />
                            </div>

                            {/* Denomination */}
                            <div className="space-y-4">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Church className="w-4 h-4" /> Denomination
                                </label>
                                <select
                                    value={localFilters.denomination}
                                    onChange={(e) => setLocalFilters({ ...localFilters, denomination: e.target.value })}
                                    className="w-full bg-gray-50 rounded-2xl p-4 font-bold text-gray-700 focus:ring-4 focus:ring-indigo-100 outline-none appearance-none"
                                >
                                    {DENOMINATIONS.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>

                            {/* Relationship Goal */}
                            <div className="space-y-4">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Heart className="w-4 h-4" /> Relationship Goal
                                </label>
                                <select
                                    value={localFilters.relationshipGoal}
                                    onChange={(e) => setLocalFilters({ ...localFilters, relationshipGoal: e.target.value })}
                                    className="w-full bg-gray-50 rounded-2xl p-4 font-bold text-gray-700 focus:ring-4 focus:ring-indigo-100 outline-none appearance-none"
                                >
                                    {RELATIONSHIP_GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                                </select>
                            </div>

                            {/* Toggles */}
                            <div className="space-y-4">
                                <label className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl cursor-pointer">
                                    <span className="font-bold text-gray-700">Only with photos</span>
                                    <input
                                        type="checkbox"
                                        checked={localFilters.hasPhotos}
                                        onChange={(e) => setLocalFilters({ ...localFilters, hasPhotos: e.target.checked })}
                                        className="w-6 h-6 accent-indigo-600 rounded"
                                    />
                                </label>
                                <label className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl cursor-pointer">
                                    <span className="font-bold text-gray-700">Verified profiles only</span>
                                    <input
                                        type="checkbox"
                                        checked={localFilters.isVerified}
                                        onChange={(e) => setLocalFilters({ ...localFilters, isVerified: e.target.checked })}
                                        className="w-6 h-6 accent-indigo-600 rounded"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="sticky bottom-0 bg-white p-8 border-t flex gap-4">
                            <button
                                onClick={handleReset}
                                className="flex-1 py-4 rounded-2xl font-black text-gray-400 bg-gray-100 hover:bg-gray-200 transition-colors"
                            >
                                Reset
                            </button>
                            <button
                                onClick={handleApply}
                                className="flex-1 py-4 rounded-2xl font-black text-white gradient-primary shadow-xl hover:scale-105 transition-transform"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export const defaultFilters: DiscoveryFilters = {
    minAge: 18,
    maxAge: 60,
    denomination: 'Any',
    maxDistance: 100,
    relationshipGoal: 'Any',
    hasPhotos: false,
    isVerified: false
};
