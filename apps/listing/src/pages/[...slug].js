import React from 'react'
import {
    authServices,
    settingsServices,
    propertiesServices,
    locationsSerivces,
    cmsServices,
} from 'utils/services'

// Import components directly to avoid build issues
import LocationPage from 'components/LocationPage'
import PropertyPage from 'components/PropertyPage'
import CMSPage from 'components/CMSPage'

/**
 * Helper function to generate clean, URL-friendly slugs.
 * This avoids repeating the same logic and makes the code cleaner.
 * @param {string} str The input string.
 * @returns {string} The sanitized slug.
*/

export async function getStaticPaths() {
    console.log('🚀 BUILD: Starting static path generation...')
    try {
        // 1. Get all paths for Location Listing Pages
        // URL structure: /[state]/[city]/[area]
        console.log('📍 BUILD: Fetching location data...')
        const areaData = await locationsSerivces.getAllArea()
        console.log('📍 BUILD: Found', areaData?.length || 0, 'locations')
        
        if (!areaData || !Array.isArray(areaData)) {
            console.error('❌ BUILD ERROR: Area data is invalid:', areaData)
            return { paths: [], fallback: 'blocking' }
        }
        
        const locationPaths = areaData
            .filter((area) => {
                // Filter out areas with missing critical data
                if (!area.slug) {
                    console.warn('⚠️ BUILD WARNING: Skipping area with missing slug:', area.id)
                    return false
                }
                return true
            })
            .map((area) => ({
                params: {
                    // Note: This generates URLs like /telangana/hyderabad/shamshabad
                    // If you want /telangana/hyderabad/farmhouses-in-shamshabad, you would modify area.slug here.
                    // For example: slug: [area.state_slug, area.city_name.toLowerCase(), `farmhouses-in-${area.slug}`]
                    slug: [
                        area.stateSlug || 'telangana',
                        area.citySlug || 'hyderabad',
                        area.slug, // Assuming area.slug is already in the desired format
                    ],
                },
            }))
        // 2. Get all paths for Individual Property Pages
        // URL structure: /[city]/[area]/[property-slug].html
        console.log('🏠 BUILD: Fetching property data...')
        const payload = {
            pageNumber: 1,
            totalPages: 0,
            LastDocument: false,
            moveTo: false,
            perPage: 100, // Reduced from 1000 to prevent timeout
            orderBy: 'weight',
            searchBy: '',
            searchKey: '',
            attributes: 'plans,slug,type,address_details',
        }
        const dataList = await propertiesServices.getAllProperties(payload)
        console.log('🏠 BUILD: Found', dataList?.length || 0, 'properties')

        if (!dataList || !Array.isArray(dataList)) {
            console.error('❌ BUILD ERROR: Property data list is empty or not an array in getStaticPaths.')
            // Return only location paths if properties fetch fails
            return {
                paths: locationPaths,
                fallback: false,
            }
        }

        const propertyPaths = dataList
            .filter((post) => {
                // Filter out properties with missing critical data
                if (!post.slug) {
                    console.warn('⚠️ BUILD WARNING: Skipping property with missing slug:', post.id)
                    return false
                }
                if (!post.address_details?.city_name || !post.address_details?.area_name) {
                    console.warn('⚠️ BUILD WARNING: Skipping property with incomplete address:', {
                        slug: post.slug,
                        property_id: post.id,
                        city_name: post.address_details?.city_name,
                        area_name: post.address_details?.area_name
                    })
                    return false
                }
                return true
            })
            .map((post) => {
                const cityName = post.address_details.city_name.toLowerCase()
                const areaName = post.address_details.area_name.toLowerCase()
                const propertySlug = post.slug.toLowerCase()
                
                // Ensure all path segments are valid
                if (!cityName || !areaName || !propertySlug) {
                    console.warn('⚠️ BUILD WARNING: Skipping property with invalid path segments:', {
                        slug: post.slug,
                        cityName,
                        areaName,
                        propertySlug
                    })
                    return null
                }
                
                return {
                    params: {
                        slug: [cityName, areaName, `${propertySlug}.html`],
                    },
                }
            })
            .filter(Boolean) // Remove null entries
        
        // // 3. Get all paths for Individual CMS Pages
        // // URL structure : /[cms-slug]
        // console.log('📄 BUILD: Fetching CMS pages...')
        // let cmsPages = await cmsServices.getAllPages()
        // console.log('📄 BUILD: Found', cmsPages?.length || 0, 'CMS pages')
        
        // if (!cmsPages || !Array.isArray(cmsPages)) {
        //     console.error('❌ BUILD ERROR: CMS pages data is invalid:', cmsPages)
        //     cmsPages = []
        // }
        
        // const cmsPaths = cmsPages
        //     .filter((page) => {
        //         // Filter out pages with missing slugs
        //         if (!page.slug) {
        //             console.warn('⚠️ BUILD WARNING: Skipping CMS page with missing slug:', page.id)
        //             return false
        //         }
        //         return true
        //     })
        //     .map((page) => ({
        //         params: { slug: [page.slug] },
        //     }))

        // 4. Combine both sets of paths
        // const paths = [...locationPaths, ...propertyPaths, ...cmsPaths]
        const paths = [...locationPaths, ...propertyPaths]
        console.log('✅ BUILD SUCCESS: Generated', paths.length, 'total paths')
        // console.log('   📍 Locations:', locationPaths.length)
        // console.log('   🏠 Properties:', propertyPaths.length) 
        // console.log('   📄 CMS Pages:', cmsPaths.length)

        // Validate that all paths are properly formatted
        const validPaths = paths.filter(path => {
            if (!path || !path.params || !path.params.slug) {
                console.warn('⚠️ BUILD WARNING: Invalid path structure:', path)
                return false
            }
            if (!Array.isArray(path.params.slug)) {
                console.warn('⚠️ BUILD WARNING: Slug is not an array:', path.params.slug)
                return false
            }
            return true
        })

        console.log('✅ BUILD SUCCESS: Generated', validPaths.length, 'valid paths (filtered from', paths.length, 'total)')
        // console.log('   📍 Locations:', locationPaths.length)
        // console.log('   🏠 Properties:', propertyPaths.length) 
        // console.log('   📄 CMS Pages:', cmsPaths.length)
        
        // Print all generated paths for debugging
        console.log('\n🔍 ALL GENERATED PATHS:')
        validPaths.forEach((path, index) => {
            const url = '/' + path.params.slug.join('/')
            console.log(`${index + 1}. ${url} (from [...slug].js)`)
        })
        console.log('🔍 END OF PATHS LIST\n')

        return {
            paths: validPaths,
            fallback: false,
        }
    }
    catch (error) {
        console.error('❌ BUILD ERROR: Critical error in getStaticPaths:', error)
        console.error('❌ BUILD ERROR: Error stack:', error.stack)
        return {
            paths: [],
            fallback: false,
        }
    }
}

