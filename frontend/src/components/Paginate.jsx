import React from 'react';
import { Link } from 'react-router-dom';

const Paginate = ({ pages, page, isAdmin = false, keyword = '', category = 'All' }) => {
    if (pages <= 1) return null;

    const getBaseUrl = () => {
        if (isAdmin) return '/admin/productlist';
        return '/shop';
    };

    const getUrl = (p) => {
        const baseUrl = getBaseUrl();
        const params = new URLSearchParams();
        if (keyword) params.append('keyword', keyword);
        if (category && category !== 'All') params.append('category', category);
        params.append('pageNumber', p);
        return `${baseUrl}?${params.toString()}`;
    };

    return (
        <div className="flex justify-center mt-8">
            <nav className="flex items-center space-x-2">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <Link
                        key={p}
                        to={getUrl(p)}
                        className={`px-4 py-2 rounded border ${p === page
                                ? 'bg-primary text-white border-primary'
                                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50 transition'
                            }`}
                    >
                        {p}
                    </Link>
                ))}
            </nav>
        </div>
    );
};

export default Paginate;
