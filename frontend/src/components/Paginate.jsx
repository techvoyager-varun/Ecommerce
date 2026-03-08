import React from 'react';
import { Link } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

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
        <div className="flex justify-center mt-10">
            <nav className="flex items-center space-x-1.5">
                {/* Previous button */}
                <Link
                    to={page > 1 ? getUrl(page - 1) : '#'}
                    className={`flex items-center justify-center w-9 h-9 rounded-lg border text-sm transition-all duration-200 ${page <= 1
                            ? 'border-border text-text-muted cursor-not-allowed opacity-50'
                            : 'border-border text-text-secondary hover:border-primary hover:text-primary hover:bg-primary/5'
                        }`}
                    onClick={(e) => page <= 1 && e.preventDefault()}
                >
                    <FaChevronLeft className="text-xs" />
                </Link>

                {/* Page numbers */}
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <Link
                        key={p}
                        to={getUrl(p)}
                        className={`flex items-center justify-center w-9 h-9 rounded-lg border text-sm font-medium transition-all duration-200 ${p === page
                                ? 'bg-primary text-white border-primary shadow-sm'
                                : 'border-border text-text-secondary hover:border-primary hover:text-primary hover:bg-primary/5 bg-white'
                            }`}
                    >
                        {p}
                    </Link>
                ))}

                {/* Next button */}
                <Link
                    to={page < pages ? getUrl(page + 1) : '#'}
                    className={`flex items-center justify-center w-9 h-9 rounded-lg border text-sm transition-all duration-200 ${page >= pages
                            ? 'border-border text-text-muted cursor-not-allowed opacity-50'
                            : 'border-border text-text-secondary hover:border-primary hover:text-primary hover:bg-primary/5'
                        }`}
                    onClick={(e) => page >= pages && e.preventDefault()}
                >
                    <FaChevronRight className="text-xs" />
                </Link>
            </nav>
        </div>
    );
};

export default Paginate;
