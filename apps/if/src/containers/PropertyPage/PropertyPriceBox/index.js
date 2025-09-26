import React, { useEffect, useState, useRef } from 'react'

import { isLoggedIn, getPropertyPrice } from 'utils/components'

import styles from './index.module.scss'
import { Input } from '@mui/material'
import Image from 'next/image'
import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import GuestsModal from 'components/guestsmodal'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { Modal } from 'components'
import { enquiryServices } from 'utils/services'
import Login from '../../../containers/header/login'
import { propertiesServices } from 'utils/services'
import Link from 'next/link'
import Calendar from "./Calendar"

function PropertyPriceBox({ siteSettings, propertyItem, queryData }) {

  const CalendarRef = useRef(null)
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const refGuest = useRef(null);
  const [propertyPrice, setPropertyPrice] = useState({ price: 0, days: '' })
  const [showModal, setShowModal] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [callBookingModal, setCallBookingModal] = useState(false)
  const [callSupportModal, setCallSupportModal] = useState(false)
  const [enquirySubmitted, setEnquirySubmitted] = useState(false)
  const [formSubmmited, setFormSubmmited] = useState(false)
  const [enquirySubmittedMessage, setEnquirySubmittedMessage] = useState(false)
  const [bookedDates, setBookedDates] = useState(propertyItem.bookedDates ? propertyItem.bookedDates : []);
  const [datesAvaliable, setDatesAvaliable] = useState(true);
  const [queryString, setQueryString] = useState('');
  const [CheckInOpen, setCheckInOpen] = useState(false)
  const [showPriceBrakDown, setShowPriceBrakDown] = useState(false)

  const [searchPayload, setSearchPayload] = useState({
    dates: {
      start: today(getLocalTimeZone()),
      end: today(getLocalTimeZone()).add({ days: 1 }),
    },
    guestcount: 2,
    guest: { adult: 2, children: 0, infant: 0 }
  })
  const [selected, setSelected] = useState({
    start: today(getLocalTimeZone()),
    end: today(getLocalTimeZone()).add({ days: 1 })
  })

  useEffect(() => {
    if (queryData.startdate && queryData.enddate) {
      setSelected({
        start: parseDate(queryData.startdate),
        end: parseDate(queryData.enddate)
      })
      setSearchPayload({
        dates: {
          start: parseDate(queryData.startdate),
          end: parseDate(queryData.enddate),
        },
        guestcount: parseInt(queryData.adult) + parseInt(queryData.children) + parseInt(queryData.infant),
        guest: { adult: queryData?.adult, children: queryData?.children, infant: queryData?.infant }
      })
    }
  }, [queryData])

  function hasOverlap(newStartDate, newEndDate) {
    const allBlockedDates = getAllBlockedDates(bookedDates);
    const checkInBlockedDates = getCheckInBlockedDates(bookedDates);
    const excludeDates = allBlockedDates.map(date => formatDate(date))
    const excludeCheckInDates = checkInBlockedDates.map(date => formatDate(date))

    const bookingRange = generateDateRange(new Date(newStartDate), new Date(newEndDate));
    let newRangeTest = bookingRange.length > 0 ? bookingRange.slice(0, -1) : [];
    let blockedDates = [...excludeDates, ...excludeCheckInDates];
    return newRangeTest.some(date => blockedDates.includes(date));
  }
  function generateDateRange(startDate, endDate) {
    const dates = [];
    let currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      dates.push(formatDate(currentDate));
      currentDate.setDate(currentDate.getDate() + 1); // Move to the next day
    }

    return dates;
  }
  function formatDate(date) {
    let d = new Date(date)
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  function getAllBlockedDates(dates) {
    const dateSet = new Set(dates); // Convert array to Set for fast lookup
    return dates.filter(dateStr => {
      const date = new Date(dateStr);
      date.setUTCDate(date.getUTCDate() - 1); // Subtract 1 day
      return dateSet.has(date.toISOString()); // Keep only if previous day exists
    });
  }

  function getCheckInBlockedDates(dates) {
    const dateSet = new Set(dates); // Convert array to Set for fast lookup
    return dates.filter(dateStr => {
      const date = new Date(dateStr);
      date.setUTCDate(date.getUTCDate() - 1); // Subtract 1 day
      return !dateSet.has(date.toISOString()); // Keep only if previous day exists
    });
  }
  useEffect(() => {
    setDatesAvaliable(true)
    if (searchPayload.dates) {

      let smonth = parseInt(searchPayload.dates.start.month)
      let emonth = parseInt(searchPayload.dates.end.month)

      let startdate = searchPayload.dates.start.year + '-' + smonth.toString().padStart(2, '0') + '-' + searchPayload.dates.start.day.toString().padStart(2, '0');
      let enddate = searchPayload.dates.end.year + '-' + emonth.toString().padStart(2, '0') + '-' + searchPayload.dates.end.day.toString().padStart(2, '0');
      if (hasOverlap(startdate, enddate)) {
        setDatesAvaliable(false)
      } else {
        const datesList = []
        for (const dt = new Date(startdate); dt <= new Date(enddate); dt.setDate(dt.getDate() + 1)) {
          let yyyy = dt.getFullYear();
          let mm = dt.getMonth() + 1; // Months start at 0!
          let dd = dt.getDate();

          if (dd < 10) dd = '0' + dd;
          if (mm < 10) mm = '0' + mm;

          let formattedToday = yyyy + '-' + mm + '-' + dd;
          datesList.push(formattedToday);
        }




        let adult = parseInt(searchPayload.guest.adult);
        let children = parseInt(searchPayload.guest.children);
        let infant = parseInt(searchPayload.guest.infant);
        let propertyId = propertyItem.id
        let searchQueryString = '?property=' + propertyId + '&startdate=' + startdate + '&enddate=' + enddate + '&adult=' + adult + '&children=' + children + '&infant=' + infant
        setQueryString(searchQueryString);
      }
    }

  }, [bookedDates, searchPayload])

  useEffect(() => {
    let payload = {
      propertyItem: propertyItem,
      startdate: searchPayload.dates.start.year + '-' + parseInt(searchPayload.dates.start.month).toString().padStart(2, '0') + '-' + searchPayload.dates.start.day.toString().padStart(2, '0'),
      enddate: searchPayload.dates.end.year + '-' + parseInt(searchPayload.dates.end.month).toString().padStart(2, '0') + '-' + searchPayload.dates.end.day.toString().padStart(2, '0'),
      adult: searchPayload.guest.adult,
      children: searchPayload.guest.children,
      infant: searchPayload.guest.infant,
    }
    const PropertyPrice = getPropertyPrice(payload);

    setPropertyPrice(PropertyPrice)


  }, [searchPayload])


  useEffect(() => {
    if (propertyItem.id) {
      propertiesServices.getById(propertyItem.id).then(async (result) => {
        if (result) {
          propertyItem['bookedDates'] = result.bookedDates ?? [];
          setBookedDates(result.bookedDates ?? [])
        }
      });
    }
  }, [propertyItem.id]);

  const getFormattedDate = (dateString) => {
    if (dateString) {
      var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];
      let DateStr = dateString.year + '-' + dateString.month.toString().padStart(2, '0') + '-' + dateString.day.toString().padStart(2, '0');
      const date = new Date(DateStr);
      return dateString.day.toString().padStart(2, '0') + ' ' + date.toLocaleString('default', { month: 'short' }) + ' ' + dayNames[date.getDay()] + ' ' + dateString.year
    } else {
      return ''
    }
  }

  const getFormattedSmallDate = (dateString) => {
    if (dateString) {
      var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];
      let DateStr = dateString.year + '-' + dateString.month.toString().padStart(2, '0') + '-' + dateString.day.toString().padStart(2, '0');
      const date = new Date(DateStr);
      return dateString.day.toString().padStart(2, '0') + ' ' + date.toLocaleString('default', { month: 'short' }) + ' ' + dateString.year
    } else {
      return ''
    }
  }







  const updatePayload = (inputType, value) => {
    setSearchPayload((prev) => ({
      ...prev,
      [inputType]: value
    }))
  }


  useEffect(() => {
    const handleOutSideClick = (event) => {
      if (!refGuest.current?.contains(event.target)) {
        setShowModal(false)
      }
    };
    window.addEventListener("mousedown", handleOutSideClick);
    return () => {
      window.removeEventListener("mousedown", handleOutSideClick);
    };
  }, [refGuest]);



  const openModal = async (modalName) => {
    setShowModal(modalName)
  }
  const getFormattedCurrency = (price) => {
    return '₹' + new Intl.NumberFormat().format(parseFloat(price).toFixed(2));
  }

  const showCallBookingModal = () => {
    setCallBookingModal(true)
  }
  const closeCallBookingModal = () => {
    setCallBookingModal(false)
  }

  const showCallSupprtyModal = () => {
    setCallSupportModal(true)
  }
  const closeCallSupprtyModal = () => {
    setCallSupportModal(false)
  }



  const closeSummary = () => {
    setShowSummary(false)
  }

  const openSummary = () => {
    const isAuthUser = isLoggedIn()
    const token = localStorage.getItem('token')
    const documentId = localStorage.getItem('documentId')
    if (isAuthUser && documentId && token) {
      setEnquirySubmitted(false)
      setShowSummary(true)
    } else {
      setShowLogin(true)
    }
  }

  const ConfirmEnquiry = () => {
    setFormSubmmited(true)
    setEnquirySubmitted(false)
    setEnquirySubmittedMessage('')
    let payloady = propertyPrice
    payloady['start_date'] = getFormattedDate(searchPayload.dates.start)
    payloady['end_date'] = getFormattedDate(searchPayload.dates.end)
    payloady['property_id'] = propertyItem.id
    payloady['user_id'] = localStorage.getItem('documentId')
    payloady['guests'] = searchPayload.guest

    enquiryServices.confirm(payloady).then((res) => {
      setFormSubmmited(false)
      if (!res.status) {
        setEnquirySubmittedMessage(res.error)
      } else {
        setEnquirySubmittedMessage('Thank You. Your enquiry has been successfully registered. Our team will get in touch with you shortly. You can also reach out to our team directly on this number 9154855985!')
      }
      setEnquirySubmitted(true)
    })


  }


  Date.prototype.addDays = function (days) {
    var date = new Date(this.valueOf());
    date.setDate(date.getDate() + days);
    return date;
  }





  const selectedChange = (ev) => {
    if (ev.start) {
      let startDate = ev.start.year + '-' + ev.start.month.toString().padStart(2, "0") + '-' + ev.start.day.toString().padStart(2, "0")
      let endDate = ev.end.year + '-' + ev.end.month.toString().padStart(2, "0") + '-' + ev.end.day.toString().padStart(2, "0")
      if (startDate === endDate) {
        setCheckInOpen(true)
      } else {
        setSearchPayload((prev) => ({
          ...prev,
          ['dates']: { start: ev.start, end: ev.end }
        }))

        setSelected(ev)
        setCheckInOpen(false)
      }
    } else {
      setSelected('')
    }
  }




  function goToPayment(url) {
    window.location = '/payment' + url
  }

  function handleOutsideCalendarClick(e) {
    if (!CalendarRef.current?.contains(e.target)) {
      setCheckInOpen(false)
    }
  }
  useEffect(() => {
    document.addEventListener('mousedown', handleOutsideCalendarClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideCalendarClick)
    }
  }, [])

  // Ref for the main card to scroll into view
  const priceBoxRef = useRef(null);

  // Scroll to the price box card
  const scrollToPriceBox = () => {
    if (priceBoxRef.current) {
      priceBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setCheckInOpen(true);
    }
  };

  return (
    <>
      <div className={styles.searchbox} ref={priceBoxRef}>
        {isMobile && !showPriceBrakDown && (
          <div className={styles.mobileFooter}>
            {selected.start && selected.end && propertyPrice.bookingDays > 0 ? (
              <div className={styles.mobilePriceRow}>
                <div
                  className={styles.mobilePriceRowLeft}
                  onClick={scrollToPriceBox}
                >
                  <p>
                    {getFormattedCurrency(propertyPrice.bookingAmount / propertyPrice.bookingDays)} <span>Per Night</span>
                  </p>
                  <span className={styles.mobileDate}>
                    {getFormattedSmallDate(selected.start)} - {getFormattedSmallDate(selected.end)}
                  </span>
                </div>
                <button className="solidbtn" onClick={() => goToPayment(queryString)} aria-label="Book Now">
                  Book Now
                </button>
              </div>
            ) : (
              <div className={styles.mobilePriceRow}>
                <p>Select dates for price</p>
                <button className="solidbtn" onClick={() => setCheckInOpen(!CheckInOpen)} aria-label="Check Unavailability">
                  Select Dates
                </button>
              </div>
            )}
          </div>
        )}
        {showPriceBrakDown && (
          <div className={styles.PriceBrakDown}>
            <p className={styles.closeIcon} onClick={() => setShowPriceBrakDown(false)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </p>
            <h1>Price breakdown</h1>
            <div className={styles.priceRowDetails}>
              <span>
                {propertyPrice.allGuestCount} Guest{propertyPrice.allGuestCount > 1 ? 's' : ''} X {propertyPrice.bookingDays} Night{propertyPrice.bookingDays > 1 ? 's' : ''}
              </span>
              {getFormattedCurrency(
                parseFloat(propertyPrice.PriceBreakDown?.totalPriceOrigional || 0) -
                parseFloat(
                  propertyPrice.PriceBreakDown?.totalExtraPrice > 0
                    ? propertyPrice.PriceBreakDown.totalExtraPrice
                    : 0
                )
              )}
            </div>
            {propertyPrice.PriceBreakDown?.totalExtraPrice > 0 && (
              <div className={styles.priceRowDetails}>
                <span>
                  Extra Guest Price for {propertyPrice.bookingDays} night{propertyPrice.bookingDays > 1 ? 's' : ''}
                </span>
                + {getFormattedCurrency(propertyPrice.PriceBreakDown?.totalExtraPrice)}
              </div>
            )}
            {propertyPrice.PriceBreakDown?.totalDiscount > 0 && (
              <div className={styles.priceRowDetails}>
                <span>Discount</span>
                - {getFormattedCurrency(propertyPrice.PriceBreakDown?.totalDiscount)}
              </div>
            )}
            {propertyPrice.PriceBreakDown?.nightsDiscountsFee > 0 && (
              <div className={styles.priceRowDetails}>
                <span>
                  {propertyPrice.bookingDays} Night{propertyPrice.bookingDays > 1 ? 's' : ''} Discounts ({propertyPrice.PriceBreakDown?.nightsDiscountsFeePer}%)
                </span>
                - {getFormattedCurrency(propertyPrice.PriceBreakDown?.nightsDiscountsFee)}
              </div>
            )}
            <div className={styles.priceRow + ' ' + styles.priceRowDetails}>
              <span></span>
              {getFormattedCurrency(propertyPrice.bookingAmount)}
            </div>
            <button className="solidbtn" onClick={() => goToPayment(queryString)} aria-label="Book Now">
              Book Now
            </button>
          </div>
        )}

        {selected.start && selected.end && propertyPrice.bookingDays > 0 && (
          <>
            <div className={styles.priceRow}>
              {getFormattedCurrency(propertyPrice.bookingAmount / propertyPrice.bookingDays)} <span>Per Night</span>
            </div>
            <div className={styles.seprator}></div>
          </>
        )}

        <div className={styles.innnerwrapper}>
          <div className={styles.formRow}>
            <div className={styles.searchitme + ' checkin'}>
              <p className={styles.label}>Check In Dates</p>
              <p onClick={() => setCheckInOpen(!CheckInOpen)} className={styles.searchinput}>
                {selected.start && selected.end && (
                  <>
                    {getFormattedDate(selected.start)} - {getFormattedDate(selected.end)}
                  </>
                )}
              </p>
              {CheckInOpen && (
                <div ref={CalendarRef} className={styles.DateRangePickerSection}>
                  <Calendar propertyItem={propertyItem} selected={selected} selectedChange={selectedChange} />
                </div>
              )}
            </div>
          </div>

          <div className={styles.searchitme} ref={refGuest} id="GuestsModal">
            <p className={styles.label}>Guests</p>
            <Input
              readOnly
              onClick={e => openModal('GuestsModal')}
              className={styles.searchinput}
              type="text"
              value={searchPayload.guestcount + ' Guests'}
            />
            {showModal == 'GuestsModal' && (
              <GuestsModal maxguestcount={propertyItem.max_guest_count} guest={searchPayload.guest} updatePayload={updatePayload} />
            )}
          </div>
        </div>
        {selected.start && selected.end && propertyPrice.bookingDays > 0 && (
          <>
            <div className={styles.seprator}></div>
            {propertyPrice.allGuestCount > 0 && (
              <div className={styles.priceRowDetails}>
                <span>
                  {propertyPrice.allGuestCount} Guest{propertyPrice.allGuestCount > 1 ? 's' : ''} X {propertyPrice.bookingDays} Night{propertyPrice.bookingDays > 1 ? 's' : ''}
                </span>
                {getFormattedCurrency(
                  parseFloat(propertyPrice.PriceBreakDown?.totalPriceOrigional || 0) -
                  parseFloat(
                    propertyPrice.PriceBreakDown?.totalExtraPrice > 0
                      ? propertyPrice.PriceBreakDown.totalExtraPrice
                      : 0
                  )
                )}
              </div>
            )}
            {propertyPrice.PriceBreakDown?.totalExtraPrice > 0 && (
              <div className={styles.priceRowDetails}>
                <span>
                  Extra Guest Price for {propertyPrice.bookingDays} night{propertyPrice.bookingDays > 1 ? 's' : ''}
                </span>
                + {getFormattedCurrency(propertyPrice.PriceBreakDown?.totalExtraPrice)}
              </div>
            )}
            {propertyPrice.PriceBreakDown?.totalDiscount > 0 && (
              <div className={styles.priceRowDetails}>
                <span>Discount</span>
                - {getFormattedCurrency(propertyPrice.PriceBreakDown?.totalDiscount)}
              </div>
            )}
            {propertyPrice.PriceBreakDown?.nightsDiscountsFee > 0 && (
              <div className={styles.priceRowDetails}>
                <span>
                  {propertyPrice.bookingDays} Night{propertyPrice.bookingDays > 1 ? 's' : ''} Discounts ({propertyPrice.PriceBreakDown?.nightsDiscountsFeePer}%)
                </span>
                - {getFormattedCurrency(propertyPrice.PriceBreakDown?.nightsDiscountsFee)}
              </div>
            )}
            <div className={styles.priceRow + ' ' + styles.priceRowDetails}>
              <span></span>
              {getFormattedCurrency(propertyPrice.bookingAmount)}
            </div>
          </>
        )}
        {propertyPrice.bookingDays < 1 || !selected.start || !selected.end ? (
          <>
            <button className="solidbtn fullwidth" onClick={() => setCheckInOpen(!CheckInOpen)} aria-label="Check Unavailability">
              Select Dates
            </button>
          </>
        ) : (
          <>
            {propertyItem.booking_btn == 1 && (
              <>
                {datesAvaliable ? (
                  <>
                    {propertyItem.call_booking == 1 ? (
                      <>
                        {isMobile ? (
                          <Link
                            ttile="Call Us"
                            href={`tel:${siteSettings.central_phone ? siteSettings.central_phone : '8019127474'}`}
                            className="hollowbtn fullwidth"
                          >
                            <Image className="call_book_icon" alt="InstaFarms" width={20} height={20} src={'/assets/images/small_call_icon.webp'} /> Call & Book
                          </Link>
                        ) : (
                          <button onClick={() => showCallBookingModal()} className="hollowbtn fullwidth">
                            <Image className="call_book_icon" alt="InstaFarms" width={20} height={20} src={'/assets/images/small_call_icon.webp'} /> Call & Book
                          </button>
                        )}
                      </>
                    ) : (
                      <button className="solidbtn fullwidth" aria-label="Book Now" onClick={() => goToPayment(queryString)}>
                        Book Now
                      </button>
                    )}
                  </>
                ) : (
                  <button className="solidbtn fullwidth" onClick={() => setCheckInOpen(!CheckInOpen)} aria-label="Check Unavailability">
                    Dates Unavailable
                  </button>
                )}
              </>
            )}
            {propertyItem.enquiry_btn == 1 && (
              <>
                <button className="solidbtn fullwidth" onClick={() => openSummary()} aria-label="Make an enquiry">
                  Make an enquiry
                </button>
              </>
            )}
          </>
        )}
        {isMobile ? (
          <Link
            ttile="Call Us"
            className="solidbtn fullwidth"
            href={`tel:${siteSettings.support_phone ? siteSettings.support_phone : '8019127474'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 2 4" width="16" height="16">
              <path d="M6.62 10.79a15.91 15.91 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1-.26 11.36 11.36 0 0 0 3.57.57 1 1 0 0 1 1 1v3.59a1 1 0 0 1-1 1A19 19 0 0 1 3 4a1 1 0 0 1 1-1H7.5a1 1 0 0 1 1 1 11.36 11.36 0 0 0 .57 3.57 1 1 0 0 1-.26 1Z" />
            </svg>
            Contact Support
          </Link>
        ) : (
          <button onClick={() => showCallSupprtyModal()} className="solidbtn fullwidth">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
              <path d="M6.62 10.79a15.91 15.91 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1-.26 11.36 11.36 0 0 0 3.57.57 1 1 0 0 1 1 1v3.59a1 1 0 0 1-1 1A19 19 0 0 1 3 4a1 1 0 0 1 1-1H7.5a1 1 0 0 1 1 1 11.36 11.36 0 0 0 .57 3.57 1 1 0 0 1-.26 1Z" />
            </svg>
            Contact Support
          </button>
        )}
      </div >
      {showLogin && (
        <Login closeLogin={() => setShowLogin(false)} isOpen={showLogin} />
      )
      }
      {
        callBookingModal && (
          <Modal classname={styles.summaryWrapper} onClose={closeCallBookingModal} isOpen={callBookingModal}>
            <div className={styles.header}>
              <h1>Call & Book</h1>
              <h2>
                Call {siteSettings.central_phone ? siteSettings.central_phone : '8019127474'} to make a booking in this property.
              </h2>
            </div>
          </Modal>
        )
      }
      {
        callSupportModal && (
          <Modal classname={styles.summaryWrapper} onClose={closeCallSupprtyModal} isOpen={callSupportModal}>
            <div className={styles.header}>
              <h1>Contact Support</h1>
              <h2>
                Call {siteSettings.support_phone ? siteSettings.support_phone : '8019127474'} to contact our support team.
              </h2>
            </div>
          </Modal>
        )
      }
      {
        showSummary && (
          <Modal classname={styles.summaryWrapper} onClose={closeSummary} isOpen={showSummary}>
            {!enquirySubmitted && (
              <div className={styles.header}>
                <h1>Enquiry Summary For</h1>
                <h2>Property {propertyItem.property_code_name}</h2>
              </div>
            )}
            {!enquirySubmitted ? (
              <div className={styles.content}>
                <p>
                  <span>Booking Dates</span>
                  {getFormattedDate(searchPayload.dates.start)} - {getFormattedDate(searchPayload.dates.end)} ({propertyPrice.bookingDays} Nights)
                </p>
                <p>
                  <span>Guests Details</span>
                  {parseInt(searchPayload.guest.adult) +
                    parseInt(searchPayload.guest.children) +
                    parseInt(searchPayload.guest.infant)}{' '}
                  Guests ({parseInt(searchPayload.guest.adult)} Adults + {parseInt(searchPayload.guest.children)} Kids +{' '}
                  {parseInt(searchPayload.guest.infant)} Infants)
                </p>
                {propertyPrice.PriceBreakDown?.ServiceFee > 0 && (
                  <p>
                    <span>InstaFarms Service Fee ({propertyPrice.PriceBreakDown?.ServiceFeePer}%)</span>
                    + {getFormattedCurrency(propertyPrice.PriceBreakDown?.ServiceFee)}
                  </p>
                )}
                {propertyPrice.PriceBreakDown?.totalDiscount > 0 && (
                  <p>
                    <span>Discount</span>
                    - {getFormattedCurrency(propertyPrice.PriceBreakDown?.totalDiscount)}
                  </p>
                )}
                {propertyPrice.PriceBreakDown?.nightsDiscountsFee > 0 && (
                  <p>
                    <span>
                      {propertyPrice.bookingDays} Night Discounts ({propertyPrice.PriceBreakDown?.nightsDiscountsFeePer}%)
                    </span>
                    - {getFormattedCurrency(propertyPrice.PriceBreakDown?.nightsDiscountsFee)}
                  </p>
                )}
                <p>
                  <span>Total Amount</span>
                  {getFormattedCurrency(propertyPrice.bookingAmount)}{' '}
                </p>
                {formSubmmited ? (
                  <button className="solidbtn" aria-label="Confirm Enquiry">
                    Please wait...{' '}
                  </button>
                ) : (
                  <button className="solidbtn" onClick={() => ConfirmEnquiry()} aria-label="Confirm Enquiry">
                    Confirm Enquiry{' '}
                  </button>
                )}
              </div>
            ) : (
              <div className={styles.content}>
                <div className={styles.header}>
                  <h1>Enquiry Confirmation For</h1>
                  <h2>Property {propertyItem.property_code_name}</h2>
                </div>
                <p className={styles.success_mesage}>{enquirySubmittedMessage}</p>
                <button className="solidbtn" onClick={() => closeSummary()} aria-label="Close Enquiry">
                  Close{' '}
                </button>
              </div>
            )}
          </Modal>
        )
      }
    </>
  );

}


export default PropertyPriceBox
