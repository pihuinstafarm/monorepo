import { useState, useEffect } from 'react'
import { authServices } from 'utils/services'

function getProfile() {
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState({})

    useEffect(() => {
        console.log('Fetching profile...')
        authServices.getProfile().then((res) => {
            console.log('Profile response:', res)
            setLoading(false)
            if (res.success && res.data) {
                console.log('Profile data:', res.data)
                setData(res.data)
            } else {
                console.log('Profile fetch failed:', res.message)
                setData({})
            }
        }).catch((error) => {
            console.error('Error fetching profile:', error)
            setLoading(false)
            setData({})
        })
    }, [])

    return {
        loading,
        data,
    }
}



export { getProfile}
