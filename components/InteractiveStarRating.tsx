import React, { useState } from 'react';

interface InteractiveStarRatingProps {
    rating: number;
    onRatingChange: (rating: number) => void;
}

const InteractiveStarRating: React.FC<InteractiveStarRatingProps> = ({ rating, onRatingChange }) => {
    const [hoverRating, setHoverRating] = useState(0);

    return (
        <div className="flex items-center">
            {[...Array(5)].map((_, i) => {
                const starValue = i + 1;
                return (
                    <button
                        type="button"
                        key={i}
                        className={`text-2xl transition-colors ${
                            starValue <= (hoverRating || rating) ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                        onClick={() => onRatingChange(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                    >
                        ★
                    </button>
                );
            })}
        </div>
    );
};

export default InteractiveStarRating;
