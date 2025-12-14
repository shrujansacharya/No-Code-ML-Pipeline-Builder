# No-Code Machine Learning Pipeline Builder

A production-ready web application that enables absolute beginners to build machine learning models without writing any code.

## Features

### Guided Visual Journey
- **Three-Panel Layout**: Pipeline flow, active step canvas, and dynamic explanations
- **Step-by-Step Workflow**: Clear progression from dataset upload to model results
- **Educational Focus**: Every step includes explanations in simple, human language

### Core Functionality

1. **Dataset Upload**
   - Drag-and-drop file upload
   - Support for CSV and Excel files
   - Data preview with column information
   - Automatic data type detection

2. **Data Preprocessing**
   - Standardization (Z-Score normalization)
   - Min-Max normalization
   - Skip option for pre-processed data
   - Visual toggles with detailed explanations

3. **Train-Test Split**
   - Interactive slider (60-90% training data)
   - Visual bar showing data distribution
   - Quick presets (70/30, 80/20, 90/10)
   - Estimated row counts

4. **Model Selection**
   - Logistic Regression
   - Decision Tree Classifier
   - Educational cards with use cases
   - Difficulty level indicators

5. **Results Visualization**
   - Accuracy metrics with color coding
   - Performance bar charts
   - Training details
   - Predictions distribution
   - Plain-language interpretation

## Tech Stack

### Frontend
- **React** with TypeScript
- **Tailwind CSS** for styling
- **Vite** for build tooling
- **Lucide React** for icons
- **Supabase** for data persistence

### Backend
- **Python Flask** REST API
- **scikit-learn** for ML algorithms
- **pandas** for data processing
- **numpy** for numerical operations

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Python 3.9+
- pip

### Installation

1. **Install frontend dependencies:**
```bash
npm install
```

2. **Install backend dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

3. **Set up environment variables:**
Create a `.env` file in the root directory (already configured with Supabase credentials)

### Running the Application

1. **Start the backend server:**
```bash
cd backend
python app.py
```
The backend will run on `http://localhost:5000`

2. **Start the frontend (in a new terminal):**
```bash
npm run dev
```
The frontend will run on the URL shown in your terminal

3. **Access the application:**
Open your browser and navigate to the frontend URL

## Project Structure

```
├── backend/
│   ├── app.py                 # Flask API server
│   └── requirements.txt       # Python dependencies
├── src/
│   ├── components/
│   │   ├── LandingPage.tsx    # Landing page component
│   │   ├── Workspace.tsx      # Main workspace container
│   │   ├── PipelineFlow.tsx   # Left panel - pipeline steps
│   │   ├── ExplanationPanel.tsx # Right panel - explanations
│   │   └── steps/             # Individual step components
│   │       ├── DatasetUpload.tsx
│   │       ├── PreprocessingStep.tsx
│   │       ├── TrainTestSplit.tsx
│   │       ├── ModelSelection.tsx
│   │       └── ResultsView.tsx
│   ├── lib/
│   │   └── supabase.ts        # Supabase client
│   ├── types/
│   │   └── pipeline.ts        # TypeScript types
│   ├── App.tsx                # Root component
│   └── main.tsx               # Entry point
└── README.md
```

## Database Schema

### Pipelines Table
Stores pipeline configurations and execution state
- Configuration data (preprocessing, split ratio, model)
- Dataset metadata
- Current step and status

### Results Table
Stores model training results
- Accuracy metrics
- Confusion matrix
- Visualization data

## API Endpoints

### POST /upload-dataset
Upload and analyze a dataset file
- Accepts CSV and Excel files
- Returns row/column counts and data preview

### POST /train-model
Train a machine learning model
- Accepts configuration and dataset
- Returns accuracy and metrics

## Design Principles

1. **Reduce Mental Burden**: Make every step visually clear
2. **Educational**: Explain what's happening in simple language
3. **Preventive**: Stop users from making confusing choices
4. **Guided Experience**: Act like a smart assistant, not a form

## Future Enhancements

- More ML algorithms (Random Forest, SVM, etc.)
- Feature selection tools
- Model comparison
- Export trained models
- Batch predictions
- More visualization types

## License

This project is built as a demonstration of product thinking and UX clarity in machine learning education.