export async function getStaticProps({ params }) {
    const { slug } = params // slug is an array of URL parts
    
    // DEBUG: URL building process
    const fullUrl = '/' + slug.join('/');
    console.log(`🔀 BUILD START: ${fullUrl} (from [...slug].js)`);

    try {

        //---- CONDITION 1: Get all paths for Individual CMS Pages (e.g. /[cms-slug]) ----
        // if (slug.length === 1) {
        //     const [cmsSlug] = slug;
        //     let searchPayload = {
        //         pageNumber: 1,
        //         totalPages: 0,
        //         LastDocument: false,
        //         moveTo: false,
        //         perPage: 1,
        //         orderBy: '',
        //         searchBy: 'slug',
        //         searchKey: cmsSlug,
        //     }
        //     let pageData = await cmsServices.SearchPage(searchPayload)

        //     // CRITICAL FIX: Check if the page exists AND the slug matches exactly
        //     if (!pageData || pageData.length === 0) {
        //         console.log(`❌ BUILD FAILED: ${fullUrl} (CMS page not found)`)
        //         return { notFound: true }
        //     }

        //     // // Additional validation: Ensure exact slug match
        //     const exactMatch = pageData[0].slug === cmsSlug ? true : false;
        //     if (!exactMatch) {
        //         console.log(`❌ BUILD FAILED: ${fullUrl} (CMS slug mismatch: expected '${cmsSlug}', got '${pageData[0].slug}')`)
        //         return { notFound: true }
        //     }

        //     let siteSettings = await settingsServices.getSettings()
        //     console.log(`✅ BUILD SUCCESS: ${fullUrl} (CMS page)`)
        //     return { 
        //         props: { 
        //             pageType: 'cms',
        //             siteSettings, 
        //             pageData,
        //         } 
        //     }
        // }

        // ---- CONDITION 2: Individual Property Page (e.g., /hyderabad/shamshabad/farm-houses/my-property.html) ----
        if (slug[slug.length - 1].endsWith('.html')) {
            // The actual property slug is the last part of the URL, without '.html'
            const propertySlug = slug[slug.length - 1].replace('.html', '')

            if (!propertySlug) {
                console.log(`❌ BUILD FAILED: ${fullUrl} (No propertySlug found)`)
                return { notFound: true }
            }

            const payload = {
                pageNumber: 1,
                totalPages: 0,
                LastDocument: false,
                moveTo: false,
                perPage: 1,
                orderBy: 'weight',
                searchBy: 'slug',
                searchKey: propertySlug,
            }
            const propertyDetails = await propertiesServices.getAllProperties(payload)

            if (!propertyDetails || propertyDetails.length === 0) {
                console.log(`❌ BUILD FAILED: ${fullUrl} (No properties found for slug: ${propertySlug})`)
                return { notFound: true }
            }

            // CRITICAL FIX: Ensure exact slug match
            const exactPropertyMatch = propertyDetails.find(property => property.slug === propertySlug)
            
            if (!exactPropertyMatch) {
                console.log(`❌ BUILD FAILED: ${fullUrl} (No exact property match found for slug: ${propertySlug})`)
                return { notFound: true }
            }

            // Additional validation: Check if the URL structure matches the property's actual location
            if (slug.length >= 3) {
                const urlCitySlug = slug[slug.length - 3]
                const urlAreaSlug = slug[slug.length - 2]
                
                const propertyCity = exactPropertyMatch.address_details?.city_name?.toLowerCase()
                const propertyArea = exactPropertyMatch.address_details?.area_name?.toLowerCase()
                
                // Validate that the URL structure matches the property's actual location
                if (propertyCity && propertyCity !== urlCitySlug) {
                    console.log('❌ BUILD ERROR: City mismatch for', propertySlug, '- URL:', urlCitySlug, 'vs Property:', propertyCity)
                    return { notFound: true }
                }
                if (propertyArea && propertyArea !== urlAreaSlug) {
                    console.log('❌ BUILD ERROR: Area mismatch for', propertySlug, '- URL:', urlAreaSlug, 'vs Property:', propertyArea)
                    return { notFound: true }
                }
            }

            let siteSettings = await settingsServices.getSettings()
            console.log(`✅ BUILD SUCCESS: ${fullUrl} (Property page)`)
            return {
                props: {
                    pageType: 'property',
                    siteSettings,
                    propertyDetail: exactPropertyMatch,
                },
            }
        }

        // ---- CONDITION 3: Location Listing Page (e.g., /telangana/hyderabad/shamshabad) ----
        if (slug.length === 3) {
            const [stateSlug, citySlug, areaSlug] = slug

            // Fetch area details to confirm it's a valid location page
            const areaPayload = {
                pageNumber: 1,
                perPage: 1,
                searchBy: 'slug',
                searchKey: areaSlug,
            }
            console.log(`🔍 RUNTIME DEBUG: Searching for area with slug: "${areaSlug}"`);
            // console.log(`🔍 RUNTIME DEBUG: Search payload:`, areaPayload);
            
            const areaDetails = await locationsSerivces.SearchAreas(areaPayload)
            
            // console.log(`🔍 RUNTIME DEBUG: SearchAreas response:`, areaDetails);
            // console.log(`🔍 RUNTIME DEBUG: Response type:`, typeof areaDetails);
            // console.log(`🔍 RUNTIME DEBUG: Is array:`, Array.isArray(areaDetails));
            // console.log(`🔍 RUNTIME DEBUG: Response length:`, areaDetails?.length);
            
            // If no area is found for this slug, it's a 404
            if (!areaDetails || areaDetails.length === 0) {
                console.log(`❌ RUNTIME ERROR: No area found for slug "${areaSlug}"`);
                console.log(`❌ RUNTIME ERROR: Full URL was: ${fullUrl}`);
                return { notFound: true }
            }
            // CRITICAL FIX: Ensure exact slug match and validate state/city structure
            const exactAreaMatch = (areaDetails[0].slug===areaSlug) ? true : false;
            if (!exactAreaMatch) {
                return { notFound: true }
            }
            
            // Additional validation: Check if state and city slugs match the area's data
            const areaStateSlug = areaDetails[0].stateSlug?.toLowerCase() || 'telangana';
            const areaCitySlug = areaDetails[0].citySlug?.toLowerCase() || 'hyderabad';
            
            if (areaStateSlug !== stateSlug || areaCitySlug !== citySlug) {
                return { notFound: true }
            }

            // Fetch all properties for this area
            const searchPayload = {
                pageNumber: 1,
                perPage: 500, // Fetch a good number of properties for the list page
                orderBy: 'weight',
                searchBy: 'address_details.area_slug',
                searchKey: areaSlug,
                attributes:
                    'plans,name,property_code_name,slug,max_guest_count,address_details,price_detail,caretaker,featured_image,type,bedroom_count,rooms,check_in_time,check_out_time,max_guest_count,bathroom_count,amenities,faqs,meta_url,meta_description,manager',
            }
            const dataList = await propertiesServices.getAllProperties(searchPayload)
            const siteSettings = await settingsServices.getSettings()
            console.log(`✅ BUILD SUCCESS: ${fullUrl} (Location page)`)

            return {
                props: {
                    pageType: 'location',
                    siteSettings,
                    dataList: dataList || [],
                    areaDetails,
                    citySlug,
                    areaSlug,
                },
            }
        }
        
        // If slug length doesn't match any condition, return 404
        console.log(`❌ BUILD FAILED: ${fullUrl} (No matching condition - slug length: ${slug.length})`)
        return { notFound: true }
    } catch (error) {
        console.error('❌ BUILD ERROR: Error in getStaticProps for slug:', slug, error)
        console.error('❌ BUILD ERROR: Error stack:', error.stack)
        return { notFound: true }
    }
}

