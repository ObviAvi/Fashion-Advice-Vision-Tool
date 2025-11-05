
# Fashion Advice Vision Tool

An AI-powered fashion assistant web app built with Next.js. Users capture a 360° view of their outfit using their device camera, and receive actionable, personalized fashion advice powered by Google's Gemini Vision API.

## Features

- Capture outfit photos in a guided 360° spin (camera client)
- Images are analyzed by Gemini Vision API for clothing, fit, and style
- Receives markdown-formatted advice with improvement suggestions
- Responsive UI, mobile-friendly, and easy to use

## Setup & Installation

1. **Clone the repository:**
	```bash
	git clone https://github.com/ObviAvi/Fashion-Advice-Vision-Tool.git
	cd Fashion-Advice-Vision-Tool/fashion-vision
	```

2. **Install dependencies:**
	```bash
	npm install
	# or
	yarn install
	```

3. **Configure Gemini API Key:**
	- Create a `.env.local` file in the `fashion-vision` directory.
	- Add your Gemini API key:
	  ```env
	  GEMINI_API_KEY=your_google_gemini_api_key_here
	  ```

4. **Run the development server:**
	```bash
	npm run dev
	```
	Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Click "Start Camera" and allow camera access.
2. Spin slowly and click "Capture Outfit (spin 360°)" to take 5 photos.
3. Wait for analysis. Advice and images will appear below.

## Project Structure

- `app/page.tsx` — Main UI and advice display
- `app/camera/CameraClient.tsx` — Camera capture logic
- `app/api/analyze/route.ts` — Gemini API integration
- `public/` — Static assets

## Gemini API Integration

This app uses Google Gemini Vision API for multimodal image+text analysis. You must provide your own API key. See [Google GenAI documentation](https://ai.google.dev/) for details.

## License

MIT License. See LICENSE file for details.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.
