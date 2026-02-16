import emailjs from '@emailjs/browser';

// EmailJS Free Tier: 200 emails/month
// To use: Create account at emailjs.com, get Service ID, Template ID, and Public Key

const SERVICE_ID = 'service_alphadate'; // Replace with your EmailJS service ID
const TEMPLATE_ID = 'template_digest';  // Replace with your EmailJS template ID
const PUBLIC_KEY = 'YOUR_PUBLIC_KEY';   // Replace with your EmailJS public key

interface DigestParams {
    to_email: string;
    to_name: string;
    match_count: number;
    new_messages: number;
    featured_name?: string;
    featured_image?: string;
}

/**
 * Sends a weekly digest email using EmailJS (client-side).
 * Free tier: 200 emails/month.
 */
export async function sendWeeklyDigest(params: DigestParams): Promise<boolean> {
    try {
        const result = await emailjs.send(
            SERVICE_ID,
            TEMPLATE_ID,
            {
                to_email: params.to_email,
                to_name: params.to_name,
                match_count: params.match_count,
                new_messages: params.new_messages,
                featured_name: params.featured_name || 'A special someone',
                featured_image: params.featured_image || 'https://via.placeholder.com/150'
            },
            PUBLIC_KEY
        );
        console.log('Email sent successfully:', result.text);
        return true;
    } catch (error) {
        console.error('Failed to send email:', error);
        return false;
    }
}

/**
 * Initialize EmailJS (call once on app load if needed).
 */
export function initEmailJS() {
    emailjs.init(PUBLIC_KEY);
}
