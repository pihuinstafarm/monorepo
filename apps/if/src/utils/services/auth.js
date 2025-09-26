function Auth() {
   
    async function isRegisterd(payload) {
        
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/is_registerd`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    async function getOTP(payload) {
        
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/get_otp`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    async function confirmOtp(payload) {
        
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/validate_auth`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    async function registerUser(payload) {
        
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/register`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    
    async function logoutUser(payload) {
        
        const token = localStorage.getItem('token')
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/logout_auth`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    


    async function getProfile() {
        
        const documentId = localStorage.getItem('documentId')
        const token = localStorage.getItem('token')
        
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/profile/`+documentId, {
            method: 'GET',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-App-Type': 'main'
            }
        })
        return await res.json()
    }

    

    
    async function updateProfile(payload) {
        const documentId = localStorage.getItem('documentId')
        const token = localStorage.getItem('token')
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/profile/`+documentId, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    async function addItemToFavorite(payload) {
        const documentId = localStorage.getItem('documentId')
        const token = localStorage.getItem('token')
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/addItemToFavorite/`+documentId, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`  ,
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    async function removeItemFromFavorite(payload) {
        const documentId = localStorage.getItem('documentId')
        const token = localStorage.getItem('token')
        const res = await fetch(process.env.NEXT_PUBLIC_DEV_BASE_URL+`/api/users/removeItemFromFavorite/`+documentId, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-App-Type': 'main'
            },
            body: JSON.stringify(payload),
        })
        return await res.json()
    }

    return { isRegisterd,getOTP,confirmOtp,registerUser,logoutUser, getProfile ,updateProfile,addItemToFavorite,removeItemFromFavorite}
}


export default Auth