// The main component that decides which page to render
export default function CatchAllPage(props) {
    const { pageType } = props

    if (pageType === 'location') {
        return <LocationPage {...props} />
    }

    if (pageType === 'property') {
        return <PropertyPage {...props} />
    }

    if (pageType === 'cms') {
        // Render CMS page component here
        return <CMSPage {...props}/>
    }

    // Fallback in case pageType is not defined, though getStaticProps should prevent this.
    return <div>Page not found.</div>
}



// import React from 'react'
// import {
//     authServices,
//     settingsServices,
//     propertiesServices,
//     locationsSerivces,
//     cmsServices,
// } from 'utils/services'

// // Import components directly to avoid build issues
// import LocationPage from 'components/LocationPage'
// import PropertyPage from 'components/PropertyPage'
// import CMSPage from 'components/CMSPage'

// /**
//  * Helper function to generate clean, URL-friendly slugs.
//  * This avoids repeating the same logic and makes the code cleaner.
//  * @param {string} str The input string.
//  * @returns {string} The sanitized slug.
// */

// // ⚠️ COMMENTING OUT STATIC PATHS (they were too heavy for build)
// // export async function getStaticPaths() {
// //   ...
// //   return { paths: validPaths, fallback: false }
// // }

// // ✅ SWITCH TO SSR to avoid build crash
// export async function getServerSideProps({ params }) {
//     const { slug } = params // slug is an array of URL parts

