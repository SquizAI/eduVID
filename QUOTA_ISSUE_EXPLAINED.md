# Veo 3.1 API Quota Issue - Complete Explanation

## The Problem: "You have exceeded your API quota"

Your Veo 3.1 video generation failed because you hit **extremely restrictive rate limits**, even with a paid tier API key.

## Veo 3.1 Rate Limits (Your Current Tier 1)

Based on the official Google documentation, here are the **VERY LOW** limits for Veo 3.1:

### Tier 1 (Paid Tier with Billing Enabled)
| Model | RPM (Requests Per Minute) | RPD (Requests Per Day) |
|-------|--------------------------|----------------------|
| Veo 3.1 | **2** | **10** |
| Veo 3.1 Fast | **2** | **10** |

### What This Means:
- ❌ **Only 2 video generation requests per minute**
- ❌ **Only 10 video generation requests per day**
- ⏰ **Daily quota resets at midnight Pacific Time**

## Why You Hit the Quota

You likely hit one of these limits:

### Scenario 1: RPM Limit (Most Likely)
If you tried to generate more than 2 videos within 1 minute, you exceeded the **Requests Per Minute (RPM)** limit.

**Example**:
- 12:00:00 PM - Generate Video 1 ✅
- 12:00:30 PM - Generate Video 2 ✅
- 12:00:45 PM - Generate Video 3 ❌ **QUOTA EXCEEDED**

### Scenario 2: RPD Limit
If you generated 10 videos today already, you hit the **Requests Per Day (RPD)** limit.

**Example**:
- Today you generated 10 videos ✅
- Try to generate 11th video ❌ **QUOTA EXCEEDED**

### Scenario 3: Failed Requests Still Count
Even **failed requests** (400/500 errors) count against your quota (but you're not charged for them).

## How to Fix This

### Option 1: Wait ⏳
- **For RPM limit**: Wait 1 minute between video generation requests
- **For RPD limit**: Wait until midnight Pacific Time for quota to reset

### Option 2: Upgrade Your Tier 📈

To get higher limits, you need to **spend more** on Google Cloud services:

| Tier | Requirements | Veo 3.1 RPM | Veo 3.1 RPD |
|------|-------------|-------------|-------------|
| **Tier 1** (Current) | Billing enabled | 2 | 10 |
| **Tier 2** | Total spend: >$250 + 30 days since payment | **4** | **50** |
| **Tier 3** | Total spend: >$1,000 + 30 days since payment | **10** | **500** |

**Note**: "Total spend" means cumulative spending on **all Google Cloud services** (not just Gemini API).

### Option 3: Request Rate Limit Increase 📝

You can request a custom rate limit increase:

1. Go to: https://forms.gle/ETzX94k8jf7iSotH9
2. Fill out the form explaining your use case
3. **No guarantee** they'll approve it

### Option 4: Use Veo 3 Instead 🔄

Veo 3 (non-preview) has slightly better limits on Tier 1:
- Same RPM: 2
- Same RPD: 10

**But** Veo 3.1 has better quality and new features (reference images, interpolation, extension).

## How to Check Your Current Usage

1. **View your quota**: https://aistudio.google.com/usage?timeRange=last-28-days&tab=rate-limit
2. **View active rate limits**: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas

## Best Practices to Avoid Quota Issues

### 1. Add Rate Limiting to Your App
Implement a delay between video generation requests:

```javascript
// Wait at least 30 seconds between video requests (to stay under 2 RPM)
const MINIMUM_DELAY_MS = 30000; // 30 seconds

let lastRequestTime = 0;

async function generateVideoWithRateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;

    if (timeSinceLastRequest < MINIMUM_DELAY_MS) {
        const waitTime = MINIMUM_DELAY_MS - timeSinceLastRequest;
        console.log(`Rate limit protection: Waiting ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    lastRequestTime = Date.now();
    // Now make the actual request
}
```

### 2. Batch Processing
Instead of generating videos immediately:
- Queue video generation requests
- Process them with 30-second delays
- Show "Position in queue" to user

### 3. Smart Retries
Don't retry immediately on quota errors:
- Catch quota exceeded errors
- Wait 60+ seconds before retry
- Inform user of the delay

### 4. Daily Limit Tracking
Keep track of how many videos generated today:
- Store count in localStorage or database
- Warn user when approaching 10 videos/day limit
- Reset counter at midnight Pacific Time

## Important Notes

### Quota vs Billing
- **Quota limits** = How many requests you can make
- **Billing** = How much you're charged for successful requests

You can have billing enabled but still hit quota limits!

### Failed Requests
- ❌ **Not charged** for failed requests (400/500 errors)
- ⚠️ **Still count** against quota limits

### Regional Restrictions
Some regions have additional limitations on `personGeneration` parameter. Check the documentation for your region.

## Cost Per Video (Tier 1 Pricing)

While dealing with quotas, here's what each video costs:

- **Veo 3.1 Fast**: ~$0.10 per 8-second video (720p)
- **Veo 3.1**: ~$0.20 per 8-second video (720p)

With 10 videos/day limit:
- Daily max cost: $1-2
- Monthly max cost (30 days): $30-60

## Recommended Solution for Your App

Given your educational video use case:

1. **Short term**: Add 30-second delay between video generations
2. **Medium term**: Implement a queue system
3. **Long term**: Upgrade to Tier 2 by spending $250+ on Google Cloud services

## Code Fix to Add to Your App

Add this rate limiting to `geminiService.ts`:

```javascript
// At the top of the file
let lastVeoRequestTime = 0;
const VEO_MIN_DELAY_MS = 31000; // 31 seconds (to be safe under 2 RPM)

// Modify generateVideo function
export const generateVideo = async (
    // ... existing parameters
) => {
    // Add rate limiting
    const now = Date.now();
    const timeSinceLastRequest = now - lastVeoRequestTime;

    if (timeSinceLastRequest < VEO_MIN_DELAY_MS) {
        const waitTime = VEO_MIN_DELAY_MS - timeSinceLastRequest;
        onProgress(`Rate limit protection: Waiting ${Math.ceil(waitTime/1000)}s...`, 5);
        await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    lastVeoRequestTime = Date.now();

    // ... rest of existing code
};
```

## Summary

**Your Error**: API quota exceeded
**Root Cause**: Veo 3.1 has only **2 requests/minute** and **10 requests/day** on paid Tier 1
**Quick Fix**: Wait 60 seconds between video generation attempts
**Long-term Fix**: Upgrade to Tier 2/3 or implement proper rate limiting in your app

## Useful Links

- View your usage: https://aistudio.google.com/usage
- Rate limits docs: https://ai.google.dev/gemini-api/docs/rate-limits
- Billing docs: https://ai.google.dev/gemini-api/docs/billing
- Request rate increase: https://forms.gle/ETzX94k8jf7iSotH9
- Cloud quotas console: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
