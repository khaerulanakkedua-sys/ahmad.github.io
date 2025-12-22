# Link Tracker Pro - Complete Installation Guide

## System Requirements
- Node.js (v16 or higher)
- npm (comes with Node.js)
- Modern web browser

## Quick Start Options

### Option 1: Production-Ready App (Recommended)
```bash
# Install backend dependencies
cd backend && npm install

# Start production server (serves simple-demo interface + API)
./start-production.sh
```
Access at: http://localhost:3001

### Option 2: Full Development Setup
```bash
# Install both backend and frontend
./install.sh

# Start both servers
./start.sh
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

### Option 3: Simple Demo (Legacy - localStorage only)
For immediate testing without installation, see the `simple-demo` folder (opens index.html directly in browser).

## Full Installation Steps

### 1. Install Node.js
If you don't have Node.js installed:
- Visit https://nodejs.org/
- Download and install Node.js (LTS version recommended)
- Verify installation: `node --version` and `npm --version`

### 2. Install Dependencies

#### Backend Setup
```bash
cd backend
npm install
```

#### Frontend Setup
```bash
cd ../frontend
npm install
```

### 3. Initialize Database
```bash
cd ../backend
npm run init-db
```

### 4. Start the Application

#### Terminal 1 - Backend Server
```bash
cd backend
npm start
```
The backend will start on http://localhost:3001

#### Terminal 2 - Frontend Development Server
```bash
cd frontend
npm run dev
```
The frontend will start on http://localhost:3000

### 5. Access the Application
Open your browser and go to: http://localhost:3000

## API Endpoints

### Link Management
- `POST /api/links` - Create new tracking link
- `GET /api/links` - Get all tracking links
- `GET /api/links/:id` - Get specific link details
- `DELETE /api/links/:id` - Delete tracking link

### Analytics
- `GET /api/links/:id/analytics` - Get link analytics
- `GET /api/links/:id/visits` - Get detailed visit logs

### Tracking
- `GET /t/:shortCode` - Tracking endpoint (redirects and logs visit)

## Features

### Enhanced Device Tracking
- **Location Tracking**: GPS coordinates, city/country, accuracy levels
- **Battery Monitoring**: Battery level percentage, charging status
- **Network Information**: Connection type (WiFi/4G/5G), signal strength
- **Device Details**: Screen resolution, timezone, language, platform
- **Security**: All data captured with user permission where required

### Analytics Dashboard
- Real-time visit tracking
- Location-based analytics with charts
- Visitor count and unique visitor metrics
- Export data to CSV
- Recent visits log

### Link Management
- Create unlimited tracking links
- Custom titles and descriptions
- Copy tracking URLs with one click
- Test tracking links directly
- Delete unwanted links

## Troubleshooting

### Backend Issues
- Make sure port 3001 is available
- Check if database.sqlite file was created in backend folder
- Verify all npm packages installed correctly

### Frontend Issues
- Make sure port 3000 is available
- Clear browser cache if you see old content
- Check browser console for JavaScript errors

### Network Issues
- Both servers need to be running for full functionality
- If running on different machines, update API_BASE_URL in frontend/src/utils/api.js

## Production Deployment

### Quick Production Setup
```bash
# 1. Install dependencies
cd backend && npm install

# 2. Start production server
./start-production.sh
```

The production server will serve:
- Web interface at: `http://localhost:3001/`
- API endpoints at: `http://localhost:3001/api/`
- Health check at: `http://localhost:3001/health`

### Environment Variables
Create a `.env` file in the backend directory:
```env
PORT=3001
NODE_ENV=production
```

### Full Production Deployment
```bash
# Install dependencies
cd backend && npm install

# Start server with process manager (recommended)
npm install -g pm2
pm2 start server.js --name "link-tracker"

# Or start directly
npm start
```

### Advanced Setup
- Upload `backend` and `simple-demo` folders to your server
- Configure reverse proxy (nginx/apache) to serve on port 80/443
- Set up SSL certificates for HTTPS
- Configure firewall rules for port 3001 (or your chosen port)

## Security Notes
- This system is for legitimate tracking purposes only
- Ensure you have proper consent from users
- Follow privacy laws in your jurisdiction
- Consider implementing authentication for production use
- Use HTTPS in production environments

## Support
For issues or questions, check the browser console and server logs for error messages.
