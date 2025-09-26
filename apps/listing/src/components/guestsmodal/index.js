import React, { useEffect, useState ,useRef} from 'react'

import {Input } from '@mui/material'
import styles from './index.module.scss'
function guestsmodal({maxguestcount,guest,updatePayload, onClose}) {

    const [tempGuest, setTempGuest] = useState({
        adult: parseInt(guest.adult),
        children: parseInt(guest.children),
        infant: parseInt(guest.infant)
    })

    useEffect(() => {
        setTempGuest({
            adult: parseInt(guest.adult),
            children: parseInt(guest.children),
            infant: parseInt(guest.infant)
        })
    }, [guest])

    const updateValue=(type,value)=>{
        let guestPayload = {
            adult: tempGuest.adult,
            children: tempGuest.children,
            infant: tempGuest.infant
        }
        if(type !='infant' && maxguestcount && value ==1 && parseInt(parseInt(guestPayload.adult)+parseInt(guestPayload.children)) >=maxguestcount){
                return
        }
         if(type =='adult'){
            let newValue = parseInt(guestPayload.adult)+value
            guestPayload.adult = newValue>=2?newValue:2
         }
         if(type =='children'){
            let newValue = parseInt(guestPayload.children)+value
            guestPayload.children = newValue>=0?newValue:0
         }
         if(type =='infant'){
            let newValue = parseInt(guestPayload.infant)+value
            guestPayload.infant = newValue>=0?newValue:0
         }
         setTempGuest(guestPayload)
    }

    const handleConfirm = () => {
        updatePayload('guest', tempGuest)
        let guestCount = parseInt(tempGuest.adult)+parseInt(tempGuest.children)+parseInt(tempGuest.infant)
        updatePayload('guestcount', guestCount)
        if (onClose) {
            onClose()
        }
    }
    return (
       <div className={styles.modalContainer}>
         <div className={styles.optionList} >
            <div className={styles.row} >
                    <div className={styles.label} >
                        <span className={styles.heading}>Adults</span>
                        <span className={styles.sub_heading}>Age 13 years and more</span>
                    </div>
                    <div className={styles.value} >
                    {tempGuest.adult >2?<span className={styles.btn} onClick={(e)=>updateValue('adult',-1)}>-</span>:<span className={styles.btn+' '+styles.disabled}>-</span>}
                    <span>{tempGuest.adult}</span>
                    <span className={styles.btn} onClick={(e)=>updateValue('adult',1)}>+</span>
                    </div>
            </div>

            <div className={styles.row} >
                    <div className={styles.label} >
                        <span className={styles.heading}>Children</span>
                        <span className={styles.sub_heading}>Age 3 - 12 years</span>
                    </div>
                    <div className={styles.value} >
                    <span className={styles.btn} onClick={(e)=>updateValue('children',-1)}>-</span>
                    <span>{tempGuest.children}</span>
                    <span className={styles.btn} onClick={(e)=>updateValue('children',1)}>+</span>
                    </div>
            </div>

            <div className={styles.row} >
                    <div className={styles.label} >
                        <span className={styles.heading}>Infants</span>
                        <span className={styles.sub_heading}>Age 0-2 years</span>
                    </div>
                    <div className={styles.value} >
                    <span className={styles.btn} onClick={(e)=>updateValue('infant',-1)}>-</span>
                    <span>{tempGuest.infant}</span>
                    <span className={styles.btn} onClick={(e)=>updateValue('infant',1)}>+</span>
                    </div>
            </div>
            
            <div className={styles.actionButtons}>
                <button className={styles.cancelBtn} onClick={onClose}>
                    Cancel
                </button>
                <button className={styles.confirmBtn} onClick={handleConfirm}>
                    OK
                </button>
            </div>
        
        </div>
       </div>
    )
}


export default guestsmodal
