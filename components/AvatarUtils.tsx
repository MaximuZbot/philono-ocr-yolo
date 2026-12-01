
import React from 'react';

// Preset Definitions with Gradients
export const AVATAR_PRESETS = [
    { id: 'cosmos', bg: 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500', icon: '🪐' },
    { id: 'cyber', bg: 'bg-gradient-to-r from-cyan-500 to-blue-600', icon: '🤖' },
    { id: 'inferno', bg: 'bg-gradient-to-bl from-red-500 via-orange-500 to-yellow-500', icon: '🔥' },
    { id: 'toxic', bg: 'bg-gradient-to-br from-lime-400 to-green-600', icon: '☣️' },
    { id: 'royal', bg: 'bg-gradient-to-tr from-amber-200 via-yellow-400 to-amber-600', icon: '👑' },
    { id: 'oceanic', bg: 'bg-gradient-to-t from-sky-400 to-indigo-900', icon: '🌊' },
    { id: 'midnight', bg: 'bg-gradient-to-b from-gray-900 to-gray-600', icon: '🌚' },
    { id: 'glitch', bg: 'bg-gradient-to-tr from-fuchsia-600 to-purple-600', icon: '👾' },
    { id: 'nature', bg: 'bg-gradient-to-br from-emerald-500 to-teal-700', icon: '🌿' },
    { id: 'ninja', bg: 'bg-gradient-to-br from-stone-500 to-stone-900', icon: '🥷' },
    { id: 'electric', bg: 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500', icon: '⚡' },
    { id: 'pixel', bg: 'bg-gradient-to-bl from-indigo-900 via-indigo-400 to-indigo-900', icon: '💾' },
    { id: 'cat', bg: 'bg-gradient-to-r from-pink-300 via-purple-300 to-indigo-400', icon: '😺' },
    { id: 'skull', bg: 'bg-gradient-to-br from-gray-800 via-gray-900 to-black', icon: '💀' },
    { id: 'alien', bg: 'bg-gradient-to-tr from-green-300 via-green-500 to-green-700', icon: '👽' },
    { id: 'ghost', bg: 'bg-gradient-to-b from-gray-400 to-gray-600', icon: '👻' },
    { id: 'dragon', bg: 'bg-gradient-to-r from-red-600 to-rose-900', icon: '🐉' },
    { id: 'diamond', bg: 'bg-gradient-to-br from-cyan-300 to-blue-500', icon: '💎' },
];

export const DEFAULT_AVATAR = 'cosmos';
export const GUEST_AVATAR = 'ghost';

interface UserAvatarProps {
    avatarId?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
    className?: string;
}

const getSizeClasses = (size: string) => {
    switch(size) {
        case 'sm': return 'w-8 h-8 text-sm';
        case 'md': return 'w-12 h-12 text-xl';
        case 'lg': return 'w-16 h-16 text-2xl';
        case 'xl': return 'w-24 h-24 text-4xl';
        case '2xl': return 'w-32 h-32 text-6xl';
        case '3xl': return 'w-40 h-40 text-7xl';
        default: return 'w-12 h-12 text-xl';
    }
};

export const UserAvatar: React.FC<UserAvatarProps> = ({ avatarId, size = 'md', className = '' }) => {
    // Find preset or fallback to default
    const preset = AVATAR_PRESETS.find(p => p.id === avatarId) || AVATAR_PRESETS[0];
    
    // Check if it's strictly the guest ID and ensure it exists in presets, else fallback
    const displayPreset = avatarId === 'guest' 
        ? (AVATAR_PRESETS.find(p => p.id === GUEST_AVATAR) || preset)
        : preset;

    return (
        <div 
            className={`
                ${getSizeClasses(size)} 
                ${displayPreset.bg} 
                rounded-full flex items-center justify-center 
                shadow-inner border border-white/10 select-none
                ${className}
            `}
        >
            <span className="drop-shadow-md filter">{displayPreset.icon}</span>
        </div>
    );
};
