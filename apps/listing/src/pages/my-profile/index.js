import React, { useState, useEffect, useRef } from 'react'
import { CircularLoader, isLoggedIn } from 'utils/components'
import { getProfile } from 'hooks/my-profile.hooks'
import { Col, Container, Row } from 'react-bootstrap'
import { TextField, Button } from 'utils/components'
import styles from './my-profile.module.scss'
import { authServices } from 'utils/services'
import { useRouter } from 'next/router'
import { Link } from '@mui/material'
import Head from 'next/head'
function MyProfile() {
    const router = useRouter()
    const { loading, data } = getProfile()
    const [isSubmitted, setisSubmitted] = useState(false)
    const [formValues, setFormValues] = useState({})
    const metaTitle = 'My Profile - Insta Farms'
    const metaDescription = ''
    const metaUrl = 'https://instafarms.in/my-profile';
    const metaKeywords = '';
    const metaImage = ''
    const siteName = 'InstaFarms'

    let BreadcrumItems = [{
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": 'https://instafarms.in'
    }]

    let OrganizationSchema = {
        "@context": "http://schema.org",
        "@type": "Organization",
        "name": "InstaFarms",
        "url": 'https://instafarms.in'

    }

    let WebPageSchema = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": metaTitle,
        "url": metaUrl
    }

    let BreadcrumSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": BreadcrumItems
    }


    const schemaOrgArray = [OrganizationSchema, WebPageSchema, BreadcrumSchema];
    let schemaString = JSON.stringify(schemaOrgArray);
    const applicationSchema = schemaString



    useEffect(() => {
        const isAuthUser = isLoggedIn()
        if (!isAuthUser) {
            router.push('/');
        }
    }, [])

    useEffect(() => {
        setFormValues(data)
    }, [data])

    useEffect(() => {

    }, [formValues])


    if (loading) {
        return (
            <div className="full_screen_loading flex justify-center items-center h-[75%] w-full">
                <CircularLoader />
            </div>
        )
    }

    if (!formValues) {
        return <div>Error Page</div>
    }
    const capitalizeFirstLetter = (string) => {
        if (string) {
            return string.charAt(0).toUpperCase() + string.slice(1);
        } else {
            return string;
        }
    }
    function handleSubmit() {
        setisSubmitted(true)
        let payload = {
            name: formValues.name,
            email: formValues.email,
            whatsappNumber: formValues.whatsappNumber,
            gender: formValues.gender
        };
        authServices.updateProfile(payload).then(({ data }) => {
            setisSubmitted(false)
        }).catch((error) => {
            console.error('Error updating profile:', error);
            setisSubmitted(false)
        })
    }

    return (<>
        <Head>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: applicationSchema }}
            />
            <title>{metaTitle}</title>
            <meta name="title" content={metaTitle} />
            <meta name="description" content={metaDescription} />
            <meta name="keywords" content={metaKeywords} />
            <meta name="robots" content="index, follow" />
            <link rel="canonical" href={metaUrl} />
            
            {/* OG Tags */}
            <meta property="og:title" content={metaTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:url" content={metaUrl} />
            <meta property="og:image" content={metaImage} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:logo" content="http://instafarms.in/logo.webp"/>
            <meta property="og:type" content="My Profile Page" />
            <meta property="og:site_name" content={siteName} />
            <meta property="og:locale" content="en_US" />

            {/* Twitter Tags */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={metaTitle} />
            <meta name="twitter:description" content={metaDescription} />
            <meta name="twitter:image" content={metaImage} />
            <meta name="twitter:url" content={metaUrl} />
            <meta name="twitter:site" content="@instafarms"/>

            <meta itemProp="name" content={metaTitle} />
            <meta itemProp="description" content={metaDescription} />
            <meta itemProp="image" content={metaImage} />

        </Head>
        <Container className="page_content contact_us">
            <div className={'inner_section'}>
                <div className='breadcrum'>
                    <Link scroll={true} aria-label='Home' href={`/`}>Home</Link>/
                    <span>My Profile</span>
                </div>
            </div>
            <section className='inner_section'>

                <h1>Profile Details</h1>
                <div className={styles.form_section}>
                    <div className={styles.form_left}>
                        <h2 className={styles.section_heading}>Personal Details</h2>
                        <TextField
                            label="Full Name"
                            placeholder="Enter your full name"
                            height={50}
                            value={formValues ? formValues.name : ''}
                            className={styles.textfield}
                            onChange={(e) => {
                                const { value: name } = e.target
                                setFormValues((prev) => ({
                                    ...prev,
                                    name,
                                }))
                            }}
                        />

                        <TextField
                            label="Email ID"
                            placeholder="Enter your email"
                            height={50}
                            value={formValues ? formValues.email : ''}
                            className={styles.textfield}
                            onChange={(e) => {
                                const { value: email } = e.target
                                setFormValues((prev) => ({
                                    ...prev,
                                    email,
                                }))
                            }}
                        />

                        <TextField
                            label="Mobile Number"
                            placeholder=""
                            height={50}
                            value={formValues ? formValues.mobileNumber : ''}
                            className={styles.textfield}
                            InputProps={{ readOnly: true }}
                        />

                        <TextField
                            label="WhatsApp Number"
                            placeholder="Enter your WhatsApp number"
                            height={50}
                            value={formValues ? formValues.whatsappNumber : ''}
                            className={styles.textfield}
                            onChange={(e) => {
                                const { value: whatsappNumber } = e.target
                                setFormValues((prev) => ({
                                    ...prev,
                                    whatsappNumber,
                                }))
                            }}
                        />

                        <div className={styles.form_field}>
                            <label className={styles.field_label}>Gender</label>
                            <select
                                className={styles.select_field}
                                value={formValues ? formValues.gender : ''}
                                onChange={(e) => {
                                    const { value: gender } = e.target
                                    setFormValues((prev) => ({
                                        ...prev,
                                        gender,
                                    }))
                                }}
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                    </div>
                    <div className={styles.form_right}>
                        <h2 className={styles.section_heading}>Account Information</h2>
                        <div className={styles.info_section}>
                            <div className={styles.info_item}>
                                <span className={styles.info_label}>Account Created:</span>
                                <span className={styles.info_value}>
                                    {formValues ? new Date(formValues.createdAt).toLocaleDateString() : ''}
                                </span>
                            </div>
                            <div className={styles.info_item}>
                                <span className={styles.info_label}>Last Updated:</span>
                                <span className={styles.info_value}>
                                    {formValues ? new Date(formValues.updatedAt).toLocaleDateString() : ''}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>


                <Row className={styles.submit_row}>
                    <Button
                        loading={isSubmitted}
                        label="Update"
                        aria-label="Update"
                        onClick={handleSubmit}
                    />
                </Row>
            </section>
        </Container>
    </>
    )
}

export default MyProfile
