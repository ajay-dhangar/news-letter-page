// Mock API for newsletter subscription with integration examples

export interface SubscriptionPayload {
  name: string;
  email: string;
  interests: string[];
  frequency: 'weekly' | 'biweekly' | 'monthly';
  doubleOptIn: boolean;
  consent: boolean;
}

export interface ApiResponse {
  ok: boolean;
  message: string;
  error?: string;
}

import { saveSubscription } from './storage';

// Mock API - simulates network latency and random success/failure for demo
export async function subscribeToNewsletter(payload: SubscriptionPayload): Promise<ApiResponse> {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Simulate random success/failure (90% success rate)
  const success = Math.random() > 0.1;
  
  if (success) {
    console.log('Mock subscription successful:', payload);
    
    // Save to local storage
    saveSubscription({
      name: payload.name,
      email: payload.email,
      interests: payload.interests,
      frequency: payload.frequency,
      doubleOptIn: payload.doubleOptIn
    });
    
    return {
      ok: true,
      message: 'Successfully subscribed to CodeHarborHub newsletter!'
    };
  } else {
    throw new Error('Subscription failed. Please try again.');
  }
}

// ============================================================================
// INTEGRATION EXAMPLES - Replace mock function above with these implementations
// ============================================================================

/* 
// MAILCHIMP INTEGRATION (Server-side required)
// Create a serverless function at /api/subscribe or /netlify/functions/subscribe

export async function subscribeViaMailchimp(payload: SubscriptionPayload): Promise<ApiResponse> {
  const response = await fetch('/api/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Subscription failed');
  }
  
  return data;
}

// Server-side endpoint example (/api/subscribe.js):
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, interests, frequency } = req.body;

  try {
    const response = await fetch(
      `https://${process.env.MAILCHIMP_DC}.api.mailchimp.com/3.0/lists/${process.env.MAILCHIMP_LIST_ID}/members`,
      {
        method: 'POST',
        headers: {
          'Authorization': `apikey ${process.env.MAILCHIMP_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email_address: email,
          status: 'subscribed', // or 'pending' for double opt-in
          merge_fields: {
            FNAME: name.split(' ')[0],
            LNAME: name.split(' ').slice(1).join(' ') || '',
          },
          interests: interests.reduce((acc, interest) => {
            // Map your interests to Mailchimp interest IDs
            const interestId = getMailchimpInterestId(interest);
            if (interestId) acc[interestId] = true;
            return acc;
          }, {}),
          tags: [frequency, ...interests],
        }),
      }
    );

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.detail || 'Mailchimp subscription failed');
    }

    res.status(200).json({ ok: true, message: 'Successfully subscribed!' });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
}
*/

/* 
// NETLIFY FORMS INTEGRATION (Static form submission)
// Add data-netlify="true" to your form and deploy to Netlify

export async function subscribeViaNetlifyForms(payload: SubscriptionPayload): Promise<ApiResponse> {
  const formData = new FormData();
  formData.append('form-name', 'newsletter-subscription');
  formData.append('name', payload.name);
  formData.append('email', payload.email);
  formData.append('interests', payload.interests.join(', '));
  formData.append('frequency', payload.frequency);
  formData.append('consent', payload.consent.toString());

  const response = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(formData as any).toString(),
  });

  if (!response.ok) {
    throw new Error('Netlify form submission failed');
  }

  return { ok: true, message: 'Successfully subscribed!' };
}
*/

/* 
// CONVERTKIT INTEGRATION (Client-side API)

export async function subscribeViaConvertKit(payload: SubscriptionPayload): Promise<ApiResponse> {
  const response = await fetch(
    `https://api.convertkit.com/v3/forms/${process.env.REACT_APP_CONVERTKIT_FORM_ID}/subscribe`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: process.env.REACT_APP_CONVERTKIT_API_KEY,
        email: payload.email,
        first_name: payload.name.split(' ')[0],
        tags: payload.interests.concat(payload.frequency),
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'ConvertKit subscription failed');
  }

  return { ok: true, message: 'Successfully subscribed!' };
}
*/

/* 
// SENDGRID INTEGRATION (Server-side required)
// Create serverless function with SendGrid API

export async function subscribeViaSendGrid(payload: SubscriptionPayload): Promise<ApiResponse> {
  const response = await fetch('/api/sendgrid-subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'SendGrid subscription failed');
  }

  return data;
}

// Server-side implementation using @sendgrid/client
import sgClient from '@sendgrid/client';

sgClient.setApiKey(process.env.SENDGRID_API_KEY);

export default async function handler(req, res) {
  const { name, email, interests } = req.body;

  try {
    const request = {
      method: 'PUT',
      url: '/v3/marketing/contacts',
      body: {
        contacts: [{
          email,
          first_name: name.split(' ')[0],
          last_name: name.split(' ').slice(1).join(' ') || '',
          custom_fields: {
            // Map your custom field IDs
            interests: interests.join(', '),
          },
        }],
      },
    };

    await sgClient.request(request);
    res.status(200).json({ ok: true, message: 'Successfully subscribed!' });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
}
*/

export default subscribeToNewsletter;