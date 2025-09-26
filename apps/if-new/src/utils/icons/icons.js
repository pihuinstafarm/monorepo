
// ===================================================================
// AnimatedHamburgerIcon 
// ===================================================================
export const AnimatedHamburgerIcon = ({ isOpen }) => {
    return (
        <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            {/* Top bar of the hamburger */}
            <path
                d="M3 6H21"
                stroke="#344054"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-300 ease-in-out"
                style={{
                    transformOrigin: 'center',
                    transform: isOpen ? 'translateY(6px) rotate(45deg)' : 'none',
                }}
            />
            {/* Middle bar of the hamburger */}
            <path
                d="M3 12H21"
                stroke="#344054"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-opacity duration-300 ease-in-out"
                style={{ opacity: isOpen ? 0 : 1 }}
            />
            {/* Bottom bar of the hamburger */}
            <path
                d="M3 18H21"
                stroke="#344054"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-300 ease-in-out"
                style={{
                    transformOrigin: 'center',
                    transform: isOpen ? 'translateY(-6px) rotate(-45deg)' : 'none',
                }}
            />
        </svg>
    );
};
export const ActiveArrowIcon = () => (
    <svg width="25" height="23" viewBox="0 0 25 23" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9.91602 5.5L16.208 11.5L9.91602 17.5" stroke="#0C8D73" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

export const LoginArrowIcon = () => (
    <svg width="18" height="16" viewBox="0 0 18 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M1 8H17M17 8L10.25 1M17 8L10.25 15" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);