//     try {
//         //---- CONDITION 1: CMS Page (e.g. /[cms-slug]) ----
//         if (slug.length === 1) {
//             const [cmsSlug] = slug;
//             let searchPayload = {
//                 pageNumber: 1,
//                 perPage: 1,
//                 searchBy: 'slug',
//                 searchKey: cmsSlug,
//             }
//             let pageData = await cmsServices.SearchPage(searchPayload)

//             if (!pageData || pageData.length === 0) {
//                 return { notFound: true }
//             }

//             const exactMatch = pageData[0].slug === cmsSlug ? true : false;
//             if (!exactMatch) {
//                 return { notFound: true }
//             }

//             let siteSettings = await settingsServices.getSettings()
//             return {
//                 props: {
//                     pageType: 'cms',
//                     siteSettings,
//                     // ⚠️ original returned full pageData (large)
//                     // pageData,
//                     pageData: [{ id: pageData[0].id, slug: pageData[0].slug, title: pageData[0].title }],
//                 }
//             }
//         }

//         // ---- CONDITION 2: Property Page (/city/area/slug.html) ----
//         if (slug[slug.length - 1].endsWith('.html')) {
//             const propertySlug = slug[slug.length - 1].replace('.html', '')

//             if (!propertySlug) return { notFound: true }

