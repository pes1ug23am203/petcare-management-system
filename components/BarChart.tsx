import React from 'react';

interface BarChartProps {
    data: { name: string; value: number }[];
    title: string;
    unit?: string;
}

const BarChart: React.FC<BarChartProps> = ({ data, title, unit = '' }) => {
    const maxValue = Math.max(...data.map(d => d.value), 0);

    return (
        <div className="bg-white dark:bg-slate-700/50 p-6 rounded-lg shadow-md">
            <h3 className="font-bold mb-4 text-gray-800 dark:text-gray-200">{title}</h3>
            {data.length > 0 ? (
                <div className="space-y-3">
                    {data.map(item => (
                        <div key={item.name} className="flex items-center group">
                            <span className="w-28 text-sm text-gray-600 dark:text-gray-300 truncate" title={item.name}>{item.name}</span>
                            <div className="flex-1 bg-gray-200 dark:bg-slate-600 rounded-full h-5 relative">
                                <div 
                                    className="bg-primary-500 h-5 rounded-full transition-all duration-500" 
                                    style={{ width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%` }}
                                ></div>
                            </div>
                            <span className="w-20 text-right text-sm font-semibold text-gray-700 dark:text-gray-200">{unit}{item.value.toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No data available.</p>
            )}
        </div>
    );
};

export default BarChart;
