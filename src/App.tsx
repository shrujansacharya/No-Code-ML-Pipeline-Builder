import { useState } from 'react';
import LandingPage from './components/LandingPage';
import Workspace from './components/Workspace';

function App() {
  const [showWorkspace, setShowWorkspace] = useState(false);

  // Function to switch back to the LandingPage
  const handleGoBack = () => {
    setShowWorkspace(false);
  };

  if (!showWorkspace) {
    return <LandingPage onStart={() => setShowWorkspace(true)} />;
  }

  // Pass the handleGoBack function to the Workspace component
  return <Workspace onGoBack={handleGoBack} />;
}

export default App;