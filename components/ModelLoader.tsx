import React from 'react';

interface ModelLoaderProps {
    modelName: string;
    status: 'loading' | 'ready' | 'error';
}

const ModelLoader: React.FC<ModelLoaderProps> = ({ modelName, status }) => {
    const getStatusColor = () => {
        switch (status) {
            case 'loading':
                return 'text-yellow-400';
            case 'ready':
                return 'text-green-400';
            case 'error':
                return 'text-red-400';
            default:
                return 'text-gray-400';
        }
    };

    return (
        <div className="text-xs text-center text-gray-500 mt-4">
            <span>{modelName} Status: </span>
            <span className={`font-semibold ${getStatusColor()}`}>{status.toUpperCase()}</span>
        </div>
    );
};

export default ModelLoader;