//             const payload = {
//                 pageNumber: 1,
//                 perPage: 1,
//                 searchBy: 'slug',
//                 searchKey: propertySlug,
//             }
//             const propertyDetails = await propertiesServices.getAllProperties(payload)

//             if (!propertyDetails || propertyDetails.length === 0) return { notFound: true }

//             const exactPropertyMatch = propertyDetails.find(property => property.slug === propertySlug)
//             if (!exactPropertyMatch) return { notFound: true }

//             if (slug.length >= 3) {
//                 const urlCitySlug = slug[slug.length - 3]
//                 const urlAreaSlug = slug[slug.length - 2]
//                 const propertyCity = exactPropertyMatch.address_details?.city_name?.toLowerCase()
//                 const propertyArea = exactPropertyMatch.address_details?.area_name?.toLowerCase()

//                 if (propertyCity && propertyCity !== urlCitySlug) return { notFound: true }
//                 if (propertyArea && propertyArea !== urlAreaSlug) return { notFound: true }
//             }

//             const siteSettings = await settingsServices.getSettings()

//             return {
//                 props: {
//                     pageType: 'property',
//                     siteSettings,
//                     // ⚠️ original: propertyDetail: exactPropertyMatch,  (huge)
//                     propertyDetail: {
//                         id: exactPropertyMatch.id,
//                         slug: exactPropertyMatch.slug,
//                         name: exactPropertyMatch.name,
//                         featured_image: exactPropertyMatch.featured_image,
//                         price_detail: exactPropertyMatch.price_detail,
//                         address_details: exactPropertyMatch.address_details,
//                     },
//                 },
//             }
//         }

//         // ---- CONDITION 3: Location Page (/state/city/area) ----
//         if (slug.length === 3) {
//             const [stateSlug, citySlug, areaSlug] = slug
//             const areaPayload = {
//                 pageNumber: 1,
//                 perPage: 1,
//                 searchBy: 'slug',
//                 searchKey: areaSlug,
//             }
//             const areaDetails = await locationsSerivces.SearchAreas(areaPayload)

//             if (!areaDetails || areaDetails.length === 0) return { notFound: true }
//             const exactAreaMatch = (areaDetails[0].slug === areaSlug)
//             if (!exactAreaMatch) return { notFound: true }

//             const areaStateSlug = areaDetails[0].state_name?.toLowerCase() || 'telangana';
//             const areaCitySlug = areaDetails[0].city_name?.toLowerCase() || 'hyderabad';
//             if (areaStateSlug !== stateSlug || areaCitySlug !== citySlug) return { notFound: true }

//             // ⚠️ original: perPage: 500 (huge) → trim down
//             const searchPayload = {
//                 pageNumber: 1,
//                 perPage: 20, // reduce payload size
//                 orderBy: 'weight',
//                 searchBy: 'address_details.area_slug',
//                 searchKey: areaSlug,
//                 attributes: 'name,slug,featured_image,address_details,price_detail'
//             }
//             const dataList = await propertiesServices.getAllProperties(searchPayload)
//             const siteSettings = await settingsServices.getSettings()

//             return {
//                 props: {
//                     pageType: 'location',
//                     siteSettings,
//                     // ⚠️ original: dataList: dataList || [] (big)
//                     dataList: (dataList || []).map(d => ({
//                         id: d.id,
//                         slug: d.slug,
//                         name: d.name,
//                         featured_image: d.featured_image,
//                         price_detail: d.price_detail,
//                         address_details: d.address_details,
//                     })),
//                     areaDetails,
//                     citySlug,
//                     areaSlug,
//                 },
//             }
//         }

//         return { notFound: true }
//     } catch (error) {
//         console.error('❌ BUILD ERROR: Error in getServerSideProps for slug:', slug, error)
//         return { notFound: true }
//     }
// }

// // The main component that decides which page to render
// export default function CatchAllPage(props) {
//     const { pageType } = props

//     if (pageType === 'location') {
//         return <LocationPage {...props} />
//     }

//     if (pageType === 'property') {
//         return <PropertyPage {...props} />
//     }

//     if (pageType === 'cms') {
//         return <CMSPage {...props}/>
//     }

//     return <div>Page not found.</div>
// }
