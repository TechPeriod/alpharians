import React from 'react';
import { ShieldCheck, Sparkles, Church, BookOpen, Globe } from 'lucide-react';

export type BadgeType = 'verified' | 'prayerful' | 'leader' | 'scholar' | 'missionary';

export const Badge: React.FC<{ type: BadgeType; size?: 'sm' | 'md' }> = ({ type, size = 'md' }) => {
    const badgeMap: Record<BadgeType, { icon: any; color: string; label: string; bgColor: string; borderColor: string }> = {
        verified: {
            icon: ShieldCheck,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-100',
            label: 'Verified Soul'
        },
        prayerful: {
            icon: Sparkles,
            color: 'text-amber-600',
            bgColor: 'bg-amber-50',
            borderColor: 'border-amber-100',
            label: 'Most Prayerful'
        },
        leader: {
            icon: Church,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            borderColor: 'border-purple-100',
            label: 'Community Leader'
        },
        scholar: {
            icon: BookOpen,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50',
            borderColor: 'border-emerald-100',
            label: 'Bible Scholar'
        },
        missionary: {
            icon: Globe,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50',
            borderColor: 'border-indigo-100',
            label: 'Global Missionary'
        }
    };

    const config = badgeMap[type];

    if (!config) {
        return null;
    }

    const Icon = config.icon;

    if (size === 'sm') {
        return (
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border ${config.bgColor} ${config.borderColor} ${config.color} shadow-sm`}>
                <Icon className="w-3.5 h-3.5" />
                <span className="text-[10px] font-black uppercase tracking-wider">{config.label}</span>
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-2.5 px-4 py-2 rounded-2xl border ${config.bgColor} ${config.borderColor} ${config.color} shadow-sm group hover:scale-105 transition-transform cursor-default`}>
            <Icon className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="text-xs font-black uppercase tracking-[0.1em]">{config.label}</span>
        </div>
    );
};
