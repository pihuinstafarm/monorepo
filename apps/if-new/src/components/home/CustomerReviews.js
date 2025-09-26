import React from 'react';

const CustomerReviews = () => {
    const reviews = [
        {
            text: "A perfect weekend escape! Booking was seamless, and the farmhouse was beautiful",
            author: "Sushant Ginde",
            rating: 5
        },
        {
            text: "We wanted a private space for our family reunion, and InstaFarm helped us find the perfect farmhouse the kids .",
            author: "Shivani K.",
            rating: 5
        },
        {
            text: "We wanted a private space for our family reunion, and InstaFarm helped us find the perfect farmhouse. The kids had a blast, and the adults loved the serene atmosphere. It felt like a mini vacation without traveling too far!",
            author: "Salman khan",
            rating: 5
        },
        {
            text: "Booked a farmhouse for my friend's birthday party, and it was an unforgettable experience! The place was spacious, well-equipped, and away from the city hustle. InstaFarm made the whole process so easy. Highly recommend! Will definitely use InstaFarm again! Highly recommend it!",
            author: "Shivani K.",
            rating: 5
        },
        {
            text: "As a farmhouse owner, I was struggling to find the right audience for my property. InstaFarm not only gave me a platform to list but also helped me attract the right guests. The dashboard is user-friendly, and payments are timely. A game-changer for farmhouse owners!It felt like a mini vacation without traveling too far! Highly recommend it!",
            author: "Ananya S., Secunderabad",
            rating: 5
        },
        {
            text: "I was looking for a peaceful getaway near Hyderabad, and InstaFarm made it so easy! The farmhouse we booked was clean, well-maintained, and surrounded by nature. Booking was seamless, and the host was super accommodating.",
            author: "Rushikesh veer",
            rating: 5
        },
        {
            text: "As a farmhouse owner, I was struggling to find the right audience for my property. InstaFarm not only gave me a platform to list but also helped me attract the right guests. The dashboard is user-friendly, and payments are timely.",
            author: "Shubham",
            rating: 5
        },
        {
            text: "Ideal for family outings! The kids had a blast, and we loved the peaceful vibe a pet-friendly stay! My dog had the best time running around freely right guests effortlessly.",
            author: "Rahul M.",
            rating: 5
        },
        {
            text: "A perfect weekend escape! Booking was seamless, and the farmhouse was beautiful",
            author: "Sushant Ginde",
            rating: 5
        },
        {
            text: "Ideal for family outings! The kids had a blast, and we loved the peaceful vibe a pet-friendly stay! My dog had the best time running around freely right",
            author: "Shubham",
            rating: 5
        },
        {
            text: "We wanted a private space for our family reunion, and InstaFarm helped us find the perfect farmhouse the kids",
            author: "Rahul M.",
            rating: 5
        }
    ];

    return (
        <section className="py-24 bg-white">
            <div className=" mx-32 mx-auto">
                <h2 className="text-4xl text-center mb-4 text-7xl text-gray-800">Our Guests Said It Best</h2>
                <p className="text-gray-600 text-center text-2xl">
                    Don&apos;t just take our word for it — see what folks loved
                </p>
                <p className="text-gray-600 text-center mb-16 text-2xl">
                    about their farmhouse escape.
                </p>

                <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 sm:gap-5 lg:gap-6">
                    {reviews.map((review, index) => (
                        <div
                            key={index}
                            className={`break-inside-avoid bg-white border border-gray-200 rounded-lg p-6 mb-4 sm:mb-5 lg:mb-6 shadow-sm hover:shadow-md transition-shadow duration-200 ${index % 4 === 1 ? 'mt-8' :
                                    index % 4 === 2 ? 'mt-12' :
                                        index % 4 === 3 ? 'mt-4' : ''
                                }`}
                        >
                            {/* Star Rating */}
                            <div className="flex mb-4">
                                {[...Array(review.rating)].map((_, i) => (
                                    <span key={i} className="text-yellow-400 text-lg">⭐</span>
                                ))}
                            </div>

                            {/* Review Text */}
                            <p className="text-gray-700 mb-6 leading-relaxed text-base font-normal">
                                &quot;{review.text}&quot;
                            </p>

                            {/* Author */}
                            <div className="flex items-center">
                                <div className="w-10 h-10 bg-gray-300 rounded-full mr-3 flex-shrink-0"></div>
                                <span className="font-medium text-gray-900 text-base">{review.author}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CustomerReviews;