function Carousel() {
   
    
    async function getAllCarousels() {
        console.log('=== CAROUSEL SERVICE DEBUG ===');
        console.log('Fetching from URL:', process.env.NEXT_PUBLIC_DEV_BASE_URL + '/api/carousel');
        
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/carousel`, {
            method: 'GET',
            headers: {
            'Content-Type': 'application/json',
            'X-App-Type': 'main'
            }
        })
        
        console.log('Response status:', res.status);
        console.log('Response ok:', res.ok);
        
        const jsonData = await res.json();
        console.log('API Response:', jsonData);
        console.log('=== END CAROUSEL SERVICE DEBUG ===');
        
        return jsonData;
    }
    async function SearchCarousel(payload) {
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/carousel/paginate`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }
    
  
   
    return { getAllCarousels ,SearchCarousel}
}


export default Carousel
