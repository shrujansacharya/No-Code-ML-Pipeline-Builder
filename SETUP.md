# Setup and Running Instructions

This document provides detailed instructions for setting up and running the ML Pipeline Builder application.

## Prerequisites

- Node.js v18+ and npm
- Python 3.9+
- pip (Python package manager)

## Step 1: Install Dependencies

### Frontend Dependencies
```bash
npm install
```

### Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
cd ..
```

## Step 2: Start the Application

You need to run both the backend and frontend servers.

### Option A: Using Two Terminals (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
python app.py
```
Backend will run on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
npm run dev
```
Frontend will run on http://localhost:5173 (or another port shown in terminal)

### Option B: Using Background Processes

**On macOS/Linux:**
```bash
cd backend
python app.py &
cd ..
npm run dev
```

**On Windows:**
```cmd
start cmd /k "cd backend && python app.py"
npm run dev
```

## Step 3: Access the Application

Open your browser and navigate to the URL shown in the frontend terminal output (typically http://localhost:5173)

## Testing the Application

A sample dataset is included: `sample-data.csv`

This dataset contains loan approval data with the following columns:
- age
- income
- credit_score
- loan_amount
- approved (target variable - what we want to predict)

### Testing Steps:

1. Click "Start Building Pipeline" on the landing page
2. Drag and drop `sample-data.csv` into the upload area
3. Select "approved" as the target column
4. Choose preprocessing options (try Standardization)
5. Adjust the train-test split (default 80/20 is recommended)
6. Select a model (try Logistic Regression first)
7. Click "Run Pipeline" to train the model
8. View your results with accuracy metrics and visualizations

## Troubleshooting

### Backend Issues

**Problem:** Port 5000 already in use
**Solution:**
- Stop the process using port 5000, or
- Modify `backend/app.py` to use a different port
- Update `VITE_API_URL` in `.env` to match the new port

**Problem:** Module not found errors
**Solution:**
```bash
cd backend
pip install -r requirements.txt
```

### Frontend Issues

**Problem:** Module not found errors
**Solution:**
```bash
npm install
```

**Problem:** Supabase connection errors
**Solution:**
- Check that `.env` file exists with correct credentials
- Ensure internet connection is active

### CORS Issues

**Problem:** CORS errors in browser console
**Solution:**
- Make sure the backend is running on port 5000
- Check that `VITE_API_URL` in `.env` matches your backend URL

## Development

### Hot Reload

Both frontend and backend support hot reload:
- Frontend: Changes to React components auto-refresh
- Backend: Flask debug mode auto-restarts on changes

### Building for Production

**Frontend:**
```bash
npm run build
```
Output will be in the `dist/` directory

**Backend:**
For production deployment, use a WSGI server like Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 backend.app:app
```

## Environment Variables

The `.env` file contains:
- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase anonymous key
- `VITE_API_URL`: Backend API URL (default: http://localhost:5000)

## Database

The application uses Supabase (PostgreSQL) for data persistence:
- Pipelines table: Stores pipeline configurations
- Results table: Stores model training results

The database is already set up and configured. No additional setup needed.

## Support

For issues or questions:
1. Check the browser console for errors
2. Check the terminal output for backend errors
3. Ensure all dependencies are installed
4. Verify environment variables are set correctly
