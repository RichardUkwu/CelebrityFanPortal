<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/8e85589e-d590-4db8-a27f-d271b8fe18ed

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Create a `.env` file in the root of the project.
3. Add your Telegram Bot Token and Supergroup Chat ID to the `.env` file:
   ```
   VITE_TELEGRAM_BOT_TOKEN="YOUR_BOT_TOKEN_FROM_BOTFATHER"
   VITE_TELEGRAM_CHAT_ID="-100..."
   ```
4. Run the app:
   `npm run dev`
