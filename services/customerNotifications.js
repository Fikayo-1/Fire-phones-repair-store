// Optional Resend email delivery. Tracking and in-app updates work without keys.
const sendCustomerUpdate = async (repair, subject, message, trackingCode = '') => {
    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:3000'
    const trackingLink = trackingCode ? ` Track it at ${baseUrl}/track/${trackingCode}` : ' Use the tracking link you received when you requested service.'
    let emailDelivered = false
    let smsDelivered = false

    if (process.env.RESEND_API_KEY && process.env.NOTIFICATION_FROM_EMAIL) {
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ from: process.env.NOTIFICATION_FROM_EMAIL, to: [repair.customer.email], subject, text: `${message}\n\nRepair ${repair.ticketNumber}.${trackingLink}` })
        })
        emailDelivered = response.ok
        if (!response.ok) console.error(`Customer email delivery failed (${response.status}).`)
    }

    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER) {
        const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')
        const body = new URLSearchParams({ To: repair.customer.phone, From: process.env.TWILIO_FROM_NUMBER, Body: `${subject}: ${message}${trackingCode ? ` ${baseUrl}/track/${trackingCode}` : ''}` })
        const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, {
            method: 'POST', headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body
        })
        smsDelivered = response.ok
        if (!response.ok) console.error(`Customer SMS delivery failed (${response.status}).`)
    }

    return { emailDelivered, smsDelivered }
}

module.exports = { sendCustomerUpdate }
