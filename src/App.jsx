import { Route, Routes } from 'react-router-dom';
import InkDefs from './components/InkDefs.jsx';
import { SavesProvider } from './store/SavesContext.jsx';
import HomeScreen from './screens/HomeScreen.jsx';
import CameraScreen from './screens/CameraScreen.jsx';
import ConfirmScreen from './screens/ConfirmScreen.jsx';
import BasketScreen from './screens/BasketScreen.jsx';
import ReceiptScreen from './screens/ReceiptScreen.jsx';
import ComingSoonScreen from './screens/ComingSoonScreen.jsx';

export default function App() {
  return (
    <SavesProvider>
      <InkDefs />
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/camera" element={<CameraScreen />} />
        <Route path="/confirm" element={<ConfirmScreen />} />
        <Route path="/basket" element={<BasketScreen />} />
        <Route path="/receipt/:day" element={<ReceiptScreen />} />
        <Route
          path="/stats"
          element={
            <ComingSoonScreen
              title="your stats"
              blurb="the calendar and your saving streaks land here next."
            />
          }
        />
        <Route
          path="/profile"
          element={
            <ComingSoonScreen
              title="you"
              blurb="goals, targets and settings land here next."
            />
          }
        />
        <Route
          path="*"
          element={
            <ComingSoonScreen
              title="lost?"
              blurb="that page doesn’t exist yet."
            />
          }
        />
      </Routes>
    </SavesProvider>
  );
}
