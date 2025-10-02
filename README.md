# CodeHarborHub Newsletter

A modern, accessible, and production-ready newsletter subscription page built with React, TypeScript, Tailwind CSS, and Framer Motion.

## Features

- **Modern Design**: Beautiful, responsive UI with dark mode support
- **Accessibility First**: WCAG 2.1 compliant with proper ARIA labels, focus management, and keyboard navigation
- **Real-time Validation**: Form validation with clear error states and user feedback
- **Multiple Email Providers**: Easy integration with Mailchimp, ConvertKit, Netlify Forms, and SendGrid
- **Interactive Elements**: Smooth animations, hover states, and micro-interactions
- **SEO Optimized**: JSON-LD structured data and proper meta tags
- **Analytics Ready**: Built-in event tracking hooks
- **Mobile First**: Responsive design optimized for all devices

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Email Provider Integration

The application comes with a mock API that can be easily swapped with real email providers. Here's how to integrate with popular services:

### Mailchimp Integration

**Note**: Mailchimp requires server-side integration due to CORS restrictions.

1. Create a serverless function (e.g., `/api/subscribe.js` or `/netlify/functions/subscribe.js`):

```javascript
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
```

2. Update `/src/lib/api.ts` to use your endpoint:

```typescript
export async function subscribeToNewsletter(payload: SubscriptionPayload): Promise<ApiResponse> {
  const response = await fetch('/api/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}
```

3. Set environment variables:
   - `MAILCHIMP_API_KEY`: Your Mailchimp API key
   - `MAILCHIMP_LIST_ID`: Your audience/list ID
   - `MAILCHIMP_DC`: Your data center (e.g., 'us1', 'us2')

### Netlify Forms Integration

1. Add `data-netlify="true"` to your form element
2. Add a hidden form in your HTML for Netlify to detect:

```html
<form name="newsletter-subscription" netlify netlify-honeypot="bot-field" hidden>
  <input type="text" name="name" />
  <input type="email" name="email" />
  <input type="text" name="interests" />
  <input type="text" name="frequency" />
</form>
```

3. Update the API function in `/src/lib/api.ts`:

```typescript
export async function subscribeToNewsletter(payload: SubscriptionPayload): Promise<ApiResponse> {
  const formData = new FormData();
  formData.append('form-name', 'newsletter-subscription');
  formData.append('name', payload.name);
  formData.append('email', payload.email);
  formData.append('interests', payload.interests.join(', '));
  formData.append('frequency', payload.frequency);

  const response = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(formData as any).toString(),
  });

  if (!response.ok) throw new Error('Subscription failed');
  return { ok: true, message: 'Successfully subscribed!' };
}
```

### ConvertKit Integration

ConvertKit allows client-side API calls:

```typescript
export async function subscribeToNewsletter(payload: SubscriptionPayload): Promise<ApiResponse> {
  const response = await fetch(
    `https://api.convertkit.com/v3/forms/${process.env.REACT_APP_CONVERTKIT_FORM_ID}/subscribe`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.REACT_APP_CONVERTKIT_API_KEY,
        email: payload.email,
        first_name: payload.name.split(' ')[0],
        tags: payload.interests.concat(payload.frequency),
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Subscription failed');
  return { ok: true, message: 'Successfully subscribed!' };
}
```

Environment variables:
- `REACT_APP_CONVERTKIT_API_KEY`: Your ConvertKit API key
- `REACT_APP_CONVERTKIT_FORM_ID`: Your form ID

### SendGrid Integration

Requires server-side implementation:

```javascript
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
```

## Analytics Integration

The app includes analytics event tracking. To enable:

1. Add your analytics library to `index.html`:
```html
<script>
  // Example: Google Analytics, Mixpanel, etc.
  window.analytics = {
    track: (event, properties) => {
      // Your analytics implementation
      console.log(event, properties);
    }
  };
</script>
```

2. Events are automatically tracked for:
   - Newsletter page views
   - Subscription attempts and completions
   - Issue clicks and shares
   - Form interactions

## Customization

### Styling
- Modify `tailwind.config.js` for custom colors and spacing
- Update theme colors in component files
- Dark mode is automatically handled with Tailwind's `dark:` prefix

### Content
- Update newsletter issues in `/src/data/issues.json`
- Modify copy in `/src/pages/Newsletter.tsx`
- Change form fields in `/src/components/SubscribeForm.tsx`

### Features
- Add new form fields by updating the `SubscriptionPayload` interface
- Customize validation rules in `/src/lib/utils.ts`
- Modify animation timing in Framer Motion components

## SEO & Performance

- JSON-LD structured data for search engines
- Optimized images and lazy loading
- Proper semantic HTML and ARIA labels
- Responsive images and modern formats
- Bundle splitting and code optimization

## Testing

Run tests with:
```bash
npm test
```

Example test structure is included for form validation and component behavior.

## Deployment

The app can be deployed to any static hosting service:

```bash
# Build for production
npm run build

# Deploy dist/ folder to your hosting service
```

Recommended platforms:
- **Netlify**: Best for Netlify Forms integration
- **Vercel**: Great for serverless functions
- **AWS S3 + CloudFront**: For custom setups
- **GitHub Pages**: For simple static deployment

## RSS Feed Generation

To generate an RSS feed from your issues data:

1. Create a build script that converts `issues.json` to RSS XML
2. Place the generated `rss.xml` in your public folder
3. Update the RSS link in the newsletter component

Example RSS generation script:
```javascript
const fs = require('fs');
const issues = require('./src/data/issues.json');

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>CodeHarborHub Newsletter</title>
    <description>Weekly insights on web development, AI tools, and developer career tips</description>
    <link>https://codeharborhub.dev/newsletter</link>
    ${issues.map(issue => `
      <item>
        <title>${issue.title}</title>
        <description>${issue.excerpt}</description>
        <link>https://codeharborhub.dev/newsletter/issues/${issue.slug}</link>
        <pubDate>${new Date(issue.date).toUTCString()}</pubDate>
      </item>
    `).join('')}
  </channel>
</rss>`;

fs.writeFileSync('public/rss.xml', rssXml);
```

## License

MIT License - feel free to use this in your own projects!

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable  
5. Submit a pull request

For bugs and feature requests, please open an issue on GitHub.